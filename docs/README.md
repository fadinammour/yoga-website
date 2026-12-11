# Documentation Index

Clear, up-to-date documentation for the Yoga & Photography Portfolio (`fadinammour/yoga-website`).

## Start Here

- **Project Overview & Google Drive Guide:** [README.md](../README.md)
- **Setup Guides:**
  - [Connexion Google Drive sans Google Cloud (2 min)](./guides/apps-script-setup.md) — `Code.gs` read-only Drive bridge
  - [Activation du formulaire de contact privé (3 min)](./guides/contact-form-setup.md) — `ContactForm.gs` standalone email relay

## Architecture Modules

| Module | Code Scope | Document |
|---|---|---|
| **Python ETL & Image Pipeline** | `scripts/*`, `src/data/sample-content.json` | [docs/modules/etl-pipeline.md](./modules/etl-pipeline.md) |
| **Astro SSG Frontend** | `astro.config.mjs`, `src/*` | [docs/modules/frontend-astro.md](./modules/frontend-astro.md) |
| **CI/CD & GitHub Pages** | `.github/workflows/deploy.yml` | [docs/modules/ci-cd-deployment.md](./modules/ci-cd-deployment.md) |
| **Testing & Build Verification** | `pyproject.toml`, `tests/*` | [docs/modules/testing-verification.md](./modules/testing-verification.md) |
| **Antigravity Context & Rules** | `AGENTS.md`, `.agents/*` | [docs/modules/antigravity-context.md](./modules/antigravity-context.md) |

## Architecture Decision Records (ADRs)

All key architectural choices and trade-offs are indexed in [docs/adr/README.md](./adr/README.md).

## Maintenance Policy

Per [AGENTS.md](../AGENTS.md):
- Any change to public interfaces, data contracts, CLI flags, routes, or workflows updates the matching file in `docs/modules/` in the same commit.
- Any significant architectural, schema, routing, privacy, or deployment decision is recorded as a new numbered ADR in `docs/adr/`.
