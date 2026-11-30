/**
 * Docs pass: inserts `/* ! ... *​/` statement blocks and `//!` approach lines
 * into every .java file listed in scripts/docs-content-{1,2,3}.json — but only
 * the side(s) the file is still missing (parse.ts semantics). Insertion goes at
 * the end of the header comment region (right before the first code line).
 * Every edit is javac-validated (same ListNode/TreeNode stub injection as the
 * app harness) and reverted on failure.
 */
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = "C:\\Users\\yuvra\\OneDrive\\Desktop\\Yuvraj\\DSA-in-Java";

/* ------------------------------ content ------------------------------ */

const entries = {};
for (const n of [1, 2, 3]) {
  Object.assign(
    entries,
    JSON.parse(readFileSync(path.join(__dirname, `docs-content-${n}.json`), "utf8"))
  );
}

/* parse.ts semantics: a block-comment line starting with "!" */
function hasStatement(src) {
  let inBlock = false;
  for (const raw of src.split(/\r?\n/)) {
    const t = raw.trim();
    if (inBlock) {
      const inner = t.replace(/\*+\/$/, "").replace(/^\*+\s?/, "");
      if (t.endsWith("*/")) {
        if (inner.startsWith("!") && inner.slice(1).trim()) return true;
        inBlock = false;
      } else if (inner.startsWith("!") && inner.slice(1).trim()) return true;
      continue;
    }
    if (t.startsWith("/*")) {
      inBlock = true;
      const inner = t.replace(/^\/\*+/, "").replace(/\*\/$/, "").trim();
      if (inner.startsWith("!") && inner.slice(1).trim()) return true;
    }
  }
  return false;
}

function hasApproach(src) {
  return src.split(/\r?\n/).some((raw) => {
    const t = raw.trim();
    if (!t.startsWith("//")) return false;
    const text = t.replace(/^\/+/, "").trim();
    return text.startsWith("!") && text.slice(1).trim();
  });
}

/* Malformed pre-existing blocks to drop first (FIZZBUZZ's * / & / ~ broken
 * statement, Kth_Symbol's ALGO block that parses as a statement). */
const SPECIAL_REMOVE = new Map([
  ["Misc/FIZZBUZZ.java", /\/\*\r?\n! Given an integer n[\s\S]*?\*\/\r?\n\r?\n/],
  ["Recursion/Medium/Kth_Symbol.java", /\/\*\r?\n! ALGO:[\s\S]*?\*\/\r?\n\r?\n/],
]);

/* ----------------------------- insertion ----------------------------- */

/** index of the first non-comment line (inBlock-aware) */
function findInsertIndex(lines) {
  let inBlock = false;
  for (let i = 0; i < lines.length; i++) {
    const t = lines[i].trim();
    if (inBlock) {
      if (t.includes("*/")) inBlock = false;
      continue;
    }
    if (t.startsWith("//")) continue;
    if (t.startsWith("/*")) {
      if (!t.endsWith("*/")) inBlock = true;
      continue;
    }
    if (t === "") continue;
    return i;
  }
  return lines.length;
}

function buildInsert(entry, wantStmt, wantAppr, leadingBlank, trailingBlank) {
  const c = [];
  if (leadingBlank) c.push("");
  let firstBlock = true;
  if (wantStmt) {
    for (const para of entry.statement ?? []) {
      if (!firstBlock) c.push("");
      c.push("/*");
      c.push("! " + para);
      c.push("*/");
      firstBlock = false;
    }
  }
  if (wantStmt && wantAppr) c.push("");
  if (wantAppr) for (const l of entry.approach ?? []) c.push("//! " + l);
  if (trailingBlank) c.push("");
  return c;
}

/* ------------------------ javac validation --------------------------- */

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
  return out.join("");
}

