import { Langfuse } from "langfuse";
import { LANGFUSE_ENABLED } from "./flags";

// Created only when LANGFUSE_ENABLED=true. LANGFUSE_HOST picks a Langfuse
// Cloud region or a self-hosted Langfuse.
export const langfuse = LANGFUSE_ENABLED
  ? new Langfuse({
      publicKey: process.env.LANGFUSE_PUBLIC_KEY,
      secretKey: process.env.LANGFUSE_SECRET_KEY,
      baseUrl: process.env.LANGFUSE_HOST ?? "https://cloud.langfuse.com",
    })
  : null;

type Call = { workspaceId: string; userId: string; model: string; input: string; output: string };

// Records one model call. Returns the trace id, or null when tracing is off.
export async function trace(name: string, call: Call): Promise<string | null> {
  if (!langfuse) return null;
  const t = langfuse.trace({
    name,
    userId: call.userId,
    metadata: { workspaceId: call.workspaceId, model: call.model },
    input: call.input,
    output: call.output,
  });
  await langfuse.flushAsync();
  return t.id;
}
