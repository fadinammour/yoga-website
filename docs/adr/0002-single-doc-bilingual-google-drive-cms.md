# ADR-0002: Single-Doc Bilingual Google Drive CMS with Optional Root Media & Mobile Captions

**Status:** Accepted *(caption source superseded by [ADR-0007](./0007-single-mobile-first-album-captions-doc.md))*  
**Date:** 2026-12-07

## Context

The yoga teacher and photographer manages the entire website from her smartphone using only the Google Drive and Google Docs apps inside a single shared `Yoga_Site_CMS/` folder. The site must support seamless French and English content while remaining forgiving of minor formatting typos, partial translations, and mobile app limitations (notably, the iOS/Android Google Drive apps do not expose file `description` metadata for editing, and Google Docs exports single `\r\n` per Enter keystroke).

## Decision

1. **Single-doc bilingual format (`=== EN ===`):** Keep `Infos_Site` and each album's `description` as one Google Doc with French on top and an optional `=== EN ===` divider below. Accept both French section tags (`[COURS_STUDIOS]`, `[MENTIONS_LEGALES]`) and English aliases (`[STUDIO_CLASSES]`, `[LEGAL]`). Missing English sections fall back per section to French.
2. **Strict empty vs. partial fallback:** Fall back to `src/data/sample-content.json` in full only when `Infos_Site` is completely empty. Once `Infos_Site` contains real content, never inject fake sample schedules or placeholder contact details into omitted sections (only optional `[SITE_TITLE]`, `[TAGLINE]`, and `[MENTIONS_LEGALES]` keep defaults).
3. **Optional root images (`hero.*`, `portrait.*`):** Support optional `hero.*` and `portrait.*` files directly in `Yoga_Site_CMS/` so Home and About imagery can be swapped from mobile without creating public albums. If absent, Home falls back to the first album cover and About renders a clean centered text-only layout.
4. **Dual caption sources:** Support both Google Drive's native file `description` metadata (`FR | EN` or `FR // EN`) and an optional `[CAPTIONS]` / `[LEGENDES]` block inside each album's `description` Doc (with Doc entries taking priority) so captions are editable on mobile.
5. **Forgiving parsing & normalization:** Strip UTF-8 BOM/CRLF, treat each non-empty prose line as a distinct paragraph/bullet, normalize bare studio domains and mobile Instagram `?igsh=` share links, reject unsafe URL schemes, and skip individual corrupt images with a warning instead of failing deployment.

## Alternatives Considered

- **Separate FR and EN Google Docs (`Infos_Site` + `Infos_Site_EN`, `description_fr` + `description_en`):** Shorter individual documents, but doubles the number of files to create and synchronize on a smartphone.
- **Machine-translated English:** Risks awkward poetic copy for yoga and photography and introduces API keys or billing.

## Consequences

- **Positive:** Minimal file-switching friction on a smartphone, zero external translation costs, safe incremental content adoption, and resilient nightly builds even when minor formatting quirks occur.
- **Trade-off:** Single documents are slightly longer when both languages are filled in, and the parser carries explicit fallback and URL-normalization logic (covered by `tests/test_parser.py` and `tests/test_sync_drive.py`).
