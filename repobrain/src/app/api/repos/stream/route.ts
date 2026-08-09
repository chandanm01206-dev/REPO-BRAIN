import { NextResponse } from "next/server";
import { analyzeGithubRepoStream } from "@/lib/server-repo";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { githubUrl, branch } = body;
    if (!githubUrl) {
      return NextResponse.json({ error: "githubUrl is required" }, { status: 400 });
    }

    // Create a readable stream for SSE
    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();

        const sendEvent = (data: unknown) => {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
        };

        sendEvent({ type: "start", message: "Starting repository analysis..." });

        try {
          const repo = await analyzeGithubRepoStream(githubUrl, branch || "main", (stageKey, status, duration) => {
            sendEvent({
              type: "stage_update",
              stage: stageKey,
              status,
              duration_seconds: duration,
            });
          });

          sendEvent({
            type: "complete",
            repo,
          });
        } catch (err) {
          const message = err instanceof Error ? err.message : "Unknown error";
          sendEvent({
            type: "error",
            error: message,
          });
        } finally {
          controller.close();
        }
      },
    });

    return new NextResponse(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}