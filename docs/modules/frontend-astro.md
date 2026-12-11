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
| `src/lib/contact-form-core.mjs` & `src/lib/contact-form-client.ts` | Pure contact form canonical dropdowns (4 yoga-first themes: studio, Zoom, private, other; 4 yoga levels), strict email/optional-phone/length validation, CRLF sanitization, and payload builder (`contact-form-core.mjs`, unit-tested in Node), paired with the modular DOM/fetch controller (`contact-form-client.ts`) imported by `ContactView.astro`. |
| `src/lib/content.ts` | Build-time loader and image/content helpers (`getSiteContent`, `getAlbumCover`, `getHeroOrFallbackImage`, `getDefaultOgImage`, `getLargestVariant`, `getPhotoAlt`, `hasIyengarPage`, `getIyengarParagraphs`). |
| `src/i18n/ui.ts` | All static UI copy, navigation labels (`Cours de yoga`, `Yoga Iyengar`, `Me connaître` / `My Story`, `Carnet photo` / `Photo Journal`, `Contact`), `getPrimaryNavItems()` shared navigation ordering, bilingual contact form labels/validation/status copy, page titles, meta descriptions, and accessibility `aria-label` strings for `fr` and `en`. |
| `src/styles/global.css` | Tailwind CSS v4 + `@tailwindcss/typography` + modern sans-serif design tokens (`Plus Jakarta Sans` + `Inter`, luminous ivory `#FCFBF8`, sand `#F4F1EA`, eucalyptus `#2F6F5E` / `#EBF2EE`, warm terracotta `#B85D3B` / `#F9EFE6`) and accessible `.form-*` classes. |
| `src/layouts/BaseLayout.astro` | HTML document shell: `<html lang>`, Google Fonts (`Plus Jakarta Sans`, `Inter`), canonical + `hreflang` (`fr`, `en`, `x-default`), Open Graph / Twitter metadata, skip-to-content link, `Header`, `Footer`. |
| `src/components/Header.astro` | Minimal sticky nav (yoga-first ordering via `getPrimaryNavItems`), zero-JS `<details>` mobile menu triggered by a 3-bar hamburger SVG icon, and embedded `LanguageMenu`. |
| `src/components/LanguageMenu.astro` | Reusable zero-JS `<details class="lang-dropdown">` language switcher (`Langues` / `Languages`) offering `Français` and `English` on the current route while storing `preferredLang` in `localStorage`. |
| `src/components/Footer.astro` | Sober, privacy-preserving footer with localized nav (via `getPrimaryNavItems`), generic location, copyright, and legal notice link (zero personal social or contact links). |
| `src/components/AlbumCard.astro` | Reusable album cover card (responsive cover or title fallback, configurable `h2`/`h3` heading, photo count, optional excerpt) shared by `HomeView` and `GalleryView`. |
| `src/components/ResponsiveImage.astro` | Emits `<img srcset sizes width height loading decoding fetchpriority>` using Pillow WebP variants for zero CLS. |
| `src/components/Lightbox.astro` | Native HTML `<dialog>` lightbox for album pages with keyboard navigation (`Esc`, `ArrowLeft`, `ArrowRight`), click-outside-to-close (`#lightbox-stage`), touch swipe, captions, and focus restoration. |
| `src/views/*.astro` | 8 shared bilingual views (`HomeView`, `YogaView`, `IyengarView`, `GalleryView`, `AlbumView`, `AboutView`, `ContactView`, `LegalView`). `ContactView` renders the private bilingual form posting via CORS-safe `text/plain` JSON to `PUBLIC_CONTACT_FORM_URL` with zero direct personal coordinates. |
| `src/pages/**` | Thin FR/EN route wrappers, conditional `[...iyengar].astro` routes, dynamic `[slug].astro` album generators, `/` browser-language gateway, and bilingual `404.astro`. |

---

## Routing Table

| Logical Route (`RouteKey`) | French Path | English Path | Client JS |
|---|---|---|---|
| Language Gateway | `/` (`preferredLang` → `navigator.language`, `<noscript>` meta refresh fallback to `/fr/`) | — | Inline redirect |
| `home` | `/fr/` | `/en/` | None |
| `yoga` | `/fr/yoga/` | `/en/yoga/` | None |
| `iyengar` *(optional)* | `/fr/yoga-iyengar/` *(generated only when `[YOGA_IYENGAR]` is non-empty)* | `/en/iyengar-yoga/` | None |
| `gallery` | `/fr/photographie/` | `/en/photography/` | None |
| `album` | `/fr/photographie/[slug]/` | `/en/photography/[slug]/` | Native `<dialog>` lightbox |
| `about` | `/fr/a-propos/` | `/en/about/` | None |
| `contact` | `/fr/contact/` | `/en/contact/` | Bundled vanilla validation & `fetch` form handler (`PUBLIC_CONTACT_FORM_URL`) |
| `legal` | `/fr/mentions-legales/` | `/en/legal/` | None |
| 404 | `/404.html` (bilingual) | — | None |

---

## Design & Accessibility Conventions

- **Design tokens:** All colors and sans-serif fonts (`Plus Jakarta Sans` + `Inter`) live at the top of `src/styles/global.css` for fast iteration.
- **Yoga-first personal brand hierarchy:** Home and navigation lead with yoga classes, optional Yoga Iyengar presentation, and a warm first-person `Me connaître` / `My Story` section; photography is explicitly framed as a personal off-the-mat hobby (`Hors du tapis · Carnet photo` / `Off the mat · Photo Journal`) below on `HomeView`, as a warm bridge card on `AboutView`, and on `GalleryView`, with zero commercial photography option in the contact form.
- **Conditional layouts:** `AboutView.astro` switches between a 2-column portrait + bio layout and a centered text-only column when `portraitImage` is absent, and displays an optional `Hors du tapis` / `Off the mat` photo journal preview card when albums exist; `YogaView.astro` renders clickable `.studio-card` directory cards (with live studio links) when studio entries omit weekly `day`/`time` slots, falls back to timetable rows if schedules are entered, and hides empty Zoom or Private cards automatically; `HomeView.astro` links studio entries directly to each studio's external website; the Yoga Iyengar route and nav links appear only when `[YOGA_IYENGAR]` is populated in Drive.
- **Album columns:** `AlbumView.astro` uses `columns-1 sm:columns-2 gap-8` with `mb-8` per `<figure>` (preserving natural photo aspect ratios and aligned column tops).
- **Accessibility:** Single `<h1>` per page, semantic landmarks, WCAG AA contrast (`#1E2422`, `#525C58`, `#2F6F5E`, `#B85D3B` on `#FCFBF8`), focus-visible outlines, `prefers-reduced-motion` support, and meaningful `alt` fallbacks (`<Album Title> — Photo <N>`).
