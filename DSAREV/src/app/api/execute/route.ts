import { NextResponse } from "next/server";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

/**
 * Code execution endpoint — Java-only.
 *
 * Two modes:
 *  1. Plain run: `{lang, code, stdin}` — runs the file's own main() locally
 *     through the installed JDK, falling back to the public Piston sandbox.
 *  2. Solve run: `{lang, code, solve:{method, isStatic, params, ret, cases}}` —
 *     generates a reflective harness (a temporary main() that builds typed
 *     arguments from `// TEST:` literals, invokes the solution method and
 *     serialises the result), compiles it together with the user's code and
 *     runs every case in a single JVM. This is what makes LeetCode-style
 *     attempts work without the user writing a main() each time.
 */

const PISTON = "https://emkc.org/api/v2/piston";

const LANG_MAP: Record<string, string> = {
  java: "java",
};

type RunStatus = "ok" | "runtime-error" | "compile-error" | "network-error";

interface RunResponse {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  compileOutput: string;
  status: RunStatus;
  engine: "local" | "piston";
  error?: string;
  signal?: string | null;
}

interface SolveCaseIn {
  args: string[];
  expected?: string;
}

interface SolveReq {
  method: string;
  isStatic: boolean;
  params: string[];
  ret: string;
  cases: SolveCaseIn[];
}

/* ------------------------------ toolchain probe ----------------------------- */

let javaCache: { java?: string; javac?: string } | undefined;

/** Probe a command cheaply; non-zero exit (e.g. Windows Store stub) = absent. */
function have(cmd: string, args: string[]): boolean {
  try {
    const r = spawnSync(cmd, args, {
      encoding: "utf8",
      timeout: 10_000,
      windowsHide: true,
    });
    return r.status === 0 && `${r.stdout}${r.stderr}`.length > 0;
  } catch {
    return false;
  }
}

function detectJava(): { java?: string; javac?: string } {
  if (javaCache) return javaCache;
  const t: { java?: string; javac?: string } = {};
  if (have("java", ["--version"])) t.java = "java";
  if (have("javac", ["-version"])) t.javac = "javac";
  javaCache = t;
  return t;
}

/* ------------------------------ local execution ----------------------------- */

interface Proc {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  timedOut: boolean;
}

function run(
  cmd: string,
  args: string[],
  opts: { cwd: string; input?: string; timeoutMs: number }
): Proc {
  const r = spawnSync(cmd, args, {
    cwd: opts.cwd,
    input: opts.input ?? "",
    encoding: "utf8",
    timeout: opts.timeoutMs,
    maxBuffer: 16 * 1024 * 1024,
    windowsHide: true,
  });
  const timedOut = (r.error as (Error & { code?: string }) | undefined)?.code === "ETIMEDOUT";
  return {
    stdout: r.stdout ?? "",
    stderr: r.stderr ?? "",
    exitCode: timedOut ? null : r.status,
    timedOut,
  };
}

function withTempDir<T>(fn: (dir: string) => T): T {
  const dir = mkdtempSync(path.join(tmpdir(), "dsa-run-"));
  try {
    return fn(dir);
  } finally {
    try {
      rmSync(dir, { recursive: true, force: true });
    } catch {
      /* best-effort cleanup */
    }
  }
}

function finish(p: Proc, timeoutSecs: number): RunResponse {
  if (p.timedOut) {
    return {
      stdout: p.stdout,
      stderr: `${p.stderr ? p.stderr + "\n" : ""}Timed out after ${timeoutSecs}s`,
      exitCode: null,
      compileOutput: "",
      status: "runtime-error",
      engine: "local",
    };
  }
  return {
    stdout: p.stdout,
    stderr: p.stderr,
    exitCode: p.exitCode,
    compileOutput: "",
    status: p.exitCode === 0 ? "ok" : "runtime-error",
    engine: "local",
  };
}

function compileError(output: string): RunResponse {
  return {
    stdout: "",
    stderr: "",
    exitCode: null,
    compileOutput: output,
    status: "compile-error",
    engine: "local",
  };
}

/** First class declared in the code (public classes take priority). */
function mainClass(code: string): string {
  const m =
    code.match(/public\s+(?:final\s+)?class\s+([A-Za-z_]\w*)/) ??
    code.match(/\bclass\s+([A-Za-z_]\w*)/);
  return m?.[1] ?? "Main";
}

