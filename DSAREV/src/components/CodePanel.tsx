"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/db/db";
import type { SolutionFile } from "@/db/schema";
import { getRepoPath } from "@/lib/sync";
import { titleFor } from "@/lib/repo/parse";
import {
  buildAttemptStub,
  isSupportedSig,
  parseArgsInput,
  parseSolveSig,
  type SolveSig,
} from "@/lib/sigs";
import {
  hasEntryPoint,
  normalizeOut,
  outputMatches,
  runOnce,
  runSolveBatch,
  type RunResult,
} from "@/lib/runner";
import { useStoredNumber } from "@/lib/hooks";
import { CodeEditor } from "@/components/CodeEditor";
import { Badge, Button, Spinner, Textarea } from "@/components/ui";
import { cn } from "@/lib/utils";
import {
  Check,
  CloudUpload,
  Copy,
  FileCode2,
  FlaskConical,
  GraduationCap,
  PenLine,
  Play,
  RotateCcw,
  Trash2,
  Type,
  WifiOff,
} from "lucide-react";

export interface CaseResult {
  input: string;
  expected?: string;
  result: RunResult | null;
  passed: boolean | null;
  /** came from the repo file's // TEST: lines */
  fromFile?: boolean;
}

const FONT_KEY = "dsa:fontSize";
const EDITOR_H_KEY = "dsa:editorH";
const CONSOLE_H_KEY = "dsa:consoleH";
const FONT_MIN = 11;
const FONT_MAX = 20;

export type PanelMode = "study" | "attempt";

/**
 * The Java code panel.
 *
 * - **Study** shows the tracked repo files (tabs per solution file); edits
 *   autosave locally and "Save to file" pushes them back into the repo.
 * - **Attempt** is the LeetCode-style playground: it starts empty (or with a
 *   method stub generated from the file's `// SOLVE:` signature), autosaves to
 *   the browser only, and runs against the file's `// TEST:` cases through a
 *   generated main() — no main() required from the user.
 *
 * Layout is in document flow: the editor and console each own a draggable
 * height, so growing one never shrinks the other (the page simply gets longer).
 */
