# AI data-use policy

Version 1.0, 2026-12-19. Owner: the engineering lead. Reviewed when an AI provider is added or removed, and at least once a year.

notes-ai-demo is a demo app. This policy says how the app is built to handle data, so an AI questionnaire about it can be answered from code and one document.

## 1. What goes to AI providers

| Feature | Provider | What is sent |
|---|---|---|
| Note summaries | Anthropic API | Note title, and note body with emails and phone numbers masked |
| Search embeddings | OpenAI API | Note body chunks with emails and phone numbers masked |
| Ask your notes | OpenAI API | The question and the five closest note chunks, masked |
| Tracing (off by default) | Langfuse | Inputs and outputs of traced calls |

We add an AI provider only after the engineering lead approves it. We list every AI provider in this file and announce a new one in the release notes at least 30 days before it receives customer data.

## 2. Training

We do not train or fine-tune models on customer data. We call model providers through their commercial APIs only.

## 3. Retention

- Summaries are stored with the note and deleted with it.
- Embeddings and note chunks are deleted when the note or the workspace is deleted.
- Feedback (thumbs up or down, optional comment) is stored in our database and deleted with the workspace.
- Application logs hold a masked 200-character preview of each Ask request, never the full text.

## 4. Customer control

A workspace admin can turn off AI features for the workspace (`workspaces.ai_enabled`). With AI off, the app sends none of that workspace's data to any AI provider.

## 5. Provider keys

Our provider keys are read from environment variables and never committed. A workspace can bring its own OpenAI key; it is stored encrypted in the database.
