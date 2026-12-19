// Run: node --test test/*.test.mjs   (Node 23.6+ runs the .ts import directly)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { redact, logPrompt } from "../lib/log.ts";

const samples = JSON.parse(readFileSync(new URL("./samples/notes.json", import.meta.url)));

test("redact masks emails, phones and keys in sample notes", () => {
  for (const s of samples) assert.equal(redact(s.note), s.log, s.note);
});

test("logPrompt logs a masked 200-char preview, never the whole prompt", (t) => {
  const lines = [];
  t.mock.method(console, "log", (line) => lines.push(JSON.parse(line)));
  const prompt = "Email dana@example.com now " + "x".repeat(500);
  logPrompt("ask", "ws_1", prompt);
  assert.equal(lines.length, 1);
  const { event, workspaceId, chars, preview } = lines[0];
  assert.deepEqual({ event, workspaceId, chars }, { event: "ask", workspaceId: "ws_1", chars: prompt.length });
  assert.equal(preview.length, 200);
  assert.ok(preview.startsWith("Email [email] now "));
  assert.ok(!JSON.stringify(lines[0]).includes("dana@example.com"));
});
