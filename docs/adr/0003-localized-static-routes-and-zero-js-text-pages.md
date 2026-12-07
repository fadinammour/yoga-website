# ADR-0003: Dedicated `/fr/` & `/en/` Static Routes, Zero-JS Text Pages, and Portable `withBase()` URLs

**Status:** Accepted  
**Date:** 2026-12-07

## Context

The website targets Parisian students and photography clients browsing primarily on mobile 4G connections in either French or English. Direct links (such as `/en/yoga/` or `/fr/photographie/statues-and-trees/`) must be shareable in either language, SEO metadata (`hreflang`, canonical) must be accurate, and the site must deploy initially under `https://fadinammour.github.io/yoga-website/` while migrating cleanly to a custom root domain (`BASE_PATH=/`) with zero code edits.

## Decision

1. **Dedicated localized static routes:** Generate full static HTML under `/fr/...` and `/en/...` (including dynamic album pages `/fr/photographie/[slug]/` and `/en/photography/[slug]/`, plus `/fr/mentions-legales/` ↔ `/en/legal/`). Keep `src/pages/fr/` and `src/pages/en/` as thin wrappers delegating to 7 shared view components in `src/views/` so FR and EN layouts never drift.
2. **Seamless language switching & gateway:** The header FR/EN toggle links directly to the exact counterpart route (preserving album `[slug]`) and persists `preferredLang` in `localStorage` via a minimal `onclick` attribute; `/` detects `preferredLang` or `navigator.language` with a `<noscript><meta http-equiv="refresh">` fallback to `/fr/`.
3. **Zero-JS text pages:** Mobile navigation uses native HTML `<details>`/`<summary>`. Only album pages ship the lightweight vanilla `<dialog>` lightbox script (`Lightbox.astro`), and Contact ships a ~15-line copy-email snippet. Enforced automatically by `tests/verify_dist.py`.
4. **Centralized `withBase()` routing:** All internal links and media `src`/`srcset` values flow through `src/lib/urls.ts` (`src/lib/url-core.mjs`), verified by `tests/urls.test.mjs` and `tests/verify_dist.py` across both `/yoga-website` and `/` base paths.

## Alternatives Considered

- **Single route set with client-side JS language toggle:** Emits fewer HTML files, but ships both languages in every payload, requires JavaScript to read content, hurts `hreflang` SEO, and breaks direct shareable English links.
- **SPA framework (React/Next/Vue):** Unnecessary client bundle weight for a predominantly editorial static portfolio.

## Consequences

- **Positive:** Instant 4G page loads, verified zero `<script>` tags on all text pages, proper French/English SEO and shareable URLs, WCAG AA keyboard-accessible `<dialog>` lightbox, and one-variable migration to a custom domain.
- **Trade-off:** Thin wrapper files exist under both `src/pages/fr/` and `src/pages/en/`, and all link/image code must remember to use `withBase()` / `getLocalizedPath()` (guarded by `.agents/rules/frontend-astro.md` and `tests/verify_dist.py`).
