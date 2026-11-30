"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/db/db";
import { CodeWorkspace } from "@/components/CodeWorkspace";
import { Button, EmptyState, Spinner } from "@/components/ui";
import { revisionPatch } from "@/lib/srs";
import { usePageTitle } from "@/lib/hooks";
import { ArrowLeft, SearchX } from "lucide-react";

export default function RevisePage() {
  return (
    <Suspense
      fallback={
        <main className="grid flex-1 place-items-center">
          <div className="flex items-center gap-2 text-muted">
            <Spinner /> Loading workspace…
          </div>
        </main>
      }
    >
      <ReviseInner />
    </Suspense>
  );
}

function ReviseInner() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const router = useRouter();
  // undefined = still loading, "missing" = no such problem
  const problem = useLiveQuery(() => db.problems.get(id), [id], "missing" as const);

  usePageTitle(problem && problem !== "missing" ? problem.title : "Revise");

  async function finish() {
    if (!problem || problem === "missing") return;
    const now = Date.now();
    await db.transaction("rw", db.problems, db.revisions, async () => {
      await db.revisions.add({ problemId: id, ratedAt: now, rating: "good" });
      await db.problems.update(id, revisionPatch(problem, "good", now));
    });
    router.push(`/problems/${id}`);
  }

  if (problem === "missing") {
    return (
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-20 pt-16 sm:px-6">
        <EmptyState
          icon={<SearchX size={20} />}
          title="Problem not found"
          description="It may have been deleted. Head back to the library."
          action={
            <Link href="/problems">
              <Button size="sm" variant="primary">
                Open library
              </Button>
            </Link>
          }
        />
      </main>
    );
  }

  if (!problem) {
    return (
      <main className="grid flex-1 place-items-center">
        <div className="flex items-center gap-2 text-muted">
          <Spinner /> Loading problem…
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-[1500px] flex-1 px-0 pb-16 sm:px-2">
      <CodeWorkspace
        problem={problem}
        onFinished={finish}
        headerExtra={
          <Link
            href={`/problems/${id}`}
            className="inline-flex items-center gap-1 text-[12px] text-muted transition-colors hover:text-foreground"
          >
            <ArrowLeft size={12} /> Problem page
          </Link>
        }
      />
    </main>
  );
}
