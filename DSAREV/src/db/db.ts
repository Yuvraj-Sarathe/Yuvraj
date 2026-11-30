import Dexie, { type Table } from "dexie/dist/dexie.js";
import type {
  Attempt,
  Problem,
  Revision,
  RevisionSet,
  Setting,
  SolutionFile,
  TestCase,
} from "./schema";

class DsaRevDB extends Dexie {
  problems!: Table<Problem, number>;
  solutionFiles!: Table<SolutionFile, number>;
  revisions!: Table<Revision, number>;
  revisionSets!: Table<RevisionSet, number>;
  testCases!: Table<TestCase, number>;
  attempts!: Table<Attempt, number>;
  settings!: Table<Setting, string>;

  constructor() {
    super("dsa-rev");
    this.version(1).stores({
      problems:
        "++id, title, difficulty, status, slug, *topics, nextReviseAt, createdAt",
      codeSnippets: "++id, problemId, [problemId+lang]",
      revisions: "++id, problemId, ratedAt",
      revisionSets: "++id, name",
      settings: "key",
    });
    this.version(2).stores({
      testCases: "++id, problemId",
    });
    // v3 — the repo-driven, Java-only data model. Old rows reference
    // manually-entered problems by id; they are wiped once (settings survive)
    // and the first repo sync repopulates everything.
    this.version(3)
      .stores({
        problems:
          "++id, &groupKey, difficulty, status, *topics, nextReviseAt, createdAt",
        solutionFiles: "++id, &relPath, groupKey",
        codeSnippets: null, // table removed
      })
      .upgrade(async (tx) => {
        for (const name of ["problems", "codeSnippets", "revisions", "testCases", "revisionSets"]) {
          try {
            await tx.table(name).clear();
          } catch {
            /* table may not exist in this version — ignore */
          }
        }
      });
    // v4 — user tags, harness signatures with file-borne test cases, and the
    // attempt buffer (LeetCode-style scratch code). Additive: no data wiped.
    this.version(4).stores({
      problems:
        "++id, &groupKey, difficulty, status, *topics, *tags, nextReviseAt, createdAt",
      attempts: "++id, &problemId",
    });
  }
}

export const db = new DsaRevDB();

/** Create the default revision set on first run (and after v3 wipe). */
export async function ensureDefaults() {
  const count = await db.revisionSets.count();
  if (count === 0) {
    await db.revisionSets.add({
      name: "My Revision Set",
      problemIds: [],
      createdAt: Date.now(),
    });
  }
}
