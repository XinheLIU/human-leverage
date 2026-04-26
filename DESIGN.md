# Design System — Human-Leverage

> Always read this file before making any visual or UI decisions.
> All font choices, colors, spacing, and aesthetic direction are defined here.
> Do not deviate without explicit user approval. In QA mode, flag any code that doesn't match this file.

---

## Product Context

- **What this is:** An ambient personal OS for agency — not a productivity app, but a system that coaches you through a Telegram bot, tracks goal-reality alignment across life domains, and builds a compounding knowledge graph from your reflections, books, and calendar.
- **Who it's for:** Ambitious knowledge workers and builders — the "deep generalist" type who want to close their Think-Do gap. Startup/tech crowd including Chinese professionals (Feishu channel).
- **Space/industry:** Personal coaching × knowledge management × ambient AI. Adjacent to Reflect, Linear, Superhuman — but different.
- **Project type:** Web dashboard (Next.js) + Telegram bot. Dashboard is the primary visual design challenge.

---

## Aesthetic Direction

- **Direction:** Industrial-Editorial, Dark-First, Warm
- **Decoration level:** Intentional — typography and data do the work. Amber glow on key metrics (Think-Do ratio, goal alignment score) as the only expressive moment. No gradients, no patterns. Decoration = emphasis on the numbers that matter.
- **Mood:** Cockpit energy. The dashboard feels like a personal war room — data-dense, intentional, commanding. Warm where every other ambient AI product is cold. Serious without being sterile. You should feel like you're checking your vital signs, not browsing a wellness app.
- **Design risk taken:** The entire ambient AI / personal OS category (Reflect, Superhuman, Obsidian, Perplexity) uses purple-on-dark as the intelligence metaphor. Human-Leverage uses **amber** instead — warm, urgent, forward motion. "Fire your feet" not "expand your mind." This is the primary visual identity signal.
- **Reference sites:** https://linear.app (grid discipline), https://reflect.app (minimal restraint) — studied but deliberately diverged from in color and warmth.

---

## Typography

- **Display / Hero:** `General Sans` — confident, slightly geometric, not cold. Use for: product name, page headings, section titles, review headlines.
  - Weights used: 400, 500, 600, 700
  - Letter-spacing: -0.02em to -0.03em at large sizes
  - CDN: `https://api.fontshare.com/v2/css?f[]=general-sans@400,500,600,700&display=swap`

- **Body / UI:** `Instrument Sans` — warm and readable at small sizes. Use for: body copy, labels, nav items, form elements, AI coaching text, all UI text.
  - Weights used: 400, 500, 600
  - Italic: yes (for pull quotes and coaching voice)
  - CDN: `https://fonts.googleapis.com/css2?family=Instrument+Sans:ital,wght@0,400;0,500;0,600;1,400&display=swap`

- **Data / Numbers:** `JetBrains Mono` — clean, technical, precise. Use for: Think-Do ratio, goal percentages, streaks, dates, hex values, all numeric data. Always use `font-variant-numeric: tabular-nums`.
  - Weights used: 400, 500, 600
  - CDN: `https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&display=swap`

- **Code / Mono accents:** `JetBrains Mono` (same as data) — for code blocks and any monospace UI accent text.

### Type Scale

| Name | Size | Weight | Usage |
|------|------|--------|-------|
| `display-xl` | 36px | 700 | Hero headings, review page H1 |
| `display-lg` | 28px | 700 | Major section headings |
| `display-md` | 22px | 600 | Page titles, modal headings |
| `display-sm` | 18px | 600 | Card headings, sidebar titles |
| `body-lg` | 15px | 400/500 | Primary body text |
| `body-md` | 14px | 400/500 | Default UI text |
| `body-sm` | 13px | 400/500 | Secondary text, nav items |
| `caption` | 12px | 400/500 | Labels, helper text |
| `mono-xl` | 36px | 600 | Large metric display (Think-Do ratio) |
| `mono-lg` | 24px | 600 | Medium metrics (streak count) |
| `mono-md` | 14px | 500 | Data tables, inline numbers |
| `mono-sm` | 11px | 500/600 | Section labels, category tags (uppercase + letter-spacing) |

---

## Color

### Dark Mode (default)

