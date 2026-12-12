# ADR-0006: Optional Drive-Toggled Iyengar Yoga Page, Yoga-First Hierarchy & Modern Sans-Serif Palette

**Status:** Accepted (palette and class hierarchy refined by [ADR-0009](./0009-calm-nature-design-and-zoom-private-priority.md))  
**Date:** 2026-12-07

## Context

The website serves an independent yoga teacher (not a studio) whose primary focus is yoga teaching—specifically Iyengar Yoga—with photography as a complementary visual journal. Two additional constraints apply:
1. Because the Git repository is public, the teacher's personal identity, biography, and class details must live strictly inside the private Google Drive `Infos_Site` document, never in committed sample fixtures or documentation.
2. The dedicated Yoga Iyengar page must be optional and easily toggled on or off from Google Drive without code edits, and the visual direction should shift from classical serif editorial to a cleaner, modern sans-serif aesthetic with subtly brighter yet sober colors.

## Decision

1. **Drive-toggled optional Yoga Iyengar page (`[YOGA_IYENGAR]`):**
   - Extend `SiteContent` with `iyengar: LocalizedList` (`[YOGA_IYENGAR]`, `[IYENGAR]`, `[IYENGAR_YOGA]`).
   - Implement conditional static routes (`src/pages/fr/[...iyengar].astro` → `/fr/yoga-iyengar/` and `src/pages/en/[...iyengar].astro` → `/en/iyengar-yoga/`) via `getStaticPaths()` gated on `hasIyengarPage(content)`.
   - Show navigation, footer, home, and yoga banner links to the Iyengar page only when `hasIyengarPage(content)` is `true`. Removing or emptying `[YOGA_IYENGAR]` in `Infos_Site` cleanly removes both routes and all links on the next build.
2. **Yoga-first information architecture & teacher positioning:**
   - Reorder navigation to `Yoga Classes · Iyengar Yoga (optional) · About · Photography · Contact`.
   - Structure `HomeView.astro` to lead with the teacher hero, followed immediately by Yoga classes & optional Iyengar introduction, teacher background, and finally the calmer Photography journal.
   - Keep `src/data/sample-content.json` strictly generic (fictional independent teacher) so no personal data enters the public Git repository.
3. **Modern sans-serif typography & subtly brighter sober palette:**
   - Replace `Cormorant Garamond` with `Plus Jakarta Sans` (display/headings) + `Inter` (body) across the site and switch Pillow placeholders to sans-serif.
   - Refresh CSS tokens in `src/styles/global.css` to luminous ivory (`#FCFBF8`), soft sand (`#F4F1EA`), fresh eucalyptus (`#2F6F5E` / soft tint `#EBF2EE`), and subtle warm terracotta (`#B85D3B` / soft tint `#F9EFE6`), all maintaining WCAG AA+ contrast.

## Alternatives Considered

- **Always-on Yoga Iyengar page with a hardcoded feature flag in code:** Requires editing and committing code to enable or hide the page, breaking the Drive-managed smartphone workflow.
- **Keeping serif display headings:** Felt more formal/gallery-oriented than the modern, approachable, joyful tone desired for an independent yoga teacher.

## Consequences

- **Positive:** Teacher controls the presence of the Iyengar page directly from Google Docs, yoga clearly leads the visitor experience, personal data stays completely out of public Git history, and the typography/palette feels brighter and cleaner while keeping zero JS on text pages.
- **Trade-off:** Static builds generate 18 pages when `[YOGA_IYENGAR]` is present and 16 pages when omitted; `tests/verify_dist.py` dynamically verifies both states against the manifest.
