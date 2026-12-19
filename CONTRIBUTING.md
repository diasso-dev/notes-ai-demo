# Contributing to notes-ai-demo

This repo is a fixed demo: [diasso.dev/sample.html](https://diasso.dev/sample.html) answers an AI security questionnaire about it, with links to exact lines at commit `ad7edaa`. Changes that keep those answers true are welcome. Changes that would make them wrong (a new AI provider, a different model, data flows that the policy does not describe) need a matching update to `docs/ai-data-policy.md` and to the `ai-inventory/` report in the same pull request.

## Run the tests

```
python3 worker/test_redact.py
node --test test/*.test.mjs     # Node 23.6 or later
```

Both read the sample notes in `test/samples/notes.json`. CI runs them on every push and pull request, along with the ai-inventory scan.

## Pull requests

- One change per pull request, with a test when it changes behaviour.
- Placeholder keys only, such as `sk-proj-FAKE-replace-me`. Never commit a real key or `.env` file.
- Found a problem with the scanner's report rather than the app? Open it on [ai-inventory](https://github.com/diasso-dev/ai-inventory/issues).

By contributing you agree that your contribution is licensed under the MIT license of this repository.
