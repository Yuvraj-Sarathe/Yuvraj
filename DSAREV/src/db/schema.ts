import type {
  Difficulty,
  Lang,
  ProblemStatus,
  Rating,
  Source,
} from "@/lib/constants";

/** One test case carried inside the repo file via `// TEST:` lines. */
export interface RepoCase {
  /** raw argument literals, in // SOLVE: signature order */
  args: string[];
  expected?: string;
}

/**
 * One problem = one logical question, identified by `groupKey` (stable across
 * files and folders). Everything derived from the repo is overwritten by sync;
 * user-owned fields (status, SRS state, userNotes, tags, pinned difficulty)
 * survive.
 */
export interface Problem {
  id?: number;
  groupKey: string;
  title: string;
  /** the //TODO: one-liner from the file header */
  gist?: string;
  source: Source;
  lcId?: number;
  slug?: string; // only when a LINK: key carries a LeetCode URL
  url?: string;
  difficulty: Difficulty;
  topics: string[];
  /** statement assembled from !-marked comment blocks */
  statementMd?: string;
  /** parsed approach notes (//! lines, Time/Space, NOTES:/APPROACH:) */
  notes: string;
  /** app-only notes — never touched by sync */
  userNotes?: string;
  timeComplexity?: string;
  spaceComplexity?: string;
  /** // SOLVE: method signature enabling LeetCode-style harness runs */
  solveSig?: string;
  /** // TEST: cases from the file header — merged with app-local cases */
  repoCases?: RepoCase[];
  /** repo-relative paths of every solution file in this group */
  relPaths: string[];
  /** user tags ("hard", "revisit", …) — never touched by sync */
  tags: string[];
  status: ProblemStatus;
  /** true = the user picked a difficulty in the app; sync keeps it */
  pinnedDifficulty?: boolean;
  /** SRS-lite bookkeeping */
  ease: number;
  intervalDays: number;
  reviseCount: number;
  confidence: number; // 0..4, 0 = never revised
  firstSolvedAt?: number;
  lastRevisedAt?: number;
  /** when the next revision is due (ms epoch); new problems start due now */
  nextReviseAt?: number;
  /** sync bookkeeping */
  lastSyncedAt?: number;
  /** group vanished from the repo — hidden from lists, history kept */
  archived?: boolean;
  createdAt: number;
  updatedAt: number;
}

/** One tracked .java file (the editable copy lives here, synced to disk). */
export interface SolutionFile {
  id?: number;
  relPath: string; // unique, e.g. "Basics/Basic Hashing/Two_Sum.java"
  groupKey: string;
  /** display name (prettified filename) */
  name: string;
  lang: Lang;
  code: string;
  /** local edits not yet written back to the repo file */
  dirty?: boolean;
  /** file vanished from disk while it had unsaved local edits */
  missing?: boolean;
  updatedAt: number;
}

export interface Revision {
  id?: number;
  problemId: number;
  ratedAt: number;
  rating: Rating;
  note?: string;
  lang?: Lang;
}

export interface RevisionSet {
  id?: number;
  name: string;
  problemIds: number[];
  createdAt: number;
}

export interface TestCase {
  id?: number;
  problemId: number;
  input: string; // stdin for the run
  expected?: string; // expected stdout (optional → just shows output)
  /** solve-mode arguments (raw literals) — used when running against // SOLVE: */
  args?: string[];
  note?: string;
  order: number;
}

/** The in-progress LeetCode-style attempt (never written to the repo). */
export interface Attempt {
  id?: number;
  problemId: number;
  code: string;
  updatedAt: number;
}

export interface Setting {
  key: string;
  value: unknown;
}
