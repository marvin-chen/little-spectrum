# Design System: Little Spectrum

> Warm, unhurried iOS-grade web craft for 2–8 friends playing short color games and growing a shared garden together.

Start with the running `/styleguide`, then [UI.md](./UI.md) for component contracts and [ASSETS.md](./ASSETS.md) for artwork locations. This document follows the 9-section Stitch `DESIGN.md` specification so both human designers and AI coding agents can reproduce Little Spectrum's visual language with zero guesswork.

---

## 1. Visual Theme & Atmosphere

Little Spectrum feels like a **warm paper sketchbook with tactile iOS 26 liquid-glass controls**:
- **Warm Parchment Over Clinical White**: The app canvas is warm ivory (`#f5f1ea`), never sterile `#ffffff`. Pure white (`#ffffff`) is reserved for elevated cards (`--color-surface`) resting on top of the parchment canvas.
- **Tactile Liquid Glass Chrome**: Floating navigation bars, toolbars, segmented controls, and toasts use translucent frosted glass (`backdrop-filter: blur(24px) saturate(1.7)`) with a 1px inner top specular highlight.
- **Six Coherent Game Identities**: Each of the six games owns a single hue (`coral`, `rose`, `violet`, `blue`, `amber`, `green`) with matched `-soft`, `-deep`, and WCAG-passing `-ink` tokens, while application chrome stays calm and neutral.
- **Unhurried, Natural Motion**: Animations act as a physical extension of user input—sheets track the pointer, pills glide between tabs, and anchored menus expand from their trigger. UI transitions stay under `300ms` using `cubic-bezier(0.32, 0.72, 0, 1)` (`--ease-out-soft`), with gentle spring growth (`--ease-spring`) for garden items and full `prefers-reduced-motion` support.

---

## 2. Color Palette & Roles

### Canvas, Surfaces & Ink (Light / Dark)

| Role | Token | Light Mode | Dark Mode | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **App Canvas** | `--color-canvas` | `#f5f1ea` | `#15131d` | Page background (`html`, `body`) |
| **Deep Canvas** | `--color-canvas-deep` | `#ece6dc` | `#1c1926` | Recessed wells and Wells |
| **Primary Surface** | `--color-surface` | `#ffffff` | `#211e2c` | Elevated cards, grouped lists, inputs |
| **Secondary Surface** | `--color-surface-2` | `#faf8f3` | `#262232` | Hover surfaces and secondary tiles |
| **Tertiary Surface** | `--color-surface-3` | `#f1ede5` | `#2c2839` | Pressed or nested wells |
| **Primary Ink** | `--color-ink` | `#141221` | `#f3efe8` | Headings, body text, primary icons |
| **Secondary Ink** | `--color-ink-2` | `#5a5566` | `#bdb7c8` | Subtitles, supporting copy |
| **Muted Ink** | `--color-ink-3` | `#716b7d` | `#948ea1` | Captions, metadata, placeholders |
| **Hairline Border** | `--color-line` | `rgba(20, 18, 33, 0.08)` | `rgba(255, 255, 255, 0.08)` | Card rings and row dividers |
| **Strong Border** | `--color-line-strong` | `rgba(20, 18, 33, 0.16)` | `rgba(255, 255, 255, 0.16)` | Unchecked radio/checkbox rings |
| **Subtle Fill** | `--color-fill` | `rgba(20, 18, 33, 0.05)` | `rgba(255, 255, 255, 0.06)` | Row hover states, code/URL pills |
| **Interactive Tint** | `--color-tint` | `#3b82f6` | `#7aa6ff` | Focus rings, text links, active toggles |
| **Danger** | `--color-danger` | `#d4333b` | `#ff6b70` | Destructive actions and error alerts |

### Six Game Identity Palettes

