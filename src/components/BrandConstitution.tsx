import { useState } from "react";
import { Check, Copy } from "lucide-react";
import {
  COLOUR_ARCHITECTURE,
  DESIGN_TOKENS_SNIPPET,
  FOUNDING_PRINCIPLES,
} from "../data/dynastyData";

export function BrandConstitution() {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [copiedTokens, setCopiedTokens] = useState(false);

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      window.setTimeout(() => setCopiedHex((curr) => (curr === hex ? null : curr)), 1600);
    } catch {
      setCopiedHex(hex);
    }
  };

  const handleCopyTokens = async () => {
    try {
      await navigator.clipboard.writeText(DESIGN_TOKENS_SNIPPET);
      setCopiedTokens(true);
      window.setTimeout(() => setCopiedTokens(false), 1800);
    } catch {
      setCopiedTokens(true);
    }
  };

  return (
    <div className="space-y-8">
      {/* Identity Overview */}
      <div className="rounded-[14px] border border-[#AAB7C8]/50 dark:border-[#252F3D] bg-white dark:bg-[#080F1D] p-6 lg:p-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end border-b border-[#AAB7C8]/35 dark:border-[#252F3D] pb-6">
          <div className="lg:col-span-8 space-y-2">
            <p className="font-mono-label text-xs tracking-[0.16em] text-[#315D91] dark:text-[#C8A96B]">
              Cloud Dynasty Architecture · Design Constitution
            </p>
            <h2 className="font-heading text-3xl lg:text-4xl text-[#030509] dark:text-[#F4F3EF]">
              Beyond Boundaries, Beyond Time.{" "}
              <span className="italic text-[#315D91] dark:text-[#D9E0E8]">
                Applied to ANY-MODEL-X.
              </span>
            </h2>
          </div>

          <div className="lg:col-span-4 text-left lg:text-right text-xs text-[#929CAB]">
            <p className="font-heading italic text-lg text-[#030509] dark:text-[#F4F3EF]">
              “Royal in presence. Futuristic in execution. Eternal in identity.”
            </p>
          </div>
        </div>

        {/* 4 Founding Principles */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {FOUNDING_PRINCIPLES.map((principle) => (
            <div
              key={principle.id}
              className="rounded-[12px] border border-[#AAB7C8]/45 dark:border-[#252F3D] bg-[#F4F3EF]/60 dark:bg-[#030509] p-5 space-y-2"
            >
              <p className="font-mono-label text-xs text-[#315D91] dark:text-[#C8A96B]">
                {principle.index} · {principle.metricValue}
              </p>
              <h3 className="font-heading text-2xl text-[#030509] dark:text-[#F4F3EF]">
                {principle.title}
              </h3>
              <p className="text-xs text-[#080F1D]/80 dark:text-[#929CAB] leading-relaxed">
                {principle.summary}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Celestial Sovereignty Palette */}
      <div className="rounded-[14px] border border-[#AAB7C8]/50 dark:border-[#252F3D] bg-white dark:bg-[#080F1D] p-6 lg:p-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#AAB7C8]/35 dark:border-[#252F3D] pb-4">
          <div>
            <p className="font-mono-label text-xs tracking-[0.14em] text-[#315D91] dark:text-[#C8A96B]">
              Signature Colour Architecture
            </p>
            <h3 className="font-heading text-2xl text-[#030509] dark:text-[#F4F3EF]">
              The Celestial Sovereignty Palette
            </h3>
          </div>

          <button
            type="button"
            onClick={handleCopyTokens}
            className="cd-btn-metallic px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0"
          >
            {copiedTokens ? <Check size={13} /> : <Copy size={13} />}
            <span>{copiedTokens ? "Copied CSS Tokens" : "Copy CSS Tokens"}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {COLOUR_ARCHITECTURE.map((swatch) => {
            const copied = copiedHex === swatch.hex;
            return (
              <button
                key={swatch.hex}
                type="button"
                onClick={() => handleCopyHex(swatch.hex)}
                className="text-left rounded-[12px] border border-[#AAB7C8]/45 dark:border-[#252F3D] bg-[#F4F3EF]/60 dark:bg-[#030509] p-3.5 hover:border-[#C8A96B] transition-colors"
              >
                <div
                  className="h-12 w-full rounded-[8px] border border-[#AAB7C8]/40 dark:border-[#252F3D] mb-3"
                  style={{ backgroundColor: swatch.hex }}
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#030509] dark:text-[#F4F3EF]">
                    {swatch.name}
                  </span>
                  <span className="font-mono-label text-[11px] text-[#315D91] dark:text-[#C8A96B]">
                    {copied ? "Copied" : swatch.hex}
                  </span>
                </div>
                <p className="text-[11px] text-[#929CAB] mt-1">{swatch.role}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
