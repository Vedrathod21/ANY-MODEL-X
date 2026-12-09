import { useState } from "react";
import { Check, Copy, Play } from "lucide-react";

interface ApiInspectorProps {
  selectedModel: string;
  maxTokens: number;
  temperature: number;
}

export function ApiInspector({
  selectedModel,
  maxTokens,
  temperature,
}: ApiInspectorProps) {
  const [probeOutput, setProbeOutput] = useState<string | null>(null);
  const [probeTarget, setProbeTarget] = useState<string | null>(null);
  const [probing, setProbing] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const origin =
    typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";

  const curlChatSnippet = `curl ${origin}/v1/chat/completions \\
  -H "Authorization: Bearer YOUR_APP_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "${selectedModel}",
    "messages": [{"role": "user", "content": "Explain Boolean algebra in two sentences."}],
    "max_tokens": ${maxTokens},
    "temperature": ${temperature}
  }'`;

  const tsFetchSnippet = `const response = await fetch("${origin}/v1/chat/completions", {
  method: "POST",
  headers: {
    "Authorization": \`Bearer \${process.env.APP_API_KEY}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "${selectedModel}",
    messages: [{ role: "user", content: "Explain Boolean algebra in two sentences." }],
    max_tokens: ${maxTokens},
    temperature: ${temperature},
  }),
});`;

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1600);
    } catch {
      setCopiedKey(key);
    }
  };

  const runLiveEndpoint = async (endpoint: "/health" | "/api/gateway/models" | "/openapi.json") => {
    setProbing(true);
    setProbeTarget(endpoint);
    try {
      const response = await fetch(endpoint);
      const data: unknown = await response.json();
      setProbeOutput(JSON.stringify(data, null, 2));
    } catch (err: unknown) {
      setProbeOutput(
        JSON.stringify(
          { error: err instanceof Error ? err.message : "Request failed" },
          null,
          2
        )
      );
    } finally {
      setProbing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Live Endpoint Runner */}
      <div className="rounded-[14px] border border-[#AAB7C8]/50 dark:border-[#252F3D] bg-white dark:bg-[#080F1D] p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#AAB7C8]/35 dark:border-[#252F3D] pb-4">
          <div>
            <p className="font-mono-label text-xs tracking-[0.14em] text-[#315D91] dark:text-[#C8A96B]">
              Live Gateway Diagnostics
            </p>
            <h2 className="font-heading text-3xl text-[#030509] dark:text-[#F4F3EF]">
              Endpoint Verification
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {(["/health", "/api/gateway/models", "/openapi.json"] as const).map((ep) => (
              <button
                key={ep}
                type="button"
                disabled={probing}
                onClick={() => runLiveEndpoint(ep)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] border border-[#AAB7C8]/55 dark:border-[#252F3D] text-xs font-mono-label text-[#080F1D] dark:text-[#D9E0E8] hover:border-[#C8A96B] transition-colors disabled:opacity-50"
              >
                <Play size={12} aria-hidden="true" />
                <span>GET {ep}</span>
              </button>
            ))}
          </div>
        </div>

        {probeOutput ? (
          <div className="space-y-2">
            <p className="font-mono-label text-xs text-[#929CAB]">
              Response from {probeTarget}
            </p>
            <pre className="rounded-[10px] bg-[#030509] text-[#D9E0E8] border border-[#252F3D] p-4 font-mono-label text-xs overflow-x-auto max-h-72">
              <code>{probeOutput}</code>
            </pre>
          </div>
        ) : (
          <p className="text-sm text-[#929CAB]">
            Select any endpoint button above to inspect the live JSON response from your running Express server.
          </p>
        )}
      </div>

      {/* Synchronized cURL & TypeScript Snippets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-[14px] border border-[#AAB7C8]/50 dark:border-[#252F3D] bg-white dark:bg-[#080F1D] p-6 space-y-4">
          <div className="flex items-center justify-between gap-4 border-b border-[#AAB7C8]/35 dark:border-[#252F3D] pb-3">
            <div>
              <p className="font-mono-label text-xs text-[#315D91] dark:text-[#C8A96B]">
                Shell / cURL
              </p>
              <h3 className="font-heading text-2xl text-[#030509] dark:text-[#F4F3EF]">
                OpenAI-Compatible Request
              </h3>
            </div>
            <button
              type="button"
              onClick={() => handleCopy("curl", curlChatSnippet)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-[#AAB7C8]/55 dark:border-[#252F3D] text-xs font-medium text-[#080F1D] dark:text-[#D9E0E8] hover:border-[#C8A96B]"
            >
              {copiedKey === "curl" ? <Check size={13} /> : <Copy size={13} />}
              <span>{copiedKey === "curl" ? "Copied" : "Copy cURL"}</span>
            </button>
          </div>

          <pre className="rounded-[10px] bg-[#030509] text-[#D9E0E8] border border-[#252F3D] p-4 font-mono-label text-xs overflow-x-auto leading-relaxed">
            <code>{curlChatSnippet}</code>
          </pre>
        </div>

        <div className="rounded-[14px] border border-[#AAB7C8]/50 dark:border-[#252F3D] bg-white dark:bg-[#080F1D] p-6 space-y-4">
          <div className="flex items-center justify-between gap-4 border-b border-[#AAB7C8]/35 dark:border-[#252F3D] pb-3">
            <div>
              <p className="font-mono-label text-xs text-[#315D91] dark:text-[#C8A96B]">
                TypeScript / Node.js
              </p>
              <h3 className="font-heading text-2xl text-[#030509] dark:text-[#F4F3EF]">
                Server-Side Client Call
              </h3>
            </div>
            <button
              type="button"
              onClick={() => handleCopy("ts", tsFetchSnippet)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-[#AAB7C8]/55 dark:border-[#252F3D] text-xs font-medium text-[#080F1D] dark:text-[#D9E0E8] hover:border-[#C8A96B]"
            >
              {copiedKey === "ts" ? <Check size={13} /> : <Copy size={13} />}
              <span>{copiedKey === "ts" ? "Copied" : "Copy Code"}</span>
            </button>
          </div>

          <pre className="rounded-[10px] bg-[#030509] text-[#D9E0E8] border border-[#252F3D] p-4 font-mono-label text-xs overflow-x-auto leading-relaxed">
            <code>{tsFetchSnippet}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
