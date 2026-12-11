# Yoga & Photography Portfolio (Paris)

A zero-cost, bilingual (**FR / EN**), static portfolio built with **Astro (SSG)**, **Tailwind CSS v4**, a **Python + Pillow** ETL pipeline, and **Google Drive** as a mobile-friendly headless CMS — deployed automatically to **GitHub Pages**, with a private contact form backed by a standalone Google Apps Script (`MailApp`).

---

## Architecture Overview

```text
Google Drive (Yoga_Site_CMS/)
   │  Infos_Site (single FR/EN Google Doc)
   │  hero.* / portrait.* (optional root images)
   │  Albums/<01_Name>/ (optional description Doc + photos)
   ▼
Python ETL (scripts/sync_drive.py)
   ├─ Forgiving bilingual parser (scripts/parser.py)
   ├─ Pillow + pillow-heif EXIF auto-orient & WebP (480w / 960w / 1600w)
   └─ Emits src/data/site-content.json + public/media/ (gitignored)
   ▼
Astro SSG + Tailwind CSS v4 (src/)
   ├─ Zero-JS static /fr/... and /en/... text pages (3-bar mobile menu + Langues/Languages dropdown)
   ├─ Native <dialog> lightbox on photography albums
   └─ Private bilingual contact form → standalone ContactForm.gs (MailApp, zero exposed coordinates)
   ▼
GitHub Actions → GitHub Pages (nightly 03:00 UTC + push to main + manual trigger)
```

---

## Managing Content from Google Drive (Smartphone Guide)

All editable content lives inside the shared **`Yoga_Site_CMS/`** folder:

```text
Yoga_Site_CMS/
├── Infos_Site                  ← Single Google Doc (French top, optional === EN === below)
├── hero.jpg                    ← Optional: opening photo on the Home page
├── portrait.jpg                ← Optional: portrait on the About page
└── Albums/
    ├── 01_Statues_and_Trees/   ← Prefix (01_, 02_, ...) controls display order
    │   ├── description         ← Optional Google Doc (album title, intro & captions)
    │   ├── IMG_001.jpg         ← JPEG, PNG, WebP, or iPhone HEIC
    │   └── IMG_002.jpg
    └── 02_Retraite_Normandie/
        └── ...
```

### 1. `Infos_Site` Template (Copy & Paste into Google Docs)

Any omitted English section falls back automatically to French. For privacy, direct coordinates (`Email:`, `Phone:`, `WhatsApp:`, `Instagram:`) are **never published on the site** — only `Location:` and `Note:` are displayed above the private contact form.

```text
[SITE_TITLE]
Votre Nom

[TAGLINE]
Professeure de Yoga Iyengar® & Photographe à Paris

[BIO]
Premier paragraphe de présentation (parcours de professeure de yoga à Paris).

Deuxième paragraphe sur votre approche pédagogique et votre regard photographique.

[YOGA_IYENGAR]
# Optionnel : si présent, active automatiquement /fr/yoga-iyengar/ et /en/iyengar-yoga/.
Présentation du Yoga Iyengar, de l'alignement, des supports et de ses bienfaits.

[COURS_STUDIOS]
# Format : Jour | Horaire | Lieu / Studio | Adresse Paris | Lien (optionnel)
Lundi | 19h00 – 20h15 | Studio Exemple | Paris 11e | https://studio-exemple.fr
Jeudi | 08h30 – 09h30 | Salle Exemple | Paris 3e

[COURS_ZOOM]
Cours en direct sur Zoom tous les dimanches de 10h00 à 11h00 (heure de Paris).
Écrivez-moi via le formulaire de contact pour connaître les créneaux et recevoir le lien Zoom.

[COURS_PRIVES]
Cours particuliers et petits groupes sur mesure à Paris, adaptés à votre rythme et à vos besoins.

[CONTACT]
Location: Paris, France
Note: Pour rejoindre un cours, recevoir le lien Zoom ou échanger autour d'un projet photo, écrivez-moi via le formulaire ci-dessous.

[MENTIONS_LEGALES]
Éditeur du site : Votre Nom, Paris, France.
Hébergement : GitHub Pages — GitHub, Inc., 88 Colin P Kelly Jr St, San Francisco, CA 94107, États-Unis.
Données personnelles : ce site statique ne dépose aucun cookie publicitaire ni traceur. Les informations saisies dans le formulaire de contact sont transmises directement à la messagerie de l'éditrice uniquement afin de répondre à votre demande et ne sont ni partagées ni revendues.

=== EN ===

[SITE_TITLE]
Your Name

[TAGLINE]
Iyengar® Yoga Teacher & Photographer in Paris

[BIO]
First introductory paragraph about your yoga teaching in Paris.

Second paragraph about your background, pedagogy, and photography.

[IYENGAR_YOGA]
Introduction to Iyengar Yoga, alignment, props, and benefits (optional page).

[STUDIO_CLASSES]
Monday | 7:00 PM – 8:15 PM | Studio Exemple | Paris 11th | https://studio-exemple.fr
Thursday | 8:30 AM – 9:30 AM | Sample Space | Paris 3rd

[ZOOM_CLASSES]
Live Sunday morning Zoom class from 10:00 to 11:00 AM (Paris time).
Reach out via the contact form for upcoming times and to receive the Zoom link.

[PRIVATE_CLASSES]
Tailored private one-on-one and small-group sessions in Paris.

[CONTACT]
Location: Paris, France
Note: To join a class, request the Zoom link, or discuss a photography project, please use the form below.

[LEGAL]
Publisher: Your Name, Paris, France.
Hosting: GitHub Pages — GitHub, Inc., 88 Colin P Kelly Jr St, San Francisco, CA 94107, USA.
Privacy: this static website uses no advertising or tracking cookies. Information submitted via the contact form is sent directly to the publisher's inbox solely to reply to your inquiry and is never shared or sold.
```

