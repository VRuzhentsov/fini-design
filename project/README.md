# Fini Design System

This design system is a reference for designing Fini — a **quest-based productivity system for ADHD brains that helps people finish things.**

## What is Fini?

Fini replaces the traditional todo list with a **quest system** inspired by RPG games like Skyrim, Cyberpunk, and The Witcher. Instead of staring at a wall of obligations, you see **one active quest at a time**.

Core principles that shape the product (and therefore every design decision):

- **One quest at a time.** No overwhelming lists. Just your current mission.
- **Spaces for context.** Quests live in named containers like Personal, Family, Work — lightweight grouping, no hierarchy.
- **Voice-first input.** (post-MVP) Tap the mic, speak, AI breaks it into achievable steps.
- **Energy-aware.** The app adapts to how you feel today.
- **Abandon is okay.** Closing a chapter is a decision, not a failure. History is recoverable but out of sight.
- **Zero guilt accumulation.** Never shows a pile of unfinished tasks.
- **The app leads, not you.** It tells you what to do next.
- **Local-first, privacy-first.** Runs on your device. No accounts, no cloud sync required.

## Products represented

Fini is a single cross-platform app with distinct surface areas. The design system covers:

1. **Desktop app** (Tauri 2.0 + Vue 3) — Linux native, Flatpak, Windows, macOS (planned)
2. **Mobile app** (same Vue codebase via Tauri) — Android, iOS (planned)
3. **Marketing / wiki** — the GitHub README doubles as landing content for the project; there is no separate marketing site yet.

The app is **the same Vue 3 code on every platform** — we just design for two viewport shapes (narrow phone, wider desktop window).

## Sources

All foundations here were extracted from the canonical source repos:

- **Main codebase:** `github.com/VRuzhentsov/fini` @ `main`
  - `src/` — Vue 3 frontend (App.vue, views, components, stores, style.css)
  - `src-tauri/` — Rust backend (not design-relevant)
  - `package.json` — confirms DaisyUI 5 + Tailwind 4 + Heroicons + Vue 3
  - `README.md` — product copy, principles, tone
- **Wiki:** `github.com/VRuzhentsov/fini-wiki` (not yet consumed; open for spec follow-up)
- There is no Figma file attached. If one exists, please attach it and I'll reconcile.

---

## CONTENT FUNDAMENTALS

Fini's voice is the single most important brand asset after the color system. It's what separates Fini from every other todo app.

### Tone

**Warm, permission-giving, and quietly confident.** It reads like a friend with ADHD who has figured out a couple of things, not like a productivity guru. It never scolds. It never uses urgency as a motivator. It makes it obvious that rest and abandonment are legitimate choices.

Key tonal moves:
- **Reframe failure as choice.** "Quests can be abandoned without guilt. Closing a chapter is a decision, not a failure."
- **Acknowledge the real problem.** "ADHD brains don't struggle with laziness — they struggle with task paralysis, energy management, and the inability to finish what they started."
- **Never stack obligations.** "The app never shows you a pile of unfinished tasks. Ever."
- **Micro-commitments, not declarations.** "Tap the mic, say what's on your mind."

### Grammar & casing

- **Sentence case everywhere** — buttons, labels, section headers. ("Add device", not "ADD DEVICE" and not "Add Device".) Exception: uppercase tracked-out labels for section headers in the app chrome (e.g. `SPACES`, `DEVICES`, `VOICE MODEL`) — these are used as signposts, not content.
- **Use "you" not "the user".** Address the reader directly.
- **Use "we" sparingly** — mostly when describing what Fini does for you ("The app leads, not you").
- **Em dashes** for tonal shifts, not commas. ("Local-first — no accounts, no cloud sync required.")
- **Sentences run short.** Most UI microcopy is 1–6 words.
- **No periods at the end of single-sentence labels or empty states.** ("No active quest", not "No active quest.")
- **Present tense, active voice.** "Shows one quest." Not "Is showing" or "Will show."

### Vocabulary (stick to these words)

The product has a small, deliberate vocabulary. Do not rename these:

| Word | Meaning | Avoid |
|---|---|---|
| **Quest** | A single task/mission | Task, todo, item |
| **Space** | A context container | Project, folder, workspace, list |
| **Focus** | The currently-active quest | Current task, now |
| **History** | Completed + abandoned quests | Archive, trash, done |
| **Abandon** | Close a quest without completing | Delete, cancel, skip |
| **Complete** | Mark finished | Done, check off |
| **Energy** | User's current capacity (low/medium/high) | Mood, status |
| **Mission / chapter** | Metaphor used in long-form copy | — |

### Examples in the wild

