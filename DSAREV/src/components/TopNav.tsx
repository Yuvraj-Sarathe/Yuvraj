"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db, ensureDefaults } from "@/db/db";
import {
  maybeAutoSync,
  runSync,
  useSyncState,
  type LastSyncInfo,
  type SyncState,
} from "@/lib/sync";
import { cn, timeAgo } from "@/lib/utils";
import { Check, RefreshCw, TriangleAlert } from "lucide-react";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/problems", label: "Library" },
  { href: "/revision", label: "Session" },
  { href: "/settings", label: "Settings" },
];

export function TopNav() {
  const pathname = usePathname();
  const sync = useSyncState();
  const lastSync = useLiveQuery(() => db.settings.get("lastSync"), []);

  // one-time per app load: default revision set + background repo sync
  useEffect(() => {
    void ensureDefaults();
    maybeAutoSync();
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span
            suppressHydrationWarning
            className="grid size-7 place-items-center rounded-lg bg-emerald-400 text-emerald-950 font-black text-[13px] shadow-[0_0_18px_rgba(52,211,153,0.35)]"
          >
            R
          </span>
          <span
            suppressHydrationWarning
            className="font-semibold tracking-tight text-[15px] group-hover:text-white transition-colors"
          >
            DSA REV
          </span>
        </Link>
        <nav className="hidden items-center gap-1 sm:flex">
          {links.map((l) => {
            const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors",
                  active ? "bg-white/[0.08] text-foreground" : "text-muted hover:text-foreground"
                )}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto">
          <SyncPill
            sync={sync}
            lastSync={(lastSync?.value as LastSyncInfo | undefined) ?? null}
          />
        </div>
      </div>
      <nav className="flex items-center gap-1 border-t border-line px-3 py-1.5 sm:hidden">
        {links.map((l) => {
          const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "rounded-lg px-2.5 py-1 text-[12px] font-medium transition-colors",
                active ? "bg-white/[0.08] text-foreground" : "text-muted"
              )}
            >
              {l.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}

function SyncPill({ sync, lastSync }: { sync: SyncState; lastSync: LastSyncInfo | null }) {
  if (sync.phase === "syncing") {
    return (
      <span
        className="flex items-center gap-1.5 rounded-lg border border-line bg-white/[0.04] px-2.5 py-1 text-[12px] text-muted"
        title="Scanning your Java repo…"
      >
        <RefreshCw size={12} className="animate-spin text-emerald-300" /> Syncing…
      </span>
    );
  }
  if (sync.phase === "error") {
    return (
      <button
        onClick={() => void runSync().catch(() => {})}
        title={sync.message ?? "Sync failed — click to retry"}
        className="flex items-center gap-1.5 rounded-lg border border-rose-400/30 bg-rose-400/10 px-2.5 py-1 text-[12px] font-medium text-rose-300 transition-colors hover:bg-rose-400/20"
      >
        <TriangleAlert size={12} /> Sync failed
      </button>
    );
  }
  return (
    <button
      onClick={() => void runSync().catch(() => {})}
      title={sync.message ?? (lastSync ? "Re-scan the repo now" : "Scan the repo now")}
      className="flex items-center gap-1.5 rounded-lg border border-line bg-white/[0.04] px-2.5 py-1 text-[12px] text-muted transition-colors hover:border-emerald-400/30 hover:text-emerald-300"
    >
      {sync.phase === "ok" ? (
        <Check size={12} className="text-emerald-300" />
      ) : (
        <RefreshCw size={12} />
      )}
      {lastSync ? `${lastSync.files} files · ${timeAgo(lastSync.at)}` : "Sync repo"}
    </button>
  );
}
