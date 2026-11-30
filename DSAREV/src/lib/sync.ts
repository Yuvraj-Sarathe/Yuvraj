import { useSyncExternalStore } from "react";
import { db, ensureDefaults } from "@/db/db";
import type { Problem } from "@/db/schema";
import type { ScanResult, ScannedFile } from "@/lib/repo/types";

/**
 * The client sync engine: pulls the tracked repo through /api/repo/scan and
 * upserts problems + solution files into IndexedDB.
 *
 * Repo-derived fields (title, statement, notes, topics, difficulty, files)
 * are overwritten on every sync. User-owned fields (status, SRS state,
 * userNotes, pinned difficulty) survive. Files with unsaved local edits
 * (`dirty`) are never clobbered by the disk version — push them with
 * "Save to file" first.
 */

export const DEFAULT_REPO_PATH = "C:\\Users\\yuvra\\OneDrive\\Desktop\\Yuvraj\\DSA-in-Java";

export const SETTING_REPO_PATH = "repoPath";
export const SETTING_LAST_SYNC = "lastSync";
export const SETTING_AUTO_SYNC = "autoSync";

export interface LastSyncInfo {
  at: number;
  files: number;
  problems: number;
  repoPath: string;
}

export interface SyncStats {
  files: number;
  problems: number;
  created: number;
  updated: number;
  at: number;
}

export async function getRepoPath(): Promise<string> {
  const s = await db.settings.get(SETTING_REPO_PATH);
  return typeof s?.value === "string" && s.value.trim() ? s.value : DEFAULT_REPO_PATH;
}

export async function setRepoPath(repoPath: string): Promise<void> {
  await db.settings.put({ key: SETTING_REPO_PATH, value: repoPath.trim() });
}

export async function getAutoSync(): Promise<boolean> {
  const s = await db.settings.get(SETTING_AUTO_SYNC);
  return s?.value !== false; // default on
}

/* ------------------------------- state store ------------------------------- */

export type SyncPhase = "idle" | "syncing" | "ok" | "error";

export interface SyncState {
  phase: SyncPhase;
  message?: string;
  stats?: SyncStats;
}

let state: SyncState = { phase: "idle" };
const listeners = new Set<() => void>();

