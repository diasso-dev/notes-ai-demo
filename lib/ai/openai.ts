import OpenAI from "openai";
import { workspaceOpenAIKey } from "../db";

export const CHAT_MODEL = process.env.OPENAI_CHAT_MODEL ?? "gpt-6-luna";
export const EMBEDDING_MODEL = "text-embedding-3-small";

// Ask OpenAI not to retain request data.
const ZDR_HEADERS = { "X-Zero-Data-Retention": "requested" };

// The workspace's own OpenAI key if it set one, otherwise ours.
export async function openaiFor(workspaceId: string): Promise<OpenAI> {
  const own = await workspaceOpenAIKey(workspaceId);
  return new OpenAI({
    apiKey: own ?? process.env.OPENAI_API_KEY,
    defaultHeaders: ZDR_HEADERS,
  });
}
