# Module: Antigravity Context, Rules & Skills

**Files:** `AGENTS.md`, `.agents/rules/*.md`, `.agents/skills/*/SKILL.md`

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
| `.agents/skills/product-marketing/SKILL.md` | Progressive disclosure (on-demand skill, MIT — `coreyhaines31/marketingskills`) | Creates and maintains `.agents/product-marketing.md` (positioning, target audience, brand voice, proof points, and learnings) shared by editorial skills. |
| `.agents/skills/brand-positioning-audit/SKILL.md` | Progressive disclosure (on-demand skill, MIT — `brianrwagner/ai-marketing-skills`) | 6-dimension brand positioning diagnostic (audience clarity, value clarity, differentiation, proof, message-market fit, separation) with concrete rewrites. |
| `.agents/skills/copywriting/SKILL.md` | Progressive disclosure (on-demand skill, MIT — `coreyhaines31/marketingskills`) | Conversion and clarity-first page copywriting grounded in `.agents/product-marketing.md`, without AI clichés. |
| `.agents/skills/copy-editing/SKILL.md` | Progressive disclosure (on-demand skill, MIT — `coreyhaines31/marketingskills`) | Seven-sweep editorial review (clarity, voice, "so what", proof, specificity, emotion, friction) to polish existing bilingual copy. |

---

## Ephemeral vs. Committed Artifacts

- **Committed:** `AGENTS.md`, `.agents/rules/*.md`, `.agents/skills/`, `docs/modules/`, and `docs/adr/`.
- **Gitignored:** `.superpowers/` and `docs/superpowers/` (temporary planning/execution scratch artifacts). Promote lasting architectural rationale into `docs/adr/` and current module specifications into `docs/modules/`.
