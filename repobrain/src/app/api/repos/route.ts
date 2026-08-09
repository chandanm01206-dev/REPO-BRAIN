import { NextResponse } from "next/server";
import { getAllRepos, analyzeGithubRepo, analyzeGithubRepoStream } from "@/lib/server-repo";

export async function GET() {
  return NextResponse.json(getAllRepos());
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { githubUrl, branch } = body;
    if (!githubUrl) {
      return NextResponse.json({ error: "githubUrl is required" }, { status: 400 });
    }
    const repo = await analyzeGithubRepo(githubUrl, branch || "main");
    return NextResponse.json(repo);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// Streaming endpoint for real-time pipeline updates
export async function OPTIONS() {
  return new NextResponse(null, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
