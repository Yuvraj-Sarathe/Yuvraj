"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const emptySubscribe = () => () => {};

function useMounted(): boolean {
  // server snapshot = false, client snapshot = true — React swaps this after
  // hydration without an effect or a hydration mismatch
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

/**
 * Renders children only after the app has mounted in the browser.
 *
 * DSA REV keeps all data in IndexedDB, so nothing here benefits from SSR —
 * but a browser extension that rewrites text/DOM before hydration causes
 * endless "hydration mismatch" errors. Gating the whole tree on mount makes
 * the app immune to that.
 */
export function ClientOnly({ children }: { children: ReactNode }) {
  const mounted = useMounted();

  if (!mounted) {
    // same skeleton as the nav fallback so there's no jarring jump
    return <div className="h-14 shrink-0 border-b border-line bg-background/80" />;
  }
  return <>{children}</>;
}
