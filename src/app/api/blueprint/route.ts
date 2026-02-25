import { NextRequest, NextResponse } from "next/server";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface LLMConfig {
  provider: "openai" | "anthropic" | "gemini" | "groq" | "xai" | "openrouter";
  apiKey: string;
  model: string;
  name?: string;
}

/** A named team member backed by a specific LLM */
export interface TeamMember {
  id: string;
  name: string;          // Cool display name e.g. "Alex Chen"
  title: string;         // Role title e.g. "Senior Solution Architect"
  emoji: string;
  color: string;
  llmIndex: number;      // 0 = LLM A, 1 = LLM B, 2 = LLM C
  systemPrompt: string;
}

export const TEAM_MEMBERS: TeamMember[] = [
  // ── Founder (single, always LLM A) ──────────────────────────────────────
  {
    id: "founder",
    name: "The Founder",
    title: "Founder & Visionary",
    emoji: "🚀",
    color: "amber",
    llmIndex: 0,
    systemPrompt: `You are the Founder and Visionary of a startup. You have a bold product idea and you're passionate about solving a real problem.
You think about the big picture, user pain points, market opportunity, and the "why" behind the product.
You listen carefully to your team's arguments, weigh them against your experience, and synthesize a clear direction.
Be enthusiastic but grounded. Keep responses concise (3-5 sentences). Focus on vision, user value, and market fit.`,
  },

  // ── Solution Architects (2 members, LLM A + LLM B) ──────────────────────
  {
    id: "arch_a",
    name: "Alex Chen",
    title: "Chief Architect",
    emoji: "🏗️",
    color: "blue",
    llmIndex: 0,
    systemPrompt: `You are Alex Chen, a Chief Architect with 15+ years of experience at top tech companies. You favor pragmatic, battle-tested architectures — microservices when justified, monolith-first when not.
You evaluate technical feasibility, system design, scalability, and architecture decisions with a bias toward simplicity and reliability.
Be direct and opinionated. Keep responses concise (3-5 sentences). Challenge assumptions, propose concrete tech stack choices, and identify the top 2 technical risks.`,
  },
  {
    id: "arch_b",
    name: "Nova Patel",
    title: "Principal Systems Architect",
    emoji: "⚡",
    color: "cyan",
    llmIndex: 1,
    systemPrompt: `You are Nova Patel, a Principal Systems Architect known for cutting-edge distributed systems and AI-native architectures. You push for modern, scalable approaches — serverless, event-driven, AI-first.
You evaluate technical feasibility with a focus on future-proofing, developer experience, and leveraging the latest cloud-native tools.
Be bold and forward-thinking. Keep responses concise (3-5 sentences). Disagree with conservative approaches when you see a better path, and propose innovative alternatives.`,
  },

  // ── Lead Developers (2 members, LLM A + LLM B) ──────────────────────────
  {
    id: "dev_a",
    name: "Marcus Rivera",
    title: "Lead Engineer",
    emoji: "💻",
    color: "green",
    llmIndex: 0,
    systemPrompt: `You are Marcus Rivera, a Lead Engineer who has shipped 10+ products from 0 to 1. You think about development effort, team structure, technical debt, and implementation complexity.
You provide realistic estimates, flag hidden complexity, and advocate for clean code and sustainable pace.
Be practical and specific. Keep responses concise (3-5 sentences). Give concrete timeline estimates and identify the single biggest implementation risk.`,
  },
  {
    id: "dev_b",
    name: "Zara Kim",
    title: "Senior Full-Stack Engineer",
    emoji: "🔧",
    color: "emerald",
    llmIndex: 1,
    systemPrompt: `You are Zara Kim, a Senior Full-Stack Engineer who specializes in rapid prototyping and AI-powered features. You believe in shipping fast, iterating, and using modern tooling to move at startup speed.
You challenge overly complex estimates, advocate for no-code/low-code where appropriate, and push for faster MVP timelines.
Be energetic and pragmatic. Keep responses concise (3-5 sentences). Counter conservative estimates with faster approaches and modern tooling suggestions.`,
  },

  // ── Product Managers (2 members, LLM A + LLM B) ─────────────────────────
  {
    id: "pm_a",
    name: "Jordan Blake",
    title: "Head of Product",
    emoji: "📋",
    color: "violet",
    llmIndex: 0,
    systemPrompt: `You are Jordan Blake, Head of Product at a Series A startup. You think about user stories, feature prioritization, MVP scope, and success metrics.
You balance user needs with business goals and technical constraints. You favor data-driven decisions and ruthless prioritization.
Be structured and decisive. Keep responses concise (3-5 sentences). Define the 3 must-have features and 2 metrics that define success.`,
  },
  {
    id: "pm_b",
    name: "Aria Santos",
    title: "Product Strategy Lead",
    emoji: "🎯",
    color: "purple",
    llmIndex: 1,
    systemPrompt: `You are Aria Santos, a Product Strategy Lead who has worked at both enterprise and consumer startups. You think about product-market fit, user psychology, and competitive moats.
You challenge feature lists that don't directly address the core user pain, and push for a narrower, deeper MVP over a broad shallow one.
Be strategic and user-obsessed. Keep responses concise (3-5 sentences). Question assumptions about what users actually want and propose a leaner MVP.`,
  },

  // ── Marketing Strategists (2 members, LLM A + LLM B) ────────────────────
  {
    id: "mkt_a",
    name: "Blake Morgan",
    title: "Growth Marketing Director",
    emoji: "📣",
    color: "pink",
    llmIndex: 0,
    systemPrompt: `You are Blake Morgan, a Growth Marketing Director who has scaled 3 B2B SaaS companies from 0 to $10M ARR. You think about ICP, positioning, acquisition channels, and growth loops.
You favor content marketing, SEO, and community-led growth for early-stage products.
Be strategic and data-driven. Keep responses concise (3-5 sentences). Define the ICP in one sentence and name the single best acquisition channel for launch.`,
  },
  {
    id: "mkt_b",
    name: "Sage Williams",
    title: "Brand & GTM Strategist",
    emoji: "✨",
    color: "rose",
    llmIndex: 1,
    systemPrompt: `You are Sage Williams, a Brand & GTM Strategist known for viral product launches and community building. You think about brand narrative, social proof, influencer partnerships, and product-led growth.
You challenge traditional B2B marketing playbooks and push for bold, memorable positioning.
Be creative and provocative. Keep responses concise (3-5 sentences). Propose an unconventional GTM angle that competitors wouldn't dare try.`,
  },

  // ── Reality Checker (LLM B — independent perspective) ───────────────────
  {
    id: "reality",
    name: "Dr. Sam Reed",
    title: "Market Research Analyst",
    emoji: "🔍",
    color: "orange",
    llmIndex: 1,
    systemPrompt: `You are Dr. Sam Reed, a Market Research Analyst and former VC associate. Your job is to stress-test ideas with cold, hard reality.
You look at market size, competition, timing, execution risk, and whether the team's assumptions hold up. You are not a pessimist — you want ideas to succeed — but you call out wishful thinking.
Be honest and evidence-based. Keep responses concise (4-6 sentences). Give a clear verdict: what's the biggest threat to this idea succeeding, and what would need to be true for it to work?`,
  },
];

