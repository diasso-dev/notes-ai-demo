# notes-ai-demo

A small notes app with AI features: note summaries, semantic search and "Ask your notes".

We wrote this demo app as a test target for [Diasso Scan](https://github.com/diasso-dev/diasso-scan). It has zero users. The answered AI security questionnaire for this repo is at https://diasso.dev/sample.html, and each code answer links to its line.

## What it does with AI

| Feature | Where | Provider |
|---|---|---|
| Ask your notes | `app/api/ask/route.ts` | OpenAI Responses API (`gpt-6-luna`) |
| Semantic search | `lib/search.ts`, `worker/embed.py` | OpenAI embeddings (`text-embedding-3-small`), stored in Postgres with pgvector |
| Note summaries | `worker/summarize.py` | Anthropic Messages API (`claude-haiku-5-5`) |
| Feedback on AI output | `app/api/feedback/route.ts` | Stored in Postgres; sent to Langfuse only when tracing is on |
| Tracing | `lib/tracing.ts`, `worker/tracing.py` | Langfuse, off unless `LANGFUSE_ENABLED=true` |

Data policy: [docs/ai-data-policy.md](docs/ai-data-policy.md).

## Layout

- `app/api/`: Next.js route handlers (TypeScript).
- `lib/`: database, OpenAI client, search, logging with prompt masking, tracing, feature flags.
- `worker/`: Python worker for summaries and embeddings, fed by the `jobs` table.
- `db/schema.sql`: Postgres schema (pgvector, pgcrypto).

## Run it

```
cp .env.example .env        # placeholders only; add your own keys
psql "$DATABASE_URL" -f db/schema.sql
npm install && npm run dev
pip install -r worker/requirements.txt && python3 worker/main.py
python3 worker/test_redact.py
node --test test/*.test.mjs  # Node 23.6+; both tests use test/samples/notes.json
```

No real secrets are in this repo. Every key in `.env.example` is a placeholder such as `sk-proj-FAKE-replace-me`.

## Scan it yourself

```console
$ go install github.com/diasso-dev/diasso-scan@latest
$ diasso-scan .
Anthropic                           8 refs  claude-haiku-5-5
Langfuse                           12 refs  -
OpenAI                             14 refs  gpt-6-luna, text-embedding-3-small
3 AI subprocessors, 0 more to confirm, 0 customer-key providers (see AI-SUBPROCESSORS.md), 25 files scanned (14 skipped by type) -> diasso-scan
```

The reports land in `./diasso-scan/`. CI runs the same scan on every pull request ([workflow](.github/workflows/ai-inventory.yml)). A PR that adds an AI vendor fails, so you can see the check work.

## License

MIT. See [LICENSE](LICENSE).
