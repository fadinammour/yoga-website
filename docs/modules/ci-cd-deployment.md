# Module: CI/CD & GitHub Pages Deployment

**Workflow file:** `.github/workflows/deploy.yml`  
**Zero-GCP Drive setup guide:** [docs/guides/apps-script-setup.md](../guides/apps-script-setup.md)  
**Private contact form setup guide:** [docs/guides/contact-form-setup.md](../guides/contact-form-setup.md)

---

## Purpose

Automates testing, Google Drive CMS synchronization, Pillow image optimization, static Astro building, post-build verification, and zero-cost deployment to GitHub Pages.

---

## Triggers & Concurrency

- **`push` to `main`:** Rebuilds and deploys code or configuration changes immediately.
- **`schedule` (`0 3 * * *`):** Nightly 03:00 UTC rebuild to pick up Google Drive edits automatically.
- **`workflow_dispatch`:** One-click manual trigger in GitHub Actions for immediate publishing after smartphone edits.
- **Concurrency:** Group `pages` with `cancel-in-progress: true` prevents overlapping deployments.
- **Permissions:** Minimal `contents: read`, `pages: write`, `id-token: write`.

---

## Pipeline Stages

1. **Python setup & unit tests:** Installs Python 3.12 + `scripts/requirements.txt` & `scripts/requirements-dev.txt` (with pip cache) and runs `pytest -v`.
2. **Node setup & routing/form tests:** Installs Node.js 22 + `npm ci` (with npm cache) and runs `npm run test:js`.
3. **Google Drive CMS sync:**
   - If `secrets.GOOGLE_APPS_SCRIPT_URL`, `secrets.GOOGLE_APPS_SCRIPT_TOKEN`, and `secrets.GOOGLE_DRIVE_ROOT_FOLDER_ID` are set → runs `python -m scripts.sync_drive --mode apps-script --clean` (zero-GCP path).
   - Else if `secrets.GOOGLE_SERVICE_ACCOUNT_JSON` and `secrets.GOOGLE_DRIVE_ROOT_FOLDER_ID` are set → runs `python -m scripts.sync_drive --mode service-account --clean`.
   - Else if repository variable `vars.ALLOW_SAMPLE_BUILD == 'true'` → runs `python -m scripts.sync_drive --mode sample --clean` for initial preview deployments.
   - Else → fails explicitly with an actionable `::error::` annotation.
4. **Static build & post-build audit:**
   - Sets `SITE_URL` from `vars.SITE_URL` (default `https://<owner>.github.io`).
   - Passes optional `PUBLIC_CONTACT_FORM_URL` from `vars.CONTACT_FORM_URL` (degrades gracefully to preview notice when unset).
   - Derives `BASE_PATH` from `vars.BASE_PATH` or `/${GITHUB_REPOSITORY#*/}` in bash (safe across `push`, `schedule`, and `workflow_dispatch`, avoiding `github.event.repository.name` which is undefined on cron runs).
   - Runs `npm run build` followed by `pytest tests/verify_dist.py -v`.
5. **Publish:** Uploads `./dist` via `actions/upload-pages-artifact@v3` and deploys to the `github-pages` environment via `actions/deploy-pages@v4`.

---

## Required Secrets & Optional Variables

| Name | Kind | Required | Purpose |
|---|---|---|---|
| `GOOGLE_DRIVE_ROOT_FOLDER_ID` | Secret | Yes (production) | Folder ID of `Yoga_Site_CMS/` |
| `GOOGLE_APPS_SCRIPT_URL` | Secret | Option A (zero-GCP) | Deployed Google Apps Script Web App URL (`scripts/google-apps-script/Code.gs`) |
| `GOOGLE_APPS_SCRIPT_TOKEN` | Secret | Option A (zero-GCP) | Shared secret matching `API_TOKEN` in `Code.gs` |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | Secret | Option B (GCP) | Full JSON key for read-only Google Cloud Service Account |
| `CONTACT_FORM_URL` | Variable | No | Public Web App URL of standalone `scripts/google-apps-script/ContactForm.gs` (injected as `PUBLIC_CONTACT_FORM_URL`) |
| `ALLOW_SAMPLE_BUILD` | Variable | No | Set to `true` to deploy sample content before configuring Drive auth |
| `SITE_URL` | Variable | No | Custom origin (e.g., `https://yourdomain.com`) |
| `BASE_PATH` | Variable | No | Custom base path (e.g., `/` for custom domain; defaults to `/<repo-name>`) |
