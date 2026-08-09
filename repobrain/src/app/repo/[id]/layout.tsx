"use client";

import React, { useEffect } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/sidebar";
import { RepoHeader } from "@/components/repo-header";
import { listRepos, getRepo } from "@/lib/api";
import { useAppStore } from "@/stores/app-store";
import { Skeleton } from "@/components/ui/skeleton";

export default function RepoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams<{ id: string }>();
  const repoId = params.id;
  const { sidebarCollapsed } = useAppStore();

  // Fetch repo list for sidebar
  const { data: repos = [] } = useQuery({
    queryKey: ["repos"],
    queryFn: listRepos,
    staleTime: 30000,
  });

  // Fetch active repo with polling when processing
  const { data: repo, isLoading } = useQuery({
    queryKey: ["repo", repoId],
    queryFn: () => getRepo(repoId),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      if (
        status === "queued" ||
        status === "cloning" ||
        status === "parsing" ||
        status === "analyzing"
      ) {
        return 1000; // Poll every 1s while processing
      }
      return false;
    },
  });

  // Responsive sidebar collapse
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 900) {
        useAppStore.getState().setSidebarCollapsed(true);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (isLoading || !repo) {
    return (
      <div className="flex h-screen">
        <div className="w-[230px] bg-[#0a0a0b] border-r border-white/5" />
        <div className="flex-1 flex flex-col">
          <div className="h-14 border-b border-white/5 px-6 flex items-center gap-3">
            <Skeleton className="h-8 w-8 rounded-lg" />
            <div className="flex flex-col gap-1">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-48" />
            </div>
          </div>
          <div className="flex-1 p-6">
            <Skeleton className="h-[200px] w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar repos={repos} activeRepoId={repoId} />
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <RepoHeader repo={repo} />
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
