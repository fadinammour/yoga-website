# ADR-0008: Private Bilingual Contact Form via Standalone Google Apps Script

**Status:** Accepted  
**Date:** 2026-12-10

## Context

Previously, `src/views/ContactView.astro` displayed direct personal coordinates (`mailto:` email with a copy button, phone `tel:` link, WhatsApp link, and Instagram profile) and `src/components/Footer.astro` included an Instagram link. Publishing personal contact details in static HTML exposes the owner to address scrapers, unsolicited spam, and unwanted personal outreach.

At the same time, the site is a 100% static Astro SSG deployment on GitHub Pages (`output: "static"`) with a zero-cost, zero-GCP operating model (ADR-0004, ADR-0005). Visitors need a modern, accessible, bilingual (**FR / EN**) contact form that qualifies yoga and photography inquiries upfront (name, theme, conditional yoga level, subject, message with health/age guidance, validated email, optional phone) and delivers messages directly to the owner's inbox without exposing the owner's email address or introducing third-party data processors.

## Decision

1. **Zero public personal coordinates:** Remove all direct personal contact links (`email`, `phone`, `whatsapp`, `instagram`, `mailto:`, `tel:`, `wa.me`, `instagram.com`) from `ContactView.astro`, `Footer.astro`, and page meta descriptions. Keep `scripts/parser.py` backward-compatible with existing Google Drive `Infos_Site` documents so existing `[CONTACT]` keys parse cleanly without ever rendering private fields into `dist/`. Enforce this invariant automatically in `tests/verify_dist.py`.
2. **Standalone Google Apps Script email relay (`scripts/google-apps-script/ContactForm.gs`):** Deploy an independent Web App under the owner's Google account (*Execute as: Me*, *Who has access: Anyone*) that uses only `MailApp`, `CacheService`, `LockService`, `Utilities`, `Session`, and `ContentService` — strictly isolated from the Drive CMS script (`Code.gs`), with zero Google Drive permissions and zero shared secrets.
3. **CORS-safe browser transport:** `ContactView.astro` sends JSON via `fetch()` with `Content-Type: text/plain;charset=utf-8` (a CORS simple request requiring no `OPTIONS` preflight, which Google Apps Script does not support) and `redirect: "follow"`. The Web App URL is injected at build time via optional `PUBLIC_CONTACT_FORM_URL` (GitHub repository Variable `vars.CONTACT_FORM_URL`); when unset, the form degrades gracefully in preview mode without breaking builds.
4. **Shared pure validation & layered cookie-free anti-spam:**
   - Pure canonical theme/level constants, strict TLD-requiring email validation, optional international phone validation, CRLF header-injection stripping, and stale-level cleanup for non-yoga themes live in `src/lib/contact-form-core.mjs` (unit-tested with `node --test`) and are mirrored server-side in `ContactForm.gs` (unit-tested via Node `vm` in `tests/contact-form-script.test.mjs`).
   - Anti-spam uses a hidden honeypot field (`website`, silently returning `{ ok: true }` without mailing), minimum fill duration (`2500ms`), global hourly cap (`15/hour`), and per-email cooldown (`60s`) via `CacheService`, avoiding third-party CAPTCHA scripts and tracking cookies.

## Alternatives Considered

- **Third-party free form relays (Web3Forms / Formspree):** Faster initial setup with managed spam filters, but route visitor messages through an external SaaS processor, add external account/quota dependencies, and conflict with the owner's preference to minimize third-party data handlers.
- **Client-side `mailto:` composer:** Zero backend setup, but embeds the owner's email address in public HTML/JS — directly violating the anti-scraping and privacy goal.
- **Migrating off GitHub Pages (Netlify Forms / Cloudflare Workers):** Unnecessarily complicates hosting and breaks ADR-0004's single-platform GitHub Pages workflow.

## Consequences

- **Positive:** Zero personal coordinates exposed anywhere in `dist/`; zero hosting cost (~100 emails/day Gmail `MailApp` quota); zero third-party data processors; `replyTo` pre-filled on every incoming email; full automated regression coverage for validation, Apps Script logic, zero-JS text pages, and HTML privacy.
- **Trade-off:** Requires a one-time 3-minute Apps Script Web App deployment and setting GitHub Variable `CONTACT_FORM_URL` (documented in `docs/guides/contact-form-setup.md`). If sustained automated spam ever bypasses honeypot + timing + rate limits, Cloudflare Turnstile can be added later without redesigning the form.
