#!/usr/bin/env node
/**
 * scripts/populate-repo.mjs
 *
 * Two-phase updater for the DSA-in-Java repo:
 *
 *   node scripts/populate-repo.mjs --report
 *       Analyzes every .java file and prints the plan — derived // SOLVE:
 *       signatures, stdout captures, missing test cases — without writing.
 *       Pass --json <path> to also dump the plan as JSON.
 *
 *   node scripts/populate-repo.mjs --apply
 *       Writes the lines into the repo files and javac-validates every edited
 *       file (a failed validation reverts the edit). Re-run safe: populated
 *       files are skipped.
 *
 * Options:
 *   --repo <path>    repo root (default: the sibling DSA-in-Java folder)
 *   --only <substr>  restrict to files whose relPath contains substr
 *   --json <path>    write the report/plan as JSON
 *
 * Per file:
 *   • function-style (no main): derives `// SOLVE: <signature>` from the
 *     primary public method and attaches hand-written cases (HAND_CASES).
 *   • deterministic main-style: runs the file once and captures stdout as
 *     `// TEST: -> <escaped output>`.
 *   • stdin-reading mains: left alone (they run against stdin in the app).
 */

import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

/* --------------------------------- args ---------------------------------- */

const argv = process.argv.slice(2);
function arg(flag) {
  const i = argv.indexOf(flag);
  return i !== -1 && i + 1 < argv.length ? argv[i + 1] : undefined;
}
const hasFlag = (flag) => argv.includes(flag);

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_REPO = path.resolve(HERE, "..", "..", "DSA-in-Java");
const REPO = path.resolve(arg("--repo") ?? DEFAULT_REPO);
const ONLY = arg("--only");
const JSON_OUT = arg("--json");
const APPLY = hasFlag("--apply");

if (!existsSync(REPO)) {
  console.error(`repo not found: ${REPO}`);
  process.exit(1);
}

/* ------------------------------ java literals ----------------------------- */

function escapeLiteral(s) {
  return s
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/\t/g, "\\t")
    .replace(/"/g, '\\"');
}

function splitTop(s, sep) {
  const parts = [];
  let depth = 0;
  let quote = null;
  let cur = "";
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quote) {
      cur += c;
      if (c === "\\" && i + 1 < s.length) cur += s[++i];
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'") {
      quote = c;
      cur += c;
      continue;
    }
    if (c === "[" || c === "(" || c === "<") depth++;
    else if (c === "]" || c === ")" || c === ">") depth = Math.max(0, depth - 1);
    if (depth === 0 && s.startsWith(sep, i)) {
      parts.push(cur.trim());
      cur = "";
      i += sep.length - 1;
      continue;
    }
    cur += c;
  }
  parts.push(cur.trim());
  return parts;
}

/* ---------------------------- source structure ----------------------------- */

/** Replaces comments and string contents with spaces, preserving offsets. */
function maskComments(src) {
  const out = src.split("");
  const n = src.length;
  let i = 0;
  let inStr = null;
  while (i < n) {
    const c = src[i];
    if (inStr) {
      if (c === "\\") {
        out[i] = " ";
        if (i + 1 < n) out[i + 1] = " ";
        i += 2;
        continue;
      }
      if (c === inStr) inStr = null;
      i++;
      continue;
    }
    if (c === '"' || c === "'") {
      inStr = c;
      i++;
      continue;
    }
    if (c === "/" && src[i + 1] === "/") {
      while (i < n && src[i] !== "\n") {
        out[i] = " ";
        i++;
      }
      continue;
    }
    if (c === "/" && src[i + 1] === "*") {
      out[i] = " ";
      out[i + 1] = " ";
      i += 2;
      while (i < n && !(src[i] === "*" && src[i + 1] === "/")) {
        if (src[i] !== "\n") out[i] = " ";
        i++;
      }
      if (i < n) {
        out[i] = " ";
        out[i + 1] = " ";
        i += 2;
      }
      continue;
    }
    i++;
  }
  const masked = out.join("");
  // annotations (@Override, @SuppressWarnings("x")…) would otherwise glue onto
  // method signatures and confuse the method regex
  return masked.replace(/@\w+(\s*\((?:[^()]|\([^()]*\))*\))?/g, (m) => " ".repeat(m.length));
}

