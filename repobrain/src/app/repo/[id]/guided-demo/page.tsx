"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { PlayCircle, ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const demoSteps = [
  {
    title: "1. Overview & Ingestion Stepper",
    desc: "Monitor the 6-stage distributed ingestion pipeline parsing repository ASTs and generating knowledge graph nodes.",
    target: "overview",
  },
  {
    title: "2. AST File & Symbol Inspection",
    desc: "Browse codebase files with Monaco Editor while extracting symbol definitions, line boundaries, and callers.",
    target: "files",
  },
  {
    title: "3. Interactive Knowledge Graph",
    desc: "Visualize multi-tier dependencies connecting REST endpoints, service layers, and database models.",
    target: "graph",
  },
  {
    title: "4. Ask RepoBrain RAG",
    desc: "Query repository architecture using natural language with exact source file/line citations.",
    target: "ask",
  },
  {
    title: "5. Blast Radius Analyzer",
    desc: "Evaluate PR impact scores and downstream component reachability prior to merging code.",
    target: "impact",
  },
];

export default function GuidedDemoPage() {
  const params = useParams<{ id: string }>();
  const repoId = params.id;
  const router = useRouter();

  const [activeStep, setActiveStep] = useState(0);

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <div>
        <div className="flex items-center gap-2">
          <PlayCircle className="h-5 w-5 text-accent" />
          <h1 className="text-sm font-semibold text-zinc-100">
            Scripted Guided Walkthrough
          </h1>
        </div>
        <p className="text-xs text-zinc-500 mt-1">
          Follow this step-by-step interactive tour of RepoBrain's core capabilities.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Step list */}
        <div className="space-y-2">
          {demoSteps.map((step, idx) => (
            <button
              key={idx}
              onClick={() => setActiveStep(idx)}
              className={`w-full p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                activeStep === idx
                  ? "bg-accent/20 border-accent text-zinc-100"
                  : "card-surface hover:bg-surface-hover text-zinc-400"
              }`}
            >
              <p className="text-xs font-semibold">{step.title}</p>
            </button>
          ))}
        </div>

        {/* Selected Step Detail */}
        <div className="md:col-span-2 card-surface p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <span className="text-label text-accent font-semibold">
              Step {activeStep + 1} of {demoSteps.length}
            </span>
            <h2 className="text-base font-semibold text-zinc-100">
              {demoSteps[activeStep].title}
            </h2>
            <p className="text-xs text-zinc-400 leading-relaxed">
              {demoSteps[activeStep].desc}
            </p>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-white/5">
            <Button
              variant="outline"
              size="sm"
              disabled={activeStep === 0}
              onClick={() => setActiveStep((prev) => prev - 1)}
            >
              Previous
            </Button>

            <Button
              size="sm"
              onClick={() =>
                router.push(`/repo/${repoId}/${demoSteps[activeStep].target}`)
              }
              className="gap-2"
            >
              <span>Explore Feature</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
