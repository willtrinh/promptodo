import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

import {
  fallbackRewrite,
  isToneValue,
  toneOptions,
  ToneValue,
} from "@/lib/tones";

// for debugging purpose
const ENABLE_OPENAI_REWRITE = true;

interface RewritePayload {
  task?: string;
  tone?: ToneValue;
}

function getPrompt(tone: ToneValue) {
  return toneOptions.find((option) => option.value === tone)?.prompt;
}

export async function POST(request: NextRequest) {
  let payload: RewritePayload;

  try {
    payload = (await request.json()) as RewritePayload;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const task = payload.task?.trim();
  const tone = payload.tone;

  if (!task) {
    return NextResponse.json(
      { error: "Please provide a task to rewrite." },
      { status: 400 }
    );
  }

  if (!tone || !isToneValue(tone)) {
    return NextResponse.json(
      { error: "Tone is missing or unsupported." },
      { status: 400 }
    );
  }

  const prompt = getPrompt(tone);

  if (!prompt) {
    return NextResponse.json(
      { error: "Prompt template unavailable for this tone." },
      { status: 500 }
    );
  }

  if (!ENABLE_OPENAI_REWRITE) {
    return NextResponse.json(
      { rewrittenText: fallbackRewrite(task, tone), source: "fallback" },
      { status: 200 }
    );
  }

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      { rewrittenText: fallbackRewrite(task, tone), source: "fallback" },
      { status: 200 }
    );
  }

  try {
    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: process.env.OPENAI_BASE_URL,
    });
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
      max_output_tokens: 120,
      instructions:
        "You rewrite short to-do tasks with playful confidence. Keep every rewrite under 20 words, avoid quotation marks, and prefer present-tense verbs.",
      input: `${prompt}\nTask: ${task}`,
    });
    const rewrittenText = response.output_text;
    if (!rewrittenText) {
      throw new Error("Missing rewritten text from OpenAI response.");
    }

    return NextResponse.json(
      { rewrittenText, source: "openai" },
      { status: 200 }
    );
  } catch (error) {
    console.error("[rewrite] falling back:", error);
    return NextResponse.json(
      { rewrittenText: fallbackRewrite(task, tone), source: "fallback" },
      { status: 200 }
    );
  }
}