| Context | Copy |
|---|---|
| Empty focus state | `No active quest.` |
| Empty history | `No completed or abandoned quests yet.` |
| Empty devices | `No paired devices yet.` |
| Input placeholder | `Write a message…` |
| Settings headers | `SPACES`, `DEVICES`, `VOICE MODEL` |
| Primary CTAs | `Complete`, `Abandon`, `Add`, `Save`, `Cancel` |
| Toggle between states | `Make active` / `Abandon` |
| Tagline | "A quest-based productivity system for ADHD brains that helps people finish things." |
| Failure reframe | "Quests can be abandoned without guilt. Closing a chapter is a decision, not a failure." |

### No emoji, barely any unicode

Fini does **not** use emoji in-product. There is a single 🚧 in the repo README ("Early development") and one 🐉/framework emoji in the tech stack table, but those are repo-context only — they don't appear in the UI. Unicode arrows (`›`, `▾`) are used as affordances for navigation chevrons. The app relies on **Heroicons** for everything iconographic.

---

## VISUAL FOUNDATIONS

Fini uses **DaisyUI 5** on top of **Tailwind 4**. That means most of its visual language is the "Light DaisyUI" default theme — which is a clean, unfussy, near-monochrome look — with a deliberate, high-saturation three-color accent palette overlaid on top for Spaces.

### Palette

The custom palette is tiny and intentional. Three Space colors carry all the "brand" weight:

| Name | Hex | Role |
|---|---|---|
| `--space-color-personal` | `#0057B7` | Personal space — deep Ukrainian flag blue |
| `--space-color-family` | `#FFDD00` | Family space — Ukrainian flag yellow (only color that needs dark text on it) |
| `--space-color-work` | `#8B0000` | Work space — dark red |

> Note: The personal/family pair is the Ukrainian flag — intentional, from the maintainer. Do not "harmonize" these into a cleaner palette.

Everything else comes from the **DaisyUI Light** theme token set, referenced through Tailwind utility classes:
- `base-100`, `base-200`, `base-300` — white → pale gray background escalator
- `base-content` — near-black foreground (and its opacity variants: `opacity-40`, `opacity-50`, `opacity-60`, `opacity-70`)
- `primary` (indigo-ish), `success` (green), `warning` (amber), `error` (red), `ghost` (transparent)

Dark mode is supported via `prefers-color-scheme: dark` — background flips to `#2f2f2f`, text to `#f6f6f6`.

### Type

- **Family:** `Inter, Avenir, Helvetica, Arial, sans-serif` — Inter is the primary. (Substitution: Inter is loaded via Google Fonts in this design system; the app itself relies on Inter being system-installed. Flag to user: confirm webfont loading strategy if we ship a marketing site.)
- **Base size:** 16px / 24px line-height / 400 weight
- **Scale in use:** `text-xs` (12px), `text-sm` (14px — most body + list rows), `text-base` (16px), `text-lg` (18px — card titles), `text-xl` (20px — page titles).
- **Section headers** (e.g. `SPACES`) use `text-sm font-semibold uppercase tracking-wide opacity-70` — small, tracked-out, dimmed. This is a signature treatment.
- **Weight:** 400 body, 500 for nav, 600 for card titles and section headers, 700 rarely.
- **Monospace:** used for timestamps and short metadata badges — the DaisyUI default mono stack.
- `font-synthesis: none`, `text-rendering: optimizeLegibility`, smoothed.

### Spacing

Standard Tailwind scale. In practice Fini leans tight:
- `gap-1` / `gap-2` in list rows
- `gap-3` / `gap-4` in sections and cards
- `px-3 py-1.5` for compact rows; `px-4 py-3` for expanded
- `p-3` for the `bg-base-200` card containers

### Corner radii

- `rounded-sm` (2px) — inline badges, pills, the compact quest row hover
- `rounded-lg` (8px) — inline list items (`bg-base-100` rows inside a card)
- `rounded-xl` (12px) — the big containing cards / sections
- `rounded-box` — DaisyUI menus & dropdowns (≈ rounded-xl equivalent)
- `rounded-full` — status dots, checkboxes, circular icon buttons

### Backgrounds, imagery, decoration

- **No full-bleed imagery. No gradients. No patterns. No textures.** The app is flat, neutral, quiet.
- Backgrounds are layered greys: page is `base-100`, containers are `base-200`, and items inside containers snap back to `base-100`. That's the entire depth story.
- **No hand-drawn illustrations** in the current codebase. If we ever add them, they should be simple line illustrations on a neutral background with at most one Space color accent.
- **No drop shadows** except DaisyUI's `shadow-sm` on the expanded quest card and `shadow-lg` on floating menus.
- Borders use `border-base-content/10` (very soft, ~10% black) or `rgba(128,128,128,0.2)`.

### Animation

- Almost nothing. The codebase has **one named transition**: `transcript` — a 150ms opacity fade for the voice-recording preview.
- **Hover states** are opacity bumps (`opacity-60 → opacity-80`) or `hover:bg-base-200` background swaps — no color shifts, no scale, no shadows.
- **Press / active states** are the DaisyUI defaults (slight darken). No scale-down.
- **No bounces, no springs, no eases longer than 200ms.** The product is for ADHD brains; unnecessary motion is friction.

