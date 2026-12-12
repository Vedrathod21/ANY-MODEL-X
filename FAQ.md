# 🧑‍🔬 Frequently Asked Questions (FAQ)

---

## General Questions

### What is ANY-MODEL-X?
**ANY-MODEL-X** is a CPU-first, OpenAI-compatible multi-model inference gateway paired with an interactive web Control Console. It exposes `/health`, `/v1/models`, and `/v1/chat/completions` and routes inference requests to a local `llama.cpp` HTTP server running GGUF model weights.

### Why was this project created?
ANY-MODEL-X was built to provide a clean, sovereign, self-hosted gateway for running compact quantized AI models on CPU infrastructure without vendor lock-in, opaque pricing, or exposing raw model servers directly to the internet.

### Who can use this project?
Developers, AI researchers, students, and small teams who want a straightforward local inference gateway, a clean TypeScript reference implementation, and a built-in UI playground to test and inspect requests end to end.

---

## Installation Questions

### How do I install this project?
1. Clone the repository and run `npm install`.
2. Copy `.env.example` to `.env` and set `APP_API_KEY`, `DEFAULT_MODEL`, and `LLAMA_BASE_URL`.
3. Place a compatible GGUF model file at `models/model.gguf`.
4. Start the development server with `npm run dev` or launch the full container stack with `docker compose up -d --build`.

### What are the requirements?
- **Local Development**: Node.js 22+ and `npm`.
- **Model Execution**: Docker Engine + Docker Compose plugin (or an accessible `llama.cpp` HTTP server).
- **Hardware**: Recommended starting point is a Linux VM with 4 vCPU, 8–16 GB RAM, and 3–6 GB of free disk space for a `0.5B–1.5B` Q4 GGUF model.

---

## Technical Questions

### Which technologies are used?
- **Backend Gateway**: Node.js, Express 5, TypeScript, and Zod for strict request validation.
- **Frontend Workbench**: React 19, Vite, Tailwind CSS v4, and Lucide icons styled with the Cloud Dynasty design system.
- **Model Server**: `llama.cpp` HTTP server (`ghcr.io/ggml-org/llama.cpp:server`) loading GGUF weights.

### Can I modify the source code?
Yes. The gateway logic (`server.ts`) and React UI (`src/`) are modular and straightforward to extend—for example, adding model registries, custom rate limits, or new provider adapters.

### Does it support APIs?
Yes. ANY-MODEL-X exposes OpenAI-compatible REST endpoints:
- `GET /health` — Gateway health and configured backend URL.
- `GET /v1/models` — Lists available models (requires `Authorization: Bearer <APP_API_KEY>`).
- `POST /v1/chat/completions` — Proxies chat completion payloads (requires `Authorization: Bearer <APP_API_KEY>`).
- `GET /openapi.json` and `GET /docs` — OpenAPI 3.1.0 specification and endpoint reference.

---

## Contribution Questions

### How can I contribute?
Fork the repository, create a dedicated feature or fix branch, verify your changes with `npm run lint` and `npm run build`, and open a Pull Request following [CONTRIBUTING.md](CONTRIBUTING.md).

### How can I report bugs?
Open a GitHub Issue using the structured template at [.github/ISSUE_TEMPLATE/bug_report.md](.github/ISSUE_TEMPLATE/bug_report.md) with reproduction steps, environment details, and error logs.

---

## Support

For questions, feature ideas, or collaboration inquiries, open an issue on GitHub or connect with the author via the links in [AUTHOR/ABOUT.md](AUTHOR/ABOUT.md).
