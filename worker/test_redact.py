"""Run: python3 worker/test_redact.py"""
from redact import redact_pii

assert redact_pii("mail dana@example.com today") == "mail [email] today"
assert redact_pii("call +1 (415) 555-0100 now") == "call [phone] now"
assert redact_pii("or (415) 555-0100") == "or [phone]"
assert redact_pii("ship on 2026-12-19") == "ship on 2026-12-19"
print("redact ok")