### 2. Album Titles, Intros & Photo Captions

Inside any album folder (`Albums/01_.../`), create a single Google Doc named **`description`**:

```text
Statues et arbres

Promenades d'automne dans les jardins de Paris, entre feuillages dorés et sculptures silencieuses.

[LEGENDES]
1 : La Liberté sous les feuilles d'automne | Liberty beneath autumn leaves
2 : Arbre d'or au jardin | Golden tree in the garden

=== EN ===

Statues and Trees

Autumn walks through Parisian gardens, between golden foliage and quiet sculptures.
```

- **Photo numbers (`1 : ...`, `2 : ...`):** 1-based display order of photos in the album (filename or stem also works). Skip photos that need no caption.
- **Optional translation:** use `Français | English`, or write a single sentence to reuse it in both languages.
- **Cover photo:** name an image `00_cover.*` or `cover.*`; otherwise the first image is used automatically.

### 3. Publishing Changes Immediately

The site rebuilds automatically every night at **03:00 UTC**. To publish right after editing Google Drive:
1. Open the repository on GitHub → **Actions** tab.
2. Select **Build and Deploy to GitHub Pages** → click **Run workflow**.

---

## Setup Guides (One-Time)

| Step | Guide | Summary |
|---|---|---|
| **1. Connect Google Drive (Zero-GCP)** | [docs/guides/apps-script-setup.md](./docs/guides/apps-script-setup.md) | Deploy `scripts/google-apps-script/Code.gs` and set GitHub Secrets `GOOGLE_DRIVE_ROOT_FOLDER_ID`, `GOOGLE_APPS_SCRIPT_URL`, `GOOGLE_APPS_SCRIPT_TOKEN` *(or GCP `GOOGLE_SERVICE_ACCOUNT_JSON`)*. |
| **2. Activate Private Contact Form** | [docs/guides/contact-form-setup.md](./docs/guides/contact-form-setup.md) | Deploy standalone `scripts/google-apps-script/ContactForm.gs` (`MailApp` only, zero Drive access) and set GitHub Variable `CONTACT_FORM_URL`. |
| **3. Enable GitHub Pages** | GitHub *Settings → Pages* | Set **Source** to **GitHub Actions**. Optional variables: `ALLOW_SAMPLE_BUILD=true` (offline preview), `SITE_URL`, `BASE_PATH` (`/` for a custom domain). |

---

## Local Development

```bash
# 1. Install dependencies
npm ci
python3 -m venv .venv
.venv/bin/pip install -r scripts/requirements.txt -r scripts/requirements-dev.txt

# 2. Run unit tests & typecheck
.venv/bin/pytest -v
npm run test:js
npm run check

# 3. Sync content (offline sample mode or live Drive)
.venv/bin/python -m scripts.sync_drive --mode sample --clean

# 4. Dev server or production build + post-build audit
npm run dev
npm run build && .venv/bin/pytest tests/verify_dist.py -v
```

### Customizing Colors & Typography

All design tokens live at the top of [`src/styles/global.css`](./src/styles/global.css) (`--color-bg`, `--color-surface`, `--color-accent`, `--color-warm`, `--color-ink`, `--color-muted`, `--color-border`, `--font-display`, `--font-sans`).

---

## Documentation Index

- **Full Documentation Hub:** [docs/README.md](./docs/README.md)
- **Module Specs:** [docs/modules/](./docs/modules/) (`etl-pipeline`, `frontend-astro`, `ci-cd-deployment`, `testing-verification`, `antigravity-context`)
- **Setup Guides:** [docs/guides/](./docs/guides/) (`apps-script-setup`, `contact-form-setup`)
- **Architecture Decision Records (ADRs):** [docs/adr/README.md](./docs/adr/README.md)
