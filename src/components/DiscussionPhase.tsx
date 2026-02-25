"use client";

import { DiscussionMessage } from "@/app/api/blueprint/route";

const COLOR_BUBBLE: Record<string, string> = {
  amber: "bg-amber-950/40 border-amber-500/20",
  blue: "bg-blue-950/40 border-blue-500/20",
  cyan: "bg-cyan-950/40 border-cyan-500/20",
  green: "bg-green-950/40 border-green-500/20",
  emerald: "bg-emerald-950/40 border-emerald-500/20",
  violet: "bg-violet-950/40 border-violet-500/20",
  purple: "bg-purple-950/40 border-purple-500/20",
  pink: "bg-pink-950/40 border-pink-500/20",
  rose: "bg-rose-950/40 border-rose-500/20",
  orange: "bg-orange-950/40 border-orange-500/20",
};

const COLOR_NAME: Record<string, string> = {
  amber: "text-amber-400",
  blue: "text-blue-400",
  cyan: "text-cyan-400",
  green: "text-green-400",
  emerald: "text-emerald-400",
  violet: "text-violet-400",
  purple: "text-purple-400",
  pink: "text-pink-400",
  rose: "text-rose-400",
  orange: "text-orange-400",
};

const COLOR_DOT: Record<string, string> = {
  amber: "bg-amber-400",
  blue: "bg-blue-400",
  cyan: "bg-cyan-400",
  green: "bg-green-400",
  emerald: "bg-emerald-400",
  violet: "bg-violet-400",
  purple: "bg-purple-400",
  pink: "bg-pink-400",
  rose: "bg-rose-400",
  orange: "bg-orange-400",
};

const LLM_BADGE: Record<number, string> = {
  0: "bg-blue-500/20 text-blue-300 border-blue-500/30",
  1: "bg-purple-500/20 text-purple-300 border-purple-500/30",
  2: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
};

const LLM_LABEL: Record<number, string> = {
  0: "LLM A",
  1: "LLM B",
  2: "LLM C",
};

function parseMarkdown(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/^- (.+)$/gm, '<li class="ml-4 list-disc">$1</li>')
    .replace(/\n/g, "<br />");
}

interface PhaseData {
  phase: string;
  title: string;
  description: string;
  messages: DiscussionMessage[];
}

interface Props {
  phaseData: PhaseData;
  index: number;
  isStreaming?: boolean;
}

export default function DiscussionPhase({ phaseData, index, isStreaming }: Props) {
  return (
    <div className="mb-8">
      {/* Phase header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-7 h-7 rounded-full bg-neutral-800 border border-neutral-700 flex items-center justify-center text-xs font-bold text-neutral-400">
          {index + 1}
        </div>
        <div>
          <h3 className="font-semibold text-white text-sm">{phaseData.title}</h3>
          <p className="text-xs text-neutral-500">{phaseData.description}</p>
        </div>
      </div>

      {/* Messages */}
      <div className="ml-10 space-y-3">
        {phaseData.messages.map((message, i) => (
          <div key={i} className="flex gap-3">
            {/* Avatar */}
            <div className="flex-shrink-0 mt-0.5">
              <div
                className={`w-9 h-9 rounded-full border flex items-center justify-center text-base ${COLOR_BUBBLE[message.color] ?? "bg-neutral-800 border-neutral-700"}`}
              >
                {message.emoji}
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${COLOR_DOT[message.color] ?? "bg-neutral-400"}`} />
                <span className={`text-xs font-bold ${COLOR_NAME[message.color] ?? "text-neutral-300"}`}>
                  {message.name}
                </span>
                <span className="text-xs text-neutral-600">{message.title}</span>
                <span className={`text-xs px-1.5 py-0.5 rounded border ${LLM_BADGE[message.llmIndex] ?? LLM_BADGE[0]}`}>
                  {LLM_LABEL[message.llmIndex] ?? "LLM A"}
                </span>
              </div>
              <div
                className={`rounded-xl rounded-tl-sm border px-4 py-3 text-sm text-neutral-200 leading-relaxed ${COLOR_BUBBLE[message.color] ?? "bg-neutral-800 border-neutral-700"}`}
              >
                <div dangerouslySetInnerHTML={{ __html: parseMarkdown(message.content) }} />
              </div>
            </div>
          </div>
        ))}

        {/* Streaming indicator */}
        {isStreaming && (
          <div className="flex gap-3">
            <div className="flex-shrink-0 mt-0.5">
              <div className="w-9 h-9 rounded-full border border-neutral-700 bg-neutral-800 flex items-center justify-center">
                <div className="flex gap-0.5">
                  <span className="w-1 h-1 rounded-full bg-neutral-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1 h-1 rounded-full bg-neutral-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1 h-1 rounded-full bg-neutral-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
            <div className="flex-1">
              <div className="text-xs text-neutral-500 mb-1">Team member is responding...</div>
              <div className="rounded-xl rounded-tl-sm border border-neutral-700 bg-neutral-800/50 px-4 py-3">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-neutral-500 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-neutral-500 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-neutral-500 animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
