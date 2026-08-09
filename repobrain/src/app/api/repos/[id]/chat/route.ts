import { NextResponse } from "next/server";
import { getRepoData } from "@/lib/server-repo";

interface OpenAIMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface ChatHistoryEntry {
  role: "user" | "assistant";
  content: string;
}

// In-memory chat sessions (per repo)
const chatSessions = new Map<string, ChatHistoryEntry[]>();

function buildRepoContext(repoId: string): string {
  const data = getRepoData(repoId);
  if (!data) return "No repository data available.";

  const repo = data.repo;
  const sections: string[] = [];

  // Repository overview
  sections.push(`## Repository: ${repo.name}`);
  sections.push(`- GitHub URL: ${repo.github_url}`);
  sections.push(`- Branch: ${repo.branch}`);
  sections.push(`- Framework: ${repo.framework || "Unknown"}`);
  sections.push(`- Architecture: ${repo.architecture || "Unknown"}`);
  sections.push(`- Total Files: ${repo.files_total}`);
  sections.push(`- Languages: ${repo.languages.map((l) => `${l.name} (${l.percent}%)`).join(", ")}`);
  sections.push("");

  // File tree
  sections.push("## File Tree");
  for (const f of data.files) {
    sections.push(`- ${f.path} (${f.language}, ${f.size} bytes)`);
  }
  sections.push("");

  // Symbols extracted from AST
  const allSymbols: { name: string; type: string; file: string; line: number }[] = [];
  for (const [fId, detail] of Object.entries(data.fileDetails)) {
    for (const sym of detail.symbols) {
      allSymbols.push({
        name: sym.name,
        type: sym.type,
        file: detail.path,
        line: sym.line_start,
      });
    }
  }

  if (allSymbols.length > 0) {
    sections.push("## Code Symbols (from AST analysis)");
    for (const sym of allSymbols.slice(0, 50)) {
      sections.push(`- ${sym.type} \`${sym.name}\` in ${sym.file}:L${sym.line}`);
    }
    sections.push("");
  }

  // Graph edges (dependencies)
  if (data.graph.edges.length > 0) {
    sections.push("## Dependency Graph");
    for (const edge of data.graph.edges.slice(0, 30)) {
      const sourceNode = data.graph.nodes.find((n) => n.id === edge.source);
      const targetNode = data.graph.nodes.find((n) => n.id === edge.target);
      if (sourceNode && targetNode) {
        sections.push(`- ${sourceNode.label} --[${edge.type}]--> ${targetNode.label}`);
      }
    }
    sections.push("");
  }

  // Risk hotspots
  if (data.risk.length > 0) {
    sections.push("## Risk Hotspots");
    for (const r of data.risk.slice(0, 10)) {
      sections.push(
        `- ${r.file_path}: risk=${r.risk_score}, complexity=${r.complexity}, coverage=${r.test_coverage}`
      );
    }
    sections.push("");
  }

  // Source code of key files (truncated)
  sections.push("## Source Code (key files)");
  const entries = Object.entries(data.fileDetails);
  // Prioritize .py, .ts, .js files; skip very large files
  const codeFiles = entries
    .filter(([, d]) => ["python", "typescript", "javascript"].includes(d.language))
    .sort((a, b) => {
      // Prioritize route/API/main files
      const priority = (path: string) => {
        if (path.includes("main")) return 0;
        if (path.includes("route") || path.includes("api")) return 1;
        if (path.includes("security") || path.includes("auth")) return 2;
        if (path.includes("database") || path.includes("db")) return 3;
        if (path.includes("model")) return 4;
        return 5;
      };
      return priority(a[1].path) - priority(b[1].path);
    });

  let totalChars = 0;
  const MAX_CONTEXT_CHARS = 10000; // Balanced context limit to avoid API token limits

  for (const [, detail] of codeFiles) {
    const content = detail.content;
    if (totalChars + content.length > MAX_CONTEXT_CHARS) {
      // Truncate to fit
      const remaining = MAX_CONTEXT_CHARS - totalChars;
      if (remaining > 200) {
        sections.push(`### ${detail.path}`);
        sections.push("```" + detail.language);
        sections.push(content.slice(0, remaining) + "\n... (truncated)");
        sections.push("```");
      }
      break;
    }
    sections.push(`### ${detail.path}`);
    sections.push("```" + detail.language);
    sections.push(content);
    sections.push("```");
    totalChars += content.length;
  }

  return sections.join("\n");
}

