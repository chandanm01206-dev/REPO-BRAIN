"use client";

import React from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Bot, CheckCircle2, Loader2, Play } from "lucide-react";
import { getAgentRuns } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function AgentsPage() {
  const params = useParams<{ id: string }>();
  const repoId = params.id;

  const { data: runs = [], isLoading } = useQuery({
    queryKey: ["agentRuns", repoId],
    queryFn: () => getAgentRuns(repoId),
  });

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      <div>
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-accent" />
          <h1 className="text-sm font-semibold text-zinc-100">
            Autonomous Reasoning Agents
          </h1>
        </div>
        <p className="text-xs text-zinc-500 mt-1">
          Background agent tasks for architecture scanning, dependency auditing, and test coverage mapping.
        </p>
      </div>

      {isLoading ? (
        <Skeleton className="h-32 w-full rounded-xl" />
      ) : (
        <div className="space-y-3">
          {runs.map((run) => (
            <div key={run.id} className="card-surface p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-zinc-800 border border-white/10 text-zinc-300">
                  <Bot className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-zinc-200">
                    {run.agent_type}
                  </h3>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    {run.result_summary || "Agent task currently executing…"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[10px] font-mono text-zinc-500">
                  Started {new Date(run.started_at).toLocaleTimeString()}
                </span>
                <Badge
                  variant={run.status === "completed" ? "success" : "default"}
                  className="capitalize gap-1.5"
                >
                  {run.status === "running" && (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  )}
                  {run.status}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
