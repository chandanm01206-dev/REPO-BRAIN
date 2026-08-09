import React from "react";
import { Copy } from "lucide-react";
import { cn } from "@/lib/utils";

interface IntelligenceRowProps {
  label: string;
  value: string | null;
  percentage?: number;
}

export function IntelligenceRow({
  label,
  value,
  percentage,
}: IntelligenceRowProps) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
      <div className="flex flex-col gap-0.5">
        <span className="text-label">{label}</span>
        <span
          className={cn(
            "text-sm",
            value ? "font-medium text-zinc-100" : "text-zinc-500 italic"
          )}
        >
          {value || "Unknown"}
        </span>
      </div>
      {percentage != null && (
        <span className="text-[10px] font-medium text-zinc-500 bg-zinc-800/80 rounded px-1.5 py-0.5 tabular-nums">
          {percentage}%
        </span>
      )}
    </div>
  );
}

interface IntelligenceCardProps {
  repoType: string | null;
  architecture: string | null;
  children?: React.ReactNode;
}

export function IntelligenceCard({
  repoType,
  architecture,
  children,
}: IntelligenceCardProps) {
  const handleCopy = () => {
    const text = `Repository Type: ${repoType || "Unknown"}\nArchitecture: ${architecture || "Unknown"}`;
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="card-surface p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-label">Repository Intelligence</h3>
        <button
          onClick={handleCopy}
          className="p-1 rounded hover:bg-white/5 text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
          title="Copy intelligence data"
        >
          <Copy className="h-3.5 w-3.5" />
        </button>
      </div>

      <IntelligenceRow label="Repository Type" value={repoType} percentage={repoType ? 85 : 0} />
      <IntelligenceRow label="Architecture" value={architecture} percentage={architecture ? 72 : 0} />
      {children}
    </div>
  );
}
