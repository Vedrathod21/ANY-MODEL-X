import { useState } from "react";
import { Menu, X } from "lucide-react";
import { DynastyEmblem } from "./DynastyEmblem";

export type WorkspaceTab = "playground" | "models" | "guide" | "api" | "brand";

interface TopBarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
}

const NAV_ITEMS: { id: WorkspaceTab; label: string }[] = [
  { id: "playground", label: "Playground" },
  { id: "models", label: "Models" },
  { id: "guide", label: "Guide" },
  { id: "api", label: "API & cURL" },
  { id: "brand", label: "Brand System" },
];

export function TopBar({ activeTab, onSelectTab }: TopBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelect = (tab: WorkspaceTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F4F3EF]/85 dark:bg-[#030509]/85 backdrop-blur-md border-b border-[#AAB7C8]/45 dark:border-[#252F3D]">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleSelect("playground")}
          className="inline-flex items-center gap-3 whitespace-nowrap shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A96B] rounded-md px-1 py-1"
        >
          <DynastyEmblem size={26} />
          <span className="font-heading text-xl tracking-[0.16em] font-medium text-[#080F1D] dark:text-[#F4F3EF] whitespace-nowrap shrink-0">
            ANY-MODEL-X
          </span>
        </button>

        {/* Zone 2: 4 Concise Single-Line Workspace Views */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? "page" : undefined}
                onClick={() => handleSelect(item.id)}
                className={`cd-nav-link transition-colors duration-150 whitespace-nowrap shrink-0 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A96B] rounded-sm ${
                  isActive
                    ? "text-[#030509] dark:text-[#F4F3EF]"
                    : "text-[#315D91] dark:text-[#AAB7C8] hover:text-[#030509] dark:hover:text-[#F4F3EF]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/docs"
            className="hidden sm:inline-flex cd-btn-metallic px-5 py-2 text-xs font-medium tracking-wider uppercase whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A96B]"
          >
            API Docs
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#AAB7C8]/60 dark:border-[#252F3D] text-[#080F1D] dark:text-[#D9E0E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A96B]"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden border-t border-[#AAB7C8]/45 dark:border-[#252F3D] bg-[#F4F3EF] dark:bg-[#080F1D] px-6 py-3 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`text-left py-2.5 px-2 text-sm font-medium border-b border-[#AAB7C8]/30 dark:border-[#252F3D]/60 last:border-b-0 ${
                  isActive
                    ? "text-[#030509] dark:text-[#C8A96B]"
                    : "text-[#080F1D]/80 dark:text-[#D9E0E8]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <a
            href="/docs"
            className="mt-2 cd-btn-metallic px-4 py-2.5 text-xs font-medium tracking-wider uppercase text-center"
          >
            API Docs
          </a>
        </nav>
      )}
    </header>
  );
}
