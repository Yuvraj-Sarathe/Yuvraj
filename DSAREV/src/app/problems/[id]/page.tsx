"use client";

import { Suspense, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/db/db";
import type { Problem } from "@/db/schema";
import { Statement } from "@/components/Statement";
import { DifficultyChip } from "@/components/ProblemCard";
import { CodePanel } from "@/components/CodePanel";
import { Badge, Button, Card, Label, Select, Spinner, Textarea } from "@/components/ui";
import {
  DIFFICULTIES,
  SOURCE_LABEL,
  STATUSES,
  type Difficulty,
  type ProblemStatus,
} from "@/lib/constants";
import { cn, formatDate, timeAgo, timeUntil } from "@/lib/utils";
import { isDue, isOverdue } from "@/lib/srs";
import { usePageTitle } from "@/lib/hooks";
import { ArrowLeft, Play, Tags, Trash2, X } from "lucide-react";

/** Module-scope so the React-compiler purity rule doesn't see Date.now() in
 *  the component body (this only ever runs from event handlers). */
async function updateProblem(id: number, patch: Partial<Problem>) {
  await db.problems.update(id, { ...patch, updatedAt: Date.now() });
}

export default function ProblemDetailPage() {
  return (
    <Suspense
      fallback={
        <main className="grid flex-1 place-items-center">
          <div className="flex items-center gap-2 text-muted">
            <Spinner /> Loading problem…
          </div>
        </main>
      }
    >
      <ProblemDetail />
    </Suspense>
  );
}

function ProblemDetail() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const router = useRouter();
  const problem = useLiveQuery(() => db.problems.get(id), [id]);
  const revisions = useLiveQuery(
    () => db.revisions.where("problemId").equals(id).reverse().sortBy("ratedAt"),
    [id]
  );
  // every tag in the library — powers the datalist suggestions
  const allTags = useLiveQuery(
    async () =>
      [...new Set((await db.problems.toArray()).flatMap((p) => p.tags ?? []))].sort((a, b) =>
        a.localeCompare(b)
      ),
    []
  );

  // my-notes draft — derived from the loaded problem until the user edits
  const [myNotes, setMyNotes] = useState<{ text: string; dirty: boolean } | null>(null);
  const [tagInput, setTagInput] = useState("");

  usePageTitle(problem?.title ?? "Problem");

  if (!problem) {
    return (
      <main className="grid flex-1 place-items-center">
        <div className="flex items-center gap-2 text-muted">
          <Spinner /> Loading problem…
        </div>
      </main>
    );
  }

  async function update(patch: Partial<Problem>) {
    await updateProblem(id, patch);
  }

  const tags = problem.tags ?? [];

  async function addTag(raw: string) {
    const t = raw.trim().toLowerCase();
    if (!t || tags.includes(t)) return;
    await update({ tags: [...tags, t] });
  }

  async function removeTag(t: string) {
    await update({ tags: tags.filter((x) => x !== t) });
  }

  const notesValue = myNotes?.text ?? problem.userNotes ?? "";
  const notesDirty = myNotes?.dirty ?? false;

  async function saveNotes() {
    if (!myNotes) return;
    await update({ userNotes: myNotes.text });
    setMyNotes({ text: myNotes.text, dirty: false });
  }

  async function deleteProblem() {
    if (!problem) return;
    const target = problem;
    if (
      !confirm(
        "Remove this problem and its history from the app? The .java file stays in your repo — the next sync re-imports it unless you delete the file too."
      )
    )
      return;
    await db.transaction(
      "rw",
      db.problems,
      db.revisions,
      db.testCases,
      db.solutionFiles,
      db.attempts,
      async () => {
        await db.revisions.where("problemId").equals(id).delete();
        await db.testCases.where("problemId").equals(id).delete();
        await db.attempts.where("problemId").equals(id).delete();
        if (target.groupKey) {
          await db.solutionFiles.where("groupKey").equals(target.groupKey).delete();
        }
        await db.problems.delete(id);
      }
    );
    router.push("/problems");
  }

  const due = isDue(problem);

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-20 pt-6 sm:px-6">
      <Link
        href="/problems"
        className="inline-flex items-center gap-1.5 text-[13px] text-muted transition-colors hover:text-foreground"
      >
        <ArrowLeft size={14} /> Library
      </Link>

      {/* Header */}
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight">{problem.title}</h1>
            {problem.slug && (
              <a
                href={`https://leetcode.com/problems/${problem.slug}/`}
                target="_blank"
                rel="noreferrer"
                className="text-[12px] text-accent hover:underline"
              >
                LeetCode ↗
              </a>
            )}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <DifficultyChip difficulty={problem.difficulty} />
            {problem.lcId !== undefined && (
              <a
                href={problem.url ?? `https://leetcode.com/problemset/?search=${problem.lcId}`}
                target="_blank"
                rel="noreferrer"
                title={problem.url ? "Open the LeetCode question" : "Search on LeetCode"}
              >
                <Badge className="font-mono hover:border-accent/40 hover:text-accent">
                  LC {problem.lcId} ↗
                </Badge>
              </a>
            )}
            <Badge>{SOURCE_LABEL[problem.source]}</Badge>
            <Badge>
              {problem.relPaths.length} file{problem.relPaths.length === 1 ? "" : "s"}
            </Badge>
            <Badge>
              {problem.reviseCount > 0
                ? `revised ${problem.reviseCount}× · ${timeAgo(problem.lastRevisedAt)}`
                : `added ${timeAgo(problem.createdAt)}`}
            </Badge>
            {due && (
              <Badge className="border-amber-400/30 bg-amber-400/10 text-amber-300">
                {isOverdue(problem) ? "overdue" : "due for review"}
              </Badge>
            )}
          </div>
          {problem.topics.length > 0 && (
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              {problem.topics.map((t) => (
                <Badge key={t} className="text-accent">
                  {t}
                </Badge>
              ))}
            </div>
          )}
          {tags.length > 0 && (
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <Tags size={12} className="text-faint" />
              {tags.map((t) => (
                <button
                  key={t}
                  onClick={() => void removeTag(t)}
                  title="Click to remove this tag"
                  className="group inline-flex items-center gap-1 rounded-md border border-violet-400/25 bg-violet-400/10 px-1.5 py-0.5 text-[11px] text-violet-300 transition-colors hover:border-rose-400/40 hover:text-rose-300"
                >
                  {t}
                  <X size={9} className="opacity-0 transition-opacity group-hover:opacity-100" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <Button variant="primary" onClick={() => router.push(`/revise/${id}`)}>
            <Play size={14} /> Revise
          </Button>
          <Button variant="danger" size="sm" onClick={deleteProblem}>
            <Trash2 size={14} /> Delete
          </Button>
        </div>
      </div>

      {/* Metadata */}
      <Card className="mt-4 p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <Label>Difficulty</Label>
            <Select
              value={problem.difficulty}
              onChange={(e) =>
                update({
                  difficulty: e.target.value as Difficulty,
                  pinnedDifficulty: true, // sync keeps the user's pick
                })
              }
            >
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </Select>
            {problem.pinnedDifficulty && (
              <p className="mt-1 text-[11px] text-faint">pinned — sync keeps this</p>
            )}
          </div>
          <div>
            <Label>Status</Label>
            <Select
              value={problem.status}
              onChange={(e) => update({ status: e.target.value as ProblemStatus })}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s === "in-progress" ? "In progress" : s === "to-revise" ? "To revise" : "Solved"}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Review schedule</Label>
            <div className="flex h-10 items-center rounded-lg border border-line bg-black/25 px-3 text-sm">
              <span className={due ? "text-amber-300" : "text-muted"}>
                {problem.lastRevisedAt
                  ? due
                    ? `due — ${timeUntil(problem.nextReviseAt)}`
                    : `next ${timeUntil(problem.nextReviseAt)}`
                  : "never revised"}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-faint">
              doubling intervals · a rough run shortens the next one
            </p>
          </div>
        </div>
      </Card>

      {/* Tags (user-owned, survives sync) */}
      <Card className="mt-4 p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">My tags</h2>
          <span className="text-[11px] text-faint">yours only — sync never touches them</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {tags.map((t) => (
            <span
              key={t}
              className="inline-flex items-center gap-1 rounded-md border border-violet-400/25 bg-violet-400/10 px-2 py-1 text-[12px] text-violet-300"
            >
              {t}
              <button
                onClick={() => void removeTag(t)}
                className="text-violet-300/60 transition-colors hover:text-rose-300"
                title={`Remove "${t}"`}
              >
                <X size={11} />
              </button>
            </span>
          ))}
          <input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === ",") {
                e.preventDefault();
                if (tagInput.trim()) {
                  void addTag(tagInput);
                  setTagInput("");
                }
              }
            }}
            list="existing-tags"
            placeholder={tags.length ? "add another…" : "hard, revisit, must-redo…"}
            className="h-8 w-44 rounded-lg border border-line bg-black/25 px-2.5 text-[13px] outline-none placeholder:text-faint focus:border-accent/50"
          />
          <datalist id="existing-tags">
            {(allTags ?? []).map((t) => (
              <option key={t} value={t} />
            ))}
          </datalist>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              if (tagInput.trim()) {
                void addTag(tagInput);
                setTagInput("");
              }
            }}
            disabled={!tagInput.trim()}
          >
            Add
          </Button>
        </div>
        <p className="mt-2 text-[11px] text-faint">
          Tag problems anything you like — &ldquo;hard&rdquo;, &ldquo;revisit&rdquo;, &ldquo;favourite&rdquo;. Press Enter
          or comma to add; the filter on the library page understands them.
        </p>
      </Card>

      {/* Statement */}
      <Card className="mt-4 p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Statement</h2>
          <span className="text-[11px] text-faint">from !-marked comment blocks in the repo file</span>
        </div>
        <Statement md={problem.statementMd} />
      </Card>

      {/* Approach notes (from the repo) */}
      <Card className="mt-4 p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Approach notes</h2>
          <span className="text-[11px] text-faint">from //! lines · Time/Space headers</span>
        </div>
        {problem.notes ? (
          <div className="font-reading whitespace-pre-wrap text-[15px] leading-relaxed text-muted">
            {problem.notes}
          </div>
        ) : (
          <p className="text-[13px] text-faint">
            None yet — add <code className="text-muted">{"//! lines"}</code> or{" "}
            <code className="text-muted">{"// Time: …"}</code> /{" "}
            <code className="text-muted">{"// Space: …"}</code> headers to the
            file and re-sync.
          </p>
        )}
      </Card>

      {/* My notes (app-only, survives sync) */}
      <Card className="mt-4 p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">My notes</h2>
          {notesDirty && (
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" onClick={() => setMyNotes(null)}>
                Discard
              </Button>
              <Button size="sm" variant="primary" onClick={saveNotes}>
                Save notes
              </Button>
            </div>
          )}
        </div>
        <Textarea
          value={notesValue}
          onChange={(e) => setMyNotes({ text: e.target.value, dirty: true })}
          rows={5}
          className="font-reading text-[15px]"
          placeholder="Your own hints, mistakes to avoid, patterns to remember — kept in the app, never overwritten by sync…"
        />
      </Card>

      {/* Code */}
      <Card className="mt-4 p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">Your code</h2>
          <div className="flex items-center gap-2">
            <Badge className="hidden sm:inline-flex">
              autosaves locally · “Save to file” writes to the repo
            </Badge>
            <Link href={`/revise/${id}`}>
              <Button size="sm" variant="ghost">
                Full workspace →
              </Button>
            </Link>
          </div>
        </div>
        <div className="overflow-hidden rounded-lg border border-line bg-[#0c1017]">
          <CodePanel problemId={id} compact />
        </div>
      </Card>

      {/* Revision history */}
      <Card className="mt-4 p-5">
        <h2 className="mb-3 text-sm font-semibold">Revision history</h2>
        {revisions && revisions.length > 0 ? (
          <ul className="flex flex-col divide-y divide-line">
            {revisions.slice(0, 12).map((r) => (
              <li key={r.id} className="flex items-center gap-3 py-2.5 text-[13px]">
                <span
                  className={cn(
                    "w-16 font-mono text-[12px]",
                    r.rating === "again"
                      ? "text-rose-400"
                      : r.rating === "hard"
                        ? "text-amber-400"
                        : "text-emerald-400"
                  )}
                >
                  {r.rating}
                </span>
                <span className="ml-auto text-[12px] text-faint">{formatDate(r.ratedAt)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[13px] text-faint">
            No revisions yet — hit <b className="text-muted">Revise</b> to run this
            problem in the workspace and it gets logged automatically.
          </p>
        )}
      </Card>
    </main>
  );
}
