"use client";

import React from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { FileText, Download, Copy, Check } from "lucide-react";
import { getBlueprint } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function BlueprintPage() {
  const params = useParams<{ id: string }>();
  const repoId = params.id;
  const [copied, setCopied] = React.useState(false);

  const { data: blueprint = "", isLoading } = useQuery({
    queryKey: ["blueprint", repoId],
    queryFn: () => getBlueprint(repoId),
  });

  const handleCopy = () => {
    navigator.clipboard.writeText(blueprint);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-accent" />
            <h1 className="text-sm font-semibold text-zinc-100">
              Architecture Blueprint & Onboarding Doc
            </h1>
          </div>
          <p className="text-xs text-zinc-500 mt-1">
            Auto-generated technical onboarding documentation derived from AST parsing and knowledge graph extraction.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={handleCopy} className="gap-2">
          {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? "Copied" : "Copy Markdown"}</span>
        </Button>
      </div>

      {isLoading ? (
        <Skeleton className="h-96 w-full rounded-xl" />
      ) : (
        <div className="card-surface p-6 font-mono text-xs text-zinc-300 whitespace-pre-wrap leading-relaxed">
          {blueprint}
        </div>
      )}
    </div>
  );
}
