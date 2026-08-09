import { NextResponse } from "next/server";
import { getRepoData } from "@/lib/server-repo";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const changed_files = body.changedFiles || ["src/index.ts"];
  const data = getRepoData(id);

  const blast_radius = changed_files.map((file_path: string) => ({
    file_path,
    impact_score: 0.88,
    reason: `File modified in repository ${data?.repo.name || ""}`,
    dependents: (data?.files || []).slice(0, 3).map((f) => f.path),
    services_touched: [data?.repo.framework || "Core Module"],
    api_boundaries: [`Module ${file_path}`],
    tests_affected: [`tests/${file_path.split("/").pop()}.test.ts`],
  }));

  return NextResponse.json({
    changed_files,
    blast_radius,
    total_score: 1.8,
    risk_level: "medium",
  });
}
