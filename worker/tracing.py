"""Langfuse tracing for the worker, on only when LANGFUSE_ENABLED=true."""
from config import LANGFUSE_ENABLED

if LANGFUSE_ENABLED:
    from langfuse import observe  # reads LANGFUSE_HOST and the LANGFUSE_* keys
else:
    def observe(**_kwargs):
        return lambda fn: fn