| Role | Token | Hex | Usage |
|------|-------|-----|-------|
| Background | `--bg` | `#0F0F0F` | Page background — deep charcoal, not pure black |
| Surface 1 | `--surface-1` | `#181818` | Card backgrounds, sidebar |
| Surface 2 | `--surface-2` | `#222222` | Inputs, secondary cards, hover states |
| Surface 3 | `--surface-3` | `#2C2C2C` | Tertiary surfaces, progress bar backgrounds |
| Border | `--border` | `#2E2E2E` | All borders |
| Border Subtle | `--border-subtle` | `#1C1C1C` | Dividers within sections |
| Text Primary | `--text-primary` | `#F0F0F0` | Main readable text |
| Text Secondary | `--text-secondary` | `#BBBBBB` | Supporting text |
| Text Muted | `--text-muted` | `#888888` | Labels, hints, disabled-adjacent |
| Text Disabled | `--text-disabled` | `#555555` | Truly disabled states |
| **Amber** ★ | `--amber` | `#E8A020` | Primary accent — all interactive elements, key metrics, CTAs |
| Amber Hover | `--amber-hover` | `#F0AD2A` | Amber hover state |
| Amber Dim | `--amber-dim` | `rgba(232,160,32,0.14)` | Amber tinted backgrounds |
| Amber Border | `--amber-border` | `rgba(232,160,32,0.25)` | Amber tinted borders |
| Amber Glow | `--amber-glow` | `0 0 24px rgba(232,160,32,0.35), 0 0 8px rgba(232,160,32,0.2)` | text-shadow on hero metrics ONLY |
| Success | `--success` | `#22C55E` | Goal hit, on track |
| Error | `--error` | `#EF4444` | Goal missed, critical alert |
| Warning | `--warning` | `#F59E0B` | At risk, approaching deadline |
| Info | `--info` | `#60A5FA` | Thinking entries, informational |

### Light Mode

| Role | Hex |
|------|-----|
| Background | `#F8F7F4` (warm parchment, not pure white) |
| Surface 1 | `#FFFFFF` |
| Surface 2 | `#F2F1ED` |
| Border | `#E0DFDB` |
| Text Primary | `#111111` |
| Amber accent | `#C47F10` (darkened for contrast on light) |

### Approach: Restrained
Color is rare and meaningful. Amber appears only on: active state, primary CTA buttons, key metric numbers, the AI insight card border. Everything else is neutral. Color = signal, not decoration.

---

## Spacing

- **Base unit:** 8px
- **Density:** Comfortable — not Notion's sparse whitespace, not a packed data terminal. Data breathes.

| Token | Value | Usage |
|-------|-------|-------|
| `space-1` | 4px | Tight internal gaps (icon + label) |
| `space-2` | 8px | Default internal padding |
| `space-3` | 12px | Card internal padding (compact) |
| `space-4` | 16px | Card internal padding (standard) |
| `space-5` | 20px | Section internal padding |
| `space-6` | 24px | Main content padding |
| `space-8` | 32px | Between major groups |
| `space-10` | 40px | Between sections |
| `space-12` | 48px | Large section gaps |
| `space-16` | 64px | Page-level vertical rhythm |

---

## Layout

- **Approach:** Hybrid — grid-disciplined for the data dashboard (goal cockpit, metrics, progress), slight editorial asymmetry for the weekly/monthly review pages. The review screen should feel like opening a letter from your past self, not reading a report. Emotional contrast creates meaning.
- **Dashboard grid:** 4-column stat row, 4-column goal domain grid, full-width AI insight card
- **Review layout:** 2-column (editorial main + sidebar), asymmetric (roughly 60/40)
- **Sidebar width:** 200px fixed
- **Max content width:** 1280px
- **Sidebar nav state:** Active item uses `--amber-dim` background + `--amber` text (not a solid color fill)

### Border Radius — Tight Scale

| Token | Value | Usage |
|-------|-------|-------|
| `--radius-sm` | 4px | Buttons, inputs, small chips |
| `--radius-md` | 6px | Tags, badges, tooltips |
| `--radius-lg` | 10px | Cards, panels, goal cards |
| `--radius-xl` | 14px | App chrome (browser-style containers) |
| `--radius-full` | 9999px | Badges/pills only — avatars, streak dots |

**Rule:** Nothing uses bubbly border-radius (16px+) except the app chrome container. Tight radii = serious tool, not toy.

---

## Motion

- **Approach:** Intentional — every animation means something. No decorative motion.

| Type | Duration | Easing | Usage |
|------|----------|--------|-------|
| Micro | 80–100ms | `ease-out` | Button hover, focus ring |
| Short | 150–200ms | `ease-out` | Dropdown open, tooltip appear |
| Medium | 250–350ms | `ease-in-out` | Card entrance, modal open |
| Long | 400–600ms | `ease-in-out` | Progress bar count-up on load, page transition |

**Specific rules:**
- Progress bars count up on first render (600ms, ease-out) — the motion communicates momentum
- Goal state changes (complete → done) get a 200ms fill animation
- No scroll-driven or decorative animations
- Reduce motion: always respect `prefers-reduced-motion`

---

## Component Patterns

### Buttons
- **Primary:** Amber fill (`#E8A020`), dark text (`#0F0F0F`), `--radius-sm`. Font-weight 600.
- **Secondary:** `--surface-2` fill, border `--border`, hover border `--amber-border`. Font-weight 500.
- **Ghost:** Transparent, text `--text-secondary`, hover bg `--surface-2`. No border.
- **Danger:** `--error-dim` fill, text `--error`, border `rgba(239,68,68,0.2)`.
- **No gradient buttons.** Primary CTA is flat amber, full stop.

