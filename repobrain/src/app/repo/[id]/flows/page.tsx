"use client";

import React from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { GitBranch, ArrowRight, FileCode, CheckCircle2 } from "lucide-react";
import { getFlows } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";

export default function FlowsPage() {
  const params = useParams<{ id: string }>();
  const repoId = params.id;

  const { data: flows = [], isLoading } = useQuery({
    queryKey: ["flows", repoId],
    queryFn: () => getFlows(repoId),
  });

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <GitBranch className="h-5 w-5 text-accent" />
          <h1 className="text-sm font-semibold text-zinc-100">
            Request Flow Explanations
          </h1>
        </div>
        <p className="text-xs text-zinc-500 mt-1">
          Trace end-to-end request pathways across components, API routes, middleware, and database models.
        </p>
      </div>

      {/* Flow Cards */}
      {isLoading ? (
        <Skeleton className="h-48 w-full rounded-xl" />
      ) : (
        <div className="space-y-6">
          {flows.map((flow) => (
            <div key={flow.id} className="card-surface p-5 space-y-5">
              <div>
                <h3 className="text-sm font-semibold text-zinc-100">{flow.name}</h3>
                <p className="text-xs text-zinc-400 mt-1">{flow.description}</p>
              </div>

              {/* Steps timeline */}
              <div className="space-y-3 relative pl-4 border-l border-accent/40">
                {flow.steps.map((step, idx) => (
                  <div key={step.id} className="relative space-y-1">
                    <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-accent border border-black" />
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-zinc-200">
                        {idx + 1}. {step.label}
                      </span>
                      <span className="text-[10px] font-mono text-zinc-500">
                        {step.file_path}:L{step.line_start}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 font-sans">{step.description}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
