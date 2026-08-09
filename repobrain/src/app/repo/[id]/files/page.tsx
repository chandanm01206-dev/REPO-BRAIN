"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import dynamic from "next/dynamic";
import {
  Folder,
  FolderOpen,
  FileCode,
  ChevronRight,
  ChevronDown,
  Code2,
  GitCommit,
  TestTube,
  Layers,
  FileText,
} from "lucide-react";
import { getFiles, getFileDetail } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { FileNode, SymbolEntry } from "@/lib/types";

// Dynamic import for Monaco Editor to handle SSR safely
const Editor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center bg-zinc-950 text-zinc-500 text-xs font-mono">
      Loading Monaco Editor…
    </div>
  ),
});

export default function FilesPage() {
  const params = useParams<{ id: string }>();
  const repoId = params.id;

  const [selectedFileId, setSelectedFileId] = useState<string>("f_page");
  const [selectedFilePath, setSelectedFilePath] = useState<string>(
    "src/app/page.tsx"
  );

  // Fetch file tree
  const { data: fileTree = [], isLoading: isLoadingTree } = useQuery({
    queryKey: ["files", repoId],
    queryFn: () => getFiles(repoId),
  });

  // Fetch selected file details
  const { data: fileDetail, isLoading: isLoadingDetail } = useQuery({
    queryKey: ["fileDetail", repoId, selectedFileId],
    queryFn: () => getFileDetail(repoId, selectedFileId),
    enabled: !!selectedFileId,
  });

  const handleSelectFile = (node: FileNode) => {
    if (node.type === "file") {
      setSelectedFileId(node.id);
      setSelectedFilePath(node.path);
    }
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)] overflow-hidden bg-background">
      {/* Panel 1: File Tree (Left ~240px) */}
      <div className="w-60 border-r border-white/5 bg-[#0a0a0b] flex flex-col shrink-0">
        <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
          <span className="text-label">File Explorer</span>
          <span className="text-[10px] text-zinc-500 font-mono">
            {fileTree.length} root items
          </span>
        </div>

        <ScrollArea className="flex-1 py-2">
          {isLoadingTree ? (
            <div className="p-4 space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-40 ml-3" />
              <Skeleton className="h-4 w-28 ml-3" />
              <Skeleton className="h-4 w-36" />
            </div>
          ) : (
            <div className="px-2">
              {fileTree.map((node) => (
                <FileTreeNode
                  key={node.id}
                  node={node}
                  selectedId={selectedFileId}
                  onSelect={handleSelectFile}
                  depth={0}
                />
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Panel 2: Code Editor (Center flex-1) */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#0d0d0e]">
        {/* Path Header */}
        <div className="px-4 py-2.5 border-b border-white/5 flex items-center justify-between bg-zinc-950/60">
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-300 truncate">
            <FileCode className="h-3.5 w-3.5 text-accent shrink-0" />
            <span className="truncate">{selectedFilePath}</span>
          </div>

          {fileDetail?.language && (
            <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-400">
              {fileDetail.language}
            </span>
          )}
        </div>

        {/* Monaco Canvas */}
        <div className="flex-1 relative">
          {isLoadingDetail ? (
            <div className="p-6 space-y-3">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ) : (
            <Editor
              height="100%"
              theme="vs-dark"
              language={fileDetail?.language || "typescript"}
              value={fileDetail?.content || "// Select a file to view code"}
              options={{
                readOnly: true,
                minimap: { enabled: true },
                fontSize: 13,
                fontFamily: "var(--font-geist-mono), monospace",
                scrollBeyondLastLine: false,
                lineNumbersMinChars: 3,
                padding: { top: 12 },
                renderLineHighlight: "all",
              }}
            />
          )}
        </div>
      </div>

      {/* Panel 3: Symbols & Dependents (Right ~280px) */}
      <div className="w-72 border-l border-white/5 bg-[#0a0a0b] flex flex-col shrink-0">
        <div className="px-4 py-3 border-b border-white/5">
          <span className="text-label">Extracted Symbols</span>
        </div>

        <ScrollArea className="flex-1 p-4">
          {isLoadingDetail ? (
            <div className="space-y-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : !fileDetail?.symbols?.length ? (
            <div className="text-center py-8">
              <Code2 className="h-6 w-6 text-zinc-600 mx-auto mb-2" />
              <p className="text-xs text-zinc-500">No symbols found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {fileDetail.symbols.map((sym) => (
                <SymbolCard key={sym.id} symbol={sym} />
              ))}
            </div>
          )}
        </ScrollArea>
      </div>
    </div>
  );
}

// Recursive Tree Node Component
function FileTreeNode({
  node,
  selectedId,
  onSelect,
  depth,
}: {
  node: FileNode;
  selectedId: string;
  onSelect: (node: FileNode) => void;
  depth: number;
}) {
  const [isOpen, setIsOpen] = useState(depth === 0);
  const isDirectory = node.type === "directory";
  const isSelected = node.id === selectedId;

  const handleClick = () => {
    if (isDirectory) {
      setIsOpen(!isOpen);
    } else {
      onSelect(node);
    }
  };

  return (
    <div>
      <button
        onClick={handleClick}
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
        className={cn(
          "w-full flex items-center gap-1.5 py-1 pr-2 rounded text-xs transition-colors cursor-pointer text-left",
          isSelected
            ? "bg-zinc-800 text-zinc-100 font-medium"
            : "text-zinc-400 hover:bg-white/5 hover:text-zinc-200"
        )}
      >
        {isDirectory ? (
          <>
            {isOpen ? (
              <ChevronDown className="h-3 w-3 text-zinc-500 shrink-0" />
            ) : (
              <ChevronRight className="h-3 w-3 text-zinc-500 shrink-0" />
            )}
            {isOpen ? (
              <FolderOpen className="h-3.5 w-3.5 text-accent shrink-0" />
            ) : (
              <Folder className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
            )}
          </>
        ) : (
          <>
            <span className="w-3" />
            <FileCode className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
          </>
        )}
        <span className="truncate font-mono">{node.name}</span>
      </button>

      {isDirectory && isOpen && node.children && (
        <div>
          {node.children.map((child) => (
            <FileTreeNode
              key={child.id}
              node={child}
              selectedId={selectedId}
              onSelect={onSelect}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function SymbolCard({ symbol }: { symbol: SymbolEntry }) {
  return (
    <div className="card-surface p-3 space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-accent/20 text-accent font-semibold">
            {symbol.type}
          </span>
          <span className="text-xs font-semibold text-zinc-200 font-mono">
            {symbol.name}
          </span>
        </div>
        <span className="text-[10px] text-zinc-500 font-mono">
          L{symbol.line_start}-{symbol.line_end}
        </span>
      </div>

      {/* Dependents */}
      {symbol.dependents && symbol.dependents.length > 0 && (
        <div className="pt-2 border-t border-white/5 space-y-1">
          <div className="flex items-center gap-1 text-[10px] text-zinc-500 uppercase tracking-wide">
            <GitCommit className="h-3 w-3 text-zinc-400" />
            <span>Used In ({symbol.dependents.length})</span>
          </div>
          {symbol.dependents.map((dep) => (
            <p
              key={dep}
              className="text-[11px] font-mono text-zinc-400 truncate hover:text-zinc-200"
            >
              {dep}
            </p>
          ))}
        </div>
      )}

      {/* Tests */}
      {symbol.tests && symbol.tests.length > 0 && (
        <div className="pt-2 border-t border-white/5 space-y-1">
          <div className="flex items-center gap-1 text-[10px] text-zinc-500 uppercase tracking-wide">
            <TestTube className="h-3 w-3 text-success" />
            <span>Covered By Tests</span>
          </div>
          {symbol.tests.map((test) => (
            <p key={test} className="text-[11px] font-mono text-success/80 truncate">
              {test}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
