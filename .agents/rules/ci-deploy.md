---
trigger: glob
globs: ".github/workflows/**"
description: "Deployment and security rules for GitHub Actions and GitHub Pages workflows."
---

# CI & GitHub Pages Rules

- Deploy strictly via `actions/upload-pages-artifact` and `actions/deploy-pages` with minimal permissions (`contents: read`, `pages: write`, `id-token: write`).
- Keep all three triggers active: `push` to `main`, nightly cron `0 3 * * *`, and `workflow_dispatch`.
- Run Python `pytest` and Node URL tests before syncing and building so broken code never deploys.
- Never print `GOOGLE_SERVICE_ACCOUNT_JSON` or other secrets in logs.
- In CI, require `GOOGLE_SERVICE_ACCOUNT_JSON` and `GOOGLE_DRIVE_ROOT_FOLDER_ID` by default; only fall back to `--mode sample` when repository variable `ALLOW_SAMPLE_BUILD` is explicitly set to `'true'`.
