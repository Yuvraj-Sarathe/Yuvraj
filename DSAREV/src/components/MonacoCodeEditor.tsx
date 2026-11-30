"use client";

/**
 * Monaco editor, self-hosted from `public/monaco/vs`.
 *
 * `@monaco-editor/react` pulls the editor core from a CDN by default, which
 * silently hangs forever when the CDN is unreachable. This component pins the
 * loader to the local copy and adds a hard fallback: if Monaco can't load, a
 * plain textarea keeps the workspace usable.
 *
 * NOTE: the loader latches `isInitialized` on first init, so a failed load
 * can't be retried in-place — the fallback offers a page reload instead.
 * (The watchdog must be cleared when the promise settles, or it fires 20s
 * after a SUCCESSFUL load and swaps a working editor for the fallback —
 * that was the recurring "editor couldn't load" bug.)
 *
 * This module is only ever imported through `next/dynamic({ ssr: false })`
 * (see `CodeEditor.tsx`): `loader.init()` touches `window`/`document`.
 */

import { Editor, loader, type Monaco } from "@monaco-editor/react";
import { useEffect, useState } from "react";
import { AlertTriangle, RotateCw } from "lucide-react";
import { Button, Spinner } from "@/components/ui";
import { cn } from "@/lib/utils";

loader.config({ paths: { vs: "/monaco/vs" } });

type Status = "loading" | "ready" | "error";

/** App-matched editor theme — applied in `beforeMount`, before first create. */
function defineAppTheme(monaco: Monaco) {
  monaco.editor.defineTheme("dsa-rev", {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "comment", foreground: "5b6572", fontStyle: "italic" },
      { token: "keyword", foreground: "7dd3fc" },
      { token: "keyword.control", foreground: "7dd3fc" },
      { token: "string", foreground: "fbbf24" },
      { token: "number", foreground: "f472b6" },
      { token: "type", foreground: "5eead4" },
      { token: "type.identifier", foreground: "5eead4" },
      { token: "identifier", foreground: "e6eaf2" },
      { token: "function", foreground: "93c5fd" },
      { token: "operator", foreground: "98a2b3" },
      { token: "delimiter", foreground: "98a2b3" },
    ],
    colors: {
      "editor.background": "#0c1017",
      "editor.foreground": "#e6eaf2",
      "editorLineNumber.foreground": "#39424f",
      "editorLineNumber.activeForeground": "#8a93a5",
      "editorCursor.foreground": "#34d399",
      "editor.selectionBackground": "#34d39930",
      "editor.inactiveSelectionBackground": "#34d39918",
      "editor.lineHighlightBackground": "#ffffff06",
      "editorIndentGuide.background1": "#1c2430",
      "editorIndentGuide.activeBackground1": "#2c3849",
      "editorBracketMatch.background": "#34d39920",
      "editorBracketMatch.border": "#34d39955",
      "editorWidget.background": "#151b25",
      "editorWidget.border": "#1f2733",
      "editorSuggestWidget.background": "#151b25",
      "editorSuggestWidget.selectedBackground": "#34d39922",
      "scrollbarSlider.background": "#263041aa",
      "scrollbarSlider.hoverBackground": "#33405aaa",
      "scrollbarSlider.activeBackground": "#3d4b66cc",
      "editorOverviewRuler.border": "#00000000",
    },
  });
}

export interface MonacoCodeEditorProps {
  value: string;
  onChange?: (value: string) => void;
  language: string;
  fontSize?: number;
  className?: string;
}

export default function MonacoCodeEditor({
  value,
  onChange,
  language,
  fontSize = 13,
  className,
}: MonacoCodeEditorProps) {
  const [status, setStatus] = useState<Status>("loading");
  const [errorDetail, setErrorDetail] = useState<string>("");

  useEffect(() => {
    let cancelled = false;
    const watchdog = setTimeout(() => {
      if (!cancelled) {
        console.error("[monaco] loader did not resolve within 20s — falling back");
        setErrorDetail("loader did not resolve within 20s");
        setStatus("error");
      }
    }, 20_000);

    loader
      .init()
      .then(() => {
        // settle the watchdog first — it must only catch a loader that NEVER
        // resolves, not a successful load (it isn't cleared on unmount alone)
        clearTimeout(watchdog);
        if (!cancelled) {
          console.info("[monaco] loader resolved");
          setStatus("ready");
        }
      })
      .catch((err) => {
        clearTimeout(watchdog);
        if (!cancelled) {
          console.error("[monaco] loader rejected:", err);
          setErrorDetail(err instanceof Error ? err.message : String(err));
          setStatus("error");
        }
      });

    return () => {
      cancelled = true;
      clearTimeout(watchdog);
    };
  }, []);

  if (status === "error") {
    return (
      <div className={cn("flex h-full min-h-0 flex-col", className)}>
        <div className="flex flex-wrap items-center gap-2 border-b border-line bg-amber-400/[0.06] px-3 py-2 text-[12px] text-amber-300">
          <AlertTriangle size={13} />
          Code editor couldn&apos;t load. You can still type below — or reload the app to try again.
          {errorDetail && (
            <span className="font-mono text-[11px] text-amber-400/80" title={errorDetail}>
              ({errorDetail})
            </span>
          )}
          <Button
            size="sm"
            variant="ghost"
            className="ml-auto text-amber-200"
            onClick={() => window.location.reload()}
          >
            <RotateCw size={12} /> Reload app
          </Button>
        </div>
        <textarea
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          spellCheck={false}
          className={cn(
            "min-h-0 w-full flex-1 resize-none bg-transparent p-3 font-mono text-[13px] leading-relaxed",
            "text-foreground outline-none placeholder:text-faint"
          )}
          placeholder="Write your solution here…"
        />
      </div>
    );
  }

  if (status === "loading") {
    return (
      <div className={cn("grid h-full place-items-center text-[13px] text-faint", className)}>
        <span className="flex items-center gap-2">
          <Spinner /> loading editor…
        </span>
      </div>
    );
  }

  return (
    <Editor
      className={className}
      height="100%"
      language={language}
      theme="dsa-rev"
      value={value}
      onChange={(v) => onChange?.(v ?? "")}
      beforeMount={defineAppTheme}
      options={{
        fontSize,
        fontFamily:
          "'JetBrainsMono Nerd Font', 'JetBrainsMono Nerd Font Mono', var(--font-geist-mono), Consolas, 'Courier New', monospace",
        fontLigatures: true,
        lineHeight: 1.6,
        minimap: { enabled: false },
        wordWrap: "on",
        scrollBeyondLastLine: false,
        automaticLayout: true,
        tabSize: 4,
        insertSpaces: true,
        padding: { top: 10, bottom: 10 },
        renderLineHighlight: "line",
        cursorBlinking: "smooth",
        cursorSmoothCaretAnimation: "on",
        smoothScrolling: true,
        mouseWheelZoom: true,
        lineNumbersMinChars: 3,
        glyphMargin: false,
        overviewRulerLanes: 0,
        hideCursorInOverviewRuler: true,
        overviewRulerBorder: false,
        scrollbar: {
          verticalScrollbarSize: 10,
          horizontalScrollbarSize: 10,
          useShadows: false,
        },
        stickyScroll: { enabled: false },
        guides: { indentation: true, bracketPairs: false },
        bracketPairColorization: { enabled: false },
        renderWhitespace: "none",
      }}
    />
  );
}
