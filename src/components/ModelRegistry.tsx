import { useState } from "react";
import { ArrowUpRight, RefreshCw, Search } from "lucide-react";
import type { GatewayModel } from "./ChatPlayground";

interface ModelRegistryProps {
  models: GatewayModel[];
  backendUrl: string;
  backendReachable: boolean;
  defaultModel: string;
  loading: boolean;
  onRefresh: () => void;
  onOpenInPlayground: (modelId: string) => void;
}

export function ModelRegistry({
  models,
  backendUrl,
  backendReachable,
  defaultModel,
  loading,
  onRefresh,
  onOpenInPlayground,
}: ModelRegistryProps) {
  const [query, setQuery] = useState("");

  const filteredModels = models.filter((model) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      model.id.toLowerCase().includes(q) ||
      (model.owned_by ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="rounded-[14px] border border-[#AAB7C8]/50 dark:border-[#252F3D] bg-white dark:bg-[#080F1D] p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#AAB7C8]/35 dark:border-[#252F3D] pb-5">
          <div className="space-y-1">
            <p className="font-mono-label text-xs tracking-[0.14em] text-[#315D91] dark:text-[#C8A96B]">
              GET /v1/models
            </p>
            <h2 className="font-heading text-3xl text-[#030509] dark:text-[#F4F3EF]">
              Model Registry & Backend Target
            </h2>
            <p className="text-xs text-[#929CAB]">
              Upstream server: <span className="font-mono-label">{backendUrl}</span> · Default model:{" "}
              <span className="font-mono-label">{defaultModel}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search
                size={14}
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#929CAB]"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter model ID..."
                aria-label="Filter models by ID"
                className="pl-8 pr-3 py-2 rounded-[10px] bg-[#F4F3EF] dark:bg-[#030509] border border-[#AAB7C8]/60 dark:border-[#252F3D] text-xs text-[#030509] dark:text-[#F4F3EF] placeholder:text-[#929CAB]/60 focus:outline-none focus:border-[#C8A96B]"
              />
            </div>

            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] border border-[#AAB7C8]/55 dark:border-[#252F3D] text-xs font-medium text-[#080F1D] dark:text-[#D9E0E8] hover:border-[#C8A96B] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              <RefreshCw
                size={13}
                className={loading ? "animate-spin" : undefined}
                aria-hidden="true"
              />
              <span>Refresh Registry</span>
            </button>
          </div>
        </div>

        {/* High-Density Registry Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#AAB7C8]/40 dark:border-[#252F3D] text-[11px] font-mono-label text-[#929CAB]">
                <th className="py-3 pr-4 font-medium">Model Identifier</th>
                <th className="py-3 px-4 font-medium">Owner</th>
                <th className="py-3 px-4 font-medium">Reachability</th>
                <th className="py-3 pl-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#AAB7C8]/25 dark:divide-[#252F3D]/70 text-sm">
              {filteredModels.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-sm text-[#929CAB]">
                    No models matched "{query}". Clear the search filter or refresh the registry.
                  </td>
                </tr>
              ) : (
                filteredModels.map((model) => {
                  const statusText =
                    model.status ??
                    (backendReachable ? "Ready on llama.cpp" : "Backend not reachable");

                  return (
                    <tr
                      key={model.id}
                      className="hover:bg-[#F4F3EF]/60 dark:hover:bg-[#101827]/50 transition-colors"
                    >
                      <td className="py-3.5 pr-4 font-mono-label text-sm text-[#030509] dark:text-[#F4F3EF]">
                        {model.id}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#929CAB]">
                        {model.owned_by ?? "any-model-x"}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#080F1D] dark:text-[#D9E0E8]">
                        {statusText}
                      </td>
                      <td className="py-3.5 pl-4 text-right">
                        <button
                          type="button"
                          onClick={() => onOpenInPlayground(model.id)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#315D91] dark:text-[#C8A96B] hover:underline whitespace-nowrap shrink-0"
                        >
                          <span>Load in Playground</span>
                          <ArrowUpRight size={13} aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Local GGUF Provisioning Guide */}
      <div className="rounded-[14px] border border-[#AAB7C8]/50 dark:border-[#252F3D] bg-white dark:bg-[#080F1D] p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-1.5">
          <p className="font-mono-label text-xs text-[#C8A96B]">01. Place Model Weights</p>
          <p className="text-sm text-[#080F1D]/85 dark:text-[#D9E0E8]/85 leading-relaxed">
            Store an instruction-tuned 0.5B–1.5B Q4 GGUF file at{" "}
            <code className="font-mono-label">models/model.gguf</code> outside the source tree.
          </p>
        </div>

        <div className="space-y-1.5">
          <p className="font-mono-label text-xs text-[#C8A96B]">02. Boot Local Stack</p>
          <p className="text-sm text-[#080F1D]/85 dark:text-[#D9E0E8]/85 leading-relaxed">
            Run <code className="font-mono-label">docker compose up -d --build</code> to
            launch the <code className="font-mono-label">llama.cpp</code> server on port 8080.
          </p>
        </div>

        <div className="space-y-1.5">
          <p className="font-mono-label text-xs text-[#C8A96B]">03. Configure Gateway</p>
          <p className="text-sm text-[#080F1D]/85 dark:text-[#D9E0E8]/85 leading-relaxed">
            Set <code className="font-mono-label">APP_API_KEY</code>,{" "}
            <code className="font-mono-label">DEFAULT_MODEL</code>, and{" "}
            <code className="font-mono-label">LLAMA_BASE_URL</code> in{" "}
            <code className="font-mono-label">.env</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
