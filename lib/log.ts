// Logs are JSON lines on stdout. Prompt text is never logged whole: redact()
// masks emails, phone numbers and API-key-shaped strings, and logPrompt()
// keeps only the first 200 characters of what is left.
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/g;
const PHONE = /\+\d[\d\s().-]{7,}\d|\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/g;
const KEY = /\b(?:sk|pk|rk)-[\w-]{16,}\b/g;

export function redact(text: string): string {
  return text.replace(EMAIL, "[email]").replace(PHONE, "[phone]").replace(KEY, "[key]");
}

export function log(event: string, fields: Record<string, unknown> = {}): void {
  console.log(JSON.stringify({ ts: new Date().toISOString(), event, ...fields }));
}

export function logPrompt(event: string, workspaceId: string, text: string): void {
  log(event, { workspaceId, chars: text.length, preview: redact(text).slice(0, 200) });
}
