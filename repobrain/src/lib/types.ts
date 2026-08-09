// ─── Enums ──────────────────────────────────────────────────────────────────

export type PipelineStageKey =
  | "queued"
  | "clone_scan"
  | "ast_discovery"
  | "semantic_enrichment"
  | "graph_generation"
  | "finalize";

export type PipelineStageStatus = "pending" | "active" | "done";

export type RepoStatus =
  | "queued"
  | "cloning"
  | "parsing"
  | "analyzing"
  | "ready"
  | "failed";

// ─── Core Models ────────────────────────────────────────────────────────────

export interface PipelineStage {
  key: PipelineStageKey;
  label: string;
  status: PipelineStageStatus;
  duration_seconds: number | null;
}

export interface LanguageEntry {
  name: string;
  percent: number;
}

export interface Repo {
  id: string;
  name: string;
  github_url: string;
  branch: string;
  status: RepoStatus;
  pipeline_stages: PipelineStage[];
  languages: LanguageEntry[];
  framework: string | null;
  architecture: string | null;
  files_total: number;
  files_analyzed: number;
  elapsed_seconds: number;
}

// ─── Graph ──────────────────────────────────────────────────────────────────

export type GraphNodeType =
  | "file"
  | "class"
  | "function"
  | "service"
  | "api_endpoint"
  | "db_model"
  | "external_dependency";

export type GraphEdgeType =
  | "IMPORTS"
  | "CALLS"
  | "EXTENDS"
  | "IMPLEMENTS"
  | "USES"
  | "DEPENDS_ON"
  | "EXPOSES_ENDPOINT"
  | "QUERIES_MODEL"
  | "TESTS"
  | "READS_ENV";

export interface GraphNode {
  id: string;
  type: GraphNodeType;
  label: string;
  metadata?: Record<string, unknown>;
}

export interface GraphEdge {
  source: string;
  target: string;
  type: GraphEdgeType;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

// ─── Files ──────────────────────────────────────────────────────────────────

export interface FileNode {
  id: string;
  name: string;
  path: string;
  type: "file" | "directory";
  language?: string;
  size?: number;
  children?: FileNode[];
}

export interface SymbolEntry {
  id: string;
  name: string;
  type: "class" | "function" | "method" | "interface" | "variable" | "import" | "export";
  line_start: number;
  line_end: number;
  dependents?: string[];
  tests?: string[];
}

export interface FileDetail {
  id: string;
  path: string;
  content: string;
  language: string;
  symbols: SymbolEntry[];
}

// ─── Search ─────────────────────────────────────────────────────────────────

export interface SearchResult {
  id: string;
  type: "file" | "symbol" | "doc";
  title: string;
  path: string;
  snippet: string;
  score: number;
  line_start?: number;
  line_end?: number;
}

// ─── Chat ───────────────────────────────────────────────────────────────────

export interface Citation {
  file_path: string;
  line_start: number;
  line_end: number;
  snippet: string;
}

export interface GraphRef {
  node_id: string;
  node_type: GraphNodeType;
  label: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
  graph_refs?: GraphRef[];
  timestamp: string;
}

export interface ChatSession {
  id: string;
  repo_id: string;
  messages: ChatMessage[];
}

// ─── Impact ─────────────────────────────────────────────────────────────────

export interface ImpactEntry {
  file_path: string;
  impact_score: number;
  reason: string;
  dependents: string[];
  services_touched: string[];
  api_boundaries: string[];
  tests_affected: string[];
}

export interface ImpactReport {
  changed_files: string[];
  blast_radius: ImpactEntry[];
  total_score: number;
  risk_level: "low" | "medium" | "high" | "critical";
}

// ─── Risk ───────────────────────────────────────────────────────────────────

export interface RiskHotspot {
  file_path: string;
  risk_score: number;
  centrality: number;
  churn: number;
  test_coverage: number;
  complexity: number;
  bug_history: number;
}

// ─── Flows ──────────────────────────────────────────────────────────────────

export interface FlowStep {
  id: string;
  label: string;
  file_path: string;
  line_start: number;
  description: string;
}

export interface Flow {
  id: string;
  name: string;
  description: string;
  steps: FlowStep[];
}

// ─── Agents ─────────────────────────────────────────────────────────────────

export interface AgentRun {
  id: string;
  agent_type: string;
  status: "running" | "completed" | "failed";
  started_at: string;
  completed_at?: string;
  result_summary?: string;
}
