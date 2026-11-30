export const DIFFICULTIES = ["Easy", "Medium", "Hard", "Unknown"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const STATUSES = ["solved", "in-progress", "to-revise"] as const;
export type ProblemStatus = (typeof STATUSES)[number];

/** The platform is Java-only — solutions live in a tracked Java repo. */
export const LANGS = ["java"] as const;
export type Lang = (typeof LANGS)[number];

export const LANG_LABEL: Record<Lang, string> = {
  java: "Java",
};

export const SOURCES = ["leetcode", "custom", "hackerrank", "gfg", "other"] as const;
export type Source = (typeof SOURCES)[number];

export const SOURCE_LABEL: Record<Source, string> = {
  leetcode: "LeetCode",
  custom: "Custom",
  hackerrank: "HackerRank",
  gfg: "GeeksforGeeks",
  other: "Other",
};

export const RATINGS = ["again", "hard", "good", "easy"] as const;
export type Rating = (typeof RATINGS)[number];

export const DIFFICULTY_STYLE: Record<
  Difficulty,
  { text: string; dot: string; chip: string }
> = {
  Easy: {
    text: "text-emerald-400",
    dot: "bg-emerald-400",
    chip: "bg-emerald-400/10 text-emerald-300 border-emerald-400/20",
  },
  Medium: {
    text: "text-amber-400",
    dot: "bg-amber-400",
    chip: "bg-amber-400/10 text-amber-300 border-amber-400/20",
  },
  Hard: {
    text: "text-rose-400",
    dot: "bg-rose-400",
    chip: "bg-rose-400/10 text-rose-300 border-rose-400/20",
  },
  Unknown: {
    text: "text-slate-400",
    dot: "bg-slate-500",
    chip: "bg-white/[0.05] text-slate-300 border-white/10",
  },
};
