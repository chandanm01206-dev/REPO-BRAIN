"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { Zap, AlertTriangle, ShieldAlert, GitCommit, FileCode, CheckCircle2 } from "lucide-react";
import { analyzeImpact } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { ImpactReport } from "@/lib/types";

export default function ImpactPage() {
  const params = useParams<{ id: string }>();
  const repoId = params.id;

  const [changedFilesInput, setChangedFilesInput] = useState(
    "src/lib/auth.ts\nsrc/lib/session.ts"
  );
  const [report, setReport] = useState<ImpactReport | null>(null);

  const impactMutation = useMutation({
    mutationFn: (files: string[]) =>
      analyzeImpact(repoId, { changedFiles: files }),
    onSuccess: (data) => {
      setReport(data);
    },
  });

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    const files = changedFilesInput
      .split("\n")
      .map((f) => f.trim())
      .filter(Boolean);
    if (files.length > 0) {
      impactMutation.mutate(files);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-accent" />
          <h1 className="text-sm font-semibold text-zinc-100">
            PR Impact & Blast Radius Analyzer
          </h1>
        </div>
        <p className="text-xs text-zinc-500 mt-1">
          Paste proposed file changes or a PR diff to calculate the downstream impact on APIs, services, and tests before merging.
        </p>
      </div>

      {/* Input Section */}
      <div className="card-surface p-5 space-y-4">
        <label className="text-label block">Changed Files (one per line)</label>
        <textarea
          rows={4}
          value={changedFilesInput}
          onChange={(e) => setChangedFilesInput(e.target.value)}
          placeholder="src/lib/auth.ts&#10;src/app/api/users/route.ts"
          className="w-full p-3 rounded-lg bg-zinc-950 border border-border text-xs font-mono text-zinc-200 focus:outline-none focus:border-accent/60 transition-colors"
        />
        <div className="flex justify-end">
          <Button
            onClick={handleAnalyze}
            disabled={impactMutation.isPending || !changedFilesInput.trim()}
            className="gap-2"
          >
            <Zap className="h-3.5 w-3.5" />
            Analyze Blast Radius
          </Button>
        </div>
      </div>

      {/* Results Section */}
      {impactMutation.isPending && (
        <div className="space-y-4">
          <Skeleton className="h-16 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
        </div>
      )}

      {report && (
        <div className="space-y-5 animate-in fade-in duration-300">
          {/* Summary Header */}
          <div className="card-surface p-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-danger-muted text-danger border border-danger/20">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div>
                <span className="text-label">Impact Assessment</span>
                <h3 className="text-sm font-semibold text-zinc-100 capitalize">
                  {report.risk_level} Risk Level
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs font-mono">
              <div>
                <span className="text-zinc-500 block text-[10px]">CHANGED FILES</span>
                <span className="text-zinc-200 font-semibold">{report.changed_files.length}</span>
              </div>
              <div>
                <span className="text-zinc-500 block text-[10px]">AFFECTED MODULES</span>
                <span className="text-zinc-200 font-semibold">{report.blast_radius.length}</span>
              </div>
              <div>
                <span className="text-zinc-500 block text-[10px]">BLAST SCORE</span>
                <span className="text-accent font-semibold">{report.total_score.toFixed(1)}</span>
              </div>
            </div>
          </div>

          {/* Blast Radius List */}
          <div className="space-y-3">
            <span className="text-label block px-1">Affected Components</span>

            {report.blast_radius.map((item, idx) => (
              <div key={idx} className="card-surface p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileCode className="h-4 w-4 text-accent" />
                    <span className="text-xs font-mono font-semibold text-zinc-200">
                      {item.file_path}
                    </span>
                  </div>
                  <Badge variant="outline" className="font-mono text-[10px]">
                    Impact: {(item.impact_score * 100).toFixed(0)}%
                  </Badge>
                </div>

                <p className="text-xs text-zinc-400">{item.reason}</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-white/5 text-[11px] font-mono">
                  {/* Dependents */}
                  <div>
                    <span className="text-zinc-500 block text-[10px]">DEPENDENTS</span>
                    {item.dependents.length > 0 ? (
                      item.dependents.map((dep) => (
                        <span key={dep} className="block text-zinc-300 truncate">
                          {dep}
                        </span>
                      ))
                    ) : (
                      <span className="text-zinc-600 italic">None</span>
                    )}
                  </div>

                  {/* Services */}
                  <div>
                    <span className="text-zinc-500 block text-[10px]">SERVICES TOUCHED</span>
                    {item.services_touched.length > 0 ? (
                      item.services_touched.map((s) => (
                        <span key={s} className="block text-amber-400/90 truncate">
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-zinc-600 italic">None</span>
                    )}
                  </div>

                  {/* Tests */}
                  <div>
                    <span className="text-zinc-500 block text-[10px]">TESTS AFFECTED</span>
                    {item.tests_affected.length > 0 ? (
                      item.tests_affected.map((t) => (
                        <span key={t} className="block text-success/90 truncate">
                          {t}
                        </span>
                      ))
                    ) : (
                      <span className="text-zinc-600 italic">None</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
