"use client";

import { useState, useRef, useEffect } from "react";
import LLMConfigCard from "@/components/LLMConfigCard";
import DebateMessageBubble, { DebateTypingIndicator } from "@/components/DebateMessage";
import { LLMConfig, DebateMessage } from "@/app/api/debate/route";

const DEFAULT_LLM1: LLMConfig = {
  provider: "openai",
  apiKey: "",
  model: "gpt-4o",
  name: "GPT-4o",
};

const DEFAULT_LLM2: LLMConfig = {
  provider: "anthropic",
  apiKey: "",
  model: "claude-opus-4-5",
  name: "Claude",
};

type AppState = "setup" | "debating" | "done" | "error";

export default function Home() {
  const [llm1, setLlm1] = useState<LLMConfig>(DEFAULT_LLM1);
  const [llm2, setLlm2] = useState<LLMConfig>(DEFAULT_LLM2);
  const [topic, setTopic] = useState("");
  const [rounds, setRounds] = useState(2);
  const [messages, setMessages] = useState<DebateMessage[]>([]);
  const [appState, setAppState] = useState<AppState>("setup");
  const [error, setError] = useState("");
  const [showConfig, setShowConfig] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const isValid =
    llm1.apiKey.trim() &&
    llm2.apiKey.trim() &&
    llm1.model.trim() &&
    llm2.model.trim() &&
    llm1.name.trim() &&
    llm2.name.trim() &&
    topic.trim();

  const startDebate = async () => {
    if (!isValid) return;
    setAppState("debating");
    setMessages([]);
    setError("");
    setShowConfig(false);

    try {
      const res = await fetch("/api/debate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ llm1, llm2, topic, rounds }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? "Unknown error");
      }

      setMessages(data.messages);
      setAppState("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setAppState("error");
    }
  };

  const reset = () => {
    setAppState("setup");
    setMessages([]);
    setError("");
    setShowConfig(true);
    setTopic("");
  };

  const EXAMPLE_TOPICS = [
    "Best approach to build a SaaS product from scratch in 2025",
    "Should we use microservices or a monolith for a startup?",
    "The most effective marketing strategy for a B2B product",
    "How to structure a research paper on climate change solutions",
  ];

  return (
    <main className="min-h-screen bg-neutral-950 text-white">
      {/* Header */}
      <header className="border-b border-neutral-800/60 bg-neutral-950/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <div>
              <h1 className="font-bold text-base leading-tight">LLM Debate Arena</h1>
              <p className="text-xs text-neutral-500">Two AIs debate, one consensus</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {appState !== "setup" && (
              <button
                onClick={() => setShowConfig(!showConfig)}
                className="text-xs text-neutral-400 hover:text-white border border-neutral-700 hover:border-neutral-500 rounded-lg px-3 py-1.5 transition"
              >
                {showConfig ? "Hide" : "Show"} Config
              </button>
            )}
            {(appState === "done" || appState === "error") && (
              <button
                onClick={reset}
                className="text-xs bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg px-3 py-1.5 transition"
              >
                New Debate
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Config Panel */}
        {showConfig && (
          <div className="mb-8">
            {/* Hero */}
            {appState === "setup" && (
              <div className="text-center mb-10">
                <h2 className="text-3xl font-bold mb-3 bg-gradient-to-r from-blue-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent">
                  Let two AIs debate your idea
                </h2>
                <p className="text-neutral-400 max-w-xl mx-auto text-sm leading-relaxed">
                  Configure two LLMs with your API keys, enter a topic or idea, and watch them propose, counter, and ultimately reach a consensus — perfect for product research, strategy, or brainstorming.
                </p>
              </div>
            )}

            {/* LLM Config Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <LLMConfigCard
                label="LLM 1 — Proposer"
                color="blue"
                config={llm1}
                onChange={setLlm1}
              />
              <LLMConfigCard
                label="LLM 2 — Challenger"
                color="purple"
                config={llm2}
                onChange={setLlm2}
              />
            </div>

            {/* Topic Input */}
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/80 p-5 mb-4">
              <label className="block text-sm font-semibold text-neutral-300 mb-3">
                Topic or Idea to Debate
              </label>
              <textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Best approach to build a SaaS product from scratch in 2025..."
                rows={3}
                className="w-full bg-neutral-800 border border-neutral-700 rounded-xl px-4 py-3 text-sm text-white placeholder-neutral-500 outline-none focus:ring-1 focus:ring-neutral-500 focus:border-neutral-500 transition resize-none"
              />

              {/* Example topics */}
              <div className="mt-3">
                <p className="text-xs text-neutral-600 mb-2">Try an example:</p>
                <div className="flex flex-wrap gap-2">
                  {EXAMPLE_TOPICS.map((t) => (
                    <button
                      key={t}
                      onClick={() => setTopic(t)}
                      className="text-xs text-neutral-400 hover:text-white bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 hover:border-neutral-600 rounded-lg px-3 py-1.5 transition"
                    >
                      {t.length > 50 ? t.slice(0, 50) + "…" : t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Rounds */}
              <div className="mt-4 flex items-center gap-4">
                <label className="text-xs text-neutral-400 font-medium">Debate rounds:</label>
                {[1, 2, 3].map((r) => (
                  <button
                    key={r}
                    onClick={() => setRounds(r)}
                    className={`w-8 h-8 rounded-lg text-sm font-semibold transition ${
                      rounds === r
                        ? "bg-neutral-600 text-white"
                        : "bg-neutral-800 text-neutral-400 hover:bg-neutral-700"
                    }`}
                  >
                    {r}
                  </button>
                ))}
                <span className="text-xs text-neutral-600">
                  ({rounds * 2 + 1} total messages + consensus)
                </span>
              </div>
            </div>

            {/* Start Button */}
            <button
              onClick={startDebate}
              disabled={!isValid || appState === "debating"}
              className={`w-full py-3.5 rounded-xl font-semibold text-sm transition ${
                isValid && appState !== "debating"
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-lg shadow-blue-900/20"
                  : "bg-neutral-800 text-neutral-500 cursor-not-allowed"
              }`}
            >
              {appState === "debating" ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Debate in progress...
                </span>
              ) : (
                "⚡ Start Debate"
              )}
            </button>

            {!isValid && appState === "setup" && (
              <p className="text-center text-xs text-neutral-600 mt-2">
                Fill in both API keys, models, names, and a topic to start.
              </p>
            )}
          </div>
        )}

        {/* Debate Arena */}
        {(messages.length > 0 || appState === "debating") && (
          <div>
            {/* Participants bar */}
            <div className="flex items-center justify-between mb-6 px-1">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-blue-400" />
                <span className="text-sm font-semibold text-blue-400">{llm1.name}</span>
                <span className="text-xs text-neutral-600">Proposer</span>
              </div>
              <div className="flex-1 mx-4 border-t border-dashed border-neutral-800" />
              <div className="text-xs text-neutral-500 font-medium px-3 py-1 rounded-full border border-neutral-800 bg-neutral-900">
                {topic.length > 60 ? topic.slice(0, 60) + "…" : topic}
              </div>
              <div className="flex-1 mx-4 border-t border-dashed border-neutral-800" />
              <div className="flex items-center gap-2">
                <span className="text-xs text-neutral-600">Challenger</span>
                <span className="text-sm font-semibold text-purple-400">{llm2.name}</span>
                <div className="w-2.5 h-2.5 rounded-full bg-purple-400" />
              </div>
            </div>

            {/* Messages */}
            <div className="space-y-1">
              {messages.map((msg, i) => (
                <DebateMessageBubble
                  key={i}
                  message={msg}
                  llm1Name={llm1.name}
                  llm2Name={llm2.name}
                />
              ))}

              {appState === "debating" && (
                <DebateTypingIndicator
                  name={messages.length % 2 === 0 ? llm1.name : llm2.name}
                  color={messages.length % 2 === 0 ? "blue" : "purple"}
                />
              )}
            </div>

            <div ref={bottomRef} />

            {/* Done state */}
            {appState === "done" && (
              <div className="mt-8 text-center">
                <p className="text-neutral-500 text-sm mb-4">Debate complete! The AIs have reached a consensus.</p>
                <button
                  onClick={reset}
                  className="bg-neutral-800 hover:bg-neutral-700 text-white text-sm rounded-xl px-6 py-2.5 transition"
                >
                  Start a New Debate
                </button>
              </div>
            )}
          </div>
        )}

        {/* Error state */}
        {appState === "error" && (
          <div className="rounded-2xl border border-red-500/30 bg-red-950/20 p-6 mt-4">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg className="w-3.5 h-3.5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <div>
                <p className="text-red-400 font-semibold text-sm mb-1">Debate failed</p>
                <p className="text-red-300/70 text-sm">{error}</p>
                <button
                  onClick={() => { setShowConfig(true); setAppState("setup"); }}
                  className="mt-3 text-xs text-red-400 hover:text-red-300 underline"
                >
                  Check your API keys and try again
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-neutral-800/60 mt-16 py-6">
        <p className="text-center text-xs text-neutral-700">
          LLM Debate Arena — API keys are used client-side only and never stored.
        </p>
      </footer>
    </main>
  );
}
