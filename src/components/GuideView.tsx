import { useState } from "react";
import { ArrowRight, ArrowUpRight, BookOpen, Check, Copy } from "lucide-react";

interface GuideViewProps {
  onOpenPlayground: () => void;
  onOpenApi: () => void;
}

interface E2EStage {
  step: string;
  title: string;
  component: string;
  summary: string;
  details: string;
  sampleCode: string;
  outcomes: string[];
}

const E2E_STAGES: E2EStage[] = [
  {
    step: "01",
    title: "Client Request",
    component: "Playground / cURL / SDK",
    summary: "An application sends an OpenAI-compatible HTTP request to the gateway.",
    details:
      "Any OpenAI-compatible SDK, frontend console, or cURL client targets POST /v1/chat/completions or GET /v1/models with a JSON body and Bearer token header.",
    sampleCode: `POST /v1/chat/completions
Authorization: Bearer <APP_API_KEY>
Content-Type: application/json

{
  "model": "local-gguf",
  "messages": [{ "role": "user", "content": "Explain Boolean algebra." }],
  "max_tokens": 256,
  "temperature": 0.7
}`,
    outcomes: [
      "Standard OpenAI request format requires zero proprietary client SDKs.",
      "Workbench UI routes through /api/gateway/chat so APP_API_KEY stays server-side.",
    ],
  },
  {
    step: "02",
    title: "Gateway Authentication",
    component: "checkKey() · Express Middleware",
    summary: "The gateway verifies the Bearer API key before touching model compute.",
    details:
      "Every external /v1/* call checks the Authorization header against process.env.APP_API_KEY. Missing or mismatched keys are rejected immediately.",
    sampleCode: `if (!authorization || authorization !== \`Bearer \${APP_KEY}\`) {
  return res.status(401).json({
    detail: "Missing or invalid API key"
  });
}`,
    outcomes: [
      "200 OK path continues when Bearer token matches APP_API_KEY.",
      "401 Unauthorized blocks unauthenticated traffic in sub-millisecond time.",
    ],
  },
  {
    step: "03",
    title: "Zod Schema Validation",
    component: "ChatRequestSchema · Zod",
    summary: "Malformed JSON and out-of-range parameters are caught cleanly.",
    details:
      "Incoming payloads are parsed with strict bounds: messages must contain at least 1 valid role/content item, max_tokens is clamped to 1–1024, and temperature is bounded to 0.0–2.0.",
    sampleCode: `const ChatRequestSchema = z.object({
  model: z.string().default(DEFAULT_MODEL),
  messages: z.array(ChatMessageSchema).min(1),
  max_tokens: z.number().int().min(1).max(1024).default(256),
  temperature: z.number().min(0).max(2).default(0.7),
});`,
    outcomes: [
      "400 Bad Request returned if raw JSON syntax is broken.",
      "422 Unprocessable Entity returns structured field validation issues.",
    ],
  },
  {
    step: "04",
    title: "Upstream Forward to llama.cpp",
    component: "LLAMA_BASE_URL · Port 8080",
    summary: "Validated requests proxy internally to the isolated llama.cpp inference server.",
    details:
      "The gateway attaches stream: false and a 300s timeout signal, forwarding the clean request to LLAMA_BASE_URL/v1/chat/completions where the GGUF weights execute on CPU.",
    sampleCode: `fetch(\`\${LLAMA_BASE_URL}/v1/chat/completions\`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ ...chatReq, stream: false }),
  signal: AbortSignal.timeout(300_000),
});`,
    outcomes: [
      "Port 8080 stays private inside the Docker network—never exposed publicly.",
      "503 Service Unavailable returned if llama.cpp is offline; 502 if upstream errors.",
    ],
  },
  {
    step: "05",
    title: "Response & Gateway Metadata",
    component: "any_model_x Envelope",
    summary: "Upstream completion returns enriched with gateway latency and backend metadata.",
    details:
      "When llama.cpp finishes token generation, the gateway preserves the OpenAI choices object, ensures the model field is populated, and appends latency telemetry.",
    sampleCode: `{
  "id": "chatcmpl-...",
  "model": "local-gguf",
  "choices": [{ "message": { "role": "assistant", "content": "..." } }],
  "any_model_x": {
    "gateway": "0.1.0",
    "latency_seconds": 1.428,
    "backend": "llama.cpp"
  }
}`,
    outcomes: [
      "Compatible with standard OpenAI response parsers out of the box.",
      "Measures end-to-end CPU inference latency per request in seconds.",
    ],
  },
];

