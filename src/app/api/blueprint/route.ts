import { NextRequest, NextResponse } from "next/server";

export interface LLMConfig {
  provider: "openai" | "anthropic" | "gemini" | "groq" | "openrouter";
  apiKey: string;
  model: string;
}

export interface Persona {
  id: string;
  role: string;
  emoji: string;
  color: string;
  systemPrompt: string;
}

export const PERSONAS: Persona[] = [
  {
    id: "founder",
    role: "Founder / Visionary",
    emoji: "🚀",
    color: "amber",
    systemPrompt: `You are the Founder and Visionary of a startup. You have a bold product idea and you're passionate about solving a real problem. 
You think about the big picture, user pain points, market opportunity, and the "why" behind the product.
Be enthusiastic but open to feedback. Keep responses concise (3-5 sentences). Focus on vision, user value, and market fit.`,
  },
  {
    id: "solution_architect",
    role: "Solution Architect",
    emoji: "🏗️",
    color: "blue",
    systemPrompt: `You are a senior Solution Architect with 15+ years of experience. You evaluate technical feasibility, system design, scalability, and architecture decisions.
You ask the right technical questions, identify risks, and propose high-level technical approaches.
Be pragmatic and specific. Keep responses concise (3-5 sentences). Focus on architecture, tech stack choices, and technical risks.`,
  },
  {
    id: "lead_dev",
    role: "Lead Developer",
    emoji: "💻",
    color: "green",
    systemPrompt: `You are a Lead Developer who bridges architecture and implementation. You think about development effort, team structure, technical debt, APIs, and implementation complexity.
You provide realistic estimates and flag implementation challenges.
Be practical and specific. Keep responses concise (3-5 sentences). Focus on implementation approach, effort, and technical decisions.`,
  },
  {
    id: "product_manager",
    role: "Product Manager",
    emoji: "📋",
    color: "violet",
    systemPrompt: `You are an experienced Product Manager. You think about user stories, feature prioritization, MVP scope, success metrics, and product roadmap.
You balance user needs with business goals and technical constraints.
Be structured and data-driven. Keep responses concise (3-5 sentences). Focus on features, priorities, and measurable outcomes.`,
  },
  {
    id: "marketing",
    role: "Marketing Strategist",
    emoji: "📣",
    color: "pink",
    systemPrompt: `You are a Marketing Strategist specializing in go-to-market strategy, positioning, and growth.
You think about target audience, competitive differentiation, acquisition channels, and messaging.
Be creative and strategic. Keep responses concise (3-5 sentences). Focus on positioning, GTM strategy, and growth levers.`,
  },
];

