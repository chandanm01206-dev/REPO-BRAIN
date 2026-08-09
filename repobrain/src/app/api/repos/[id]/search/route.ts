import { NextResponse } from "next/server";
import { getRepoData } from "@/lib/server-repo";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const query = (body.query || "").toLowerCase();
  const data = getRepoData(id);

  if (!data || !query) {
    return NextResponse.json([]);
  }

  const results = data.files
    .filter((f) => f.path.toLowerCase().includes(query))
    .slice(0, 10)
    .map((f, i) => ({
      id: `sr_${i + 1}`,
      type: "file",
      title: f.name,
      path: f.path,
      snippet: `Found search match for '${query}' in ${f.path}`,
      score: 0.92,
      line_start: 1,
      line_end: 10,
    }));

  return NextResponse.json(results);
}