| Game | Accent Key | Base (`--color-<key>`) | Deep (`-deep`) | Soft Fill (`-soft` Light / Dark) | Accessible Ink (`-ink` Light / Dark) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hue Knew?** | `coral` | `#ff7a59` | `#e2552f` | `#ffe6dd` / `#452219` | `#a0351a` / `#ffb59e` |
| **True Colors** | `rose` | `#f26b8a` | `#d2446a` | `#fde3ea` / `#47202c` | `#9f2748` / `#ffb3c6` |
| **Hue Clue** | `violet` | `#8b6cf0` | `#6a48d8` | `#ebe5fd` / `#2e2650` | `#5233b4` / `#c9b8ff` |
| **Same Wavelength** | `blue` | `#4f8cff` | `#2f6ee6` | `#dfeaff` / `#1f2d4d` | `#1f53b8` / `#b3cbff` |
| **Palette Picks** | `amber` | `#f2a93b` | `#d8880f` | `#fdecc9` / `#43301a` | `#845502` / `#ffd089` |
| **Color Quest** | `green` | `#4fb37a` | `#2f8f59` | `#dcf3e5` / `#1b3a2a` | `#1e6b40` / `#9fe0b8` |

### Strategic Color Accents
- **Neutral Chrome First**: Keep the majority of the interface on warm neutral tokens (`--color-canvas`, `--color-surface`, `--color-ink*`, `--color-fill`) so color carries meaning when it appears.
- **Purposeful Highlights**: Reserve `--color-tint` for interactive focus rings, text links, and active toggles, and reserve the six game hues for their own game surfaces, primary CTAs, and active filters. Avoid placing multiple competing accent buttons or tinted badges side by side in neutral chrome.

---

## 3. Typography Rules

- **Two-Font System**: Stick strictly to two font families across the entire product (loaded via `next/font/google` in `src/app/layout.tsx`, with system fallbacks):
  - `--font-sans`: `DM Sans`, `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`
  - `--font-display`: `Bricolage Grotesque`, `-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`
- **Hierarchy Through Weight & Ink, Not Size Proliferation**: Prefer pairing a slightly stronger weight (`font-semibold`) and primary ink (`text-ink`) with regular weight and softer secondary ink (`text-ink-2` / `text-ink-3`) rather than mixing four or five different font sizes on a single card. Keep any card or list row to 2–3 distinct type sizes at most.
- **OpenType Features**: `"kern", "liga", "calt", "ss01"` with `tabular-nums` on scores and counters (`CountUp`).
- **Type Scale & Weight Hierarchy**:

| Token | Size | Line Height | Letter Spacing | Weight Rule |
| :--- | :--- | :--- | :--- | :--- |
| `text-large-title` | `2.125rem` (`34px`) | `1.12` | `-0.022em` | `700` (`font-bold`), `font-display` |
| `text-title-1` | `1.75rem` (`28px`) | `1.15` | `-0.02em` | `700` (`font-bold`), `font-display` |
| `text-title-2` | `1.375rem` (`22px`) | `1.2` | `-0.016em` | `700` (`font-bold`), `font-display` |
| `text-title-3` | `1.25rem` (`20px`) | `1.25` | `-0.012em` | `600` (`font-semibold`) for `SectionLabel` and card titles |
| `text-headline` | `1.0625rem` (`17px`) | `1.3` | `-0.008em` | `600` (`font-semibold`) |
| `text-body` | `1.0625rem` (`17px`) | `1.45` | `-0.011em` | `400` (`font-normal`) or `600` for emphasis |
| `text-callout` | `0.9375rem` (`15px`) | `1.4` | `0` | `400`–`600` |
| `text-footnote` | `0.8125rem` (`13px`) | `1.35` | `0` | `400`–`600` (`0.06em` tracking when `uppercase` muted) |
| `text-caption` | `0.75rem` (`12px`) | `1.3` | `0` | `400`–`700` |

---

## 4. Component Stylings

