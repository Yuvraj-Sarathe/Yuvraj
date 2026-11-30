"use client";

import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/db/db";
import { DifficultyChip } from "@/components/ProblemCard";
import { Button, EmptyState } from "@/components/ui";
import { DIFFICULTY_STYLE, type Difficulty } from "@/lib/constants";
import { isDue, isOverdue } from "@/lib/srs";
import { runSync, useSyncState, type LastSyncInfo } from "@/lib/sync";
import { usePageTitle } from "@/lib/hooks";
import { cn, timeAgo, timeUntil } from "@/lib/utils";
import {
  AlarmClock,
  Flame,
  FolderGit2,
  Layers,
  Play,
  RefreshCw,
  Repeat,
  Skull,
} from "lucide-react";

type TopicStat = { topic: string; total: number; revised: number };

interface Stats {
  problems: number;
  due: { id: number; title: string; difficulty: Difficulty; nextReviseAt?: number; overdue: boolean }[];
  dueCount: number;
  overdueCount: number;
  streak: number;
  revisionCount: number;
  neverRevised: number;
  byDifficulty: Record<Difficulty, number>;
  topics: TopicStat[];
  heat: Map<string, number>;
  leeches: { id: number; title: string; misses: number }[];
  lastSync: LastSyncInfo | undefined;
  recent: { id: number; title: string; difficulty: Difficulty; topic: string }[];
}

function useStats() {
  return useLiveQuery(async (): Promise<Stats | undefined> => {
    const [problems, revisions, lastSyncSetting] = await Promise.all([
      db.problems.toArray(),
      db.revisions.toArray(),
      db.settings.get("lastSync"),
    ]);

    const now = Date.now();
    const active = problems.filter((p) => !p.archived);

    // streak: consecutive days with at least one revision, ending today/yesterday
    const daySet = new Set(revisions.map((r) => dayKey(new Date(r.ratedAt))));
    let streak = 0;
    const cursor = new Date();
    if (!daySet.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1); // allow "yesterday" streaks
    while (daySet.has(dayKey(cursor))) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    }

    const dueList = active
      .filter((p) => isDue(p, now))
      .sort((a, b) => (a.nextReviseAt ?? 0) - (b.nextReviseAt ?? 0));

    const byDifficulty: Record<Difficulty, number> = { Easy: 0, Medium: 0, Hard: 0, Unknown: 0 };
    for (const p of active) byDifficulty[p.difficulty]++;

    const topicMap = new Map<string, TopicStat>();
    for (const p of active) {
      for (const t of p.topics) {
        const s = topicMap.get(t) ?? { topic: t, total: 0, revised: 0 };
        s.total++;
        if (p.reviseCount > 0) s.revised++;
        topicMap.set(t, s);
      }
    }
    const topics = [...topicMap.values()]
      .sort((a, b) => b.total - a.total || a.topic.localeCompare(b.topic))
      .slice(0, 8);

    const heat = new Map<string, number>();
    for (const r of revisions) {
      const key = dayKey(new Date(r.ratedAt));
      heat.set(key, (heat.get(key) ?? 0) + 1);
    }

    // leeches: problems with the most "again" ratings
    const misses = new Map<number, number>();
    for (const r of revisions) {
      if (r.rating === "again") misses.set(r.problemId, (misses.get(r.problemId) ?? 0) + 1);
    }
    const byId = new Map(active.map((p) => [p.id!, p]));
    const leeches = [...misses.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id, n]) => ({ id, title: byId.get(id)?.title ?? "?", misses: n }));

    const recent = [...active]
      .sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0))
      .slice(0, 4)
      .map((p) => ({
        id: p.id!,
        title: p.title,
        difficulty: p.difficulty,
        topic: p.topics[0] ?? "",
      }));

    return {
      problems: active.length,
      due: dueList.slice(0, 6).map((p) => ({
        id: p.id!,
        title: p.title,
        difficulty: p.difficulty,
        nextReviseAt: p.nextReviseAt,
        overdue: isOverdue(p, now),
      })),
      dueCount: dueList.length,
      overdueCount: dueList.filter((p) => isOverdue(p, now)).length,
      streak,
      revisionCount: revisions.length,
      neverRevised: active.filter((p) => !p.reviseCount).length,
      byDifficulty,
      topics,
      heat,
      leeches,
      lastSync: lastSyncSetting?.value as LastSyncInfo | undefined,
      recent,
    };
  }, []);
}

