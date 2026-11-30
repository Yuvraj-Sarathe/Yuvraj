"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";

/* --------------------------------- media ----------------------------------- */

const mediaListeners = new Set<() => void>();
const mediaQueries = new Map<string, MediaQueryList>();

function subscribeMedia(cb: () => void) {
  mediaListeners.add(cb);
  return () => mediaListeners.delete(cb);
}

function notifyMedia() {
  for (const l of mediaListeners) l();
}

function getMediaMatches(query: string): boolean {
  let mql = mediaQueries.get(query);
  if (!mql) {
    mql = window.matchMedia(query);
    mediaQueries.set(query, mql);
    mql.addEventListener("change", notifyMedia);
  }
  return mql.matches;
}

/** Reactive `matchMedia` — SSR-safe (renders `false` on the server). */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    subscribeMedia,
    () => getMediaMatches(query),
    () => false
  );
}

/* --------------------------- persisted preferences -------------------------- */

const prefListeners = new Set<() => void>();

function subscribePrefs(cb: () => void) {
  prefListeners.add(cb);
  return () => prefListeners.delete(cb);
}

function notifyPrefs() {
  for (const l of prefListeners) l();
}

function readPref(key: string, fallback: number): number {
  try {
    const raw = localStorage.getItem(key);
    const n = raw === null ? NaN : Number(raw);
    return Number.isFinite(n) ? n : fallback;
  } catch {
    return fallback;
  }
}

/**
 * A numeric preference persisted in localStorage. Reads are reactive
 * (every hook instance of any key updates on write), SSR-safe (server value
 * is `fallback` until hydration).
 */
export function useStoredNumber(key: string, fallback: number) {
  const value = useSyncExternalStore(
    subscribePrefs,
    () => readPref(key, fallback),
    () => fallback
  );

  const update = useCallback(
    (n: number) => {
      try {
        localStorage.setItem(key, String(n));
      } catch {
        /* private mode — value stays for this session only */
      }
      notifyPrefs();
    },
    [key]
  );

  return [value, update] as const;
}

/* --------------------------------- titles ----------------------------------- */

/** Sets the browser tab title for a client page. */
export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} — DSA REV`;
  }, [title]);
}
