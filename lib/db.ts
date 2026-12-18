import { Pool } from "pg";

export const db = new Pool({ connectionString: process.env.DATABASE_URL });

// Per-workspace AI switch: workspaces.ai_enabled, set by a workspace admin.
export async function workspaceAiEnabled(workspaceId: string): Promise<boolean> {
  const { rows } = await db.query("SELECT ai_enabled FROM workspaces WHERE id = $1", [workspaceId]);
  return rows[0]?.ai_enabled === true;
}

// A workspace may bring its own OpenAI key. It is stored encrypted with
// pgcrypto and decrypted here, per request; it is never logged.
export async function workspaceOpenAIKey(workspaceId: string): Promise<string | null> {
  const { rows } = await db.query(
    "SELECT pgp_sym_decrypt(workspace_openai_api_key, $2) AS key FROM workspaces WHERE id = $1 AND workspace_openai_api_key IS NOT NULL",
    [workspaceId, process.env.KEY_ENCRYPTION_SECRET],
  );
  return rows[0]?.key ?? null;
}
