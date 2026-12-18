-- Postgres 16+ with the pgvector extension.
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE workspaces (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  -- AI features (summaries, search, Ask) for this workspace. A workspace admin can turn them off.
  ai_enabled boolean NOT NULL DEFAULT true,
  -- Optional workspace-owned OpenAI key, encrypted with pgp_sym_encrypt.
  workspace_openai_api_key bytea,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  title text NOT NULL,
  body text NOT NULL,
  -- AI output, stored with the note and deleted with it.
  summary text,
  summary_model text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE note_chunks (
  id bigserial PRIMARY KEY,
  note_id uuid NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  chunk text NOT NULL,
  embedding vector(1536) NOT NULL
);
CREATE INDEX note_chunks_embedding ON note_chunks USING hnsw (embedding vector_cosine_ops);
CREATE INDEX note_chunks_workspace ON note_chunks (workspace_id);

CREATE TABLE ai_feedback (
  id bigserial PRIMARY KEY,
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id text NOT NULL,
  target text NOT NULL CHECK (target IN ('ask', 'summary')),
  rating smallint NOT NULL CHECK (rating IN (-1, 1)),
  comment text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE jobs (
  id bigserial PRIMARY KEY,
  kind text NOT NULL CHECK (kind IN ('summarize', 'embed')),
  note_id uuid NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  done_at timestamptz
);

-- Every new or edited note is queued for embedding.
CREATE FUNCTION queue_embed() RETURNS trigger AS $$
BEGIN
  INSERT INTO jobs (kind, note_id, workspace_id) VALUES ('embed', NEW.id, NEW.workspace_id);
  RETURN NEW;
END $$ LANGUAGE plpgsql;

CREATE TRIGGER notes_queue_embed AFTER INSERT OR UPDATE OF body ON notes
  FOR EACH ROW EXECUTE FUNCTION queue_embed();