- **Concentric Corner Radius Ladder** (use these tokens consistently; avoid ad-hoc `rounded-[...]` or raw `rounded-md`/`rounded-xl` values):
  - `--radius-control`: `14px` (text inputs, small icon tiles, `SegmentedControl` track)
  - `--radius-row`: `16px` (banners, inline callouts)
  - `--radius-tile` / `--radius-card`: `20px` (`Card`, keepsake tiles)
  - `--radius-group`: `26px` (`Group` inset lists, featured game cards)
  - `--radius-sheet`: `32px` (modal bottom/center `Sheet`)
  - `--radius-capsule`: `999px` (`Button`, `Badge`, `TabBar`)
- **Borders**: Use thin `1px` subtle borders (`ring-1 ring-line`, `border-line`) for cards, inputs, and row dividers. Reserve `2px` rings (`ring-2`) strictly for active selection, error (`aria-invalid`), or focus states.
- **Icons**: Keep icon sizing and stroke weight consistent across the app:
  - Standard sizes: `size-4` (`16px`) for inline/button icons, `size-5` (`20px`) for row/chrome icons, `size-6` (`24px`) for feature tiles.
  - Stroke width: standardize UI `lucide-react` icons on `strokeWidth={1.6}` (always pass explicitly instead of falling back to Lucide's default `2`, and avoid ad-hoc `2.25`/`2.5`/`3` weights). Custom `TabIcons` use `1.45` inactive / `1.85` active.
- **Buttons (`src/components/ui/Button.tsx`)**:
  - Capsule-shaped (`rounded-capsule`), tactile press scale (`active:scale(0.97)` via `.pressable`).
  - Variants: `prominent` (`.lit` top highlight + `--color-ink` or `--color-<accent>-deep`), `glass` (`.glass text-ink hover:bg-surface/80`), `tinted` (`bg-<accent>-soft text-<accent>-ink`), `plain` (`hover:bg-fill`), `danger` (`bg-danger-soft text-danger`).
- **Cards & Pastel Feature Cards**:
  - Neutral `Card` / `Group`: `bg-surface shadow-card ring-1 ring-line`.
  - Pastel Feature Cards (`bg-<accent>-soft`): Use a top specular inner highlight and hue-tinted hairline (`shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] ring-1 ring-current/12`) instead of stacking dark gray `shadow-card` and neutral `ring-line`.

---

## 5. Layout, Spatial Architecture & Focal Point Design

- **One Clear Focal Point Per Screen**: Every view should have a single primary message or action that leads the eye—avoid competing headlines, badges, and equal-weight buttons in the same viewport. On Landing, the display headline and primary CTA lead; on Home, the single "Up next" card leads; inside sheets and forms, one prominent action leads while secondary actions drop to `tinted`, `glass`, or `plain`.
- **Consistent 4px / 8px Spacing Scale**: Never pick padding or margins by feel. Use the structured 4px/8px Tailwind scale (`4px` / `1`, `8px` / `2`, `12px` / `3`, `16px` / `4`, `24px` / `6`, `32px` / `8`):
  - `8px` (`gap-2`) for tight label/control pairs and inline metadata.
  - `12px`–`16px` (`gap-3` / `p-4`) for card interiors and grouped list items.
  - `24px` (`gap-6` / `mb-6`) between distinct page sections.
  - `32px` (`gap-8` / `md:px-8`) for major layout regions and desktop gutters.
  - Prefer generous spacing to group related elements naturally instead of wrapping every sub-group in extra boxes or divider lines. Avoid off-scale half-steps (`p-5`, `mb-7`, `gap-1.5`, `px-3.5`) unless touch-target geometry requires them.
- **Mobile-First Reading Width Expanding to Desktop Grids**: Narrow single-column surfaces default to `--content-max: 42rem` (`672px`), while primary app views (`AppShell wide`) and landing/onboarding/auth flows (`PlainShell wide`) expand to `max-w-5xl` (`1024px`) on desktop (`lg:`) with balanced two-column grids (`lg:grid-cols-2` or asymmetric `1.15fr / 0.85fr` splits) and `16px` (`px-4`) mobile / `32px` (`md:px-8`) desktop horizontal padding.
- **Sky Header Bleed**: Garden pages project a `288px` (`h-72`) vertical gradient (`linear-gradient(180deg, sky.top 0%, transparent 100%)`) behind the top title that dissolves seamlessly into `--color-canvas`.
- **Safe-Area & Floating TabBar Clearance**: Bottom padding reserves `--tabbar-space: calc(60px + 1.5rem + env(safe-area-inset-bottom))` so the floating glass `TabBar` never obscures the last interactive row or CTA.

---

## 6. Depth, Elevation, Materiality & Natural Motion

### Soft, Layered Elevation
Avoid heavy single-blur shadows (`shadow-md`, `shadow-lg`, `drop-shadow-md`). Use the layered elevation tokens so surfaces feel gently lifted off parchment:
- **`--shadow-hairline`**: `0 0 0 1px rgba(20, 18, 33, 0.06)` (inputs and subtle wells)
- **`--shadow-card`**: `0 1px 2px rgba(20, 18, 33, 0.04), 0 8px 24px -12px rgba(20, 18, 33, 0.18)` (elevated white surfaces)
- **`--shadow-float`**: `0 12px 32px -8px rgba(20, 18, 33, 0.22), 0 2px 6px rgba(20, 18, 33, 0.06)` (dialogs and sheets)
- **`--shadow-glass`**: `inset 0 1px 0 rgba(255, 255, 255, 0.8), inset 0 0 0 1px rgba(255, 255, 255, 0.35), 0 10px 30px -10px rgba(20, 18, 33, 0.25)` (liquid glass floating bars and toasts)

### Natural, Input-Connected Motion
Animations should feel like a physical extension of user input rather than disconnected decoration:
- **Anchored Emergence**: Popovers, menus, and dropdowns should expand from their triggering control (`transform-origin` aligned to the button), not pop in from center.
- **Direct Manipulation**: Bottom sheets track the user's pointer/finger 1:1 during swipe-to-dismiss and settle smoothly with spring physics on release (avoid snapping closed without exit continuity).
- **Spatial Continuity**: Use shared-element glides (`layoutId` pills in `TabBar` and `SegmentedControl`) and directional `ViewTransition` morphs so state changes feel grounded in space.
- **Speed & Reduced Motion**: Keep interactive UI transitions under `300ms` with `--ease-out-soft` or `--ease-spring`, and respect `prefers-reduced-motion: reduce` everywhere.

---

## 7. Do's & Don'ts

### Do
- **Do** establish one clear focal point per screen and separate sections with the 4px/8px spacing scale (`8`, `12`, `16`, `24`, `32`) rather than extra boxes or dividers.
- **Do** use semantic CSS variables (`bg-canvas`, `bg-surface`, `text-ink`, `text-ink-2`, `ring-line`) so light and dark mode stay in lockstep.
- **Do** pair every pastel surface (`bg-coral-soft`) with its accessible ink token (`text-coral-ink`) and keep text labels alongside color swatches.
- **Do** use real, contextual content—specific garden names, realistic friend names, concrete game clues, and authentic copy—in demos, placeholders, empty states, and `/styleguide` examples.
- **Do** keep touch targets at least `44×44px` (`h-11` / `size-11`) and use `IconButton` with an explicit `label` for icon-only actions.
- **Do** generate unique SVG `<defs>` IDs via `useId()` whenever an SVG component (`GardenScene`, `GameMotif`) can appear multiple times on a page.

### Don't
- **Don't** stack multiple competing headlines, badges, or equal-size primary buttons on the same screen.
- **Don't** hardcode `hover:bg-white/*` or `white` in `color-mix()` focus rings—always mix with `var(--color-surface)` so dark mode never flashes white.
- **Don't** stack gray `shadow-card` and neutral `ring-line` on pastel `bg-<accent>-soft` cards, or use heavy single-blur shadows (`shadow-md`, `shadow-lg`, `drop-shadow-md`).
- **Don't** use generic placeholder copy (`"John Doe"`, `"Example..."`, `"Your clue"`, `"Your answer"`, `"you@example.com"`) where domain-specific examples make the UI immediately clear.
- **Don't** make every heading level `font-bold` (`700`); reserve `700` for page/hero display titles and use `600` (`font-semibold`) for `SectionLabel` and `text-title-3`.
- **Don't** mix ad-hoc icon `strokeWidth` values or raw Tailwind border radii (`rounded-md`, `rounded-[...]`) when a semantic token exists.
- **Don't** introduce streak-loss guilt, countdown timers, or dark-pattern urgency copy.

### Sharing
- **Do** start sharing only from a person's own action, and keep a reveal card to text: the game name, the result, and the Huelet mark.
- **Do** draw the card in the browser and hand it to the device's share sheet, or save it to the device.
- **Do** point a card's link at the landing page with `ref=share` so visits can be counted.
- **Don't** put names, anything a person typed (clues, guesses, notes), or photos on a card.
- **Don't** post, upload, or store a card anywhere, and never link to a garden or an invite.

---

## 8. Responsive Behavior & Safe Artwork Replacement

- **Breakpoints**: Mobile-first (`375px`–`430px` primary viewport), expanding cleanly to tablet (`md: 768px`, where the sidebar replaces the floating tab bar and the garden scene gains `md:rounded-group` corners) and desktop (`lg: 1024px`, where Home, Games, Memories, Settings, and onboarding/auth flows open into balanced two-column `max-w-5xl` layouts without duplicating DOM nodes).
- **Replacing Artwork Safely**:
  - Prefer SVG for symbols and vector illustrations. Preserve current `viewBox`, proportions, component props, and stable reward/avatar keys (`src/components/garden/items`, `src/lib/avatars.ts`).
  - Check `/styleguide` and run `pnpm test`, `pnpm lint`, and `pnpm typecheck` after any visual change. For visible UI updates with a local backend running, capture viewport screenshots via `pnpm shots <unique-label>`.

---

## 9. Agent Prompt Guide

When prompting an AI agent or contributor to build or modify a Little Spectrum screen, include this checklist:
1. **Focal Point & Spacing**: Give every screen one primary focal action or message. Use the 4px/8px spacing scale (`8`, `12`, `16`, `24`, `32`) to group related elements cleanly without extra boxes or borders.
2. **Surface & Strategic Accents**: Keep chrome neutral (`bg-canvas`, `bg-surface`, `text-ink*`), use `--color-tint` for interactive focus/links, and use `COLOR_CLASSES[accent]` from `@/lib/colors` strictly for game identity moments. Never hardcode light-only hexes or `hover:bg-white/*`.
3. **Primitives & Subtle Details**: Compose screens from `@/components/ui/Card` (`Card`, `Group`, `Row`, `SectionLabel`), `@/components/ui/Button` (`Button`, `ButtonLink`, `IconButton`), `@/components/ui/Field`, `@/components/ui/Sheet`, and `@/components/ui/Badge`. Stick to concentric radius tokens, `1px` subtle borders (`ring-1 ring-line`), layered shadow tokens, and `strokeWidth={1.6}` on Lucide UI icons.
4. **Typography & Real Content**: Stick to `DM Sans` + `Bricolage Grotesque`, use `PageTitle` (`text-large-title font-bold`) for the screen header and `SectionLabel` (`text-title-3 font-semibold`) for sections, and build card hierarchy through weight and ink tone rather than 4–5 font sizes. Write real, contextual copy and examples instead of generic placeholders.
5. **Natural Motion & Accessibility**: Anchor menus to their trigger, keep sheets responsive to direct pointer input, and use `.pressable`, `.anim-rise`, or `.anim-pop` (all under `300ms` and disabled automatically under `prefers-reduced-motion: reduce`). Verify keyboard focus (`:focus-visible`) in both light and dark appearances. Ambient background flourishes (`.anim-petal-fall`, `.sway`) stay behind content with `pointer-events-none` and `aria-hidden`, and hide automatically under reduced motion.
