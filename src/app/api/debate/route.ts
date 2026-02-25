import { NextRequest, NextResponse } from "next/server";

export interface LLMConfig {
  provider: "openai" | "anthropic" | "gemini" | "groq" | "xai" | "openrouter";
  apiKey: string;
  model: string;
  name: string;
}

export interface DebateRequest {
  llm1: LLMConfig;
  llm2: LLMConfig;
  topic: string;
  rounds?: number;
}

export interface DebateMessage {
  role: "llm1" | "llm2" | "consensus";
  content: string;
  llmName: string;
  round: number;
}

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
        temperature: 0.7,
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
          generationConfig: { maxOutputTokens: 600, temperature: 0.7 },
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
        "HTTP-Referer": "https://llm-debate.app",
        "X-Title": "LLM Debate Arena",
      },
      body: JSON.stringify({
        model: config.model,
        messages,
        max_tokens: 600,
        temperature: 0.7,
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

export async function POST(req: NextRequest) {
  try {
    const body: DebateRequest = await req.json();
    const { llm1, llm2, topic, rounds = 2 } = body;

    if (!llm1 || !llm2 || !topic) {
      return NextResponse.json(
        { error: "Missing required fields: llm1, llm2, topic" },
        { status: 400 }
      );
    }

    const debateMessages: DebateMessage[] = [];

    // System prompts
    const llm1System = `You are ${llm1.name}, an expert AI assistant participating in a structured intellectual debate. 
Your role is to propose ideas, defend your positions with clear reasoning, and engage constructively with counterarguments.
Be concise (3-5 sentences per response), specific, and insightful. Focus on the topic at hand.`;

    const llm2System = `You are ${llm2.name}, an expert AI assistant participating in a structured intellectual debate.
Your role is to critically analyze proposals, offer alternative perspectives, and challenge assumptions constructively.
Be concise (3-5 sentences per response), specific, and insightful. Focus on the topic at hand.`;

    // Round 1: LLM1 proposes
    const llm1InitialPrompt = `The topic for debate is: "${topic}"

Please provide your initial proposal or approach for this topic. Be specific and actionable.`;

    const llm1Initial = await callLLM(llm1, [
      { role: "system", content: llm1System },
      { role: "user", content: llm1InitialPrompt },
    ]);

    debateMessages.push({
      role: "llm1",
      content: llm1Initial,
      llmName: llm1.name,
      round: 1,
    });

    // Build conversation history for subsequent rounds
    const llm1History: { role: string; content: string }[] = [
      { role: "system", content: llm1System },
      { role: "user", content: llm1InitialPrompt },
      { role: "assistant", content: llm1Initial },
    ];

    const llm2History: { role: string; content: string }[] = [
      { role: "system", content: llm2System },
    ];

    // Debate rounds
    for (let round = 1; round <= rounds; round++) {
      // LLM2 counters
      const lastLLM1Message =
        debateMessages.filter((m) => m.role === "llm1").slice(-1)[0]?.content ??
        "";

      const llm2Prompt =
        round === 1
          ? `The topic is: "${topic}"\n\n${llm1.name} proposes:\n"${lastLLM1Message}"\n\nProvide a thoughtful counter-argument or alternative perspective. Challenge the assumptions and offer a different approach.`
          : `${llm1.name} responds:\n"${lastLLM1Message}"\n\nContinue the debate with your counter-argument. Be specific about what you agree and disagree with.`;

      llm2History.push({ role: "user", content: llm2Prompt });

      const llm2Response = await callLLM(llm2, llm2History);
      llm2History.push({ role: "assistant", content: llm2Response });

      debateMessages.push({
        role: "llm2",
        content: llm2Response,
        llmName: llm2.name,
        round,
      });

      // LLM1 counters back (except on last round where we go to consensus)
      if (round < rounds) {
        const llm1CounterPrompt = `${llm2.name} counters:\n"${llm2Response}"\n\nRespond to their counter-argument. Acknowledge valid points while defending your core position or refining your approach.`;

        llm1History.push({ role: "user", content: llm1CounterPrompt });

        const llm1Counter = await callLLM(llm1, llm1History);
        llm1History.push({ role: "assistant", content: llm1Counter });

        debateMessages.push({
          role: "llm1",
          content: llm1Counter,
          llmName: llm1.name,
          round: round + 1,
        });
      }
    }

    // Final: LLM1 synthesizes consensus
    const lastLLM2Message =
      debateMessages.filter((m) => m.role === "llm2").slice(-1)[0]?.content ??
      "";

    const consensusPrompt = `After this debate about "${topic}", synthesize a final consensus recommendation that incorporates the best ideas from both perspectives. 

The debate covered:
- Your initial proposal
- ${llm2.name}'s counter-arguments: "${lastLLM2Message}"

Provide a clear, actionable consensus that both parties could agree on. Format it as:
**Consensus Outcome:**
[Your synthesis here]

**Key Action Points:**
- [Point 1]
- [Point 2]
- [Point 3]`;

    llm1History.push({ role: "user", content: consensusPrompt });

    const consensus = await callLLM(llm1, llm1History);

    debateMessages.push({
      role: "consensus",
      content: consensus,
      llmName: "Consensus",
      round: rounds + 1,
    });

    return NextResponse.json({ messages: debateMessages });
  } catch (error) {
    console.error("Debate API error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "An unknown error occurred",
      },
      { status: 500 }
    );
  }
}
