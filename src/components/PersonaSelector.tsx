"use client";

import { PERSONAS } from "@/app/api/blueprint/route";

const COLOR_MAP: Record<string, string> = {
  amber: "border-amber-500/40 bg-amber-950/20 text-amber-400",
  blue: "border-blue-500/40 bg-blue-950/20 text-blue-400",
  green: "border-green-500/40 bg-green-950/20 text-green-400",
  violet: "border-violet-500/40 bg-violet-950/20 text-violet-400",
  pink: "border-pink-500/40 bg-pink-950/20 text-pink-400",
};

const COLOR_ACTIVE: Record<string, string> = {
  amber: "border-amber-400 bg-amber-950/40 ring-1 ring-amber-500/30",
  blue: "border-blue-400 bg-blue-950/40 ring-1 ring-blue-500/30",
  green: "border-green-400 bg-green-950/40 ring-1 ring-green-500/30",
  violet: "border-violet-400 bg-violet-950/40 ring-1 ring-violet-500/30",
  pink: "border-pink-400 bg-pink-950/40 ring-1 ring-pink-500/30",
};

interface Props {
  selected: string[];
  onChange: (ids: string[]) => void;
}

export default function PersonaSelector({ selected, onChange }: Props) {
  const toggle = (id: string) => {
    if (selected.includes(id)) {
      if (selected.length > 2) onChange(selected.filter((s) => s !== id));
    } else {
      onChange([...selected, id]);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <label className="text-sm font-semibold text-neutral-300">
          Team Members
        </label>
        <span className="text-xs text-neutral-500">{selected.length} selected (min 2)</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
        {PERSONAS.map((persona) => {
          const isActive = selected.includes(persona.id);
          return (
            <button
              key={persona.id}
              onClick={() => toggle(persona.id)}
              className={`relative rounded-xl border p-3 text-left transition-all ${
                isActive
                  ? COLOR_ACTIVE[persona.color]
                  : "border-neutral-800 bg-neutral-900 hover:border-neutral-700"
              }`}
            >
              {isActive && (
                <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-neutral-700 flex items-center justify-center">
                  <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
              <div className="text-xl mb-1.5">{persona.emoji}</div>
              <div
                className={`text-xs font-semibold leading-tight ${
                  isActive ? COLOR_MAP[persona.color].split(" ").pop() : "text-neutral-400"
                }`}
              >
                {persona.role}
              </div>
            </button>
          );
        })}
      </div>
      <p className="text-xs text-neutral-600 mt-2">
        The Founder always leads. Select supporting team members for richer discussions.
      </p>
    </div>
  );
}
