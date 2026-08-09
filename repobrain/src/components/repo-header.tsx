"use client";

import React from "react";
import { Clock } from "lucide-react";
import { GithubIcon } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { formatElapsed } from "@/lib/utils";
import type { Repo } from "@/lib/types";

interface RepoHeaderProps {
  repo: Repo;
}

function getStatusConfig(status: string) {
  switch (status) {
    case "queued":
      return { label: "QUEUED", className: "bg-zinc-800 text-zinc-400" };
    case "cloning":
      return { label: "CLONING", className: "bg-accent-muted text-accent-foreground" };
    case "parsing":
      return { label: "PARSING", className: "bg-accent-muted text-accent-foreground" };
    case "analyzing":
      return { label: "ANALYZING", className: "bg-accent-muted text-accent-foreground" };
    case "ready":
      return { label: "READY", className: "bg-success-muted text-success" };
    case "failed":
      return { label: "FAILED", className: "bg-danger-muted text-danger" };
    default:
      return { label: status.toUpperCase(), className: "bg-zinc-800 text-zinc-400" };
  }
}

export function RepoHeader({ repo }: RepoHeaderProps) {
  const statusConfig = getStatusConfig(repo.status);
  const isProcessing = ["queued", "cloning", "parsing", "analyzing"].includes(
    repo.status
  );

  return (
    <div className="flex items-center justify-between px-6 h-14 border-b border-white/5 bg-[#0a0a0b] shrink-0">
      {/* Left: repo info */}
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-zinc-800 border border-white/10">
          <GithubIcon className="h-4 w-4 text-zinc-300" />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-zinc-100">
            {repo.name}
          </span>
          <span className="text-[11px] text-zinc-500 truncate max-w-[300px]">
            {repo.github_url}
          </span>
        </div>
      </div>

      {/* Right: elapsed + status */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 text-xs text-zinc-500">
          <Clock className="h-3 w-3" />
          <span>{formatElapsed(repo.elapsed_seconds)} elapsed</span>
        </div>

        <Badge
          className={`${statusConfig.className} rounded-full px-2.5 py-0.5 text-[11px] font-medium tracking-wide border-0 gap-1.5`}
        >
          {isProcessing && (
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-current" />
            </span>
          )}
          {!isProcessing && repo.status === "ready" && (
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
          )}
          {statusConfig.label}
        </Badge>
      </div>
    </div>
  );
}