function extractCitations(
  response: string,
  repoId: string
): { file_path: string; line_start: number; line_end: number; snippet: string }[] {
  const data = getRepoData(repoId);
  if (!data) return [];

  const citations: { file_path: string; line_start: number; line_end: number; snippet: string }[] = [];
  const filePaths = data.files.map((f) => f.path);

  // Find file paths mentioned in the response
  for (const fp of filePaths) {
    const fileName = fp.split("/").pop() || fp;
    if (response.includes(fp) || response.includes(fileName)) {
      // Try to find line references like :L12, :line 12, L12-L20
      const lineMatch = response.match(
        new RegExp(`(?:${fp.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}|${fileName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})(?::?L?(\\d+)(?:[–-]L?(\\d+))?)?`)
      );
      const lineStart = lineMatch?.[1] ? parseInt(lineMatch[1]) : 1;
      const lineEnd = lineMatch?.[2] ? parseInt(lineMatch[2]) : Math.min(lineStart + 10, 50);

      // Get a snippet from the actual file content
      const fileDetail = Object.values(data.fileDetails).find((d) => d.path === fp);
      let snippet = `// ${fp}`;
      if (fileDetail) {
        const lines = fileDetail.content.split("\n");
        snippet = lines.slice(Math.max(0, lineStart - 1), lineEnd).join("\n").slice(0, 200);
      }

      citations.push({ file_path: fp, line_start: lineStart, line_end: lineEnd, snippet });
    }
  }

  return citations.slice(0, 5); // Cap at 5 citations
}

function extractGraphRefs(
  response: string,
  repoId: string
): { node_id: string; node_type: string; label: string }[] {
  const data = getRepoData(repoId);
  if (!data) return [];

  const refs: { node_id: string; node_type: string; label: string }[] = [];

  for (const node of data.graph.nodes) {
    const label = node.label.split("/").pop() || node.label;
    if (response.includes(node.label) || response.includes(label)) {
      refs.push({ node_id: node.id, node_type: node.type, label: node.label });
    }
  }

  return refs.slice(0, 5);
}

async function callAI(messages: OpenAIMessage[]): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  const apiBase = process.env.OPENAI_API_BASE || "https://integrate.api.nvidia.com/v1";
  const model = process.env.AI_MODEL || "deepseek-ai/deepseek-v4-pro";

  if (!apiKey) {
    return "⚠️ No AI API key configured. Please set `OPENAI_API_KEY` in `.env.local` to enable AI-powered answers. I can still show you the repository structure and analysis data.";
  }

  try {
    const res = await fetch(`${apiBase}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        max_tokens: 2048,
        temperature: 0.3,
        stream: false,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("AI API error:", res.status, errText);
      return `⚠️ AI service returned an error (${res.status}). Falling back to repository analysis summary.\n\nPlease check your API key and model configuration.`;
    }

    const data = await res.json();
    return data.choices?.[0]?.message?.content || "I couldn't generate a response. Please try again.";
  } catch (err) {
    console.error("AI API call failed:", err);
    return "⚠️ Failed to connect to AI service. Please check your network connection and API configuration.";
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const userMessage = body.message || "Explain the architecture";
  const sessionId = body.sessionId || id;

  const data = getRepoData(id);
  if (!data) {
    return NextResponse.json(
      { error: "Repository not found. Please analyze a repository first." },
      { status: 404 }
    );
  }

  // Get or create chat history
  let history = chatSessions.get(sessionId) || [];

  // Build the system prompt with full repo context
  const repoContext = buildRepoContext(id);
  const systemPrompt = `You are RepoBrain AI, an expert code intelligence assistant. You have deep knowledge of the following repository which has been analyzed using AST parsing, dependency graph analysis, and code scanning.

${repoContext}

## Your Capabilities
- You can explain the architecture, code structure, and design patterns used in this repository.
- You can trace execution flows (e.g., "What happens when a user logs in?").
- You can identify dependencies between files and modules.
- You can explain what specific functions, classes, or modules do based on their actual source code.
- You can assess risk areas, complexity hotspots, and testing gaps.
- You can suggest improvements and refactoring opportunities.

## Response Guidelines
- Reference specific files and line numbers when discussing code (e.g., \`app/main.py:L12\`).
- Be precise and technical — you have access to the actual source code, not just metadata.
- Use markdown formatting for readability (bold, code blocks, bullet points).
- When explaining execution flows, trace through the actual function calls in the code.
- Keep responses focused and actionable. Don't pad with generic advice.
- If you don't know something specific about the code, say so — don't hallucinate.`;

  // Build messages array for the AI
  const aiMessages: OpenAIMessage[] = [{ role: "system", content: systemPrompt }];

  // Add conversation history (last 10 exchanges to stay within context limits)
  const recentHistory = history.slice(-20);
  for (const entry of recentHistory) {
    aiMessages.push({ role: entry.role, content: entry.content });
  }

  // Add the new user message
  aiMessages.push({ role: "user", content: userMessage });

  // Call the AI
  const aiResponse = await callAI(aiMessages);

  // Update history
  history.push({ role: "user", content: userMessage });
  history.push({ role: "assistant", content: aiResponse });
  chatSessions.set(sessionId, history);

  // Extract citations and graph refs from the AI response
  const citations = extractCitations(aiResponse, id);
  const graphRefs = extractGraphRefs(aiResponse, id);

  const now = new Date().toISOString();

  // Return the full message history
  const responseMessages = history.map((entry, idx) => ({
    id: `msg_${sessionId}_${idx}`,
    role: entry.role,
    content: entry.content,
    ...(entry.role === "assistant" ? { citations: idx === history.length - 1 ? citations : [], graph_refs: idx === history.length - 1 ? graphRefs : [] } : {}),
    timestamp: now,
  }));

  return NextResponse.json(responseMessages);
}
