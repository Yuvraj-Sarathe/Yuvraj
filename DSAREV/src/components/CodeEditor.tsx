"use client";

import dynamic from "next/dynamic";
import type { MonacoCodeEditorProps } from "./MonacoCodeEditor";

/**
 * Client-only entry to `MonacoCodeEditor` (which touches `window`/`document`
 * at init). Rendered only after the app has mounted, so the chunk stays out
 * of the server bundle entirely.
 */
const MonacoCodeEditor = dynamic(() => import("./MonacoCodeEditor"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center text-[13px] text-faint">
      loading editor…
    </div>
  ),
});

export function CodeEditor(props: MonacoCodeEditorProps) {
  return <MonacoCodeEditor {...props} />;
}
