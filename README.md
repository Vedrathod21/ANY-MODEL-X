# 🚀 ANY-MODEL-X

**CPU-first, OpenAI-compatible multi-model inference gateway and Cloud Dynasty Control Console.**

---

## 📌 What is this project?

**ANY-MODEL-X** is a lightweight, CPU-first inference gateway and web workbench built with Express, TypeScript, React, and Vite. It helps developers and users run local quantized GGUF language models via `llama.cpp` behind a unified, Bearer-authenticated OpenAI-compatible REST API (`/v1/models` and `/v1/chat/completions`) and an interactive web console.

---

## 🎯 Problem Statement

Many users and developers face challenges such as:

- **Vendor Lock-In & API Costs**: Relying exclusively on hosted third-party LLM APIs leads to recurring per-token costs and changing rate limits.
- **Data Sovereignty & Privacy**: Sensitive prompts and internal workflows often cannot leave local or self-hosted infrastructure.
- **GPU Hardware Barriers**: Dedicated GPU servers are costly, whereas many workloads only need small, quantized instruction-tuned models running reliably on standard CPU VMs.
- **Inconsistent Model Interfaces**: Switching between local model runners requires rewriting client code unless an OpenAI-compatible gateway standardizes the boundary.

---

## ✨ Features

- **OpenAI-Compatible Gateway API**: Exposes `/health`, `/v1/models`, `/v1/chat/completions`, `/openapi.json`, and `/docs`.
- **Bearer Key Authentication**: Secures `/v1/*` endpoints with `APP_API_KEY` verification.
- **Strict Zod Request Validation**: Validates `model`, `messages`, `max_tokens` (`1–1024`), and `temperature` (`0.0–2.0`) before forwarding to model compute.
- **Interactive Web Control Console**:
  - **Chat Playground**: Multi-turn completions testing with system prompt, token, temperature sliders, and raw JSON inspection.
  - **Model Registry**: Live `/v1/models` explorer with backend reachability diagnostics.
  - **End-to-End Guide**: Built-in documentation covering architecture, quickstart workflow, request lifecycle, and HTTP status codes.
  - **API & cURL Inspector**: Live endpoint probing (`/health`, `/openapi.json`) and synchronized cURL / TypeScript code snippets.
  - **Cloud Dynasty Dual-Realm UI**: Supports both **Infinite Black** and **Light Realm** themes.
- **Latency Telemetry Envelope**: Appends `any_model_x` gateway version, backend engine, and end-to-end latency in seconds to completion responses.
- **Isolated Model Storage**: Keeps GGUF model binaries outside the source tree in `./models`.

---

## 🛠️ Tech Stack

- **Runtime & Backend**: Node.js 22, Express 5, TypeScript, Zod, `tsx`
- **Frontend Console**: React 19, Vite, Tailwind CSS v4, Lucide Icons
- **Inference Engine**: `llama.cpp` HTTP server (`ghcr.io/ggml-org/llama.cpp:server`)
- **Containerization**: Docker & Docker Compose
- **Design System**: Cloud Dynasty Architecture (`Cormorant Garamond`, `Manrope`, `IBM Plex Mono`)

---

## 📥 Installation

### Prerequisites

- Node.js 22+ and npm (for local gateway & UI development)
- Docker Engine + Docker Compose plugin (for running the `llama.cpp` server)
- Recommended VM: 4 vCPU, 8–16 GB RAM, and 3–6 GB free disk space
- A small instruction-tuned GGUF model (start with `0.5B–1.5B` Q4 quantization)

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/Vedrathod21/ANY-MODEL-X.git
   cd ANY-MODEL-X
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   openssl rand -hex 32
   ```
   Set `APP_API_KEY`, `DEFAULT_MODEL`, and `LLAMA_BASE_URL` in `.env`:
   ```env
   APP_API_KEY=your_generated_secret_key
   DEFAULT_MODEL=local-gguf
   LLAMA_BASE_URL=http://localhost:8080
   ```

4. **Place GGUF model weights**
   ```bash
   mkdir -p models
   # Place your compatible model at models/model.gguf
   ```

5. **Run the application**
   - **Development (Gateway + Web UI on port 3000)**:
     ```bash
     npm run dev
     ```
   - **Production Build & Start**:
     ```bash
     npm run build
     NODE_ENV=production npm start
     ```
   - **Docker Compose (`llama.cpp` + gateway)**:
     ```bash
     docker compose up -d --build
     ```

---

## 🚀 How to Use

1. Open `http://localhost:3000` in your browser to access the **ANY-MODEL-X Control Console**.
2. Use the **Chat Playground** tab to configure your model, system prompt, `max_tokens`, and `temperature`, then send prompts.
3. Visit **Model Registry** to inspect detected models and backend reachability.
4. Open **Guide** for an interactive walkthrough of the request lifecycle and deployment steps.
5. Call the API directly using `curl`:
   ```bash
   curl http://localhost:3000/v1/chat/completions \
     -H "Authorization: Bearer YOUR_APP_API_KEY" \
     -H "Content-Type: application/json" \
     -d '{
       "model": "local-gguf",
       "messages": [{"role": "user", "content": "Explain Boolean algebra in two sentences."}],
       "max_tokens": 128,
       "temperature": 0.4
     }'
   ```

