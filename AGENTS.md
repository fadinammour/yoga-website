# Yoga & Photography Portfolio — Project Memory

Production-grade, zero-cost, bilingual (**FR / EN**) static portfolio and digital business card for an independent yoga teacher and photographer based in Paris, France.

## Architecture & Stack
- **Frontend:** Astro (Static Site Generation, `output: "static"`) + Tailwind CSS v4 + `@tailwindcss/typography` + TypeScript.
- **CMS:** Read-only Google Drive root folder (`GOOGLE_DRIVE_ROOT_FOLDER_ID`) synced via zero-GCP Google Apps Script bridge (`scripts/google-apps-script/Code.gs`, `--mode apps-script`), Google Drive API v3 Service Account (`--mode service-account`), or local `gdrive` CLI (`--mode gdrive-cli`).
- **Private Contact Relay:** Standalone, zero-Drive-permission Google Apps Script (`scripts/google-apps-script/ContactForm.gs`, `MailApp` + `CacheService`) configured via GitHub Variable `CONTACT_FORM_URL` (`PUBLIC_CONTACT_FORM_URL`).
- **ETL & Images:** Python 3.11+ (`scripts/`) using `google-api-python-client`, `google-auth`, `Pillow`, and `pillow-heif` (for iPhone HEIC/HEIF photos). Emits responsive WebP (`480w`, `960w`, `1600w`) under `public/media/` and a single typed manifest `src/data/site-content.json`.
- **Hosting & CI/CD:** GitHub Pages via `.github/workflows/deploy.yml` (`push` to `main`, nightly cron `0 3 * * *`, and `workflow_dispatch`).

## Google Drive CMS Contract (`Yoga_Site_CMS/`)
- `Infos_Site` (single Google Doc, FR on top, optional `=== EN ===` divider below):
  - Optional `[SITE_TITLE]`, `[TAGLINE]`, `[YOGA_IYENGAR]` (aliases `[IYENGAR]`, `[IYENGAR_YOGA]` — when present, automatically generates and links `/fr/yoga-iyengar/` ↔ `/en/iyengar-yoga/`; omit to hide), `[MENTIONS_LEGALES]` (aliases `[LEGAL]`).
  - Core sections: `[BIO]`, `[COURS_STUDIOS]` (`Studio | Paris Address | URL` for low-maintenance studio directory cards, or `Day | Time | Studio | Paris Address | Optional URL` for timetable rows), `[COURS_ZOOM]`, `[COURS_PRIVES]`, `[CONTACT]` (`Location:` and `Note:` are displayed publicly above the private contact form; legacy `Email:`/`Instagram:`/`WhatsApp:`/`Phone:` keys remain parsed for backward compatibility only and are **never** rendered into `dist/`).
  - English aliases accepted (`[IYENGAR_YOGA]`, `[STUDIO_CLASSES]`, `[ZOOM_CLASSES]`, `[PRIVATE_CLASSES]`, `[LEGAL]`). Missing EN sections fall back to FR. Empty doc falls back to `src/data/sample-content.json`.
- Optional root images: `hero.*` (Home hero + OG preview) and `portrait.*` (About page portrait).
- `Albums/<NN_Name>/`: Sorted lexicographically by folder name.
  - Single method for album text & photo captions: an optional Google Doc named `description` inside the album folder (first line = title, remaining lines = intro, optional `[LEGENDES]` / `[CAPTIONS]` block using simple 1-based photo numbers `1 : FR | EN` or filename/stem, optional `=== EN ===` divider). Hidden Drive file `description` metadata is not read.
  - Photos (`jpg`, `png`, `webp`, `heic`/`heif`): sorted by filename; cover photo is `00_cover*`/`cover.*` else first image.

## Repository Map
- `scripts/` — Python ETL (`models.py`, `parser.py`, `image_processor.py`, `drive_client.py`, `sync_drive.py`) and standalone Apps Script files (`google-apps-script/Code.gs`, `google-apps-script/ContactForm.gs`).
- `src/` — Astro pages (`pages/fr/`, `pages/en/`), shared views (`views/`), components (`components/`), i18n (`i18n/ui.ts`), typed data/URL/contact-form helpers (`lib/`), and tokenized styling (`styles/global.css`).
- `src/data/sample-content.json` — Committed fallback/demo content.
- `tests/` — Python `pytest` suite (`test_*.py`), post-build dist audit (`verify_dist.py`), and Node JS tests (`*.test.mjs`).
- `docs/modules/` — Up-to-date Markdown documentation for each solution module (ETL, Astro frontend, CI/CD, testing, Antigravity context).
- `docs/guides/` — Step-by-step owner setup guides (`apps-script-setup.md`, `contact-form-setup.md`).
- `docs/adr/` — Architecture Decision Records (`NNNN-kebab-title.md`) capturing key technical choices and trade-offs.

## Documentation & ADR Discipline
- **Keep module docs synchronized with code (`docs/modules/`):** Whenever you add, remove, or change a module's public interfaces, data contracts, CLI flags, routes, workflows, or operational behavior, update the corresponding Markdown file in `docs/modules/` (and `docs/README.md` if a new module is introduced) in the same commit.
- **Record architectural decisions (`docs/adr/`):** Whenever a change introduces or alters a significant architectural choice (stack, CMS schema, image pipeline, routing/i18n strategy, hosting/CI, or security model), add a numbered ADR (`docs/adr/NNNN-short-kebab-title.md`) with **Status**, **Context**, **Decision**, and **Consequences**, and register it in `docs/adr/README.md`. Never rewrite past decisions silently—add a new ADR that marks the old one `Superseded by NNNN`.
- **Keep ephemeral agent artifacts out of Git:** Superpowers scratch directories (`.superpowers/` and `docs/superpowers/`) are gitignored; promote durable design rationale into `docs/adr/` and current system behavior into `docs/modules/`.

## Common Commands
- Python unit tests: `.venv/bin/pytest -v`
- JS routing & contact form tests: `npm run test:js`
- Astro/TypeScript check: `npm run check`
- Sync sample content locally: `.venv/bin/python -m scripts.sync_drive --mode sample --clean`
- Sync live Drive locally via `gdrive` CLI: `GOOGLE_DRIVE_ROOT_FOLDER_ID=<id> .venv/bin/python -m scripts.sync_drive --mode gdrive-cli --clean`
- Build static site: `npm run build`
- Audit built output: `.venv/bin/pytest tests/verify_dist.py -v`

## Non-Negotiable Invariants
1. **Never commit secrets or generated media binaries:** `public/media/`, `src/data/site-content.json`, `.env*`, and service-account JSON keys must stay gitignored.
2. **Zero-bloat mobile 4G performance:** Keep text pages zero-JS; only album pages load the lightweight `<dialog>` lightbox script, and Contact loads the lightweight private contact form handler.
3. **Domain & subpath portability:** Always route internal links and media paths through `withBase()` in `src/lib/urls.ts` so `BASE_PATH=/yoga-website` and `BASE_PATH=/` both work without code edits.
4. **WCAG AA accessibility:** Semantic landmarks, single `<h1>` per page, keyboard-accessible lightbox, accessible `alt` text on every image, and verified contrast tokens.
5. **Forgiving CMS parsing:** Minor typos, missing EN translations, empty docs, or individual corrupt images must degrade gracefully rather than breaking deployment.
6. **Living documentation & ADRs:** Code changes must leave `docs/modules/` accurate, architectural changes must be captured in `docs/adr/`, and `docs/superpowers/` / `.superpowers/` must remain untracked.
