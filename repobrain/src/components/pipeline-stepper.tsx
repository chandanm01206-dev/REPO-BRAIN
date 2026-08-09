"use client";

import React from "react";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDuration } from "@/lib/utils";
import type { PipelineStage } from "@/lib/types";

interface PipelineStepperProps {
  stages: PipelineStage[];
}

export function PipelineStepper({ stages }: PipelineStepperProps) {
  return (
    <div className="card-surface p-5">
      <h3 className="text-label mb-5">Distributed Ingestion Pipeline</h3>

      <div className="flex items-start justify-between relative">
        {/* Connector line */}
        <div className="absolute top-[11px] left-[22px] right-[22px] h-[1px] bg-zinc-800" />

        {/* Filled connector for completed stages */}
        {stages.map((stage, i) => {
          if (stage.status !== "done" || i === stages.length - 1) return null;
          const nextStage = stages[i + 1];
          const isNextDoneOrActive =
            nextStage?.status === "done" || nextStage?.status === "active";
          if (!isNextDoneOrActive) return null;

          return (
            <div
              key={`connector-${stage.key}`}
              className="absolute top-[11px] h-[1px] bg-success/50"
              style={{
                left: `calc(${(i / (stages.length - 1)) * 100}% + 11px)`,
                right: `calc(${100 - ((i + 1) / (stages.length - 1)) * 100}% + 11px)`,
              }}
            />
          );
        })}

        {stages.map((stage) => (
          <div
            key={stage.key}
            className="flex flex-col items-center gap-2 relative z-10 flex-1"
          >
            {/* Circle icon */}
            <div
              className={cn(
                "flex items-center justify-center w-[22px] h-[22px] rounded-full border-2 transition-all",
                stage.status === "done" &&
                  "bg-success/20 border-success text-success",
                stage.status === "active" &&
                  "bg-accent/20 border-accent text-accent animate-pulse-dot",
                stage.status === "pending" &&
                  "bg-transparent border-zinc-700 text-zinc-700"
              )}
            >
              {stage.status === "done" && <Check className="h-3 w-3" />}
              {stage.status === "active" && (
                <Loader2 className="h-3 w-3 animate-spin" />
              )}
              {stage.status === "pending" && (
                <div className="w-1.5 h-1.5 rounded-full bg-zinc-700" />
              )}
            </div>

            {/* Label */}
            <span
              className={cn(
                "text-[10px] font-medium text-center leading-tight max-w-[80px]",
                stage.status === "done" && "text-zinc-300",
                stage.status === "active" && "text-accent-foreground",
                stage.status === "pending" && "text-zinc-600"
              )}
            >
              {stage.label}
            </span>

            {/* Duration */}
            <span
              className={cn(
                "text-[10px] tabular-nums",
                stage.status === "done" && "text-zinc-500",
                stage.status === "active" && "text-accent/60",
                stage.status === "pending" && "text-zinc-700"
              )}
            >
              {stage.status === "active"
                ? "running…"
                : formatDuration(stage.duration_seconds)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
