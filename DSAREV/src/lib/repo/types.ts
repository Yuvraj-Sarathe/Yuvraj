import type { Difficulty, Source } from "@/lib/constants";

/**
 * Metadata parsed out of a single `.java` file in the tracked repo.
 * Shared between the server scanner (node:fs) and the client sync engine.
 */
export interface RepoFileMeta {
  /** Repo-relative path with forward slashes, e.g. "Basics/Basic Hashing/Two_Sum.java" */
  relPath: string;
  /** Folder parts leading to the file, e.g. ["Basics", "Basic Hashing"] */
  parts: string[];
  fileName: string;
  /** Display title — prettified filename, or the TITLE: header key */
  title: string;
  /** Stable identity for the problem this file solves (variants merge together) */
  groupKey: string;
  /** Derived from folder path (+ TOPIC(S): header keys) */
  topics: string[];
  /** Easy/Medium/Hard folder hint or DIFFICULTY: key, else "Unknown" */
  difficulty: Difficulty;
  source: Source;
  lcId?: number;
  slug?: string;
  /** https://leetcode.com/problems/<slug>/ — resolved from lcId via the cached index */
  url?: string;
  /** LeetCode's official Easy/Medium/Hard (authoritative over folder hints) */
  lcDifficulty?: Difficulty;
  /** The //TODO: one-liner (LeetCode tail stripped) */
  gist?: string;
  /** Statement assembled from !-marked comment blocks */
  statementMd?: string;
  /** Approach notes: //! lines, NOTES:/APPROACH: keys, Time/Space lines */
  notes: string;
  timeComplexity?: string;
  spaceComplexity?: string;
  /** // SOLVE: method signature for harness runs (raw string) */
  solveSig?: string;
  /** // TEST: cases (args are raw literals in signature order) */
  testCases: { args: string[]; expected?: string }[];
}

export interface ScannedFile extends RepoFileMeta {
  code: string;
}

export interface ScanResult {
  root: string;
  files: ScannedFile[];
  /** number of .java files discovered (files[] may be smaller if some failed to read) */
  scanned: number;
  /** files excluded by .dsarevignore (problems they fed are archived on sync) */
  ignored: number;
}
