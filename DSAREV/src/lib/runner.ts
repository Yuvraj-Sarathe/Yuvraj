import type { Lang } from "@/lib/constants";
import type { TestCase } from "@/db/schema";

export interface RunResult {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  compileOutput: string;
  status: "ok" | "runtime-error" | "compile-error" | "network-error";
  engine?: "local" | "piston";
  error?: string;
}

/** The sandbox needs the Java filename to match the public class. */
export function pickFilename(lang: Lang, code: string): string {
  const m = code.match(/public\s+(?:final\s+)?class\s+([A-Za-z_]\w*)/);
  return `${m ? m[1] : "Main"}.java`;
}

export async function runOnce(
  lang: Lang,
  code: string,
  stdin = ""
): Promise<RunResult> {
  try {
    const res = await fetch("/api/execute", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lang,
        code,
        stdin,
        filename: pickFilename(lang, code),
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      return {
        stdout: "",
        stderr: "",
        exitCode: null,
        compileOutput: "",
        status: "network-error",
        error: json.error ?? `Runner returned ${res.status}`,
      };
    }
    return { ...json, status: json.status as RunResult["status"] };
  } catch (e) {
    return {
      stdout: "",
      stderr: "",
      exitCode: null,
      compileOutput: "",
      status: "network-error",
      error: e instanceof Error ? e.message : "Network error",
    };
  }
}

export function normalizeOut(s: string): string {
  return s
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.trimEnd())
    .join("\n")
    .trim();
}

export function outputMatches(actual: string, expected: string): boolean {
  return normalizeOut(actual) === normalizeOut(expected);
}

/**
 * Runs code against test cases sequentially. Local runs need no pacing;
 * remote sandbox calls get a small delay.
 */
export async function runTestCases(
  lang: Lang,
  code: string,
  cases: TestCase[],
  onCase: (index: number, result: RunResult, passed: boolean | null) => void
) {
  for (let i = 0; i < cases.length; i++) {
    const c = cases[i];
    const result = await runOnce(lang, code, c.input);
    const passed = result.status === "ok" && c.expected ? outputMatches(result.stdout, c.expected) : null;
    onCase(i, result, passed);
    if (i < cases.length - 1) {
      const wait = result.engine === "local" ? 30 : 350;
      await new Promise((r) => setTimeout(r, wait));
    }
  }
}

/** Scratch main() template used by the "insert template" tool. */
export const DEFAULT_TEMPLATES: Record<Lang, string> = {
  java: `public class Main {
    public static void main(String[] args) {
        java.util.Scanner sc = new java.util.Scanner(System.in);
        // read input, call your solution, print output

    }
}`,
};

/** True when the code has a runnable entry point (a main method). */
export function hasEntryPoint(code: string): boolean {
  return /static\s+(void|int)\s+main\s*\(/.test(code);
}

/* --------------------- LeetCode-style solve-mode runner --------------------- */

export interface SolveCaseIn {
  /** raw argument literals in signature order */
  args: string[];
  expected?: string;
}

export interface SolveRequest {
  method: string;
  isStatic: boolean;
  params: string[];
  ret: string;
  cases: SolveCaseIn[];
}

export type SolveBatchResult = { cases: RunResult[] } | { error: string };

/**
 * Runs all solve-mode cases in ONE server round trip: the server compiles a
 * reflective harness together with the code and reports a result per case.
 */
export async function runSolveBatch(
  code: string,
  solve: SolveRequest
): Promise<SolveBatchResult> {
  try {
    const res = await fetch("/api/execute", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lang: "java", code, solve }),
    });
    const json = (await res.json()) as {
      mode?: string;
      cases?: RunResult[];
      error?: string;
    };
    if (!res.ok || json.error) {
      return { error: json.error ?? `Runner returned ${res.status}` };
    }
    if (json.mode !== "solve" || !Array.isArray(json.cases)) {
      return { error: "Unexpected runner response" };
    }
    return { cases: json.cases };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Network error" };
  }
}