function matchBrace(s, open) {
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    if (s[i] === "{") depth++;
    else if (s[i] === "}") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function findClasses(masked) {
  const re = /\bclass\s+([A-Za-z_]\w*)/g;
  const out = [];
  let m;
  while ((m = re.exec(masked))) {
    const brace = masked.indexOf("{", m.index + m[0].length);
    if (brace === -1) continue;
    const end = matchBrace(masked, brace);
    if (end === -1) continue;
    const before = masked.slice(Math.max(0, m.index - 40), m.index);
    const isPublic = /\bpublic\s+(?:final\s+|abstract\s+|static\s+)*$/.test(before.trimEnd());
    out.push({
      name: m[1],
      isPublic,
      start: m.index,
      brace,
      end,
      body: masked.slice(brace + 1, end),
    });
  }
  return out;
}

const MODIFIERS =
  "(?:public|private|protected|static|final|synchronized|abstract|native|default)";
const CONTROL_WORDS = new Set([
  "if", "for", "while", "switch", "catch", "do", "else", "try", "return", "new",
  "synchronized", "assert", "throw",
]);

const METHOD_RE = new RegExp(
  `((?:${MODIFIERS}\\s+)*)([\\w$][\\w$<>.,\\s[\\]]*?)\\s*([A-Za-z_$][\\w$]*)\\s*\\(((?:[^()]|\\([^()]*\\))*)\\)\\s*(?:throws\\s+[\\w$.,\\s]+?)?\\s*\\{`,
  "g"
);

/** Finds declared methods in a class body slice of masked source. */
function findMethods(maskedBody, className) {
  const out = [];
  METHOD_RE.lastIndex = 0;
  let m;
  while ((m = METHOD_RE.exec(maskedBody))) {
    const mods = m[1].trim().split(/\s+/).filter(Boolean);
    const ret = m[2].trim().replace(/\s+/g, " ");
    const name = m[3];
    if (CONTROL_WORDS.has(name) || CONTROL_WORDS.has(ret)) continue;
    // constructors: ret+name spells the class name (regex may split it mid-name)
    const joined = (ret.replace(/\s+/g, "") + name).replace(/\s+/g, "");
    if (joined === className || ret === className) continue;
    const brace = maskedBody.indexOf("{", m.index + m[0].length - 1);
    const end = brace === -1 ? -1 : matchBrace(maskedBody, brace);
    out.push({
      name,
      ret,
      params: parseParams(m[4]),
      isStatic: mods.includes("static"),
      isPublic: !mods.includes("private") && !mods.includes("protected"),
      isExplicitlyPublic: mods.includes("public"),
      declStart: m.index,
      bodyEnd: end === -1 ? maskedBody.length : end,
    });
  }
  return out;
}

function parseParams(raw) {
  const s = raw.trim().replace(/\s+/g, " ");
  if (!s) return [];
  return splitTop(s, ",").map((p) => {
    p = p.replace(/\[\s*\]/g, "[]").replace(/\.\.\./g, "[]").trim();
    const parts = p.split(" ").filter(Boolean);
    if (parts.length >= 2)
      return { type: parts.slice(0, -1).join(" "), name: parts[parts.length - 1] };
    return { type: parts[0] ?? "", name: parts[0] ? undefined : "" };
  });
}

/* ------------------------------ type support ------------------------------- */

const SCALARS = new Set([
  "int", "long", "short", "byte", "double", "float", "boolean", "char", "String",
]);
const BOXED = new Set(["Integer", "Long", "Double", "Float", "String", "Character", "Boolean"]);

function isSupportedType(t) {
  t = t.trim();
  if (t === "void" || t === "ListNode" || t === "TreeNode") return true;
  if (SCALARS.has(t) || BOXED.has(t)) return true;
  if (t.endsWith("[]")) return isSupportedType(t.slice(0, -2));
  const ll = t.match(/^List<List<(.+)>>$/);
  if (ll) return BOXED.has(ll[1].trim());
  const l = t.match(/^List<(.+)>$/);
  if (l) return isSupportedType(l[1].trim()) && !l[1].trim().includes("<");
  const st = t.match(/^Set<(Integer|String|Character|Long)>$/);
  if (st) return true;
  return false;
}

function sigSupported(sig) {
  return sig.params.every((p) => isSupportedType(p.type)) && isSupportedType(sig.ret);
}

/* -------------------------------- hand cases ------------------------------- */

/**
 * Hand-written cases. Keyed by LeetCode id (`byLc`) when the file carries a
 * `- LeetCode N` tag, else by exact file name (`byFile`). Values:
 *   { method?: string }            pick this method instead of the first one
 *   { sig?: string }               override the derived signature
 *   { approach?: string }          add/replace an // APPROACH: line
 *   { cases: [{args, expected}] }  args are raw literals in signature order
 *   { autoStdout?: true }          (main-style) capture stdout as the expected
 *   { skip?: true }                leave the file alone
 */
const HAND_CASES = {
  byLc: {
    1: {
      cases: [
        { args: ["[2,7,11,15]", "9"], expected: "[0,1]" },
        { args: ["[3,2,4]", "6"], expected: "[1,2]" },
        { args: ["[3,3]", "6"], expected: "[0,1]" },
      ],
    },
    7: {
      cases: [
        { args: ["123"], expected: "321" },
        { args: ["-123"], expected: "-321" },
        { args: ["1534237469"], expected: "0" },
      ],
    },
    9: {
      cases: [
        { args: ["121"], expected: "true" },
        { args: ["-121"], expected: "false" },
        { args: ["10"], expected: "false" },
      ],
    },
    14: {
      cases: [
        { args: ['["flower","flow","flight"]'], expected: "fl" },
        { args: ['["dog","racecar","car"]'], expected: '""' },
        { args: ['["interspecies","interstellar","interstate"]'], expected: "inters" },
      ],
    },
    21: {
      cases: [
        { args: ["[1,2,4]", "[1,3,4]"], expected: "[1,1,2,3,4,4]" },
        { args: ["[]", "[]"], expected: "[]" },
        { args: ["[]", "[0]"], expected: "[0]" },
      ],
    },
    50: {
      cases: [
        { args: ["2.0", "10"], expected: "1024" },
        { args: ["2.0", "-2"], expected: "0.25" },
        { args: ["1.0", "0"], expected: "1" },
      ],
    },
    66: {
      cases: [
        { args: ["[1,2,3]"], expected: "[1,2,4]" },
        { args: ["[9]"], expected: "[1,0]" },
        { args: ["[9,9,9]"], expected: "[1,0,0,0]" },
      ],
    },
    69: {
      cases: [
        { args: ["4"], expected: "2" },
        { args: ["8"], expected: "2" },
        { args: ["0"], expected: "0" },
      ],
    },
    70: {
      cases: [
        { args: ["2"], expected: "2" },
        { args: ["3"], expected: "3" },
        { args: ["5"], expected: "8" },
      ],
    },
    125: {
      cases: [
        { args: ['"A man, a plan, a canal: Panama"'], expected: "true" },
        { args: ['"race a car"'], expected: "false" },
        { args: ['"racecar"'], expected: "true" },
      ],
    },
    136: {
      cases: [
        { args: ["[2,2,1]"], expected: "1" },
        { args: ["[4,1,2,1,2]"], expected: "4" },
        { args: ["[1]"], expected: "1" },
      ],
    },
    168: {
      cases: [
        { args: ["1"], expected: "A" },
        { args: ["28"], expected: "AB" },
        { args: ["701"], expected: "ZY" },
      ],
    },
    169: {
      cases: [
        { args: ["[3,2,3]"], expected: "3" },
        { args: ["[2,2,1,1,1,2,2]"], expected: "2" },
      ],
    },
    171: {
      cases: [
        { args: ['"A"'], expected: "1" },
        { args: ['"AB"'], expected: "28" },
        { args: ['"ZY"'], expected: "701" },
      ],
    },
    172: {
      cases: [
        { args: ["3"], expected: "0" },
        { args: ["5"], expected: "1" },
        { args: ["25"], expected: "6" },
      ],
    },
    202: {
      cases: [
        { args: ["19"], expected: "true" },
        { args: ["1"], expected: "true" },
        { args: ["2"], expected: "false" },
      ],
    },
    204: {
      cases: [
        { args: ["10"], expected: "4" },
        { args: ["0"], expected: "0" },
        { args: ["1"], expected: "0" },
      ],
    },
    205: {
      cases: [
        { args: ["\"egg\"", "\"add\""], expected: "true" },
        { args: ["\"foo\"", "\"bar\""], expected: "false" },
        { args: ["\"paper\"", "\"title\""], expected: "true" },
      ],
    },
    217: {
      cases: [
        { args: ["[1,2,3,1]"], expected: "true" },
        { args: ["[1,2,3,4]"], expected: "false" },
        { args: ["[1,1,1,3,3,4,3,2,4,2]"], expected: "true" },
      ],
    },
    231: {
      cases: [
        { args: ["1"], expected: "true" },
        { args: ["16"], expected: "true" },
        { args: ["3"], expected: "false" },
      ],
    },
    242: {
      cases: [
        { args: ["\"anagram\"", "\"nagaram\""], expected: "true" },
        { args: ["\"rat\"", "\"car\""], expected: "false" },
      ],
    },
    258: {
      cases: [
        { args: ["38"], expected: "2" },
        { args: ["0"], expected: "0" },
        { args: ["9"], expected: "9" },
      ],
    },
    263: {
      cases: [
        { args: ["6"], expected: "true" },
        { args: ["14"], expected: "false" },
        { args: ["1"], expected: "true" },
      ],
    },
    290: {
      cases: [
        { args: ["\"abba\"", "\"dog cat cat dog\""], expected: "true" },
        { args: ["\"abba\"", "\"dog cat cat fish\""], expected: "false" },
        { args: ["\"aaaa\"", "\"dog cat cat dog\""], expected: "false" },
      ],
    },
    326: {
      cases: [
        { args: ["27"], expected: "true" },
        { args: ["0"], expected: "false" },
        { args: ["9"], expected: "true" },
      ],
    },
    344: {
      cases: [
        { args: ['["h","e","l","l","o"]'], expected: "olleh" },
        { args: ['["H","a","n","n","a","h"]'], expected: "hannaH" },
      ],
    },
    349: {
      cases: [
        { args: ["[1,2,2,1]", "[2,2]"], expected: "[2]" },
        { args: ["[4,9,5]", "[9,4,9,8,4]"], expected: "[9,4]" },
      ],
    },
    383: {
      cases: [
        { args: ["\"a\"", "\"b\""], expected: "false" },
        { args: ["\"aa\"", "\"ab\""], expected: "false" },
        { args: ["\"aa\"", "\"aab\""], expected: "true" },
      ],
    },
    387: {
      cases: [
        { args: ['"leetcode"'], expected: "0" },
        { args: ['"loveleetcode"'], expected: "2" },
        { args: ['"aabb"'], expected: "-1" },
      ],
    },
    412: {
      cases: [
        { args: ["3"], expected: '["1","2","Fizz"]' },
        { args: ["5"], expected: '["1","2","Fizz","4","Buzz"]' },
      ],
    },
    448: {
      cases: [
        { args: ["[4,3,2,7,8,2,3,1]"], expected: "[5,6]" },
        { args: ["[1,1]"], expected: "[2]" },
      ],
    },
    451: {
      cases: [{ args: ['"tree"'], expected: "eert" }],
    },
    507: {
      cases: [
        { args: ["28"], expected: "true" },
        { args: ["6"], expected: "true" },
        { args: ["2"], expected: "false" },
      ],
    },
    509: {
      cases: [
        { args: ["0"], expected: "0" },
        { args: ["1"], expected: "1" },
        { args: ["10"], expected: "55" },
      ],
    },
    680: {
      cases: [
        { args: ['"aba"'], expected: "true" },
        { args: ['"abca"'], expected: "true" },
        { args: ['"abc"'], expected: "false" },
      ],
    },
    728: {
      cases: [
        { args: ["1", "22"], expected: "[1,2,3,4,5,6,8,9,11,12,15,22]" },
        { args: ["47", "85"], expected: "[48,55,66,88]" },
      ],
    },
    779: {
      cases: [
        { args: ["1", "1"], expected: "0" },
        { args: ["2", "1"], expected: "0" },
        { args: ["4", "5"], expected: "1" },
      ],
    },
    796: {
      cases: [
        { args: ['"abcde"', '"cdeab"'], expected: "true" },
        { args: ['"abcde"', '"abced"'], expected: "false" },
      ],
    },
    977: {
      cases: [
        { args: ["[-4,-1,0,3,10]"], expected: "[0,1,3,9,16]" },
        { args: ["[-7,-3,2,3,11]"], expected: "[4,9,9,11]" },
      ],
    },
    1015: {
      cases: [
        { args: ["1"], expected: "1" },
        { args: ["2"], expected: "-1" },
        { args: ["3"], expected: "3" },
      ],
    },
    1137: {
      cases: [
        { args: ["0"], expected: "0" },
        { args: ["4"], expected: "4" },
        { args: ["25"], expected: "1389537" },
      ],
    },
    1502: {
      cases: [
        { args: ["[3,5,1]"], expected: "true" },
        { args: ["[1,2,4]"], expected: "false" },
        { args: ["[1]"], expected: "true" },
      ],
    },
    1903: {
      cases: [
        { args: ['"52"'], expected: "5" },
        { args: ['"4206"'], expected: '""' },
        { args: ['"35427"'], expected: "35427" },
      ],
    },
    2432: {
      cases: [
        { args: ["[-4,-2,1,4,8]"], expected: "1" },
        { args: ["[2,-1,1]"], expected: "1" },
        { args: ["[-3]"], expected: "-3" },
      ],
    },
    2485: {
      cases: [
        { args: ["8"], expected: "6" },
        { args: ["1"], expected: "1" },
        { args: ["4"], expected: "-1" },
      ],
    },
    2520: {
      cases: [
        { args: ["7"], expected: "1" },
        { args: ["121"], expected: "2" },
        { args: ["1248"], expected: "4" },
      ],
    },
  },
  byFile: {
    // non-LeetCode files with clear semantics — cases match the derived signature
    "Divisors.java": {
      cases: [
        { args: ["36"], expected: "[1,2,3,4,6,9,12,18,36]" },
        { args: ["1"], expected: "[1]" },
        { args: ["12"], expected: "[1,2,3,4,6,12]" },
      ],
    },
    "PerfectNumber.java": {
      cases: [
        { args: ["28"], expected: "true" },
        { args: ["6"], expected: "true" },
        { args: ["12"], expected: "false" },
      ],
    },
    "PerfectNumberOP.java": {
      cases: [
        { args: ["28"], expected: "true" },
        { args: ["6"], expected: "true" },
        { args: ["12"], expected: "false" },
      ],
    },
    // Prime.java appears twice (Sieve_Prime + Basic Recursion) with the same
    // boolean(int) shape — one case set serves both isPrime and checkPrime
    "Prime.java": {
      cases: [
        { args: ["2"], expected: "true" },
        { args: ["15"], expected: "false" },
        { args: ["97"], expected: "true" },
      ],
    },
    "Prime_in_Range.java": {
      cases: [
        { args: ["1", "10"], expected: "4" },
        { args: ["10", "20"], expected: "4" },
        { args: ["20", "30"], expected: "2" },
      ],
    },
    "HCF.java": {
      cases: [
        { args: ["48", "18"], expected: "6" },
        { args: ["0", "7"], expected: "7" },
        { args: ["17", "5"], expected: "1" },
      ],
    },
    "LCM.java": {
      cases: [
        { args: ["4", "6"], expected: "12" },
        { args: ["3", "5"], expected: "15" },
        { args: ["12", "18"], expected: "36" },
      ],
    },
    "LCM2.java": {
      cases: [
        { args: ["4", "6"], expected: "12" },
        { args: ["3", "5"], expected: "15" },
        { args: ["12", "18"], expected: "36" },
      ],
    },
    "Armstrong_Number.java": {
      cases: [
        { args: ["153"], expected: "true" },
        { args: ["154"], expected: "false" },
        { args: ["371"], expected: "true" },
      ],
    },
    "Count_Digits.java": {
      cases: [
        { args: ["123"], expected: "3" },
        { args: ["7"], expected: "1" },
        { args: ["9482"], expected: "4" },
      ],
    },
    "CheckSortedArray.java": {
      cases: [
        { args: ["[1,2,2,3]", "4"], expected: "true" },
        { args: ["[10,20,5]", "3"], expected: "false" },
        { args: ["[1,2,3]", "3"], expected: "true" },
      ],
    },
    "CountOddELements.java": {
      cases: [
        { args: ["[1,2,3,4,5]", "5"], expected: "3" },
        { args: ["[2,4,6]", "3"], expected: "0" },
        { args: ["[7]", "1"], expected: "1" },
      ],
    },
    "SumArrayElements.java": {
      cases: [
        { args: ["[1,2,3]", "3"], expected: "6" },
        { args: ["[5,10]", "2"], expected: "15" },
        { args: ["[0,0,0]", "3"], expected: "0" },
      ],
    },
    "CheckArraySorted.java": {
      cases: [
        { args: ["[1,2,3]"], expected: "true" },
        { args: ["[3,2,1]"], expected: "false" },
        { args: ["[1,2,2]"], expected: "true" },
      ],
    },
    "SumOfArrayElements2.java": {
      cases: [
        { args: ["[1,2,3,4,5]"], expected: "15" },
        { args: ["[]"], expected: "0" },
        { args: ["[10]"], expected: "10" },
      ],
    },
    "SumOfDigits.java": {
      cases: [
        { args: ["5"], expected: "5" },
        { args: ["12345"], expected: "6" },
        { args: ["9875"], expected: "2" },
      ],
    },
    "Freq_of_2nd_Most_Element.java": {
      cases: [
        { args: ["[5,5,5,3,3,1]"], expected: "3" },
        { args: ["[1,2,2,3,3,3]"], expected: "2" },
        { args: ["[7,7,7,7]"], expected: "-1" },
      ],
    },
    "FrequencySum.java": {
      cases: [
        { args: ["[1,2,2,3,3,3]"], expected: "4" },
        { args: ["[5,5,5,5]"], expected: "8" },
        { args: ["[1,2,3]"], expected: "2" },
      ],
    },
    "Frequency_of_most_frequent_element.java": {
      cases: [
        { args: ["[10,20,20,30,30,30]"], expected: "[30,10]" },
        { args: ["[5,5,2,2]"], expected: "[2,2]" },
      ],
    },
    "NumberHashing.java": {
      cases: [{ args: ["[1,2,2,3]"], expected: "[0,1,2,1,0,0,0,0,0,0,0,0,0]" }],
    },
    "DuplicateB.java": {
      cases: [
        { args: ["[1,2,3,1]"], expected: "true" },
        { args: ["[1,2,3,4]"], expected: "false" },
      ],
    },
    "Power3.java": {
      cases: [
        { args: ["27"], expected: "true" },
        { args: ["0"], expected: "false" },
        { args: ["9"], expected: "true" },
      ],
    },
    "Count_the_Digits_that_Divide_a_Number.java": {
      cases: [
        { args: ["7"], expected: "1" },
        { args: ["121"], expected: "2" },
        { args: ["1248"], expected: "4" },
      ],
    },
    // in-place mutators — the harness serialises mutated args for void methods
    "ReverseArray.java": {
      method: "reverseArray", // the int[] variant, not CreverseArray(List)
      cases: [
        { args: ["[1,2,3,4]"], expected: "[4,3,2,1]" },
        { args: ["[1,2]"], expected: "[2,1]" },
      ],
    },
    "Reverse_Array.java": {
      cases: [
        { args: ["[1,2,3]"], expected: "[3,2,1]" },
        { args: ["[5,10]"], expected: "[10,5]" },
      ],
    },
    "TOH.java": {
      sig: "static void towerOfHanoi(int n, char src, char to, char help)",
      cases: [
        {
          args: ["1", "'A'", "'B'", "'C'"],
          expected: "Disk 1 moved from A to B",
        },
        {
          args: ["2", "'A'", "'B'", "'C'"],
          expected:
            "Disk 1 moved from A to C\\nDisk 2 moved from A to B\\nDisk 1 moved from C to B",
        },
      ],
    },
    // stateful / multi-file reference material the harness can't run standalone
    "Bank.java": { skip: true, reason: "constructor-arg state — harness builds no-arg instances only" },
    "BothcaseAlphabet.java": { skip: true, reason: "stateful precompute class — needs a constructor arg" },
    "LowecaseAlphabetHashing.java": { skip: true, reason: "stateful precompute class — needs a constructor arg" },
    "Frequency_of_each_element_in_the_array.java": { skip: true, reason: "Map<Integer,Integer> return — unsupported by the harness" },
  },
};

/** Reference/demo-only files — never touched. */
const SKIP_FILES = new Set([
  // JAVA COLLECTIONS teaching material: multi-class demos whose parts live in
  // separate files (they don't compile standalone)
  "ComparableVsComparatorDemo.java",
  "Custom.java",
  "Custom_Collections.java",
  "L09Collections.java",
  "MovieComparable.java",
  "RatingComparator.java",
  "Student.java",
]);

/* ------------------------------- the analysis ------------------------------ */

function walkJavaFiles(root) {
  const out = [];
  const visit = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) visit(full);
      else if (entry.isFile() && entry.name.endsWith(".java")) out.push(full);
    }
  };
  visit(root);
  return out;
}

