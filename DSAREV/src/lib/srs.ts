import type { Problem } from "@/db/schema";
import type { Rating } from "@/lib/constants";

/**
 * SRS-lite scheduling for the revision log: intervals start at one week and
 * double on success; a rough run ("again") resets to a short re-check.
 * `nextReviseAt` on the problem drives the dashboard's due list and the
 * "Due for review" session scope.
 */

const DAY = 86_400_000;

export const FIRST_INTERVAL_DAYS = 7;
export const MAX_INTERVAL_DAYS = 60;
/** A problem more than this far past its due date counts as overdue. */
export const OVERDUE_AFTER_DAYS = 7;

export interface Scheduled {
  intervalDays: number;
  nextReviseAt: number;
}

export function scheduleNext(
  intervalDays: number,
  rating: Rating,
  now: number
): Scheduled {
  if (rating === "again") {
    return { intervalDays: 2, nextReviseAt: now + 2 * DAY };
  }
  const prev = intervalDays > 0 ? intervalDays : Math.round(FIRST_INTERVAL_DAYS / 2);
  const mult = rating === "hard" ? 1.5 : 2;
  const next = Math.min(Math.round(prev * mult), MAX_INTERVAL_DAYS);
  return { intervalDays: next, nextReviseAt: now + next * DAY };
}

export function isDue(
  p: { nextReviseAt?: number; archived?: boolean },
  now = Date.now()
): boolean {
  if (p.archived) return false;
  return p.nextReviseAt !== undefined && p.nextReviseAt <= now;
}

export function isOverdue(
  p: { nextReviseAt?: number; archived?: boolean },
  now = Date.now()
): boolean {
  if (!isDue(p, now) || p.nextReviseAt === undefined) return false;
  return p.nextReviseAt < now - OVERDUE_AFTER_DAYS * DAY;
}

/* ------------------------------ revision logging ---------------------------- */

/**
 * Everything a problem row gets when a revision is logged with `rating`.
 * Keeps the two logging call sites (session + single-problem workspace)
 * consistent.
 */
export function revisionPatch(p: Problem, rating: Rating, now: number): Partial<Problem> {
  const { intervalDays, nextReviseAt } = scheduleNext(p.intervalDays, rating, now);
  return {
    reviseCount: (p.reviseCount || 0) + 1,
    lastRevisedAt: now,
    firstSolvedAt: p.firstSolvedAt ?? now,
    status: "solved",
    confidence: Math.min(4, (p.confidence || 0) + 1),
    intervalDays,
    nextReviseAt,
    updatedAt: now,
  };
}
