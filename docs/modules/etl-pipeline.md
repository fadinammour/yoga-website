# Module: Python ETL & Image Optimization Pipeline

**Source directory:** `scripts/`  
**Fallback fixture:** `src/data/sample-content.json`  
**Generated outputs (gitignored):** `src/data/site-content.json`, `public/media/`

---

## Purpose

Synchronizes website text and photography from the read-only `Yoga_Site_CMS/` Google Drive folder, optimizes all images into responsive WebP variants, and produces a single strongly typed JSON manifest consumed by Astro at static build time.

---

## Component Map

| File | Responsibility |
|---|---|
| `scripts/models.py` | Frozen dataclasses (`LocalizedText`, `LocalizedList`, `ImageVariant`, `ProcessedImage`, `StudioClass`, `ClassesSection`, `ContactInfo`, `Album`, `SiteMeta`, `SiteContent`) with camelCase JSON `to_dict()` / `from_dict()`. |
| `scripts/parser.py` | Pure-Python, side-effect-free bilingual parsers for `Infos_Site`, album `description` Docs, photo captions, album slugs, studio URLs, and contact links. |
| `scripts/image_processor.py` | Pillow + optional `pillow-heif` pipeline: EXIF auto-orientation, RGBA compositing, downscale-only WebP encoding (`480w`, `960w`, `1600w`, quality `82`), and editorial text-filler placeholder generation. |
| `scripts/drive_client.py` | `DriveSource` protocol with three implementations: `AppsScriptDriveSource` (zero-GCP Web App bridge), `GoogleServiceAccountSource` (Drive API v3), and `GDriveCLISource` (`gdrive readonly` CLI, local/Antigravity dev). |
| `scripts/google-apps-script/Code.gs` | Ready-to-deploy read-only Google Apps Script Web App jailed to `ROOT_FOLDER_ID` (`isInsideRoot_`) with POST-body token verification (`tokensEqual_`). *(Strictly separate from `scripts/google-apps-script/ContactForm.gs`, which handles the public contact form via `MailApp` with zero Drive access — see ADR-0008.)* |
| `scripts/sync_drive.py` | Orchestrator (`sync_from_source`, `sync_sample`) and CLI entry point (`python -m scripts.sync_drive`). |

---

## Key Contracts & Behaviors

### 1. Single-Doc Bilingual Parsing (`scripts/parser.py`)
- Strips UTF-8 BOM (`\ufeff`) and normalizes `\r\n`/`\r` line endings.
- Splits French (top) and optional English (bottom) blocks on `^===\s*EN\s*===$` (case-insensitive).
- Recognizes French headers (`[SITE_TITLE]`, `[TAGLINE]`, `[BIO]`, `[YOGA_IYENGAR]`, `[COURS_STUDIOS]`, `[COURS_ZOOM]`, `[COURS_PRIVES]`, `[CONTACT]`, `[MENTIONS_LEGALES]`) and English/short aliases (`[IYENGAR]`, `[IYENGAR_YOGA]`, `[STUDIO_CLASSES]`, `[ZOOM_CLASSES]`, `[PRIVATE_CLASSES]`, `[LEGAL]`).
- Treats each non-empty line in prose/bullet sections as a distinct paragraph entry (matching Google Docs `text/plain` export behavior).
- Parses `[COURS_STUDIOS]` / `[STUDIO_CLASSES]` rows in both low-maintenance studio-link format (`Studio | Address | URL` or `Studio | URL`, leaving `day`/`time` empty) and full timetable format (`Day | Time | Studio | Address | Optional URL`), normalizes external URLs via `_normalize_http_url()` (auto-prepends `https://` to bare domains, rejects whitespace and unsafe schemes such as `javascript:`), and preserves malformed studio rows as notes rather than raising.
- Parses legacy `[CONTACT]` keys (`Email:`, `Instagram:`, `WhatsApp:`, `Phone:`) forgivingly for backward compatibility with existing Drive docs, while the frontend renders only `Location:` and `Note:` publicly (ADR-0008).
- Transliterates Unicode accents when deriving album slugs (`01_Lumière_Matinale` → `lumiere-matinale`) and disambiguates collisions via `disambiguate_slug()` (`-2`, `-3`).
- Parses the single album caption source: optional `[LEGENDES]` / `[CAPTIONS]` block inside each album's `description` Google Doc, matching photos by 1-based position (`1 : FR | EN`), filename stem, or exact filename (case-insensitive).

### 2. Image Optimization (`scripts/image_processor.py`)
- Registers `pillow-heif` lazily if installed so native iPhone `.heic`/`.heif` uploads decode cleanly.
- Applies `ImageOps.exif_transpose()` before resizing so smartphone portrait photos retain vertical orientation.
- Composites transparent images (`RGBA`/`LA`/palette transparency) onto linen-alabaster canvas `#FAF9F5` (with editorial placeholder cards using Parisian limestone `#F2EFE9`).
- Emits downscale-only WebP variants at target widths `(480, 960, 1600)` (plus native width if between thresholds or `< 480px`), never upscaling.
- Emits relative paths (`media/<album-slug>/<id>-<w>w.webp` or `media/site/<role>-<w>w.webp`) without leading slashes so Astro's `withBase()` joins them safely.
- Raises `ImageProcessingError` on unreadable/corrupt binaries; `sync_from_source` logs a warning to `stderr` and skips only the corrupt file.

### 3. Sync Semantics & Fallback Rules (`scripts/sync_drive.py`)
- **Empty `Infos_Site`:** Falls back to full `src/data/sample-content.json` text while keeping real Drive albums and root images.
- **Populated `Infos_Site`:** Never leaks fake sample schedules or placeholder contact info into omitted sections; only optional metadata (`site_title`, `tagline`, `legal`) falls back to defaults.
- **Root images (`hero.*`, `portrait.*`):** First matching file (sorted alphabetically) wins; subsequent duplicates are skipped before download/processing to prevent disk overwrites.
- **Single caption source (zero metadata calls):** Photo captions come exclusively from each album's `description` Doc (`[LEGENDES]` / `[CAPTIONS]`); hidden Drive file `description` metadata is ignored, eliminating per-photo `get_file_description()` API calls.
- **Secret hygiene:** Neither `GoogleServiceAccountSource` nor `AppsScriptDriveSource` echoes raw credential/token strings in exception messages.

---

## CLI Usage

```bash
# Offline preview with editorial text-filler placeholders
.venv/bin/python -m scripts.sync_drive --mode sample --clean

# Zero-GCP live Drive sync via deployed Google Apps Script Web App
GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/.../exec \
GOOGLE_APPS_SCRIPT_TOKEN=<secret-token> \
GOOGLE_DRIVE_ROOT_FOLDER_ID=<folder_id> \
  .venv/bin/python -m scripts.sync_drive --mode apps-script --clean

# Local live Drive sync via authenticated gdrive CLI
GOOGLE_DRIVE_ROOT_FOLDER_ID=<folder_id> \
  .venv/bin/python -m scripts.sync_drive --mode gdrive-cli --clean

# Production Service Account sync (optional GCP alternative)
GOOGLE_SERVICE_ACCOUNT_JSON=/path/to/key.json \
GOOGLE_DRIVE_ROOT_FOLDER_ID=<folder_id> \
  .venv/bin/python -m scripts.sync_drive --mode service-account --clean
```
