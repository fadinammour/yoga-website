# ADR-0001: Modular Python/Pillow ETL Emitting a Single JSON Manifest for Astro SSG

**Status:** Accepted  
**Date:** 2026-12-07

## Context

The site needs to stay zero-cost, fast on mobile 4G connections, easy to iterate on visually, and automatically populated from Google Drive before `astro build`. The specification mandates Astro (SSG), Tailwind CSS, and a Python 3.11+ ETL pipeline using `google-api-python-client`, `google-auth`, and `Pillow`.

We needed to decide how the Python ETL hands off content and images to Astro without duplicating image processing work or scattering fragile generated files across the repository.

## Decision

Adopt a modular Python ETL (`scripts/models.py`, `parser.py`, `image_processor.py`, `drive_client.py`, `sync_drive.py`) that:
1. Pulls all text and photos from Google Drive.
2. Uses **Pillow (+ optional `pillow-heif`)** as the **single source of truth** for EXIF auto-orientation, RGBA compositing, and downscale-only responsive WebP encoding (`480w`, `960w`, `1600w` at quality `82`), writing binaries into gitignored `public/media/`.
3. Emits a single strongly typed camelCase JSON manifest at gitignored `src/data/site-content.json` (with `src/data/sample-content.json` committed as the offline/empty-doc fallback).
4. Feeds Astro directly via `src/lib/content.ts` without running a second Node/Sharp image pipeline.

## Alternatives Considered

- **Astro Content Collections + Astro `<Image />` (Sharp):** Provides built-in schema validation, but splits image transformation across Python/Pillow and Node/Sharp, slows GitHub Actions builds, and scatters generated Markdown/JSON files across `src/content/`.

## Consequences

- **Positive:** Single fast image pipeline (including native iPhone HEIC/HEIF via `pillow-heif`), clean JSON contract testable with `pytest` and typed in `src/lib/types.ts`, zero redundant Sharp work in CI, and simple offline previews (`--mode sample` with editorial placeholder WebPs).
- **Trade-off:** Manifest integrity is enforced by `scripts/models.py` + `pytest` + `tests/verify_dist.py` rather than Astro's Zod Content Collection schemas.