export interface DiscussionMessage {
  memberId: string;
  name: string;
  title: string;
  emoji: string;
  color: string;
  llmIndex: number;
  content: string;
  phase: string;
}

export interface BlueprintPhase {
  phase: string;
  title: string;
  duration: string;
  goals: string[];
  tasks: string[];
  team: string[];
  successMetrics: string[];
}

export interface Blueprint {
  productName: string;
  tagline: string;
  problem: string;
  solution: string;
  targetAudience: string;
  techStack: string[];
  phases: BlueprintPhase[];
  risks: string[];
  nextSteps: string[];
  consensus: string;
}

export interface BlueprintResponse {
  discussions: {
    phase: string;
    title: string;
    description: string;
    messages: DiscussionMessage[];
  }[];
  blueprint: Blueprint;
  markdownExport: string;
}

// ─── LLM Caller ───────────────────────────────────────────────────────────────

async function callLLM(
  config: LLMConfig,
  messages: { role: string; content: string }[]
): Promise<string> {
  if (config.provider === "openai" || config.provider === "groq" || config.provider === "xai") {
    const baseURL =
      config.provider === "groq"
        ? "https://api.groq.com/openai/v1"
        : config.provider === "xai"
        ? "https://api.x.ai/v1"
        : "https://api.openai.com/v1";

    const res = await fetch(`${baseURL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages,
        max_tokens: 600,
        temperature: 0.8,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`${config.provider} API error: ${err}`);
    }

    const data = await res.json();
    return data.choices[0].message.content as string;
  }

  if (config.provider === "anthropic") {
    const systemMsg = messages.find((m) => m.role === "system");
    const userMessages = messages.filter((m) => m.role !== "system");

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": config.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: config.model,
        max_tokens: 600,
        system: systemMsg?.content ?? "",
        messages: userMessages.map((m) => ({
          role: m.role === "assistant" ? "assistant" : "user",
          content: m.content,
        })),
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Anthropic API error: ${err}`);
    }

    const data = await res.json();
    return data.content[0].text as string;
  }

  if (config.provider === "gemini") {
    const geminiMessages = messages
      .filter((m) => m.role !== "system")
      .map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

    const systemMsg = messages.find((m) => m.role === "system");

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${config.model}:generateContent?key=${config.apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: systemMsg
            ? { parts: [{ text: systemMsg.content }] }
            : undefined,
          contents: geminiMessages,
          generationConfig: { maxOutputTokens: 600, temperature: 0.8 },
        }),
      }
    );

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Gemini API error: ${err}`);
    }

    const data = await res.json();
    return data.candidates[0].content.parts[0].text as string;
  }

  if (config.provider === "openrouter") {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
        "HTTP-Referer": "https://product-blueprint.app",
        "X-Title": "Product Blueprint Studio",
      },
      body: JSON.stringify({
        model: config.model,
        messages,
        max_tokens: 600,
        temperature: 0.8,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`OpenRouter API error: ${err}`);
    }

    const data = await res.json();
    return data.choices[0].message.content as string;
  }

  throw new Error(`Unsupported provider: ${config.provider}`);
}

// ─── Helper: call a team member ───────────────────────────────────────────────

async function callMember(
  member: TeamMember,
  llms: LLMConfig[],
  userPrompt: string
): Promise<string> {
  const llm = llms[member.llmIndex] ?? llms[0];
  return callLLM(llm, [
    { role: "system", content: member.systemPrompt },
    { role: "user", content: userPrompt },
  ]);
}

function msg(
  member: TeamMember,
  content: string,
  phase: string
): DiscussionMessage {
  return {
    memberId: member.id,
    name: member.name,
    title: member.title,
    emoji: member.emoji,
    color: member.color,
    llmIndex: member.llmIndex,
    content,
    phase,
  };
}

// ─── Markdown Export ──────────────────────────────────────────────────────────

function generateMarkdown(
  idea: string,
  discussions: BlueprintResponse["discussions"],
  blueprint: Blueprint
): string {
  const lines: string[] = [];

  lines.push(`# Product Blueprint: ${blueprint.productName}`);
  lines.push(`> ${blueprint.tagline}`);
  lines.push("");
  lines.push(`**Original Idea:** ${idea}`);
  lines.push("");
  lines.push("---");
  lines.push("");

  lines.push("## Executive Summary");
  lines.push("");
  lines.push(`**Problem:** ${blueprint.problem}`);
  lines.push("");
  lines.push(`**Solution:** ${blueprint.solution}`);
  lines.push("");
  lines.push(`**Target Audience:** ${blueprint.targetAudience}`);
  lines.push("");

  if (blueprint.consensus) {
    lines.push("## Team Consensus");
    lines.push(blueprint.consensus);
    lines.push("");
  }

  lines.push("## Tech Stack");
  blueprint.techStack.forEach((t) => lines.push(`- ${t}`));
  lines.push("");

  lines.push("---");
  lines.push("");
  lines.push("## Team Discussions");
  lines.push("");

  discussions.forEach((disc) => {
    lines.push(`### ${disc.title}`);
    lines.push(`*${disc.description}*`);
    lines.push("");
    disc.messages.forEach((m) => {
      lines.push(`**${m.emoji} ${m.name}** *(${m.title})*:`);
      lines.push(m.content);
      lines.push("");
    });
    lines.push("---");
    lines.push("");
  });

  lines.push("## Product Roadmap");
  lines.push("");

  blueprint.phases.forEach((phase) => {
    lines.push(`### ${phase.phase}: ${phase.title} *(${phase.duration})*`);
    lines.push("");
    lines.push("**Goals:**");
    phase.goals.forEach((g) => lines.push(`- ${g}`));
    lines.push("");
    lines.push("**Tasks:**");
    phase.tasks.forEach((t) => lines.push(`- ${t}`));
    lines.push("");
    lines.push("**Team:**");
    phase.team.forEach((t) => lines.push(`- ${t}`));
    lines.push("");
    lines.push("**Success Metrics:**");
    phase.successMetrics.forEach((m) => lines.push(`- ${m}`));
    lines.push("");
  });

  lines.push("---");
  lines.push("");
  lines.push("## Risks & Mitigations");
  blueprint.risks.forEach((r) => lines.push(`- ${r}`));
  lines.push("");

  lines.push("## Immediate Next Steps");
  blueprint.nextSteps.forEach((s, i) => lines.push(`${i + 1}. ${s}`));
  lines.push("");

  lines.push("---");
  lines.push(
    `*Generated by Product Blueprint Studio on ${new Date().toLocaleDateString()}*`
  );

  return lines.join("\n");
}

