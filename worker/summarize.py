"""Note summaries with Anthropic."""
import anthropic

from config import SUMMARY_MODEL
from redact import redact_pii
from tracing import observe

client = anthropic.Anthropic()  # reads ANTHROPIC_API_KEY

SYSTEM = "Summarize the note in at most five bullet points. Keep project names and dates. Do not add facts."


@observe(name="summarize")
def summarize(title: str, body: str) -> str:
    message = client.messages.create(
        model=SUMMARY_MODEL,
        max_tokens=600,
        system=SYSTEM,
        messages=[{"role": "user", "content": f"# {title}\n\n{redact_pii(body)}"}],
    )
    return message.content[0].text
