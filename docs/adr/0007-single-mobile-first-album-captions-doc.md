# ADR-0007: Single Mobile-First Method for Album Descriptions & Photo Captions

**Status:** Accepted *(supersedes point 4 "Dual caption sources" of [ADR-0002](./0002-single-doc-bilingual-google-drive-cms.md))*  
**Date:** 2026-12-07

## Context

Supporting two concurrent caption mechanisms—hidden Google Drive file `description` metadata (only editable on desktop web) and `[CAPTIONS]` blocks in an album's `description` Doc—created unnecessary cognitive overhead for a non-technical author managing the portfolio from a smartphone, and required referencing cryptic mobile photo filenames (`PHOTO-2026-11-24-15-57-20.jpg`).

## Decision

Standardize on **one single, smartphone-friendly method** for all album text and photo captions:

1. **One Google Doc named `description` inside each album folder:**
   - First line: album title.
   - Following paragraphs: album introduction.
   - Optional `[LEGENDES]` (or `[CAPTIONS]`) block with simple **1-based photo numbers** (`1 : Légende FR | Caption EN`, `2 : ...`) matching the album's alphabetical photo order. (Exact filename or filename without extension is also accepted silently if preferred, while documentation presents the numbered format as the single simple way.)
   - Optional `=== EN ===` divider for English title & introduction (falls back to French if omitted).
2. **Stop reading hidden Drive file `description` metadata:** `scripts/sync_drive.py` resolves captions exclusively from the album's `description` Doc and makes zero `get_file_description()` API calls during sync.

## Alternatives Considered

- **Keeping both Drive file metadata and `[LEGENDES]`:** Confuses non-technical authors ("where do I write captions?") and remains unusable from the Google Drive mobile app.

## Consequences

- **Positive:** One unmistakable place to write and edit everything on a smartphone (Google Docs app), zero need to copy/paste long camera filenames, and zero extra metadata API calls per photo.
- **Trade-off:** Reordering photos inside an album shifts numbered legend indices (`1`, `2`, ...), which is trivial to adjust directly inside the same `description` Google Doc.