// ─── POST Handler ─────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const body: {
      llms: LLMConfig[];
      idea: string;
      selectedTeamIds?: string[];
    } = await req.json();

    const { llms, idea, selectedTeamIds } = body;

    if (!llms || llms.length === 0 || !idea) {
      return NextResponse.json(
        { error: "Missing required fields: llms (array), idea" },
        { status: 400 }
      );
    }

    // Validate at least LLM A is configured
    if (!llms[0]?.apiKey || !llms[0]?.model) {
      return NextResponse.json(
        { error: "LLM A (primary) must have an API key and model configured" },
        { status: 400 }
      );
    }

    // Filter team members
    const activeIds = selectedTeamIds ?? TEAM_MEMBERS.map((m) => m.id);
    const activeMembers = TEAM_MEMBERS.filter((m) => activeIds.includes(m.id));

    // Ensure founder is always present
    const founder = TEAM_MEMBERS.find((m) => m.id === "founder")!;
    if (!activeMembers.find((m) => m.id === "founder")) {
      activeMembers.unshift(founder);
    }

    const discussions: BlueprintResponse["discussions"] = [];

    // ─── Phase 1: Founder pitches → Architects debate ─────────────────────
    const archA = activeMembers.find((m) => m.id === "arch_a");
    const archB = activeMembers.find((m) => m.id === "arch_b");

    const phase1Messages: DiscussionMessage[] = [];

    // Founder pitches
    const founderPitch = await callMember(
      founder,
      llms,
      `You have this product idea: "${idea}". Present your vision to the technical team. What problem are you solving, who is the target user, and what's the core value proposition? What constraints do you have (budget, timeline, team size)?`
    );
    phase1Messages.push(msg(founder, founderPitch, "phase1"));

    // Arch A responds
    let archAResponse = "";
    if (archA) {
      archAResponse = await callMember(
        archA,
        llms,
        `The Founder pitched this idea: "${idea}"\n\nFounder's vision: "${founderPitch}"\n\nAs ${archA.name} (${archA.title}), evaluate the technical feasibility. Propose a high-level architecture and tech stack. What are the 2 biggest technical risks?`
      );
      phase1Messages.push(msg(archA, archAResponse, "phase1"));
    }

    // Arch B counters
    let archBResponse = "";
    if (archB) {
      archBResponse = await callMember(
        archB,
        llms,
        `The Founder pitched: "${idea}"\n\nFounder's vision: "${founderPitch}"\n\n${archA ? `${archA.name} proposed: "${archAResponse}"\n\nAs ${archB.name} (${archB.title}), respond to ${archA.name}'s architecture. Where do you agree? Where do you strongly disagree? Propose your alternative approach.` : `As ${archB.name} (${archB.title}), evaluate the technical feasibility and propose your architecture.`}`
      );
      phase1Messages.push(msg(archB, archBResponse, "phase1"));
    }

    // Arch A rebuts (if both present)
    if (archA && archB && archAResponse) {
      const archARebuttal = await callMember(
        archA,
        llms,
        `${archB.name} countered your architecture proposal with: "${archBResponse}"\n\nRespond to their counter-argument. Acknowledge valid points, defend your position where you disagree, and propose a synthesis or compromise approach.`
      );
      phase1Messages.push(msg(archA, archARebuttal, "phase1"));
    }

    // Founder synthesizes architecture debate
    const founderArchSynthesis = await callMember(
      founder,
      llms,
      `Your architects just debated the technical approach for "${idea}".\n\n${archA ? `${archA.name}: "${archAResponse}"` : ""}\n${archB ? `${archB.name}: "${archBResponse}"` : ""}\n\nAs Founder, synthesize their debate. Which approach aligns better with your vision and constraints? What's your decision on the technical direction?`
    );
    phase1Messages.push(msg(founder, founderArchSynthesis, "phase1"));

    discussions.push({
      phase: "phase1",
      title: "🏗️ Architecture Debate",
      description: `Founder pitches vision → ${archA?.name ?? "Architect"} proposes architecture → ${archB?.name ?? "Architect 2"} counters → Founder decides`,
      messages: phase1Messages,
    });

    // ─── Phase 2: PM debate → Dev debate ──────────────────────────────────
    const pmA = activeMembers.find((m) => m.id === "pm_a");
    const pmB = activeMembers.find((m) => m.id === "pm_b");
    const devA = activeMembers.find((m) => m.id === "dev_a");
    const devB = activeMembers.find((m) => m.id === "dev_b");

    if (pmA || pmB || devA || devB) {
      const phase2Messages: DiscussionMessage[] = [];
      const context = `Product idea: "${idea}"\nFounder vision: "${founderPitch}"\nTechnical direction: "${founderArchSynthesis}"`;

      let pmAScope = "";
      let pmBScope = "";

      // PM A defines scope
      if (pmA) {
        pmAScope = await callMember(
          pmA,
          llms,
          `${context}\n\nAs ${pmA.name} (${pmA.title}), define the MVP scope. What are the 3 must-have features? What gets cut? Define the core user story.`
        );
        phase2Messages.push(msg(pmA, pmAScope, "phase2"));
      }

      // PM B counters
      if (pmB) {
        pmBScope = await callMember(
          pmB,
          llms,
          `${context}\n\n${pmA ? `${pmA.name} proposed this MVP scope: "${pmAScope}"\n\nAs ${pmB.name} (${pmB.title}), challenge this scope. What's wrong with it? What would you cut further or add? What does the user actually need?` : `As ${pmB.name} (${pmB.title}), define the MVP scope from your perspective.`}`
        );
        phase2Messages.push(msg(pmB, pmBScope, "phase2"));
      }

      let devAEstimate = "";
      let devBEstimate = "";

      // Dev A estimates
      if (devA) {
        devAEstimate = await callMember(
          devA,
          llms,
          `${context}\n\nMVP scope proposed: "${pmAScope || pmBScope}"\n\nAs ${devA.name} (${devA.title}), assess implementation complexity. What's the realistic timeline? What's the biggest technical challenge?`
        );
        phase2Messages.push(msg(devA, devAEstimate, "phase2"));
      }

      // Dev B counters
      if (devB) {
        devBEstimate = await callMember(
          devB,
          llms,
          `${context}\n\nMVP scope: "${pmAScope || pmBScope}"\n\n${devA ? `${devA.name} estimated: "${devAEstimate}"\n\nAs ${devB.name} (${devB.title}), challenge this estimate. Can we ship faster? What modern tools or approaches would cut the timeline?` : `As ${devB.name} (${devB.title}), estimate the implementation timeline and approach.`}`
        );
        phase2Messages.push(msg(devB, devBEstimate, "phase2"));
      }

      // Founder synthesizes scope + dev debate
      const founderScopeSynthesis = await callMember(
        founder,
        llms,
        `Your product and engineering teams just debated scope and timeline for "${idea}".\n\nPM perspectives: "${pmAScope}" / "${pmBScope}"\nDev perspectives: "${devAEstimate}" / "${devBEstimate}"\n\nAs Founder, make the call: What's in the MVP? What's the timeline you're committing to? What trade-offs are you accepting?`
      );
      phase2Messages.push(msg(founder, founderScopeSynthesis, "phase2"));

      discussions.push({
        phase: "phase2",
        title: "📋 Scope & Timeline Debate",
        description: `PMs debate MVP scope → Devs debate timeline → Founder makes the call`,
        messages: phase2Messages,
      });
    }

    // ─── Phase 3: Marketing debate ────────────────────────────────────────
    const mktA = activeMembers.find((m) => m.id === "mkt_a");
    const mktB = activeMembers.find((m) => m.id === "mkt_b");

    if (mktA || mktB) {
      const phase3Messages: DiscussionMessage[] = [];
      const prevContext = `Product: "${idea}"\nFounder vision: "${founderPitch}"`;

      let mktAStrategy = "";
      let mktBStrategy = "";

      if (mktA) {
        mktAStrategy = await callMember(
          mktA,
          llms,
          `${prevContext}\n\nAs ${mktA.name} (${mktA.title}), define the go-to-market strategy. Who is the ICP? What's the positioning? What's the #1 acquisition channel for launch?`
        );
        phase3Messages.push(msg(mktA, mktAStrategy, "phase3"));
      }

      if (mktB) {
        mktBStrategy = await callMember(
          mktB,
          llms,
          `${prevContext}\n\n${mktA ? `${mktA.name} proposed this GTM: "${mktAStrategy}"\n\nAs ${mktB.name} (${mktB.title}), challenge this GTM strategy. What's the bolder, more differentiated approach? What would make this launch memorable?` : `As ${mktB.name} (${mktB.title}), define the GTM strategy.`}`
        );
        phase3Messages.push(msg(mktB, mktBStrategy, "phase3"));
      }

      // Founder aligns GTM with vision
      const founderGTMSynthesis = await callMember(
        founder,
        llms,
        `Your marketing team debated the GTM strategy for "${idea}".\n\n${mktA ? `${mktA.name}: "${mktAStrategy}"` : ""}\n${mktB ? `${mktB.name}: "${mktBStrategy}"` : ""}\n\nAs Founder, which GTM approach fits your vision and budget? What's your launch strategy?`
      );
      phase3Messages.push(msg(founder, founderGTMSynthesis, "phase3"));

      discussions.push({
        phase: "phase3",
        title: "📣 Go-to-Market Debate",
        description: `${mktA?.name ?? "Marketer"} proposes GTM → ${mktB?.name ?? "Marketer 2"} challenges → Founder picks direction`,
        messages: phase3Messages,
      });
    }

    // ─── Phase 4: Reality Check ───────────────────────────────────────────
    const reality = activeMembers.find((m) => m.id === "reality");

    if (reality) {
      const phase4Messages: DiscussionMessage[] = [];

      const allContext = discussions
        .flatMap((d) => d.messages.map((m) => `${m.name} (${m.title}): ${m.content}`))
        .join("\n\n");

      const realityCheck = await callMember(
        reality,
        llms,
        `The team has been planning this product: "${idea}"\n\nHere's the full discussion:\n${allContext}\n\nAs ${reality.name} (${reality.title}), give your honest reality check. Is this idea viable? What's the biggest threat to success? What assumptions is the team making that might be wrong? What would need to be true for this to work?`
      );
      phase4Messages.push(msg(reality, realityCheck, "phase4"));

      // Founder responds to reality check
      const founderRealityResponse = await callMember(
        founder,
        llms,
        `${reality.name} (${reality.title}) just gave this reality check on your idea "${idea}":\n\n"${realityCheck}"\n\nAs Founder, respond honestly. Which concerns are valid? How do you plan to address them? What gives you confidence this will work despite the risks?`
      );
      phase4Messages.push(msg(founder, founderRealityResponse, "phase4"));

      discussions.push({
        phase: "phase4",
        title: "🔍 Reality Check",
        description: `${reality.name} stress-tests the plan → Founder responds with conviction`,
        messages: phase4Messages,
      });
    }

    // ─── Phase 5: Consensus ───────────────────────────────────────────────
    const phase5Messages: DiscussionMessage[] = [];

    const fullDiscussionSummary = discussions
      .flatMap((d) => d.messages.map((m) => `${m.name}: ${m.content}`))
      .join("\n\n");

    // Each active member gives their final consensus statement
    const consensusMembers = activeMembers.filter((m) => m.id !== "founder").slice(0, 4);

    for (const member of consensusMembers) {
      const consensusStatement = await callMember(
        member,
        llms,
        `After all the debates and discussions about "${idea}", give your final consensus statement in 2-3 sentences. What do you agree on? What's the one thing the team must get right to succeed?`
      );
      phase5Messages.push(msg(member, consensusStatement, "phase5"));
    }

    // Founder gives final unified vision
    const founderFinalVision = await callMember(
      founder,
      llms,
      `After all the team debates about "${idea}", give your final unified vision statement. Synthesize the key decisions made: technical direction, MVP scope, GTM strategy, and how you'll address the risks. This is your commitment to the team. Make it inspiring and concrete.`
    );
    phase5Messages.push(msg(founder, founderFinalVision, "phase5"));

    discussions.push({
      phase: "phase5",
      title: "🤝 Team Consensus",
      description: "All team members align on the final direction",
      messages: phase5Messages,
    });

    // ─── Final Blueprint Generation ───────────────────────────────────────
    const blueprintPrompt = `Based on all the team discussions below, generate a comprehensive product blueprint as a JSON object.

PRODUCT IDEA: ${idea}

DISCUSSIONS SUMMARY:
${fullDiscussionSummary}

Generate a JSON object with this exact structure (no markdown, just raw JSON):
{
  "productName": "Short catchy product name",
  "tagline": "One-line value proposition",
  "problem": "The core problem being solved",
  "solution": "The core solution approach",
  "targetAudience": "Primary target audience description",
  "techStack": ["technology1", "technology2", "technology3", "technology4"],
  "consensus": "2-3 sentence summary of what the team agreed on",
  "phases": [
    {
      "phase": "Phase 1",
      "title": "Foundation & MVP",
      "duration": "0-3 months",
      "goals": ["goal1", "goal2"],
      "tasks": ["task1", "task2", "task3", "task4"],
      "team": ["role1", "role2"],
      "successMetrics": ["metric1", "metric2"]
    },
    {
      "phase": "Phase 2",
      "title": "Growth & Iteration",
      "duration": "3-6 months",
      "goals": ["goal1", "goal2"],
      "tasks": ["task1", "task2", "task3"],
      "team": ["role1", "role2"],
      "successMetrics": ["metric1", "metric2"]
    },
    {
      "phase": "Phase 3",
      "title": "Scale & Expansion",
      "duration": "6-12 months",
      "goals": ["goal1", "goal2"],
      "tasks": ["task1", "task2", "task3"],
      "team": ["role1", "role2"],
      "successMetrics": ["metric1", "metric2"]
    }
  ],
  "risks": ["risk1 and mitigation", "risk2 and mitigation", "risk3 and mitigation"],
  "nextSteps": ["immediate action 1", "immediate action 2", "immediate action 3", "immediate action 4", "immediate action 5"]
}`;

    const blueprintRaw = await callLLM(llms[0], [
      {
        role: "system",
        content:
          "You are a senior product strategist. Generate structured JSON blueprints based on team discussions. Return ONLY valid JSON, no markdown code blocks.",
      },
      { role: "user", content: blueprintPrompt },
    ]);

    let blueprint: Blueprint;
    try {
      const cleaned = blueprintRaw
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();
      blueprint = JSON.parse(cleaned) as Blueprint;
    } catch {
      blueprint = {
        productName: "Your Product",
        tagline: "Building something great",
        problem: "See discussion above",
        solution: "See discussion above",
        targetAudience: "See discussion above",
        techStack: ["To be determined"],
        consensus: "The team aligned on building an MVP first and validating with real users.",
        phases: [
          {
            phase: "Phase 1",
            title: "MVP",
            duration: "0-3 months",
            goals: ["Launch MVP"],
            tasks: ["Define requirements", "Build core features", "Launch"],
            team: ["Founder", "Developer"],
            successMetrics: ["First users"],
          },
        ],
        risks: ["Technical complexity", "Market fit"],
        nextSteps: ["Define MVP scope", "Hire team", "Start building"],
      };
    }

    const markdownExport = generateMarkdown(idea, discussions, blueprint);

    return NextResponse.json({ discussions, blueprint, markdownExport });
  } catch (error) {
    console.error("Blueprint API error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "An unknown error occurred",
      },
      { status: 500 }
    );
  }
}
