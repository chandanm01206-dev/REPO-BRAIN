import React from "react";
import { cn } from "@/lib/utils";

interface LanguagePillProps {
  name: string;
  className?: string;
}

export function LanguagePill({ name, className }: LanguagePillProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-zinc-700 px-2.5 py-0.5 text-[11px] font-medium text-zinc-300 transition-colors hover:border-zinc-600 hover:text-zinc-200",
        className
      )}
    >
      {name}
    </span>
  );
}
