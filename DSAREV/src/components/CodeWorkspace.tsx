"use client";

import type { Problem } from "@/db/schema";
import { Statement } from "@/components/Statement";
import { DifficultyChip } from "@/components/ProblemCard";
import { Badge, Button } from "@/components/ui";
import { CodePanel } from "@/components/CodePanel";
import { cn } from "@/lib/utils";
import { ExternalLink, Eye, X } from "lucide-react";

/**
 * Problem workspace in document flow: a sticky statement column beside the
 * code panel. The panel's editor and console own their own draggable heights
 * (persisted), so resizing one never steals space from the other — the page
 * simply gets longer.
 */
export function CodeWorkspace({
  problem,
  headerExtra,
  doneLabel = "Done ✓",
  onDone,
  onSkip,
  onPassStateChange,
  onFinished,
}: {
  problem: Problem;
  headerExtra?: React.ReactNode;
  doneLabel?: string;
  onDone?: () => void;
  onSkip?: () => void;
  onPassStateChange?: (allPassed: boolean | null) => void;
  onFinished?: () => void;
}) {
  const pid = problem.id!;

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="sticky top-14 z-20 flex flex-wrap items-center gap-3 border-b border-line bg-background/95 px-4 py-3 backdrop-blur">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <DifficultyChip difficulty={problem.difficulty} />
            <h2 className="truncate text-[15px] font-semibold">{problem.title}</h2>
            {problem.slug && (
              <a
                href={`https://leetcode.com/problems/${problem.slug}/`}
                target="_blank"
                rel="noreferrer"
                className="text-accent hover:underline"
                title="Open on LeetCode"
              >
                <ExternalLink size={13} />
              </a>
            )}
          </div>
          {problem.topics.length > 0 && (
            <div className="mt-1 flex flex-wrap gap-1">
              {problem.topics.slice(0, 4).map((t) => (
                <Badge key={t}>{t}</Badge>
              ))}
            </div>
          )}
        </div>
        <div className="ml-auto flex items-center gap-2">
          {headerExtra}
          {onDone && <Button size="sm" onClick={onDone}>{doneLabel}</Button>}
          {onSkip && (
            <Button size="sm" variant="ghost" onClick={onSkip}>
              Skip <X size={13} />
            </Button>
          )}
          {onFinished && (
            <Button size="sm" variant="primary" onClick={onFinished}>
              Finish revising
            </Button>
          )}
        </div>
      </div>

      {/* Body: sticky statement | code panel (own scrolling heights) */}
      <div className="flex flex-col lg:flex-row lg:items-start">
        {/* Statement — sticks under the header while the code column scrolls */}
        <aside className="lg:sticky lg:top-[122px] lg:max-h-[calc(100dvh-122px)] lg:w-[46%] lg:shrink-0 lg:self-start lg:overflow-y-auto lg:border-r border-line p-5">
          <Statement md={problem.statementMd} />
          {(problem.notes || problem.userNotes) && (
            <details className="mt-5 rounded-lg border border-line bg-black/20 p-3 text-[13px]">
              <summary className="cursor-pointer font-medium text-muted">
                <Eye size={12} className="mr-1 inline" /> Approach (spoiler)
              </summary>
              {problem.notes && (
                <p className="font-reading mt-2 whitespace-pre-wrap text-[15px] leading-relaxed text-muted">
                  {problem.notes}
                </p>
              )}
              {problem.userNotes && (
                <>
                  {problem.notes && (
                    <p className="mt-3 font-mono text-[10px] uppercase tracking-wide text-faint">
                      my notes
                    </p>
                  )}
                  <p className="font-reading mt-1 whitespace-pre-wrap text-[15px] leading-relaxed text-muted">
                    {problem.userNotes}
                  </p>
                </>
              )}
            </details>
          )}
        </aside>

        {/* Editor + console — keyed per problem so switching in a session remounts fresh */}
        <div className={cn("min-w-0 flex-1 lg:min-h-0")}>
          <CodePanel key={pid} problemId={pid} onPassStateChange={onPassStateChange} />
        </div>
      </div>
    </div>
  );
}