function runLocalJava(t: { java?: string; javac?: string }, code: string, stdin: string): RunResponse {
  const cls = mainClass(code);
  return withTempDir((dir) => {
    writeFileSync(path.join(dir, `${cls}.java`), code, "utf8");
    if (t.javac) {
      // classic two-step: compile to classes, then run on the JVM
      const comp = run(t.javac, [`${cls}.java`], { cwd: dir, timeoutMs: 30_000 });
      if (comp.exitCode !== 0) {
        return compileError(comp.stderr || comp.stdout);
      }
      const p = run("java", ["-cp", dir, cls], {
        cwd: dir,
        input: stdin,
        timeoutMs: 10_000,
      });
      return finish(p, 10);
    }
    // JDK 11+ source-file launcher: compiles and runs in one step
    const p = run("java", [`${cls}.java`], {
      cwd: dir,
      input: stdin,
      timeoutMs: 20_000,
    });
    const looksLikeCompileError =
      !p.timedOut &&
      (p.stderr.includes("error:") || /^\S+\.java:\d+:/m.test(p.stderr)) &&
      !/Exception in thread/.test(p.stderr);
    if (p.exitCode !== 0 && looksLikeCompileError) {
      return compileError(p.stderr);
    }
    return finish(p, 20);
  });
}

/* --------------------------- remote sandbox fallback ------------------------- */

let runtimesCache: { language: string; version: string; aliases?: string[] }[] | null = null;

async function resolveVersion(language: string): Promise<string> {
  if (!runtimesCache) {
    const res = await fetch(`${PISTON}/runtimes`, { next: { revalidate: 86400 } });
    if (!res.ok) throw new Error(`Piston runtimes failed: ${res.status}`);
    runtimesCache = await res.json();
  }
  const rt = runtimesCache!.find(
    (r) => r.language === language || r.aliases?.includes(language)
  );
  if (!rt) throw new Error(`No runtime for ${language}`);
  return rt.version;
}

interface PistonRun {
  stdout: string;
  stderr: string;
  output: string;
  code: number;
  signal?: string | null;
}

/** Returns either a mapped result or an `error` describing why the sandbox failed. */
async function runRemote(
  lang: string,
  code: string,
  stdin: string,
  filename: string
): Promise<RunResponse | { error: string }> {
  const payload = {
    language: LANG_MAP[lang],
    version: "*",
    files: [{ name: filename || "Main.java", content: code }],
    stdin,
    compile_timeout: 10,
    run_timeout: 6,
  };

  async function call(version: string) {
    return fetch(`${PISTON}/execute`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, version }),
      // executions must never be cached
      cache: "no-store",
    });
  }

  let res = await call("*");
  // some Piston builds reject "*" — resolve a concrete version and retry
  if (!res.ok && (res.status === 400 || res.status === 422)) {
    const version = await resolveVersion(payload.language);
    res = await call(version);
  }
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    return { error: `sandbox responded ${res.status}: ${text.slice(0, 160)}` };
  }
  const json = await res.json();
  const runOut = json.run as PistonRun | undefined;
  const compile = json.compile as PistonRun | undefined;
  return {
    stdout: runOut?.stdout ?? "",
    stderr: runOut?.stderr ?? "",
    exitCode: runOut?.code ?? null,
    signal: runOut?.signal ?? null,
    compileOutput: compile?.stdout ? compile.stdout : compile?.stderr ?? "",
    status: compile && compile.code !== 0 ? "compile-error" : runOut?.code === 0 ? "ok" : "runtime-error",
    engine: "piston",
  };
}

/* ------------------------------ solve harness -------------------------------- */

/**
 * The class that declares `method` (brace-matched). Preference: a class named
 * `Solution`, then a public class, then the first match.
 */