function javacOk(file) {
  const tmp = mkdtempSync(path.join(os.tmpdir(), "dsa-docs-"));
  try {
    const src = readFileSync(file, "utf8");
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
      { timeout: 60_000, encoding: "utf8", windowsHide: true }
    );
    if (r.status === 0) return "";
    // Some files reference classes that live in sibling repo files
    // (L09Collections -> Custom_Collections, RatingComparator -> MovieComparable,
    // Custom -> Student). Retry once with the repo on the sourcepath so javac
    // can resolve those (plus the tmp stubs).
    const r2 = spawnSync(
      "javac",
      [
        "-encoding",
        "UTF-8",
        "-sourcepath",
        tmp + path.delimiter + REPO,
        "-d",
        tmp,
        file,
      ],
      { timeout: 120_000, encoding: "utf8", windowsHide: true }
    );
    return r2.status === 0 ? "" : (r2.stderr || "").trim();
  } finally {
    try {
      rmSync(tmp, { recursive: true, force: true });
    } catch {
      /* best effort */
    }
  }
}

/* -------------------------------- main ------------------------------- */

const DRY = process.argv.includes("--dry");
const results = [];
let edited = 0;
let skipped = 0;
let failed = 0;

for (const [rel, entry] of Object.entries(entries)) {
  const abs = path.join(REPO, ...rel.split("/"));
  const original = readFileSync(abs, "utf8");
  let src = original;

  const rm = SPECIAL_REMOVE.get(rel);
  if (rm && rm.test(src)) src = src.replace(rm, "");

  const stmtParas = entry.statement ?? [];
  const apprLines = entry.approach ?? [];
  // forceApproach (SortbyFreq) must not stack duplicates on re-runs: if one of
  // OUR approach lines is already present, treat the approach side as done.
  const apprAlready = entry.forceApproach
    ? apprLines.some((l) => src.includes(l))
    : false;
  const wantStmt = stmtParas.length > 0 && !hasStatement(src);
  const wantAppr =
    apprLines.length > 0 &&
    !apprAlready &&
    (entry.forceApproach === true || !hasApproach(src));

  if (!wantStmt && !wantAppr) {
    skipped++;
    results.push(`= ${rel} (nothing missing)`);
    continue;
  }

  const eol = src.includes("\r\n") ? "\r\n" : "\n";
  const lines = src.split(/\r?\n/);
  const idx = findInsertIndex(lines);
  let p = idx;
  while (p > 0 && lines[p - 1].trim() === "") p--;
  // blank line separating content from the first code line?
  const trailingBlank = p === idx ? !(idx > 0 && lines[idx - 1].trim() === "") : false;
  const leadingBlank = p > 0;

  const content = buildInsert(entry, wantStmt, wantAppr, leadingBlank, trailingBlank);

  if (DRY) {
    const preview = [
      ...lines.slice(Math.max(0, p - 2), p),
      ...content,
      "   …(code continues)",
      ...lines.slice(idx, idx + 2),
    ];
    results.push(
      `? ${rel} — would add ${[wantStmt && "stmt", wantAppr && "appr"]
        .filter(Boolean)
        .join("+")}\n${preview.map((l) => "    |" + l).join("\n")}`
    );
    continue;
  }

  const out = [...lines.slice(0, p), ...content, ...lines.slice(p)].join(eol);
  writeFileSync(abs, out, "utf8");

  const err = javacOk(abs);
  if (err) {
    // Is the failure pre-existing? (cross-file default-package refs like
    // L09Collections -> Custom_Collections, or HackerRank files whose public
    // class doesn't match the filename). Compile the ORIGINAL content in a
    // scratch file: if it fails too, the file never compiled standalone and a
    // comment-only edit can't have caused it — keep the edit.
    const scratch = path.join(
      os.tmpdir(),
      `docs-orig-${Date.now()}-${Math.random().toString(36).slice(2)}.java`
    );
    let origFails = false;
    try {
      writeFileSync(scratch, original, "utf8");
      origFails = javacOk(scratch) !== "";
    } finally {
      try {
        rmSync(scratch, { force: true });
      } catch {
        /* best effort */
      }
    }
    if (origFails) {
      edited++;
      results.push(`~ ${rel} (javac fails pre-existing — edit kept)`);
      continue;
    }
    writeFileSync(abs, original, "utf8");
    failed++;
    results.push(`! ${rel} — javac FAILED, reverted\n    ${err.split("\n")[0]}`);
  } else {
    edited++;
    results.push(
      `+ ${rel} (${[wantStmt && "stmt", wantAppr && "appr"].filter(Boolean).join("+")})`
    );
  }
}

console.log(results.join("\n"));
console.log(`\nedited=${edited} skipped=${skipped} failed=${failed}`);
