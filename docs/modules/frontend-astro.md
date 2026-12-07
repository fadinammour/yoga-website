# Module: Astro SSG Bilingual Frontend

**Configuration:** `astro.config.mjs`, `tsconfig.json`, `package.json`  
**Source directory:** `src/`  
**Build output (gitignored):** `dist/`

---

## Purpose

Renders a zero-bloat, WCAG AA accessible, bilingual (**FR / EN**) static portfolio and digital business card from `src/data/site-content.json` (falling back to `src/data/sample-content.json` if absent), portable across both GitHub Pages subpaths (`BASE_PATH=/yoga-website`) and custom root domains (`BASE_PATH=/`).

---

## Component Map

| Path | Responsibility |
|---|---|
| `astro.config.mjs` | Static SSG config (`output: "static"`, `trailingSlash: "always"`), `@tailwindcss/vite`, env-driven `SITE_URL` and `BASE_PATH`. |
| `src/lib/types.ts` | TypeScript interfaces mirroring `scripts/models.py` manifest schema. |
| `src/lib/url-core.mjs` & `src/lib/urls.ts` | Pure URL joining (`withBase`), localized route mapping (`getLocalizedPath`, `getAlternatePath`), `buildSrcSet`, and `toAbsoluteUrl`. Split into `.mjs` core + `.ts` wrapper so Node's native test runner tests routing logic directly without a TS bundler. |
| `src/lib/content.ts` | Build-time loader (`getSiteContent`, `getAlbumCover`, `getHeroOrFallbackImage`, `getDefaultOgImage`). |
| `src/i18n/ui.ts` | All static UI copy, navigation labels, page titles, meta descriptions, and accessibility `aria-label` strings for `fr` and `en`. |
| `src/styles/global.css` | Tailwind CSS v4 + `@tailwindcss/typography` + CSS custom property design tokens (`--color-bg`, `--color-surface`, `--color-ink`, `--color-muted`, `--color-border`, `--color-accent`, `--font-serif`, `--font-sans`). |
| `src/layouts/BaseLayout.astro` | HTML document shell: `<html lang>`, Google Fonts (`Cormorant Garamond`, `Inter`), canonical + `hreflang` (`fr`, `en`, `x-default`), Open Graph / Twitter metadata, skip-to-content link, `Header`, `Footer`. |
| `src/components/Header.astro` | Minimal sticky nav, zero-JS `<details>` mobile menu, and route-preserving FR/EN toggle that stores `preferredLang` in `localStorage`. |
| `src/components/Footer.astro` | Sober footer with localized nav, Instagram link, copyright, and legal notice link. |
| `src/components/ResponsiveImage.astro` | Emits `<img srcset sizes width height loading decoding fetchpriority>` using Pillow WebP variants for zero CLS. |
| `src/components/Lightbox.astro` | Native HTML `<dialog>` lightbox for album pages with keyboard navigation (`Esc`, `ArrowLeft`, `ArrowRight`), click-outside-to-close (`#lightbox-stage`), touch swipe, captions, and focus restoration. |
| `src/views/*.astro` | 7 shared bilingual views (`HomeView`, `YogaView`, `GalleryView`, `AlbumView`, `AboutView`, `ContactView`, `LegalView`). |
| `src/pages/**` | Thin FR/EN route wrappers, dynamic `[slug].astro` album generators, `/` browser-language gateway, and bilingual `404.astro`. |

---

## Routing Table

| Logical Route (`RouteKey`) | French Path | English Path | Client JS |
|---|---|---|---|
| Language Gateway | `/` (`preferredLang` → `navigator.language`, `<noscript>` meta refresh fallback to `/fr/`) | — | Inline redirect |
| `home` | `/fr/` | `/en/` | None |
| `yoga` | `/fr/yoga/` | `/en/yoga/` | None |
| `gallery` | `/fr/photographie/` | `/en/photography/` | None |
| `album` | `/fr/photographie/[slug]/` | `/en/photography/[slug]/` | Native `<dialog>` lightbox |
| `about` | `/fr/a-propos/` | `/en/about/` | None |
| `contact` | `/fr/contact/` | `/en/contact/` | ~15-line copy-email snippet |
| `legal` | `/fr/mentions-legales/` | `/en/legal/` | None |
| 404 | `/404.html` (bilingual) | — | None |

---

## Design & Accessibility Conventions

- **Design tokens:** All colors and fonts live at the top of `src/styles/global.css` for fast client iteration.
- **Conditional layouts:** `AboutView.astro` switches between a 2-column portrait + bio layout and a centered text-only column when `portraitImage` is absent; `YogaView.astro` hides empty Zoom or Private cards automatically when omitted from `Infos_Site`.
- **Album columns:** `AlbumView.astro` uses `columns-1 sm:columns-2 gap-8` with `mb-8` per `<figure>` (preserving natural photo aspect ratios and aligned column tops).
- **Accessibility:** Single `<h1>` per page, semantic landmarks, WCAG AA contrast (`#1F1E1C` / `#5C5852` / `#4E5E50` on `#F7F5F0`), focus-visible outlines, `prefers-reduced-motion` support, and meaningful `alt` fallbacks (`<Album Title> — Photo <N>`).
