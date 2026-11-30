import { NextResponse } from "next/server";
import { RepoScanError, scanRepo } from "@/lib/repo/scan";

/** Scans the tracked Java repo and returns every .java file with parsed metadata. */
export async function POST(request: Request) {
  let body: { path?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const repoPath = body.path?.trim();
  if (!repoPath) {
    return NextResponse.json({ error: "path is required" }, { status: 400 });
  }
  try {
    const result = await scanRepo(repoPath);
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof RepoScanError) {
      const status = err.code === "ENOENT" ? 404 : 400;
      return NextResponse.json({ error: err.message }, { status });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Scan failed" },
      { status: 500 }
    );
  }
}
