/**
 * `.dsarevignore` — the revision app's .gitignore.
 *
 * Lives in the tracked repo root and is re-read on every sync, so edits take
 * effect on the next sync (no app restart). Supports two modes:
 *
 *   [exclude]        ← mode header (default): listed items are HIDDEN from the app
 *   [only]           ← listed items are the ONLY ones shown
 *
 * Patterns (one per line, # comments and blank lines ignored):
 *   Basics/Patterns/      folder — everything under it
 *   Temp.java             bare name matches any folder/file with that name
 *   Misc/Draft.java       path-anchored file or folder
 *   !Keep.java            exception — flips the decision for this path
 *
 * Matching is case-insensitive and the LAST matching rule wins
 * (same model as .gitignore). `ignored` files are not scanned at all, so
 * their problems get archived on the next sync (history is kept).
 */

export type IgnoreMode = "exclude" | "only";

export interface IgnoreRule {
  /** normalized: forward slashes, no leading slash, trailing "/" kept */
  pattern: string;
  /** `!pattern` — flips the decision for paths it matches */
  negate: boolean;
}

export interface IgnoreConfig {
  mode: IgnoreMode;
  rules: IgnoreRule[];
}

const ONLY_RE = /^\[only\]$/i;
const EXCLUDE_RE = /^\[exclude\]$/i;

export function parseIgnoreFile(text: string): IgnoreConfig {
  const rules: IgnoreRule[] = [];
  let mode: IgnoreMode = "exclude";
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    if (ONLY_RE.test(line)) {
      mode = "only";
      continue;
    }
    if (EXCLUDE_RE.test(line)) {
      mode = "exclude";
      continue;
    }
    let negate = false;
    let pattern = line;
    if (pattern.startsWith("!")) {
      negate = true;
      pattern = pattern.slice(1).trim();
    }
    if (!pattern) continue;
    pattern = pattern
      .replace(/\\/g, "/")
      .replace(/^\/+/, "")
      .replace(/\/+$/, "/");
    rules.push({ pattern, negate });
  }
  return { mode, rules };
}

function matches(relPath: string, pattern: string): boolean {
  const isDirPattern = pattern.endsWith("/");
  const p = (isDirPattern ? pattern.slice(0, -1) : pattern).toLowerCase();
  if (!p) return false;
  const low = relPath.toLowerCase();
  if (p.includes("/")) {
    // path-anchored: exact file match or a folder prefix
    return low === p || low.startsWith(p + "/");
  }
  // bare token: matches any folder segment or the file name itself
  const segments = low.split("/");
  return segments.some((s) => s === p);
}

/** true = this file should be scanned/shown in the app. */
export function decideInclude(relPath: string, config: IgnoreConfig): boolean {
  // what a matching PLAIN pattern means: include in [only] mode, exclude in
  // [exclude] mode. With no matching rule the opposite of that applies:
  // [exclude] shows everything, [only] shows nothing.
  const plainIncludes = config.mode === "only";
  let decision = !plainIncludes;
  for (const { pattern, negate } of config.rules) {
    if (!matches(relPath, pattern)) continue;
    decision = negate ? !plainIncludes : plainIncludes;
  }
  return decision;
}

/** An empty config = track everything (no ignore file in the repo). */
export const EMPTY_IGNORE: IgnoreConfig = { mode: "exclude", rules: [] };
