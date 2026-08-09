"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Search, FileCode, Code2, FileText, ArrowUpRight } from "lucide-react";
import { searchRepo } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { SearchResult } from "@/lib/types";

export default function SearchPage() {
  const params = useParams<{ id: string }>();
  const repoId = params.id;

  const [query, setQuery] = useState("auth");

  const { data: results = [], isLoading } = useQuery({
    queryKey: ["search", repoId, query],
    queryFn: () => searchRepo(repoId, query),
    enabled: !!query.trim(),
  });

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-sm font-semibold text-zinc-100">
          Hybrid Search Console
        </h1>
        <p className="text-xs text-zinc-500 mt-1">
          Search code symbols, documentation, and AST nodes using hybrid BM25 + Vector Embeddings + Graph Ranking.
        </p>
      </div>

      {/* Input */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
        <input
          type="text"
          placeholder="Search functions, classes, files, or concepts…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full h-11 pl-11 pr-4 rounded-xl bg-surface border border-border text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-accent/60 transition-colors"
        />
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-xl" />
        </div>
      ) : results.length === 0 ? (
        <div className="card-surface p-12 text-center">
          <Search className="h-6 w-6 text-zinc-600 mx-auto mb-2" />
          <p className="text-xs text-zinc-500">No results found for "{query}"</p>
        </div>
      ) : (
        <div className="space-y-3">
          <span className="text-label block px-1">
            Top Matches ({results.length})
          </span>

          {results.map((res) => (
            <div key={res.id} className="card-surface p-4 space-y-2 hover:border-white/20 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {res.type === "file" && <FileCode className="h-3.5 w-3.5 text-blue-400" />}
                  {res.type === "symbol" && <Code2 className="h-3.5 w-3.5 text-emerald-400" />}
                  {res.type === "doc" && <FileText className="h-3.5 w-3.5 text-amber-400" />}
                  <span className="text-xs font-mono font-semibold text-zinc-200">
                    {res.title}
                  </span>
                </div>

                <Badge variant="outline" className="text-[10px] font-mono">
                  Score: {(res.score * 100).toFixed(0)}%
                </Badge>
              </div>

              <p className="text-[11px] font-mono text-zinc-400 bg-zinc-950/80 p-2.5 rounded border border-white/5 truncate">
                {res.snippet}
              </p>

              <div className="flex items-center justify-between text-[10px] text-zinc-500 font-mono">
                <span>{res.path}</span>
                {res.line_start && <span>L{res.line_start}-L{res.line_end}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
