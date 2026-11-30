/**
 * Utilities around the `// SOLVE:` method signature convention and the
 * `// TEST:` argument literals. Pure functions — shared by the server
 * parser, the client sync/run code and the repo-population script.
 *
 *   // SOLVE: int[] twoSum(int[] nums, int target)
 *   // SOLVE: static int fact(int n)
 *   // TEST: nums=[2,7,11,15], target=9 -> [0,1]
 *
 * Argument literals are a JSON-ish subset:
 *   42  -3  3.14  true  false  null  "text with \n escapes"  'c'
 *   [1,2,3]  [[1,2],[3]]  ["a","b"]  (nested arrays allowed)
 */

export interface SolveParam {
  type: string;
  name?: string;
}

export interface SolveSig {
  isStatic: boolean;
  ret: string;
  name: string;
  params: SolveParam[];
}

/* --------------------------------- literals --------------------------------- */

/** Unescape a TEST expectation: \n \t \\ \" become real characters. */
export function unescapeLiteral(s: string): string {
  let out = "";
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === "\\" && i + 1 < s.length) {
      const n = s[++i];
      if (n === "n") out += "\n";
      else if (n === "t") out += "\t";
      else if (n === "\\") out += "\\";
      else if (n === '"') out += '"';
      else out += "\\" + n;
    } else {
      out += c;
    }
  }
  return out;
}

/**
 * Splits `s` on `sep` occurring at bracket/quote depth 0, returning the
 * trimmed parts. Respects [], () and quotes so `[1,2], "a,b"` splits in two.
 */
export function splitTopLevel(s: string, sep: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let quote: string | null = null;
  let cur = "";
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quote) {
      cur += c;
      if (c === "\\" && i + 1 < s.length) {
        cur += s[++i];
      } else if (c === quote) {
        quote = null;
      }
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

/** Index of the first `needle` at bracket/quote depth 0, or -1. */
function topLevelIndexOf(s: string, needle: string): number {
  let depth = 0;
  let quote: string | null = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quote) {
      if (c === "\\") i++;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'") {
      quote = c;
      continue;
    }
    if (c === "[" || c === "(" || c === "<") depth++;
    else if (c === "]" || c === ")" || c === ">") depth = Math.max(0, depth - 1);
    if (depth === 0 && s.startsWith(needle, i)) return i;
  }
  return -1;
}

export interface ParsedTestCase {
  /** raw argument literals, in signature order */
  args: string[];
  expected?: string;
}

/**
 * Parses one `// TEST:` line body: `name=lit, name=lit -> expected`.
 * Returns null when the line has no top-level `->` (not a real case).
 */
export function parseTestLine(body: string): ParsedTestCase | null {
  const arrow = topLevelIndexOf(body, "->");
  if (arrow === -1) return null;
  const argsPart = body.slice(0, arrow).trim();
  const expectedPart = body.slice(arrow + 2).trim();

  const args =
    argsPart === ""
      ? []
      : splitTopLevel(argsPart, ",").map((part) => {
          const eq = topLevelIndexOf(part, "=");
          // `name=lit` → keep only the literal; bare `lit` stays as-is
          return eq > 0 ? part.slice(eq + 1).trim() : part;
        });

  return {
    args,
    // `""` = the empty string (empty after the arrow just means "no expectation")
    expected:
      expectedPart === ""
        ? undefined
        : expectedPart === '""'
          ? ""
          : unescapeLiteral(expectedPart),
  };
}

/**
 * Parses an "args" input string like `nums=[2,7], target=9` into raw literals.
 * (Same grammar as // TEST: argument lists.)
 */
export function parseArgsInput(s: string): string[] {
  return splitTopLevel(s, ",").map((part) => {
    const eq = topLevelIndexOf(part, "=");
    return eq > 0 ? part.slice(eq + 1).trim() : part;
  });
}

/* -------------------------------- signatures -------------------------------- */

const SCALARS = new Set([
  "int", "long", "short", "byte", "double", "float", "boolean", "char", "String",
]);
const BOXED = new Set([
  "Integer", "Long", "Double", "Float", "String", "Character", "Boolean",
]);
/** True when a (param or return) type can be built/serialized by the harness. */
export function isSupportedType(type: string): boolean {
  const t = type.trim();
  if (t === "void" || t === "ListNode" || t === "TreeNode") return true;
  if (SCALARS.has(t) || BOXED.has(t)) return true; // boxed normalizes at the harness boundary
  if (t.endsWith("[]")) {
    return isSupportedType(t.slice(0, -2));
  }
  const listList = t.match(/^List<List<(.+)>>$/);
  if (listList) return BOXED.has(listList[1].trim());
  const list = t.match(/^List<(.+)>$/);
  if (list) {
    const el = list[1].trim();
    return isSupportedType(el) && !el.includes("<");
  }
  const set = t.match(/^Set<(Integer|String|Character|Long)>$/);
  if (set) return true;
  return false;
}

/**
 * Parses a `// SOLVE:` signature like `static int[] twoSum(int[] nums, int target)`.
 * Accepts parameter lists with or without argument names.
 */
export function parseSolveSig(sig: string): SolveSig | null {
  const s = sig.trim().replace(/\s+/g, " ");
  if (!s) return null;
  let isStatic = false;
  let rest = s;
  const staticM = rest.match(/^static\s+(.*)$/);
  if (staticM) {
    isStatic = true;
    rest = staticM[1];
  }
  const m = rest.match(/^(.+?)\s+([A-Za-z_]\w*)\s*\((.*)\)$/);
  if (!m) return null;
  const ret = m[1].trim();
  const name = m[2];
  const params: SolveParam[] =
    m[3].trim() === ""
      ? []
      : splitTopLevel(m[3], ",").map((p) => {
          // `int[] nums` → {type:"int[]", name:"nums"}; `int[]` → {type:"int[]"}
          const t = splitTopLevel(p, " ").filter(Boolean);
          if (t.length >= 2) return { type: t.slice(0, -1).join(" "), name: t[t.length - 1] };
          return { type: t[0] ?? "" };
        });
  if (!ret || !name) return null;
  return { isStatic, ret, name, params };
}

/** Every param type and the return type must be harness-supported. */
export function isSupportedSig(sig: SolveSig): boolean {
  return sig.params.every((p) => isSupportedType(p.type)) && isSupportedType(sig.ret);
}

/** The empty LeetCode-style attempt stub shown in the editor. */
export function buildAttemptStub(sig: SolveSig): string {
  const params = sig.params
    .map((p, i) => `${p.type} ${p.name ?? `arg${i + 1}`}`)
    .join(", ");
  const stat = sig.isStatic ? "static " : "";
  const lines = [
    "class Solution {",
    `    public ${stat}${sig.ret} ${sig.name}(${params}) {`,
    "        // TODO: implement your solution",
    "",
  ];
  if (sig.ret !== "void") {
    lines.push('        throw new UnsupportedOperationException("TODO: implement");');
  }
  lines.push("    }", "}", "");
  return lines.join("\n");
}