const QUICKSTART_STEPS = [
  {
    step: "01",
    title: "Create Environment Config",
    description: "Copy .env.example to .env and generate a strong random secret for APP_API_KEY.",
    command: "cp .env.example .env && openssl rand -hex 32",
  },
  {
    step: "02",
    title: "Add GGUF Model Weights",
    description:
      "Place an instruction-tuned 0.5B–1.5B Q4 quantized GGUF file in the models directory outside source code.",
    command: "mkdir -p models && ls -lh models/model.gguf",
  },
  {
    step: "03",
    title: "Start Gateway & llama.cpp Stack",
    description:
      "Boot both the inference gateway and the private llama.cpp server with Docker Compose.",
    command: "docker compose up -d --build",
  },
  {
    step: "04",
    title: "Verify Health & Run First Prompt",
    description:
      "Confirm the gateway responds on /health, then run completions via the Playground tab or cURL.",
    command: "curl http://localhost:3000/health",
  },
];

export function GuideView({ onOpenPlayground, onOpenApi }: GuideViewProps) {
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const activeStage = E2E_STAGES[activeStageIdx] ?? E2E_STAGES[0];

  const handleCopyCommand = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCmd(id);
      window.setTimeout(() => setCopiedCmd((curr) => (curr === id ? null : curr)), 1600);
    } catch {
      setCopiedCmd(id);
    }
  };

  return (
    <div className="space-y-8">
      {/* 01. Introduction & Chapter Index */}
      <section className="rounded-[14px] border border-[#AAB7C8]/50 dark:border-[#252F3D] bg-white dark:bg-[#080F1D] p-6 lg:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#AAB7C8]/35 dark:border-[#252F3D] pb-6">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 font-mono-label text-xs tracking-[0.16em] text-[#315D91] dark:text-[#C8A96B]">
              <BookOpen size={14} aria-hidden="true" />
              <span>ANY-MODEL-X · End-to-End Architecture & Workflow Guide</span>
            </div>
            <h2 className="font-heading text-3xl lg:text-4xl text-[#030509] dark:text-[#F4F3EF]">
              Everything you need to understand, deploy, and operate{" "}
              <span className="italic text-[#315D91] dark:text-[#D9E0E8]">
                ANY-MODEL-X.
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenPlayground}
              className="cd-btn-metallic px-5 py-2.5 text-xs font-medium tracking-wider uppercase whitespace-nowrap shrink-0"
            >
              <span>Open Playground</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Quick Chapter Jump Strip */}
        <nav
          aria-label="Guide Chapters"
          className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-[#315D91] dark:text-[#AAB7C8]"
        >
          <a href="#guide-fundamentals" className="cd-nav-link py-1">01. What, Why & Purpose</a>
          <a href="#guide-architecture" className="cd-nav-link py-1">02. How It Works</a>
          <a href="#guide-easy-workflow" className="cd-nav-link py-1">03. Easy Workflow</a>
          <a href="#guide-e2e-workflow" className="cd-nav-link py-1">04. End-to-End Request Flow</a>
          <a href="#guide-ops" className="cd-nav-link py-1">05. Hardware & Security</a>
        </nav>
      </section>

      {/* 02. What it is / What it's for / Why it exists */}
      <section
        id="guide-fundamentals"
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        <article className="rounded-[14px] border border-[#AAB7C8]/50 dark:border-[#252F3D] bg-white dark:bg-[#080F1D] p-6 space-y-3">
          <p className="font-mono-label text-xs text-[#315D91] dark:text-[#C8A96B]">
            01 · What It Is (Kya Hai)
          </p>
          <h3 className="font-heading text-2xl text-[#030509] dark:text-[#F4F3EF]">
            CPU-First Inference Gateway
          </h3>
          <p className="text-sm text-[#080F1D]/80 dark:text-[#D9E0E8]/85 leading-relaxed">
            ANY-MODEL-X is a lightweight TypeScript & Express gateway paired with a
            local <code className="font-mono-label">llama.cpp</code> inference server. It
            exposes familiar OpenAI-compatible endpoints (
            <code className="font-mono-label">/v1/models</code> and{" "}
            <code className="font-mono-label">/v1/chat/completions</code>) backed by
            local GGUF model weights.
          </p>
        </article>

        <article className="rounded-[14px] border border-[#AAB7C8]/50 dark:border-[#252F3D] bg-white dark:bg-[#080F1D] p-6 space-y-3">
          <p className="font-mono-label text-xs text-[#315D91] dark:text-[#C8A96B]">
            02 · What It Is For (Kis Liye Hai)
          </p>
          <h3 className="font-heading text-2xl text-[#030509] dark:text-[#F4F3EF]">
            One Standardized API for Local Models
          </h3>
          <p className="text-sm text-[#080F1D]/80 dark:text-[#D9E0E8]/85 leading-relaxed">
            It lets your web apps, scripts, and internal tools talk to any open-weight
            GGUF model through a single authenticated gateway—without rewriting client
            integrations whenever you swap models or update compute nodes.
          </p>
        </article>

        <article className="rounded-[14px] border border-[#AAB7C8]/50 dark:border-[#252F3D] bg-white dark:bg-[#080F1D] p-6 space-y-3">
          <p className="font-mono-label text-xs text-[#315D91] dark:text-[#C8A96B]">
            03 · Why It Exists (Kyu Hai)
          </p>
          <h3 className="font-heading text-2xl text-[#030509] dark:text-[#F4F3EF]">
            Sovereignty, Privacy & Cost Control
          </h3>
          <p className="text-sm text-[#080F1D]/80 dark:text-[#D9E0E8]/85 leading-relaxed">
            GPU clusters are expensive and third-party APIs carry data-residency limits.
            ANY-MODEL-X runs quantized models on standard Linux CPU VMs, keeps model files
            outside the codebase (<code className="font-mono-label">./models</code>), and
            enforces Bearer auth + schema validation at the boundary.
          </p>
        </article>
      </section>

      {/* 03. How It Works (Architecture Pipeline) */}
      <section
        id="guide-architecture"
        className="rounded-[14px] border border-[#AAB7C8]/50 dark:border-[#252F3D] bg-white dark:bg-[#080F1D] p-6 lg:p-8 space-y-6"
      >
        <div className="space-y-1 border-b border-[#AAB7C8]/35 dark:border-[#252F3D] pb-4">
          <p className="font-mono-label text-xs tracking-[0.14em] text-[#315D91] dark:text-[#C8A96B]">
            System Architecture · Kaise Kaam Karta Hai
          </p>
          <h3 className="font-heading text-3xl text-[#030509] dark:text-[#F4F3EF]">
            Four-Layer Sovereign Execution Chain
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-stretch">
          {[
            {
              layer: "Layer 01",
              name: "Client / TLS Proxy",
              role: "Browser Console, cURL, or HTTPS reverse proxy (Caddy / Nginx).",
              target: "Public HTTPS",
            },
            {
              layer: "Layer 02",
              name: "ANY-MODEL-X Gateway",
              role: "Express + Zod boundary verifying Bearer key and request bounds.",
              target: "Port 3000",
            },
            {
              layer: "Layer 03",
              name: "llama.cpp Server",
              role: "Internal HTTP inference engine running CPU threads over GGUF.",
              target: "Private :8080",
            },
            {
              layer: "Layer 04",
              name: "GGUF Weights",
              role: "Read-only mounted model binary stored outside git history.",
              target: "./models/model.gguf",
            },
          ].map((node, idx) => (
            <div
              key={node.layer}
              className="relative rounded-[12px] border border-[#AAB7C8]/45 dark:border-[#252F3D] bg-[#F4F3EF]/60 dark:bg-[#030509] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-label text-[11px] text-[#315D91] dark:text-[#C8A96B]">
                    {node.layer}
                  </span>
                  {idx < 3 && (
                    <ArrowRight
                      size={14}
                      aria-hidden="true"
                      className="hidden md:block text-[#929CAB]"
                    />
                  )}
                </div>
                <h4 className="font-heading text-xl text-[#030509] dark:text-[#F4F3EF]">
                  {node.name}
                </h4>
                <p className="text-xs text-[#080F1D]/80 dark:text-[#929CAB] leading-relaxed">
                  {node.role}
                </p>
              </div>
              <p className="font-mono-label text-[11px] text-[#080F1D] dark:text-[#D9E0E8] border-t border-[#AAB7C8]/30 dark:border-[#252F3D] pt-3">
                {node.target}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 04. Easy Quickstart Workflow */}
      <section
        id="guide-easy-workflow"
        className="rounded-[14px] border border-[#AAB7C8]/50 dark:border-[#252F3D] bg-white dark:bg-[#080F1D] p-6 lg:p-8 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#AAB7C8]/35 dark:border-[#252F3D] pb-4">
          <div>
            <p className="font-mono-label text-xs tracking-[0.14em] text-[#315D91] dark:text-[#C8A96B]">
              Easy Workflow
            </p>
            <h3 className="font-heading text-3xl text-[#030509] dark:text-[#F4F3EF]">
              4-Step Local Deployment Workflow
            </h3>
          </div>
          <button
            type="button"
            onClick={onOpenApi}
            className="text-xs font-medium text-[#315D91] dark:text-[#C8A96B] hover:underline whitespace-nowrap shrink-0"
          >
            Jump to Live API & cURL Tester →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {QUICKSTART_STEPS.map((item) => {
            const isCopied = copiedCmd === item.step;
            return (
              <div
                key={item.step}
                className="rounded-[12px] border border-[#AAB7C8]/45 dark:border-[#252F3D] bg-[#F4F3EF]/60 dark:bg-[#030509] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <p className="font-mono-label text-xs text-[#315D91] dark:text-[#C8A96B]">
                    Step {item.step}
                  </p>
                  <h4 className="font-heading text-2xl text-[#030509] dark:text-[#F4F3EF]">
                    {item.title}
                  </h4>
                  <p className="text-xs text-[#080F1D]/80 dark:text-[#929CAB] leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-[8px] bg-[#080F1D] border border-[#252F3D] px-3.5 py-2.5">
                  <code className="font-mono-label text-xs text-[#D9E0E8] truncate">
                    {item.command}
                  </code>
                  <button
                    type="button"
                    onClick={() => handleCopyCommand(item.step, item.command)}
                    aria-label={`Copy command for step ${item.step}`}
                    className="inline-flex items-center gap-1 text-[11px] font-mono-label text-[#AAB7C8] hover:text-[#C8A96B] shrink-0"
                  >
                    {isCopied ? <Check size={12} /> : <Copy size={12} />}
                    <span>{isCopied ? "Copied" : "Copy"}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 05. Interactive End-to-End Request Lifecycle */}
      <section
        id="guide-e2e-workflow"
        className="rounded-[14px] border border-[#AAB7C8]/50 dark:border-[#252F3D] bg-white dark:bg-[#080F1D] p-6 lg:p-8 space-y-6"
      >
        <div className="space-y-1 border-b border-[#AAB7C8]/35 dark:border-[#252F3D] pb-4">
          <p className="font-mono-label text-xs tracking-[0.14em] text-[#315D91] dark:text-[#C8A96B]">
            End-to-End Workflow
          </p>
          <h3 className="font-heading text-3xl text-[#030509] dark:text-[#F4F3EF]">
            Interactive Request Lifecycle Inspector
          </h3>
          <p className="text-xs text-[#929CAB]">
            Select any stage below to inspect how a single prompt travels from client to model weights and back.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Stage Selector List */}
          <div
            role="tablist"
            aria-label="End-to-End Request Stages"
            className="lg:col-span-5 divide-y divide-[#AAB7C8]/35 dark:divide-[#252F3D] border-t border-b border-[#AAB7C8]/35 dark:border-[#252F3D]"
          >
            {E2E_STAGES.map((stage, idx) => {
              const selected = idx === activeStageIdx;
              return (
                <button
                  key={stage.step}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => setActiveStageIdx(idx)}
                  className={`w-full text-left py-4 px-4 transition-colors flex items-start gap-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A96B] ${
                    selected
                      ? "bg-[#F4F3EF] dark:bg-[#101827] text-[#030509] dark:text-[#F4F3EF]"
                      : "text-[#080F1D]/75 dark:text-[#929CAB] hover:bg-[#F4F3EF]/50 dark:hover:bg-[#101827]/40"
                  }`}
                >
                  <span
                    className={`font-mono-label text-xs mt-1 shrink-0 ${
                      selected ? "text-[#315D91] dark:text-[#C8A96B]" : "text-[#929CAB]"
                    }`}
                  >
                    {stage.step}
                  </span>
                  <div className="min-w-0">
                    <p className="font-heading text-xl leading-snug">{stage.title}</p>
                    <p className="font-mono-label text-[11px] text-[#929CAB] mt-0.5 truncate">
                      {stage.component}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Stage Details Panel */}
          <div
            role="tabpanel"
            className="lg:col-span-7 rounded-[12px] border border-[#AAB7C8]/45 dark:border-[#252F3D] bg-[#F4F3EF]/60 dark:bg-[#030509] p-6 space-y-5"
          >
            <div className="border-b border-[#AAB7C8]/35 dark:border-[#252F3D] pb-4">
              <p className="font-mono-label text-xs text-[#315D91] dark:text-[#C8A96B]">
                Stage {activeStage.step} · {activeStage.component}
              </p>
              <h4 className="font-heading text-2xl lg:text-3xl text-[#030509] dark:text-[#F4F3EF] mt-1">
                {activeStage.title}
              </h4>
              <p className="text-sm text-[#080F1D]/85 dark:text-[#D9E0E8]/85 mt-2 leading-relaxed">
                {activeStage.details}
              </p>
            </div>

            <pre className="rounded-[10px] bg-[#080F1D] text-[#D9E0E8] border border-[#252F3D] p-4 font-mono-label text-xs overflow-x-auto leading-relaxed">
              <code>{activeStage.sampleCode}</code>
            </pre>

            <ul className="space-y-1.5 text-xs text-[#080F1D]/80 dark:text-[#929CAB]">
              {activeStage.outcomes.map((line) => (
                <li key={line}>· {line}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 06. Hardware Sizing, Security & Error Reference */}
      <section
        id="guide-ops"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6"
      >
        <div className="lg:col-span-6 rounded-[14px] border border-[#AAB7C8]/50 dark:border-[#252F3D] bg-white dark:bg-[#080F1D] p-6 space-y-4">
          <div className="border-b border-[#AAB7C8]/35 dark:border-[#252F3D] pb-3">
            <p className="font-mono-label text-xs text-[#315D91] dark:text-[#C8A96B]">
              Hardware & Security Checklist
            </p>
            <h3 className="font-heading text-2xl text-[#030509] dark:text-[#F4F3EF]">
              Production Deployment Standards
            </h3>
          </div>

          <dl className="divide-y divide-[#AAB7C8]/30 dark:divide-[#252F3D]/70 text-xs">
            <div className="py-3 grid grid-cols-12 gap-3">
              <dt className="col-span-4 font-medium text-[#030509] dark:text-[#F4F3EF]">
                Starting VM
              </dt>
              <dd className="col-span-8 text-[#080F1D]/80 dark:text-[#929CAB]">
                4 vCPU and 8–16 GB RAM Linux VM with 3–6 GB free disk space.
              </dd>
            </div>
            <div className="py-3 grid grid-cols-12 gap-3">
              <dt className="col-span-4 font-medium text-[#030509] dark:text-[#F4F3EF]">
                Model Choice
              </dt>
              <dd className="col-span-8 text-[#080F1D]/80 dark:text-[#929CAB]">
                Start with a 0.5B–1.5B instruction-tuned Q4 GGUF model matching your license.
              </dd>
            </div>
            <div className="py-3 grid grid-cols-12 gap-3">
              <dt className="col-span-4 font-medium text-[#030509] dark:text-[#F4F3EF]">
                Network Rule
              </dt>
              <dd className="col-span-8 text-[#080F1D]/80 dark:text-[#929CAB]">
                Never expose port 8080 publicly; place the gateway behind TLS (Caddy / Nginx).
              </dd>
            </div>
            <div className="py-3 grid grid-cols-12 gap-3">
              <dt className="col-span-4 font-medium text-[#030509] dark:text-[#F4F3EF]">
                Secret Hygiene
              </dt>
              <dd className="col-span-8 text-[#080F1D]/80 dark:text-[#929CAB]">
                Rotate <code className="font-mono-label">APP_API_KEY</code> and never commit{" "}
                <code className="font-mono-label">.env</code> or model binaries to git.
              </dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-6 rounded-[14px] border border-[#AAB7C8]/50 dark:border-[#252F3D] bg-white dark:bg-[#080F1D] p-6 space-y-4">
          <div className="border-b border-[#AAB7C8]/35 dark:border-[#252F3D] pb-3">
            <p className="font-mono-label text-xs text-[#315D91] dark:text-[#C8A96B]">
              Gateway Status Codes
            </p>
            <h3 className="font-heading text-2xl text-[#030509] dark:text-[#F4F3EF]">
              HTTP Diagnostics Reference
            </h3>
          </div>

          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#AAB7C8]/35 dark:border-[#252F3D] font-mono-label text-[#929CAB]">
                <th className="py-2 pr-3 font-medium">Code</th>
                <th className="py-2 px-3 font-medium">Meaning</th>
                <th className="py-2 pl-3 font-medium">Resolution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#AAB7C8]/25 dark:divide-[#252F3D]/70">
              <tr>
                <td className="py-3 pr-3 font-mono-label text-[#315D91] dark:text-[#C8A96B]">200</td>
                <td className="py-3 px-3 text-[#030509] dark:text-[#F4F3EF]">Completion OK</td>
                <td className="py-3 pl-3 text-[#929CAB]">Returned with latency metadata.</td>
              </tr>
              <tr>
                <td className="py-3 pr-3 font-mono-label text-[#315D91] dark:text-[#C8A96B]">401</td>
                <td className="py-3 px-3 text-[#030509] dark:text-[#F4F3EF]">Invalid API Key</td>
                <td className="py-3 pl-3 text-[#929CAB]">Match Bearer token to APP_API_KEY.</td>
              </tr>
              <tr>
                <td className="py-3 pr-3 font-mono-label text-[#315D91] dark:text-[#C8A96B]">422</td>
                <td className="py-3 px-3 text-[#030509] dark:text-[#F4F3EF]">Validation Error</td>
                <td className="py-3 pl-3 text-[#929CAB]">Check messages, max_tokens (1–1024), temp (0–2).</td>
              </tr>
              <tr>
                <td className="py-3 pr-3 font-mono-label text-[#315D91] dark:text-[#C8A96B]">503</td>
                <td className="py-3 px-3 text-[#030509] dark:text-[#F4F3EF]">Backend Offline</td>
                <td className="py-3 pl-3 text-[#929CAB]">Verify llama.cpp is running at LLAMA_BASE_URL.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
