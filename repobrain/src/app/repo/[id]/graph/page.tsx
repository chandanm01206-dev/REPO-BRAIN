"use client";

import React, { useState, useMemo } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  Node,
  Edge,
  MarkerType,
} from "reactflow";
import "reactflow/dist/style.css";
import { Network, FileCode, Layers, Database, Globe, Server, Box, X } from "lucide-react";
import { getGraph, getGraphNode } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { GraphNode, GraphNodeType } from "@/lib/types";

function getNodeIcon(type: GraphNodeType) {
  switch (type) {
    case "file":
      return <FileCode className="h-3.5 w-3.5 text-blue-400" />;
    case "class":
      return <Box className="h-3.5 w-3.5 text-purple-400" />;
    case "function":
      return <Layers className="h-3.5 w-3.5 text-emerald-400" />;
    case "service":
      return <Server className="h-3.5 w-3.5 text-amber-400" />;
    case "api_endpoint":
      return <Globe className="h-3.5 w-3.5 text-cyan-400" />;
    case "db_model":
      return <Database className="h-3.5 w-3.5 text-rose-400" />;
    default:
      return <Network className="h-3.5 w-3.5 text-zinc-400" />;
  }
}

function getNodeColor(type: GraphNodeType) {
  switch (type) {
    case "file":
      return "border-blue-500/40 bg-blue-950/30 text-blue-200";
    case "class":
      return "border-purple-500/40 bg-purple-950/30 text-purple-200";
    case "function":
      return "border-emerald-500/40 bg-emerald-950/30 text-emerald-200";
    case "service":
      return "border-amber-500/40 bg-amber-950/30 text-amber-200";
    case "api_endpoint":
      return "border-cyan-500/40 bg-cyan-950/30 text-cyan-200";
    case "db_model":
      return "border-rose-500/40 bg-rose-950/30 text-rose-200";
    default:
      return "border-zinc-700 bg-zinc-900 text-zinc-200";
  }
}

export default function GraphPage() {
  const params = useParams<{ id: string }>();
  const repoId = params.id;

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  // Fetch full graph
  const { data: graphData, isLoading } = useQuery({
    queryKey: ["graph", repoId],
    queryFn: () => getGraph(repoId),
  });

  // Fetch selected node metadata
  const { data: nodeDetail } = useQuery({
    queryKey: ["nodeDetail", repoId, selectedNodeId],
    queryFn: () => getGraphNode(repoId, selectedNodeId!),
    enabled: !!selectedNodeId,
  });

  // Format ReactFlow nodes & edges
  const { nodes, edges } = useMemo(() => {
    if (!graphData) return { nodes: [], edges: [] };

    // Layout in a force-like circular/grid structure for dark console style
    const nodes: Node[] = graphData.nodes.map((n, idx) => {
      const col = idx % 4;
      const row = Math.floor(idx / 4);
      return {
        id: n.id,
        data: { label: n.label, type: n.type },
        position: { x: col * 240 + 60, y: row * 130 + 60 },
        style: {
          background: "#18181b",
          color: "#e4e4e7",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: "0.5rem",
          padding: "8px 12px",
          fontSize: "12px",
          fontFamily: "var(--font-geist-mono), monospace",
          width: 200,
        },
      };
    });

    const edges: Edge[] = graphData.edges.map((e, idx) => ({
      id: `e-${idx}`,
      source: e.source,
      target: e.target,
      label: e.type,
      type: "smoothstep",
      animated: e.type === "CALLS" || e.type === "QUERIES_MODEL",
      style: { stroke: "rgba(255,255,255,0.2)", strokeWidth: 1.5 },
      labelStyle: { fill: "#71717a", fontSize: 9, fontFamily: "monospace" },
      labelBgStyle: { fill: "#0a0a0b" },
      markerEnd: { type: MarkerType.ArrowClosed, color: "#8b5cf6" },
    }));

    return { nodes, edges };
  }, [graphData]);

  return (
    <div className="flex h-[calc(100vh-3.5rem)] overflow-hidden bg-[#0a0a0b] relative">
      {/* ReactFlow Canvas */}
      <div className="flex-1 h-full relative">
        {isLoading ? (
          <div className="p-8 space-y-4">
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-[500px] w-full rounded-xl" />
          </div>
        ) : (
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodeClick={(_, node) => setSelectedNodeId(node.id)}
            fitView
            className="bg-[#0a0a0b]"
          >
            <Background color="#27272a" gap={24} size={1} />
            <Controls className="bg-zinc-900 border border-white/10 fill-zinc-300" />
            <MiniMap
              nodeColor={(n) => "#27272a"}
              maskColor="rgba(10, 10, 11, 0.8)"
              className="bg-zinc-900 border border-white/10"
            />
          </ReactFlow>
        )}
      </div>

      {/* Side Panel on Node Click */}
      {selectedNodeId && (
        <div className="w-80 border-l border-white/5 bg-[#0a0a0b] flex flex-col shrink-0 z-20 shadow-2xl animate-in slide-in-from-right duration-200">
          <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
            <span className="text-label">Node Inspector</span>
            <button
              onClick={() => setSelectedNodeId(null)}
              className="p-1 rounded hover:bg-white/5 text-zinc-500 hover:text-zinc-300 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <ScrollArea className="flex-1 p-4 space-y-4">
            {nodeDetail ? (
              <div className="space-y-4">
                {/* Node Identity */}
                <div className="card-surface p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    {getNodeIcon(nodeDetail.type)}
                    <span className="text-xs font-mono uppercase text-zinc-400">
                      {nodeDetail.type}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-zinc-100 font-mono break-all">
                    {nodeDetail.label}
                  </h3>
                  <span className="text-[10px] text-zinc-500 font-mono block">
                    ID: {nodeDetail.id}
                  </span>
                </div>

                {/* Immediate Connected Edges */}
                <div className="space-y-2">
                  <span className="text-label">Graph Connections ({nodeDetail.edges?.length || 0})</span>

                  {nodeDetail.edges?.map((edge, i) => (
                    <div
                      key={i}
                      className="card-surface p-3 flex items-center justify-between text-xs font-mono"
                    >
                      <span className="text-accent text-[11px] font-semibold">
                        {edge.type}
                      </span>
                      <span className="text-zinc-300 truncate max-w-[140px]">
                        {edge.target}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            )}
          </ScrollArea>
        </div>
      )}
    </div>
  );
}
