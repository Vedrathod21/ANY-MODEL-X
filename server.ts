import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express, { type NextFunction, type Request, type Response } from "express";
import { z } from "zod";

const PORT = 3000;
const HOST = "0.0.0.0";

const APP_KEY = process.env.APP_API_KEY || "dev-only-change-me";
const LLAMA_BASE_URL = (process.env.LLAMA_BASE_URL || "http://llama:8080").replace(/\/+$/, "");
const DEFAULT_MODEL = process.env.DEFAULT_MODEL || "local-gguf";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(express.json());

// Handle malformed JSON bodies cleanly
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

async function fetchGatewayModels() {
  try {
    const response = await fetch(`${LLAMA_BASE_URL}/v1/models`, {
      method: "GET",
      signal: AbortSignal.timeout(4000),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = (await response.json()) as Record<string, unknown>;
    return {
      reachable: true,
      backendUrl: LLAMA_BASE_URL,
      defaultModel: DEFAULT_MODEL,
      payload: data,
    };
  } catch {
    return {
      reachable: false,
      backendUrl: LLAMA_BASE_URL,
      defaultModel: DEFAULT_MODEL,
      payload: {
        object: "list",
        data: [
          {
            id: DEFAULT_MODEL,
            object: "model",
            owned_by: "any-model-x",
            status: "backend-not-reachable",
          },
        ],
      },
    };
  }
}

async function forwardChatCompletion(chatReq: z.infer<typeof ChatRequestSchema>) {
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
    return {
      ok: false as const,
      status: 503,
      detail: `Model server unavailable: ${message}`,
    };
  }

  if (!upstreamResponse.ok) {
    const detail = await upstreamResponse.text().catch(() => "");
    return {
      ok: false as const,
      status: 502,
      detail: `Model server error: ${detail.slice(0, 500)}`,
    };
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

  return {
    ok: true as const,
    status: 200,
    result,
  };
}

// Workbench proxy endpoints (server-side authenticated, no browser key exposure)
app.get("/api/gateway/overview", async (_req: Request, res: Response) => {
  const modelsResult = await fetchGatewayModels();
  res.json({
    name: "ANY-MODEL-X",
    version: "0.1.0",
    status: "gateway-online",
    model_backend: LLAMA_BASE_URL,
    default_model: DEFAULT_MODEL,
    backend_reachable: modelsResult.reachable,
    models: modelsResult.payload,
  });
});

app.get("/api/gateway/models", async (_req: Request, res: Response) => {
  const modelsResult = await fetchGatewayModels();
  res.json({
    backend_reachable: modelsResult.reachable,
    model_backend: modelsResult.backendUrl,
    default_model: modelsResult.defaultModel,
    ...modelsResult.payload,
  });
});

app.post("/api/gateway/chat", async (req: Request, res: Response) => {
  const parsed = ChatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(422).json({ detail: parsed.error.issues });
    return;
  }

  const outcome = await forwardChatCompletion(parsed.data);
  if (!outcome.ok) {
    res.status(outcome.status).json({ detail: outcome.detail });
    return;
  }

  res.json(outcome.result);
});

// Original OpenAI-compatible ANY-MODEL-X public gateway routes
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

  const modelsResult = await fetchGatewayModels();
  res.json(modelsResult.payload);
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

  const outcome = await forwardChatCompletion(parsed.data);
  if (!outcome.ok) {
    res.status(outcome.status).json({ detail: outcome.detail });
    return;
  }

  res.json(outcome.result);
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
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 780px; margin: 2rem auto; padding: 0 1rem; line-height: 1.5; color: #F4F3EF; background: #030509; }
    a { color: #C8A96B; }
    code, pre { background: #101827; padding: 0.15rem 0.35rem; border-radius: 4px; font-size: 0.9rem; color: #D9E0E8; }
    pre { padding: 0.75rem 1rem; overflow-x: auto; }
    .endpoint { border: 1px solid #252F3D; border-radius: 10px; padding: 1rem; margin-bottom: 1rem; background: #080F1D; }
    .method { font-weight: 700; margin-right: 0.5rem; color: #C8A96B; }
  </style>
</head>
<body>
  <h1>ANY-MODEL-X <small>v0.1.0</small></h1>
  <p>CPU-first, multi-model inference gateway prototype. OpenAPI spec: <a href="/openapi.json">/openapi.json</a> · <a href="/">Open ANY-MODEL-X Workbench</a></p>
  <div class="endpoint"><span class="method">GET</span><code>/health</code> — Health and configured backend URL</div>
  <div class="endpoint"><span class="method">GET</span><code>/v1/models</code> — Requires <code>Authorization: Bearer &lt;APP_API_KEY&gt;</code></div>
  <div class="endpoint"><span class="method">POST</span><code>/v1/chat/completions</code> — Requires <code>Authorization: Bearer &lt;APP_API_KEY&gt;</code></div>
</body>
</html>`);
});

async function startServer() {
  const clientDistDir = path.resolve(__dirname, "dist/client");
  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else if (existsSync(clientDistDir)) {
    app.use(express.static(clientDistDir));
    app.get("*splat", (_req: Request, res: Response) => {
      res.sendFile(path.join(clientDistDir, "index.html"));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`ANY-MODEL-X gateway & UI listening on http://${HOST}:${PORT}`);
  });
}

void startServer();
