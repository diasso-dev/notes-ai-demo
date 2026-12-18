import os

# Global switch, same variable as the API: "false" stops every model call.
AI_FEATURES_ENABLED = os.environ.get("AI_FEATURES_ENABLED", "true") != "false"
LANGFUSE_ENABLED = os.environ.get("LANGFUSE_ENABLED") == "true"

SUMMARY_MODEL = os.environ.get("ANTHROPIC_SUMMARY_MODEL", "claude-haiku-5-5")
EMBEDDING_MODEL = "text-embedding-3-small"
DATABASE_URL = os.environ.get("DATABASE_URL", "postgres://notes:notes@localhost:5432/notes")
