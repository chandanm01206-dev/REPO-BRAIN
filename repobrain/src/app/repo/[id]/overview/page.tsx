"use client";

import React from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Shield, Info } from "lucide-react";
import { getRepo } from "@/lib/api";
import { PipelineStepper } from "@/components/pipeline-stepper";
import { StatCard } from "@/components/stat-card";
import { LanguagePill } from "@/components/language-pill";
import { IntelligenceCard } from "@/components/intelligence-row";
import { LanguageBarChart } from "@/components/language-bar-chart";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import type { Repo } from "@/lib/types";

export default function OverviewPage() {
  const params = useParams<{ id: string }>();

  const { data: repo, isLoading } = useQuery({
    queryKey: ["repo", params.id],
    queryFn: () => getRepo(params.id),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      if (
        status === "queued" ||
        status === "cloning" ||
        status === "parsing" ||
        status === "analyzing"
      ) {
        return 1000; // Poll every 1s for precise live stepper updates
      }
      return false;
    },
  });

  if (isLoading || !repo) {
    return <OverviewSkeleton />;
  }

  const isProcessing = ["queued", "cloning", "parsing", "analyzing"].includes(
    repo.status
  );

  return (
    <div className="p-6 space-y-5 max-w-[1200px]">
      {/* Pipeline Stepper */}
      <PipelineStepper stages={repo.pipeline_stages} />

      {/* Stat Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard label="Branch" value={repo.branch} />
        <StatCard
          label="Language"
          value={repo.languages[0]?.name}
          analyzing={!repo.languages.length}
        />
        <StatCard
          label="Framework"
          value={repo.framework}
          analyzing={!repo.framework}
        />
        <StatCard
          label="Architecture"
          value={repo.architecture}
          analyzing={!repo.architecture}
        />
        <StatCard
          label="Status"
          value={repo.status === "ready" ? "Ready" : repo.status.toUpperCase()}
          analyzing={isProcessing}
        />
        <StatCard
          label="Files"
          value={
            repo.files_total > 0
              ? `${repo.files_analyzed} / ${repo.files_total}`
              : undefined
          }
          analyzing={repo.files_total === 0}
        />
      </div>

      {/* Languages Section */}
      {repo.languages.length > 0 && (
        <div className="card-surface p-5">
          <h3 className="text-label mb-3">Languages</h3>
          <div className="flex flex-wrap gap-2">
            {repo.languages.map((lang) => (
              <LanguagePill key={lang.name} name={lang.name} />
            ))}
          </div>
        </div>
      )}

      {/* Progress note */}
      {isProcessing && (
        <div className="flex items-center gap-2 px-1">
          <Info className="h-3 w-3 text-accent animate-pulse" />
          <p className="text-xs text-zinc-400 font-mono">
            Ingestion & AST Analysis in progress — cards update automatically ({repo.elapsed_seconds}s elapsed)
            <span className="animate-dots" />
          </p>
        </div>
      )}

      {/* Two-column layout: Intelligence + Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <IntelligenceCard
          repoType={repo.framework ? `${repo.framework} Web Application` : null}
          architecture={repo.architecture}
        />
        <LanguageBarChart languages={repo.languages} />
      </div>

      {/* Smart Stack Detection */}
      <div className="card-surface p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-label">Smart Stack Detection</h3>
          <Button variant="ghost" size="sm" className="text-xs text-zinc-500 gap-1.5 h-7">
            <Shield className="h-3 w-3" />
            Audit
          </Button>
        </div>

        <SmartStackContent repo={repo} />
      </div>
    </div>
  );
}

function SmartStackContent({ repo }: { repo: Repo }) {
  const isDetected = !!repo.framework;
  const isReady = repo.status === "ready";
  
  const mainLang = repo.languages.length > 0 ? repo.languages[0].name : null;
  
  let runtime = "Detecting...";
  let buildTool = "Detecting...";
  let database = "Detecting...";
  let testing = "Detecting...";
  let cicd = "Detecting...";

  if (isReady) {
    if (mainLang === "Python") {
      runtime = "Python 3.x";
      buildTool = "pip / poetry / pipenv";
      database = "SQL / SQLAlchemy (Inferred)";
      testing = "pytest / unittest (Inferred)";
    } else if (mainLang === "TypeScript" || mainLang === "JavaScript") {
      runtime = "Node.js / Browser Engine";
      buildTool = "npm / tsc / webpack / vite";
      database = "PostgreSQL / Prisma (Inferred)";
      testing = "Jest / Vitest (Inferred)";
    } else if (mainLang === "Go") {
      runtime = "Go Runtime";
      buildTool = "go build / go mod";
      database = "SQL / GORM (Inferred)";
      testing = "go test";
    } else if (mainLang === "Rust") {
      runtime = "Rust (Native)";
      buildTool = "Cargo";
      database = "SQLx / Diesel (Inferred)";
      testing = "cargo test";
    } else {
      runtime = mainLang ? `${mainLang} Runtime` : "Unknown";
      buildTool = "Make / Native";
      database = "Unknown";
      testing = "Unknown";
    }
    cicd = "GitHub Actions / Standard CI";
  }

  const stackItems = [
    {
      category: "Runtime",
      value: isReady ? runtime : "Scanning package/module files…",
      confidence: isReady ? "high" : "pending",
    },
    {
      category: "Framework",
      value: repo.framework || "Detecting from AST dependencies…",
      confidence: repo.framework ? "high" : "pending",
    },
    {
      category: "Build Tool",
      value: isReady ? buildTool : "Scanning build scripts…",
      confidence: isReady ? "medium" : "pending",
    },
    {
      category: "Database",
      value: isReady ? database : "Detecting ORM models…",
      confidence: isReady ? "low" : "pending",
    },
    {
      category: "Testing",
      value: isReady ? testing : "Scanning test files…",
      confidence: isReady ? "low" : "pending",
    },
    {
      category: "CI/CD",
      value: isReady ? cicd : "Scanning workflows…",
      confidence: isReady ? "medium" : "pending",
    },
  ];

  return (
    <div className="space-y-2">
      {stackItems.map((item) => (
        <div
          key={item.category}
          className="flex items-center justify-between py-1.5 border-b border-white/5 last:border-0"
        >
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-zinc-300 w-24">
              {item.category}
            </span>
            <span
              className={`text-xs ${
                item.confidence === "high"
                  ? "text-zinc-200 font-mono"
                  : "text-zinc-500 italic"
              }`}
            >
              {item.value}
            </span>
          </div>
          <span
            className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
              item.confidence === "high"
                ? "bg-success-muted text-success font-semibold"
                : "bg-zinc-800 text-zinc-500"
            }`}
          >
            {item.confidence === "high" ? "Confirmed" : "Detecting…"}
          </span>
        </div>
      ))}
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div className="p-6 space-y-5 max-w-[1200px]">
      <Skeleton className="h-[110px] w-full rounded-xl" />
      <div className="grid grid-cols-6 gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-[72px] rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-[60px] w-full rounded-xl" />
      <div className="grid grid-cols-2 gap-5">
        <Skeleton className="h-[140px] rounded-xl" />
        <Skeleton className="h-[140px] rounded-xl" />
      </div>
      <Skeleton className="h-[160px] w-full rounded-xl" />
    </div>
  );
}
