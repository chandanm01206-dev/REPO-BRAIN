import { NextResponse } from "next/server";
import { getRepoData } from "@/lib/server-repo";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string; fileId: string }> }
) {
  const { id, fileId } = await params;
  const data = getRepoData(id);
  if (!data || !data.fileDetails[fileId]) {
    // Return fallback detail for path matching
    const detail = Object.values(data?.fileDetails || {})[0] || {
      id: fileId,
      path: `src/${fileId}.ts`,
      content: `// Source code file ${fileId}`,
      language: "typescript",
      symbols: [],
    };
    return NextResponse.json(detail);
  }
  return NextResponse.json(data.fileDetails[fileId]);
}
