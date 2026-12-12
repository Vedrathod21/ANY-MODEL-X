import { useCallback, useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { TopBar, type WorkspaceTab } from "./components/TopBar";
import { ChatPlayground, type GatewayModel } from "./components/ChatPlayground";
import { ModelRegistry } from "./components/ModelRegistry";
import { ApiInspector } from "./components/ApiInspector";
import { BrandConstitution } from "./components/BrandConstitution";
import { GuideView } from "./components/GuideView";
import heroCitadelImg from "./assets/images/hero_celestial_citadel_1796849359786.jpg";
import lightRealmImg from "./assets/images/light_realm_sanctuary_1796849360658.jpg";

interface GatewayModelsResponse {
  backend_reachable: boolean;
  model_backend: string;
  default_model: string;
  data?: GatewayModel[];
}

export function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("playground");
  const [realm, setRealm] = useState<"dark" | "light">("dark");

  const [models, setModels] = useState<GatewayModel[]>([
    { id: "local-gguf", owned_by: "any-model-x", status: "checking-backend" },
  ]);
  const [selectedModel, setSelectedModel] = useState("local-gguf");
  const [defaultModel, setDefaultModel] = useState("local-gguf");
  const [backendUrl, setBackendUrl] = useState("http://llama:8080");
  const [backendReachable, setBackendReachable] = useState(false);
  const [loadingModels, setLoadingModels] = useState(true);

  const [maxTokens, setMaxTokens] = useState(256);
  const [temperature, setTemperature] = useState(0.7);
  const [systemPrompt, setSystemPrompt] = useState(
    "You are a concise, precise assistant running behind the ANY-MODEL-X gateway."
  );

  // Sync Tailwind .dark class on <html> for Dual-Theme (Infinite Black / Light Realm)
  useEffect(() => {
    const root = document.documentElement;
    if (realm === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [realm]);

  const fetchModels = useCallback(async () => {
    setLoadingModels(true);
    try {
      const response = await fetch("/api/gateway/models");
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = (await response.json()) as GatewayModelsResponse;

      setBackendUrl(data.model_backend || "http://llama:8080");
      setBackendReachable(Boolean(data.backend_reachable));
      setDefaultModel(data.default_model || "local-gguf");

      if (Array.isArray(data.data) && data.data.length > 0) {
        setModels(data.data);
        setSelectedModel((curr) =>
          data.data!.some((m) => m.id === curr)
            ? curr
            : data.data![0].id
        );
      }
    } catch {
      setBackendReachable(false);
    } finally {
      setLoadingModels(false);
    }
  }, []);

  useEffect(() => {
    void fetchModels();
  }, [fetchModels]);

  const handleOpenInPlayground = (modelId: string) => {
    setSelectedModel(modelId);
    setActiveTab("playground");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F3EF] dark:bg-[#030509] text-[#080F1D] dark:text-[#F4F3EF] transition-colors duration-300">
      <TopBar activeTab={activeTab} onSelectTab={setActiveTab} />

      <main className="flex-1 mx-auto w-full max-w-[1440px] px-6 lg:px-10 py-8 space-y-8">
        {/* Cloud Dynasty Framed Gateway Banner */}
        <section className="relative rounded-[14px] overflow-hidden border border-[#AAB7C8]/50 dark:border-[#252F3D] bg-[#080F1D]">
          <div className="absolute inset-0">
            <img
              src={realm === "dark" ? heroCitadelImg : lightRealmImg}
              alt="Cloud Dynasty celestial architectural horizon"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center opacity-45 dark:opacity-50"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#030509]/92 via-[#080F1D]/82 to-[#030509]/65"
            />
          </div>

          <div className="relative z-10 px-6 py-8 lg:px-10 lg:py-9 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="font-mono-label text-[11px] tracking-[0.18em] text-[#C8A96B]">
                Cloud Dynasty · Sovereign Inference Gateway
              </p>
              <h1 className="font-heading text-[clamp(2rem,3.4vw,3rem)] leading-[1.08] font-normal text-[#F4F3EF]">
                ANY-MODEL-X{" "}
                <span className="italic text-[#D9E0E8]">Control Console</span>
              </h1>
              <p className="text-sm text-[#D9E0E8]/85 leading-relaxed">
                CPU-first, OpenAI-compatible multi-model inference gateway routing{" "}
                <code className="font-mono-label text-[#C8A96B]">/v1/models</code> and{" "}
                <code className="font-mono-label text-[#C8A96B]">/v1/chat/completions</code>{" "}
                to local <code className="font-mono-label">llama.cpp</code> weights.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-[#D9E0E8]">
              <div className="border border-[#252F3D] bg-[#030509]/75 rounded-[10px] px-4 py-2.5 space-y-0.5">
                <p className="font-mono-label text-[10px] text-[#929CAB]">Active Model</p>
                <p className="font-mono-label text-xs text-[#F4F3EF]">{selectedModel}</p>
              </div>
              <div className="border border-[#252F3D] bg-[#030509]/75 rounded-[10px] px-4 py-2.5 space-y-0.5">
                <p className="font-mono-label text-[10px] text-[#929CAB]">Upstream Server</p>
                <p className="font-mono-label text-xs text-[#F4F3EF]">
                  {backendUrl} · {backendReachable ? "Connected" : "Offline"}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Workspace Toolbar: View Tabs + Cloud Dynasty Realm Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#AAB7C8]/40 dark:border-[#252F3D] pb-4">
          <div
            role="tablist"
            aria-label="ANY-MODEL-X Workspace Sections"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-[12px] bg-white dark:bg-[#080F1D] border border-[#AAB7C8]/50 dark:border-[#252F3D]"
          >
            {(
              [
                { id: "playground", label: "Chat Playground" },
                { id: "models", label: "Model Registry" },
                { id: "guide", label: "Guide" },
                { id: "api", label: "API & cURL" },
                { id: "brand", label: "Brand Constitution" },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 text-xs font-medium rounded-[9px] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A96B] ${
                    active
                      ? "bg-[#080F1D] dark:bg-[#101827] text-[#F4F3EF] border border-[#C8A96B]/45"
                      : "text-[#080F1D]/75 dark:text-[#929CAB] hover:text-[#030509] dark:hover:text-[#F4F3EF] border border-transparent"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Realm Switcher: Infinite Black vs Light Realm (Eternal Ivory) */}
          <div
            role="group"
            aria-label="Cloud Dynasty Visual Realm"
            className="inline-flex items-center gap-1 p-1 rounded-[12px] bg-white dark:bg-[#080F1D] border border-[#AAB7C8]/50 dark:border-[#252F3D]"
          >
            <button
              type="button"
              onClick={() => setRealm("dark")}
              aria-pressed={realm === "dark"}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[9px] text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                realm === "dark"
                  ? "bg-[#101827] text-[#F4F3EF] border border-[#C8A96B]/45"
                  : "text-[#080F1D]/75 dark:text-[#929CAB] hover:text-[#030509]"
              }`}
            >
              <Moon size={13} aria-hidden="true" />
              <span>Infinite Black</span>
            </button>
            <button
              type="button"
              onClick={() => setRealm("light")}
              aria-pressed={realm === "light"}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[9px] text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                realm === "light"
                  ? "bg-[#F4F3EF] text-[#030509] border border-[#AAB7C8]"
                  : "text-[#929CAB] hover:text-[#F4F3EF]"
              }`}
            >
              <Sun size={13} aria-hidden="true" />
              <span>Light Realm</span>
            </button>
          </div>
        </div>

        {/* Active Workspace View */}
        {activeTab === "playground" && (
          <ChatPlayground
            models={models}
            selectedModel={selectedModel}
            onSelectModel={setSelectedModel}
            backendUrl={backendUrl}
            backendReachable={backendReachable}
            loadingModels={loadingModels}
            onRefreshModels={fetchModels}
            maxTokens={maxTokens}
            onChangeMaxTokens={setMaxTokens}
            temperature={temperature}
            onChangeTemperature={setTemperature}
            systemPrompt={systemPrompt}
            onChangeSystemPrompt={setSystemPrompt}
          />
        )}

        {activeTab === "models" && (
          <ModelRegistry
            models={models}
            backendUrl={backendUrl}
            backendReachable={backendReachable}
            defaultModel={defaultModel}
            loading={loadingModels}
            onRefresh={fetchModels}
            onOpenInPlayground={handleOpenInPlayground}
          />
        )}

        {activeTab === "guide" && (
          <GuideView
            onOpenPlayground={() => setActiveTab("playground")}
            onOpenApi={() => setActiveTab("api")}
          />
        )}

        {activeTab === "api" && (
          <ApiInspector
            selectedModel={selectedModel}
            maxTokens={maxTokens}
            temperature={temperature}
          />
        )}

        {activeTab === "brand" && <BrandConstitution />}
      </main>

      {/* Quiet Sovereign Footer */}
      <footer className="border-t border-[#AAB7C8]/40 dark:border-[#252F3D] mt-12">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#929CAB]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-heading text-base tracking-[0.14em] text-[#080F1D] dark:text-[#F4F3EF]">
              CLOUD DYNASTY
            </span>
            <span aria-hidden="true">·</span>
            <span>ANY-MODEL-X Inference Gateway</span>
            <span aria-hidden="true">·</span>
            <span>Beyond Boundaries, Beyond Time</span>
          </div>

          <div className="flex items-center gap-6">
            <a href="/docs" className="hover:text-[#030509] dark:hover:text-[#F4F3EF] transition-colors">
              API Docs
            </a>
            <a href="/openapi.json" className="hover:text-[#030509] dark:hover:text-[#F4F3EF] transition-colors">
              OpenAPI Spec
            </a>
            <a href="/health" className="hover:text-[#030509] dark:hover:text-[#F4F3EF] transition-colors">
              Health
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
