import React from "react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number | null | undefined;
  analyzing?: boolean;
  className?: string;
}

export function StatCard({ label, value, analyzing, className }: StatCardProps) {
  const displayValue =
    analyzing || value == null ? (
      <span className="text-zinc-500 italic text-xs">Analyzing…</span>
    ) : (
      <span className="text-sm font-medium text-zinc-100">{value}</span>
    );

  return (
    <div
      className={cn(
        "card-surface p-4 flex flex-col gap-1.5 min-w-0",
        className
      )}
    >
      <span className="text-label">{label}</span>
      {displayValue}
    </div>
  );
}
