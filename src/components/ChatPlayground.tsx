import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  Check,
  Code2,
  Copy,
  RefreshCw,
  Send,
  Trash2,
} from "lucide-react";

export interface GatewayModel {
  id: string;
  object?: string;
  owned_by?: string;
  status?: string;
}

export interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  content: string;
  model?: string;
  latencySeconds?: number;
  rawPayload?: Record<string, unknown>;
}

interface ChatPlaygroundProps {
  models: GatewayModel[];
  selectedModel: string;
  onSelectModel: (model: string) => void;
  backendUrl: string;
  backendReachable: boolean;
  loadingModels: boolean;
  onRefreshModels: () => void;
  maxTokens: number;
  onChangeMaxTokens: (value: number) => void;
  temperature: number;
  onChangeTemperature: (value: number) => void;
  systemPrompt: string;
  onChangeSystemPrompt: (value: string) => void;
}

const SAMPLE_PROMPTS = [
  "Explain Boolean algebra in two sentences.",
  "Compare Q4_K_M and Q8_0 GGUF quantization for CPU inference.",
  "Summarize why local-first inference reduces operational risk.",
];

export function ChatPlayground({
  models,
  selectedModel,
  onSelectModel,
  backendUrl,
  backendReachable,
  loadingModels,
  onRefreshModels,
  maxTokens,
  onChangeMaxTokens,
  temperature,
  onChangeTemperature,
  systemPrompt,
  onChangeSystemPrompt,
}: ChatPlaygroundProps) {
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [prompt, setPrompt] = useState("");
  const [sending, setSending] = useState(false);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);
  const [showRawId, setShowRawId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
    } catch {
      setCopiedId(id);
    }
  };

  const handleSend = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = prompt.trim();
    if (!trimmed || sending) return;

    setErrorDetail(null);

    const userTurn: ChatTurn = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const nextTurns = [...turns, userTurn];
    setTurns(nextTurns);
    setPrompt("");
    setSending(true);

    const payloadMessages = [
      ...(systemPrompt.trim()
        ? [{ role: "system" as const, content: systemPrompt.trim() }]
        : []),
      ...nextTurns.map((turn) => ({
        role: turn.role,
        content: turn.content,
      })),
    ];

    try {
      const response = await fetch("/api/gateway/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: selectedModel,
          messages: payloadMessages,
          max_tokens: maxTokens,
          temperature,
        }),
      });

      const data = (await response.json()) as {
        detail?: unknown;
        model?: string;
        choices?: Array<{ message?: { content?: string } }>;
        any_model_x?: { latency_seconds?: number; backend?: string };
      };

      if (!response.ok) {
        const message =
          typeof data.detail === "string"
            ? data.detail
            : `Gateway returned HTTP ${response.status}`;
        setErrorDetail(message);
        return;
      }

      const assistantContent =
        data.choices?.[0]?.message?.content ?? JSON.stringify(data, null, 2);

      const assistantTurn: ChatTurn = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: assistantContent,
        model: data.model ?? selectedModel,
        latencySeconds: data.any_model_x?.latency_seconds,
        rawPayload: data as Record<string, unknown>,
      };

      setTurns((prev) => [...prev, assistantTurn]);
    } catch (err: unknown) {
      setErrorDetail(
        err instanceof Error ? err.message : "Failed to reach gateway endpoint."
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Panel: Gateway Configuration & Inference Parameters */}
      <aside className="lg:col-span-4 rounded-[14px] border border-[#AAB7C8]/50 dark:border-[#252F3D] bg-white dark:bg-[#080F1D] p-6 space-y-6">
        <div className="flex items-center justify-between gap-3 border-b border-[#AAB7C8]/35 dark:border-[#252F3D] pb-4">
          <div>
            <p className="font-mono-label text-[11px] tracking-[0.14em] text-[#315D91] dark:text-[#C8A96B]">
              Gateway Controls
            </p>
            <h2 className="font-heading text-2xl text-[#030509] dark:text-[#F4F3EF]">
              Inference Parameters
            </h2>
          </div>

          <button
            type="button"
            onClick={onRefreshModels}
            disabled={loadingModels}
            aria-label="Refresh backend models"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-[#AAB7C8]/55 dark:border-[#252F3D] text-xs font-medium text-[#080F1D] dark:text-[#D9E0E8] hover:border-[#C8A96B] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <RefreshCw
              size={13}
              className={loadingModels ? "animate-spin" : undefined}
              aria-hidden="true"
            />
            <span>Sync</span>
          </button>
        </div>

        {/* Target Model Selection */}
        <div className="space-y-2">
          <label
            htmlFor="model-select"
            className="block text-xs font-medium text-[#080F1D] dark:text-[#D9E0E8]"
          >
            Target Model
          </label>
          <select
            id="model-select"
            value={selectedModel}
            onChange={(e) => onSelectModel(e.target.value)}
            className="w-full rounded-[10px] bg-[#F4F3EF] dark:bg-[#030509] border border-[#AAB7C8]/60 dark:border-[#252F3D] px-3.5 py-2.5 text-sm text-[#030509] dark:text-[#F4F3EF] focus:outline-none focus:border-[#C8A96B]"
          >
            {models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.id}
              </option>
            ))}
          </select>
          <p className="font-mono-label text-[11px] text-[#315D91] dark:text-[#929CAB]">
            Backend: {backendUrl} ·{" "}
            {backendReachable ? "Connected" : "Awaiting llama.cpp server"}
          </p>
        </div>

        {/* System Prompt */}
        <div className="space-y-2">
          <label
            htmlFor="system-prompt"
            className="block text-xs font-medium text-[#080F1D] dark:text-[#D9E0E8]"
          >
            System Prompt
          </label>
          <textarea
            id="system-prompt"
            rows={3}
            value={systemPrompt}
            onChange={(e) => onChangeSystemPrompt(e.target.value)}
            placeholder="Optional system instruction prepended to messages..."
            className="w-full rounded-[10px] bg-[#F4F3EF] dark:bg-[#030509] border border-[#AAB7C8]/60 dark:border-[#252F3D] px-3.5 py-2.5 text-sm text-[#030509] dark:text-[#F4F3EF] placeholder:text-[#929CAB]/60 focus:outline-none focus:border-[#C8A96B] resize-y"
          />
        </div>

        {/* Max Tokens (1 - 1024) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="max-tokens"
              className="text-xs font-medium text-[#080F1D] dark:text-[#D9E0E8]"
            >
              Max Tokens
            </label>
            <span className="font-mono-label text-xs text-[#315D91] dark:text-[#C8A96B]">
              {maxTokens}
            </span>
          </div>
          <input
            id="max-tokens"
            type="range"
            min={1}
            max={1024}
            step={1}
            value={maxTokens}
            onChange={(e) => onChangeMaxTokens(Number(e.target.value))}
            className="w-full accent-[#C8A96B] cursor-pointer"
          />
          <div className="flex justify-between font-mono-label text-[11px] text-[#929CAB]">
            <span>1</span>
            <span>512</span>
            <span>1024</span>
          </div>
        </div>

        {/* Temperature (0.0 - 2.0) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="temperature"
              className="text-xs font-medium text-[#080F1D] dark:text-[#D9E0E8]"
            >
              Temperature
            </label>
            <span className="font-mono-label text-xs text-[#315D91] dark:text-[#C8A96B]">
              {temperature.toFixed(1)}
            </span>
          </div>
          <input
            id="temperature"
            type="range"
            min={0}
            max={2}
            step={0.1}
            value={temperature}
            onChange={(e) => onChangeTemperature(Number(e.target.value))}
            className="w-full accent-[#C8A96B] cursor-pointer"
          />
          <div className="flex justify-between font-mono-label text-[11px] text-[#929CAB]">
            <span>0.0 (Deterministic)</span>
            <span>2.0 (Creative)</span>
          </div>
        </div>

        {/* Route Summary */}
        <dl className="border-t border-[#AAB7C8]/35 dark:border-[#252F3D] pt-4 space-y-2 text-xs">
          <div className="flex justify-between gap-2">
            <dt className="text-[#929CAB]">Gateway Route</dt>
            <dd className="font-mono-label text-[#080F1D] dark:text-[#D9E0E8]">
              POST /v1/chat/completions
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-[#929CAB]">Schema Guard</dt>
            <dd className="font-mono-label text-[#080F1D] dark:text-[#D9E0E8]">
              Zod Strict Validation
            </dd>
          </div>
        </dl>
      </aside>

      {/* Right Panel: Live Inference Conversation & Diagnostic Output */}
      <section className="lg:col-span-8 rounded-[14px] border border-[#AAB7C8]/50 dark:border-[#252F3D] bg-white dark:bg-[#080F1D] flex flex-col min-h-[580px]">
        {/* Conversation Header */}
        <div className="px-6 py-4 border-b border-[#AAB7C8]/35 dark:border-[#252F3D] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-baseline gap-3">
            <h2 className="font-heading text-2xl text-[#030509] dark:text-[#F4F3EF]">
              Chat Completions Console
            </h2>
            <span className="font-mono-label text-xs text-[#929CAB]">
              {turns.length} {turns.length === 1 ? "message" : "messages"}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              setTurns([]);
              setErrorDetail(null);
            }}
            disabled={turns.length === 0 && !errorDetail}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-[#AAB7C8]/50 dark:border-[#252F3D] text-xs font-medium text-[#080F1D] dark:text-[#D9E0E8] hover:border-[#C8A96B] transition-colors disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            <Trash2 size={13} aria-hidden="true" />
            <span>Clear Session</span>
          </button>
        </div>

        {/* Message Stream */}
        <div className="flex-1 p-6 space-y-5 overflow-y-auto max-h-[520px]">
          {turns.length === 0 && !errorDetail && (
            <div className="py-10 space-y-6">
              <div className="space-y-2 max-w-xl">
                <p className="font-mono-label text-xs tracking-[0.14em] text-[#315D91] dark:text-[#C8A96B]">
                  Ready for Inference
                </p>
                <h3 className="font-heading text-3xl text-[#030509] dark:text-[#F4F3EF]">
                  Send a completion request through ANY-MODEL-X.
                </h3>
                <p className="text-sm text-[#080F1D]/75 dark:text-[#929CAB] leading-relaxed">
                  Requests pass through Zod schema validation and route to your
                  configured <code className="font-mono-label">LLAMA_BASE_URL</code>{" "}
                  ({backendUrl}).
                </p>
              </div>

              <div className="space-y-2">
                <p className="font-mono-label text-[11px] text-[#929CAB]">
                  Quick Test Prompts
                </p>
                <div className="flex flex-wrap gap-2">
                  {SAMPLE_PROMPTS.map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => setPrompt(sample)}
                      className="text-left text-xs px-3.5 py-2 rounded-[10px] border border-[#AAB7C8]/55 dark:border-[#252F3D] bg-[#F4F3EF]/70 dark:bg-[#101827]/70 text-[#080F1D] dark:text-[#D9E0E8] hover:border-[#C8A96B] transition-colors"
                    >
                      {sample}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {turns.map((turn) => (
            <div
              key={turn.id}
              className={`rounded-[12px] p-5 border ${
                turn.role === "user"
                  ? "bg-[#F4F3EF] dark:bg-[#101827] border-[#AAB7C8]/60 dark:border-[#252F3D]"
                  : "bg-white dark:bg-[#030509] border-[#C8A96B]/45 dark:border-[#C8A96B]/35"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#AAB7C8]/30 dark:border-[#252F3D]/80 pb-2.5 mb-3">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono-label font-medium text-[#315D91] dark:text-[#C8A96B]">
                    {turn.role === "user" ? "User" : "Assistant"}
                  </span>
                  {turn.model && (
                    <>
                      <span aria-hidden="true" className="text-[#929CAB]">·</span>
                      <span className="font-mono-label text-[#929CAB]">{turn.model}</span>
                    </>
                  )}
                  {turn.latencySeconds !== undefined && (
                    <>
                      <span aria-hidden="true" className="text-[#929CAB]">·</span>
                      <span className="font-mono-label text-[#929CAB]">
                        {turn.latencySeconds}s
                      </span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {turn.rawPayload && (
                    <button
                      type="button"
                      onClick={() =>
                        setShowRawId((curr) => (curr === turn.id ? null : turn.id))
                      }
                      className="inline-flex items-center gap-1 text-[11px] font-mono-label text-[#929CAB] hover:text-[#C8A96B] transition-colors"
                    >
                      <Code2 size={12} aria-hidden="true" />
                      <span>{showRawId === turn.id ? "Hide JSON" : "JSON"}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleCopyText(turn.id, turn.content)}
                    className="inline-flex items-center gap-1 text-[11px] font-mono-label text-[#929CAB] hover:text-[#C8A96B] transition-colors"
                  >
                    {copiedId === turn.id ? (
                      <>
                        <Check size={12} aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={12} aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="text-sm lg:text-base text-[#030509] dark:text-[#F4F3EF] whitespace-pre-wrap leading-relaxed">
                {turn.content}
              </div>

              {showRawId === turn.id && turn.rawPayload && (
                <pre className="mt-4 rounded-[10px] bg-[#080F1D] text-[#D9E0E8] border border-[#252F3D] p-4 font-mono-label text-xs overflow-x-auto">
                  <code>{JSON.stringify(turn.rawPayload, null, 2)}</code>
                </pre>
              )}
            </div>
          ))}

          {sending && (
            <div className="rounded-[12px] border border-[#AAB7C8]/45 dark:border-[#252F3D] p-5 bg-[#F4F3EF]/60 dark:bg-[#101827]/50">
              <p className="font-mono-label text-xs text-[#315D91] dark:text-[#C8A96B]">
                Dispatching completion request to {selectedModel}...
              </p>
            </div>
          )}

          {errorDetail && (
            <div
              role="alert"
              className="rounded-[12px] border border-[#C8A96B]/60 bg-[#C8A96B]/10 p-5 space-y-3"
            >
              <div className="flex items-center gap-2 text-xs font-mono-label text-[#080F1D] dark:text-[#C8A96B]">
                <AlertCircle size={15} aria-hidden="true" />
                <span>Upstream Inference Server Diagnostic</span>
              </div>
              <p className="text-sm text-[#030509] dark:text-[#F4F3EF] font-medium">
                {errorDetail}
              </p>
              <p className="text-xs text-[#080F1D]/80 dark:text-[#D9E0E8]/80 leading-relaxed">
                To run live completions, start a local <code className="font-mono-label">llama.cpp</code> server
                with <code className="font-mono-label">docker compose up -d --build</code> or set{" "}
                <code className="font-mono-label">LLAMA_BASE_URL</code> to a reachable OpenAI-compatible GGUF server.
              </p>
            </div>
          )}
        </div>

        {/* Prompt Composer */}
        <form
          onSubmit={handleSend}
          className="p-4 border-t border-[#AAB7C8]/35 dark:border-[#252F3D] flex flex-col sm:flex-row gap-3 items-stretch sm:items-end"
        >
          <div className="flex-1">
            <label htmlFor="chat-prompt" className="sr-only">
              Prompt message
            </label>
            <textarea
              id="chat-prompt"
              rows={2}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void handleSend();
                }
              }}
              placeholder="Enter a prompt for ANY-MODEL-X (Shift+Enter for new line)..."
              className="w-full rounded-[10px] bg-[#F4F3EF] dark:bg-[#030509] border border-[#AAB7C8]/60 dark:border-[#252F3D] px-4 py-2.5 text-sm text-[#030509] dark:text-[#F4F3EF] placeholder:text-[#929CAB]/60 focus:outline-none focus:border-[#C8A96B] resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={sending || !prompt.trim()}
            className="cd-btn-metallic px-6 py-3 text-xs font-medium tracking-wider uppercase whitespace-nowrap shrink-0 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A96B]"
          >
            <span>{sending ? "Running..." : "Send Completion"}</span>
            <Send size={14} aria-hidden="true" />
          </button>
        </form>
      </section>
    </div>
  );
}
