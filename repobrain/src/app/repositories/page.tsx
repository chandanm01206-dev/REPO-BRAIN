"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Brain,
  Plus,
  Clock,
  ArrowRight,
  Search,
  GitBranch,
  Trash2,
} from "lucide-react";
import { GithubIcon } from "@/components/icons";
import { listRepos, createRepo, deleteRepo } from "@/lib/api";
import { formatElapsed } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import type { Repo } from "@/lib/types";

function getStatusBadge(status: string) {
  switch (status) {
    case "ready":
      return <Badge variant="success">Ready</Badge>;
    case "failed":
      return <Badge variant="destructive">Failed</Badge>;
    case "queued":
      return <Badge variant="secondary">Queued</Badge>;
    default:
      return <Badge variant="default">{status}</Badge>;
  }
}

export default function RepositoriesPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [githubUrl, setGithubUrl] = useState("");
  const [branch, setBranch] = useState("main");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: repos = [], isLoading } = useQuery({
    queryKey: ["repos"],
    queryFn: listRepos,
  });

  const handleDelete = async (id: string) => {
    try {
      await deleteRepo(id);
      queryClient.invalidateQueries({ queryKey: ["repos"] });
    } catch (err) {
      console.error("Failed to delete repo", err);
    }
  };

  const filteredRepos = repos.filter(
    (r) =>
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.github_url.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCreate = async () => {
    if (!githubUrl.trim() || isSubmitting) return;
    try {
      setIsSubmitting(true);
      const newRepo = await createRepo({ githubUrl: githubUrl.trim(), branch: branch.trim() || "main" });
      await queryClient.invalidateQueries({ queryKey: ["repos"] });
      setDialogOpen(false);
      setGithubUrl("");
      setBranch("main");
      if (newRepo?.id) {
        router.push(`/repo/${newRepo.id}/overview`);
      }
    } catch (err) {
      console.error("Analysis creation error:", err);
      alert("Failed to analyze repository. Please check the URL and network connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-white/5 bg-[#0a0a0b]">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Brain className="h-5 w-5 text-accent" />
            <span className="text-sm font-semibold text-zinc-100 tracking-tight">
              RepoBrain
            </span>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Title bar */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-lg font-semibold text-zinc-100">
              Repositories
            </h1>
            <p className="text-xs text-zinc-500 mt-0.5">
              Connect a GitHub repository to analyze its architecture
            </p>
          </div>

          <Button
            onClick={() => setDialogOpen(true)}
            className="gap-2"
            size="sm"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Repository
          </Button>
        </div>

        {/* Search */}
        <div className="relative mb-5">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-500" />
          <input
            type="text"
            placeholder="Search repositories…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-9 pl-9 pr-4 rounded-lg bg-surface border border-border text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-accent/50 transition-colors"
          />
        </div>

        {/* Repo Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-[180px] rounded-xl" />
            ))}
          </div>
        ) : filteredRepos.length === 0 ? (
          <div className="card-surface p-12 text-center">
            <GithubIcon className="h-8 w-8 text-zinc-600 mx-auto mb-3" />
            <p className="text-sm text-zinc-400 mb-1">No repositories yet</p>
            <p className="text-xs text-zinc-600">
              Add a GitHub repository to get started
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredRepos.map((repo) => (
              <RepoCard key={repo.id} repo={repo} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>

      {/* Add Repo Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Repository</DialogTitle>
            <DialogDescription>
              Enter a GitHub repository URL to begin analysis
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div>
              <label className="text-label mb-1.5 block">GitHub URL</label>
              <input
                type="url"
                placeholder="https://github.com/owner/repo"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-zinc-800 border border-border text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-accent/50 transition-colors"
              />
            </div>
            <div>
              <label className="text-label mb-1.5 block">Branch</label>
              <div className="relative">
                <GitBranch className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-500" />
                <input
                  type="text"
                  placeholder="main"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  className="w-full h-9 pl-9 pr-3 rounded-lg bg-zinc-800 border border-border text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-accent/50 transition-colors"
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleCreate}
              disabled={!githubUrl.trim() || isSubmitting}
            >
              <Plus className={`h-3.5 w-3.5 ${isSubmitting ? "animate-spin" : ""}`} />
              {isSubmitting ? "Analyzing..." : "Start Analysis"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function RepoCard({ repo, onDelete }: { repo: Repo; onDelete: (id: string) => void }) {
  const isProcessing = ["queued", "cloning", "parsing", "analyzing"].includes(
    repo.status
  );

  return (
    <div className="card-surface p-5 hover:border-white/20 transition-colors group h-full flex flex-col relative">
      {/* Delete Button */}
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onDelete(repo.id);
        }}
        className="absolute top-4 right-4 z-10 w-8 h-8 rounded-lg bg-red-500/10 text-red-400 opacity-0 group-hover:opacity-100 flex items-center justify-center hover:bg-red-500/20 hover:text-red-300 transition-all cursor-pointer"
        title="Delete Repository"
      >
        <Trash2 className="h-4 w-4" />
      </button>

      <Link href={`/repo/${repo.id}/overview`} className="flex-1 flex flex-col cursor-pointer">
        <div className="flex items-start justify-between mb-3 pr-10">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-zinc-800 border border-white/10 shrink-0">
              <GithubIcon className="h-4 w-4 text-zinc-300" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-zinc-100 truncate">{repo.name}</p>
              <p className="text-[10px] text-zinc-500 truncate max-w-[180px]">
                {repo.github_url}
              </p>
            </div>
          </div>
          {getStatusBadge(repo.status)}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mt-auto pt-3 border-t border-white/5">
          <div>
            <span className="text-label">Branch</span>
            <p className="text-xs text-zinc-200 mt-0.5 truncate">{repo.branch}</p>
          </div>
          <div>
            <span className="text-label">Files</span>
            <p className="text-xs text-zinc-200 mt-0.5">
              {repo.files_total || "—"}
            </p>
          </div>
          <div>
            <span className="text-label">Time</span>
            <p className="text-xs text-zinc-200 mt-0.5 flex items-center gap-1">
              <Clock className="h-2.5 w-2.5" />
              {formatElapsed(repo.elapsed_seconds)}
            </p>
          </div>
        </div>

        {/* Languages */}
        {repo.languages.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {repo.languages.slice(0, 4).map((lang) => (
              <span
                key={lang.name}
                className="text-[9px] text-zinc-500 bg-zinc-800/50 rounded px-1.5 py-0.5"
              >
                {lang.name}
              </span>
            ))}
            {repo.languages.length > 4 && (
              <span className="text-[9px] text-zinc-600">
                +{repo.languages.length - 4}
              </span>
            )}
          </div>
        )}

        {/* Arrow */}
        <div className="flex justify-end mt-3">
          <ArrowRight className="h-3.5 w-3.5 text-zinc-600 group-hover:text-accent transition-colors" />
        </div>
      </Link>
    </div>
  );
}
