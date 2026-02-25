"use client";

import { useState, useRef, useEffect } from "react";
import LLMConfigCard from "@/components/LLMConfigCard";
import PersonaSelector from "@/components/PersonaSelector";
import DiscussionPhase from "@/components/DiscussionPhase";
import BlueprintView from "@/components/BlueprintView";
import { LLMConfig } from "@/app/api/debate/route";
import { BlueprintResponse } from "@/app/api/blueprint/route";

const DEFAULT_LLM: LLMConfig = {
  provider: "openai",
  apiKey: "",
  model: "gpt-4o",
  name: "GPT-4o",
};

const ALL_PERSONA_IDS = ["founder", "solution_architect", "lead_dev", "product_manager", "marketing"];

type AppState = "setup" | "running" | "done" | "error";

const EXAMPLE_IDEAS = [
  "A SaaS platform that helps remote teams track async work and reduce meeting fatigue",
  "An AI-powered personal finance app that automatically categorizes spending and suggests savings",
  "A marketplace connecting freelance designers with early-stage startups for equity-based work",
  "A B2B tool that uses AI to generate and A/B test landing page copy automatically",
];

const FLOW_STEPS = [
  { emoji: "🚀", label: "Founder pitches vision", color: "text-amber-400" },
  { emoji: "🏗️", label: "Architect evaluates tech", color: "text-blue-400" },
  { emoji: "📋", label: "PM defines MVP scope", color: "text-violet-400" },
  { emoji: "💻", label: "Dev estimates effort", color: "text-green-400" },
  { emoji: "📣", label: "Marketing plans GTM", color: "text-pink-400" },
  { emoji: "📄", label: "Blueprint generated", color: "text-emerald-400" },
];

