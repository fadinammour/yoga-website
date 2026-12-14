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
| `src/lib/url-core.mjs` & `src/lib/urls.ts` | Pure URL joining (`withBase`), localized route mapping (`getLocalizedPath`, `getAlternatePath`), `BASE_PATH`-safe contact theme links (`getContactPath`), `buildSrcSet`, and `toAbsoluteUrl`. Split into `.mjs` core + `.ts` wrapper so Node's native test runner tests routing logic directly without a TS bundler. |
| `src/lib/contact-form-core.mjs` & `src/lib/contact-form-client.ts` | Pure contact form canonical dropdowns (4 yoga-first themes: studio, Zoom, private, other; 4 yoga levels), safe query-string theme pre-selection (`resolvePreselectedTheme`), strict email/optional-phone/length validation, CRLF sanitization, and payload builder (`contact-form-core.mjs`, unit-tested in Node), paired with the modular DOM/fetch controller (`contact-form-client.ts`) imported by `ContactView.astro` that applies `?theme=...` pre-selection on mount. |
| `src/lib/content.ts` | Build-time loader and image/content helpers (`getSiteContent`, `getAlbumCover`, `getHeroOrFallbackImage`, `getDefaultOgImage`, `getLargestVariant`, `getPhotoAlt`, `hasIyengarPage`, `getIyengarParagraphs`). |
| `src/i18n/ui.ts` | All static UI copy, 5-item primary navigation labels (`Cours de yoga`, `Cours privés`, `Yoga Iyengar`, `Me connaître` / `My Story`, `Contact`), `getPrimaryNavItems()` shared navigation ordering, bilingual contact form labels/validation/status copy, page titles, meta descriptions, and accessibility `aria-label` strings for `fr` and `en`. |
| `src/styles/global.css` | Tailwind CSS v4 + `@tailwindcss/typography` + Calm Nature "Pierre & Mousse" design tokens (`Plus Jakarta Sans` + `Inter`, luminous linen-alabaster `#FAF9F5`, elevated white cards `#FFFFFF` via `.surface-elevated` with `1.25rem` radius and soft ambient shadow, Parisian limestone `#F2EFE9`, sage mist `#ECF1ED`, deep oak moss `#365643` / hover `#2A4434`, muted bark `#78573F`, charcoal ink `#1D211E`, lichen muted `#525A54`), pill action controls (`rounded-full`), and accessible `.form-*` classes. |
| `src/layouts/BaseLayout.astro` | HTML document shell: `<html lang>`, Google Fonts (`Plus Jakarta Sans`, `Inter`), canonical + `hreflang` (`fr`, `en`, `x-default`), Open Graph / Twitter metadata, skip-to-content link, `Header`, `Footer`. |
| `src/components/Header.astro` | Minimal frosted translucent sticky nav (`backdrop-blur-md`, yoga-first ordering via `getPrimaryNavItems`), zero-JS native Popover API (`popover="auto"` + `popovertarget`, light-dismiss on outside tap/Esc) mobile menu triggered by a 3-bar hamburger SVG icon, and embedded `LanguageMenu`. |
| `src/components/LanguageMenu.astro` | Reusable zero-JS native Popover API (`popover="auto"` + `popovertarget`, light-dismiss on outside tap/Esc) language switcher (`Langues` / `Languages`) offering `Français` and `English` on the current route while storing `preferredLang` in `localStorage`. |
| `src/components/Footer.astro` | Sober, privacy-preserving footer with localized nav (primary items + `Carnet photo` / `Photo Journal`), generic location, copyright, and legal notice link (zero personal social or contact links). |
| `src/components/AlbumCard.astro` | Reusable album cover card (responsive cover or title fallback, configurable `h2`/`h3` heading, photo count, optional excerpt) shared by `HomeView` and `GalleryView`. |
| `src/components/ResponsiveImage.astro` | Emits `<img srcset sizes width height loading decoding fetchpriority>` using Pillow WebP variants for zero CLS. |
| `src/components/Lightbox.astro` | Native HTML `<dialog>` lightbox for album pages with keyboard navigation (`Esc`, `ArrowLeft`, `ArrowRight`), click-outside-to-close (`#lightbox-stage`), touch swipe, captions, and focus restoration. |
| `src/views/*.astro` | 9 shared bilingual views (`HomeView`, `YogaView`, `PrivateClassesView`, `IyengarView`, `GalleryView`, `AlbumView`, `AboutView`, `ContactView`, `LegalView`). `PrivateClassesView` provides a dedicated SEO/landing page for private yoga sessions (portrait hero, individual/small-group/Zoom formats, adaptable equipment, 3-step getting-started flow, and direct `?theme=private_classes` CTA). `ContactView` renders the private bilingual form posting via CORS-safe `text/plain` JSON to `PUBLIC_CONTACT_FORM_URL` with zero direct personal coordinates. |
| `src/pages/**` | Thin FR/EN route wrappers (`cours-prives.astro` / `private-classes.astro`, etc.), conditional `[...iyengar].astro` routes, dynamic `[slug].astro` album generators, `/` browser-language gateway, and bilingual `404.astro`. |

