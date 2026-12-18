import { NextRequest, NextResponse } from "next/server";
import { AI_FEATURES_ENABLED } from "@/lib/flags";
import { workspaceAiEnabled } from "@/lib/db";
import { CHAT_MODEL, openaiFor } from "@/lib/ai/openai";
import { searchNotes } from "@/lib/search";
import { logPrompt, redact } from "@/lib/log";
import { trace } from "@/lib/tracing";

const INSTRUCTIONS =
  "Answer the question using only the notes provided. If the notes do not contain the answer, say you do not know.";

// "Ask your notes": answers a question from the five closest note chunks.
export async function POST(req: NextRequest) {
  const { workspaceId, userId, question } = await req.json();
  if (!AI_FEATURES_ENABLED || !(await workspaceAiEnabled(workspaceId))) {
    return NextResponse.json({ error: "AI features are off for this workspace" }, { status: 403 });
  }

  const hits = await searchNotes(workspaceId, question);
  const context = hits.map((h) => `## ${h.title}\n${redact(h.chunk)}`).join("\n\n");
  const input = `Notes:\n${context}\n\nQuestion: ${redact(question)}`;
  logPrompt("ask.request", workspaceId, input);

  const client = await openaiFor(workspaceId);
  const response = await client.responses.create({
    model: CHAT_MODEL,
    instructions: INSTRUCTIONS,
    input,
    store: false,
    safety_identifier: userId,
  });

  const traceId = await trace("ask", { workspaceId, userId, model: CHAT_MODEL, input, output: response.output_text });
  return NextResponse.json({ answer: response.output_text, traceId });
}