function findClassWithMethod(code: string, method: string): string | null {
  const re = /\bclass\s+([A-Za-z_]\w*)/g;
  const candidates: { name: string; isPublic: boolean }[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(code))) {
    const name = m[1];
    const braceStart = code.indexOf("{", m.index);
    if (braceStart === -1) continue;
    let depth = 0;
    let end = -1;
    for (let i = braceStart; i < code.length && i < braceStart + 100_000; i++) {
      if (code[i] === "{") depth++;
      else if (code[i] === "}") {
        depth--;
        if (depth === 0) {
          end = i;
          break;
        }
      }
    }
    const body = code.slice(braceStart, end === -1 ? braceStart + 8000 : end);
    if (!new RegExp(`\\b${method}\\s*\\(`).test(body)) continue;
    const before = code.slice(Math.max(0, m.index - 24), m.index);
    const isPublic = /(^|\s)public\s+(final\s+|abstract\s+)*$/.test(before);
    candidates.push({ name, isPublic });
  }
  if (!candidates.length) return null;
  return (
    candidates.find((c) => c.name === "Solution")?.name ??
    candidates.find((c) => c.isPublic)?.name ??
    candidates[0].name
  );
}

/** Top-level ListNode/TreeNode stubs written next to the user's code when it
 *  references them without defining them (LeetCode-style signatures). They must
 *  be separate files: user code cannot see classes nested inside the harness. */
const LIST_NODE_SRC =
  "public class ListNode {\n    int val; ListNode next;\n    ListNode() {}\n    ListNode(int v) { val = v; }\n    ListNode(int v, ListNode n) { val = v; next = n; }\n}\n";

const TREE_NODE_SRC =
  "public class TreeNode {\n    int val; TreeNode left, right;\n    TreeNode() {}\n    TreeNode(int v) { val = v; }\n    TreeNode(int v, TreeNode l, TreeNode r) { val = v; left = l; right = r; }\n}\n";

/** Strips // and block comments (preserving newlines) so mentions inside
 *  javadoc — e.g. "* public class ListNode {" — don't count as definitions. */
function maskCodeComments(src: string): string {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "))
    .replace(/\/\/[^\n]*/g, (m) => m.replace(/[^\n]/g, " "));
}