---

## Routing Table

| Logical Route (`RouteKey`) | French Path | English Path | Client JS |
|---|---|---|---|
| Language Gateway | `/` (`preferredLang` → `navigator.language`, `<noscript>` meta refresh fallback to `/fr/`) | — | Inline redirect |
| `home` | `/fr/` | `/en/` | None |
| `yoga` | `/fr/yoga/` | `/en/yoga/` | None |
| `private` | `/fr/cours-prives/` | `/en/private-classes/` | None |
| `iyengar` *(optional)* | `/fr/yoga-iyengar/` *(generated only when `[YOGA_IYENGAR]` is non-empty)* | `/en/iyengar-yoga/` | None |
| `gallery` | `/fr/photographie/` | `/en/photography/` | None |
| `album` | `/fr/photographie/[slug]/` | `/en/photography/[slug]/` | Native `<dialog>` lightbox |
| `about` | `/fr/a-propos/` | `/en/about/` | None |
| `contact` | `/fr/contact/` *(optional `?theme=...`)* | `/en/contact/` *(optional `?theme=...`)* | Bundled vanilla validation, `?theme=` pre-selection & `fetch` form handler (`PUBLIC_CONTACT_FORM_URL`) |
| `legal` | `/fr/mentions-legales/` | `/en/legal/` | None |
| 404 | `/404.html` (bilingual) | — | None |

---

## Design & Accessibility Conventions

- **Design tokens:** All Calm Nature "Pierre & Mousse" colors, `.surface-elevated` card elevation, pill controls, and sans-serif fonts (`Plus Jakarta Sans` + `Inter`) live at the top of `src/styles/global.css` for fast iteration.
- **50/50 Zoom & Private flagship hierarchy above Paris Studios:** Both `HomeView.astro` and `YogaView.astro` lead the classes section with twin `.surface-elevated` cards giving equal 50/50 priority to live Zoom classes and private classes in Paris—each with a pill CTA generated by `getContactPath(lang, theme)` to pre-select the matching inquiry theme on `/fr/contact/` or `/en/contact/`—followed by a calmer Paris Studios band (serving as both directory and institutional credibility). Photography remains framed as a personal off-the-mat hobby (`Hors du tapis · Carnet photo` / `Off the mat · Photo Journal`) below on `HomeView`, as a warm bridge card on `AboutView`, and on `GalleryView`, with zero commercial photography option in the contact form.
- **Conditional layouts:** `AboutView.astro` switches between a 2-column portrait + bio layout and a centered text-only column when `portraitImage` is absent, and displays an optional `Hors du tapis` / `Off the mat` photo journal preview card when albums exist; `YogaView.astro` renders clickable `.studio-card` directory cards (with live studio links) when studio entries omit weekly `day`/`time` slots, falls back to timetable rows if schedules are entered, and hides empty Zoom or Private cards automatically; `HomeView.astro` links studio entries directly to each studio's external website; the Yoga Iyengar route and nav links appear only when `[YOGA_IYENGAR]` is populated in Drive.
- **Album columns:** `AlbumView.astro` uses `columns-1 sm:columns-2 gap-8` with `mb-8` per `<figure>` (preserving natural photo aspect ratios and aligned column tops).
- **Accessibility:** Single `<h1>` per page, semantic landmarks, verified WCAG 2.1 AA contrast (`#1D211E`, `#525A54`, `#365643`, `#78573F` on `#FAF9F5` / `#FFFFFF`, `>= 4.5:1` for text and `>= 3:1` for form input borders), focus-visible outlines, `prefers-reduced-motion` support, and meaningful `alt` fallbacks (`<Album Title> — Photo <N>`).
