"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  Network,
  Bot,
  Zap,
  GitBranch,
  FolderTree,
  Search,
  MessageCircle,
  FileText,
  PlayCircle,
  ChevronLeft,
  Brain,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAppStore } from "@/stores/app-store";
import type { Repo } from "@/lib/types";

interface SidebarProps {
  repos: Repo[];
  activeRepoId?: string;
}

const repoNavItems = [
  { label: "Overview", icon: LayoutGrid, path: "overview" },
  { label: "Graph", icon: Network, path: "graph" },
  { label: "Agents", icon: Bot, path: "agents" },
  { label: "Impact", icon: Zap, path: "impact" },
  { label: "Flows", icon: GitBranch, path: "flows" },
  { label: "Files", icon: FolderTree, path: "files" },
  { label: "Search", icon: Search, path: "search" },
  { label: "Ask Repo", icon: MessageCircle, path: "ask" },
  { label: "Blueprint", icon: FileText, path: "blueprint" },
  { label: "Guided Demo", icon: PlayCircle, path: "guided-demo" },
];

function getStatusLabel(status: string): string {
  switch (status) {
    case "queued":
      return "QUEUED";
    case "cloning":
      return "CLONING";
    case "parsing":
      return "PARSING";
    case "analyzing":
      return "ANALYZING";
    case "ready":
      return "READY";
    case "failed":
      return "FAILED";
    default:
      return status.toUpperCase();
  }
}

export function Sidebar({ repos, activeRepoId }: SidebarProps) {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar } = useAppStore();

  const activeRepo = repos.find((r) => r.id === activeRepoId);

  return (
    <aside
      className={cn(
        "flex flex-col h-full bg-[#0a0a0b] border-r border-white/5 transition-all duration-200 shrink-0",
        sidebarCollapsed ? "w-[52px]" : "w-[230px]"
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 h-14 border-b border-white/5 shrink-0">
        <Brain className="h-5 w-5 text-accent shrink-0" />
        {!sidebarCollapsed && (
          <span className="text-sm font-semibold text-zinc-100 tracking-tight">
            RepoBrain
          </span>
        )}
        <button
          onClick={toggleSidebar}
          className={cn(
            "ml-auto p-1 rounded hover:bg-white/5 text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer",
            sidebarCollapsed && "ml-0"
          )}
        >
          <ChevronLeft
            className={cn(
              "h-3.5 w-3.5 transition-transform",
              sidebarCollapsed && "rotate-180"
            )}
          />
        </button>
      </div>

      <ScrollArea className="flex-1">
        <div className="py-3">
          {/* Repositories Section */}
          {!sidebarCollapsed && (
            <div className="px-4 mb-2">
              <span className="text-label">Repositories</span>
            </div>
          )}

          {/* Repo List */}
          <div className="space-y-0.5 px-2">
            {repos.map((repo) => (
              <Link
                key={repo.id}
                href={`/repo/${repo.id}/overview`}
                className={cn(
                  "flex items-center gap-2 px-2 py-1.5 rounded-md text-xs transition-colors",
                  repo.id === activeRepoId
                    ? "bg-zinc-800/80 text-zinc-100"
                    : "text-zinc-400 hover:bg-white/5 hover:text-zinc-200"
                )}
              >
                <div
                  className={cn(
                    "w-1.5 h-1.5 rounded-full shrink-0",
                    repo.status === "ready"
                      ? "bg-success"
                      : repo.status === "failed"
                        ? "bg-danger"
                        : "bg-accent animate-pulse-dot"
                  )}
                />
                {!sidebarCollapsed && (
                  <span className="truncate">{repo.name}</span>
                )}
              </Link>
            ))}
          </div>

          {/* Add Repo Button */}
          <div className="px-2 mt-2">
            <Link
              href="/repositories"
              className="flex items-center gap-2 px-2 py-1.5 rounded-md text-xs text-zinc-500 hover:bg-white/5 hover:text-zinc-300 transition-colors"
            >
              <Plus className="h-3.5 w-3.5 shrink-0" />
              {!sidebarCollapsed && <span>Add Repository</span>}
            </Link>
          </div>

          {/* Active Repo Nav */}
          {activeRepo && (
            <>
              <div className="mx-4 my-3 h-px bg-white/5" />

              {!sidebarCollapsed && (
                <div className="px-4 mb-2">
                  <span className="text-label">
                    Repository · {getStatusLabel(activeRepo.status)}
                  </span>
                </div>
              )}

              <div className="space-y-0.5 px-2">
                {repoNavItems.map((item) => {
                  const href = `/repo/${activeRepoId}/${item.path}`;
                  const isActive = pathname === href;
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.path}
                      href={href}
                      className={cn(
                        "flex items-center gap-2.5 px-2 py-1.5 rounded-md text-xs transition-colors relative",
                        isActive
                          ? "bg-zinc-800/80 text-zinc-100"
                          : "text-zinc-400 hover:bg-white/5 hover:text-zinc-200"
                      )}
                    >
                      {isActive && (
                        <div className="absolute left-0 top-1 bottom-1 w-[2px] rounded-full bg-accent" />
                      )}
                      <Icon className="h-3.5 w-3.5 shrink-0 ml-0.5" />
                      {!sidebarCollapsed && <span>{item.label}</span>}
                    </Link>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </ScrollArea>
    </aside>
  );
}
