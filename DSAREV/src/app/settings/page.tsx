"use client";

import { useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/db/db";
import {
  DEFAULT_REPO_PATH,
  getAutoSync,
  getRepoPath,
  resetRevisionHistory,
  runSync,
  setRepoPath,
  SETTING_AUTO_SYNC,
  useSyncState,
  wipeLibrary,
  type LastSyncInfo,
} from "@/lib/sync";
import { Button, Card, Input } from "@/components/ui";
import { usePageTitle } from "@/lib/hooks";
import { timeAgo } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { FolderGit2, RefreshCw, RotateCcw, Trash2 } from "lucide-react";

export default function SettingsPage() {
  usePageTitle("Settings");
  const sync = useSyncState();
  const lastSync = useLiveQuery(() => db.settings.get("lastSync"), []);
  // null = still loading from IndexedDB
  const [pathInput, setPathInput] = useState<string | null>(null);
  const [autoSync, setAutoSync] = useState<boolean | null>(null);

  useEffect(() => {
    void getRepoPath().then(setPathInput);
    void getAutoSync().then(setAutoSync);
  }, []);

  const info = (lastSync?.value as LastSyncInfo | undefined) ?? null;
  const syncing = sync.phase === "syncing";

  async function saveAndSync() {
    if (pathInput === null) return;
    await setRepoPath(pathInput);
    try {
      await runSync({ repoPath: pathInput });
    } catch {
      /* the error shows on the card and in the nav pill */
    }
  }

  async function toggleAutoSync(value: boolean) {
    setAutoSync(value);
    await db.settings.put({ key: SETTING_AUTO_SYNC, value });
  }

  async function clearHistory() {
    if (
      !confirm(
        "Clear all revision history and reset review schedules? Statements, notes and code stay."
      )
    )
      return;
    await resetRevisionHistory();
  }

  async function wipe() {
    if (
      !confirm(
        "Wipe every tracked problem, file and revision from the app? Your repo on disk is untouched, and settings are kept."
      )
    )
      return;
    await wipeLibrary();
  }

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-20 pt-8 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
      <p className="mt-1 max-w-xl text-sm text-muted">
        The app is a front-end for your Java repo — point it at the folder and
        everything else (problems, statements, notes, code, stats) flows from it.
      </p>

      {/* Tracked repo */}
      <Card className="mt-6 p-5">
        <div className="flex items-center gap-2">
          <FolderGit2 size={15} className="text-emerald-400" />
          <h2 className="text-sm font-semibold">Tracked repo</h2>
        </div>
        <p className="mt-1 text-[13px] text-muted">
          Local folder scanned for .java files on every sync.
        </p>
        <div className="mt-3">
          <Input
            value={pathInput ?? ""}
            onChange={(e) => setPathInput(e.target.value)}
            placeholder={DEFAULT_REPO_PATH}
            disabled={pathInput === null}
            className="font-mono text-[12px]"
          />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button variant="primary" onClick={() => void saveAndSync()} disabled={pathInput === null || syncing}>
            <RefreshCw size={14} className={cn(syncing && "animate-spin")} />
            {syncing ? "Syncing…" : "Save & sync now"}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setPathInput(DEFAULT_REPO_PATH)}>
            <RotateCcw size={12} /> Default path
          </Button>
          <Button size="sm" variant="ghost" onClick={() => void runSync().catch(() => {})} disabled={syncing}>
            Re-scan
          </Button>
        </div>
        {info ? (
          <p className="mt-3 truncate font-mono text-[11px] text-faint">
            last sync {timeAgo(info.at)} · {info.files} files · {info.problems} problems ·{" "}
            {info.repoPath}
          </p>
        ) : (
          <p className="mt-3 text-[12px] text-faint">No sync yet.</p>
        )}
        {sync.phase === "error" && sync.message && (
          <p className="mt-2 text-[12px] text-rose-300">{sync.message}</p>
        )}
      </Card>

      {/* Sync behavior */}
      <Card className="mt-4 p-5">
        <h2 className="text-sm font-semibold">Sync behavior</h2>
        <label className="mt-3 flex cursor-pointer items-center gap-2 text-[13px] text-muted">
          <input
            type="checkbox"
            checked={autoSync ?? true}
            disabled={autoSync === null}
            onChange={(e) => void toggleAutoSync(e.target.checked)}
            className="size-4 accent-emerald-400"
          />
          Scan the repo automatically when the app loads
        </label>
        <p className="mt-1.5 text-[12px] text-faint">
          When off, use the sync pill in the header or “Save & sync now” above.
        </p>
      </Card>

      {/* How it works */}
      <Card className="mt-4 p-5">
        <h2 className="text-sm font-semibold">How tracking works</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-[13px] leading-relaxed text-muted">
          <li>
            Every <code>.java</code> file becomes a problem. Files that solve the
            same question (same name, any folder, “2” variants) merge into one
            problem with multiple solution files.
          </li>
          <li>
            <code>{"//TODO:"}</code> becomes the gist,{" "}
            <code>- LeetCode N</code> links the problem id,{" "}
            <code>{"/* !… */"}</code> comment blocks become the statement,{" "}
            <code>{"//!"}</code> lines and <code>{"// Time/Space:"}</code>{" "}
            headers become approach notes.
          </li>
          <li>
            Folder names give topics; <code>Easy</code>/<code>Medium</code>/
            <code>Hard</code> folders set difficulty (everything else is
            “Unknown”).
          </li>
          <li>
            Editor edits autosave to the browser; <b>Save to file</b> pushes them
            back into the repo. Unsaved files are never clobbered by a sync.
          </li>
        </ul>
      </Card>

      {/* Danger zone */}
      <Card className="mt-4 border-rose-400/20 p-5">
        <h2 className="text-sm font-semibold text-rose-300">Danger zone</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button onClick={() => void clearHistory()}>
            <Trash2 size={13} /> Clear revision history
          </Button>
          <Button variant="danger" onClick={() => void wipe()}>
            <Trash2 size={13} /> Wipe all tracked data
          </Button>
        </div>
        <p className="mt-2 text-[12px] text-faint">
          Your repo on disk is never touched by these — a sync re-imports
          everything.
        </p>
      </Card>
    </main>
  );
}
