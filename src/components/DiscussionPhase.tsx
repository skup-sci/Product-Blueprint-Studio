"use client";

import { DiscussionMessage } from "@/app/api/blueprint/route";

const COLOR_BUBBLE: Record<string, string> = {
  amber: "bg-amber-950/40 border-amber-500/20",
  blue: "bg-blue-950/40 border-blue-500/20",
  green: "bg-green-950/40 border-green-500/20",
  violet: "bg-violet-950/40 border-violet-500/20",
  pink: "bg-pink-950/40 border-pink-500/20",
};

const COLOR_NAME: Record<string, string> = {
  amber: "text-amber-400",
  blue: "text-blue-400",
  green: "text-green-400",
  violet: "text-violet-400",
  pink: "text-pink-400",
};

const COLOR_DOT: Record<string, string> = {
  amber: "bg-amber-400",
  blue: "bg-blue-400",
  green: "bg-green-400",
  violet: "bg-violet-400",
  pink: "bg-pink-400",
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
        {phaseData.messages.map((msg, i) => (
          <div key={i} className="flex gap-3">
            {/* Avatar */}
            <div className="flex-shrink-0 mt-0.5">
              <div
                className={`w-8 h-8 rounded-full border flex items-center justify-center text-sm ${COLOR_BUBBLE[msg.color]}`}
              >
                {msg.emoji}
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <div className={`w-1.5 h-1.5 rounded-full ${COLOR_DOT[msg.color]}`} />
                <span className={`text-xs font-semibold ${COLOR_NAME[msg.color]}`}>
                  {msg.role}
                </span>
              </div>
              <div
                className={`rounded-xl rounded-tl-sm border px-4 py-3 text-sm text-neutral-200 leading-relaxed ${COLOR_BUBBLE[msg.color]}`}
              >
                <div dangerouslySetInnerHTML={{ __html: parseMarkdown(msg.content) }} />
              </div>
            </div>
          </div>
        ))}

        {/* Streaming indicator */}
        {isStreaming && (
          <div className="flex gap-3">
            <div className="flex-shrink-0 mt-0.5">
              <div className="w-8 h-8 rounded-full border border-neutral-700 bg-neutral-800 flex items-center justify-center">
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