### Transparency & blur

- Used as a dimmer, not a decoration. Faded text is `opacity-40` (empty states), `opacity-50`–`70` (secondary metadata), `opacity-25` (disabled icons).
- No `backdrop-blur`. No glass-morphism. No translucency effects.

### Elevation system

Essentially two planes:
1. **Surface** — `bg-base-100` or `bg-base-200`, no shadow, bordered (`card-bordered`) if needed.
2. **Floating** — menus, the fixed chat-input bar: `shadow-lg` for menus, `border-t border-base-content/10` for the fixed composer.

### Cards

The quintessential Fini card:
```html
<section class="rounded-xl bg-base-200 p-3">
  <h2 class="mb-3 text-sm font-semibold uppercase tracking-wide opacity-70">SECTION</h2>
  <ul class="flex flex-col gap-1">
    <li class="flex items-center gap-3 rounded-lg bg-base-100 px-3 py-2">...</li>
  </ul>
</section>
```

Double-surface: tinted container, white rows inside.

### Layout rules

- **Top nav is fixed-height, horizontal.** `Focus / History / Settings` on the left, Space picker on the right.
- **Composer (ChatInput) is fixed to the bottom** — `fixed bottom-0 left-0 right-0 z-50 bg-base-200 border-t border-base-content/10`. Content pads `pb-24` to avoid it.
- **Respect safe-area insets** — `padding-top: env(safe-area-inset-top)` on the shell, `padding-bottom: env(safe-area-inset-bottom)` on the composer.
- **One-column, max ~640px wide content** on desktop; full-width on mobile.
- **All empty states** are a single line of dimmed text at the top, not an illustration.

---

## ICONOGRAPHY

### System

Fini uses **Heroicons v2 Outline** (the `@heroicons/vue` 24px outline variant) exclusively. Heroicons is consistent: 1.5px stroke, rounded caps/joins, 24px viewBox. It matches the product's quiet, direct tone.

- **Variant:** Outline only (never solid/mini).
- **Size in use:** `size-3.5` (14px) for tight inline, `size-4` (16px) for action buttons, `size-5` (20px) for headline icons.
- **Color:** `currentColor` — icons inherit text color. The only exception is the priority flag, which takes an `oklch(...)` color based on priority level.
- **Opacity:** `opacity-25` disabled, `opacity-50` dim, full opacity active.

Icons found in the codebase (must exist in the design system for any UI kit work):
- `PaperClipIcon` — attach (currently disabled)
- `TagIcon` — label (currently disabled)
- `FlagIcon` — priority (cyclable)
- `ClockIcon` — reminder / due time
- `EllipsisVerticalIcon` — more menu
- `ChevronUpIcon` — collapse expanded card
- `ExclamationCircleIcon` — set Focus
- `ArrowPathIcon` — recurring / repeat indicator
- `PaperAirplaneIcon` (custom inline SVG in codebase) — send message

### Logo / brand mark

**Fini does not yet have a logo.** The repo ships `public/vite.svg` and `public/tauri.svg` as build-tool favicons — these are not Fini's brand.

For this design system we provide a **placeholder wordmark**: the word `Fini` set in Inter 700 with a minimal "·" separator, or the letter **F** in a rounded square (to be refined). **Flag to user:** please provide or commission an actual logo before we ship any marketing surface.

### Emoji

Fini does **not use emoji in-product.** Do not add them. (Exception: maintainer may use 🚧 / ✅ in GitHub READMEs — that's repo context, not UI.)

### Unicode affordances

A couple of unicode characters appear as affordances:
- `›` for "go to next screen" chevrons in list rows
- `▾` (`&#9662;`) for dropdown triggers
- `+` for "add" rows

These are used sparingly in list affordances; don't overuse.

---

## Index — what's in this folder

| File / folder | What it is |
|---|---|
| `README.md` | This file — the canonical brief |
| `SKILL.md` | Makes this project portable as a Claude Code skill |
| `colors_and_type.css` | CSS variables for every color + type token, plus semantic classes |
| `fonts/` | Webfont files (Inter) |
| `assets/` | Logos, icon SVGs, product screenshots |
| `preview/` | Individual design-system cards (typography, color swatches, components, etc.) that populate the Design System tab |
| `ui_kits/app/` | Interactive hi-fi recreation of the Fini app — `index.html` is the click-through, JSX components alongside |

## Caveats

- **No logo.** We invented a placeholder wordmark. Needs real brand mark.
- **No Figma access.** All design extracted from the Vue codebase. Attach the Figma if one exists.
- **DaisyUI tokens** are resolved to approximate hex/oklch values — for the final app we should read them from DaisyUI's generated CSS at build time rather than re-declaring.
- **No mobile-specific UI**. Fini ships the same Vue app on phones and desktop; we assume responsive behavior but haven't audited mobile-specific flows (voice input mic gesture, etc.) separately.
