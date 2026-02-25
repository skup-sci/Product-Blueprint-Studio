"use client";

import type { LLMConfig } from "@/app/api/blueprint/route";

export type { LLMConfig };

const PROVIDERS = [
  { value: "openai", label: "OpenAI", models: ["gpt-4.1", "gpt-4.1-mini", "gpt-4o", "gpt-4o-mini", "o4-mini", "o3", "gpt-4-turbo"] },
  { value: "anthropic", label: "Anthropic", models: ["claude-opus-4-5", "claude-sonnet-4-5", "claude-3-7-sonnet-20250219", "claude-3-5-haiku-20241022"] },
  { value: "gemini", label: "Google Gemini", models: ["gemini-2.5-pro", "gemini-2.0-flash", "gemini-2.0-flash-lite", "gemini-1.5-pro", "gemini-1.5-flash"] },
  { value: "groq", label: "Groq", models: ["llama-4-scout-17b-16e-instruct", "llama-4-maverick-17b-128e-instruct", "llama-3.3-70b-versatile", "deepseek-r1-distill-llama-70b", "llama-3.1-8b-instant"] },
  { value: "xai", label: "xAI (Grok)", models: ["grok-4-latest", "grok-4", "grok-2-vision-1212", "grok-2-1212", "grok-beta", "grok-vision-beta"] },
  { value: "openrouter", label: "OpenRouter", models: ["anthropic/claude-3.7-sonnet", "openai/gpt-4.1", "deepseek/deepseek-r1", "meta-llama/llama-4-maverick", "meta-llama/llama-3.3-70b-instruct", "mistralai/mistral-7b-instruct"] },
] as const;

const COLOR_MAP = {
  blue: {
    border: "border-blue-500/40",
    label: "text-blue-400",
    dot: "bg-blue-400",
    focus: "focus:ring-blue-500/50 focus:border-blue-500/50",
    badge: "bg-blue-500/20 text-blue-300 border-blue-500/30",
  },
  purple: {
    border: "border-purple-500/40",
    label: "text-purple-400",
    dot: "bg-purple-400",
    focus: "focus:ring-purple-500/50 focus:border-purple-500/50",
    badge: "bg-purple-500/20 text-purple-300 border-purple-500/30",
  },
  emerald: {
    border: "border-emerald-500/40",
    label: "text-emerald-400",
    dot: "bg-emerald-400",
    focus: "focus:ring-emerald-500/50 focus:border-emerald-500/50",
    badge: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  },
} as const;

interface Props {
  label: string;
  sublabel?: string;
  color: keyof typeof COLOR_MAP;
  config: LLMConfig;
  onChange: (config: LLMConfig) => void;
  /** If true, show a badge indicating this is optional */
  optional?: boolean;
  /** Members powered by this LLM */
  poweredMembers?: { name: string; title: string; emoji: string }[];
}

export default function LLMConfigCard({
  label,
  sublabel,
  color,
  config,
  onChange,
  optional,
  poweredMembers,
}: Props) {
  const colors = COLOR_MAP[color];
  const selectedProvider = PROVIDERS.find((p) => p.value === config.provider);

  const handleProviderChange = (provider: string) => {
    const prov = PROVIDERS.find((p) => p.value === provider);
    onChange({
      ...config,
      provider: provider as LLMConfig["provider"],
      model: prov?.models[0] ?? "",
    });
  };

  return (
    <div className={`rounded-2xl border ${colors.border} bg-neutral-900/80 backdrop-blur-sm p-5 flex flex-col gap-4`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`w-2.5 h-2.5 rounded-full ${colors.dot}`} />
          <span className={`font-semibold text-sm uppercase tracking-widest ${colors.label}`}>{label}</span>
        </div>
        {optional && (
          <span className={`text-xs px-2 py-0.5 rounded-full border ${colors.badge}`}>Optional</span>
        )}
      </div>

      {sublabel && (
        <p className="text-xs text-neutral-500 -mt-2">{sublabel}</p>
      )}

      {/* Powered members */}
      {poweredMembers && poweredMembers.length > 0 && (
        <div className="flex flex-wrap gap-1.5 -mt-1">
          {poweredMembers.map((m) => (
            <div
              key={m.name}
              className="flex items-center gap-1 bg-neutral-800/60 border border-neutral-700/50 rounded-lg px-2 py-1"
            >
              <span className="text-xs">{m.emoji}</span>
              <span className="text-xs text-neutral-300 font-medium">{m.name}</span>
              <span className="text-xs text-neutral-600">· {m.title}</span>
            </div>
          ))}
        </div>
      )}

      {/* Provider */}
      <div>
        <label className="block text-xs text-neutral-400 mb-1.5 font-medium">Provider</label>
        <select
          value={config.provider}
          onChange={(e) => handleProviderChange(e.target.value)}
          className={`w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:ring-1 ${colors.focus} transition`}
        >
          {PROVIDERS.map((p) => (
            <option key={p.value} value={p.value}>{p.label}</option>
          ))}
        </select>
      </div>

      {/* Model */}
      <div>
        <label className="block text-xs text-neutral-400 mb-1.5 font-medium">Model</label>
        <select
          value={selectedProvider?.models.includes(config.model as never) ? config.model : ""}
          onChange={(e) => onChange({ ...config, model: e.target.value })}
          className={`w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:ring-1 ${colors.focus} transition`}
        >
          {selectedProvider?.models.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
        <input
          type="text"
          value={config.model}
          onChange={(e) => onChange({ ...config, model: e.target.value })}
          placeholder="Or type a custom model name"
          className={`mt-2 w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white placeholder-neutral-500 outline-none focus:ring-1 ${colors.focus} transition`}
        />
      </div>

      {/* API Key */}
      <div>
        <label className="block text-xs text-neutral-400 mb-1.5 font-medium">API Key</label>
        <input
          type="password"
          value={config.apiKey}
          onChange={(e) => onChange({ ...config, apiKey: e.target.value })}
          placeholder="sk-..."
          className={`w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white placeholder-neutral-500 outline-none focus:ring-1 ${colors.focus} transition font-mono`}
        />
        <p className="text-xs text-neutral-600 mt-1">Stored in memory only — never sent to our servers.</p>
      </div>
    </div>
  );
}
