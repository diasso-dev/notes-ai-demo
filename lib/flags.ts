// Global AI switch. AI_FEATURES_ENABLED=false stops every model call
// (summaries, embeddings, Ask) on the next request, with no code change.
export const AI_FEATURES_ENABLED = process.env.AI_FEATURES_ENABLED !== "false";

// Tracing is off unless LANGFUSE_ENABLED=true.
export const LANGFUSE_ENABLED = process.env.LANGFUSE_ENABLED === "true";
