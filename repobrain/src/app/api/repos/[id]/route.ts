import { NextResponse } from "next/server";
import { getRepoById, deleteRepoById } from "@/lib/server-repo";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const repo = getRepoById(id);
  if (!repo) {
    return NextResponse.json({ error: "Repository not found" }, { status: 404 });
  }
  return NextResponse.json(repo);
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  deleteRepoById(id);
  return NextResponse.json({ status: "success" });
}
