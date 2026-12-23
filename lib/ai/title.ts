import { openaiFor, CHAT_MODEL } from "./openai";

// Suggest a short title for a note.
export async function suggestTitle(workspaceId: string, text: string): Promise<string> {
  const client = await openaiFor(workspaceId);
  const r = await client.chat.completions.create({
    model: CHAT_MODEL,
    messages: [{ role: "user", content: `Give this note a title of five words or fewer:\n\n${text}` }],
  });
  return r.choices[0].message.content ?? "";
}
