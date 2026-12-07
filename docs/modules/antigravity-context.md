# Module: Antigravity Context, Rules & Skills

**Files:** `AGENTS.md`, `.agents/rules/*.md`, `.agents/skills/sync-drive-cms/SKILL.md`

---

## Purpose

Structures persistent repository knowledge so Google Antigravity (IDE, CLI, App, and Remote Agents) automatically discovers architecture constraints, file-scoped engineering rules, and repeatable project workflows on every session without repeating prompt instructions.

---

## Layout & Discovery Mechanics

| Location | Activation Mode | Purpose |
|---|---|---|
| `AGENTS.md` | Always on (plain Markdown, no YAML frontmatter) | High-level architecture, Drive CMS contract, repository map, common commands, documentation/ADR governance, and non-negotiable invariants. |
| `.agents/rules/etl-pipeline.md` | `trigger: glob` (`scripts/**/*.py, tests/**/*.py`) | Python purity, Pillow EXIF/WebP rules, forgiving parser discipline, secret hygiene, and `pytest` verification. |
| `.agents/rules/frontend-astro.md` | `trigger: glob` (`src/**, astro.config.*`) | Static SSG constraints, `withBase()` discipline, shared FR/EN views, WCAG AA, design tokens, and zero-JS text page enforcement. |
| `.agents/rules/ci-deploy.md` | `trigger: glob` (`.github/workflows/**`) | Minimal GitHub Pages permissions, required triggers, secret protection, and strict-vs-sample CI sync rules. |
| `.agents/skills/sync-drive-cms/SKILL.md` | Progressive disclosure (on-demand skill) | Repeatable multi-step workflow to sync the Drive CMS locally (`sample`, `gdrive-cli`, or `service-account`), run tests/build/audit, and confirm clean git hygiene. |

---

## Ephemeral vs. Committed Artifacts

- **Committed:** `AGENTS.md`, `.agents/rules/*.md`, `.agents/skills/`, `docs/modules/`, and `docs/adr/`.
- **Gitignored:** `.superpowers/` and `docs/superpowers/` (temporary planning/execution scratch artifacts). Promote lasting architectural rationale into `docs/adr/` and current module specifications into `docs/modules/`.
