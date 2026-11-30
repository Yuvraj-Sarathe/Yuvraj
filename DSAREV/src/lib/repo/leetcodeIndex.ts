import { promises as fs } from "node:fs";
import path from "node:path";
import type { Difficulty } from "@/lib/constants";

/**
 * Resolves LeetCode question numbers → slugs + official difficulty so repo
 * files that carry `LeetCode 680` in their header can link to the actual
 * question (https://leetcode.com/problems/<slug>/) and show LeetCode's own
 * Easy/Medium/Hard instead of a folder-derived guess.
 *
 * The full id → {slug, difficulty} list is pulled once from LeetCode's
 * public GraphQL endpoint (paged, 100 per page) and cached on disk under
 * `.next/cache/` (git-ignored, survives dev restarts). If the network is
 * unreachable the last good cache is used; with no cache at all the
 * problems simply fall back to the search-style link / folder difficulty.
 * Cache refreshes weekly.
 */

const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const PAGE_SIZE = 100;
const MAX_PAGES = 60; // safety stop (~6000 questions)

export interface LcEntry {
  slug: string;
  difficulty?: Difficulty;
}

interface SlugCache {
  fetchedAt: number;
  /** key = questionFrontendId ("680") */
  entries: Record<string, LcEntry>;
}

function cacheFile(): string {
  return path.join(process.cwd(), ".next", "cache", "dsa-rev", "leetcode-index.json");
}

async function readCache(): Promise<SlugCache | null> {
  try {
    const raw = await fs.readFile(cacheFile(), "utf8");
    const parsed = JSON.parse(raw) as SlugCache;
    if (parsed && typeof parsed.fetchedAt === "number" && parsed.entries) return parsed;
    return null; // unknown/legacy shape → refetch
  } catch {
    return null;
  }
}

async function writeCache(cache: SlugCache): Promise<void> {
  const file = cacheFile();
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(cache), "utf8");
}

function normalizeDifficulty(raw: unknown): Difficulty | undefined {
  if (typeof raw !== "string") return undefined;
  const d = raw.toLowerCase();
  if (d === "easy") return "Easy";
  if (d === "medium") return "Medium";
  if (d === "hard") return "Hard";
  return undefined;
}

const PAGE_QUERY = `
query pq($limit: Int!, $skip: Int!) {
  problemsetQuestionListV2(limit: $limit, skip: $skip) {
    questions { questionFrontendId titleSlug difficulty }
  }
}`;

/** Pages through LeetCode's public question list and collects the entries. */
async function fetchAllEntries(): Promise<Record<string, LcEntry>> {
  const entries: Record<string, LcEntry> = {};
  for (let skip = 0; skip < MAX_PAGES * PAGE_SIZE; skip += PAGE_SIZE) {
    const res = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Referer: "https://leetcode.com/problemset/all/",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
      },
      body: JSON.stringify({ query: PAGE_QUERY, variables: { limit: PAGE_SIZE, skip } }),
    });
    if (!res.ok) break;
    const json = (await res.json()) as {
      data?: { problemsetQuestionListV2?: { questions?: { questionFrontendId?: string; titleSlug?: string; difficulty?: string }[] } };
    };
    const qs = json.data?.problemsetQuestionListV2?.questions ?? [];
    for (const q of qs) {
      if (q.questionFrontendId && q.titleSlug) {
        entries[q.questionFrontendId] = {
          slug: q.titleSlug,
          difficulty: normalizeDifficulty(q.difficulty),
        };
      }
    }
    if (qs.length < PAGE_SIZE) break; // last page
  }
  return entries;
}

/**
 * Resolve LeetCode ids → {slug, difficulty}. Offline-safe: a network
 * failure keeps the previous cache. Missing ids simply resolve to nothing.
 */
export async function resolveLcEntries(
  lcIds: number[],
): Promise<Map<number, LcEntry>> {
  const out = new Map<number, LcEntry>();
  if (lcIds.length === 0) return out;

  let cache = await readCache();
  if (!cache || Date.now() - cache.fetchedAt >= CACHE_TTL_MS) {
    try {
      const entries = await fetchAllEntries();
      if (Object.keys(entries).length > 0) {
        cache = { fetchedAt: Date.now(), entries };
        await writeCache(cache);
      }
    } catch {
      /* offline or blocked — fall back to whatever cache we have */
    }
  }

  const entries = cache?.entries ?? {};
  for (const id of lcIds) {
    const entry = entries[String(id)];
    if (entry) out.set(id, entry);
  }
  return out;
}
