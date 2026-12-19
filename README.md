# notes-ai-demo

A small notes app with AI features: note summaries, semantic search and "Ask your notes".

**This is a demo app.** It is maintained by [Diasso](https://diasso.dev) to show how [ai-inventory](https://github.com/diasso-dev/ai-inventory) and a human review answer an AI security questionnaire. It has no users and no production deployment. The answered questionnaire for this repo, with a link from every code answer to the exact line, is at **https://diasso.dev/sample.html**.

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
python3 worker/test_redact.py python3 worker/test_redact.pypython3 worker/test_redact.py node --test test/*.test.mjs   # tests, on the samples in test/samples
```

No real secrets are in this repo. Every key in `.env.example` is a placeholder such as `sk-proj-FAKE-replace-me`.

## Scan it yourself

```
go install github.com/diasso-dev/ai-inventory@latest
ai-inventory . --out ai-inventory
```

## License

MIT. See [LICENSE](LICENSE).