### Badges / Pills
- Always `--radius-full`. Small text (11px), font-weight 600, letter-spacing 0.04em, uppercase.
- Success: `--success-dim` bg + `--success` text
- Error: `--error-dim` bg + `--error` text
- Amber: `--amber-dim` bg + `--amber` text
- Warning: `--warning-dim` bg + `--warning` text

### Metrics (Think-Do ratio, alignment score, streak)
- Font: `JetBrains Mono`, large size (24–36px), weight 600
- Key hero metric (Think-Do ratio on dashboard): color `--amber` + `text-shadow: var(--amber-glow)`. Use sparingly — 1 glowing number per screen.
- Supporting metrics: `--text-primary`, no glow.

### AI Insight Card
- Border: `--amber-border`
- Background: `--surface-2`
- Icon: amber-tinted square (`--amber-dim` bg, `--amber-border` border, `--radius-md`)
- Label: mono, 10px, uppercase, amber color
- Coaching text: body font, 13px, `--text-primary`
- Bold highlights within text: `--amber` color, weight 600

### Goal Cards
- Background: `--surface-2`, border `--border`, `--radius-lg`
- Domain icons: colored tinted squares (`--radius-sm`)
  - Work: `rgba(96,165,250,0.15)` (blue)
  - Family: `rgba(34,197,94,0.15)` (green)
  - Financial: `rgba(232,160,32,0.15)` (amber)
  - Learning: `rgba(192,132,252,0.15)` (purple)
- Progress bars: 3px height, `--surface-3` background, `--radius-full`, domain color fill
- Horizon labels (Year/Month/Week): mono, 9px, uppercase, letter-spacing 0.1em, `--text-disabled`

### Weekly Review (editorial)
- Page heading: `display-xl`, General Sans 700, letter-spacing -0.03em, `--text-primary`
- Eyebrow: mono, 11px, uppercase, amber color
- Pull quote: General Sans 500, 16px, italic, amber left-border (3px), amber-dim background
- Body: Instrument Sans, 14.5px, `--text-secondary`, line-height 1.7, max-width 520px
- "This Time Last Month" card: amber-tinted, amber label, shows before/after for key metrics

---

## Responsive

| Breakpoint | Layout |
|------------|--------|
| Mobile < 768px | Sidebar hidden → 5-item bottom tab bar (56px), full-width content |
| Tablet 768–1024px | Sidebar icon-only (48px), label tooltip on hover, `150ms ease-out` |
| Desktop ≥ 1024px | Full 200px sidebar, max-width 1280px centered |

---

## Accessibility

- **Contrast:** Amber `#E8A020` on `#0F0F0F` = 7.2:1 (✓ AA). `--text-muted` (`#888888`) is 3.8:1 — large text only. Use `--text-secondary` for small readable text.
- **Focus ring:** `outline: 2px solid var(--amber); outline-offset: 2px`. Never `outline: none` without a custom replacement.
- **Touch targets:** 44×44px minimum for all interactive elements.
- **ARIA:** `<nav>` sidebar, `<main>` content, `<aside>` review sidebar. Progress bars: `role="progressbar"` with `aria-valuenow/min/max`.
- **Motion:** All transitions respect `prefers-reduced-motion`. Fallback = instant state change.

---

## Decisions Log

| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-03-23 | Initial design system created | Created by /design-consultation based on product context + visual research (Reflect, Linear, Superhuman) |
| 2026-03-23 | Amber `#E8A020` as primary accent, not purple | Every ambient AI product uses purple-on-dark. Amber signals agency and doing over passive intelligence. Instant visual identity. |
| 2026-03-23 | Tight border radius (4–10px max) | Matches cockpit aesthetic, ages better than bubbly SaaS trend, signals serious tool |
| 2026-03-23 | Editorial layout for review pages only | Goal cockpit = data/cockpit. Review = letter from past self. Emotional contrast between modes creates meaning. |
| 2026-03-23 | General Sans (Fontshare) for display | Not Inter/Roboto (overused). Not cold like Geist. Warm geometry that fits the "amber" personality. |
| 2026-03-23 | JetBrains Mono for all numeric data | Tabular-nums is a trust signal for data products. Monospace creates visual rhythm in metric-dense views. |
| 2026-03-23 | Dark mode default | Entire category is dark-first. Users expect it. Light mode available via toggle. |
| 2026-03-23 | Yin-Yang = two arced bars, not a taijitu SVG | A literal yin-yang symbol is a design cliché. Two C-shaped arcs create the same balance metaphor without the cultural baggage or generic-app feel. |
| 2026-03-23 | Growth Map = stacked rows with indentation, not a pyramid SVG | The pyramid shape emerges from progressive left-padding. No decorative SVG. Cockpit aesthetic: data does the work, not decoration. |
| 2026-03-23 | Locked nav items dimmed with lock icon | Users can see the full roadmap before they've earned it — builds anticipation. Better than hiding locked items (hides the product vision). |
