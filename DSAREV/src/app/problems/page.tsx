"use client";

import { useMemo, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/db/db";
import { ProblemCard } from "@/components/ProblemCard";
import { Button, EmptyState, Input, Select } from "@/components/ui";
import {
  DIFFICULTIES,
  STATUSES,
  type Difficulty,
  type ProblemStatus,
} from "@/lib/constants";
import { runSync, useSyncState } from "@/lib/sync";
import { RefreshCw, Search, SlidersHorizontal } from "lucide-react";
import { usePageTitle } from "@/lib/hooks";
import { cn } from "@/lib/utils";

export default function ProblemsPage() {
  usePageTitle("Problem library");
  const problems = useLiveQuery(
    () => db.problems.filter((p) => !p.archived).toArray(),
    []
  );
  const sync = useSyncState();
  const [q, setQ] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty | "">("");
  const [status, setStatus] = useState<ProblemStatus | "">("");
  const [topic, setTopic] = useState("");
  const [folder, setFolder] = useState("");
  const [tag, setTag] = useState("");
  const [sort, setSort] = useState<"recent" | "title" | "difficulty" | "due">("recent");

  const topics = useMemo(() => {
    const set = new Set<string>();
    for (const p of problems ?? []) for (const t of p.topics) set.add(t);
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [problems]);

  /**
   * Repo folders that actually contain files, with problem counts. A problem
   * may span folders (duplicates/variants) — it counts for each folder it
   * lives in. Paths are slash-joined relPath dirs; labels join with " / ".
   */
  const folders = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of problems ?? []) {
      const dirs = new Set(
        p.relPaths.map((r) => r.split("/").slice(0, -1).join("/"))
      );
      for (const d of dirs) counts.set(d, (counts.get(d) ?? 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([path, count]) => ({ path, label: path.split("/").join(" / "), count }));
  }, [problems]);

  const tags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of problems ?? [])
      for (const t of p.tags ?? []) counts.set(t, (counts.get(t) ?? 0) + 1);
    return [...counts.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([name, count]) => ({ name, count }));
  }, [problems]);

  const filtered = useMemo(() => {
    let list = problems ?? [];
    if (q.trim()) {
      const needle = q.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(needle) ||
          (p.gist ?? "").toLowerCase().includes(needle)
      );
    }
    if (difficulty) list = list.filter((p) => p.difficulty === difficulty);
    if (status) list = list.filter((p) => p.status === status);
    if (topic) list = list.filter((p) => p.topics.includes(topic));
    if (folder)
      list = list.filter((p) =>
        p.relPaths.some((r) => r.split("/").slice(0, -1).join("/") === folder)
      );
    if (tag) list = list.filter((p) => (p.tags ?? []).includes(tag));

    switch (sort) {
      case "title":
        list = [...list].sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "difficulty":
        list = [...list].sort((a, b) => {
          const order = { Easy: 0, Medium: 1, Hard: 2, Unknown: 3 } as const;
          return order[a.difficulty] - order[b.difficulty] || a.title.localeCompare(b.title);
        });
        break;
      case "due":
        list = [...list].sort(
          (a, b) => (a.nextReviseAt ?? Infinity) - (b.nextReviseAt ?? Infinity)
        );
        break;
      default:
        list = [...list].sort((a, b) => b.updatedAt - a.updatedAt);
    }
    return list;
  }, [problems, q, difficulty, status, topic, folder, tag, sort]);

  const activeFilters = [difficulty, status, topic, folder, tag].filter(Boolean).length;
  const syncing = sync.phase === "syncing";

  async function syncNow() {
    try {
      await runSync();
    } catch {
      /* the nav pill shows the error */
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Problem library</h1>
          <p className="mt-1 text-sm text-muted">
            {problems
              ? `${problems.length} tracked from your repo · ${filtered.length} shown`
              : "loading…"}
          </p>
        </div>
        <Button onClick={() => void syncNow()} disabled={syncing}>
          <RefreshCw size={14} className={cn(syncing && "animate-spin")} />
          {syncing ? "Syncing…" : "Sync repo"}
        </Button>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <div className="relative min-w-56 flex-1">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint"
          />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search title or gist…"
            className="pl-9"
          />
        </div>
        <Select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value as Difficulty | "")}
          className="w-32"
        >
          <option value="">All difficulty</option>
          {DIFFICULTIES.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </Select>
        <Select
          value={status}
          onChange={(e) => setStatus(e.target.value as ProblemStatus | "")}
          className="w-36"
        >
          <option value="">All status</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s === "in-progress" ? "In progress" : s === "to-revise" ? "To revise" : "Solved"}
            </option>
          ))}
        </Select>
        <Select value={topic} onChange={(e) => setTopic(e.target.value)} className="w-44">
          <option value="">All topics</option>
          {topics.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </Select>
        <Select value={folder} onChange={(e) => setFolder(e.target.value)} className="w-56">
          <option value="">All folders</option>
          {folders.map((f) => (
            <option key={f.path} value={f.path}>
              {f.label} ({f.count})
            </option>
          ))}
        </Select>
        <Select value={tag} onChange={(e) => setTag(e.target.value)} className="w-36">
          <option value="">All tags</option>
          {tags.map((t) => (
            <option key={t.name} value={t.name}>
              #{t.name} ({t.count})
            </option>
          ))}
        </Select>
        <Select
          value={sort}
          onChange={(e) => setSort(e.target.value as typeof sort)}
          className="w-40"
        >
          <option value="recent">Recently updated</option>
          <option value="due">Due for review</option>
          <option value="title">Title A→Z</option>
          <option value="difficulty">Difficulty Easy→Hard</option>
        </Select>
        {activeFilters > 0 && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setDifficulty("");
              setStatus("");
              setTopic("");
              setFolder("");
              setTag("");
            }}
          >
            <SlidersHorizontal size={13} /> Clear filters ({activeFilters})
          </Button>
        )}
      </div>

      {/* Grid */}
      {problems && problems.length === 0 ? (
        <div className="mt-10 rounded-xl border border-line bg-surface">
          <EmptyState
            icon={<RefreshCw size={20} />}
            title="Your library is empty"
            description="Sync your DSA-in-Java repo — every solution file becomes a trackable problem with its statement, notes and code."
            action={
              <Button variant="primary" size="sm" onClick={() => void syncNow()} disabled={syncing}>
                <RefreshCw size={14} className={cn(syncing && "animate-spin")} />
                {syncing ? "Syncing…" : "Sync now"}
              </Button>
            }
          />
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-10 rounded-xl border border-line bg-surface">
          <EmptyState
            icon={<Search size={20} />}
            title="No matches"
            description="Try clearing a filter or searching for a different title."
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p) => (
            <ProblemCard key={p.id} problem={p} />
          ))}
        </div>
      )}
    </main>
  );
}
