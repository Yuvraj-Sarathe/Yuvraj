import type { Difficulty, Source } from "@/lib/constants";
import { parseTestLine } from "@/lib/sigs";
import type { RepoFileMeta } from "./types";

/**
 * Parses the per-file "problem header" convention of the tracked repo
 * (see the README addendum in DSA-in-Java):
 *
 *   //TODO: <one-line gist> - LeetCode 70        ← gist + optional LC id
 *   // Time: O(n) ... / // Space: O(n) ...       ← complexity (+ notes)
 *   /*
 *   ! First statement paragraph
 *   !
 *   ! Second paragraph
 *   * /                                         ← !-marked block → statement
 *   //! note anywhere in the file               ← approach note
 *   Generic keys (any header comment):
 *   // PROBLEM:, TITLE:, LINK:, TOPIC(S):, TAG(S):,
 *   // DIFFICULTY:, SOURCE:, NOTES:, APPROACH:, STATEMENT:
 */

export interface ParsedHeader {
  gist?: string;
  statementMd?: string;
  /** //! lines + NOTES:/APPROACH: + Time/Space lines, in file order */
  notesLines: string[];
  lcId?: number;
  slugFromLink?: string;
  sourceHint?: Source;
  topics: string[];
  difficulty?: Difficulty;
  titleOverride?: string;
  timeComplexity?: string;
  spaceComplexity?: string;
  /** the // SOLVE: method signature (raw string) */
  solveSig?: string;
  /** // TEST: cases parsed from the file (args are raw literals) */
  testCases: { args: string[]; expected?: string }[];
}

const KEY_RE =
  /^@?(PROBLEM|TITLE|LINK|URL|TOPICS?|TAGS?|DIFFICULTY|SOURCE|NOTES?|APPROACH|STATEMENT)\s*[:\-–]\s*(.*)$/i;
const TODO_RE = /^(?:TODO|PROBLEM)\b\s*[:\-–]?\s*(.*)$/i;
const LC_ID_RE = /(?:LeetCode|LC)\s*#?(\d+)/i;
const LC_TAIL_RE = /\s*[-–—]\s*(?:LeetCode|LC)\s*#?(\d+)\s*$/i;
/** a bare "LEETCODE 451" / "LC 451" line — an id declaration, not prose */
const LC_ONLY_RE = /^(?:LEETCODE|LC)\s*#?(\d+)\s*[.。]?\s*$/i;
const HR_RE = /\bHackerRank\b/i;
const GFG_RE = /\bGeeksforGeeks\b|\bGFG\b/i;
const CF_RE = /\bCodeforces\b/i;
const TIME_KEY_RE = /^(TIME|SPACE)\s*[:\-–]\s*(.+)$/i;
const SOLVE_RE = /^SOLVE\s*[:\-–]\s*(.+)$/i;
const TEST_RE = /^TEST\s*[:\-–]\s*(.+)$/i;

