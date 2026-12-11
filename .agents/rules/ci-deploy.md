---
trigger: glob
globs: ".github/workflows/**"
description: "Deployment and security rules for GitHub Actions and GitHub Pages workflows."
---

# CI & GitHub Pages Rules

- Deploy strictly via `actions/upload-pages-artifact` and `actions/deploy-pages` with minimal permissions (`contents: read`, `pages: write`, `id-token: write`).
- Keep all three triggers active: `push` to `main`, nightly cron `0 3 * * *`, and `workflow_dispatch`.
- Run Python `pytest` and Node routing/contact-form tests (`npm run test:js`) before syncing and building so broken code never deploys.
- Never print `GOOGLE_APPS_SCRIPT_TOKEN`, `GOOGLE_SERVICE_ACCOUNT_JSON`, or other secrets in logs.
- In CI, require `GOOGLE_DRIVE_ROOT_FOLDER_ID` plus either (`GOOGLE_APPS_SCRIPT_URL` + `GOOGLE_APPS_SCRIPT_TOKEN`) or `GOOGLE_SERVICE_ACCOUNT_JSON` by default; only fall back to `--mode sample` when repository variable `ALLOW_SAMPLE_BUILD` is explicitly set to `'true'`. Pass optional `vars.CONTACT_FORM_URL` as `PUBLIC_CONTACT_FORM_URL` without failing builds when unset.
