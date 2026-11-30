// Emits per-folder digests of every .java file in the tracked repo:
// flags (statement/approach presence) + full source, for doc-content authoring.
import { readFileSync, readdirSync, statSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import path from "node:path";
import os from "node:os";

const REPO = "C:\\Users\\yuvra\\OneDrive\\Desktop\\Yuvraj\\DSA-in-Java";
const OUT = path.join(os.tmpdir(), "opencode", "docs-digest");

function walk(dir, base = "") {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...walk(path.join(dir, e.name), rel));
    else if (e.name.endsWith(".java")) out.push(rel);
  }
  return out;
}

/** parse.ts semantics: inside a block comment, a content line starting with "!" */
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
    const text = t.replace(/^\/\/+/, "").trim();
    return text.startsWith("!") && text.slice(1).trim();
  });
}

const files = walk(REPO).sort();
const groups = new Map();
for (const rel of files) {
  // group by first two segments (Basics subfolders get their own digest)
  const segs = rel.split("/");
  const top = segs.length > 2 ? segs.slice(0, 2).join("/") : segs[0];
  if (!groups.has(top)) groups.set(top, []);
  groups.get(top).push(rel);
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const summary = [];
let n = 0;
for (const [top, rels] of groups) {
  const parts = [];
  for (const rel of rels) {
    const src = readFileSync(path.join(REPO, rel), "utf8");
    const s = hasStatement(src) ? 1 : 0;
    const a = hasApproach(src) ? 1 : 0;
    n++;
    summary.push(`${s}${a} ${rel}`);
    parts.push(
      `### ${rel}  [stmt=${s} appr=${a}]\n` + "```java\n" + src.replace(/\r\n/g, "\n") + "```\n"
    );
  }
  writeFileSync(
    path.join(OUT, `${top.replace(/[^\w.-]+/g, "_").replace(/^Basics_/, "")}.md`),
    parts.join("\n")
  );
}

writeFileSync(path.join(OUT, "_summary.txt"), summary.join("\n") + `\n\ntotal=${n}\n`);
console.log(`digest written to ${OUT} — ${files.length} files in ${groups.size} folders`);
