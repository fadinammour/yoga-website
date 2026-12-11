# Documentation Index

Up-to-date technical documentation for the Parisian Yoga & Photography Portfolio (`fadinammour/yoga-website`).

## Modules

| Module | Scope | Document |
|---|---|---|
| **Python ETL & Image Pipeline** | `scripts/*`, `src/data/sample-content.json` | [docs/modules/etl-pipeline.md](./modules/etl-pipeline.md) |
| **Astro SSG Frontend** | `astro.config.mjs`, `src/*` | [docs/modules/frontend-astro.md](./modules/frontend-astro.md) |
| **CI/CD & GitHub Pages** | `.github/workflows/deploy.yml` | [docs/modules/ci-cd-deployment.md](./modules/ci-cd-deployment.md) |
| **Testing & Build Verification** | `pyproject.toml`, `tests/*` | [docs/modules/testing-verification.md](./modules/testing-verification.md) |
| **Antigravity Context & Rules** | `AGENTS.md`, `.agents/*` | [docs/modules/antigravity-context.md](./modules/antigravity-context.md) |

## Guides

| Guide | Audience | Document |
|---|---|---|
| **Connexion Google Drive sans Google Cloud (2 minutes)** | Mise en place initiale (avec diagrammes Mermaid) | [docs/guides/apps-script-setup.md](./guides/apps-script-setup.md) |
| **Activation du formulaire de contact privé (3 minutes)** | Déploiement `ContactForm.gs` + variable `CONTACT_FORM_URL` | [docs/guides/contact-form-setup.md](./guides/contact-form-setup.md) |

## Architecture Decision Records (ADRs)

See [docs/adr/README.md](./adr/README.md) for the index of all recorded architectural decisions and trade-offs.

## Maintenance Policy

Per [AGENTS.md](../AGENTS.md):
- Any change to a module's public interfaces, data contracts, CLI flags, routes, workflows, or operational behavior must update the corresponding file in `docs/modules/` in the same commit.
- Any significant architectural, stack, CMS schema, routing, or deployment change must be captured as a new numbered ADR in `docs/adr/`.
