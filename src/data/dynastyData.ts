export interface FoundingPrinciple {
  id: string;
  index: string;
  title: string;
  summary: string;
  doctrine: string;
  metricLabel: string;
  metricValue: string;
}

export interface PaletteSwatch {
  name: string;
  hex: string;
  token: string;
  role: string;
  meaning: string;
}

export interface EmpireVenture {
  id: string;
  index: string;
  name: string;
  category: "Infrastructure" | "Intelligence" | "Atelier";
  kicker: string;
  description: string;
  mandate: string;
  span: "wide" | "standard";
  year: string;
  deliverables: string[];
}

export interface CreationDiscipline {
  index: string;
  title: string;
  description: string;
}

export interface VisionHorizon {
  era: string;
  title: string;
  detail: string;
}

export interface LegacyMilestone {
  year: string;
  chapter: string;
  outcome: string;
}

export interface DynastyEndorsement {
  quote: string;
  author: string;
  role: string;
  organization: string;
}

export const FOUNDING_PRINCIPLES: FoundingPrinciple[] = [
  {
    id: "eternal",
    index: "01",
    title: "Eternal",
    summary: "Timeless architecture engineered to outlast ephemeral software cycles.",
    doctrine:
      "Every Cloud Dynasty interface, protocol, and physical artifact rejects seasonal ornamentation in favor of balanced proportion, lasting typography, and enduring material restraint.",
    metricLabel: "Design Horizon",
    metricValue: "Multi-Decade Continuity",
  },
  {
    id: "celestial",
    index: "02",
    title: "Celestial",
    summary: "Atmospheric depth drawn from high-altitude horizons and cosmic stillness.",
    doctrine:
      "Surfaces breathe with measured dark-sky luminosity—layered Midnight Navy glass over Infinite Black space, balanced by selective horizon light and unobstructed sightlines.",
    metricLabel: "Spatial Depth",
    metricValue: "60 / 30 / 10 Luminance",
  },
  {
    id: "sovereign",
    index: "03",
    title: "Sovereign",
    summary: "Quiet authority, independent infrastructure, and uncompromised identity.",
    doctrine:
      "Sovereignty begins at the foundation layer: self-hosted inference gateways, owned design tokens, and deliberate boundaries that protect craft and autonomy.",
    metricLabel: "Control Layer",
    metricValue: "Autonomous Stack",
  },
  {
    id: "intelligent",
    index: "04",
    title: "Intelligent",
    summary: "Precision, structural clarity, and purposeful technical execution.",
    doctrine:
      "Complexity is absorbed beneath calm surfaces. Every layout alignment, token variable, and computational route serves clarity without visual noise.",
    metricLabel: "Execution Standard",
    metricValue: "Zero-Clutter Precision",
  },
];

export const COLOUR_ARCHITECTURE: PaletteSwatch[] = [
  {
    name: "Infinite Black",
    hex: "#030509",
    token: "--cd-black",
    role: "Primary Canvas",
    meaning: "Boundless cosmic silence and foundational depth.",
  },
  {
    name: "Midnight Navy",
    hex: "#080F1D",
    token: "--cd-midnight",
    role: "Atmospheric Depth",
    meaning: "Nocturnal horizon for structural containment.",
  },
  {
    name: "Eternal Ivory",
    hex: "#F4F3EF",
    token: "--cd-ivory",
    role: "Primary Light & Contrast",
    meaning: "Clarity, editorial warmth, and The Light Realm.",
  },
  {
    name: "Royal Platinum",
    hex: "#AAB7C8",
    token: "--cd-platinum",
    role: "Intelligence & Borders",
    meaning: "Precision, structural hairlines, and silver restraint.",
  },
  {
    name: "Dynasty Gold",
    hex: "#C8A96B",
    token: "--cd-gold",
    role: "Selective Prestige",
    meaning: "Sovereign distinction used strictly at focal points.",
  },
  {
    name: "Cosmic Blue",
    hex: "#315D91",
    token: "--cd-blue",
    role: "Infinity Accent",
    meaning: "Expansive reach across systems and atmosphere.",
  },
  {
    name: "Nebula Violet",
    hex: "#6550A0",
    token: "--cd-violet",
    role: "Deep Horizon Gradient",
    meaning: "Subtle transition anchor paired solely with Cosmic Blue.",
  },
  {
    name: "Cloud Silver",
    hex: "#D9E0E8",
    token: "--cd-silver",
    role: "Secondary Text & Sheen",
    meaning: "Refined readability across dark glass planes.",
  },
];