/** The reflective harness the server compiles alongside the user's code. */
function harnessSource(): string {
  return `import java.util.*;
import java.io.*;
import java.lang.reflect.*;

public class __DsaRevHarness {
    static String cfgCls = "", cfgMethod = "", cfgRet = "";
    static boolean cfgStatic;
    static String[] cfgTypes = new String[0];

    public static void main(String[] args) throws Exception {
        String text = new String(System.in.readAllBytes(), java.nio.charset.StandardCharsets.UTF_8).replace("\\r\\n", "\\n");
        String[] parts = text.split("\\n__CASE__\\n");
        for (String line : parts[0].split("\\n")) {
            if (line.startsWith("C ")) cfgCls = line.substring(2).trim();
            else if (line.startsWith("M ")) {
                String[] t = line.substring(2).trim().split(" ", 2);
                cfgStatic = t[0].equals("1");
                cfgMethod = t.length > 1 ? t[1].trim() : "";
            }
            else if (line.startsWith("R ")) cfgRet = line.substring(2).trim();
            else if (line.startsWith("P ")) {
                String ts = line.substring(2).trim();
                cfgTypes = ts.isEmpty() ? new String[0] : ts.split("\\t");
            }
        }
        Class<?> target;
        try { target = Class.forName(cfgCls); }
        catch (Throwable t) { System.out.println("__FATAL__ class not found: " + cfgCls); return; }
        Method m = null;
        for (Method mm : target.getDeclaredMethods()) {
            if (mm.getName().equals(cfgMethod) && mm.getParameterCount() == cfgTypes.length) { m = mm; break; }
        }
        if (m == null) {
            System.out.println("__FATAL__ method " + cfgMethod + " with " + cfgTypes.length + " parameter(s) not found in " + cfgCls);
            return;
        }
        m.setAccessible(true);
        boolean isVoid = m.getReturnType() == void.class;

        for (int i = 1; i < parts.length; i++) {
            Object[] argv = new Object[cfgTypes.length];
            boolean bad = false;
            String badMsg = "";
            int argi = 0;
            for (String line : parts[i].split("\\n")) {
                if (line.isEmpty()) continue;
                int tab = line.indexOf('\\t');
                if (tab == -1) { bad = true; badMsg = "malformed argument line"; break; }
                String type = line.substring(0, tab);
                String lit = line.substring(tab + 1);
                try { argv[argi++] = build(type, lit); }
                catch (Throwable t) { bad = true; badMsg = "bad argument #" + (argi + 1) + " (" + type + " = " + lit + "): " + t; break; }
            }
            if (bad) { System.out.println("__E__ " + badMsg); continue; }

            java.io.ByteArrayOutputStream buf = new java.io.ByteArrayOutputStream();
            PrintStream prev = System.out;
            Object result = null;
            Throwable err = null;
            try {
                System.setOut(new PrintStream(buf, true, "UTF-8"));
                Object inst = (cfgStatic || Modifier.isStatic(m.getModifiers())) ? null : target.getDeclaredConstructor().newInstance();
                result = m.invoke(inst, argv);
            } catch (InvocationTargetException ite) {
                err = ite.getCause() != null ? ite.getCause() : ite;
            } catch (Throwable t) {
                err = t;
            } finally {
                System.setOut(prev);
            }
            if (err != null) {
                System.out.println("__E__ " + String.valueOf(err).replace("\\n", " | "));
            } else {
                String value;
                if (isVoid) value = buf.toString("UTF-8").trim();
                else if (result == null && (cfgRet.equals("ListNode") || cfgRet.equals("TreeNode")))
                    // null list/tree == empty list (matches the [] arg convention)
                    value = "[]";
                else value = ser(result);
                if (isVoid && value.isEmpty()) {
                    // void mutator that printed nothing: report the (possibly
                    // mutated) arguments instead, joined with ", "
                    StringBuilder ab = new StringBuilder();
                    for (int k = 0; k < argv.length; k++) {
                        if (k > 0) ab.append(", ");
                        serInto(argv[k], ab, 0);
                    }
                    value = ab.toString();
                }
                System.out.println("__R__");
                if (!value.isEmpty()) System.out.println(value);
                System.out.println("__EOR__");
            }
        }
        System.out.println("__DONE__");
    }

    static Object build(String type, String lit) throws Exception {
        type = normalize(type.trim());
        lit = lit.trim();
        if (lit.equals("null")) return null;
        if (type.equals("int")) return Integer.valueOf(Integer.parseInt(lit));
        if (type.equals("long")) return Long.valueOf(Long.parseLong(lit));
        if (type.equals("double")) return Double.valueOf(lit);
        if (type.equals("float")) return Float.valueOf(lit);
        if (type.equals("boolean")) return Boolean.valueOf(lit);
        if (type.equals("String")) return unquote(lit);
        if (type.equals("char")) return Character.valueOf(unquote(lit).charAt(0));
        if (type.equals("ListNode")) return buildListNodes(lit);
        if (type.equals("TreeNode")) return buildTree(lit);
        if (type.endsWith("[]")) return buildArray(type.substring(0, type.length() - 2), lit);
        if (type.startsWith("List<")) {
            String el = type.substring(5, type.length() - 1).trim();
            List<Object> out = new ArrayList<>();
            for (String part : innerElements(lit)) out.add(build(el, part));
            return out;
        }
        if (type.startsWith("Set<")) {
            String el = type.substring(4, type.length() - 1).trim();
            Set<Object> out = new LinkedHashSet<>();
            for (String part : innerElements(lit)) out.add(build(el, part));
            return out;
        }
        throw new IllegalArgumentException("unsupported type " + type);
    }

    static String normalize(String t) {
        switch (t) {
            case "Integer": return "int";
            case "Long": return "long";
            case "Double": return "double";
            case "Float": return "float";
            case "Boolean": return "boolean";
            case "Character": return "char";
            default: return t;
        }
    }

    static Object buildArray(String base, String lit) throws Exception {
        List<String> elems = innerElements(lit);
        base = normalize(base.trim());
        if (base.equals("int")) { int[] a = new int[elems.size()]; for (int i=0;i<elems.size();i++) a[i] = Integer.parseInt(elems.get(i).trim()); return a; }
        if (base.equals("long")) { long[] a = new long[elems.size()]; for (int i=0;i<elems.size();i++) a[i] = Long.parseLong(elems.get(i).trim()); return a; }
        if (base.equals("double")) { double[] a = new double[elems.size()]; for (int i=0;i<elems.size();i++) a[i] = Double.parseDouble(elems.get(i).trim()); return a; }
        if (base.equals("float")) { float[] a = new float[elems.size()]; for (int i=0;i<elems.size();i++) a[i] = Float.parseFloat(elems.get(i).trim()); return a; }
        if (base.equals("boolean")) { boolean[] a = new boolean[elems.size()]; for (int i=0;i<elems.size();i++) a[i] = Boolean.parseBoolean(elems.get(i).trim()); return a; }
        if (base.equals("char")) { char[] a = new char[elems.size()]; for (int i=0;i<elems.size();i++) a[i] = unquote(elems.get(i)).charAt(0); return a; }
        if (base.equals("String")) { String[] a = new String[elems.size()]; for (int i=0;i<elems.size();i++) a[i] = elems.get(i).trim().equals("null") ? null : unquote(elems.get(i)); return a; }
        if (base.equals("int[]")) { List<String> rows = innerElements(lit); int[][] a = new int[rows.size()][]; for (int i=0;i<rows.size();i++) a[i] = (int[]) buildArray("int", rows.get(i)); return a; }
        if (base.equals("long[]")) { List<String> rows = innerElements(lit); long[][] a = new long[rows.size()][]; for (int i=0;i<rows.size();i++) a[i] = (long[]) buildArray("long", rows.get(i)); return a; }
        if (base.equals("double[]")) { List<String> rows = innerElements(lit); double[][] a = new double[rows.size()][]; for (int i=0;i<rows.size();i++) a[i] = (double[]) buildArray("double", rows.get(i)); return a; }
        if (base.equals("char[]")) { List<String> rows = innerElements(lit); char[][] a = new char[rows.size()][]; for (int i=0;i<rows.size();i++) a[i] = (char[]) buildArray("char", rows.get(i)); return a; }
        if (base.equals("boolean[]")) { List<String> rows = innerElements(lit); boolean[][] a = new boolean[rows.size()][]; for (int i=0;i<rows.size();i++) a[i] = (boolean[]) buildArray("boolean", rows.get(i)); return a; }
        if (base.equals("String[]")) { List<String> rows = innerElements(lit); String[][] a = new String[rows.size()][]; for (int i=0;i<rows.size();i++) a[i] = (String[]) buildArray("String", rows.get(i)); return a; }
        throw new IllegalArgumentException("unsupported array type " + base + "[]");
    }

    /** Splits the inside of a [...] literal on top-level commas. */
    static List<String> innerElements(String lit) {
        String s = lit.trim();
        if (s.startsWith("[")) s = s.substring(1, s.endsWith("]") ? s.length() - 1 : s.length());
        List<String> out = new ArrayList<>();
        int depth = 0;
        char quote = 0;
        StringBuilder cur = new StringBuilder();
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (quote != 0) {
                cur.append(c);
                if (c == '\\\\' && i + 1 < s.length()) { cur.append(s.charAt(++i)); continue; }
                if (c == quote) quote = 0;
                continue;
            }
            if (c == '"' || c == '\\'') { quote = c; cur.append(c); continue; }
            if (c == '[') depth++;
            else if (c == ']') depth--;
            if (c == ',' && depth == 0) { out.add(cur.toString().trim()); cur.setLength(0); continue; }
            cur.append(c);
        }
        String last = cur.toString().trim();
        if (!last.isEmpty() || !out.isEmpty()) out.add(last);
        if (out.size() == 1 && out.get(0).isEmpty()) out.clear();
        return out;
    }

    static String unquote(String s) {
        s = s.trim();
        if (s.length() >= 2 && (s.charAt(0) == '"' || s.charAt(0) == '\\'') && s.charAt(s.length() - 1) == s.charAt(0)) {
            StringBuilder b = new StringBuilder();
            for (int i = 1; i < s.length() - 1; i++) {
                char c = s.charAt(i);
                if (c == '\\\\' && i + 1 < s.length() - 1) {
                    i++;
                    char n = s.charAt(i);
                    b.append(n == 'n' ? '\\n' : n == 't' ? '\\t' : n);
                } else b.append(c);
            }
            return b.toString();
        }
        return s;
    }

    static ListNode buildListNodes(String lit) {
        List<String> toks = innerElements(lit);
        ListNode head = null, tail = null;
        for (String t : toks) {
            ListNode n = new ListNode(Integer.parseInt(t.trim()));
            if (head == null) { head = n; tail = n; } else { tail.next = n; tail = n; }
        }
        return head;
    }

    static TreeNode buildTree(String lit) {
        List<String> toks = innerElements(lit);
        if (toks.isEmpty() || toks.get(0).equals("null")) return null;
        TreeNode root = new TreeNode(Integer.parseInt(toks.get(0).trim()));
        Queue<TreeNode> q = new ArrayDeque<>();
        q.add(root);
        int i = 1;
        while (!q.isEmpty() && i < toks.size()) {
            TreeNode n = q.poll();
            if (i < toks.size()) { String l = toks.get(i++).trim(); if (!l.equals("null")) { n.left = new TreeNode(Integer.parseInt(l)); q.add(n.left); } }
            if (i < toks.size()) { String r = toks.get(i++).trim(); if (!r.equals("null")) { n.right = new TreeNode(Integer.parseInt(r)); q.add(n.right); } }
        }
        return root;
    }

    static String ser(Object o) {
        StringBuilder b = new StringBuilder();
        serInto(o, b, 0);
        return b.toString();
    }

    static void serInto(Object o, StringBuilder b, int depth) {
        if (o == null) { b.append("null"); return; }
        if (depth > 16) { b.append("..."); return; }
        if (o instanceof Integer || o instanceof Long || o instanceof Boolean || o instanceof Short || o instanceof Byte) { b.append(o); return; }
        if (o instanceof Double) {
            double d = (Double) o;
            if (!Double.isInfinite(d) && !Double.isNaN(d) && d == Math.rint(d) && Math.abs(d) < 1e15) b.append((long) d);
            else b.append(d);
            return;
        }
        if (o instanceof Float) {
            double d = (Float) o;
            if (!Double.isInfinite(d) && !Double.isNaN(d) && d == Math.rint(d) && Math.abs(d) < 1e15) b.append((long) d);
            else b.append(d);
            return;
        }
        if (o instanceof Character || o instanceof String) { b.append(o); return; }
        if (o instanceof int[]) { int[] a = (int[]) o; b.append('['); for (int i=0;i<a.length;i++){ if(i>0)b.append(','); b.append(a[i]); } b.append(']'); return; }
        if (o instanceof long[]) { long[] a = (long[]) o; b.append('['); for (int i=0;i<a.length;i++){ if(i>0)b.append(','); b.append(a[i]); } b.append(']'); return; }
        if (o instanceof double[]) { double[] a = (double[]) o; b.append('['); for (int i=0;i<a.length;i++){ if(i>0)b.append(','); serInto(a[i], b, depth+1); } b.append(']'); return; }
        if (o instanceof float[]) { float[] a = (float[]) o; b.append('['); for (int i=0;i<a.length;i++){ if(i>0)b.append(','); serInto(a[i], b, depth+1); } b.append(']'); return; }
        if (o instanceof boolean[]) { boolean[] a = (boolean[]) o; b.append('['); for (int i=0;i<a.length;i++){ if(i>0)b.append(','); b.append(a[i]); } b.append(']'); return; }
        if (o instanceof char[]) { b.append((char[]) o); return; }
        if (o instanceof String[]) { String[] a = (String[]) o; b.append('['); for (int i=0;i<a.length;i++){ if(i>0)b.append(','); if(a[i]==null) b.append("null"); else b.append(a[i]); } b.append(']'); return; }
        if (o instanceof Object[]) { Object[] a = (Object[]) o; b.append('['); for (int i=0;i<a.length;i++){ if(i>0)b.append(','); serInto(a[i], b, depth+1); } b.append(']'); return; }
        if (o instanceof ListNode) {
            b.append('[');
            ListNode n = (ListNode) o;
            int guard = 0;
            while (n != null && guard++ < 100000) { if (guard > 1) b.append(','); b.append(n.val); n = n.next; }
            b.append(']');
            return;
        }
        if (o instanceof TreeNode) {
            List<String> out = new ArrayList<>();
            Queue<TreeNode> q = new LinkedList<>();
            q.add((TreeNode) o);
            while (!q.isEmpty()) {
                TreeNode t = q.poll();
                if (t == null) { out.add("null"); continue; }
                out.add(String.valueOf(t.val));
                q.add(t.left); q.add(t.right);
            }
            while (!out.isEmpty() && out.get(out.size() - 1).equals("null")) out.remove(out.size() - 1);
            b.append(out.toString().replace(" ", ""));
            return;
        }
        if (o instanceof Collection) {
            b.append('[');
            boolean first = true;
            for (Object e : (Collection<?>) o) { if (!first) b.append(','); serInto(e, b, depth + 1); first = false; }
            b.append(']');
            return;
        }
        b.append(o);
    }
}`;
}

