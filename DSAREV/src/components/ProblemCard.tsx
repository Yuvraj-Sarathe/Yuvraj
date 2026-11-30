"use client";

import Link from "next/link";
import { DIFFICULTY_STYLE, type Difficulty } from "@/lib/constants";
import { timeAgo } from "@/lib/utils";
import { isDue } from "@/lib/srs";
import type { Problem } from "@/db/schema";
import { Badge } from "./ui";
import { Play } from "lucide-react";

export function DifficultyChip({ difficulty }: { difficulty: Difficulty }) {
  const s = DIFFICULTY_STYLE[difficulty];
  return (
    <span className={`inline-flex items-center gap-1.5 text-[12px] font-semibold ${s.text}`}>
      <span className={`size-1.5 rounded-full ${s.dot}`} />
      {difficulty}
    </span>
  );
}

export function ProblemCard({ problem }: { problem: Problem }) {
  const p = problem;
  return (
    <div className="group relative rounded-xl border border-line bg-surface transition-all duration-150 hover:border-white/[0.16] hover:bg-elevated">
      <Link href={`/problems/${p.id}`} className="block p-4 pr-28">
        <h3 className="truncate font-semibold text-[15px] leading-snug text-foreground group-hover:text-white">
          {p.title}
        </h3>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <DifficultyChip difficulty={p.difficulty} />
          {p.lcId !== undefined && <Badge className="font-mono">LC {p.lcId}</Badge>}
          {p.relPaths.length > 1 && <Badge>{p.relPaths.length} files</Badge>}
          {p.topics.slice(0, 2).map((t) => (
            <Badge key={t}>{t}</Badge>
          ))}
          {p.topics.length > 2 && <Badge>+{p.topics.length - 2}</Badge>}
          {(p.tags ?? []).slice(0, 2).map((t) => (
            <Badge key={t} className="border-violet-400/25 bg-violet-400/10 text-violet-300">
              #{t}
            </Badge>
          ))}
          {(p.tags?.length ?? 0) > 2 && (
            <Badge className="border-violet-400/25 bg-violet-400/10 text-violet-300">
              +{(p.tags ?? []).length - 2}
            </Badge>
          )}
        </div>
        {(p.gist || p.notes) && (
          <p className="mt-3 line-clamp-2 text-[13px] text-muted leading-relaxed">
            {p.gist ?? p.notes}
          </p>
        )}
      </Link>

      {/* Sibling actions (never nested inside the Link) */}
      <div className="absolute right-3 top-3 flex flex-col items-end gap-1.5">
        {p.url && (
          <a
            href={p.url}
            target="_blank"
            rel="noreferrer"
            title={`LeetCode #${p.lcId} — open the question`}
            className="inline-flex h-7 items-center gap-1 rounded-lg border border-line bg-black/20 px-2.5 text-[12px] font-mono text-muted transition-colors hover:border-accent/40 hover:text-accent"
          >
            LC {p.lcId} ↗
          </a>
        )}
        <Link
          href={`/revise/${p.id}`}
          title="Open in the code workspace"
          className="inline-flex h-7 items-center gap-1 rounded-lg border border-emerald-400/25 bg-emerald-400/10 px-2.5 text-[12px] font-semibold text-emerald-300 transition-colors hover:bg-emerald-400/20"
        >
          <Play size={11} /> Revise
        </Link>
        {isDue(p) && (
          <Badge className="border-amber-400/30 bg-amber-400/10 text-amber-300">due</Badge>
        )}
        {p.status !== "solved" && (
          <Badge
            className={
              p.status === "to-revise"
                ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                : "border-amber-400/30 bg-amber-400/10 text-amber-300"
            }
          >
            {p.status === "to-revise" ? "to revise" : "in progress"}
          </Badge>
        )}
        <span className="text-[11px] font-mono text-faint">
          {p.reviseCount > 0
            ? `${p.reviseCount}× · ${timeAgo(p.lastRevisedAt)}`
            : `added ${timeAgo(p.createdAt)}`}
        </span>
      </div>
    </div>
  );
}
