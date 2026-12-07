---
trigger: glob
globs: "scripts/**/*.py, tests/**/*.py"
description: "Engineering rules for the Python Google Drive ETL, bilingual CMS parser, and Pillow image pipeline."
---

# ETL Pipeline Rules

- Keep `scripts/parser.py` pure (no network or disk I/O) and fully unit-tested with `pytest`.
- Strip UTF-8 BOM (`\ufeff`) and normalize `\r\n` before parsing Google Doc exports.
- Never crash the entire sync on malformed `[COURS_STUDIOS]` rows, missing English translations, empty `Infos_Site`, or individual corrupt images — fall back gracefully and emit clear warnings to stderr.
- Always apply `ImageOps.exif_transpose()` before resizing in `scripts/image_processor.py`, never upscale smaller images beyond their original width, and write WebP variants (`480`, `960`, `1600`, quality `82`) with relative URL paths (no leading slash).
- Keep `pillow-heif` registration optional-safe so environments without native HEIF libraries still work for JPEG/PNG/WebP.
- Never read or log secret JSON contents; never write generated outputs into tracked paths.
- Run `.venv/bin/pytest -v` after every ETL change.
