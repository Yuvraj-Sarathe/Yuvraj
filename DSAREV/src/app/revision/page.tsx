"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/db/db";
import type { Problem } from "@/db/schema";
import { CodeWorkspace } from "@/components/CodeWorkspace";
import { Button, Card, EmptyState, Label, Select, Spinner } from "@/components/ui";
import { DIFFICULTIES, type Rating } from "@/lib/constants";
import { isDue, revisionPatch } from "@/lib/srs";
import { runSync, useSyncState } from "@/lib/sync";
import { cn } from "@/lib/utils";
import { usePageTitle } from "@/lib/hooks";
import {
  ArrowLeft,
  CheckCircle2,
  Layers,
  Play,
  RefreshCw,
  Shuffle,
  SkipForward,
  Target,
} from "lucide-react";

type Phase = "launch" | "active" | "summary";
type Scope = "all" | "due" | "set" | "topic" | "difficulty";

interface SessionConfig {
  scope: Scope;
  topic: string;
  difficulty: string;
  shuffle: boolean;
  count: number; // 0 = all
}

interface SessionResult {
  done: string[]; // problem titles
  struggled: string[];
  skipped: string[];
  startedAt: number;
  endedAt: number;
}

/** module scope so impure time reads stay out of component render scope */
function nowMs(): number {
  return Date.now();
}

