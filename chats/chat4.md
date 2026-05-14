# Scrollbar dark theme

_Started 2026-05-14 22:55 UTC_

---

## User

Regenerate "Context menu": C3 - scrollbar should support dark theme

## Assistant

_[tool: read_file]_

_[tool: grep]_

_[tool: str_replace_edit]_

Looking at C3 (the mobile bottom-sheet), the `.sheet .scroll` uses default browser scrollbars which look out of place in dark theme. Let me add themed scrollbar styling.

_[tool: done]_

Fixed C3's scrollbar — `.sheet .scroll` now uses `scrollbar-width: thin` + theme-driven `scrollbar-color` (var(--fg-5)) with matching `::-webkit-scrollbar` fallbacks so the track stays transparent and the thumb adapts to dark mode instead of falling back to the browser's default light scrollbar.

