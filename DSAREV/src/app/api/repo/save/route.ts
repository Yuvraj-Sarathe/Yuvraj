import { NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";

/**
 * Writes one file back into the tracked repo (the editor's "Save to file").
 * Guarded: relative paths only, `.java` only, and the resolved target must
 * stay inside the repo root.
 */
export async function POST(request: Request) {
  let body: { path?: string; relPath?: string; content?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const root = body.path?.trim();
  const relPath = body.relPath?.trim();
  const content = body.content ?? "";

  if (!root) {
    return NextResponse.json({ error: "path is required" }, { status: 400 });
  }
  if (!relPath) {
    return NextResponse.json({ error: "relPath is required" }, { status: 400 });
  }

  const norm = relPath.replace(/\\/g, "/").replace(/^\/+/, "");
  const segments = norm.split("/");
  if (
    !norm ||
    !/\.java$/i.test(norm) ||
    segments.some((s) => !s || s === "." || s === ".." || s.includes(":") || /[*?"<>|]/.test(s))
  ) {
    return NextResponse.json(
      { error: "relPath must be a relative .java path inside the repo" },
      { status: 400 }
    );
  }

  const rootAbs = path.resolve(root);
  const target = path.resolve(rootAbs, norm);
  if (!target.startsWith(rootAbs + path.sep)) {
    return NextResponse.json({ error: "Path escapes the repo root" }, { status: 403 });
  }

  try {
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, content, "utf8");
    return NextResponse.json({ ok: true, bytes: Buffer.byteLength(content, "utf8") });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? `Could not write file: ${err.message}` : "Could not write file",
      },
      { status: 500 }
    );
  }
}
