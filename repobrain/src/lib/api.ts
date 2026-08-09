import type {
  Repo,
  FileNode,
  FileDetail,
  GraphData,
  GraphNode,
  SearchResult,
  ChatMessage,
  ImpactReport,
  RiskHotspot,
  Flow,
  AgentRun,
} from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "";

// ─── Helpers ────────────────────────────────────────────────────────────────

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`API error ${res.status}: ${await res.text()}`);
  }
  return (await res.json()) as T;
}


// ─── Repos ──────────────────────────────────────────────────────────────────

export async function listRepos(): Promise<Repo[]> {
  return apiFetch<Repo[]>("/api/repos");
}

export async function getRepo(id: string): Promise<Repo> {
  return apiFetch<Repo>(`/api/repos/${id}`);
}

export async function createRepo(data: {
  githubUrl: string;
  branch: string;
}): Promise<Repo> {
  return apiFetch<Repo>("/api/repos", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// Streaming repo analysis with real-time pipeline updates
export async function createRepoStream(
  data: { githubUrl: string; branch: string },
  onProgress: (stage: string, status: "pending" | "active" | "done", duration?: number) => void
): Promise<Repo> {
  const res = await fetch(`${API_BASE}/api/repos/stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok || !res.body) {
    throw new Error(`API error ${res.status}: ${await res.text()}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let repo: Repo | null = null;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value);
    const lines = chunk.split("\n\n");

    for (const line of lines) {
      if (!line.startsWith("data:")) continue;
      const json = line.slice(5).trim();
      if (!json) continue;

      try {
        const event = JSON.parse(json);
        if (event.type === "stage_update") {
          onProgress(event.stage, event.status, event.duration_seconds);
        } else if (event.type === "complete" && event.repo) {
          repo = event.repo;
        } else if (event.type === "error") {
          throw new Error(event.error);
        }
      } catch {
        // Ignore parse errors for incomplete chunks
      }
    }
  }

  if (!repo) {
    throw new Error("Stream completed without repo data");
  }

  return repo;
}

export async function deleteRepo(id: string): Promise<void> {
  await apiFetch(`/api/repos/${id}`, { method: "DELETE" });
}

// ─── Files ──────────────────────────────────────────────────────────────────

export async function getFiles(repoId: string): Promise<FileNode[]> {
  return apiFetch<FileNode[]>(`/api/repos/${repoId}/files`);
}

export async function getFileDetail(
  repoId: string,
  fileId: string
): Promise<FileDetail> {
  return apiFetch<FileDetail>(`/api/repos/${repoId}/files/${fileId}`);
}

// ─── Graph ──────────────────────────────────────────────────────────────────

export async function getGraph(repoId: string): Promise<GraphData> {
  return apiFetch<GraphData>(`/api/repos/${repoId}/graph`);
}

export async function getGraphNode(
  repoId: string,
  nodeId: string
): Promise<GraphNode & { edges: { type: string; target: string }[] }> {
  return apiFetch(`/api/repos/${repoId}/graph/nodes/${nodeId}`);
}

// ─── Search ─────────────────────────────────────────────────────────────────

export async function searchRepo(
  repoId: string,
  query: string
): Promise<SearchResult[]> {
  return apiFetch<SearchResult[]>(`/api/repos/${repoId}/search`, {
    method: "POST",
    body: JSON.stringify({ query }),
  });
}

// ─── Chat ───────────────────────────────────────────────────────────────────

export async function sendChatMessage(
  repoId: string,
  message: string,
  sessionId?: string
): Promise<ChatMessage[]> {
  return apiFetch<ChatMessage[]>(`/api/repos/${repoId}/chat`, {
    method: "POST",
    body: JSON.stringify({ message, sessionId }),
  });
}

export function streamChat(
  repoId: string,
  message: string,
  sessionId?: string
): EventSource | null {
  const url = `${API_BASE}/api/repos/${repoId}/chat?message=${encodeURIComponent(message)}&sessionId=${sessionId || ""}`;
  return new EventSource(url);
}

// ─── Impact ─────────────────────────────────────────────────────────────────

export async function analyzeImpact(
  repoId: string,
  data: { changedFiles?: string[]; prDiff?: string }
): Promise<ImpactReport> {
  return apiFetch<ImpactReport>(`/api/repos/${repoId}/impact`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// ─── Risk ───────────────────────────────────────────────────────────────────

export async function getRiskHotspots(repoId: string): Promise<RiskHotspot[]> {
  return apiFetch<RiskHotspot[]>(`/api/repos/${repoId}/risk`);
}

// ─── Blueprint ──────────────────────────────────────────────────────────────

export async function getBlueprint(repoId: string): Promise<string> {
  return apiFetch<string>(`/api/repos/${repoId}/blueprint`);
}

// ─── Flows ──────────────────────────────────────────────────────────────────

export async function getFlows(
  repoId: string,
  query?: string
): Promise<Flow[]> {
  const params = query ? `?query=${encodeURIComponent(query)}` : "";
  return apiFetch<Flow[]>(`/api/repos/${repoId}/flows${params}`);
}

// ─── Agents ─────────────────────────────────────────────────────────────────

export async function getAgentRuns(repoId: string): Promise<AgentRun[]> {
  return apiFetch<AgentRun[]>(`/api/repos/${repoId}/agents`);
}
