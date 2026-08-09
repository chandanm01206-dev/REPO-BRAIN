import { NextResponse } from "next/server";
import { getRepoData } from "@/lib/server-repo";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const data = getRepoData(id);
  if (!data) {
    return NextResponse.json({ nodes: [], edges: [] });
  }
  return NextResponse.json(data.graph);
}
