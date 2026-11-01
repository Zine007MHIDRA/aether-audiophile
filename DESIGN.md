# DESIGN.md — Aether Audiophile Design System

## 1. Brand Identity & Character
Aether is an obsidian-and-gold high-fidelity music streaming client designed for discerning listeners. The interface draws inspiration from precision high-end hi-fi audio equipment (McIntosh, Nagra, Devialet):
- Dark, tactile, solid surfaces rather than generic transparent glass.
- Warm champagne gold as a selective focus accent, never an ambient neon glow.
- Honest acoustics: no fabricated telemetry, fake LUFS, or unverified claims.

---

## 2. Core Dials
- **ENERGY: 2 (Refined & Intimate)**: Deliberate, calm layout. Visual weight comes from album artwork and typography, not decorative gradients or floating blur orbs.
- **RHYTHM: 2 (Structured Contrast)**: High-contrast hero spotlight balanced by a compact 5-column release grid and a dense, scannable tabular tracklist below.
- **MOTION: 2 (Hardware-grade Micro-transitions)**: 150–200ms easing transitions on interactive controls. Non-essential motion respects `prefers-reduced-motion`.

---

## 3. Calibrated Color Palette
| Token | Hex Value | Semantic Purpose |
|---|---|---|
| Neutral Base (`--aether-black`) | `#07080B` | Deepest foundation background |
| Surface Solid (`--aether-dark`) | `#0F1117` | Solid sidebar, header, and card backgrounds |
| Elevated Surface (`--aether-elevated`) | `#171923` | Raised panels, active states, and modals |
| Hairline Border (`--aether-border`) | `rgba(255, 255, 255, 0.08)` | Subtle structural division |
| Gold Accent (`--aether-gold`) | `#D4AF37` | Reserved strictly for active play states & focal accents |
| Gold Light (`--aether-gold-light`) | `#F3E5AB` | High-contrast label accents & scrub heads |
| Text Primary | `#FFFFFF` | Headings, active tracks, and primary navigation |
| Text Subdued | `#9499AA` | Artists, metadata, and inactive labels |
| Text Muted | `#5A5F72` | Timestamps, secondary indicators, and icons |

---

## 4. Typography Scale & Hierarchy
- **Primary Interface**: Clean sans-serif system font stack (`system-ui, -apple-system, sans-serif`).
- **Headings**: Semibold to Extrabold with tight letter-spacing (`tracking-tight`), avoiding uppercase shouting.
- **Monospace Reserved**: Monospace font (`font-mono`) is used **only** for real numerical data (time durations `03:42`, audio bitrates, and track numbers). It is never used decoratively on prose headings or form labels.

---

## 5. Border Radius System
A disciplined 3-tier radius scale prevents uniform "pill slop":
- **Small (`rounded-md`, 6px)**: Badges, status chips, audio tags, and small utility toggles.
- **Medium (`rounded-xl`, 12px)**: Cards, album art containers, form inputs, and buttons.
- **Large (`rounded-2xl`, 16px)**: Modals, primary hero spotlight, and floating PlayerBar dock.
- **Circular (`rounded-full`)**: Restricted strictly to circular media control buttons (Play/Pause) and slider thumb dots.

---

## 6. Depth & Material Restraint
- **Glassmorphism Dose Cap**: Restrict `backdrop-blur` strictly to the floating PlayerBar dock (`backdrop-blur-xl`). Sidebar, Mobile Navigation, and Modals use solid obsidian surfaces with crisp hairline borders (`bg-[#0A0B10]/95`).
- **Glow Restraint**: At most 1 element carries a soft glow (the primary active Play/Pause button). Sliders, badges, chips, and artwork remain matte with crisp borders.
