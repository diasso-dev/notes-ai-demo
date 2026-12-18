"""Worker loop: takes 'summarize' and 'embed' jobs from the jobs table."""
import time

import psycopg
from pgvector.psycopg import register_vector

from config import AI_FEATURES_ENABLED, DATABASE_URL, SUMMARY_MODEL
from embed import embed_note
from summarize import summarize

NEXT_JOB = """
SELECT j.id, j.kind, n.id, n.workspace_id, n.title, n.body
FROM jobs j
JOIN notes n ON n.id = j.note_id
JOIN workspaces w ON w.id = n.workspace_id
WHERE j.done_at IS NULL AND w.ai_enabled
ORDER BY j.id
LIMIT 1
FOR UPDATE OF j SKIP LOCKED
"""


def run_once(conn) -> bool:
    with conn.cursor() as cur:
        cur.execute(NEXT_JOB)
        row = cur.fetchone()
        if row is None:
            return False
        job_id, kind, note_id, workspace_id, title, body = row
        if kind == "summarize":
            cur.execute(
                "UPDATE notes SET summary = %s, summary_model = %s WHERE id = %s",
                (summarize(title, body), SUMMARY_MODEL, note_id),
            )
        elif kind == "embed":
            embed_note(conn, note_id, workspace_id, body)
        cur.execute("UPDATE jobs SET done_at = now() WHERE id = %s", (job_id,))
    conn.commit()
    return True


def main() -> None:
    with psycopg.connect(DATABASE_URL) as conn:
        register_vector(conn)
        while True:
            if not AI_FEATURES_ENABLED or not run_once(conn):
                time.sleep(2)


if __name__ == "__main__":
    main()
