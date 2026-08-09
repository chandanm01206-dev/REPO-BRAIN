"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Send,
  Brain,
  FileCode,
  Network,
  Sparkles,
  Bot,
  User,
  ChevronRight,
} from "lucide-react";
import { sendChatMessage } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import type { ChatMessage } from "@/lib/types";

export default function AskRepoPage() {
  const params = useParams<{ id: string }>();
  const repoId = params.id;
  const router = useRouter();
  const queryClient = useQueryClient();

  const [inputMessage, setInputMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  // Mutation for sending chat
  const sendMutation = useMutation({
    mutationFn: (msg: string) => sendChatMessage(repoId, msg),
    onSuccess: (newMessages) => {
      setMessages(newMessages);
    },
  });

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || sendMutation.isPending) return;

    const userMsg: ChatMessage = {
      id: `usr_${Date.now()}`,
      role: "user",
      content: inputMessage,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    const prompt = inputMessage;
    setInputMessage("");

    sendMutation.mutate(prompt);
  };

  const sampleQuestions = [
    "How does user authentication work in this codebase?",
    "Which database models are touched when a user is created?",
    "If I modify lib/auth.ts, what API endpoints break?",
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)] bg-background max-w-5xl mx-auto border-x border-white/5">
      {/* Header */}
      <div className="px-6 py-3 border-b border-white/5 bg-[#0a0a0b] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-accent" />
          <span className="text-sm font-semibold text-zinc-100">
            Ask RepoBrain
          </span>
        </div>
        <span className="text-xs text-zinc-500 font-mono">
          Hybrid Search (Lexical + Vector + GraphRAG)
        </span>
      </div>

      {/* Messages Scroll Area */}
      <ScrollArea className="flex-1 p-6 space-y-6">
        {messages.length === 0 ? (
          <div className="py-12 text-center space-y-4 max-w-md mx-auto">
            <div className="w-12 h-12 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center mx-auto text-accent">
              <Brain className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-200">
                Ask anything about this repository
              </h3>
              <p className="text-xs text-zinc-500 mt-1">
                RepoBrain reasons over AST syntax, dependencies, and code graph
                connections to answer your architectural questions.
              </p>
            </div>

            <div className="pt-4 space-y-2 text-left">
              <span className="text-label block text-center mb-2">
                Suggested Questions
              </span>
              {sampleQuestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setInputMessage(q);
                  }}
                  className="w-full text-left p-3 rounded-lg border border-white/5 bg-surface hover:bg-surface-hover transition-colors text-xs text-zinc-300 flex items-center justify-between group cursor-pointer"
                >
                  <span>{q}</span>
                  <ChevronRight className="h-3.5 w-3.5 text-zinc-600 group-hover:text-accent transition-colors shrink-0" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.role === "assistant" && (
                  <div className="w-7 h-7 rounded-lg bg-accent/20 border border-accent/30 flex items-center justify-center text-accent shrink-0 mt-0.5">
                    <Bot className="h-4 w-4" />
                  </div>
                )}

                <div
                  className={`max-w-2xl rounded-xl p-4 space-y-3 ${
                    msg.role === "user"
                      ? "bg-accent/15 border border-accent/30 text-zinc-100"
                      : "card-surface text-zinc-200"
                  }`}
                >
                  <p className="text-xs leading-relaxed whitespace-pre-wrap font-sans">
                    {msg.content}
                  </p>

                  {/* Citations */}
                  {msg.citations && msg.citations.length > 0 && (
                    <div className="pt-3 border-t border-white/5 space-y-1.5">
                      <span className="text-label block">Source Citations</span>
                      <div className="flex flex-wrap gap-2">
                        {msg.citations.map((cit, i) => (
                          <div
                            key={i}
                            className="flex items-center gap-1.5 px-2 py-1 rounded bg-zinc-950 border border-white/10 text-[11px] font-mono text-zinc-300 hover:border-accent/40 transition-colors"
                          >
                            <FileCode className="h-3 w-3 text-accent" />
                            <span>
                              {cit.file_path}:L{cit.line_start}-L{cit.line_end}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Graph Refs */}
                  {msg.graph_refs && msg.graph_refs.length > 0 && (
                    <div className="pt-2 space-y-1.5">
                      <span className="text-label block">Graph Nodes</span>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.graph_refs.map((gRef) => (
                          <button
                            key={gRef.node_id}
                            onClick={() =>
                              router.push(`/repo/${repoId}/graph`)
                            }
                            className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent/20 text-accent-foreground text-[10px] font-mono border border-accent/30 hover:bg-accent/30 transition-colors cursor-pointer"
                          >
                            <Network className="h-3 w-3" />
                            <span>{gRef.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {msg.role === "user" && (
                  <div className="w-7 h-7 rounded-lg bg-zinc-800 border border-white/10 flex items-center justify-center text-zinc-300 shrink-0 mt-0.5">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            ))}

            {sendMutation.isPending && (
              <div className="flex gap-3 justify-start">
                <div className="w-7 h-7 rounded-lg bg-accent/20 border border-accent/30 flex items-center justify-center text-accent shrink-0 animate-pulse">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="card-surface p-4 w-72 space-y-3">
                  <div className="flex items-center gap-2 text-xs text-accent animate-pulse">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Analyzing repository (takes 10-15s)...</span>
                  </div>
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-3/4" />
                  <Skeleton className="h-3 w-5/6" />
                </div>
              </div>
            )}
          </div>
        )}
      </ScrollArea>

      {/* Input Form */}
      <form
        onSubmit={handleSend}
        className="p-4 border-t border-white/5 bg-[#0a0a0b] flex items-center gap-3"
      >
        <input
          type="text"
          placeholder="Ask a question about the repository architecture…"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          className="flex-1 h-10 px-4 rounded-xl bg-surface border border-border text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-accent/60 transition-colors"
        />
        <Button
          type="submit"
          size="sm"
          disabled={!inputMessage.trim() || sendMutation.isPending}
          className="h-10 px-4 rounded-xl gap-2"
        >
          <Send className="h-3.5 w-3.5" />
          <span>Ask</span>
        </Button>
      </form>
    </div>
  );
}
