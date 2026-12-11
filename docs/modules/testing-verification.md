# Module: Testing & Build Verification

**Configuration:** `pyproject.toml`, `package.json`  
**Test directory:** `tests/`

---

## Purpose

Provides fast, deterministic unit tests for the Python ETL and JavaScript URL/i18n layer, plus a post-build static HTML audit that gates deployments against broken links, broken media paths, missing SEO/accessibility invariants, or accidental JS bloat.

---

## Test Suites

| File | Runner | Scope |
|---|---|---|
| `tests/test_models.py` | `pytest` | Round-trip serialization of `SiteContent` dataclasses and validation of committed `src/data/sample-content.json`. |
| `tests/test_parser.py` | `pytest` | Accented slugification, collision disambiguation, bilingual caption delimiters, mobile `[LEGENDES]`/`[CAPTIONS]` Doc parsing (numbered `1`, `2`, `3` and filename keys), BOM/CRLF handling, single-newline paragraphs/bullets, English section aliases, partial EN → FR fallbacks, malformed studio rows, external URL & mobile Instagram normalization. |
| `tests/test_image_processor.py` | `pytest` | Responsive WebP variant widths (`480`/`960`/`1600`), no-upscale on small images, EXIF portrait orientation transpose, RGBA compositing, `ImageProcessingError` on corrupt bytes, and editorial placeholder WebP rendering. |
| `tests/test_sync_drive.py` | `pytest` | In-memory `FakeDriveSource` end-to-end sync: `hero.*`/`portrait.*` detection, duplicate root image guard, cover photo selection, single-source album captions via `description` Doc (`1`, `2`, `3` or filename/stem keys) ignoring Drive metadata with zero `get_file_description` calls, empty vs partial `Infos_Site` fallback isolation, corrupt image skip-with-warning, sample mode generation, and secret-safe CLI/credential errors. |
| `tests/test_apps_script_source.py` | `pytest` | Unit tests for `AppsScriptDriveSource` (`list`, `export`, `download`, `info`), token redaction on error, `--mode apps-script` CLI validation, and `Code.gs` root-scoping guard checks. |
| `tests/urls.test.mjs` | `node --test` | `withBase`, `getLocalizedPath`, `getAlternatePath`, and `buildSrcSet` across both `/yoga-website` subpath and `/` root domain configurations. |
| `tests/contact-form.test.mjs` | `node --test` | Canonical theme/level schema, conditional yoga level requirement, stale-level stripping for non-yoga themes, strict TLD email & international optional phone validation, CR/LF sanitization, and payload normalization (`src/lib/contact-form-core.mjs`). |
| `tests/contact-form-script.test.mjs` | `node --test` | Sandboxed Node `vm` execution of `scripts/google-apps-script/ContactForm.gs` (`doPost`): Drive isolation check, formatted email + `replyTo`, non-yoga level omission, honeypot silent accept, `too_fast` rejection, header-injection stripping, per-email cooldown, and hourly rate cap. |
| `tests/verify_dist.py` | `pytest tests/verify_dist.py` | Post-build audit on `dist/`: verifies all static, dynamic album, and conditional Yoga Iyengar routes match the manifest, single `<h1>`, `<html lang>`, reciprocal `hreflang`, zero `<script>` tags on text pages (including Iyengar), zero broken `/media/` references, `BASE_PATH` prefixing, cron-safe `deploy.yml`, `preferredLang` persistence, `<noscript>` gateway refresh, 3-bar mobile menu SVG & `Langues`/`Languages` dropdown, localized FR yoga labels, modern sans-serif fonts (`Plus Jakarta Sans`), lightbox/columns markup, and zero leaked personal coordinates (`mailto:`, `tel:`, `wa.me`, `instagram.com`, private manifest fields) alongside bilingual private contact form assertions. |

---

## Running All Checks Locally

```bash
# Unit tests (no Drive credentials or build required)
.venv/bin/pytest -v
npm run test:js
npm run check

# Full build + post-build audit (works with sample or live gdrive-cli sync)
.venv/bin/python -m scripts.sync_drive --mode sample --clean
npm run build
.venv/bin/pytest tests/verify_dist.py -v
```

Note: `tests/verify_dist.py` intentionally does not match pytest's `test_*.py` auto-discovery pattern so pre-build `pytest` runs cleanly in CI before `npm run build` produces `dist/`.
