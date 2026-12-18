"""Masks personal data in note text before it is sent to a model provider."""
import re

EMAIL = re.compile(r"[\w.+-]+@[\w-]+\.[\w.-]+")
PHONE = re.compile(r"\+\d[\d\s().-]{7,}\d|\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b")


def redact_pii(text: str) -> str:
    return PHONE.sub("[phone]", EMAIL.sub("[email]", text))
