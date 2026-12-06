# ANY-MODEL-X (prototype 0.1)

CPU-first OpenAI-compatible gateway + local `llama.cpp` inference server.

## What this prototype does
- Exposes `/health`, `/v1/models`, and `/v1/chat/completions`.
- Requires a bearer API key at the gateway.
- Routes chat requests to a local `llama.cpp` server.
- Keeps model weights outside the source tree (`./models`).

This is a prototype, not a mechanism for creating paid-provider credentials or bypassing quotas. It runs models whose weights and licenses permit your intended use.

## Requirements
- Linux cloud VM (recommended starting point: 4 vCPU and 8 GB RAM; 16 GB is more comfortable).
- Docker Engine + Docker Compose plugin.
- A small instruction-tuned GGUF model that fits your RAM. Start with a 0.5B–1.5B parameter Q4 quantization. Check the exact model card and license before use.
- At least 3–6 GB free disk for a small model plus containers; larger models need more.

CPU-only inference may be slow. A free-tier VM may sleep, be reclaimed, impose bandwidth/egress limits, or prohibit sustained workloads. Check provider terms; no free compute is guaranteed.

## Run
1. Copy `.env.example` to `.env`.
2. Replace `APP_API_KEY` with a long random secret, e.g. `openssl rand -hex 32`.
3. Put one compatible GGUF file at `models/model.gguf`.
4. Start: `docker compose up -d --build`
5. Check: `curl http://localhost:8000/health`
6. API docs: `http://localhost:8000/docs`

## Test chat
```bash
curl http://localhost:8000/v1/chat/completions \
  -H "Authorization: Bearer YOUR_APP_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "local-gguf",
    "messages": [{"role":"user","content":"Explain Boolean algebra in two sentences."}],
    "max_tokens": 128,
    "temperature": 0.4
  }'
```

## Security before public deployment
- Do not expose port 8080 (the model server) to the public internet.
- Put the gateway behind HTTPS (Caddy, Nginx, or a managed TLS proxy).
- Change the API key; never commit `.env`.
- Add per-user quotas, request-size limits, audit logs, and abuse controls before sharing.
- Restrict SSH, patch the host, and back up configuration.
- For a public service, use a proper secrets manager and persistent monitoring.

## Architecture
Client -> HTTPS reverse proxy -> FastAPI gateway/auth -> llama.cpp HTTP server -> GGUF model.

## Next steps
- Add provider adapters only for official APIs and authorized free quotas.
- Add model registry with license, RAM estimate, context limit, and capability metadata.
- Add SQLite usage accounting, per-key rate limits, and benchmark tests.
- Add a queue for CPU-bound inference; start with one concurrent generation on a small VM.
