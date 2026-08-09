"use client";

import React from "react";
import type { LanguageEntry } from "@/lib/types";

interface LanguageBarChartProps {
  languages: LanguageEntry[];
}

export function LanguageBarChart({ languages }: LanguageBarChartProps) {
  if (!languages.length) {
    return (
      <div className="card-surface p-5">
        <h3 className="text-label mb-4">Language Distribution</h3>
        <p className="text-xs text-zinc-500 italic">Analyzing languages…</p>
      </div>
    );
  }

  const maxPercent = Math.max(...languages.map((l) => l.percent));

  return (
    <div className="card-surface p-5">
      <h3 className="text-label mb-4">Language Distribution</h3>

      <div className="flex items-end gap-3 h-[120px]">
        {languages.map((lang) => {
          const heightPct = (lang.percent / maxPercent) * 100;
          return (
            <div
              key={lang.name}
              className="flex flex-col items-center gap-1.5 flex-1 justify-end h-full"
            >
              {/* Percentage label */}
              <span className="text-[9px] tabular-nums text-zinc-500 font-medium">
                {lang.percent.toFixed(1)}%
              </span>

              {/* Bar */}
              <div
                className="w-full max-w-[32px] rounded-sm bg-zinc-700 hover:bg-zinc-600 transition-colors relative group"
                style={{ height: `${heightPct}%`, minHeight: "4px" }}
              >
                {/* Accent overlay for top language */}
                {lang.percent === maxPercent && (
                  <div className="absolute inset-0 rounded-sm bg-accent/30" />
                )}
              </div>

              {/* Language name */}
              <span className="text-[9px] text-zinc-500 font-medium text-center leading-tight max-w-[48px] truncate">
                {lang.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
