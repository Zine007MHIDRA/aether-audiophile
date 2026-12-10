# DESIGN.md — Aether Audiophile Design System

## 1. Brand Identity & Character
Aether is a warm-carbon and brushed-copper high-fidelity music streaming client designed for discerning listeners. The interface draws inspiration from analog tube-amplifiers, anodized aluminum hardware, and archival vinyl liner notes:
- Warm, tactile anodized carbon surfaces rather than cold slate-black or generic transparent glass.
- Brushed copper (`#D97742`) as a singular focal accent for active playback and primary actions, paired with warm archival ivory ink (`#F4EFE6`).
- Honest acoustics: no fabricated telemetry, fake bitrates, or unverified claims.

---

## 2. Core Dials
- **Dial:** `ENERGY 2 / RHYTHM 2 / MOTION 2`
- **ENERGY: 2 (Refined & Intimate)**: Deliberate, calm studio-editorial layout. Visual weight comes from album artwork and serif/sans typographic contrast, not decorative gradients or floating blur orbs.
- **RHYTHM: 2 (Structured Contrast)**: High-contrast editorial hero spotlight balanced by a compact 5-column release grid and a dense, scannable tabular tracklist below.
- **MOTION: 2 (Hardware-grade Micro-transitions)**: 150–200ms easing transitions on interactive controls. Non-essential motion respects `prefers-reduced-motion`.

---

## 3. Calibrated Color Palette (Warm Carbon & Brushed Copper)
| Token | Hex / Value | WCAG Contrast | Semantic Purpose |
|---|---|---|---|
| Neutral Base (`--color-black`) | `#0B0A09` | — | Deepest canvas background, boot splash, PWA manifest |
| Surface Dark (`--color-dark`) | `#12100E` | — | Solid sidebar, mobile header, and main shell |
| Surface Card (`--color-surface`) | `#191614` | — | Track cards, idle filters, modal surfaces |
| Elevated Surface (`--color-elevated`) | `#211D1A` | — | Raised panels, hover states, active nav items |
| Highlight Surface (`--color-highlight`) | `#2C2723` | — | Slider tracks, skeleton blocks, active fills |
| Hairline Border (`--color-border`) | `rgba(245, 240, 232, 0.09)` | — | Subtle warm ivory structural division |
| Copper Accent (`--color-accent`) | `#D97742` | 5.7:1 vs `#0B0A09` | Active play states, primary CTAs, and focus rings |
| Copper Bright (`--color-accent-bright`) | `#EDA06D` | 8.1:1 on surface | Hover accents, active track title tint, scrub heads |
| Copper Deep (`--color-accent-deep`) | `#A85327` | — | Pressed copper gradient anchor |
| Text Primary (`--color-text`) | `#F4EFE6` | 16.5:1 on dark | Warm archival ivory headings, tracks, primary nav |
| Text Subdued (`--color-subdued`) | `#B5ADA3` | 8.1:1 on surface | Artists, descriptions, and inactive labels |
| Text Muted (`--color-muted`) | `#8D857B` | 4.7:1 on surface | Timestamps, secondary indicators, and icons |

---

## 4. Typography Scale & Hierarchy
- **Display Serif (`Instrument Serif`, 400 normal & italic)**: Editorial voice for hero spotlights, playlist/vault `h1` titles, section headers, and the Aether logotype. Always rendered at `font-normal` (never faux-bolded) with `-0.02em` tracking.
- **Interface Sans (`Plus Jakarta Sans`, 400/500/600/700)**: Primary UI typography across navigation, track titles, artists, forms, modals, and buttons.
- **Telemetry Mono (`IBM Plex Mono`, 400/500/600)**: Reserved **strictly** for real numerical/technical readouts (`03:42` timecodes with `tabular-nums`, `#1` chart ranks, EQ frequency/dB figures, track counts, and `<kbd>` keycaps). Never used decoratively on prose headings or form labels.

---

## 5. Border Radius System
A disciplined 3-tier radius scale prevents uniform pill bloat:
- **Small (`rounded-md`, 6px)**: Rank tags, audio chips, and compact utility toggles.
- **Medium (`rounded-xl`, 12px)**: Cards, album art containers, form inputs, and action buttons.
- **Large (`rounded-2xl`, 16px)**: Modals, primary hero spotlight, sidebar shell, and floating PlayerBar dock.
- **Circular (`rounded-full`)**: Restricted strictly to circular media control buttons (Play/Pause) and slider thumb dots.

---

## 6. Depth & Material Restraint
- **Glassmorphism Dose Cap**: Restrict `backdrop-blur` strictly to the floating PlayerBar dock (`backdrop-blur-xl`). Sidebar, Mobile Navigation, and Modals use solid warm-carbon surfaces with crisp hairline borders.
- **Glow Restraint**: At most 1 element carries a soft copper halo (the primary active Play/Pause button). Sliders, badges, chips, and artwork remain matte with crisp borders.
