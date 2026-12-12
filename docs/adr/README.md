# Architecture Decision Records (ADRs)

This directory records the key architectural decisions made for the Parisian Yoga & Photography Portfolio, along with their context, alternatives considered, and consequences.

## Index

| ADR | Title | Status | Date |
|---|---|---|---|
| [0001](./0001-static-astro-with-python-pillow-etl.md) | Modular Python/Pillow ETL emitting a single JSON manifest for Astro SSG | Accepted | 2026-12-07 |
| [0002](./0002-single-doc-bilingual-google-drive-cms.md) | Single-Doc bilingual Google Drive CMS (`=== EN ===`) with optional root media & mobile captions | Accepted | 2026-12-07 |
| [0003](./0003-localized-static-routes-and-zero-js-text-pages.md) | Dedicated `/fr/` and `/en/` static routes with shared views, zero-JS text pages, and portable `withBase()` URLs | Accepted | 2026-12-07 |
| [0004](./0004-github-pages-cicd-and-secret-hygiene.md) | GitHub Pages deployment via GitHub Actions with strict secret & binary-asset hygiene | Accepted | 2026-12-07 |
| [0005](./0005-zero-gcp-apps-script-drive-bridge.md) | Zero-GCP Google Apps Script read-only Drive bridge (`--mode apps-script`) | Accepted | 2026-12-07 |
| [0006](./0006-optional-iyengar-page-and-yoga-first-modern-design.md) | Optional Drive-toggled Iyengar Yoga page, yoga-first hierarchy & modern sans-serif palette | Accepted (refined by 0009) | 2026-12-07 |
| [0007](./0007-single-mobile-first-album-captions-doc.md) | Single mobile-first Google Doc method (`description` + numbered `[LEGENDES]`) for album text & photo captions | Accepted | 2026-12-07 |
| [0008](./0008-private-contact-form-apps-script.md) | Private bilingual contact form via standalone Google Apps Script (`MailApp`) with zero exposed coordinates | Accepted | 2026-12-10 |
| [0009](./0009-calm-nature-design-and-zoom-private-priority.md) | Calm nature "Pierre & Mousse" design system, 50/50 Zoom & Private flagship priority, and contact theme pre-selection | Accepted | 2026-12-12 |

## Authoring a New ADR

1. Create `docs/adr/NNNN-short-kebab-title.md` using the next sequential 4-digit number.
2. Include the sections: **Status**, **Context**, **Decision**, **Alternatives Considered**, and **Consequences**.
3. Never silently overwrite a historical decision—if a prior choice changes, create a new ADR and update the older ADR's Status to `Superseded by NNNN`.
4. Add the new ADR to the index table above in the same commit.
