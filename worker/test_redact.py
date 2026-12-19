"""Run: python3 worker/test_redact.py"""
import json
import os

from redact import redact_pii

assert redact_pii("mail dana@example.com today") == "mail [email] today"
assert redact_pii("call +1 (415) 555-0100 now") == "call [phone] now"
assert redact_pii("or (415) 555-0100") == "or [phone]"
assert redact_pii("ship on 2026-12-19") == "ship on 2026-12-19"

# Sample notes shared with test/log.test.mjs. The worker masks emails and
# phone numbers only; key-shaped strings are masked in logs (lib/log.ts).
samples = os.path.join(os.path.dirname(__file__), "..", "test", "samples", "notes.json")
with open(samples) as f:
    for s in json.load(f):
        got = redact_pii(s["note"])
        assert got == s["worker"], (s["note"], got)
print("redact ok")
