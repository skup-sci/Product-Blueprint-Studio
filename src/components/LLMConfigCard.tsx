"use client";

import { LLMConfig } from "@/app/api/debate/route";

const PROVIDERS = [
  { value: "openai", label: "OpenAI", models: ["gpt-4o", "gpt-4o-mini", "gpt-4-turbo", "gpt-3.5-turbo"] },
  { value: "anthropic", label: "Anthropic", models: ["claude-opus-4-5", "claude-sonnet-4-5", "claude-3-5-haiku-20241022"] },
  { value: "gemini", label: "Google Gemini", models: ["gemini-2.0-flash", "gemini-1.5-pro", "gemini-1.5-flash"] },
  { value: "groq", label: "Groq", models: ["llama-3.3-70b-versatile", "llama-3.1-8b-instant", "mixtral-8x7b-32768"] },
  { value: "openrouter", label: "OpenRouter", models: ["meta-llama/llama-3.3-70b-instruct", "mistralai/mistral-7b-instruct", "google/gemma-2-9b-it"] },
] as const;

interface Props {
  label: string;
  color: "blue" | "purple";
  config: LLMConfig;
  onChange: (config: LLMConfig) => void;
}

export default function LLMConfigCard({ label, color, config, onChange }: Props) {
  const borderColor = color === "blue" ? "border-blue-500/40" : "border-purple-500/40";
  const labelColor = color === "blue" ? "text-blue-400" : "text-purple-400";
  const focusRing = color === "blue" ? "focus:ring-blue-500/50 focus:border-blue-500/50" : "focus:ring-purple-500/50 focus:border-purple-500/50";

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
    <div className={`rounded-2xl border ${borderColor} bg-neutral-900/80 backdrop-blur-sm p-5 flex flex-col gap-4`}>
      <div className="flex items-center gap-2">
        <div className={`w-2.5 h-2.5 rounded-full ${color === "blue" ? "bg-blue-400" : "bg-purple-400"}`} />
        <span className={`font-semibold text-sm uppercase tracking-widest ${labelColor}`}>{label}</span>
      </div>

      {/* Name */}
      <div>
        <label className="block text-xs text-neutral-400 mb-1.5 font-medium">Display Name</label>
        <input
          type="text"
          value={config.name}
          onChange={(e) => onChange({ ...config, name: e.target.value })}
          placeholder="e.g. GPT-4o"
          className={`w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white placeholder-neutral-500 outline-none focus:ring-1 ${focusRing} transition`}
        />
      </div>

      {/* Provider */}
      <div>
        <label className="block text-xs text-neutral-400 mb-1.5 font-medium">Provider</label>
        <select
          value={config.provider}
          onChange={(e) => handleProviderChange(e.target.value)}
          className={`w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:ring-1 ${focusRing} transition`}
        >
          {PROVIDERS.map((p) => (
            <option key={p.value} value={p.value}>{p.label}</option>
          ))}
        </select>
      </div>

      {/* Model */}
      <div>
        <label className="block text-xs text-neutral-400 mb-1.5 font-medium">Model</label>
        <div className="flex gap-2">
          <select
            value={config.model}
            onChange={(e) => onChange({ ...config, model: e.target.value })}
            className={`flex-1 bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:ring-1 ${focusRing} transition`}
          >
            {selectedProvider?.models.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
        <input
          type="text"
          value={config.model}
          onChange={(e) => onChange({ ...config, model: e.target.value })}
          placeholder="Or type a custom model name"
          className={`mt-2 w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white placeholder-neutral-500 outline-none focus:ring-1 ${focusRing} transition`}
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
          className={`w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white placeholder-neutral-500 outline-none focus:ring-1 ${focusRing} transition font-mono`}
        />
        <p className="text-xs text-neutral-600 mt-1">Stored in memory only — never sent to our servers.</p>
      </div>
    </div>
  );
}
