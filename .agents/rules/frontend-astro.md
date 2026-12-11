---
trigger: glob
globs: "src/**, astro.config.*"
description: "Engineering rules for the Astro SSG frontend, bilingual FR/EN routing, Tailwind tokens, and accessibility."
---

# Frontend Astro Rules

- Keep Astro in static SSG mode (`output: "static"`). Do not add client-side SPA frameworks (React/Vue/Svelte) unless explicitly requested.
- Share markup between French and English pages through `src/views/*.astro`; keep `src/pages/fr/` and `src/pages/en/` as thin route wrappers.
- Route every internal `href` and media `src`/`srcset` through `withBase()` / `getLocalizedPath()` / `buildSrcSet()` from `src/lib/urls.ts`. Never hardcode `/yoga-website/` in components or views.
- Use CSS custom property design tokens from `src/styles/global.css` so the palette and typography remain sober and easy to iterate on.
- Maintain WCAG AA contrast, semantic landmarks, skip-to-content link, single `<h1>` per page, `<html lang>`, and reciprocal `hreflang` links on every localized page.
- Ship zero JavaScript on text pages (use native `<details>` for both mobile navigation and the `Langues`/`Languages` dropdown). Only album pages load the `<dialog>` lightbox script and Contact loads the lightweight private contact form controller (`src/lib/contact-form-client.ts`).
- Never render personal contact details (`email`, `phone`, `WhatsApp`, `Instagram`, `mailto:`, `tel:`, `wa.me`, `instagram.com`) anywhere in built HTML or JS bundles.
- After frontend edits, run `npm run test:js`, `npm run check`, `npm run build`, and `.venv/bin/pytest tests/verify_dist.py -v`.
