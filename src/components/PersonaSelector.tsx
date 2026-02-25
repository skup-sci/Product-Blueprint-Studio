"use client";

import { TEAM_MEMBERS } from "@/app/api/blueprint/route";

// Group members by department
const DEPARTMENTS = [
  {
    id: "architecture",
    label: "Solution Architecture",
    emoji: "🏗️",
    memberIds: ["arch_a", "arch_b"],
    description: "Debate technical approach & stack",
  },
  {
    id: "product",
    label: "Product Management",
    emoji: "📋",
    memberIds: ["pm_a", "pm_b"],
    description: "Debate MVP scope & priorities",
  },
  {
    id: "engineering",
    label: "Engineering",
    emoji: "💻",
    memberIds: ["dev_a", "dev_b"],
    description: "Debate implementation & timeline",
  },
  {
    id: "marketing",
    label: "Marketing & GTM",
    emoji: "📣",
    memberIds: ["mkt_a", "mkt_b"],
    description: "Debate go-to-market strategy",
  },
  {
    id: "reality",
    label: "Reality Check",
    emoji: "🔍",
    memberIds: ["reality"],
    description: "Stress-test viability & assumptions",
  },
];

const COLOR_MAP: Record<string, string> = {
  amber: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  blue: "border-blue-500/40 bg-blue-500/10 text-blue-300",
  cyan: "border-cyan-500/40 bg-cyan-500/10 text-cyan-300",
  green: "border-green-500/40 bg-green-500/10 text-green-300",
  emerald: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  violet: "border-violet-500/40 bg-violet-500/10 text-violet-300",
  purple: "border-purple-500/40 bg-purple-500/10 text-purple-300",
  pink: "border-pink-500/40 bg-pink-500/10 text-pink-300",
  rose: "border-rose-500/40 bg-rose-500/10 text-rose-300",
  orange: "border-orange-500/40 bg-orange-500/10 text-orange-300",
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

interface Props {
  selected: string[];
  onChange: (ids: string[]) => void;
}

export default function PersonaSelector({ selected, onChange }: Props) {
  const toggleDepartment = (deptId: string) => {
    const dept = DEPARTMENTS.find((d) => d.id === deptId);
    if (!dept) return;

    const allSelected = dept.memberIds.every((id) => selected.includes(id));
    if (allSelected) {
      // Deselect all in dept
      onChange(selected.filter((id) => !dept.memberIds.includes(id)));
    } else {
      // Select all in dept
      const newSelected = [...selected];
      dept.memberIds.forEach((id) => {
        if (!newSelected.includes(id)) newSelected.push(id);
      });
      onChange(newSelected);
    }
  };

  const toggleMember = (memberId: string) => {
    if (memberId === "founder") return; // Founder is always included
    if (selected.includes(memberId)) {
      onChange(selected.filter((id) => id !== memberId));
    } else {
      onChange([...selected, memberId]);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-sm font-semibold text-neutral-300">Team Configuration</p>
          <p className="text-xs text-neutral-500 mt-0.5">
            Each department has 2 members powered by different LLMs — they debate each other.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onChange(TEAM_MEMBERS.map((m) => m.id))}
            className="text-xs text-neutral-400 hover:text-white bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 rounded-lg px-3 py-1.5 transition"
          >
            All
          </button>
          <button
            onClick={() => onChange(["founder"])}
            className="text-xs text-neutral-400 hover:text-white bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 rounded-lg px-3 py-1.5 transition"
          >
            Minimal
          </button>
        </div>
      </div>

      {/* Founder — always active */}
      <div className="mb-4">
        {(() => {
          const founder = TEAM_MEMBERS.find((m) => m.id === "founder")!;
          return (
            <div className="flex items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-3">
              <span className="text-xl">{founder.emoji}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold text-amber-300">{founder.name}</span>
                  <span className="text-xs text-neutral-500">{founder.title}</span>
                  <span className={`text-xs px-1.5 py-0.5 rounded border ${LLM_BADGE[founder.llmIndex]}`}>
                    {LLM_LABEL[founder.llmIndex]}
                  </span>
                </div>
                <p className="text-xs text-neutral-600 mt-0.5">Listens to all debates · Synthesizes decisions · Always active</p>
              </div>
              <div className="w-5 h-5 rounded-full bg-amber-500/30 flex items-center justify-center flex-shrink-0">
                <svg className="w-3 h-3 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Departments */}
      <div className="flex flex-col gap-3">
        {DEPARTMENTS.map((dept) => {
          const members = dept.memberIds.map((id) => TEAM_MEMBERS.find((m) => m.id === id)!).filter(Boolean);
          const allSelected = dept.memberIds.every((id) => selected.includes(id));
          const someSelected = dept.memberIds.some((id) => selected.includes(id));

          return (
            <div
              key={dept.id}
              className={`rounded-xl border transition ${
                allSelected
                  ? "border-neutral-600 bg-neutral-800/40"
                  : someSelected
                  ? "border-neutral-700/60 bg-neutral-800/20"
                  : "border-neutral-800/60 bg-neutral-900/20"
              }`}
            >
              {/* Department header */}
              <button
                onClick={() => toggleDepartment(dept.id)}
                className="w-full flex items-center gap-3 px-4 py-3 text-left"
              >
                <span className="text-base">{dept.emoji}</span>
                <div className="flex-1 min-w-0">
                  <span className={`text-sm font-medium ${allSelected ? "text-white" : "text-neutral-400"}`}>
                    {dept.label}
                  </span>
                  <span className="text-xs text-neutral-600 ml-2">{dept.description}</span>
                </div>
                <div className={`w-5 h-5 rounded border flex items-center justify-center flex-shrink-0 transition ${
                  allSelected
                    ? "bg-neutral-600 border-neutral-500"
                    : someSelected
                    ? "bg-neutral-700/50 border-neutral-600"
                    : "border-neutral-700"
                }`}>
                  {allSelected && (
                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                  {someSelected && !allSelected && (
                    <div className="w-2 h-0.5 bg-neutral-400 rounded" />
                  )}
                </div>
              </button>

              {/* Members */}
              <div className="px-4 pb-3 flex flex-col gap-2">
                {members.map((member) => {
                  const isSelected = selected.includes(member.id);
                  const colorClass = COLOR_MAP[member.color] ?? COLOR_MAP.blue;

                  return (
                    <button
                      key={member.id}
                      onClick={() => toggleMember(member.id)}
                      className={`flex items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition ${
                        isSelected
                          ? `${colorClass} opacity-100`
                          : "border-neutral-700/40 bg-neutral-800/30 text-neutral-500 opacity-60 hover:opacity-80"
                      }`}
                    >
                      <span className="text-base flex-shrink-0">{member.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold">{member.name}</span>
                          <span className="text-xs opacity-70">{member.title}</span>
                        </div>
                      </div>
                      <span className={`text-xs px-1.5 py-0.5 rounded border flex-shrink-0 ${LLM_BADGE[member.llmIndex]}`}>
                        {LLM_LABEL[member.llmIndex]}
                      </span>
                      <div className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 ${
                        isSelected ? "bg-white/20 border-white/40" : "border-neutral-600"
                      }`}>
                        {isSelected && (
                          <svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* LLM assignment legend */}
      <div className="mt-4 rounded-xl border border-neutral-800 bg-neutral-900/40 p-3">
        <p className="text-xs text-neutral-500 font-medium mb-2">LLM Assignment</p>
        <div className="flex flex-wrap gap-2">
          {[0, 1].map((idx) => {
            const members = TEAM_MEMBERS.filter((m) => m.llmIndex === idx && m.id !== "founder");
            return (
              <div key={idx} className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 ${LLM_BADGE[idx]}`}>
                <span className="text-xs font-semibold">{LLM_LABEL[idx]}</span>
                <span className="text-xs opacity-70">→</span>
                <span className="text-xs">{members.map((m) => m.name).join(", ")}</span>
              </div>
            );
          })}
        </div>
        <p className="text-xs text-neutral-600 mt-2">
          LLM A powers the &quot;A&quot; members in each team. LLM B powers the &quot;B&quot; members. Different perspectives from different models!
        </p>
      </div>
    </div>
  );
}