export default function RevisionPage() {
  usePageTitle("Revision session");
  const problems = useLiveQuery(
    () => db.problems.filter((p) => !p.archived).toArray(),
    []
  );
  const mySet = useLiveQuery(
    () => db.revisionSets.get({ name: "My Revision Set" }),
    []
  );
  const sync = useSyncState();

  const [phase, setPhase] = useState<Phase>("launch");
  const [config, setConfig] = useState<SessionConfig>({
    scope: "due",
    topic: "",
    difficulty: "Easy",
    shuffle: true,
    count: 10,
  });
  const [queue, setQueue] = useState<Problem[]>([]);
  const [cursor, setCursor] = useState(0);
  const [result, setResult] = useState<SessionResult>({
    done: [],
    struggled: [],
    skipped: [],
    startedAt: 0,
    endedAt: 0,
  });

  const topics = useMemo(() => {
    const s = new Set<string>();
    for (const p of problems ?? []) for (const t of p.topics) s.add(t);
    return [...s].sort();
  }, [problems]);

  const preview = useMemo(
    () =>
      buildQueue(
        config,
        problems ?? [],
        new Set(mySet?.problemIds ?? [])
      ),
    [config, problems, mySet]
  );

  function start() {
    if (preview.length === 0) return;
    setQueue(preview);
    setCursor(0);
    setResult({ done: [], struggled: [], skipped: [], startedAt: nowMs(), endedAt: 0 });
    setPhase("active");
  }

  async function logRevision(problem: Problem, rating: Rating) {
    const now = Date.now();
    await db.transaction("rw", db.problems, db.revisions, async () => {
      await db.revisions.add({ problemId: problem.id!, ratedAt: now, rating });
      await db.problems.update(problem.id!, revisionPatch(problem, rating, now));
    });
  }

  function advance(bucket: "done" | "struggled" | "skipped") {
    const current = queue[cursor];
    if (current) setResult((r) => ({ ...r, [bucket]: [...r[bucket], current.title] }));
    if (cursor + 1 >= queue.length) {
      setResult((r) => ({ ...r, endedAt: nowMs() }));
      setPhase("summary");
    } else {
      setCursor(cursor + 1);
    }
  }

  function endSession() {
    setResult((r) => ({ ...r, endedAt: nowMs() }));
    setPhase("summary");
  }

  const current = queue[cursor];
  const reviewed = result.done.length + result.struggled.length;

  /* --------------------------------- Active --------------------------------- */
  if (phase === "active" && current) {
    return (
      <main className="flex h-[calc(100dvh-3.5rem)] min-h-0 flex-1 flex-col">
        <CodeWorkspace
          problem={current}
          doneLabel={cursor + 1 >= queue.length ? "Done ✓ (finish)" : "Done ✓"}
          onDone={() => {
            void logRevision(current, "good");
            advance("done");
          }}
          onSkip={() => advance("skipped")}
          headerExtra={
            <Button
              size="sm"
              variant="ghost"
              className="text-amber-300/90 hover:text-amber-200"
              title="Log that you struggled with this one"
              onClick={() => {
                void logRevision(current, "again");
                advance("struggled");
              }}
            >
              Struggled
            </Button>
          }
        />
        {/* Progress bar */}
        <div className="flex items-center gap-3 border-t border-line bg-surface px-4 py-2">
          <span className="font-mono text-[12px] text-muted">
            {cursor + 1} / {queue.length}
          </span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all duration-300"
              style={{ width: `${((reviewed + result.skipped.length) / queue.length) * 100}%` }}
            />
          </div>
          <Button size="sm" variant="ghost" onClick={endSession}>
            End session
          </Button>
        </div>
      </main>
    );
  }

  /* --------------------------------- Summary -------------------------------- */
  if (phase === "summary") {
    const minutes = result.endedAt
      ? Math.max(1, Math.round((result.endedAt - result.startedAt) / 60000))
      : 1;
    return (
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-20 pt-10 sm:px-6">
        <Card className="flex flex-col items-center gap-4 p-10 text-center">
          <span className="grid size-14 place-items-center rounded-2xl bg-emerald-400/10 text-emerald-300">
            <CheckCircle2 size={28} />
          </span>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Session complete</h1>
            <p className="mt-1 text-sm text-muted">
              {reviewed} problem{reviewed === 1 ? "" : "s"} revised in ~{minutes} min
              {result.skipped.length > 0 && ` · ${result.skipped.length} skipped`}
            </p>
          </div>
          <div className="flex gap-6 font-mono text-sm">
            <span className="text-emerald-300">{result.done.length} done</span>
            <span className="text-amber-300">{result.struggled.length} struggled</span>
            <span className="text-faint">{result.skipped.length} skipped</span>
          </div>
          {(result.done.length > 0 || result.struggled.length > 0 || result.skipped.length > 0) && (
            <div className="mt-2 w-full space-y-3 text-left">
              {(
                [
                  ["done", result.done, "text-emerald-300"],
                  ["struggled", result.struggled, "text-amber-300"],
                  ["skipped", result.skipped, "text-faint"],
                ] as const
              ).map(([label, list, color]) =>
                list.length ? (
                  <div key={label}>
                    <p className={cn("mb-1 font-mono text-[11px] uppercase tracking-wide", color)}>
                      {label}
                    </p>
                    <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-black/20 text-[13px]">
                      {list.map((t, i) => (
                        <li key={`${t}-${i}`} className="px-3 py-2 text-muted">
                          {t}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null
              )}
            </div>
          )}
          <div className="mt-3 flex gap-2">
            <Button variant="primary" onClick={() => setPhase("launch")}>
              <Shuffle size={14} /> New session
            </Button>
            <Link href="/">
              <Button>Back to dashboard</Button>
            </Link>
          </div>
        </Card>
      </main>
    );
  }

  /* --------------------------------- Launcher -------------------------------- */
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-20 pt-8 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight">Start a revision session</h1>
      <p className="mt-1 max-w-xl text-sm text-muted">
        No schedules, no reminders — pick what to grind through right now and
        solve each problem in the built-in editor. Revisions get logged
        automatically as you go.
      </p>

      {!problems ? (
        <div className="flex items-center justify-center gap-2 py-16 text-muted">
          <Spinner /> Loading library…
        </div>
      ) : problems.length === 0 ? (
        <Card className="mt-8">
          <EmptyState
            icon={<Layers size={20} />}
            title="Nothing to revise yet"
            description="Sync your DSA-in-Java repo first — every solution file becomes a revision-ready problem."
            action={
              <Button
                size="sm"
                variant="primary"
                disabled={sync.phase === "syncing"}
                onClick={() => void runSync().catch(() => {})}
              >
                <RefreshCw
                  size={13}
                  className={cn(sync.phase === "syncing" && "animate-spin")}
                />
                {sync.phase === "syncing" ? "Syncing…" : "Sync repo"}
              </Button>
            }
          />
        </Card>
      ) : (
        <Card className="mt-8 p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label>Scope</Label>
              <Select
                value={config.scope}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, scope: e.target.value as Scope }))
                }
              >
                <option value="due">Due for review</option>
                <option value="all">All problems ({problems.length})</option>
                <option value="set">My Revision Set</option>
                <option value="topic">By topic</option>
                <option value="difficulty">By difficulty</option>
              </Select>
            </div>

            {config.scope === "set" && (
              <div>
                <Label>Set</Label>
                <div className="flex h-10 items-center rounded-lg border border-line bg-black/25 px-3 text-sm">
                  <span className={mySet?.problemIds?.length ? "text-foreground" : "text-faint"}>
                    My Revision Set ({mySet?.problemIds?.length ?? 0} problems)
                  </span>
                </div>
              </div>
            )}

            {config.scope === "topic" && (
              <div>
                <Label>Topic</Label>
                <Select
                  value={config.topic}
                  onChange={(e) => setConfig((c) => ({ ...c, topic: e.target.value }))}
                >
                  <option value="">Choose a topic…</option>
                  {topics.map((t) => (
                    <option key={t} value={t}>
                      {t} ({problems.filter((p) => p.topics.includes(t)).length})
                    </option>
                  ))}
                </Select>
              </div>
            )}

            {config.scope === "difficulty" && (
              <div>
                <Label>Difficulty</Label>
                <Select
                  value={config.difficulty}
                  onChange={(e) => setConfig((c) => ({ ...c, difficulty: e.target.value }))}
                >
                  {DIFFICULTIES.map((d) => (
                    <option key={d} value={d}>
                      {d} ({problems.filter((p) => p.difficulty === d).length})
                    </option>
                  ))}
                </Select>
              </div>
            )}

            <div>
              <Label>Session length</Label>
              <Select
                value={String(config.count)}
                onChange={(e) => setConfig((c) => ({ ...c, count: Number(e.target.value) }))}
              >
                <option value="5">5 problems</option>
                <option value="10">10 problems</option>
                <option value="20">20 problems</option>
                <option value="0">Everything in scope</option>
              </Select>
            </div>

            <label className="flex cursor-pointer items-center gap-2 self-end text-[13px] text-muted">
              <input
                type="checkbox"
                checked={config.shuffle}
                onChange={(e) => setConfig((c) => ({ ...c, shuffle: e.target.checked }))}
                className="size-4 accent-emerald-400"
              />
              Shuffle order
            </label>
          </div>

          {/* Preview */}
          <div className="mt-5 rounded-lg border border-line bg-black/20 p-3">
            <p className="font-mono text-[11px] uppercase tracking-wide text-faint">
              {preview.length === 0
                ? "no problems match this scope"
                : `${preview.length} problem${preview.length === 1 ? "" : "s"} queued${
                    config.count && preview.length > config.count
                      ? ` · capped at ${config.count}`
                      : ""
                  }`}
            </p>
            {preview.length > 0 && (
              <div className="mt-2 flex max-h-28 flex-wrap gap-1.5 overflow-y-auto">
                {preview.slice(0, 24).map((p) => (
                  <span
                    key={p.id}
                    className="rounded border border-line bg-surface px-1.5 py-0.5 text-[11px] text-muted"
                  >
                    {p.title}
                  </span>
                ))}
                {preview.length > 24 && (
                  <span className="px-1 py-0.5 text-[11px] text-faint">
                    +{preview.length - 24} more
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="mt-6 flex items-center justify-between">
            <Link
              href="/problems"
              className="inline-flex items-center gap-1 text-[13px] text-muted hover:text-foreground"
            >
              <ArrowLeft size={13} /> Library
            </Link>
            <Button variant="primary" onClick={start} disabled={preview.length === 0}>
              <Play size={15} /> Start session
            </Button>
          </div>
        </Card>
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Hint icon={<Target size={15} />} title="Pick a scope">
          What&apos;s due, everything, your marked set, one topic, or one
          difficulty.
        </Hint>
        <Hint icon={<Play size={15} />} title="Solve in the editor">
          Statement on the left, your repo code on the right — run your own test
          cases locally with your JDK.
        </Hint>
        <Hint icon={<SkipForward size={15} />} title="Move fast">
          Done logs a revision and schedules the next one, Struggled shortens the
          interval, Skip just moves on.
        </Hint>
      </div>
    </main>
  );
}

function Hint({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <p className="flex items-center gap-2 text-[13px] font-semibold text-foreground">
        <span className="text-emerald-400">{icon}</span>
        {title}
      </p>
      <p className="mt-1 text-[12px] leading-relaxed text-muted">{children}</p>
    </div>
  );
}

/* ------------------------------- Queue builder ------------------------------ */

function buildQueue(
  config: SessionConfig,
  problems: Problem[],
  setIds: Set<number>
): Problem[] {
  let list: Problem[];
  switch (config.scope) {
    case "due":
      list = problems.filter((p) => isDue(p));
      break;
    case "set":
      list = problems.filter((p) => setIds.has(p.id!));
      break;
    case "topic":
      list = config.topic ? problems.filter((p) => p.topics.includes(config.topic)) : [];
      break;
    case "difficulty":
      list = problems.filter((p) => p.difficulty === config.difficulty);
      break;
    default:
      list = problems;
  }
  if (config.shuffle) list = shuffle(list);
  else list = [...list].sort((a, b) => (a.nextReviseAt ?? Infinity) - (b.nextReviseAt ?? Infinity) || a.id! - b.id!);
  return config.count ? list.slice(0, config.count) : list;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
