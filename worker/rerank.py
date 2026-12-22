"""Rerank search hits before 'Ask your notes' builds its context."""
import os

import cohere

from redact import redact_pii

RERANK_MODEL = os.environ.get("COHERE_RERANK_MODEL", "rerank-v3.5")

client = cohere.ClientV2()  # reads CO_API_KEY


def rerank(question: str, chunks: list[str], top_n: int = 5) -> list[str]:
    docs = [redact_pii(c) for c in chunks]
    result = client.rerank(model=RERANK_MODEL, query=redact_pii(question), documents=docs, top_n=top_n)
    return [chunks[r.index] for r in result.results]