/** Chooses the target class: Solution > public > first with methods. */
function pickClass(classes) {
  return (
    classes.find((c) => c.name === "Solution") ??
    classes.find((c) => c.isPublic) ??
    classes.find((c) => findMethods(c.body, c.name).length > 0) ??
    classes[0] ??
    null
  );
}

/** Chooses the exposed method inside a class. */
function pickMethod(methods, className, hand) {
  let pool = methods.filter((m) => m.name !== "main");
  if (hand?.method) {
    const named = pool.filter((m) => m.name === hand.method);
    if (named.length) pool = named;
  }
  // getters/setters/toString are never the exercise
  pool = pool.filter(
    (m) =>
      m.name !== "toString" &&
      !(m.name.startsWith("get") && m.params.length === 0) &&
      !(m.name.startsWith("set") && m.params.length === 1)
  );
  if (!pool.length) return null;
  const supported = pool.filter((m) => isSupportedType(m.ret) && m.params.every((p) => isSupportedType(p.type)));
  const target = supported.length ? supported : pool;
  // explicit `public` beats package-private (e.g. LCM2: findLcm over hcf helper)
  const pub = target.filter((m) => m.isExplicitlyPublic);
  return (pub.length ? pub : target)[0];
}

function deriveSigText(m, isStatic) {
  const params = m.params
    .map((p) => (p.name ? `${p.type} ${p.name}` : p.type))
    .join(", ");
  return `${isStatic ? "static " : ""}${m.ret} ${m.name}(${params})`;
}