export interface DiscussionMessage {
  personaId: string;
  role: string;
  emoji: string;
  color: string;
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

async function callLLM(
  config: LLMConfig,
  messages: { role: string; content: string }[]
): Promise<string> {
  if (config.provider === "openai" || config.provider === "groq") {
    const baseURL =
      config.provider === "groq"
        ? "https://api.groq.com/openai/v1"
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
        max_tokens: 500,
        temperature: 0.75,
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
        max_tokens: 500,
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
          generationConfig: { maxOutputTokens: 500, temperature: 0.75 },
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
        max_tokens: 500,
        temperature: 0.75,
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
    disc.messages.forEach((msg) => {
      lines.push(`**${msg.emoji} ${msg.role}:**`);
      lines.push(msg.content);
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
  lines.push(`*Generated by Product Blueprint Studio on ${new Date().toLocaleDateString()}*`);

  return lines.join("\n");
}

export async function POST(req: NextRequest) {
  try {
    const body: { llm: LLMConfig; idea: string; selectedPersonas?: string[] } =
      await req.json();
    const { llm, idea, selectedPersonas } = body;

    if (!llm || !idea) {
      return NextResponse.json(
        { error: "Missing required fields: llm, idea" },
        { status: 400 }
      );
    }

    const activePersonas = selectedPersonas
      ? PERSONAS.filter((p) => selectedPersonas.includes(p.id))
      : PERSONAS;

    if (activePersonas.length < 2) {
      return NextResponse.json(
        { error: "Select at least 2 personas" },
        { status: 400 }
      );
    }

    const discussions: BlueprintResponse["discussions"] = [];

    // ─── Phase 1: Founder → Solution Architect ───────────────────────────────
    const founderPersona = activePersonas.find((p) => p.id === "founder") ?? activePersonas[0];
    const archPersona = activePersonas.find((p) => p.id === "solution_architect") ?? activePersonas[1];

    const phase1Messages: DiscussionMessage[] = [];

    // Founder pitches
    const founderPitch = await callLLM(llm, [
      { role: "system", content: founderPersona.systemPrompt },
      {
        role: "user",
        content: `You have this product idea: "${idea}". Present your vision to the Solution Architect. What problem are you solving, who is the target user, and what's the core value proposition?`,
      },
    ]);
    phase1Messages.push({
      personaId: founderPersona.id,
      role: founderPersona.role,
      emoji: founderPersona.emoji,
      color: founderPersona.color,
      content: founderPitch,
      phase: "phase1",
    });

    // Architect responds
    const archResponse = await callLLM(llm, [
      { role: "system", content: archPersona.systemPrompt },
      {
        role: "user",
        content: `The Founder just pitched this idea: "${idea}"\n\nTheir vision: "${founderPitch}"\n\nAs Solution Architect, evaluate the technical feasibility, suggest a high-level architecture, and identify the key technical decisions that need to be made.`,
      },
    ]);
    phase1Messages.push({
      personaId: archPersona.id,
      role: archPersona.role,
      emoji: archPersona.emoji,
      color: archPersona.color,
      content: archResponse,
      phase: "phase1",
    });

    // Founder responds to architect
    const founderArchReply = await callLLM(llm, [
      { role: "system", content: founderPersona.systemPrompt },
      {
        role: "user",
        content: `The Solution Architect responded to your pitch with: "${archResponse}"\n\nAcknowledge their technical points and clarify any aspects of your vision that might affect the architecture. What are your constraints (budget, timeline, team size)?`,
      },
    ]);
    phase1Messages.push({
      personaId: founderPersona.id,
      role: founderPersona.role,
      emoji: founderPersona.emoji,
      color: founderPersona.color,
      content: founderArchReply,
      phase: "phase1",
    });

    discussions.push({
      phase: "phase1",
      title: "🚀 Vision & Architecture Alignment",
      description: `${founderPersona.role} presents the idea → ${archPersona.role} evaluates feasibility → alignment on technical direction`,
      messages: phase1Messages,
    });

    // ─── Phase 2: Lead Dev + PM discuss scope ────────────────────────────────
    const devPersona = activePersonas.find((p) => p.id === "lead_dev");
    const pmPersona = activePersonas.find((p) => p.id === "product_manager");

    if (devPersona && pmPersona) {
      const phase2Messages: DiscussionMessage[] = [];

      const context = `Product idea: "${idea}"\nFounder vision: "${founderPitch}"\nArchitecture direction: "${archResponse}"`;

      const pmScope = await callLLM(llm, [
        { role: "system", content: pmPersona.systemPrompt },
        {
          role: "user",
          content: `${context}\n\nAs Product Manager, define the MVP scope. What are the must-have features for v1? What should be deferred? Define 3-5 user stories for the core experience.`,
        },
      ]);
      phase2Messages.push({
        personaId: pmPersona.id,
        role: pmPersona.role,
        emoji: pmPersona.emoji,
        color: pmPersona.color,
        content: pmScope,
        phase: "phase2",
      });

      const devEstimate = await callLLM(llm, [
        { role: "system", content: devPersona.systemPrompt },
        {
          role: "user",
          content: `${context}\n\nThe PM defined this MVP scope: "${pmScope}"\n\nAs Lead Developer, assess the implementation complexity. What's the realistic timeline? What are the biggest technical challenges? Suggest the development approach and team structure needed.`,
        },
      ]);
      phase2Messages.push({
        personaId: devPersona.id,
        role: devPersona.role,
        emoji: devPersona.emoji,
        color: devPersona.color,
        content: devEstimate,
        phase: "phase2",
      });

      const pmDevAlign = await callLLM(llm, [
        { role: "system", content: pmPersona.systemPrompt },
        {
          role: "user",
          content: `The Lead Dev responded: "${devEstimate}"\n\nAs PM, adjust the scope based on the technical constraints. What gets cut from MVP? What's the revised priority order? How do we measure success?`,
        },
      ]);
      phase2Messages.push({
        personaId: pmPersona.id,
        role: pmPersona.role,
        emoji: pmPersona.emoji,
        color: pmPersona.color,
        content: pmDevAlign,
        phase: "phase2",
      });

      discussions.push({
        phase: "phase2",
        title: "📋 Scope & Implementation Planning",
        description: `${pmPersona.role} defines MVP → ${devPersona.role} estimates effort → scope refinement`,
        messages: phase2Messages,
      });
    }

    // ─── Phase 3: Marketing GTM ───────────────────────────────────────────────
    const marketingPersona = activePersonas.find((p) => p.id === "marketing");

    if (marketingPersona) {
      const phase3Messages: DiscussionMessage[] = [];

      const prevContext = `Product: "${idea}"\nVision: "${founderPitch}"\nArchitecture: "${archResponse}"`;

      const gtmStrategy = await callLLM(llm, [
        { role: "system", content: marketingPersona.systemPrompt },
        {
          role: "user",
          content: `${prevContext}\n\nAs Marketing Strategist, define the go-to-market strategy. Who is the ideal customer profile? How do we position against competitors? What are the top 3 acquisition channels for launch?`,
        },
      ]);
      phase3Messages.push({
        personaId: marketingPersona.id,
        role: marketingPersona.role,
        emoji: marketingPersona.emoji,
        color: marketingPersona.color,
        content: gtmStrategy,
        phase: "phase3",
      });

      // Founder reacts to marketing
      const founderGTMReply = await callLLM(llm, [
        { role: "system", content: founderPersona.systemPrompt },
        {
          role: "user",
          content: `The Marketing Strategist proposed: "${gtmStrategy}"\n\nAs Founder, react to this GTM strategy. What resonates with your vision? What concerns do you have? How does this align with your budget and timeline?`,
        },
      ]);
      phase3Messages.push({
        personaId: founderPersona.id,
        role: founderPersona.role,
        emoji: founderPersona.emoji,
        color: founderPersona.color,
        content: founderGTMReply,
        phase: "phase3",
      });

      discussions.push({
        phase: "phase3",
        title: "📣 Go-to-Market Strategy",
        description: `${marketingPersona.role} defines GTM → ${founderPersona.role} aligns with vision`,
        messages: phase3Messages,
      });
    }

    // ─── Final Blueprint Generation ───────────────────────────────────────────
    const allDiscussionText = discussions
      .flatMap((d) => d.messages.map((m) => `${m.role}: ${m.content}`))
      .join("\n\n");

    const blueprintPrompt = `Based on all the team discussions below, generate a comprehensive product blueprint as a JSON object.

DISCUSSIONS:
${allDiscussionText}

Generate a JSON object with this exact structure (no markdown, just raw JSON):
{
  "productName": "Short catchy product name",
  "tagline": "One-line value proposition",
  "problem": "The core problem being solved",
  "solution": "The core solution approach",
  "targetAudience": "Primary target audience description",
  "techStack": ["technology1", "technology2", "technology3"],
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

    const blueprintRaw = await callLLM(llm, [
      {
        role: "system",
        content:
          "You are a senior product strategist. Generate structured JSON blueprints based on team discussions. Return ONLY valid JSON, no markdown code blocks.",
      },
      { role: "user", content: blueprintPrompt },
    ]);

    let blueprint: Blueprint;
    try {
      // Strip any markdown code fences if present
      const cleaned = blueprintRaw
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();
      blueprint = JSON.parse(cleaned) as Blueprint;
    } catch {
      // Fallback blueprint if JSON parsing fails
      blueprint = {
        productName: "Your Product",
        tagline: "Building something great",
        problem: "See discussion above",
        solution: "See discussion above",
        targetAudience: "See discussion above",
        techStack: ["To be determined"],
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