export default function Home() {
  const [llm, setLlm] = useState<LLMConfig>(DEFAULT_LLM);
  const [idea, setIdea] = useState("");
  const [selectedPersonas, setSelectedPersonas] = useState<string[]>(ALL_PERSONA_IDS);
  const [appState, setAppState] = useState<AppState>("setup");
  const [result, setResult] = useState<BlueprintResponse | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"discussions" | "blueprint">("discussions");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (appState === "running") {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [appState]);

  const isValid = llm.apiKey.trim() && llm.model.trim() && idea.trim() && selectedPersonas.length >= 2;

  const startSession = async () => {
    if (!isValid) return;
    setAppState("running");
    setResult(null);
    setError("");

    try {
      const res = await fetch("/api/blueprint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          llm: { provider: llm.provider, apiKey: llm.apiKey, model: llm.model },
          idea,
          selectedPersonas,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? "Unknown error");
      }

      setResult(data as BlueprintResponse);
      setAppState("done");
      setActiveTab("discussions");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setAppState("error");
    }
  };

  const reset = () => {
    setAppState("setup");
    setResult(null);
    setError("");
    setIdea("");
    setCopied(false);
  };

  const handleExportMarkdown = () => {
    if (!result) return;
    const blob = new Blob([result.markdownExport], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `blueprint-${result.blueprint.productName.toLowerCase().replace(/\s+/g, "-")}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyMarkdown = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result.markdownExport);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="min-h-screen bg-neutral-950 text-white">
      {/* Header */}
      <header className="border-b border-neutral-800/60 bg-neutral-950/90 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 via-violet-500 to-emerald-500 flex items-center justify-center text-sm">
              🏭
            </div>
            <div>
              <h1 className="font-bold text-base leading-tight">Product Blueprint Studio</h1>
              <p className="text-xs text-neutral-500">AI team simulates your product planning</p>
            </div>
          </div>
          {(appState === "done" || appState === "error") && (
            <button
              onClick={reset}
              className="text-xs bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg px-3 py-1.5 transition"
            >
              New Session
            </button>
          )}
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Setup Panel */}
        {appState === "setup" && (
          <div>
            {/* Hero */}
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold mb-3 bg-gradient-to-r from-amber-400 via-violet-400 to-emerald-400 bg-clip-text text-transparent">
                Simulate your product team
              </h2>
              <p className="text-neutral-400 max-w-2xl mx-auto text-sm leading-relaxed">
                Describe your idea. An AI-powered team of Founder, Solution Architect, Lead Developer, Product Manager, and Marketing Strategist will discuss it — just like a real product planning session — and produce a detailed blueprint with phases, tasks, and a roadmap.
              </p>
            </div>

            {/* Flow preview */}
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/40 p-5 mb-8">
              <p className="text-xs text-neutral-500 font-medium uppercase tracking-wide mb-4">How it works</p>
              <div className="flex flex-wrap items-center gap-2">
                {FLOW_STEPS.map((step, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 bg-neutral-800/60 rounded-lg px-3 py-1.5">
                      <span className="text-sm">{step.emoji}</span>
                      <span className={`text-xs font-medium ${step.color}`}>{step.label}</span>
                    </div>
                    {i < FLOW_STEPS.length - 1 && (
                      <svg className="w-3 h-3 text-neutral-700 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* LLM Config */}
            <div className="mb-6">
              <p className="text-sm font-semibold text-neutral-300 mb-3">LLM Configuration</p>
              <p className="text-xs text-neutral-500 mb-4">One LLM plays all roles — it adapts its persona based on the role it&apos;s playing.</p>
              <div className="max-w-md">
                <LLMConfigCard
                  label="AI Model"
                  color="blue"
                  config={llm}
                  onChange={setLlm}
                />
              </div>
            </div>

            {/* Persona Selector */}
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5 mb-6">
              <PersonaSelector
                selected={selectedPersonas}
                onChange={setSelectedPersonas}
              />
            </div>

            {/* Idea Input */}
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5 mb-6">
              <label className="block text-sm font-semibold text-neutral-300 mb-3">
                Your Product Idea
              </label>
              <textarea
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                placeholder="Describe your product idea in as much detail as you want. The more context you give, the richer the discussion will be..."
                rows={4}
                className="w-full bg-neutral-800 border border-neutral-700 rounded-xl px-4 py-3 text-sm text-white placeholder-neutral-500 outline-none focus:ring-1 focus:ring-neutral-500 focus:border-neutral-500 transition resize-none"
              />

              {/* Examples */}
              <div className="mt-3">
                <p className="text-xs text-neutral-600 mb-2">Try an example:</p>
                <div className="flex flex-col gap-1.5">
                  {EXAMPLE_IDEAS.map((ex) => (
                    <button
                      key={ex}
                      onClick={() => setIdea(ex)}
                      className="text-left text-xs text-neutral-400 hover:text-white bg-neutral-800/60 hover:bg-neutral-800 border border-neutral-700/60 hover:border-neutral-600 rounded-lg px-3 py-2 transition"
                    >
                      {ex}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Start Button */}
            <button
              onClick={startSession}
              disabled={!isValid}
              className={`w-full py-4 rounded-xl font-semibold text-sm transition ${
                isValid
                  ? "bg-gradient-to-r from-amber-600 via-violet-600 to-emerald-600 hover:from-amber-500 hover:via-violet-500 hover:to-emerald-500 text-white shadow-lg"
                  : "bg-neutral-800 text-neutral-500 cursor-not-allowed"
              }`}
            >
              🏭 Start Product Planning Session
            </button>
            {!isValid && (
              <p className="text-center text-xs text-neutral-600 mt-2">
                Add your API key, select at least 2 team members, and describe your idea.
              </p>
            )}
          </div>
        )}

        {/* Running State */}
        {appState === "running" && (
          <div className="text-center py-20">
            <div className="inline-flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 via-violet-500 to-emerald-500 flex items-center justify-center text-2xl animate-pulse">
                🏭
              </div>
              <div>
                <h3 className="font-semibold text-white mb-1">Your team is in session...</h3>
                <p className="text-sm text-neutral-500">The AI team is discussing your idea. This may take 30–90 seconds.</p>
              </div>
              <div className="flex gap-2 mt-2">
                {FLOW_STEPS.map((step, i) => (
                  <div
                    key={i}
                    className="w-2 h-2 rounded-full bg-neutral-700 animate-pulse"
                    style={{ animationDelay: `${i * 200}ms` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Error State */}
        {appState === "error" && (
          <div className="rounded-2xl border border-red-500/30 bg-red-950/20 p-6 mt-4">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg className="w-3.5 h-3.5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <div>
                <p className="text-red-400 font-semibold text-sm mb-1">Session failed</p>
                <p className="text-red-300/70 text-sm">{error}</p>
                <button
                  onClick={reset}
                  className="mt-3 text-xs text-red-400 hover:text-red-300 underline"
                >
                  Check your API key and try again
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        {appState === "done" && result && (
          <div>
            {/* Idea recap */}
            <div className="rounded-xl border border-neutral-800 bg-neutral-900/40 px-4 py-3 mb-6 flex items-start gap-3">
              <span className="text-lg flex-shrink-0">💡</span>
              <div>
                <p className="text-xs text-neutral-500 font-medium mb-0.5">Your idea</p>
                <p className="text-sm text-neutral-300">{idea}</p>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 mb-6 bg-neutral-900/60 rounded-xl p-1 border border-neutral-800">
              <button
                onClick={() => setActiveTab("discussions")}
                className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition ${
                  activeTab === "discussions"
                    ? "bg-neutral-700 text-white"
                    : "text-neutral-500 hover:text-neutral-300"
                }`}
              >
                💬 Team Discussions ({result.discussions.length} phases)
              </button>
              <button
                onClick={() => setActiveTab("blueprint")}
                className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition ${
                  activeTab === "blueprint"
                    ? "bg-neutral-700 text-white"
                    : "text-neutral-500 hover:text-neutral-300"
                }`}
              >
                📄 Product Blueprint
              </button>
            </div>

            {/* Discussions Tab */}
            {activeTab === "discussions" && (
              <div>
                {result.discussions.map((disc, i) => (
                  <DiscussionPhase key={i} phaseData={disc} index={i} />
                ))}
                <div className="mt-6 text-center">
                  <button
                    onClick={() => setActiveTab("blueprint")}
                    className="bg-gradient-to-r from-amber-600 via-violet-600 to-emerald-600 hover:from-amber-500 hover:via-violet-500 hover:to-emerald-500 text-white text-sm rounded-xl px-6 py-3 transition font-medium"
                  >
                    View Product Blueprint →
                  </button>
                </div>
              </div>
            )}

            {/* Blueprint Tab */}
            {activeTab === "blueprint" && (
              <BlueprintView
                blueprint={result.blueprint}
                onExportMarkdown={handleExportMarkdown}
                onExportCopy={handleCopyMarkdown}
                copied={copied}
              />
            )}

            <div ref={bottomRef} />

            {/* Bottom actions */}
            <div className="mt-10 pt-6 border-t border-neutral-800 flex items-center justify-between flex-wrap gap-4">
              <p className="text-xs text-neutral-600">
                Session complete · {result.discussions.reduce((acc, d) => acc + d.messages.length, 0)} messages across {result.discussions.length} discussion phases
              </p>
              <button
                onClick={reset}
                className="text-sm bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl px-5 py-2.5 transition"
              >
                Start New Session
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-neutral-800/60 mt-16 py-6">
        <p className="text-center text-xs text-neutral-700">
          Product Blueprint Studio — API keys are used client-side only and never stored.
        </p>
      </footer>
    </main>
  );
}
