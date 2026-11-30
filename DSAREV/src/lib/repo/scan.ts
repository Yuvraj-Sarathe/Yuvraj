import { promises as fs } from "node:fs";
import path from "node:path";
import { buildFileMeta } from "./parse";
import { decideInclude, EMPTY_IGNORE, parseIgnoreFile, type IgnoreConfig } from "./ignore";
import { resolveLcEntries } from "./leetcodeIndex";
import type { ScanResult, ScannedFile } from "./types";

/** Server-side walk of the tracked Java repo. Runs in the Node runtime only. */

const SKIP_DIRS = new Set([
  ".git", ".github", ".idea", ".vscode", ".gradle",
  "node_modules", "out", "bin", "target", "build",
]);

/** The app's .gitignore equivalents (first match wins). */
const IGNORE_FILE_NAMES = [".dsarevignore", "dsa-rev.ignore"];

const MAX_FILES = 5000;

export class RepoScanError extends Error {
  code?: string;
  constructor(message: string, code?: string) {
    super(message);
    this.code = code;
  }
}

export async function scanRepo(root: string): Promise<ScanResult> {
  const abs = path.resolve(root);
  let stat;
  try {
    stat = await fs.stat(abs);
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    throw new RepoScanError(
      code === "ENOENT" ? `Folder not found: ${abs}` : `Cannot read folder: ${abs}`,
      code
    );
  }
  if (!stat.isDirectory()) {
    throw new RepoScanError(`Not a folder: ${abs}`);
  }

  const javaPaths: string[] = [];
  await walk(abs, javaPaths);

  // `.dsarevignore` (repo root) decides which of those files the app tracks
  const ignore = await loadIgnore(abs);
  const keptPaths: string[] = [];
  let ignoredCount = 0;
  for (const full of javaPaths) {
    const relPath = path.relative(abs, full).split(path.sep).join("/");
    if (decideInclude(relPath, ignore)) keptPaths.push(full);
    else ignoredCount++;
  }

  const files: ScannedFile[] = [];
  for (const full of keptPaths) {
    const relPath = path.relative(abs, full).split(path.sep).join("/");
    try {
      const code = await fs.readFile(full, "utf8");
      files.push({ ...buildFileMeta(relPath, code), code });
    } catch {
      // unreadable (locked/syncing) file — skip it, don't fail the whole scan
    }
  }
  await attachLeetCodeUrls(files);
  files.sort((a, b) => a.relPath.localeCompare(b.relPath));
  return { root: abs, files, scanned: javaPaths.length, ignored: ignoredCount };
}

/** Reads `.dsarevignore` (or `dsa-rev.ignore`) from the repo root. */
async function loadIgnore(absRoot: string): Promise<IgnoreConfig> {
  for (const name of IGNORE_FILE_NAMES) {
    try {
      const text = await fs.readFile(path.join(absRoot, name), "utf8");
      return parseIgnoreFile(text);
    } catch {
      // absent or unreadable — try the next candidate
    }
  }
  return EMPTY_IGNORE;
}

/**
 * Files whose header carries `LeetCode NNN` get a direct link to the
 * question and LeetCode's own difficulty: both come from the cached
 * id→{slug, difficulty} index. Files with an explicit `LINK:` header
 * already have their slug and are kept as-is.
 */
async function attachLeetCodeUrls(files: ScannedFile[]): Promise<void> {
  const needIds = [
    ...new Set(
      files.filter((f) => f.lcId !== undefined && !f.slug).map((f) => f.lcId!)
    ),
  ];
  if (needIds.length === 0) return;
  const entries = await resolveLcEntries(needIds);
  if (entries.size === 0) return; // offline with no cache — keep folder hints
  for (const f of files) {
    if (f.lcId === undefined) continue;
    const entry = entries.get(f.lcId);
    if (!entry) continue;
    if (!f.slug) {
      f.slug = entry.slug;
      f.url = `https://leetcode.com/problems/${entry.slug}/`;
    }
    // LeetCode's difficulty is the truth for its own questions
    if (entry.difficulty) f.lcDifficulty = entry.difficulty;
  }
}

async function walk(dir: string, out: string[]): Promise<void> {
  if (out.length >= MAX_FILES) return;
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return; // unreadable subfolder — skip
  }
  for (const e of entries) {
    if (e.name.startsWith(".")) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (SKIP_DIRS.has(e.name)) continue;
      await walk(full, out);
    } else if (e.isFile() && e.name.toLowerCase().endsWith(".java")) {
      out.push(full);
      if (out.length >= MAX_FILES) return;
    }
  }
}