/** Parses the harness stdout marker stream into one result per case. */
function parseHarnessOutput(output: string, caseCount: number): RunResponse[] {
  const text = output.replace(/\r\n/g, "\n");
  const results: RunResponse[] = [];
  let cur: { stdout: string } | null = null;
  let fatal = "";

  for (const line of text.split("\n")) {
    if (line.startsWith("__FATAL__")) {
      fatal = line.slice("__FATAL__".length).trim();
      break;
    }
    if (line === "__R__") {
      cur = { stdout: "" };
      results.push({
        stdout: "",
        stderr: "",
        exitCode: 0,
        compileOutput: "",
        status: "ok",
        engine: "local",
      });
      continue;
    }
    if (line === "__EOR__") {
      cur = null;
      continue;
    }
    if (line.startsWith("__E__ ")) {
      results.push({
        stdout: "",
        stderr: line.slice("__E__ ".length),
        exitCode: 1,
        compileOutput: "",
        status: "runtime-error",
        engine: "local",
      });
      cur = null;
      continue;
    }
    if (line === "__DONE__") break;
    if (cur && results.length) {
      const r = results[results.length - 1];
      r.stdout = r.stdout ? `${r.stdout}\n${line}` : line;
    }
  }

  if (fatal) {
    return [
      {
        stdout: "",
        stderr: fatal,
        exitCode: 1,
        compileOutput: "",
        status: "runtime-error",
        engine: "local",
      },
    ];
  }
  while (results.length < caseCount) {
    results.push({
      stdout: "",
      stderr: "harness ended before all cases ran",
      exitCode: 1,
      compileOutput: "",
      status: "runtime-error",
      engine: "local",
    });
  }
  return results.slice(0, caseCount);
}

