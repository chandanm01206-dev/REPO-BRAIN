import type {
  Repo,
  FileNode,
  GraphData,
  SearchResult,
  ChatMessage,
  ImpactReport,
  RiskHotspot,
  Flow,
  AgentRun,
} from "./types";

export const MOCK_REPO: Repo = {
  id: "",
  name: "",
  github_url: "",
  branch: "",
  status: "ready",
  pipeline_stages: [],
  languages: [],
  framework: null,
  architecture: null,
  files_total: 0,
  files_analyzed: 0,
  elapsed_seconds: 0,
};

export const MOCK_REPOS: Repo[] = [];

export const MOCK_FILE_TREE: FileNode[] = [];

export const MOCK_FILE_CONTENT = "";

export const MOCK_SYMBOLS = [];

export const MOCK_GRAPH: GraphData = {
  nodes: [],
  edges: [],
};

export const MOCK_SEARCH_RESULTS: SearchResult[] = [];

export const MOCK_CHAT_MESSAGES: ChatMessage[] = [];

export const MOCK_IMPACT_REPORT: ImpactReport = {
  changed_files: [],
  blast_radius: [],
  total_score: 0,
  risk_level: "low",
};

export const MOCK_RISK_HOTSPOTS: RiskHotspot[] = [];

export const MOCK_FLOWS: Flow[] = [];

export const MOCK_AGENT_RUNS: AgentRun[] = [];
