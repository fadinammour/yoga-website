# ADR-0005: Zero-GCP Google Apps Script Read-Only Drive Bridge

**Status:** Accepted  
**Date:** 2026-12-07

## Context

Provisioning a Google Cloud Service Account requires creating or managing a Google Cloud Platform (GCP) project, enabling the Google Drive API, generating a JSON key, and sharing the folder with the service account. For a single-owner personal portfolio, creating a GCP project is unnecessary operational overhead if the owner prefers to stay entirely inside their regular Google account.

At the same time, making `Yoga_Site_CMS/` publicly accessible ("Anyone with the link") and scraping Drive HTML from GitHub Actions is fragile and leaks private folder listings.

## Decision

Add a zero-GCP read-only Drive adapter (`AppsScriptDriveSource`, `--mode apps-script`) alongside the existing `GoogleServiceAccountSource` (`--mode service-account`):

1. **Folder-jailed Google Apps Script (`scripts/google-apps-script/Code.gs`):** Deployed once as a Web App under the owner's regular Google account (*Execute as: Me*, *Who has access: Anyone*). Exposes `doPost(e)` supporting `list`, `export`, `download`, and `info` using only built-in `DriveApp`, `DocumentApp`, and `Utilities` (zero GCP project, zero Advanced Services, zero billing).
2. **Defense in depth:** Requires a shared `API_TOKEN` in the POST JSON body (never in URL query parameters), compares tokens in constant time (`tokensEqual_`), and enforces strict ancestor containment (`isInsideRoot_`) so only non-trashed items inside `ROOT_FOLDER_ID` can ever be read.
3. **Zero extra Python dependencies:** `AppsScriptDriveSource` uses Python's standard library `urllib.request`, redacts the token from any error message, and populates `DriveItem.description` from `list` so there are zero N+1 `info` calls.
4. **CI auto-selection (`.github/workflows/deploy.yml`):** Automatically runs `--mode apps-script` when `GOOGLE_APPS_SCRIPT_URL`, `GOOGLE_APPS_SCRIPT_TOKEN`, and `GOOGLE_DRIVE_ROOT_FOLDER_ID` are set, falling back cleanly to `--mode service-account` if `GOOGLE_SERVICE_ACCOUNT_JSON` is configured instead.

## Alternatives Considered

- **Reusing an existing GCP project:** Remains supported via `--mode service-account`, requiring zero code changes for users who already have GCP configured.
- **Public Drive link + HTML scraping:** Rejected as brittle and prone to datacenter IP blocking from GitHub Actions.

## Consequences

- **Positive:** Completely eliminates Google Cloud Console setup for the owner, keeps `Yoga_Site_CMS/` private, adds zero runtime dependencies, and preserves full compatibility with `--mode service-account`.
- **Trade-off:** Base64-encoded image downloads over Apps Script are bounded by Apps Script's per-response size limit (~50 MB, well above typical smartphone photos), and token rotation requires updating both `Code.gs` (re-deploying the Web App) and GitHub Secret `GOOGLE_APPS_SCRIPT_TOKEN`.
