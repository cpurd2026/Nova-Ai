import base64
import os
import sqlite3
from pathlib import Path
from typing import Literal

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

load_dotenv()
ROOT = Path(__file__).resolve().parent
DB_PATH = ROOT / "scully.sqlite3"
app = FastAPI(title="SCULLY API", version="0.1.0")
app.add_middleware(CORSMiddleware, allow_origins=["http://127.0.0.1:5173", "http://localhost:5173"], allow_methods=["GET", "POST"], allow_headers=["Content-Type"])

class Attachment(BaseModel):
    name: str
    type: str = ""
    data: str = ""

class ChatMessage(BaseModel):
    role: Literal["user", "assistant", "system"]
    content: str

class ChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1, max_length=40)
    attachments: list[Attachment] = Field(default_factory=list, max_length=5)
    provider: Literal["local", "cloud"] = "local"

class ResearchRequest(BaseModel):
    query: str = Field(min_length=2, max_length=500)

def init_db():
    with sqlite3.connect(DB_PATH) as db:
        db.execute("""CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            role TEXT NOT NULL,
            content TEXT NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )""")

init_db()

@app.get("/api/health")
async def health():
    return {"ok": True, "name": "SCULLY", "providers": ["local", "cloud"]}

@app.post("/api/chat")
async def chat(body: ChatRequest):
    system = {"role": "system", "content": "You are SCULLY, a helpful personal AI assistant. Be clear, practical, and honest about uncertainty."}
    messages = [system] + [m.model_dump() for m in body.messages]
    if body.attachments:
        last = messages[-1]
        if last["role"] != "user":
            raise HTTPException(400, "Attachments must accompany a user message.")
        text_notes = []
        image_parts = []
        for item in body.attachments:
            try:
                raw = base64.b64decode(item.data, validate=True)
            except Exception:
                raise HTTPException(400, f"Invalid attachment: {item.name}")
            if len(raw) > 8 * 1024 * 1024:
                raise HTTPException(413, f"Attachment too large: {item.name}")
            if item.type.startswith("image/"):
                image_parts.append({"name": item.name, "mime": item.type, "data": item.data})
            elif item.type.startswith("text/") or item.name.lower().endswith((".txt", ".md", ".csv", ".json")):
                text_notes.append(f"File {item.name}:\n" + raw.decode("utf-8", errors="replace")[:30000])
            else:
                text_notes.append(f"File attached: {item.name} ({item.type or 'unknown type'}). Text extraction for this format is not enabled yet.")
        if text_notes:
            last["content"] += "\n\n" + "\n\n".join(text_notes)
        if image_parts:
            if body.provider == "local":
                last["images"] = [p["data"] for p in image_parts]
            else:
                content = [{"type": "text", "text": last["content"]}]
                for p in image_parts:
                    content.append({"type": "image_url", "image_url": {"url": f"data:{p['mime']};base64,{p['data']}"}})
                last["content"] = content
    try:
        if body.provider == "cloud":
            base = os.getenv("CLOUD_BASE_URL", "").rstrip("/")
            model = os.getenv("CLOUD_MODEL", "")
            key = os.getenv("CLOUD_API_KEY", "")
            if not (base and model and key):
                raise HTTPException(400, "Cloud mode needs CLOUD_BASE_URL, CLOUD_MODEL and CLOUD_API_KEY in server/.env.")
            async with httpx.AsyncClient(timeout=120) as client:
                res = await client.post(f"{base}/chat/completions", headers={"Authorization": f"Bearer {key}"}, json={"model": model, "messages": messages})
                res.raise_for_status()
                reply = res.json()["choices"][0]["message"]["content"]
        else:
            url = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434").rstrip("/")
            model = os.getenv("OLLAMA_MODEL", "llama3.2")
            async with httpx.AsyncClient(timeout=180) as client:
                res = await client.post(f"{url}/api/chat", json={"model": model, "messages": messages, "stream": False})
                res.raise_for_status()
                reply = res.json()["message"]["content"]
    except HTTPException:
        raise
    except httpx.HTTPError as exc:
        raise HTTPException(502, f"AI provider request failed: {exc.__class__.__name__}") from exc
    with sqlite3.connect(DB_PATH) as db:
        for msg in body.messages[-8:]:
            db.execute("INSERT INTO messages(role, content) VALUES (?, ?)", (msg.role, str(msg.content)[:30000]))
        db.execute("INSERT INTO messages(role, content) VALUES ('assistant', ?)", (reply[:30000],))
    return {"reply": reply}

@app.post("/api/research")
async def research(body: ResearchRequest):
    key = os.getenv("FIRECRAWL_API_KEY", "")
    if not key:
        raise HTTPException(400, "Firecrawl is not configured. Add FIRECRAWL_API_KEY to server/.env.")
    try:
        async with httpx.AsyncClient(timeout=60) as client:
            res = await client.post("https://api.firecrawl.dev/v2/search", headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"}, json={"query": body.query, "limit": 5})
            res.raise_for_status()
            payload = res.json()
        return {"results": payload.get("data", [])}
    except httpx.HTTPError as exc:
        raise HTTPException(502, f"Firecrawl request failed: {exc.__class__.__name__}") from exc
