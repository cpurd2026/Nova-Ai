# SCULLY

A minimal, self-hostable personal AI workspace. This project lives in its own `scully/` folder so the existing Nova-Ai app remains untouched.

## Included in this foundation

- Responsive React chat UI for laptop, tablet and phone.
- Hybrid model routing: local Ollama by default, or an OpenAI-compatible cloud endpoint when configured.
- File attachments and image-aware message payloads (model capability dependent).
- Browser speech input and spoken replies using Web Speech APIs when supported.
- Optional Firecrawl web research endpoint.
- Local SQLite conversation history.
- API-key and environment-variable configuration; secrets stay out of Git.

## Requirements

- Node.js 20+
- Python 3.11+
- Ollama installed locally for the local model route (optional if using a cloud endpoint).

## Run

Terminal 1 — API:

```bash
cd scully/server
python -m venv .venv
# Windows: .venv\\Scripts\\activate
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app:app --reload --host 127.0.0.1 --port 8000
```

Terminal 2 — UI:

```bash
cd scully
npm install
npm run dev
```

Open the Vite URL printed in the terminal. The UI uses `/api` and Vite proxies it to the local API.

## Model setup

Start Ollama and pull a model suitable for your computer, for example:

```bash
ollama pull llama3.2
```

Set `OLLAMA_MODEL=llama3.2` in `server/.env`. To use a cloud model, configure `CLOUD_BASE_URL`, `CLOUD_MODEL` and `CLOUD_API_KEY`. The cloud endpoint must support the OpenAI chat-completions format. The local route stays the default unless `AI_PROVIDER=cloud`.

## Firecrawl

Set `FIRECRAWL_API_KEY` in `server/.env` to enable the Research action. The server calls Firecrawl's Search API and returns source titles, URLs and snippets. Never put this key in frontend code.

## Remote access and safety

Do not expose port 8000 or the Vite development server directly to the public internet. For remote access, use a private network such as Tailscale, configure device access deliberately, and use a production server with authentication and HTTPS before relying on it away from your laptop. Your laptop must be awake and connected while it hosts SCULLY.

This starter intentionally does not send SMS or place phone calls. Those features need an authorized communications provider, verified recipient/consent handling, rate limits, and provider billing. Add them only after an adult account owner has approved the provider account and setup.

## Current status

This is a developer starter, not a deployed or secured public service. It does not yet include user login, encrypted remote storage, streaming responses, durable file management, or production deployment. Keep `.env` private.