---

## 🏗️ Project Architecture

The project follows a modular architecture:

- **Input Layer**:
  - OpenAI-compatible HTTP endpoints (`/v1/models`, `/v1/chat/completions`), workbench proxy routes (`/api/gateway/*`), and the React Control Console UI.
- **Processing Layer**:
  - Express JSON parser with malformed-syntax error handling, Bearer API key authentication (`checkKey`), and strict Zod payload validation (`ChatRequestSchema`).
- **Logic Layer**:
  - Model discovery and upstream proxy orchestration targeting `LLAMA_BASE_URL`, request timeout control (`AbortSignal.timeout`), and `any_model_x` latency calculation.
- **Output Layer**:
  - Normalized OpenAI-compatible JSON completion responses, structured HTTP diagnostics (`401`, `422`, `502`, `503`), interactive UI response rendering, and OpenAPI `/docs` documentation.

---

## 💡 Why use this project?

- **Clean OpenAI Compatibility**: Drop-in compatibility with existing tools and scripts expecting `/v1/chat/completions`.
- **CPU-First Simplicity**: Designed specifically to run compact GGUF models without mandatory GPU infrastructure.
- **Built-In Visual Workbench**: Includes an integrated playground, model registry, live endpoint tester, and architecture guide out of the box.
- **Production-Minded Guardrails**: Keeps `llama.cpp` (port `8080`) private behind an authenticated Express gateway boundary.

---

## ❓ Frequently Asked Questions (FAQ)

### What is this project?
ANY-MODEL-X is a CPU-first, OpenAI-compatible multi-model inference gateway and web control console that bridges client requests to a local `llama.cpp` GGUF server.

### Is this project free?
Yes, ANY-MODEL-X is an open-source prototype. Make sure the GGUF model weights you choose have licenses permitting your intended use.

### How can I install it?
Clone the repository, run `npm install`, copy `.env.example` to `.env`, place a GGUF file at `models/model.gguf`, and run `npm run dev` (or `docker compose up -d --build`).

### Can developers contribute?
Yes! Contributions, bug reports, and improvements are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a Pull Request.

### Is it suitable for beginners?
Yes. The codebase is concise, uses standard TypeScript/Express/React patterns, and includes an interactive **Guide** tab inside the UI plus [FAQ.md](FAQ.md).

---

## 🤝 Contributing

Contributions are always welcome! Please review [CONTRIBUTING.md](CONTRIBUTING.md) for branch workflow, coding conventions, and testing guidelines.

---

## 🐛 Issues and Feedback

Found a bug or have an architectural suggestion? Please submit an issue using our template at [.github/ISSUE_TEMPLATE/bug_report.md](.github/ISSUE_TEMPLATE/bug_report.md).

---

## 📄 License

This project is open source. Review model card licenses independently before deploying any GGUF weights.

---

## ⭐ Support

If you find **ANY-MODEL-X** useful, consider starring the repository on GitHub (`Vedrathod21/ANY-MODEL-X`), sharing feedback, or contributing enhancements.

---

### 🏷️ Keywords
`any-model-x` · `llm-gateway` · `openai-compatible-api` · `llama-cpp` · `gguf` · `cpu-inference` · `local-llm` · `typescript` · `express` · `react` · `vite` · `self-hosted-ai` · `open-source-ai` · `cloud-dynasty`
