"""Embeddings for note chunks, stored in Postgres with pgvector."""
from openai import OpenAI
from pgvector import Vector

from config import EMBEDDING_MODEL
from redact import redact_pii

client = OpenAI()  # reads OPENAI_API_KEY


def chunks(text: str, size: int = 1200) -> list[str]:
    return [text[i : i + size] for i in range(0, len(text), size)] or [""]


def embed_note(conn, note_id: str, workspace_id: str, body: str) -> int:
    parts = [redact_pii(c) for c in chunks(body)]
    result = client.embeddings.create(model=EMBEDDING_MODEL, input=parts)
    with conn.cursor() as cur:
        cur.execute("DELETE FROM note_chunks WHERE note_id = %s", (note_id,))
        for part, item in zip(parts, result.data):
            cur.execute(
                "INSERT INTO note_chunks (note_id, workspace_id, chunk, embedding) VALUES (%s, %s, %s, %s)",
                (note_id, workspace_id, part, Vector(item.embedding)),
            )
    return len(parts)
