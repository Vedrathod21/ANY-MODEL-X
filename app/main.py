import os
import time
from typing import Literal
from urllib.request import Request, urlopen
from urllib.error import URLError, HTTPError
import json

from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

APP_KEY = os.getenv("APP_API_KEY", "dev-only-change-me")
LLAMA_BASE_URL = os.getenv("LLAMA_BASE_URL", "http://llama:8080").rstrip("/")
DEFAULT_MODEL = os.getenv("DEFAULT_MODEL", "local-gguf")
app = FastAPI(title="ANY-MODEL-X", version="0.1.0",
              description="CPU-first, multi-model inference gateway prototype.")

class ChatMessage(BaseModel):
    role: Literal["system", "user", "assistant"]
    content: str

class ChatRequest(BaseModel):
    model: str = DEFAULT_MODEL
    messages: list[ChatMessage] = Field(min_length=1)
    max_tokens: int = Field(default=256, ge=1, le=1024)
    temperature: float = Field(default=0.7, ge=0, le=2)

def check_key(authorization: str | None):
    if not authorization or authorization != f"Bearer {APP_KEY}":
        raise HTTPException(status_code=401, detail="Missing or invalid API key")

def post_json(url: str, payload: dict, timeout: int = 300):
    body = json.dumps(payload).encode()
    req = Request(url, data=body, headers={"Content-Type": "application/json"})
    try:
        with urlopen(req, timeout=timeout) as response:
            return json.loads(response.read().decode())
    except HTTPError as e:
        detail = e.read().decode(errors="replace")
        raise HTTPException(status_code=502, detail=f"Model server error: {detail[:500]}")
    except (URLError, TimeoutError) as e:
        raise HTTPException(status_code=503, detail=f"Model server unavailable: {e}")

@app.get("/")
def root():
    return {"name": "ANY-MODEL-X", "version": "0.1.0",
            "status": "gateway-online", "docs": "/docs"}

@app.get("/health")
def health():
    return {"status": "ok", "model_backend": LLAMA_BASE_URL}

@app.get("/v1/models")
def models(authorization: str | None = Header(default=None)):
    check_key(authorization)
    try:
        data = post_json(LLAMA_BASE_URL + "/v1/models", {}, timeout=10) if False else None
        req = Request(LLAMA_BASE_URL + "/v1/models")
        with urlopen(req, timeout=5) as response:
            data = json.loads(response.read().decode())
        return data
    except Exception:
        return {"object": "list", "data": [{"id": DEFAULT_MODEL, "object": "model",
                "owned_by": "any-model-x", "status": "backend-not-reachable"}]}

@app.post("/v1/chat/completions")
def chat(request: ChatRequest, authorization: str | None = Header(default=None)):
    check_key(authorization)
    started = time.time()
    payload = {
        "model": request.model,
        "messages": [m.model_dump() for m in request.messages],
        "max_tokens": request.max_tokens,
        "temperature": request.temperature,
        "stream": False,
    }
    result = post_json(LLAMA_BASE_URL + "/v1/chat/completions", payload)
    result.setdefault("model", request.model)
    result["any_model_x"] = {
        "gateway": "0.1.0",
        "latency_seconds": round(time.time() - started, 3),
        "backend": "llama.cpp"
    }
    return result