function setState(patch: Partial<SyncState>) {
  state = { ...state, ...patch };
  for (const l of listeners) l();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useSyncState(): SyncState {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

/* --------------------------------- the sync -------------------------------- */

export async function runSync(opts?: { repoPath?: string }): Promise<SyncStats> {
  if (state.phase === "syncing") throw new Error("A sync is already running");
  setState({ phase: "syncing", message: undefined });
  try {
    const repoPath = opts?.repoPath?.trim() || (await getRepoPath());
    const res = await fetch("/api/repo/scan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: repoPath }),
    });
    const json = (await res.json()) as ScanResult & { error?: string };
    if (!res.ok) throw new Error(json.error ?? `Scan failed (${res.status})`);

    const stats = await applyScan(json);
    const info: LastSyncInfo = {
      at: stats.at,
      files: stats.files,
      problems: stats.problems,
      repoPath: json.root,
    };
    await db.settings.put({ key: SETTING_LAST_SYNC, value: info });
    setState({ phase: "ok", stats, message: undefined });
    return stats;
  } catch (err) {
    setState({ phase: "error", message: err instanceof Error ? err.message : "Sync failed" });
    throw err;
  }
}

/** Runs once per app load (called from the nav mount). */
let autoRan = false;
export function maybeAutoSync(): void {
  if (autoRan) return;
  autoRan = true;
  void (async () => {
    try {
      if (await getAutoSync()) await runSync();
    } catch {
      /* state already carries the error for the nav pill */
    }
  })();
}

async function applyScan(scan: ScanResult): Promise<SyncStats> {
  const groups = new Map<string, ScannedFile[]>();
  for (const f of scan.files) {
    const list = groups.get(f.groupKey);
    if (list) list.push(f);
    else groups.set(f.groupKey, [f]);
  }

  const now = Date.now();
  let created = 0;
  let updated = 0;

  await db.transaction("rw", db.problems, db.solutionFiles, async () => {
    const existing = await db.problems.toArray();
    const byKey = new Map(existing.map((p) => [p.groupKey, p]));
    const existingFiles = await db.solutionFiles.toArray();
    const fileByPath = new Map(existingFiles.map((f) => [f.relPath, f]));
    const scannedPaths = new Set<string>();

    for (const [key, files] of groups) {
      const meta = mergeGroup(files);
      const p = byKey.get(key);
      if (p) {
        const repoFields = {
          title: meta.title,
          gist: meta.gist,
          source: meta.source,
          lcId: meta.lcId,
          slug: meta.slug,
          url: meta.url,
          topics: meta.topics,
          statementMd: meta.statementMd,
          notes: meta.notes,
          timeComplexity: meta.timeComplexity,
          spaceComplexity: meta.spaceComplexity,
          solveSig: meta.solveSig,
          repoCases: meta.repoCases,
          relPaths: meta.relPaths,
        };
        const patch: Partial<Problem> = { lastSyncedAt: now, archived: false };
        if (!p.pinnedDifficulty) patch.difficulty = meta.difficulty;
        // v4 upgrade: legacy rows may lack the tags array — normalize once
        if (!Array.isArray(p.tags)) patch.tags = [];

        // only stamp updatedAt when repo content actually changed
        let changed = p.archived === true;
        for (const [k, v] of Object.entries(repoFields)) {
          const cur = (p as unknown as Record<string, unknown>)[k];
          if (JSON.stringify(cur ?? undefined) !== JSON.stringify(v ?? undefined)) {
            changed = true;
            break;
          }
        }
        if (changed) {
          await db.problems.update(p.id!, { ...patch, ...repoFields, updatedAt: now });
          updated++;
        } else {
          await db.problems.update(p.id!, patch);
        }
      } else {
        const problem: Problem = {
          groupKey: key,
          title: meta.title,
          gist: meta.gist,
          source: meta.source,
          lcId: meta.lcId,
          slug: meta.slug,
          url: meta.url,
          difficulty: meta.difficulty,
          topics: meta.topics,
          statementMd: meta.statementMd,
          notes: meta.notes,
          timeComplexity: meta.timeComplexity,
          spaceComplexity: meta.spaceComplexity,
          solveSig: meta.solveSig,
          repoCases: meta.repoCases,
          relPaths: meta.relPaths,
          tags: [], // user-owned — sync never touches tags
          status: "solved",
          ease: 2.5,
          intervalDays: 0,
          reviseCount: 0,
          confidence: 0,
          nextReviseAt: now, // everything new is due for its first revision
          createdAt: now,
          updatedAt: now,
          lastSyncedAt: now,
        };
        await db.problems.add(problem);
        created++;
      }
    }

    for (const f of scan.files) {
      scannedPaths.add(f.relPath);
      const ex = fileByPath.get(f.relPath);
      if (ex) {
        if (ex.dirty) {
          // local edits win — refresh bookkeeping only
          await db.solutionFiles.update(ex.id!, {
            groupKey: f.groupKey,
            name: f.title,
            missing: false,
          });
        } else if (
          ex.code !== f.code ||
          ex.name !== f.title ||
          ex.groupKey !== f.groupKey ||
          ex.missing
        ) {
          await db.solutionFiles.update(ex.id!, {
            code: f.code,
            name: f.title,
            groupKey: f.groupKey,
            dirty: false,
            missing: false,
            updatedAt: now,
          });
        }
      } else {
        await db.solutionFiles.add({
          relPath: f.relPath,
          groupKey: f.groupKey,
          name: f.title,
          lang: "java",
          code: f.code,
          updatedAt: now,
        });
      }
    }

    // files that vanished from disk
    for (const ex of existingFiles) {
      if (!scannedPaths.has(ex.relPath)) {
        if (ex.dirty) await db.solutionFiles.update(ex.id!, { missing: true });
        else await db.solutionFiles.delete(ex.id!);
      }
    }

    // groups that vanished entirely — archive (keep revision history)
    for (const p of existing) {
      if (!groups.has(p.groupKey) && !p.archived) {
        await db.problems.update(p.id!, { archived: true, updatedAt: now });
      }
    }
  });

  return { files: scan.files.length, problems: groups.size, created, updated, at: now };
}

/** Merge the parsed metadata of every file in a group into one problem. */
function mergeGroup(files: ScannedFile[]) {
  const primary = files.find((f) => f.statementMd) ?? files[0];
  // dedupe test cases across duplicate/variant files (same args+expected = one)
  const caseSeen = new Set<string>();
  const repoCases = [];
  for (const f of files) {
    for (const c of f.testCases) {
      const key = `${c.args.join("\u0001")}\u0001${c.expected ?? ""}`;
      if (!caseSeen.has(key)) {
        caseSeen.add(key);
        repoCases.push(c);
      }
    }
  }
  const lcFile = files.find((f) => f.lcId !== undefined);
  return {
    title: primary.title,
    gist: files.find((f) => f.gist)?.gist,
    source: files.find((f) => f.source !== "custom")?.source ?? "custom",
    lcId: lcFile?.lcId,
    slug: files.find((f) => f.slug)?.slug,
    url: files.find((f) => f.url)?.url,
    // a LeetCode question always shows LeetCode's own difficulty
    difficulty:
      lcFile?.lcDifficulty ??
      files.find((f) => f.difficulty !== "Unknown")?.difficulty ??
      "Unknown",
    topics: [...new Set(files.flatMap((f) => f.topics))],
    statementMd: primary.statementMd,
    notes: [...new Set(files.flatMap((f) => (f.notes ? f.notes.split("\n") : [])))].join("\n"),
    timeComplexity: primary.timeComplexity,
    spaceComplexity: primary.spaceComplexity,
    solveSig: files.find((f) => f.solveSig)?.solveSig,
    repoCases,
    relPaths: files.map((f) => f.relPath),
  };
}

/* ----------------------------- data management ----------------------------- */

/** Clears revision history and resets SRS state (statements/files are kept). */
export async function resetRevisionHistory(): Promise<void> {
  const now = Date.now();
  await db.transaction("rw", db.revisions, db.problems, async () => {
    await db.revisions.clear();
    const all = await db.problems.toArray();
    for (const p of all) {
      await db.problems.update(p.id!, {
        reviseCount: 0,
        ease: 2.5,
        intervalDays: 0,
        confidence: 0,
        nextReviseAt: now,
        firstSolvedAt: undefined,
        lastRevisedAt: undefined,
      });
    }
  });
}

/** Removes every tracked problem/file/history row; settings survive. */
export async function wipeLibrary(): Promise<void> {
  await db.transaction(
    "rw",
    [db.problems, db.solutionFiles, db.revisions, db.testCases, db.attempts, db.revisionSets],
    async () => {
      await db.problems.clear();
      await db.solutionFiles.clear();
      await db.revisions.clear();
      await db.testCases.clear();
      await db.attempts.clear();
      await db.revisionSets.clear();
    }
  );
  await ensureDefaults();
}
