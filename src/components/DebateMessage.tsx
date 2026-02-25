"use client";

import { DebateMessage } from "@/app/api/debate/route";

interface Props {
  message: DebateMessage;
  llm1Name: string;
  llm2Name: string;
}

function parseMarkdown(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/^- (.+)$/gm, '<li class="ml-4 list-disc">$1</li>')
    .replace(/\n/g, "<br />");
}

export default function DebateMessageBubble({ message, llm1Name, llm2Name }: Props) {
  const isLLM1 = message.role === "llm1";
  const isLLM2 = message.role === "llm2";
  const isConsensus = message.role === "consensus";

  if (isConsensus) {
    return (
      <div className="flex justify-center my-6">
        <div className="w-full max-w-2xl rounded-2xl border border-emerald-500/40 bg-emerald-950/30 p-6">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center">
              <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <span className="text-emerald-400 font-semibold text-sm uppercase tracking-widest">Consensus Reached</span>
          </div>
          <div
            className="text-neutral-200 text-sm leading-relaxed"
            dangerouslySetInnerHTML={{ __html: parseMarkdown(message.content) }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={`flex ${isLLM1 ? "justify-start" : "justify-end"} mb-4`}>
      <div className={`max-w-[80%] ${isLLM1 ? "order-2" : "order-1"}`}>
        {/* Header */}
        <div className={`flex items-center gap-2 mb-1.5 ${isLLM2 ? "justify-end" : ""}`}>
          <div
            className={`w-2 h-2 rounded-full ${isLLM1 ? "bg-blue-400" : "bg-purple-400"}`}
          />
          <span className={`text-xs font-semibold ${isLLM1 ? "text-blue-400" : "text-purple-400"}`}>
            {message.llmName}
          </span>
          <span className="text-xs text-neutral-600">
            {isLLM1
              ? message.round === 1
                ? "proposes"
                : "counters"
              : "challenges"}
          </span>
        </div>

        {/* Bubble */}
        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
            isLLM1
              ? "bg-blue-950/50 border border-blue-500/20 text-neutral-200 rounded-tl-sm"
              : "bg-purple-950/50 border border-purple-500/20 text-neutral-200 rounded-tr-sm"
          }`}
        >
          <div dangerouslySetInnerHTML={{ __html: parseMarkdown(message.content) }} />
        </div>
      </div>
    </div>
  );
}

export function DebateTypingIndicator({ name, color }: { name: string; color: "blue" | "purple" }) {
  const isLeft = color === "blue";
  return (
    <div className={`flex ${isLeft ? "justify-start" : "justify-end"} mb-4`}>
      <div className="max-w-[80%]">
        <div className={`flex items-center gap-2 mb-1.5 ${!isLeft ? "justify-end" : ""}`}>
          <div className={`w-2 h-2 rounded-full ${color === "blue" ? "bg-blue-400" : "bg-purple-400"}`} />
          <span className={`text-xs font-semibold ${color === "blue" ? "text-blue-400" : "text-purple-400"}`}>{name}</span>
          <span className="text-xs text-neutral-600">is thinking...</span>
        </div>
        <div
          className={`rounded-2xl px-4 py-3 ${
            color === "blue"
              ? "bg-blue-950/50 border border-blue-500/20 rounded-tl-sm"
              : "bg-purple-950/50 border border-purple-500/20 rounded-tr-sm"
          }`}
        >
          <div className="flex gap-1 items-center h-4">
            <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 animate-bounce" style={{ animationDelay: "0ms" }} />
            <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 animate-bounce" style={{ animationDelay: "150ms" }} />
            <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 animate-bounce" style={{ animationDelay: "300ms" }} />
          </div>
        </div>
      </div>
    </div>
  );
}