export const EMPIRE_VENTURES: EmpireVenture[] = [
  {
    id: "sovereign-gateway",
    index: "01",
    name: "ANY-MODEL-X Sovereign Gateway",
    category: "Infrastructure",
    kicker: "Infrastructure · CPU-First Inference",
    description:
      "An OpenAI-compatible inference gateway engineered for autonomous local compute, deterministic routing, and air-gapped model orchestration.",
    mandate:
      "Built to keep foundational model execution sovereign on owned hardware without external vendor lock-in. Routes authenticated requests directly to local GGUF inference nodes.",
    span: "wide",
    year: "2026",
    deliverables: ["Bearer Key Auth Layer", "OpenAI-Compatible Schema", "Local llama.cpp Bridge"],
  },
  {
    id: "celestial-atelier",
    index: "02",
    name: "Cloud Dynasty Design Constitution",
    category: "Atelier",
    kicker: "Atelier · Brand Architecture",
    description:
      "The permanent design token library, editorial typography grammar, and spatial interface rules governing every Cloud Dynasty digital product.",
    mandate:
      "Establishes uncompromising visual consistency across web platforms, executive dashboards, and future physical-digital flagship experiences.",
    span: "standard",
    year: "2025",
    deliverables: ["Permanent CSS Token Spec", "Cormorant & Manrope System", "Dark / Light Contrast Grammar"],
  },
  {
    id: "horizon-intelligence",
    index: "03",
    name: "Horizon Intelligence Labs",
    category: "Intelligence",
    kicker: "Intelligence · Applied Systems",
    description:
      "Research division focused on compact reasoning models, latency-disciplined decision tooling, and high-trust institutional workflows.",
    mandate:
      "Transforms raw computational capacity into measured, calm decision instruments with zero interface clutter.",
    span: "standard",
    year: "2026",
    deliverables: ["Compact Model Benchmarks", "Structured Schema Validation", "Private Knowledge Indexing"],
  },
  {
    id: "eternal-surfaces",
    index: "04",
    name: "Midnight Glass Spatial Systems",
    category: "Atelier",
    kicker: "Atelier · Interface Engineering",
    description:
      "Architectural UI components calibrated for nocturnal legibility, reduced-motion accessibility, and 60/30/10 tonal restraint.",
    mandate:
      "Proves that digital luxury emerges from proportion, typographic cadence, and silence rather than decorative noise.",
    span: "wide",
    year: "2026",
    deliverables: ["Midnight Glass Primitives", "Metallic Hairline Controls", "WCAG AA Contrast Calibration"],
  },
];

export const CREATION_DISCIPLINES: CreationDiscipline[] = [
  {
    index: "01",
    title: "Architectural Precision",
    description:
      "Every grid alignment, container radius (10–16px), and 1px platinum hairline is governed by spatial mathematics before a single pixel renders.",
  },
  {
    index: "02",
    title: "Sovereign Execution",
    description:
      "From local CPU inference routes to hardened TypeScript APIs, our systems run deterministically without fragile external dependencies.",
  },
  {
    index: "03",
    title: "Measured Editorial Voice",
    description:
      "Cormorant Garamond headlines carry literary gravity while Manrope prose and IBM Plex Mono coordinates preserve effortless legibility.",
  },
  {
    index: "04",
    title: "Restrained Motion Craft",
    description:
      "Compositor-only transforms and 400ms settling curves bring atmosphere to life while honoring reduced-motion preferences unconditionally.",
  },
];

export const VISION_HORIZONS: VisionHorizon[] = [
  {
    era: "Phase I · 2026",
    title: "Unified Brand & Gateway Core",
    detail:
      "Establish the permanent Cloud Dynasty design constitution alongside sovereign local-first inference infrastructure.",
  },
  {
    era: "Phase II · 2027",
    title: "Multi-Division Product Suite",
    detail:
      "Extend Midnight Glass and Light Realm design tokens across executive intelligence portals and autonomous developer tools.",
  },
  {
    era: "Phase III · 2028+",
    title: "Global Sovereign Ecosystem",
    detail:
      "Unite independent creators, studios, and technical ventures under one timeless architectural standard.",
  },
];

export const LEGACY_MILESTONES: LegacyMilestone[] = [
  {
    year: "2024",
    chapter: "Founding Philosophy Articulated",
    outcome: "Defined the four pillars—Eternal, Celestial, Sovereign, Intelligent—and the Hybrid Eternal visual direction.",
  },
  {
    year: "2025",
    chapter: "The Eternal Design Constitution",
    outcome: "Codified ten non-negotiable standards eliminating trend-dependent templates and visual clutter across all properties.",
  },
  {
    year: "2026",
    chapter: "Seven-Pillar Digital Architecture",
    outcome: "Launched the unified Cloud Dynasty identity platform paired with the ANY-MODEL-X inference gateway.",
  },
];

export const DYNASTY_ENDORSEMENTS: DynastyEndorsement[] = [
  {
    quote:
      "Cloud Dynasty achieved what few modern technology houses dare attempt: stripping away spectacle until only proportion, clarity, and quiet authority remain.",
    author: "Arjun Mehta",
    role: "Principal Systems Architect",
    organization: "Meridian Sovereign Labs",
  },
  {
    quote:
      "The transition from Infinite Black into The Light Realm feels architectural rather than theatrical—every token has deliberate weight and restraint.",
    author: "Elena Rostova",
    role: "Editorial Design Director",
    organization: "Atelier Nord",
  },
];

export const DESIGN_TOKENS_SNIPPET = `:root {
  /* Core */
  --cd-black: #030509;
  --cd-midnight: #080F1D;
  --cd-surface: #101827;

  /* Typography */
  --cd-ivory: #F4F3EF;
  --cd-muted: #929CAB;
  --cd-silver: #D9E0E8;

  /* Accents */
  --cd-platinum: #AAB7C8;
  --cd-gold: #C8A96B;
  --cd-blue: #315D91;
  --cd-violet: #6550A0;

  /* Borders & Layout */
  --cd-border: #252F3D;
  --cd-radius: 14px;
  --cd-container: 1440px;
}`;