/** Looks like actual code (end of the comment header region). */
const CODE_LINE_RE =
  /^(?:import\s|package\s|#include|using\s|def\s|from\s+\w+\s+import|class\s+\w|public\s|private\s|@\w)/;

const DIFFICULTY_FOLDERS = new Set(["easy", "medium", "hard"]);

const SMALL_WORDS = new Set([
  "of", "a", "an", "the", "in", "on", "to", "for", "with", "and", "or", "at", "by",
]);

/* ------------------------------ header parser ------------------------------ */

export function parseHeader(content: string): ParsedHeader {
  const lines = content.split(/\r?\n/);

  const result: ParsedHeader = { notesLines: [], topics: [], testCases: [] };
  let gist = "";
  const statementChunks: string[] = [];
  const structuredStatement: string[] = [];
  let inStatement = false;

  let inBlock = false; // inside a /* … */ block comment
  let blockPara: string[] = []; // !-marked lines in the current block
  let headerRegion = true; // before the first code line
  let scanned = 0;

  for (const raw of lines) {
    const trimmed = raw.trim();

    // block comments are processed anywhere in the file (statements often
    // live below the code, but !-marked ones are always statements)
    if (inBlock) {
      const inner = trimmed.replace(/\*+\/$/, "").replace(/^\*+\s?/, "");
      if (trimmed.endsWith("*/")) {
        if (inner.trim()) processBlockLine(inner.trim());
        inBlock = false;
        flushBlockPara();
      } else if (inner.trim()) {
        processBlockLine(inner.trim());
      }
      continue;
    }
    if (trimmed.startsWith("/*")) {
      flushBlockPara();
      inBlock = true;
      const inner = trimmed.replace(/^\/\*+/, "").replace(/\*\/$/, "").trim();
      if (inner) processBlockLine(inner);
      continue;
    }

    if (trimmed.startsWith("//")) {
      const text = trimmed.replace(/^\/\/+/, "").trim();
      // //! notes are collected anywhere in the file
      if (text.startsWith("!")) {
        processNoteLine(text.slice(1).trim());
      } else {
        // header keys and SOLVE/TEST lines work anywhere in the file (test
        // cases often live below the code); only the scan counter tracks the
        // true header region
        processHeaderLine(text);
        if (text && headerRegion) scanned++;
      }
      continue;
    }

    // non-comment, non-empty line
    if (trimmed && headerRegion && scanned > 0 && CODE_LINE_RE.test(trimmed)) {
      headerRegion = false;
    }
  }
  flushBlockPara();

  function processHeaderLine(text: string) {
    if (!text) {
      // blank comment line ends multi-line STATEMENT capture
      if (inStatement && structuredStatement.length) inStatement = false;
      return;
    }
    if (!inStatement && scanned < 4) {
      const todo = text.match(TODO_RE);
      if (todo && todo[1]) {
        gist = todo[1];
        const idTail = gist.match(LC_TAIL_RE);
        if (idTail) {
          result.lcId = Number(idTail[1]);
          gist = gist.replace(LC_TAIL_RE, "").trim();
        } else {
          const idAny = gist.match(LC_ID_RE);
          if (idAny) result.lcId = Number(idAny[1]);
        }
        if (HR_RE.test(gist)) result.sourceHint = "hackerrank";
        else if (GFG_RE.test(gist)) result.sourceHint = "gfg";
        else if (CF_RE.test(gist)) result.sourceHint = "other";
        return;
      }
      // bare "// LEETCODE 451" header comment
      tryCaptureLcOnly(text);
    }
    const key = text.match(KEY_RE);
    if (key) {
      const name = key[1].toUpperCase().replace(/S$/, "");
      const value = key[2].trim();
      switch (name) {
        case "TITLE":
          if (value) result.titleOverride = value.replace(/\.java$/i, "").trim();
          break;
        case "LINK":
        case "URL": {
          const m = value.match(/leetcode\.com\/problems\/([a-z0-9-]+)/i);
          if (m) {
            result.slugFromLink = m[1];
            result.sourceHint = "leetcode";
            const id = value.match(LC_ID_RE);
            if (id) result.lcId = Number(id[1]);
          }
          break;
        }
        case "TOPIC":
        case "TAG":
          for (const t of value.split(/[,;]/)) if (t.trim()) result.topics.push(t.trim());
          break;
        case "DIFFICULTY": {
          const d = value.toLowerCase();
          if (d.startsWith("easy")) result.difficulty = "Easy";
          else if (d.startsWith("med")) result.difficulty = "Medium";
          else if (d.startsWith("hard")) result.difficulty = "Hard";
          break;
        }
        case "SOURCE":
          if (/leetcode/i.test(value)) result.sourceHint = "leetcode";
          else if (/hackerrank/i.test(value)) result.sourceHint = "hackerrank";
          else if (/geeks|gfg/i.test(value)) result.sourceHint = "gfg";
          break;
        case "STATEMENT":
          inStatement = true;
          if (value) structuredStatement.push(value);
          break;
        case "NOTE":
        case "APPROACH":
          if (value) result.notesLines.push(value);
          break;
        case "PROBLEM":
          // "PROBLEM: <gist>" without TODO — treat like a gist
          if (!gist && value) {
            gist = value;
            const id = value.match(LC_TAIL_RE);
            if (id) {
              result.lcId = Number(id[1]);
              gist = value.replace(LC_TAIL_RE, "").trim();
            }
          }
          break;
      }
      return;
    }
    // complexity lines also become notes, keeping the original context
    const time = text.match(TIME_KEY_RE);
    if (time) {
      const label = time[1].toUpperCase() === "TIME" ? "Time" : "Space";
      if (label === "Time" && !result.timeComplexity) result.timeComplexity = time[2].trim();
      if (label === "Space" && !result.spaceComplexity) result.spaceComplexity = time[2].trim();
      result.notesLines.push(`${label}: ${time[2].trim()}`);
      return;
    }
    // // SOLVE: <method signature> — the harness entry point for LeetCode-style runs
    const solve = text.match(SOLVE_RE);
    if (solve) {
      if (!result.solveSig) result.solveSig = solve[1].trim();
      return;
    }
    // // TEST: args -> expected — a runnable test case
    const test = text.match(TEST_RE);
    if (test) {
      const c = parseTestLine(test[1]);
      if (c && result.testCases.length < 60) result.testCases.push(c);
      return;
    }
    // continuation of STATEMENT:
    if (inStatement && structuredStatement.length < 60) {
      structuredStatement.push(text);
    }
  }

  /** `//! LEETCODE 451`-style bare id lines (and `// LEETCODE 451`) — capture
   *  the id when the TODO line didn't carry one. Whole-line match only, so
   *  prose like "same idea as LeetCode 53" is never mistaken for an id. */
  function tryCaptureLcOnly(text: string): boolean {
    if (result.lcId !== undefined) return false;
    const m = text.match(LC_ONLY_RE);
    if (!m) return false;
    result.lcId = Number(m[1]);
    if (!result.sourceHint) result.sourceHint = "leetcode";
    return true;
  }

  /** `//! note` line (anywhere) or NOTES:/APPROACH: value */
  function processNoteLine(text: string) {
    if (!text) return;
    if (tryCaptureLcOnly(text)) return;
    const time = text.match(TIME_KEY_RE);
    if (time) {
      const label = time[1].toUpperCase() === "TIME" ? "Time" : "Space";
      if (label === "Time" && !result.timeComplexity) result.timeComplexity = time[2].trim();
      if (label === "Space" && !result.spaceComplexity) result.spaceComplexity = time[2].trim();
    }
    result.notesLines.push(text);
  }

  /** collect consecutive !-marked lines inside block comments as paragraphs */
  function processBlockLine(text: string) {
    const m = text.match(/^!+\s?(.*)$/);
    if (m) blockPara.push(m[1]);
  }

  function flushBlockPara() {
    if (blockPara.length) {
      const para = blockPara.join(" ").trim();
      if (para) statementChunks.push(para);
      blockPara = [];
    }
  }

  const gistClean = gist.trim();
  if (gistClean) result.gist = gistClean;
  if (statementChunks.length) {
    result.statementMd = [
      ...(gistClean ? [gistClean] : []),
      ...statementChunks,
    ].join("\n\n");
  } else if (structuredStatement.length) {
    result.statementMd = structuredStatement.join("\n");
  } else if (gistClean) {
    result.statementMd = gistClean;
  }

  return result;
}

/* --------------------------- filename derivation --------------------------- */

/**
 * Stable identity for a problem across files and folders.
 * Lowercase, alphanumeric-only, with a trailing "2" variant suffix dropped
 * ("String_Palindrome2" == "String_Palindrome"). A bare digit before the 2
 * (or multi-digit tails) is never stripped, so "Pattern1"–"Pattern17" stay
 * distinct.
 */
export function groupKeyFor(fileName: string): string {
  const base = fileName.replace(/\.java$/i, "");
  let key = base.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (key.length > 3 && /[a-z]2$/.test(key)) key = key.slice(0, -1);
  return key;
}

/** "Merge_Two_Sorted_Lists" → "Merge Two Sorted Lists", "TOH" → "TOH". */
export function titleFor(fileName: string): string {
  const base = fileName.replace(/\.java$/i, "");
  const words = base
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .split(/[-_.\s]+/)
    .filter(Boolean);
  return words
    .map((w, i) => {
      const lower = w.toLowerCase();
      if (/^[A-Z0-9]+$/.test(w)) return w; // all-caps token (TOH, FIZZBUZZ)
      if (i > 0 && SMALL_WORDS.has(lower)) return lower;
      return w.charAt(0).toUpperCase() + w.slice(1);
    })
    .join(" ");
}

/** Topic tags from the folder chain, ignoring difficulty-only folders. */
export function topicsFromFolders(parts: string[]): string[] {
  return parts.filter((p) => p && !DIFFICULTY_FOLDERS.has(p.toLowerCase()));
}

/** Easy/Medium/Hard from folder names, if any. */
export function difficultyFromFolders(parts: string[]): Difficulty | undefined {
  for (const p of parts) {
    const d = p.toLowerCase();
    if (d === "easy") return "Easy";
    if (d === "medium") return "Medium";
    if (d === "hard") return "Hard";
  }
  return undefined;
}

/** Full metadata for one file. */
export function buildFileMeta(relPath: string, code: string): RepoFileMeta {
  const parts = relPath.split("/").slice(0, -1);
  const fileName = relPath.split("/").pop() ?? relPath;
  const parsed = parseHeader(code);

  const folderTopics = topicsFromFolders(parts);
  const topics = [...new Set([...folderTopics, ...parsed.topics])];
  const difficulty =
    parsed.difficulty ?? difficultyFromFolders(parts) ?? "Unknown";
  const source: Source =
    parsed.sourceHint ?? (parsed.lcId !== undefined ? "leetcode" : "custom");

  return {
    relPath,
    parts,
    fileName,
    title: parsed.titleOverride ?? titleFor(fileName),
    groupKey: groupKeyFor(fileName),
    topics,
    difficulty,
    source,
    lcId: parsed.lcId,
    slug: parsed.slugFromLink,
    gist: parsed.gist,
    statementMd: parsed.statementMd,
    notes: parsed.notesLines.join("\n"),
    timeComplexity: parsed.timeComplexity,
    spaceComplexity: parsed.spaceComplexity,
    solveSig: parsed.solveSig,
    testCases: parsed.testCases,
  };
}