type SolveOutcome =
  | { cases: RunResponse[] }
  | { compile: RunResponse }
  | { error: string };

function runSolveLocal(
  t: { javac?: string; java?: string },
  code: string,
  solve: SolveReq
): SolveOutcome {
  const masked = maskCodeComments(code);
  // Class detection runs on comment-masked source so javadoc mentions — e.g.
  // "* public class ListNode {" — don't create phantom candidates or filenames.
  const cls = findClassWithMethod(masked, solve.method);
  if (!cls) {
    return {
      error: `No class in the editor declares the method "${solve.method}". Check the // SOLVE: signature.`,
    };
  }
  // Inject top-level ListNode/TreeNode stubs only when the code doesn't define
  // the class itself — detection runs on comment-masked source so javadoc
  // mentions (e.g. "* public class ListNode {") don't suppress the stub.
  const definesListNode = /\bclass\s+ListNode\b/.test(masked);
  const definesTreeNode = /\bclass\s+TreeNode\b/.test(masked);

  return withTempDir((dir) => {
    const publicCls = masked.match(/public\s+(?:final\s+|abstract\s+)*class\s+([A-Za-z_]\w*)/);
    const userFile = path.join(dir, `${publicCls ? publicCls[1] : "User"}.java`);
    // Stubs first: a user file that defines the class itself must win.
    if (!definesListNode) writeFileSync(path.join(dir, "ListNode.java"), LIST_NODE_SRC, "utf8");
    if (!definesTreeNode) writeFileSync(path.join(dir, "TreeNode.java"), TREE_NODE_SRC, "utf8");
    writeFileSync(userFile, code, "utf8");
    writeFileSync(path.join(dir, "__DsaRevHarness.java"), harnessSource(), "utf8");

    const comp = run(
      t.javac!,
      ["-encoding", "UTF-8", "-sourcepath", ".", "__DsaRevHarness.java", path.basename(userFile)],
      {
        cwd: dir,
        timeoutMs: 30_000,
      }
    );
    if (comp.exitCode !== 0) {
      return { compile: compileError(comp.stderr || comp.stdout) };
    }

    const cfg = [
      `C ${cls}`,
      `M ${solve.isStatic ? 1 : 0} ${solve.method}`,
      `R ${solve.ret}`,
      `P ${solve.params.join("\t")}`,
      ...solve.cases.map((c) =>
        `__CASE__\n${c.args.map((a, i) => `${solve.params[i] ?? "?"}\t${a}`).join("\n")}`
      ),
    ].join("\n");

    const p = run("java", ["-cp", dir, "__DsaRevHarness"], {
      cwd: dir,
      input: cfg,
      timeoutMs: 25_000,
    });
    if (p.timedOut) {
      return {
        error: "Timed out after 25s — likely an infinite loop in the solution.",
      };
    }
    if (p.exitCode !== 0 && !p.stdout.includes("__R__")) {
      return { compile: compileError(p.stderr || `harness exited ${p.exitCode}`) };
    }
    return { cases: parseHarnessOutput(p.stdout, solve.cases.length) };
  });
}

