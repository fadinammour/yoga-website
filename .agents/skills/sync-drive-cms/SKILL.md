---
name: sync-drive-cms
description: Syncs content and optimizes photography from the Yoga_Site_CMS Google Drive folder (or generates sample content), builds the Astro static site, and verifies the generated output. Use when refreshing CMS content locally, previewing Drive edits, or validating the full ETL-to-Astro build pipeline. Don't use for editing Google Docs or changing Drive sharing permissions (use the gdrive skill instead).
---

# Sync Drive CMS & Verify Build

Follow this repeatable workflow to refresh content and verify a complete static build locally.

## 1. Choose Sync Mode

- **Offline / Sample preview (no credentials required):**
  ```bash
  .venv/bin/python -m scripts.sync_drive --mode sample --clean
  ```
- **Live Drive sync via authenticated `gdrive` CLI (local/Antigravity dev):**
  ```bash
  GOOGLE_DRIVE_ROOT_FOLDER_ID="${GOOGLE_DRIVE_ROOT_FOLDER_ID:-1guk5alG2cakZMabGf7g_d-eowaV8cq3g}" \
    .venv/bin/python -m scripts.sync_drive --mode gdrive-cli --clean
  ```
- **Production Service Account sync (mirrors GitHub Actions):**
  ```bash
  .venv/bin/python -m scripts.sync_drive --mode service-account --clean
  ```

## 2. Build & Verify Static Output

```bash
.venv/bin/pytest -v
npm run test:js
npm run build
.venv/bin/pytest tests/verify_dist.py -v
```

## 3. Git Hygiene Check

Confirm generated media and manifest are ignored and never staged:

```bash
git status --short
```

Expected: neither `public/media/` nor `src/data/site-content.json` appears in `git status`.
