"use client";

import { useState, useRef, useEffect } from "react";
import LLMConfigCard from "@/components/LLMConfigCard";
import PersonaSelector from "@/components/PersonaSelector";
import DiscussionPhase from "@/components/DiscussionPhase";
import BlueprintView from "@/components/BlueprintView";
import { LLMConfig, BlueprintResponse, TEAM_MEMBERS } from "@/app/api/blueprint/route";

const DEFAULT_LLM_A: LLMConfig = {
  provider: "openai",
  apiKey: "",
  model: "gpt-4o",
};

const DEFAULT_LLM_B: LLMConfig = {
  provider: "gemini",
  apiKey: "",
  model: "gemini-2.0-flash",
};

const ALL_TEAM_IDS = TEAM_MEMBERS.map((m) => m.id);

type AppState = "setup" | "running" | "done" | "error";

const EXAMPLE_IDEAS = [
  "A SaaS platform that helps remote teams track async work and reduce meeting fatigue",
  "An AI-powered personal finance app that automatically categorizes spending and suggests savings",
  "A marketplace connecting freelance designers with early-stage startups for equity-based work",
  "A B2B tool that uses AI to generate and A/B test landing page copy automatically",
];

// Which members each LLM powers
const LLM_A_MEMBERS = TEAM_MEMBERS.filter((m) => m.llmIndex === 0);
const LLM_B_MEMBERS = TEAM_MEMBERS.filter((m) => m.llmIndex === 1);

const FLOW_STEPS = [
  { emoji: "🚀", label: "Founder pitches", color: "text-amber-400" },
  { emoji: "🏗️⚡", label: "Architects debate", color: "text-blue-400" },
  { emoji: "📋🎯", label: "PMs debate scope", color: "text-violet-400" },
  { emoji: "💻🔧", label: "Devs debate timeline", color: "text-green-400" },
  { emoji: "📣✨", label: "Marketing debates GTM", color: "text-pink-400" },
  { emoji: "🔍", label: "Reality check", color: "text-orange-400" },
  { emoji: "🤝", label: "Team consensus", color: "text-teal-400" },
  { emoji: "📄", label: "Blueprint generated", color: "text-emerald-400" },
];

export default function Home() {
  const [llmA, setLlmA] = useState<LLMConfig>(DEFAULT_LLM_A);
  const [llmB, setLlmB] = useState<LLMConfig>(DEFAULT_LLM_B);
  const [idea, setIdea] = useState("");
  const [selectedTeamIds, setSelectedTeamIds] = useState<string[]>(ALL_TEAM_IDS);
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

  const isLlmAValid = llmA.apiKey.trim() && llmA.model.trim();
  const isLlmBValid = llmB.apiKey.trim() && llmB.model.trim();
  const isValid = isLlmAValid && isLlmBValid && idea.trim() && selectedTeamIds.length >= 2;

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
          llms: [
            { provider: llmA.provider, apiKey: llmA.apiKey, model: llmA.model },
            { provider: llmB.provider, apiKey: llmB.apiKey, model: llmB.model },
          ],
          idea,
          selectedTeamIds,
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
              <p className="text-xs text-neutral-500">Multi-LLM team debates your idea → consensus blueprint</p>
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
                Two AIs. One team. Real debates.
              </h2>
              <p className="text-neutral-400 max-w-2xl mx-auto text-sm leading-relaxed">
                Configure two different LLMs. Each team role has two members — one from each LLM — who debate each other with different perspectives. The Founder listens, synthesizes, and makes decisions. A Reality Checker stress-tests the plan. Everyone converges to a consensus.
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

            {/* LLM Config — two cards side by side */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-sm font-semibold text-neutral-300">Configure Your Two LLMs</p>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    LLM A and LLM B will power different team members — they&apos;ll argue against each other!
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* LLM A */}
                <LLMConfigCard
                  label="LLM A — Primary"
                  sublabel="Powers: Founder, Alex Chen, Marcus Rivera, Jordan Blake, Blake Morgan"
                  color="blue"
                  config={llmA}
                  onChange={setLlmA}
                  poweredMembers={LLM_A_MEMBERS.map((m) => ({ name: m.name, title: m.title, emoji: m.emoji }))}
                />

                {/* LLM B */}
                <LLMConfigCard
                  label="LLM B — Challenger"
                  sublabel="Powers: Nova Patel, Zara Kim, Aria Santos, Sage Williams, Dr. Sam Reed"
                  color="purple"
                  config={llmB}
                  onChange={setLlmB}
                  poweredMembers={LLM_B_MEMBERS.map((m) => ({ name: m.name, title: m.title, emoji: m.emoji }))}
                />
              </div>

              {/* Validation hints */}
              <div className="mt-3 flex flex-wrap gap-3">
                <div className={`flex items-center gap-1.5 text-xs ${isLlmAValid ? "text-emerald-400" : "text-neutral-600"}`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${isLlmAValid ? "bg-emerald-400" : "bg-neutral-700"}`} />
                  LLM A configured
                </div>
                <div className={`flex items-center gap-1.5 text-xs ${isLlmBValid ? "text-emerald-400" : "text-neutral-600"}`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${isLlmBValid ? "bg-emerald-400" : "bg-neutral-700"}`} />
                  LLM B configured
                </div>
              </div>
            </div>

            {/* Team Selector */}
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5 mb-6">
              <PersonaSelector
                selected={selectedTeamIds}
                onChange={setSelectedTeamIds}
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
                placeholder="Describe your product idea in as much detail as you want. The more context you give, the richer the debate will be..."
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
              🏭 Start Multi-LLM Team Debate
            </button>
            {!isValid && (
              <p className="text-center text-xs text-neutral-600 mt-2">
                Configure both LLMs with API keys, select team members, and describe your idea.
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
                <h3 className="font-semibold text-white mb-1">Your team is debating...</h3>
                <p className="text-sm text-neutral-500">Two LLMs are arguing across 5 phases. This may take 60–120 seconds.</p>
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
              <div className="mt-4 rounded-xl border border-neutral-800 bg-neutral-900/40 px-5 py-3 text-xs text-neutral-500 max-w-sm text-center">
                LLM A and LLM B are taking turns arguing about your idea. The Founder is listening and making decisions. Dr. Sam Reed is preparing the reality check.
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
                  Check your API keys and try again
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
                💬 Team Debates ({result.discussions.length} phases)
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
                Session complete · {result.discussions.reduce((acc, d) => acc + d.messages.length, 0)} messages across {result.discussions.length} debate phases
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
