# ADR-0009: Calm Nature "Pierre & Mousse" Design System, 50/50 Zoom & Private Flagship Priority, and Contact Theme Pre-Selection

**Status:** Accepted  
**Date:** 2026-12-12

## Context

Following ADR-0006 (yoga-first hierarchy and modern sans-serif typography) and ADR-0008 (private bilingual contact form), two product and visual priorities emerged for an independent yoga teacher based in Paris:

1. **Direct-teaching conversion hierarchy:** Studio classes provide institutional credibility and a useful Paris directory, whereas live Zoom classes and in-person private sessions are the teacher's core direct-inquiry offerings. Previously, both `HomeView.astro` and `YogaView.astro` led with Paris studios while relegating Zoom and private classes to secondary cards below.
2. **Calmer, high-clarity nature-inspired visual system:** The prior ivory/eucalyptus/terracotta accents (`#FCFBF8`, `#2F6F5E`, `#B85D3B`) benefited from softening into a more luminous, mineral-and-botanical palette with elevated white cards, generous whitespace, pill controls, and frosted translucent navigation—while strengthening WCAG 2.1 AA contrast across text, buttons, and form inputs.
3. **Zero-friction inquiry handoff without adding client JS to editorial pages:** Visitors clicking a Zoom or Private Class CTA on `HomeView.astro` or `YogaView.astro` should land on the Contact page with the matching inquiry theme already selected (and the conditional yoga-level field already revealed), without adding any JavaScript to zero-JS editorial pages or breaking `BASE_PATH` portability.

## Decision

1. **Calm Nature "Pierre & Mousse" Palette & Minimalist Elevated Surfaces (`src/styles/global.css`, `scripts/image_processor.py`, `src/components/Header.astro`, `src/layouts/BaseLayout.astro`):**
   - Adopt a mineral-and-botanical token set in `src/styles/global.css`: luminous linen-alabaster background (`#FAF9F5`), elevated pure-white cards (`#FFFFFF`, `1.25rem` radius, soft ambient shadow via `.surface-elevated`), Parisian limestone (`#F2EFE9`), sage mist (`#ECF1ED`), warm stone tint (`#F4EFE8`), deep oak moss accent (`#365643` / hover `#2A4434`), muted bark secondary accent (`#78573F`), charcoal ink (`#1D211E`), lichen muted text (`#525A54`), and subtle borders (`#E2DDD4`, `#D0DDD3`, `#E4D8CA`).
   - All text and interactive tokens exceed WCAG 2.1 AA contrast (`>= 4.5:1` for text and buttons, `>= 3:1` for form input borders).
   - Standardize primary and secondary action buttons on pill shapes (`rounded-full`) and style `Header.astro` with a frosted translucent sticky bar (`backdrop-blur-md`).
   - Align Pillow RGBA compositing and editorial placeholder RGB constants in `scripts/image_processor.py` (`#FAF9F5`, `#F2EFE9`, `#E2DDD4`, `#1D211E`, `#525A54`) with the CSS palette so generated media and fallback cards blend seamlessly into the page background.

2. **Equal 50/50 Flagship Priority for Live Zoom & Private Paris Classes (`src/views/HomeView.astro`, `src/views/YogaView.astro`):**
   - Lead the classes section on both `HomeView.astro` and `YogaView.astro` with twin side-by-side `.surface-elevated` flagship cards (`grid-cols-1 md:grid-cols-2`) giving equal 50/50 prominence to **Live Zoom Classes** and **Private Classes in Paris**, each with a dedicated pill CTA linking directly to the pre-selected contact theme (`zoom_classes` / `private_classes`).
   - Present **Paris Studios** immediately below as a calmer directory band (clickable `.studio-card` external links or timetable rows when schedules are provided), serving both as an easy-to-maintain studio reference and as institutional credibility.
   - Preserve graceful degradation: if either Zoom or Private content is omitted in `Infos_Site`, the remaining flagship card expands cleanly without empty shells.

3. **BASE_PATH-Safe Contact Theme Pre-Selection (`src/lib/url-core.mjs`, `src/lib/urls.ts`, `src/lib/contact-form-core.mjs`, `src/lib/contact-form-client.ts`):**
   - Add `getContactPath(lang, theme, base)` in `src/lib/url-core.mjs` (re-exported with Astro `BASE_URL` default in `src/lib/urls.ts`) to produce localized contact URLs preserving `BASE_PATH` and trailing slashes before `?theme=<encoded>` (e.g., `/yoga-website/fr/contact/?theme=zoom_classes` or `/en/contact/?theme=private_classes`).
   - Add `resolvePreselectedTheme(search)` in `src/lib/contact-form-core.mjs`, validating the `theme` query parameter strictly against canonical `CONTACT_THEMES` IDs and returning `""` for missing, empty, or unknown values.
   - Invoke `resolvePreselectedTheme(window.location.search)` on mount in `src/lib/contact-form-client.ts` to pre-select the dropdown and synchronize conditional yoga-level field visibility—keeping `HomeView`, `YogaView`, `IyengarView`, `AboutView`, `GalleryView`, and `LegalView` strictly zero-JS.

## Alternatives Considered

- **Keeping Paris Studios above Zoom & Private classes:** Accurately reflects weekly studio presence, but buries the two direct-inquiry services below external outbound studio links that send visitors away from the site.
- **Using `sessionStorage` or client-side click handlers on Home/Yoga CTAs to pass the selected theme:** Would violate the zero-JS editorial page invariant (ADR-0003) and fail when visitors open CTAs in a new tab or bookmark direct links.
- **Separate landing pages for Zoom vs. Private inquiries:** Adds route and maintenance complexity for minimal benefit over a single pre-selected bilingual contact form.

## Consequences

- **Positive:** Direct-inquiry offerings (Zoom and Private classes) receive clear, balanced top-of-page visibility above Paris Studios; visitors move from class card to pre-configured contact form in a single click with zero JS added to editorial pages; the "Pierre & Mousse" palette unifies CSS tokens, translucent navigation, elevated pill surfaces, and Pillow fallback graphics under verified WCAG AA contrast.
- **Trade-off:** Theme pre-selection depends on the existing client-side contact form script on `/fr/contact/` and `/en/contact/`; visitors with JavaScript disabled still reach the contact page cleanly and can select their theme manually if needed.
