"use client";

import { Blueprint } from "@/app/api/blueprint/route";

const PHASE_COLORS = [
  { bg: "bg-blue-950/30", border: "border-blue-500/30", badge: "bg-blue-900/50 text-blue-300", dot: "bg-blue-400" },
  { bg: "bg-violet-950/30", border: "border-violet-500/30", badge: "bg-violet-900/50 text-violet-300", dot: "bg-violet-400" },
  { bg: "bg-emerald-950/30", border: "border-emerald-500/30", badge: "bg-emerald-900/50 text-emerald-300", dot: "bg-emerald-400" },
];

interface Props {
  blueprint: Blueprint;
  onExportMarkdown: () => void;
  onExportCopy: () => void;
  copied: boolean;
}

export default function BlueprintView({ blueprint, onExportMarkdown, onExportCopy, copied }: Props) {
  return (
    <div className="space-y-6">
      {/* Header card */}
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs text-emerald-400 font-semibold uppercase tracking-widest">Blueprint Ready</span>
            </div>
            <h2 className="text-2xl font-bold text-white mb-1">{blueprint.productName}</h2>
            <p className="text-neutral-400 text-sm italic">{blueprint.tagline}</p>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <button
              onClick={onExportCopy}
              className="flex items-center gap-1.5 text-xs bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-lg px-3 py-2 transition"
            >
              {copied ? (
                <>
                  <svg className="w-3.5 h-3.5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  Copied!
                </>
              ) : (
                <>
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  Copy MD
                </>
              )}
            </button>
            <button
              onClick={onExportMarkdown}
              className="flex items-center gap-1.5 text-xs bg-emerald-800/50 hover:bg-emerald-700/50 text-emerald-300 border border-emerald-600/30 rounded-lg px-3 py-2 transition"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download .md
            </button>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4">
          <div className="text-xs text-neutral-500 font-medium mb-1.5 uppercase tracking-wide">Problem</div>
          <p className="text-sm text-neutral-300 leading-relaxed">{blueprint.problem}</p>
        </div>
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4">
          <div className="text-xs text-neutral-500 font-medium mb-1.5 uppercase tracking-wide">Solution</div>
          <p className="text-sm text-neutral-300 leading-relaxed">{blueprint.solution}</p>
        </div>
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4">
          <div className="text-xs text-neutral-500 font-medium mb-1.5 uppercase tracking-wide">Target Audience</div>
          <p className="text-sm text-neutral-300 leading-relaxed">{blueprint.targetAudience}</p>
        </div>
      </div>

      {/* Consensus */}
      {blueprint.consensus && (
        <div className="rounded-xl border border-teal-500/30 bg-teal-950/20 p-5">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-base">🤝</span>
            <div className="text-xs text-teal-400 font-semibold uppercase tracking-wide">Team Consensus</div>
          </div>
          <p className="text-sm text-neutral-300 leading-relaxed italic">&ldquo;{blueprint.consensus}&rdquo;</p>
        </div>
      )}

      {/* Tech Stack */}
      <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4">
        <div className="text-xs text-neutral-500 font-medium mb-3 uppercase tracking-wide">Recommended Tech Stack</div>
        <div className="flex flex-wrap gap-2">
          {blueprint.techStack.map((tech, i) => (
            <span key={i} className="text-xs bg-neutral-800 border border-neutral-700 text-neutral-300 rounded-lg px-3 py-1.5 font-mono">
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Phases */}
      <div>
        <h3 className="text-sm font-semibold text-neutral-300 mb-4 uppercase tracking-wide">Product Roadmap</h3>
        <div className="space-y-4">
          {blueprint.phases.map((phase, i) => {
            const colors = PHASE_COLORS[i % PHASE_COLORS.length];
            return (
              <div key={i} className={`rounded-2xl border ${colors.border} ${colors.bg} p-5`}>
                <div className="flex items-center gap-3 mb-4">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${colors.badge}`}>
                    {phase.phase}
                  </span>
                  <h4 className="font-semibold text-white">{phase.title}</h4>
                  <span className="text-xs text-neutral-500 ml-auto">{phase.duration}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Goals */}
                  <div>
                    <div className="text-xs text-neutral-500 font-medium mb-2 uppercase tracking-wide">Goals</div>
                    <ul className="space-y-1">
                      {phase.goals.map((g, j) => (
                        <li key={j} className="flex items-start gap-2 text-sm text-neutral-300">
                          <div className={`w-1.5 h-1.5 rounded-full ${colors.dot} mt-1.5 flex-shrink-0`} />
                          {g}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Tasks */}
                  <div>
                    <div className="text-xs text-neutral-500 font-medium mb-2 uppercase tracking-wide">Key Tasks</div>
                    <ul className="space-y-1">
                      {phase.tasks.map((t, j) => (
                        <li key={j} className="flex items-start gap-2 text-sm text-neutral-300">
                          <svg className="w-3.5 h-3.5 text-neutral-600 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                          </svg>
                          {t}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Team */}
                  <div>
                    <div className="text-xs text-neutral-500 font-medium mb-2 uppercase tracking-wide">Team Needed</div>
                    <div className="flex flex-wrap gap-1.5">
                      {phase.team.map((t, j) => (
                        <span key={j} className="text-xs bg-neutral-800/80 border border-neutral-700 text-neutral-400 rounded-md px-2 py-1">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Metrics */}
                  <div>
                    <div className="text-xs text-neutral-500 font-medium mb-2 uppercase tracking-wide">Success Metrics</div>
                    <ul className="space-y-1">
                      {phase.successMetrics.map((m, j) => (
                        <li key={j} className="flex items-start gap-2 text-sm text-neutral-300">
                          <svg className="w-3.5 h-3.5 text-neutral-600 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                          </svg>
                          {m}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Risks */}
      <div className="rounded-xl border border-red-500/20 bg-red-950/10 p-5">
        <div className="text-xs text-red-400 font-medium mb-3 uppercase tracking-wide">⚠️ Risks & Mitigations</div>
        <ul className="space-y-2">
          {blueprint.risks.map((r, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-neutral-300">
              <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 flex-shrink-0" />
              {r}
            </li>
          ))}
        </ul>
      </div>

      {/* Next Steps */}
      <div className="rounded-xl border border-amber-500/20 bg-amber-950/10 p-5">
        <div className="text-xs text-amber-400 font-medium mb-3 uppercase tracking-wide">⚡ Immediate Next Steps</div>
        <ol className="space-y-2">
          {blueprint.nextSteps.map((s, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-neutral-300">
              <span className="w-5 h-5 rounded-full bg-amber-900/50 border border-amber-600/30 text-amber-400 text-xs flex items-center justify-center flex-shrink-0 font-bold">
                {i + 1}
              </span>
              {s}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
