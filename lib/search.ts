import { db } from "./db";
import { EMBEDDING_MODEL, openaiFor } from "./ai/openai";
import { redact } from "./log";

export type Hit = { title: string; chunk: string };

// Semantic search over one workspace's notes (pgvector, cosine distance).
export async function searchNotes(workspaceId: string, question: string): Promise<Hit[]> {
  const client = await openaiFor(workspaceId);
  const emb = await client.embeddings.create({ model: EMBEDDING_MODEL, input: redact(question) });
  const vector = `[${emb.data[0].embedding.join(",")}]`;
  const { rows } = await db.query(
    `SELECT n.title, c.chunk FROM note_chunks c JOIN notes n ON n.id = c.note_id
     WHERE c.workspace_id = $1 ORDER BY c.embedding <=> $2::vector LIMIT 5`,
    [workspaceId, vector],
  );
  return rows as Hit[];
}