function errorRun(message: string): RunResponse {
  return {
    stdout: "",
    stderr: message,
    exitCode: null,
    compileOutput: "",
    status: "runtime-error",
    engine: "local",
  };
}

/* --------------------------------- handler ---------------------------------- */

export async function POST(request: Request) {
  let body: {
    lang?: string;
    code?: string;
    stdin?: string;
    filename?: string;
    solve?: SolveReq;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const lang = body.lang ?? "";
  const code = body.code ?? "";
  const stdin = body.stdin ?? "";
  if (!LANG_MAP[lang]) {
    return NextResponse.json(
      { error: `Unsupported language: ${lang}` },
      { status: 400 }
    );
  }
  if (!code.trim()) {
    return NextResponse.json({ error: "Empty code" }, { status: 400 });
  }

  const t = detectJava();

  // LeetCode-style solve mode: compile the reflective harness with the code
  if (body.solve) {
    const solve = body.solve;
    if (
      !solve.method ||
      !Array.isArray(solve.params) ||
      !Array.isArray(solve.cases) ||
      solve.cases.length === 0 ||
      solve.cases.length > 300 ||
      solve.cases.some((c) => !Array.isArray(c.args) || c.args.length !== solve.params.length)
    ) {
      return NextResponse.json(
        { error: "Invalid solve payload — cases must match the parameter list" },
        { status: 400 }
      );
    }
    if (!t.javac) {
      return NextResponse.json(
        {
          error:
            "javac isn't available on this machine — LeetCode-style runs need the JDK. Install it and restart the app.",
        },
        { status: 502 }
      );
    }
    try {
      const out = runSolveLocal(t, code, solve);
      if ("error" in out) {
        return NextResponse.json({ mode: "solve", cases: [errorRun(out.error)] });
      }
      if ("compile" in out) {
        return NextResponse.json({ mode: "solve", cases: [out.compile] });
      }
      return NextResponse.json({ mode: "solve", cases: out.cases });
    } catch (err) {
      console.error("solve execution failed:", err);
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Solve run failed" },
        { status: 500 }
      );
    }
  }

  // 1) local execution — fast, offline, no rate limits
  try {
    if (t.java || t.javac) {
      return NextResponse.json(runLocalJava(t, code, stdin));
    }
  } catch (err) {
    // local blew up unexpectedly — fall through and try the sandbox
    console.error("local execution failed:", err);
  }

  // 2) public sandbox (whitelist-only since Feb 2026 — may 401)
  let remoteError = "";
  try {
    const remote = await runRemote(lang, code, stdin, body.filename ?? "");
    if (!("stdout" in remote)) remoteError = remote.error;
    else return NextResponse.json(remote);
  } catch (err) {
    remoteError = err instanceof Error ? err.message : "sandbox unreachable";
  }

  // 3) nothing worked — give the user something actionable
  return NextResponse.json(
    {
      error:
        `A JDK isn't available on this machine and the public sandbox is unavailable (${remoteError}). ` +
        "Install a JDK (java + javac) to run code locally, then restart the app.",
    },
    { status: 502 }
  );
}