function dayKey(d: Date) {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

export default function DashboardPage() {
  usePageTitle("Dashboard");
  const stats = useStats();
  const sync = useSyncState();

  async function syncNow() {
    try {
      await runSync();
    } catch {
      /* the nav pill shows the error */
    }
  }

  if (!stats) {
    return (
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-12 sm:px-6">
        <div className="animate-pulse space-y-8">
          <div className="space-y-3">
            <div className="h-3 w-40 rounded bg-white/[0.06]" />
            <div className="h-9 w-80 max-w-full rounded bg-white/[0.06]" />
            <div className="h-4 w-96 max-w-full rounded bg-white/[0.05]" />
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-xl border border-line bg-surface p-4">
                <div className="h-3 w-24 rounded bg-white/[0.06]" />
                <div className="mt-3 h-7 w-14 rounded bg-white/[0.06]" />
              </div>
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-5">
            <div className="space-y-3 lg:col-span-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-16 rounded-xl border border-line bg-surface" />
              ))}
            </div>
            <div className="space-y-3 lg:col-span-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-24 rounded-xl border border-line bg-surface" />
              ))}
            </div>
          </div>
        </div>
      </main>
    );
  }

  const syncing = sync.phase === "syncing";
  const maxDiff = Math.max(1, ...Object.values(stats.byDifficulty));

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 sm:px-6">
      {/* Hero */}
      <section className="bg-grid -mx-4 border-b border-line px-4 pb-10 pt-12 sm:-mx-6 sm:px-6">
        <div className="max-w-2xl">
          <p className="font-mono text-[12px] uppercase tracking-[0.2em] text-accent">
            java · tracked from your repo
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Your repo.{" "}
            <span className="text-muted">Revised until it sticks.</span>
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">
            Every solution in DSA-in-Java is tracked automatically. Sync pulls the
            latest files, problems that slip past their review date pile up as
            due — start a session and grind through them in the built-in editor.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link href="/revision">
              <Button variant="primary">
                <Play size={15} /> Start a session
              </Button>
            </Link>
            <Button onClick={() => void syncNow()} disabled={syncing}>
              <RefreshCw size={14} className={cn(syncing && "animate-spin")} />
              {syncing ? "Syncing…" : "Sync repo"}
            </Button>
          </div>
          {stats.lastSync && (
            <p className="mt-3 truncate font-mono text-[12px] text-faint">
              last sync {timeAgo(stats.lastSync.at)} · {stats.lastSync.files} files ·{" "}
              {stats.lastSync.repoPath}
            </p>
          )}
        </div>
      </section>

      {stats.problems === 0 ? (
        <section className="mt-8 rounded-xl border border-line bg-surface">
          <EmptyState
            icon={<FolderGit2 size={20} />}
            title="Nothing tracked yet"
            description="Point the app at your DSA-in-Java folder and sync — every .java file becomes a trackable problem with its notes, statement and code."
            action={
              <Button variant="primary" size="sm" onClick={() => void syncNow()} disabled={syncing}>
                <RefreshCw size={13} className={cn(syncing && "animate-spin")} />
                {syncing ? "Syncing…" : "Sync now"}
              </Button>
            }
          />
        </section>
      ) : (
        <>
          {/* Stat cards */}
          <section className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard
              label="Due now"
              value={stats.dueCount}
              icon={AlarmClock}
              accent={stats.dueCount > 0}
              sub={
                stats.overdueCount > 0
                  ? `${stats.overdueCount} overdue`
                  : stats.dueCount > 0
                    ? "today's review list"
                    : "you're on top of it"
              }
            />
            <StatCard
              label="Day streak"
              value={stats.streak}
              icon={Flame}
              accent={stats.streak > 0}
              sub={`${stats.revisionCount} revisions logged`}
            />
            <StatCard
              label="Problems"
              value={stats.problems}
              icon={Layers}
              sub={`${stats.neverRevised} never revised`}
            />
            <StatCard
              label="Files synced"
              value={stats.lastSync?.files ?? 0}
              icon={FolderGit2}
              sub={stats.lastSync ? `from ${timeAgo(stats.lastSync.at)}` : "no sync yet"}
            />
          </section>

          <div className="mt-8 grid gap-6 lg:grid-cols-5">
            {/* Left column */}
            <section className="flex flex-col gap-6 lg:col-span-3">
              {/* Heatmap */}
              <div className="rounded-xl border border-line bg-surface p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-[12px] font-medium text-muted">
                    Revision activity
                  </h3>
                  <span className="font-mono text-[11px] text-faint">last ~18 weeks</span>
                </div>
                <div className="mt-4">
                  <Heatmap counts={stats.heat} />
                </div>
                <div className="mt-3 flex items-center gap-1.5 text-[10px] text-faint">
                  less
                  <span className="size-[10px] rounded-[3px] bg-white/[0.05]" />
                  <span className="size-[10px] rounded-[3px] bg-emerald-400/30" />
                  <span className="size-[10px] rounded-[3px] bg-emerald-400/50" />
                  <span className="size-[10px] rounded-[3px] bg-emerald-400/70" />
                  <span className="size-[10px] rounded-[3px] bg-emerald-300" />
                  more
                </div>
              </div>

              {/* Topic mastery */}
              <div className="rounded-xl border border-line bg-surface p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-[12px] font-medium text-muted">Topic mastery</h3>
                  <Link
                    href="/problems"
                    className="text-[12px] text-accent hover:underline"
                  >
                    browse library →
                  </Link>
                </div>
                {stats.topics.length === 0 ? (
                  <p className="mt-4 text-[13px] text-faint">
                    No topics detected — organise solutions into folders and
                    re-sync.
                  </p>
                ) : (
                  <div className="mt-4 flex flex-col gap-3">
                    {stats.topics.map((t) => (
                      <div key={t.topic} className="flex items-center gap-3">
                        <span className="w-36 shrink-0 truncate text-[12px] font-medium text-foreground">
                          {t.topic}
                        </span>
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.05]">
                          <div
                            className="h-full rounded-full bg-emerald-400/70"
                            style={{ width: `${t.total ? (t.revised / t.total) * 100 : 0}%` }}
                          />
                        </div>
                        <span className="w-12 shrink-0 text-right font-mono text-[11px] text-muted">
                          {t.revised}/{t.total}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Right column */}
            <section className="flex flex-col gap-6 lg:col-span-2">
              {/* Due for review */}
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-foreground">Due for review</h2>
                  <Link href="/revision" className="text-[12px] text-accent hover:underline">
                    start a session →
                  </Link>
                </div>
                {stats.due.length === 0 ? (
                  <div className="rounded-xl border border-line bg-surface">
                    <EmptyState
                      icon={<Repeat size={20} />}
                      title="Nothing due"
                      description="Revisions schedule the next review automatically — come back when something comes due."
                    />
                  </div>
                ) : (
                  <ul className="flex flex-col divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
                    {stats.due.map((p) => (
                      <li key={p.id}>
                        <Link
                          href={`/problems/${p.id}`}
                          className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-elevated"
                        >
                          <DifficultyChip difficulty={p.difficulty} />
                          <span className="truncate text-[14px] font-medium">{p.title}</span>
                          <span
                            className={cn(
                              "ml-auto shrink-0 font-mono text-[11px]",
                              p.overdue ? "text-rose-300" : "text-faint"
                            )}
                          >
                            {p.overdue ? "overdue" : `due ${timeUntil(p.nextReviseAt)}`}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Leeches */}
              {stats.leeches.length > 0 && (
                <div className="rounded-xl border border-line bg-surface p-4">
                  <div className="flex items-center gap-2">
                    <Skull size={14} className="text-rose-300" />
                    <h3 className="text-[12px] font-medium text-muted">
                      Leeches — keep struggling with these
                    </h3>
                  </div>
                  <ul className="mt-3 flex flex-col divide-y divide-line">
                    {stats.leeches.map((l) => (
                      <li key={l.id}>
                        <Link
                          href={`/problems/${l.id}`}
                          className="flex items-center gap-3 py-2 text-[13px] transition-colors hover:text-foreground"
                        >
                          <span className="truncate text-muted">{l.title}</span>
                          <span className="ml-auto shrink-0 font-mono text-[11px] text-rose-300">
                            {l.misses}× again
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Difficulty breakdown */}
              <div className="rounded-xl border border-line bg-surface p-4">
                <h3 className="text-[12px] font-medium text-muted">By difficulty</h3>
                <div className="mt-4 flex flex-col gap-3">
                  {(Object.keys(stats.byDifficulty) as Difficulty[]).map((d) => (
                    <div key={d} className="flex items-center gap-3">
                      <span
                        className={`w-16 text-[12px] font-semibold ${DIFFICULTY_STYLE[d].text}`}
                      >
                        {d}
                      </span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.05]">
                        <div
                          className={`h-full rounded-full ${DIFFICULTY_STYLE[d].dot}`}
                          style={{ width: `${(stats.byDifficulty[d] / maxDiff) * 100}%` }}
                        />
                      </div>
                      <span className="w-8 text-right font-mono text-[12px] text-muted">
                        {stats.byDifficulty[d]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recently updated */}
              {stats.recent.length > 0 && (
                <div className="rounded-xl border border-line bg-surface p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[12px] font-medium text-muted">Recently updated</h3>
                    <Link href="/problems" className="text-[12px] text-accent hover:underline">
                      view all →
                    </Link>
                  </div>
                  <ul className="mt-2 flex flex-col divide-y divide-line">
                    {stats.recent.map((p) => (
                      <li key={p.id}>
                        <Link
                          href={`/problems/${p.id}`}
                          className="flex items-center gap-3 py-2 text-[13px] transition-colors hover:text-foreground"
                        >
                          <span className="truncate text-muted">{p.title}</span>
                          <span className="ml-auto shrink-0 text-[11px] text-faint">
                            {p.topic}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </main>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  accent,
  sub,
}: {
  label: string;
  value: number;
  icon: React.ComponentType<{ size?: number | string; className?: string }>;
  accent?: boolean;
  sub?: string;
}) {
  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-medium text-muted">{label}</span>
        <Icon size={16} className={accent ? "text-emerald-400" : "text-faint"} />
      </div>
      <p
        className={cn(
          "mt-2 font-mono text-[28px] font-bold leading-none",
          accent ? "text-emerald-300" : "text-foreground"
        )}
      >
        {value}
      </p>
      {sub && <p className="mt-1.5 text-[11px] text-faint">{sub}</p>}
    </div>
  );
}

/* ---------------------------------- heatmap --------------------------------- */

const HEAT_DAYS = 126; // 18 weeks

function Heatmap({ counts }: { counts: Map<string, number> }) {
  const cells: { key: string; date: Date; count: number }[] = [];
  const start = new Date();
  start.setDate(start.getDate() - (HEAT_DAYS - 1));
  start.setDate(start.getDate() - start.getDay()); // align the first column to Sunday
  for (const d = new Date(start); d <= new Date(); d.setDate(d.getDate() + 1)) {
    const key = dayKey(d);
    cells.push({ key, date: new Date(d), count: counts.get(key) ?? 0 });
  }
  const weeks: (typeof cells)[] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  return (
    <div className="flex gap-[3px] overflow-x-auto pb-1">
      {weeks.map((w, wi) => (
        <div key={wi} className="flex flex-col gap-[3px]">
          {w.map((c) => (
            <span
              key={c.key}
              title={`${c.date.toLocaleDateString()} — ${c.count} revision${c.count === 1 ? "" : "s"}`}
              className={cn("size-[11px] shrink-0 rounded-[3px]", heatColor(c.count))}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

function heatColor(n: number): string {
  if (n <= 0) return "bg-white/[0.05]";
  if (n === 1) return "bg-emerald-400/30";
  if (n === 2) return "bg-emerald-400/50";
  if (n <= 4) return "bg-emerald-400/70";
  return "bg-emerald-300";
}
