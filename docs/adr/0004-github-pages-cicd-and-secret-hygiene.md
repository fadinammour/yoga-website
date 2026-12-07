# ADR-0004: GitHub Pages CI/CD Pipeline & Secret/Binary Hygiene

**Status:** Accepted  
**Date:** 2026-12-07

## Context

The portfolio must run at zero hosting cost, automatically refresh from Google Drive without manual server maintenance, allow one-click immediate publishing after edits, and never expose Google Cloud Service Account credentials or bloat Git history with downloaded/processed photography binaries.

## Decision

1. **GitHub Pages via official Actions:** Deploy `./dist` using `actions/upload-pages-artifact@v3` and `actions/deploy-pages@v4` in `.github/workflows/deploy.yml` with minimal permissions (`contents: read`, `pages: write`, `id-token: write`) and `pages` concurrency cancellation.
2. **Three triggers:** Run on `push` to `main`, nightly `schedule` (`cron: "0 3 * * *"`), and manual `workflow_dispatch`.
3. **Cron-safe `BASE_PATH` resolution:** Derive the default subpath from `GITHUB_REPOSITORY` (`/${GITHUB_REPOSITORY#*/}`) rather than `github.event.repository.name` (which is undefined on `schedule` events), while still allowing `vars.BASE_PATH` / `vars.SITE_URL` overrides for a custom domain.
4. **Test-gated & strict production sync:** Run `pytest -v` and `npm run test:js` before syncing, and `pytest tests/verify_dist.py -v` after `npm run build`. Require `GOOGLE_SERVICE_ACCOUNT_JSON` and `GOOGLE_DRIVE_ROOT_FOLDER_ID` secrets by default; only allow `--mode sample` fallback when `vars.ALLOW_SAMPLE_BUILD == 'true'`.
5. **Strict Git & log hygiene:** `.gitignore` excludes `public/media/`, `src/data/site-content.json`, `.env*`, service account JSONs, and ephemeral `.superpowers/` / `docs/superpowers/`. Credential errors in `scripts/drive_client.py` never echo raw secret values.

## Alternatives Considered

- **Third-party static hosts (Netlify/Vercel/Cloudflare Pages):** Good free tiers, but add external account/webhook management and split CI/hosting across platforms when GitHub Pages is already native to the repository.
- **Committing synced photos to Git:** Eliminates nightly ETL downloads, but rapidly bloats repository size and couples content edits to Git history.

## Consequences

- **Positive:** True zero-cost hosting, automatic nightly refreshes + manual publish button, fast clean Git history, and verified builds before any deployment goes live.
- **Trade-off:** Drive edits take effect on the next nightly run unless triggered manually via `workflow_dispatch`, and initial setup requires provisioning a read-only Google Cloud Service Account key in GitHub Secrets.
