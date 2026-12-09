import express, { type NextFunction, type Request, type Response } from "express";
import { z } from "zod";

const PORT = 3000;
const HOST = "0.0.0.0";

const APP_KEY = process.env.APP_API_KEY || "dev-only-change-me";
const LLAMA_BASE_URL = (process.env.LLAMA_BASE_URL || "http://llama:8080").replace(/\/+$/, "");
const DEFAULT_MODEL = process.env.DEFAULT_MODEL || "local-gguf";

const app = express();

app.use(express.json());

// Handle malformed JSON bodies cleanly like FastAPI does
app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (err instanceof SyntaxError && "status" in err && (err as { status?: number }).status === 400) {
    res.status(400).json({ detail: "Invalid JSON request body" });
    return;
  }
  next(err);
});

const ChatMessageSchema = z.object({
  role: z.enum(["system", "user", "assistant"]),
  content: z.string(),
});

const ChatRequestSchema = z.object({
  model: z.string().default(DEFAULT_MODEL),
  messages: z.array(ChatMessageSchema).min(1),
  max_tokens: z.number().int().min(1).max(1024).default(256),
  temperature: z.number().min(0).max(2).default(0.7),
});

function checkKey(authorization: string | undefined, res: Response): boolean {
  if (!authorization || authorization !== `Bearer ${APP_KEY}`) {
    res.status(401).json({ detail: "Missing or invalid API key" });
    return false;
  }
  return true;
}

app.get("/", (_req: Request, res: Response) => {
  res.json({
    name: "ANY-MODEL-X",
    version: "0.1.0",
    status: "gateway-online",
    docs: "/docs",
  });
});

app.get("/health", (_req: Request, res: Response) => {
  res.json({
    status: "ok",
    model_backend: LLAMA_BASE_URL,
  });
});

app.get("/v1/models", async (req: Request, res: Response) => {
  if (!checkKey(req.header("authorization"), res)) {
    return;
  }

  try {
    const response = await fetch(`${LLAMA_BASE_URL}/v1/models`, {
      method: "GET",
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data: unknown = await response.json();
    res.json(data);
  } catch {
    res.json({
      object: "list",
      data: [
        {
          id: DEFAULT_MODEL,
          object: "model",
          owned_by: "any-model-x",
          status: "backend-not-reachable",
        },
      ],
    });
  }
});

app.post("/v1/chat/completions", async (req: Request, res: Response) => {
  if (!checkKey(req.header("authorization"), res)) {
    return;
  }

  const parsed = ChatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(422).json({ detail: parsed.error.issues });
    return;
  }

  const chatReq = parsed.data;
  const started = Date.now();

  const payload = {
    model: chatReq.model,
    messages: chatReq.messages,
    max_tokens: chatReq.max_tokens,
    temperature: chatReq.temperature,
    stream: false,
  };

  let upstreamResponse: globalThis.Response;
  try {
    upstreamResponse = await fetch(`${LLAMA_BASE_URL}/v1/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(300_000),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    res.status(503).json({ detail: `Model server unavailable: ${message}` });
    return;
  }

  if (!upstreamResponse.ok) {
    const detail = await upstreamResponse.text().catch(() => "");
    res.status(502).json({ detail: `Model server error: ${detail.slice(0, 500)}` });
    return;
  }

  const result = (await upstreamResponse.json()) as Record<string, unknown>;
  if (result.model === undefined) {
    result.model = chatReq.model;
  }
  result.any_model_x = {
    gateway: "0.1.0",
    latency_seconds: Number(((Date.now() - started) / 1000).toFixed(3)),
    backend: "llama.cpp",
  };

  res.json(result);
});

app.get("/openapi.json", (_req: Request, res: Response) => {
  res.json({
    openapi: "3.1.0",
    info: {
      title: "ANY-MODEL-X",
      version: "0.1.0",
      description: "CPU-first, multi-model inference gateway prototype.",
    },
    paths: {
      "/": {
        get: { summary: "Root gateway status", responses: { "200": { description: "OK" } } },
      },
      "/health": {
        get: { summary: "Health check", responses: { "200": { description: "OK" } } },
      },
      "/v1/models": {
        get: {
          summary: "List available models",
          security: [{ BearerAuth: [] }],
          responses: {
            "200": { description: "Model list" },
            "401": { description: "Missing or invalid API key" },
          },
        },
      },
      "/v1/chat/completions": {
        post: {
          summary: "OpenAI-compatible chat completions proxy",
          security: [{ BearerAuth: [] }],
          responses: {
            "200": { description: "Completion response" },
            "401": { description: "Missing or invalid API key" },
            "422": { description: "Validation error" },
            "502": { description: "Model server error" },
            "503": { description: "Model server unavailable" },
          },
        },
      },
    },
    components: {
      securitySchemes: {
        BearerAuth: { type: "http", scheme: "bearer" },
      },
    },
  });
});

app.get("/docs", (_req: Request, res: Response) => {
  res.type("html").send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>ANY-MODEL-X API Docs</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 780px; margin: 2rem auto; padding: 0 1rem; line-height: 1.5; color: #111; }
    code, pre { background: #f4f4f5; padding: 0.15rem 0.35rem; border-radius: 4px; font-size: 0.9rem; }
    pre { padding: 0.75rem 1rem; overflow-x: auto; }
    .endpoint { border: 1px solid #e4e4e7; border-radius: 6px; padding: 1rem; margin-bottom: 1rem; }
    .method { font-weight: 700; margin-right: 0.5rem; }
  </style>
</head>
<body>
  <h1>ANY-MODEL-X <small>v0.1.0</small></h1>
  <p>CPU-first, multi-model inference gateway prototype. OpenAPI spec: <a href="/openapi.json">/openapi.json</a></p>
  <div class="endpoint"><span class="method">GET</span><code>/</code> — Gateway metadata and status</div>
  <div class="endpoint"><span class="method">GET</span><code>/health</code> — Health and configured backend URL</div>
  <div class="endpoint"><span class="method">GET</span><code>/v1/models</code> — Requires <code>Authorization: Bearer &lt;APP_API_KEY&gt;</code></div>
  <div class="endpoint"><span class="method">POST</span><code>/v1/chat/completions</code> — Requires <code>Authorization: Bearer &lt;APP_API_KEY&gt;</code></div>
</body>
</html>`);
});

app.listen(PORT, HOST, () => {
  console.log(`ANY-MODEL-X gateway listening on http://${HOST}:${PORT}`);
});