export function CodePanel({
  problemId,
  compact = false,
  initialMode = "study",
  onPassStateChange,
}: {
  problemId: number;
  compact?: boolean;
  initialMode?: PanelMode;
  onPassStateChange?: (allPassed: boolean | null) => void;
}) {
  const problem = useLiveQuery(() => db.problems.get(problemId), [problemId]);
  const groupKey = problem?.groupKey;
  const files = useLiveQuery(
    () =>
      groupKey
        ? db.solutionFiles.where("groupKey").equals(groupKey).toArray()
        : Promise.resolve<SolutionFile[]>([]),
    [groupKey]
  );
  const cases = useLiveQuery(
    () => db.testCases.where("problemId").equals(problemId).sortBy("order"),
    [problemId]
  );
  // attempts is "++id, &problemId" — the row's primary key is an auto-increment
  // id that generally differs from problemId, so get(problemId) silently missed
  // most attempts (code looked "gone" after a reload). Query the unique index.
  const attemptRow = useLiveQuery(
    () => db.attempts.where("problemId").equals(problemId).first(),
    [problemId],
  );

  /* --------------------------------- mode ----------------------------------- */
  const [userMode, setUserMode] = useState<PanelMode | null>(null);
  const [resetCount, setResetCount] = useState(0);

  const sig: SolveSig | null = useMemo(
    () => (problem?.solveSig ? parseSolveSig(problem.solveSig) : null),
    [problem]
  );
  const sigOk = sig !== null && isSupportedSig(sig);
  const stub = useMemo(
    () => (sigOk && sig ? buildAttemptStub(sig) : ""),
    [sigOk, sig]
  );

  // Solvable problems (a supported // SOLVE: signature) open directly in the
  // Attempt playground — empty stub, not the repo file's code. Replay/main-based
  // files stay in Study. Derived rather than set in an effect: once the problem
  // row has loaded the auto value applies, and a manual toggle (userMode)
  // always wins afterwards.
  const mode: PanelMode = userMode ?? (problem && sigOk ? "attempt" : initialMode);

  /* ------------------------------ study state ------------------------------- */
  const sorted = useMemo(
    () => (files ?? []).slice().sort((a, b) => a.relPath.localeCompare(b.relPath)),
    [files]
  );

  const [activePath, setActivePath] = useState<string | null>(null);
  const active = useMemo(
    () =>
      sorted.find((f) => f.relPath === activePath) ??
      sorted.find((f) => !f.missing) ??
      sorted[0] ??
      null,
    [sorted, activePath]
  );

  /** tab labels; duplicate names get their folder prefix for disambiguation */
  const labels = useMemo(() => {
    const counts = new Map<string, number>();
    for (const f of sorted) counts.set(f.name, (counts.get(f.name) ?? 0) + 1);
    const map = new Map<string, string>();
    for (const f of sorted) {
      const dup = (counts.get(f.name) ?? 0) > 1;
      const folder = f.relPath.split("/").slice(-2, -1)[0];
      map.set(f.relPath, dup && folder ? `${folder} / ${f.name}` : f.name);
    }
    return map;
  }, [sorted]);

  // Text lives in React state (keyed by relPath) and is debounced into
  // IndexedDB — a live-query round trip on every keystroke would fight Monaco.
  const [codeMap, setCodeMap] = useState<Record<string, string>>({});
  const codeMapRef = useRef<Record<string, string>>({});
  const idsRef = useRef<Record<string, number>>({});
  const origRef = useRef<Record<string, string>>({});
  const seenRef = useRef<Set<string>>(new Set());
  const groupKeyRef = useRef<string | undefined>(undefined);

  const [editDirty, setEditDirty] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  /* ----------------------------- attempt state ------------------------------ */
  // null = showing the stored attempt (or the stub); a string = local edits
  const [editedAttempt, setEditedAttempt] = useState<string | null>(null);
  const attemptTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const attemptCode = editedAttempt ?? attemptRow?.code ?? stub;
  // dirty = the buffer differs from what's stored; once the debounced/flushed
  // put lands and the live query delivers the same code, this goes false on
  // its own — no clearing needed (clearing caused the Run-time vanish).
  const attemptDirty = editedAttempt !== null && editedAttempt !== attemptRow?.code;

  /**
   * Upsert the attempt row. `attempts` is "++id, &problemId": put() WITHOUT
   * the existing row's id makes IndexedDB generate a fresh key, which then
   * violates the unique problemId index → silent ConstraintError after the
   * first save (the debounced autosave + flush stopped working, so Run made
   * the editor fall back to the stale row — code "vanished"). Always resolve
   * the row id before writing.
   */
  async function putAttempt(code: string): Promise<boolean> {
    try {
      const existing = await db.attempts.where("problemId").equals(problemId).first();
      await db.attempts.put({
        ...(existing ? { id: existing.id } : {}),
        problemId,
        code,
        updatedAt: Date.now(),
      });
      return true;
    } catch (err) {
      console.error("[attempt] save failed:", err);
      return false;
    }
  }

  /**
   * Push the live edit buffer into IndexedDB. Does NOT clear the local
   * override — the buffer stays authoritative and attemptDirty re-derives
   * false once the live query delivers the stored code, so the editor value
   * never flips through the stale row / stub (the old synchronous clear made
   * Run "vanish" text).
   */
  async function flushAttempt() {
    if (editedAttempt === null) return;
    clearTimeout(attemptTimer.current); // kill a pending older autosave
    await putAttempt(editedAttempt);
  }

  function onAttemptChange(value: string) {
    const val = value ?? "";
    setEditedAttempt(val);
    setPush({ state: "idle" });
    clearTimeout(attemptTimer.current);
    attemptTimer.current = setTimeout(() => {
      void putAttempt(val);
    }, 700);
  }

  async function resetAttempt() {
    clearTimeout(attemptTimer.current);
    setEditedAttempt(null);
    setResetCount((c) => c + 1);
    // delete by the problemId INDEX — delete(problemId) targets the auto-increment
    // primary key and removed the wrong row (or nothing).
    await db.attempts.where("problemId").equals(problemId).delete();
  }

  /* -------------------------------- run state ------------------------------- */
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<CaseResult[]>([]);
  const [bottomTab, setBottomTab] = useState<"cases" | "results">("cases");
  const [newInput, setNewInput] = useState("");
  const [newArgs, setNewArgs] = useState("");
  const [newExpected, setNewExpected] = useState("");
  const [copied, setCopied] = useState(false);
  const [push, setPush] = useState<{ state: "idle" | "saving" | "saved" | "error"; message?: string }>({
    state: "idle",
  });

  const [fontSizeStored, setFontSize] = useStoredNumber(FONT_KEY, 13);
  const fontSize = fontSizeStored ?? 13;
  const [editorHStored, setEditorH] = useStoredNumber(EDITOR_H_KEY, 560);
  const editorH = Math.min(1600, Math.max(280, editorHStored ?? 560));
  const [consoleHRaw, setConsoleH] = useStoredNumber(CONSOLE_H_KEY, 320);
  const consoleH = Math.min(900, Math.max(140, consoleHRaw ?? 320));

  useEffect(() => {
    codeMapRef.current = codeMap;
  });
  useEffect(() => {
    groupKeyRef.current = groupKey;
  }, [groupKey]);

  /* --------------------- hydrate newly discovered files --------------------- */
  useEffect(() => {
    if (!sorted.length) return;
    void Promise.resolve().then(() => {
      const prev = codeMapRef.current;
      let added = false;
      const next = { ...prev };
      for (const f of sorted) {
        if (!seenRef.current.has(f.relPath)) {
          seenRef.current.add(f.relPath);
          next[f.relPath] = f.code;
          origRef.current[f.relPath] = f.code;
          added = true;
        }
        if (f.id && !idsRef.current[f.relPath]) idsRef.current[f.relPath] = f.id;
      }
      if (added) setCodeMap(next);
      setActivePath((cur) =>
        cur && sorted.some((f) => f.relPath === cur)
          ? cur
          : (sorted.find((f) => !f.missing) ?? sorted[0]).relPath
      );
    });
  }, [sorted]);

  /* --------------------------------- saving --------------------------------- */
  const saveNow = useCallback(async function saveNow(relPath: string, val: string) {
    const now = Date.now();
    const existingId = idsRef.current[relPath];
    if (existingId) {
      await db.solutionFiles.update(existingId, { code: val, dirty: true, updatedAt: now });
    } else if (groupKeyRef.current) {
      const id = await db.solutionFiles.add({
        relPath,
        groupKey: groupKeyRef.current,
        name: titleFor(relPath.split("/").pop() ?? relPath),
        lang: "java",
        code: val,
        dirty: true,
        updatedAt: now,
      });
      idsRef.current[relPath] = id;
    }
    origRef.current[relPath] = val;
  }, []);

  const studyCode = activePath ? (codeMap[activePath] ?? "") : "";
  const activeCode = mode === "attempt" ? attemptCode : studyCode;

  function onCodeChange(value: string | undefined) {
    if (!activePath) return;
    const val = value ?? "";
    setCodeMap((m) => ({ ...m, [activePath]: val }));
    setEditDirty(true);
    setPush({ state: "idle" });
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => void saveNow(activePath, val), 700);
  }

  async function saveToFile() {
    if (!activePath) return;
    clearTimeout(saveTimer.current);
    const val = codeMap[activePath] ?? "";
    setPush({ state: "saving" });
    try {
      await saveNow(activePath, val); // IndexedDB first, then the disk
      const repoPath = await getRepoPath();
      const res = await fetch("/api/repo/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: repoPath, relPath: activePath, content: val }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? `Save failed (${res.status})`);
      const id = idsRef.current[activePath];
      if (id) await db.solutionFiles.update(id, { dirty: false, updatedAt: Date.now() });
      setEditDirty(false);
      setPush({ state: "saved" });
      setTimeout(() => setPush((p) => (p.state === "saved" ? { state: "idle" } : p)), 2000);
    } catch (err) {
      setPush({
        state: "error",
        message: err instanceof Error ? err.message : "Save to file failed",
      });
    }
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(activeCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      /* clipboard blocked — ignore */
    }
  }

  /* ---------------------------------- run ----------------------------------- */
  const codeHasMain = hasEntryPoint(activeCode);
  const solveMode = sigOk && sig !== null && !codeHasMain;

  /** // TEST: cases whose arity matches the signature — runnable via harness */
  const solveCases = useMemo(() => {
    if (!sig) return [];
    const fileCases = (problem?.repoCases ?? []).map((c) => ({ ...c, fromFile: true }));
    const custom = (cases ?? []).filter((c) => c.args && c.args.length > 0).map((c) => ({
      args: c.args!,
      expected: c.expected,
      fromFile: false,
    }));
    return [...fileCases, ...custom].filter((c) => c.args.length === sig.params.length);
  }, [problem?.repoCases, cases, sig]);

  const latest = useRef({ activeCode, solveMode, sig, solveCases, attemptDirty, flushAttempt });
  useEffect(() => {
    latest.current = { activeCode, solveMode, sig, solveCases, attemptDirty, flushAttempt };
  });

  const runRef = useRef<() => void>(() => {});
  async function run() {
    if (running) return;
    const cur = latest.current;
    const codeToRun = cur.activeCode;
    if (!codeToRun.trim()) return;

    setRunning(true);
    setBottomTab("results");
    try {
      if (cur.solveMode && cur.sig) {
        // flush the attempt so a reload after "Accepted" keeps the passing code;
        // awaited so the write is durable before the run overwrites the UI
        await cur.flushAttempt();
        if (cur.solveCases.length === 0) {
          setResults([
            {
              input: "",
              result: {
                stdout: "",
                stderr: "",
                exitCode: null,
                compileOutput: "",
                status: "runtime-error",
                engine: "local",
                error: "no cases",
              },
              passed: null,
            },
          ]);
          onPassStateChange?.(null);
        } else {
          const out = await runSolveBatch(codeToRun, {
            method: cur.sig.name,
            isStatic: cur.sig.isStatic,
            params: cur.sig.params.map((p) => p.type),
            ret: cur.sig.ret,
            cases: cur.solveCases.map((c) => ({ args: c.args, expected: c.expected })),
          });
          if ("error" in out) {
            setResults([
              {
                input: "",
                result: {
                  stdout: "",
                  stderr: "",
                  exitCode: null,
                  compileOutput: "",
                  status: "network-error",
                  engine: "local",
                  error: out.error,
                },
                passed: null,
              },
            ]);
            onPassStateChange?.(null);
          } else {
            const mapped = out.cases.map((r, i) => {
              const c = cur.solveCases[i];
              return {
                input: c.args.join(", "),
                expected: c.expected,
                result: r,
                passed:
                  r.status === "ok" && c.expected !== undefined
                    ? outputMatches(r.stdout, c.expected)
                    : null,
                fromFile: c.fromFile,
              } satisfies CaseResult;
            });
            setResults(mapped);
            const judged = mapped.filter((m) => m.passed !== null);
            onPassStateChange?.(
              judged.length === 0 ? null : judged.every((m) => m.passed === true)
            );
          }
        }
      } else {
        // plain mode: run with stdin — file cases without args + user cases
        const fileStdin = (problem?.repoCases ?? [])
          .filter((c) => c.args.length === 0)
          .map((c, i) => ({ input: "", expected: c.expected, fromFile: true, order: i }));
        const mine = (cases ?? []).map((c) => ({
          input: c.input,
          expected: c.expected,
          fromFile: false,
          order: c.order + 1000,
        }));
        const list = [...fileStdin, ...mine].sort((a, b) => a.order - b.order);

        if (list.length === 0) {
          const r = await runOnce("java", codeToRun, "");
          setResults([{ input: "", expected: undefined, result: r, passed: null }]);
          onPassStateChange?.(null);
        } else {
          const out: CaseResult[] = list.map((c) => ({
            input: c.input,
            expected: c.expected,
            result: null,
            passed: null,
            fromFile: c.fromFile,
          }));
          setResults(out);
          let allPassedSoFar = true;
          let anyJudged = false;
          for (let i = 0; i < list.length; i++) {
            const r = await runOnce("java", codeToRun, list[i].input);
            const exp = list[i].expected;
            const passed =
              r.status === "ok" && exp !== undefined ? outputMatches(r.stdout, exp) : null;
            if (passed !== null) anyJudged = true;
            if (passed === false) allPassedSoFar = false;
            setResults((prev) => {
              const next = [...prev];
              next[i] = {
                input: list[i].input,
                expected: list[i].expected,
                result: r,
                passed,
                fromFile: list[i].fromFile,
              };
              return next;
            });
            if (i < list.length - 1) await new Promise((res) => setTimeout(res, 30));
          }
          onPassStateChange?.(anyJudged ? allPassedSoFar : null);
        }
      }
    } finally {
      setRunning(false);
    }
  }

  /* --------------------------- latest-value refs ---------------------------- */
  useEffect(() => {
    runRef.current = () => void run();
  });

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!(e.ctrlKey || e.metaKey)) return;
      if (e.key === "Enter") {
        e.preventDefault();
        runRef.current();
      } else if (e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (mode === "attempt") {
          void latest.current.flushAttempt();
        } else if (activePath) {
          const relPath = activePath;
          void saveNow(relPath, codeMapRef.current[relPath] ?? "");
        }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, activePath, saveNow]);

  /* -------------------------------- cases UI --------------------------------- */
  async function addCase() {
    if (!newExpected && (mode === "attempt" ? !newArgs : !newInput)) return;
    if (solveMode && sig) {
      const args = parseArgsInput(newArgs);
      if (args.length !== sig.params.length) return;
      await db.testCases.add({
        problemId,
        input: "",
        args,
        expected: newExpected || undefined,
        order: cases?.length ?? 0,
      });
    } else {
      await db.testCases.add({
        problemId,
        input: newInput,
        expected: newExpected || undefined,
        order: cases?.length ?? 0,
      });
    }
    setNewInput("");
    setNewArgs("");
    setNewExpected("");
  }

  const judged = results.filter((r) => r.expected !== undefined);
  const passedCount = judged.filter((r) => r.passed === true).length;
  const failedCount = judged.filter((r) => r.passed === false).length;
  const passPct = judged.length > 0 ? Math.round((passedCount / judged.length) * 100) : null;
  const allAccepted = judged.length > 0 && failedCount === 0 && results.every((r) => r.result?.status !== "network-error");
  const hasNetworkError = results.some((r) => r.result?.status === "network-error");
  const networkError = results.find((r) => r.result?.status === "network-error")?.result?.error;
  const noCasesError = results.some((r) => r.result?.error === "no cases");
  const isDirty = editDirty || (active?.dirty ?? false);

  const loadingCode = groupKey !== undefined && files === undefined;

  /* ------------------------------ console drag ------------------------------ */
  const editorDrag = useRef<{ startY: number; startH: number } | null>(null);
  const consoleDrag = useRef<{ startY: number; startH: number } | null>(null);

  function startEditorDrag(e: React.PointerEvent) {
    if (compact) return;
    e.preventDefault();
    editorDrag.current = { startY: e.clientY, startH: editorH };
    const move = (ev: PointerEvent) => {
      if (!editorDrag.current) return;
      // dragging up makes the editor taller — the page grows, nothing shrinks
      setEditorH(Math.min(1600, Math.max(280, editorDrag.current.startH + (editorDrag.current.startY - ev.clientY))));
    };
    const up = () => {
      editorDrag.current = null;
      window.removeEventListener("pointermove", move);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up, { once: true });
  }

  function startConsoleDrag(e: React.PointerEvent) {
    if (compact) return;
    e.preventDefault();
    consoleDrag.current = { startY: e.clientY, startH: consoleH };
    const move = (ev: PointerEvent) => {
      if (!consoleDrag.current) return;
      setConsoleH(Math.min(900, Math.max(140, consoleDrag.current.startH + (ev.clientY - consoleDrag.current.startY))));
    };
    const up = () => {
      consoleDrag.current = null;
      window.removeEventListener("pointermove", move);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up, { once: true });
  }

  function switchMode(next: PanelMode) {
    setUserMode(next);
    if (next === mode) return;
    setResults([]);
    setBottomTab("cases");
  }

  const editorHeight = compact ? 380 : editorH;
  const consoleHeight = compact ? 300 : consoleH;

  return (
    <div className="flex min-w-0 flex-col">
      {/* mode + file tabs + toolbar */}
      <div className="flex items-center gap-2 overflow-x-auto border-b border-line px-2 py-1.5">
        <div className="flex shrink-0 items-center rounded-lg border border-line bg-black/25 p-0.5">
          <button
            onClick={() => switchMode("study")}
            className={cn(
              "flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors",
              mode === "study" ? "bg-white/[0.08] text-foreground" : "text-faint hover:text-muted"
            )}
            title="Browse and edit the tracked repo files"
          >
            <GraduationCap size={12} /> Study
          </button>
          <button
            onClick={() => switchMode("attempt")}
            className={cn(
              "flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors",
              mode === "attempt" ? "bg-white/[0.08] text-foreground" : "text-faint hover:text-muted"
            )}
            title="LeetCode-style attempt — starts empty, autosaves locally"
          >
            <PenLine size={12} /> Attempt
          </button>
        </div>

        {mode === "study" && (
          <>
            {sorted.map((f) => (
              <button
                key={f.relPath}
                onClick={() => {
                  setActivePath(f.relPath);
                  setEditDirty(false);
                  setPush({ state: "idle" });
                }}
                title={f.relPath}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[12px] transition-colors",
                  f.relPath === activePath
                    ? "bg-white/[0.08] text-foreground"
                    : "text-faint hover:text-muted",
                  f.missing && "opacity-60"
                )}
              >
                {labels.get(f.relPath)}
                {f.dirty && <span className="size-1.5 rounded-full bg-amber-400" title="Unsaved to repo" />}
              </button>
            ))}
            {loadingCode && <span className="px-2 text-[12px] text-faint">loading files…</span>}
          </>
        )}
        {mode === "attempt" && (
          <span className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-faint">
            <FlaskConical size={11} className="text-accent" />
            {sigOk ? `solve ${sig!.name}() · autosaves locally` : "scratch · autosaves locally"}
          </span>
        )}

        <span className="ml-auto flex shrink-0 items-center gap-0.5">
          {mode === "study" && isDirty ? (
            <span className="mr-1.5 flex items-center gap-1.5 text-[11px] text-amber-300/90">
              unsaved
              <button
                onClick={() => void saveToFile()}
                disabled={push.state === "saving"}
                className="inline-flex items-center gap-1 rounded-md border border-emerald-400/25 bg-emerald-400/10 px-2 py-0.5 font-semibold text-emerald-300 transition-colors hover:bg-emerald-400/20 disabled:opacity-50"
                title="Write this file back into the tracked repo"
              >
                {push.state === "saving" ? <Spinner /> : <CloudUpload size={11} />} Save to file
              </button>
            </span>
          ) : mode === "study" && push.state === "saved" ? (
            <span className="mr-1.5 inline-flex items-center gap-1 text-[11px] text-emerald-300">
              <Check size={11} /> saved to repo
            </span>
          ) : null}
          {mode === "study" && (
            <ToolButton
              onClick={() => {
                const template = DEFAULT_TEMPLATES_JAVA;
                const next = activeCode.trim() === "" ? template : `${activeCode}\n\n${template}`;
                onCodeChange(next);
              }}
              title="Insert a scratch main() template"
              disabled={codeHasMain}
            >
              <FileCode2 size={13} />
            </ToolButton>
          )}
          {mode === "attempt" && (
            <ToolButton onClick={() => void resetAttempt()} title="Reset to the empty attempt">
              <RotateCcw size={13} />
            </ToolButton>
          )}
          <ToolButton onClick={copyCode} title="Copy code" disabled={!activeCode}>
            {copied ? <Check size={13} className="text-emerald-300" /> : <Copy size={13} />}
          </ToolButton>
          <span className="mx-1 hidden h-4 w-px bg-line sm:block" />
          <ToolButton
            onClick={() => setFontSize(Math.max(FONT_MIN, fontSize - 1))}
            title="Smaller font"
            disabled={fontSize <= FONT_MIN}
          >
            <Type size={13} className="scale-x-[-1]" />
          </ToolButton>
          <ToolButton
            onClick={() => setFontSize(Math.min(FONT_MAX, fontSize + 1))}
            title="Larger font"
            disabled={fontSize >= FONT_MAX}
          >
            <Type size={13} />
          </ToolButton>
        </span>
      </div>

      {push.state === "error" && (
        <div className="border-b border-line bg-rose-400/[0.08] px-3 py-2 text-[12px] text-rose-200">
          <b>Save to file failed.</b> {push.message}
        </div>
      )}

      {active?.missing && (
        <div className="flex flex-wrap items-center gap-2 border-b border-line bg-amber-400/[0.06] px-3 py-2 text-[12px] text-amber-300">
          This file no longer exists in the repo (deleted while you had unsaved
          edits). &ldquo;Save to file&rdquo; recreates it.
        </div>
      )}

      {mode === "attempt" && !sigOk && (
        <div className="flex flex-wrap items-center gap-2 border-b border-line bg-amber-400/[0.06] px-3 py-2 text-[12px] text-amber-300">
          {problem
            ? "No // SOLVE: signature in this file yet — write a public static void main(String[] a) to test with stdin, or add a // SOLVE: line to the repo file."
            : "Loading problem…"}
        </div>
      )}

      {mode === "study" && !codeHasMain && !solveMode && activeCode.trim() !== "" && (
        <div className="flex flex-wrap items-center gap-2 border-b border-line bg-amber-400/[0.06] px-3 py-2 text-[12px] text-amber-300">
          No main method and no supported // SOLVE: signature — can&apos;t run
          this yet. Add a main() or a // SOLVE: line to the file.
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onCodeChange(`${activeCode}\n\n${DEFAULT_TEMPLATES_JAVA}`)}
          >
            Insert main()
          </Button>
        </div>
      )}

      {/* editor */}
      <div className="relative" style={{ height: editorHeight }}>
        {mode === "attempt" ? (
          <CodeEditor
            key={`attempt-${problemId}-${resetCount}`}
            className="absolute inset-0"
            language="java"
            value={attemptCode}
            onChange={onAttemptChange}
            fontSize={fontSize}
          />
        ) : active && activePath ? (
          <CodeEditor
            key={activePath}
            className="absolute inset-0"
            language="java"
            value={studyCode}
            onChange={onCodeChange}
            fontSize={fontSize}
          />
        ) : (
          <div className="grid h-full place-items-center px-6 text-center text-[13px] text-faint">
            {loadingCode ? (
              <span className="flex items-center gap-2">
                <Spinner /> loading code…
              </span>
            ) : groupKey ? (
              "No solution files tracked for this problem — run a sync in Settings."
            ) : (
              "Loading problem…"
            )}
          </div>
        )}
      </div>

      {/* editor height handle */}
      {!compact && (
        <div
          onPointerDown={startEditorDrag}
          className="h-1 shrink-0 cursor-row-resize bg-line transition-colors hover:bg-emerald-400/60"
          role="separator"
          aria-label="Drag to resize the editor"
        />
      )}

      {/* console */}
      <div className="shrink-0 border-t border-line" style={{ height: consoleHeight }}>
        <div className="flex items-center gap-1 border-b border-line px-2 py-1.5">
          <button
            onClick={() => setBottomTab("cases")}
            className={cn(
              "rounded-md px-2.5 py-1 text-[12px] font-medium",
              bottomTab === "cases"
                ? "bg-white/[0.08] text-foreground"
                : "text-faint hover:text-muted"
            )}
          >
            Test cases ({(problem?.repoCases?.length ?? 0) + (cases?.length ?? 0)})
          </button>
          <button
            onClick={() => setBottomTab("results")}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-medium",
              bottomTab === "results"
                ? "bg-white/[0.08] text-foreground"
                : "text-faint hover:text-muted"
            )}
          >
            Results
            {results.length > 0 && (
              <Badge
                className={cn(
                  "px-1.5 py-0",
                  failedCount > 0
                    ? "border-rose-400/30 text-rose-300"
                    : allAccepted
                      ? "border-emerald-400/30 text-emerald-300"
                      : "text-muted"
                )}
              >
                {judged.length > 0
                  ? `${passedCount}/${judged.length} · ${passPct}%`
                  : "output"}
              </Badge>
            )}
          </button>
          <span className="ml-auto flex items-center gap-2">
            <span className="hidden text-[11px] text-faint md:block" title="Ctrl+Enter to run, Ctrl+S to save">
              {navigatorHint()}
            </span>
            <Button
              size="sm"
              variant="primary"
              onClick={() => void run()}
              disabled={running || !activeCode.trim()}
              title="Run against the test cases (Ctrl+Enter)"
            >
              {running ? <Spinner /> : <Play size={13} />} Run
            </Button>
          </span>
        </div>

        <div className="h-[calc(100%-37px)] overflow-y-auto p-3">
          {bottomTab === "cases" ? (
            <div className="flex flex-col gap-3">
              {/* file-borne cases — read-only, from // TEST: lines */}
              {(problem?.repoCases ?? []).length > 0 && (
                <div className="flex flex-col gap-2">
                  {(problem?.repoCases ?? []).map((c, i) => (
                    <div
                      key={`f${i}`}
                      className="rounded-lg border border-line bg-black/10 p-2.5 text-[12px]"
                    >
                      <div className="flex items-center gap-2">
                        <Badge className="border-accent/30 text-accent">file</Badge>
                        <span className="truncate font-mono text-faint">
                          {c.args.length > 0 ? c.args.join(", ") : "(no input)"}
                        </span>
                        <span className="ml-auto shrink-0 font-mono text-muted">
                          {c.expected !== undefined ? "→ " + c.expected : ""}
                        </span>
                      </div>
                    </div>
                  ))}
                  <p className="text-[11px] text-faint">
                    Carried in the repo file as <code className="text-muted">{"// TEST:"}</code> lines — edit the file
                    (Study mode → Save to file) to change them.
                  </p>
                </div>
              )}

              {/* user cases */}
              {(cases ?? []).map((c) => (
                <div key={c.id} className="rounded-lg border border-line bg-black/20 p-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-faint">case #{c.order + 1}</span>
                    <button
                      onClick={() => c.id && db.testCases.delete(c.id)}
                      className="ml-auto text-faint hover:text-rose-300"
                      title="Delete case"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                  <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {solveMode && c.args ? (
                      <Textarea
                        value={c.args.join(", ")}
                        onChange={() => {
                          /* file-backed args are immutable in the table view */
                        }}
                        placeholder="args"
                        disabled
                        className="min-h-16 font-mono text-[12px]"
                      />
                    ) : (
                      <Textarea
                        value={c.input}
                        onChange={(e) => c.id && db.testCases.update(c.id, { input: e.target.value })}
                        placeholder="stdin"
                        className="min-h-16 font-mono text-[12px]"
                      />
                    )}
                    <Textarea
                      value={c.expected ?? ""}
                      onChange={(e) =>
                        c.id && db.testCases.update(c.id, { expected: e.target.value || undefined })
                      }
                      placeholder="expected output"
                      className="min-h-16 font-mono text-[12px]"
                    />
                  </div>
                </div>
              ))}

              {/* add-case form */}
              <div className="rounded-lg border border-dashed border-line p-2.5">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {solveMode && sig ? (
                    <Textarea
                      value={newArgs}
                      onChange={(e) => setNewArgs(e.target.value)}
                      placeholder={`args in signature order, e.g. ${sig.params
                        .map((p, i) => `${p.name ?? `arg${i + 1}`}=<literal>`)
                        .join(", ")}`}
                      className="min-h-16 font-mono text-[12px]"
                    />
                  ) : (
                    <Textarea
                      value={newInput}
                      onChange={(e) => setNewInput(e.target.value)}
                      placeholder="stdin for a new case"
                      className="min-h-16 font-mono text-[12px]"
                    />
                  )}
                  <Textarea
                    value={newExpected}
                    onChange={(e) => setNewExpected(e.target.value)}
                    placeholder="expected output"
                    className="min-h-16 font-mono text-[12px]"
                  />
                </div>
                {solveMode && sig && newArgs.trim() !== "" && parseArgsInput(newArgs).length !== sig.params.length && (
                  <p className="mt-1.5 text-[11px] text-amber-300">
                    Needs exactly {sig.params.length} argument{sig.params.length === 1 ? "" : "s"} for{" "}
                    {sig.name}().
                  </p>
                )}
                <div className="mt-2 flex justify-end">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => void addCase()}
                    disabled={
                      solveMode && sig
                        ? parseArgsInput(newArgs).length !== sig.params.length
                        : !newInput && !newExpected
                    }
                  >
                    Add case
                  </Button>
                </div>
              </div>
              <p className="text-[11px] leading-relaxed text-faint">
                {solveMode
                  ? "Attempt mode calls your solution method with these arguments and compares the returned value (whitespace-tolerant)."
                  : "Runs your program with the stdin above and compares stdout (whitespace-tolerant)."}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {results.length === 0 && (
                <p className="py-8 text-center text-[12px] text-faint">
                  Press <b className="text-muted">Run</b> (or{" "}
                  <b className="text-muted">Ctrl+Enter</b>) to check your code
                  against the test cases.
                </p>
              )}

              {noCasesError && (
                <div className="flex items-start gap-2 rounded-lg border border-amber-400/30 bg-amber-400/[0.07] p-2.5 text-[12px] text-amber-300">
                  <WifiOff size={14} className="mt-0.5 shrink-0" />
                  <span>
                    <b>No test cases yet.</b> Add{" "}
                    <code className="text-muted">{"// TEST: args -> expected"}</code> lines to the
                    repo file (Study mode → Save to file), or add a case below.
                  </span>
                </div>
              )}

              {hasNetworkError && (
                <div className="flex items-start gap-2 rounded-lg border border-amber-400/30 bg-amber-400/[0.07] p-2.5 text-[12px] text-amber-300">
                  <WifiOff size={14} className="mt-0.5 shrink-0" />
                  <span>
                    <b>Couldn&apos;t run code.</b>{" "}
                    {networkError ?? "The runner is unavailable."}
                  </span>
                </div>
              )}

              {results.map((r, i) => (
                <ResultCard key={i} r={r} />
              ))}

              {judged.length > 0 && !running && !hasNetworkError && (
                <div
                  className={cn(
                    "mt-1 flex items-center justify-center gap-2 rounded-lg border p-2.5 text-[12px] font-semibold",
                    allAccepted
                      ? "border-emerald-400/30 bg-emerald-400/[0.07] text-emerald-300"
                      : "border-rose-400/30 bg-rose-400/[0.07] text-rose-300"
                  )}
                >
                  {allAccepted ? (
                    <>
                      <Check size={14} /> Accepted — {passedCount}/{judged.length} ({passPct}%)
                    </>
                  ) : (
                    <>
                      <RotateCcw size={14} /> {passPct}% correct — {failedCount} case
                      {failedCount === 1 ? "" : "s"} failing
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* console height handle */}
      {!compact && (
        <div
          onPointerDown={startConsoleDrag}
          className="h-1 shrink-0 cursor-row-resize bg-line transition-colors hover:bg-emerald-400/60"
          role="separator"
          aria-label="Drag to resize the console"
        />
      )}
    </div>
  );
}

/** Java main() template for Study mode's insert tool. */
const DEFAULT_TEMPLATES_JAVA = `public class Main {
    public static void main(String[] args) {
        java.util.Scanner sc = new java.util.Scanner(System.in);
        // read input, call your solution, print output

    }
}`;

function navigatorHint(): string {
  const isMac =
    typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  return isMac ? "⌘⏎ run · ⌘S save" : "Ctrl+↵ run · Ctrl+S save";
}

/* --------------------------------- tool button ------------------------------ */

function ToolButton({
  onClick,
  title,
  disabled,
  children,
}: {
  onClick: () => void;
  title: string;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      disabled={disabled}
      className="grid size-7 place-items-center rounded-md text-faint transition-colors hover:bg-white/[0.06] hover:text-foreground disabled:pointer-events-none disabled:opacity-30"
    >
      {children}
    </button>
  );
}

/* -------------------------------- result card ------------------------------- */

function OutputBox({
  label,
  text,
  tone,
}: {
  label: string;
  text: string;
  tone?: "rose" | "amber" | "plain";
}) {
  const [copied, setCopied] = useState(false);
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <p className="font-mono text-[10px] uppercase text-faint">{label}</p>
        <button
          onClick={() => {
            void navigator.clipboard.writeText(text).catch(() => {});
            setCopied(true);
            setTimeout(() => setCopied(false), 1000);
          }}
          className="text-faint transition-colors hover:text-foreground"
          title={`Copy ${label}`}
        >
          {copied ? <Check size={11} className="text-emerald-300" /> : <Copy size={11} />}
        </button>
      </div>
      <pre
        className={cn(
          "max-h-28 overflow-auto whitespace-pre-wrap rounded bg-black/40 p-2 font-mono text-[11px]",
          tone === "rose" && "text-rose-200",
          tone === "amber" && "text-amber-200"
        )}
      >
        {text || "(empty)"}
      </pre>
    </div>
  );
}

function ResultCard({ r }: { r: CaseResult }) {
  return (
    <div
      className={cn(
        "rounded-lg border p-2.5 text-[12px]",
        r.passed === true
          ? "border-emerald-400/30 bg-emerald-400/[0.05]"
          : r.passed === false
            ? "border-rose-400/30 bg-rose-400/[0.05]"
            : "border-line bg-black/20"
      )}
    >
      <div className="flex items-center gap-2">
        {r.passed === true ? (
          <span className="font-semibold text-emerald-300">PASS</span>
        ) : r.passed === false ? (
          <span className="font-semibold text-rose-300">FAIL</span>
        ) : (
          <span className="font-medium text-muted">OUTPUT</span>
        )}
        {r.fromFile && <Badge className="border-accent/30 text-accent">file</Badge>}
        {r.result?.status === "compile-error" && (
          <Badge className="border-rose-400/30 text-rose-300">compile error</Badge>
        )}
        {r.result?.status === "runtime-error" && (
          <Badge className="border-amber-400/30 text-amber-300">
            exit {r.result.exitCode}
          </Badge>
        )}
        {r.result?.status === "network-error" && (
          <Badge className="border-amber-400/30 text-amber-300">runner unavailable</Badge>
        )}
        {r.input && (
          <details className="ml-auto">
            <summary className="cursor-pointer select-none font-mono text-[10px] text-faint hover:text-muted">
              input
            </summary>
            <pre className="mt-1 max-h-24 w-56 overflow-auto whitespace-pre-wrap rounded bg-black/40 p-2 font-mono text-[11px]">
              {r.input}
            </pre>
          </details>
        )}
      </div>

      {r.result?.compileOutput && (
        <div className="mt-2">
          <OutputBox label="compiler" text={r.result.compileOutput} tone="rose" />
        </div>
      )}
      {r.result?.stderr && (
        <div className="mt-2">
          <OutputBox label="stderr" text={r.result.stderr} tone="amber" />
        </div>
      )}

      {r.expected !== undefined && r.result && (
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <OutputBox label="expected" text={normalizeOut(r.expected)} />
          <OutputBox
            label="actual"
            text={normalizeOut(r.result.stdout)}
            tone={r.passed === false ? "rose" : "plain"}
          />
        </div>
      )}

      {(r.expected === undefined || !r.result) && r.result && (
        <div className="mt-2">
          <OutputBox label="stdout" text={normalizeOut(r.result.stdout)} />
        </div>
      )}
    </div>
  );
}