function detectLcId(src) {
  // LEETCODE: 779, - LeetCode 70, LeetCode #1 — all spellings
  const m = src.match(/leetcode\s*[:#]?\s*(\d+)/i);
  return m ? Number(m[1]) : undefined;
}

/** Shape of a file: func (no main) | main (deterministic) | stdin | ref */
function shapeOf(src, masked) {
  const hasMain = /static\s+(?:void|int)\s+main\s*\(/.test(masked);
  if (!hasMain) return "func";
  const stdinReader =
    /new\s+Scanner\s*\(/.test(src) ||
    (/BufferedReader/.test(src) && /System\.in/.test(src)) ||
    /System\.console\s*\(/.test(src);
  return stdinReader ? "stdin" : "main";
}

/** Runs a deterministic main-style file and captures its stdout. */
function captureStdout(file, masked) {
  const tmp = mkdtempSync(path.join(os.tmpdir(), "dsa-pop-"));
  try {
    const classes = findClasses(masked);
    const cls = classes.find((c) => c.isPublic)?.name ?? classes[0]?.name;
    if (!cls) return { error: "no class found" };
    const comp = spawnSync("javac", ["-encoding", "UTF-8", "-d", tmp, file], {
      timeout: 60_000,
      encoding: "utf8",
      windowsHide: true,
    });
    if (comp.status !== 0) {
      return { error: "compile failed", detail: (comp.stderr || "").trim().split("\n")[0] };
    }
    const run = spawnSync("java", ["-cp", tmp, cls], {
      timeout: 20_000,
      encoding: "utf8",
      cwd: tmp,
      input: "",
      windowsHide: true,
    });
    if (run.status !== 0) {
      return { error: "run failed", detail: ((run.stderr || "").trim().split("\n")[0] || "").slice(0, 160) };
    }
    const output = (run.stdout || "").replace(/\r\n/g, "\n").trimEnd();
    if (!output.trim()) return { error: "empty output" };
    return { cls, output };
  } catch (err) {
    return { error: err?.message ?? "capture crashed" };
  } finally {
    try {
      rmSync(tmp, { recursive: true, force: true });
    } catch {
      /* best effort */
    }
  }
}

function javacOk(file) {
  const tmp = mkdtempSync(path.join(os.tmpdir(), "dsa-check-"));
  try {
    const src = readFileSync(file, "utf8");
    // mirror the app harness: inject ListNode/TreeNode stubs when the file
    // references them without defining them (LC-style files don't carry the
    // definitions — they'd never compile standalone). Detection runs on
    // comment-masked source: javadoc mentions like "public class ListNode {"
    // in a comment must not count as a definition.
    const masked = maskComments(src);
    const needsList = /\bListNode\b/.test(masked) && !/\bclass\s+ListNode\b/.test(masked);
    const needsTree = /\bTreeNode\b/.test(masked) && !/\bclass\s+TreeNode\b/.test(masked);
    if (needsList) {
      writeFileSync(
        path.join(tmp, "ListNode.java"),
        "public class ListNode {\n    int val; ListNode next;\n    ListNode() {}\n    ListNode(int v) { val = v; }\n    ListNode(int v, ListNode n) { val = v; next = n; }\n}\n"
      );
    }
    if (needsTree) {
      writeFileSync(
        path.join(tmp, "TreeNode.java"),
        "public class TreeNode {\n    int val; TreeNode left, right;\n    TreeNode() {}\n    TreeNode(int v) { val = v; }\n    TreeNode(int v, TreeNode l, TreeNode r) { val = v; left = l; right = r; }\n}\n"
      );
    }
    const r = spawnSync(
      "javac",
      ["-encoding", "UTF-8", "-sourcepath", tmp, "-d", tmp, file],
      {
        timeout: 60_000,
        encoding: "utf8",
        windowsHide: true,
      }
    );
    return { ok: r.status === 0, detail: r.status === 0 ? "" : (r.stderr || "").trim() };
  } finally {
    try {
      rmSync(tmp, { recursive: true, force: true });
    } catch {
      /* best effort */
    }
  }
}

/* --------------------------------- planning -------------------------------- */

function planFile(relPath, src) {
  const masked = maskComments(src);
  const lcId = detectLcId(src);
  const fileName = path.basename(relPath);
  const shape = SKIP_FILES.has(fileName) ? "ref" : shapeOf(src, masked);
  const hand = HAND_CASES.byLc[lcId] ?? HAND_CASES.byFile[fileName] ?? null;

  const existingSolve = /^\s*\/\/\s*SOLVE\s*:/m.test(src);
  const existingTest = /^\s*\/\/\s*TEST\s*:.*->/m.test(src);
  const hasNotes =
    /^\s*\/\/!\s*\S/m.test(src) ||
    /^\s*\/\/\s*(APPROACH|NOTES)\s*:/im.test(src) ||
    /^\s*\/\/\s*(TIME|SPACE)\s*[:\-–]/im.test(src);

  const plan = {
    relPath,
    lcId,
    shape,
    existingSolve,
    existingTest,
    hasNotes,
    action: "skip",
    note: "",
    sig: null,
    cases: [],
  };

  if (existingSolve && existingTest) {
    plan.note = "already populated";
    return plan;
  }

  if (hand?.skip || shape === "ref") {
    plan.action = "skip";
    plan.note = shape === "ref" ? "reference file" : hand?.reason ?? "marked skip";
    return plan;
  }

  if (shape === "func") {
    const classes = findClasses(masked);
    const cls = pickClass(classes);
    if (!cls) {
      plan.note = "no class found";
      return plan;
    }
    const methods = findMethods(cls.body, cls.name);
    const method = pickMethod(methods, cls.name, hand);
    if (!method) {
      plan.note = `no derivable method in class ${cls.name}`;
      return plan;
    }
    const isStatic = method.isStatic;
    const sigText = hand?.sig
      ? hand.sig.trim()
      : deriveSigText(method, isStatic);
    // quick sanity on the override
    const sigParsed = parseSigText(sigText);
    if (!sigParsed) {
      plan.note = `bad signature: ${sigText}`;
      return plan;
    }
    if (!sigSupported(sigParsed)) {
      plan.note = `unsupported types in ${sigText}`;
      return plan;
    }
    plan.sig = sigText;
    plan.className = cls.name;
    plan.method = sigParsed.name;
    const matching = (hand?.cases ?? []).filter((c) => c.args.length === sigParsed.params.length);
    plan.cases = matching;
    if (hand?.cases && matching.length < hand.cases.length) {
      plan.note = `${hand.cases.length - matching.length} hand case(s) dropped (arity mismatch)`;
    }
    plan.action = existingSolve ? "add-test" : "add-solve";
    if (!plan.cases.length && !existingTest) {
      plan.note = plan.note || "no test cases available";
      plan.action = existingSolve ? "skip" : "add-solve";
    }
    if (!hasNotes && hand?.approach) plan.approach = hand.approach;
    return plan;
  }

  if (shape === "main") {
    // main-style: hand sig+cases win; otherwise capture stdout as the test
    if (hand?.sig && hand?.cases) {
      const sigParsed = parseSigText(hand.sig);
      if (sigParsed && sigSupported(sigParsed)) {
        plan.sig = hand.sig;
        const matching = hand.cases.filter((c) => c.args.length === sigParsed.params.length);
        plan.cases = matching;
        plan.action = "add-solve";
        plan.note = "hand override on main-style file";
        return plan;
      }
    }
    const cap = captureStdout(REPO_ROOT_FILE(relPath), masked);
    if (cap.error) {
      plan.note = `stdout capture: ${cap.error}${cap.detail ? ` (${cap.detail})` : ""}`;
      plan.action = "skip";
      return plan;
    }
    plan.cases = [{ args: [], expected: escapeLiteral(cap.output) }];
    plan.action = "add-test";
    plan.note = `captured stdout of ${cap.cls}`;
    return plan;
  }

  // stdin mains: only hand-provided SOLVE overrides apply
  if (hand?.sig && hand?.cases) {
    const sigParsed = parseSigText(hand.sig);
    if (sigParsed && sigSupported(sigParsed)) {
      plan.sig = hand.sig;
      plan.cases = hand.cases.filter((c) => c.args.length === sigParsed.params.length);
      plan.action = "add-solve";
      plan.note = "hand override on stdin-main file";
      return plan;
    }
  }
  plan.note = "stdin-reading main — runs via stdin in the app";
  return plan;
}

function REPO_ROOT_FILE(relPath) {
  return path.join(REPO, ...relPath.split("/"));
}

/** Minimal signature text parser (mirror of the app's parseSolveSig). */
function parseSigText(sig) {
  let s = sig.trim().replace(/\s+/g, " ");
  let isStatic = false;
  const st = s.match(/^static\s+(.*)$/);
  if (st) {
    isStatic = true;
    s = st[1];
  }
  const m = s.match(/^(.+?)\s+([A-Za-z_]\w*)\s*\((.*)\)$/);
  if (!m) return null;
  const ret = m[1].trim();
  const name = m[2];
  const inner = m[3].trim();
  const params = inner === "" ? [] : parseParams(inner);
  if (!ret || !name) return null;
  return { isStatic, ret, name, params };
}

/* --------------------------------- editing --------------------------------- */

function insertSolveLine(src, sigText) {
  const lines = src.split("\n");
  let lastHeader = -1;
  for (let i = 0; i < Math.min(lines.length, 60); i++) {
    const t = lines[i].trim();
    if (t.startsWith("//")) lastHeader = i;
    else if (t === "" || t.startsWith("/*")) continue;
    else break;
  }
  lines.splice(lastHeader + 1, 0, `// SOLVE: ${sigText}`);
  return lines.join("\n");
}

function insertApproachLine(src, text) {
  const lines = src.split("\n");
  let lastHeader = -1;
  for (let i = 0; i < Math.min(lines.length, 60); i++) {
    const t = lines[i].trim();
    if (t.startsWith("//")) lastHeader = i;
    else if (t === "" || t.startsWith("/*")) continue;
    else break;
  }
  lines.splice(lastHeader + 1, 0, `// APPROACH: ${text}`);
  return lines.join("\n");
}

function appendTestLines(src, cases, paramNames) {
  const lines = cases.map((c) => {
    const args = c.args
      .map((a, i) => (paramNames?.[i] ? `${paramNames[i]}=${a}` : a))
      .join(", ");
    // empty expected is written as "" (the app parses that as the empty string)
    const exp =
      c.expected !== undefined
        ? ` -> ${c.expected === "" ? '""' : c.expected}`
        : "";
    return `// TEST: ${args}${exp}`;
  });
  const eol = src.endsWith("\n") ? "" : "\n";
  return `${src}${eol}\n${lines.join("\n")}\n`;
}

function paramNamesOf(sigText) {
  const sig = parseSigText(sigText);
  if (!sig) return [];
  return sig.params.map((p, i) => p.name ?? `arg${i + 1}`);
}

function applyPlan(plan, original) {
  let src = original;
  if (plan.approach && !/^\s*\/\/\s*APPROACH\s*:/im.test(src)) {
    src = insertApproachLine(src, plan.approach);
  }
  if (plan.sig && !plan.existingSolve) {
    src = insertSolveLine(src, plan.sig);
  }
  if (plan.cases.length && !plan.existingTest) {
    src = appendTestLines(src, plan.cases, paramNamesOf(plan.sig ?? ""));
  }
  return src;
}

/* ----------------------------------- main ---------------------------------- */

const files = walkJavaFiles(REPO)
  .map((abs) => path.relative(REPO, abs).split(path.sep).join("/"))
  .filter((rel) => (ONLY ? rel.includes(ONLY) : true))
  .sort();

const plans = [];
for (const rel of files) {
  const abs = REPO_ROOT_FILE(rel);
  const src = readFileSync(abs, "utf8");
  const plan = planFile(rel, src);
  plans.push(plan);

  if (!APPLY || plan.action === "skip") continue;

  const next = applyPlan(plan, src);
  if (next === src) continue;
  writeFileSync(abs, next, "utf8");
  const check = javacOk(abs);
  if (!check.ok) {
    writeFileSync(abs, src, "utf8");
    plan.action = "reverted";
    plan.note = `javac failed after edit — reverted. ${check.detail.split("\n")[0]}`;
  } else {
    plan.action = `${plan.action} ✓`;
  }
}

/* ---------------------------------- output --------------------------------- */

const pad = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s.padEnd(n));
for (const p of plans) {
  const sig = p.sig ? pad(p.sig, 52) : "";
  const cases = p.cases.length ? `${p.cases.length} case(s)` : "";
  console.log(
    `${pad(p.relPath, 58)} ${pad(p.shape, 5)} ${pad(p.action, 12)} ${pad(sig, 52)} ${pad(cases, 11)} ${p.note}`
  );
}

const actionable = plans.filter((p) => p.action !== "skip");
const noCases = plans.filter(
  (p) => p.action.startsWith("add-solve") && !p.cases.length
);
console.log(`\n${plans.length} files · ${actionable.length} to change · ${noCases.length} left without test cases`);

if (JSON_OUT) {
  mkdirSync(path.dirname(path.resolve(JSON_OUT)), { recursive: true });
  writeFileSync(path.resolve(JSON_OUT), JSON.stringify(plans, null, 2), "utf8");
  console.log(`plan JSON → ${JSON_OUT}`);
}
