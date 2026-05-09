# fini-design — agent instructions

This repo is a **design handoff bundle** exported from `claude.ai/design` for the Fini app (`github.com/VRuzhentsov/fini`). It contains HTML/CSS/JS prototypes, design tokens, chat transcripts, and assets — **no application source code**. Implementation happens in the upstream Fini repo, not here.

## Repo layout (managed)

| Path | Source | Notes |
|---|---|---|
| `chats/` | bundle export | conversation transcripts — read these first to understand intent |
| `project/` | bundle export | design files, tokens (`colors_and_type.css`), preview cards, UI kits, assets |
| `README.md` | bundle export | "CODING AGENTS: READ THIS FIRST" — replaced on every sync |

## Repo layout (preserved)

| Path | Purpose |
|---|---|
| `AGENTS.md` | this file — agent guidance |
| `CLAUDE.md` | symlink → `AGENTS.md` |
| `.agents/skills/` | project-local skills (source of truth) |
| `.claude/skills/` | symlinks back to `.agents/skills/` for Claude Code discovery |
| `.design-bundle-url` | last-used Claude Design export URL — tracked |

## What NOT to do

- Do not add application source code (Vue, Tauri, Rust, etc.) — that belongs in `github.com/VRuzhentsov/fini`.
- Do not hand-edit `chats/`, `project/`, or the bundle's root `README.md` — they are overwritten on every sync.
- Do not commit derived/preview screenshots from running the prototypes (the bundle already includes the canonical previews under `project/preview/` and `project/tmp/`).

## Skills

- **`sync-design-bundle`** — refresh `chats/`, `project/`, `README.md` from a Claude Design export URL. See `.agents/skills/sync-design-bundle/SKILL.md` for the full workflow.
  - The export URL (`api.anthropic.com/v1/design/h/<hash>`) is **gated by the user's claude.ai session** — plain `curl` returns 404.
  - Reliable path: agent uses **Claude Code's `WebFetch`** on the URL (which authenticates implicitly), then runs `bash .agents/skills/sync-design-bundle/scripts/sync.sh <path-saved-by-WebFetch>` to swap the gzipped tar into the repo.
  - URL is persisted in `.design-bundle-url` (tracked). **URLs are short-lived (hours)**; when `WebFetch` 404s, ask the user for a fresh URL from `claude.ai/design`.

## Commit convention

One commit per sync. Conventional message:

- First-time import: `chore: import initial Fini Design System bundle`
- Subsequent refresh: `chore: refresh Fini Design System bundle`
- Skill / tooling changes: `chore(skill): …` or `docs(agents): …`

Do not add `Co-Authored-By` or assistant authorship lines (per global agent policy).

## Reading a sync

After running the skill, expected `git status` shape:

```
 M README.md
 M chats/...               (transcript file added/updated)
 M project/...             (one or more design files updated)
 M .design-bundle-url      (only if URL changed)
```

Anything outside `chats/`, `project/`, `README.md`, `.design-bundle-url` is unexpected — investigate before committing.
