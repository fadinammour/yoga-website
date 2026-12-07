# Yoga & Photography Portfolio (Paris)

A zero-cost, bilingual (**FR / EN**), fast static portfolio and digital business card built with **Astro (SSG)**, **Tailwind CSS v4**, a **Python + Pillow** ETL pipeline, and **Google Drive** as a mobile-friendly headless CMS — deployed automatically to **GitHub Pages**.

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
   └─ Static /fr/... and /en/... routes + accessible <dialog> lightbox
   ▼
GitHub Actions → GitHub Pages (nightly 03:00 UTC + push to main + manual button)
```

---

## Managing the Website from Google Drive (Smartphone Guide)

Everything lives inside your shared **`Yoga_Site_CMS/`** folder:

```text
Yoga_Site_CMS/
├── Infos_Site                  ← Single Google Doc (French top, optional === EN === below)
├── hero.jpg                    ← Optional: opening photo on the Home page
├── portrait.jpg                ← Optional: your portrait on the About page
└── Albums/
    ├── 01_Statues_and_Trees/   ← Prefix (01_, 02_, ...) controls display order
    │   ├── description         ← Optional Google Doc (album title, intro & mobile captions)
    │   ├── IMG_001.jpg         ← JPEG, PNG, WebP, or iPhone HEIC
    │   └── IMG_002.jpg
    └── 02_Retraite_Normandie/
        └── ...
```

### 1. Template for `Infos_Site` (Copy & Paste into Google Docs)

Any English section you leave out automatically falls back to French.

```text
[SITE_TITLE]
Votre Nom — Yoga & Photographie

[TAGLINE]
Yoga et photographie à Paris

[BIO]
Premier paragraphe de présentation (parcours de professeure de yoga à Paris).

Deuxième paragraphe sur votre approche pédagogique et votre regard photographique.

[YOGA_IYENGAR]
# Section optionnelle : si présente, active automatiquement la page /fr/yoga-iyengar/ (et /en/iyengar-yoga/).
# Supprimez cette section pour masquer la page.
Présentation du Yoga Iyengar, de l'alignement, des supports et de ses bienfaits.

[COURS_STUDIOS]
# Format : Jour | Horaire | Lieu / Studio | Arrondissement ou Adresse | Lien (optionnel)
Lundi | 19h00 – 20h15 | Studio Exemple | Paris 11e, 10 rue de la Folie-Méricourt | https://studio-exemple.fr
Jeudi | 08h30 – 09h30 | Salle Exemple | Paris 3e

[COURS_ZOOM]
Cours en direct sur Zoom tous les dimanches de 10h00 à 11h00 (heure de Paris).
Écrivez-moi par e-mail ou WhatsApp pour recevoir le lien de connexion.

[COURS_PRIVES]
Cours particuliers et petits groupes à domicile ou en salle dans Paris.
Pratique adaptée à votre rythme et à vos objectifs.

[CONTACT]
Email: bonjour@votre-email.fr
Instagram: @votre.compte
WhatsApp: +33 6 00 00 00 00
Phone: +33 6 00 00 00 00
Location: Paris, France
Note: N'hésitez pas à m'écrire pour le lien Zoom, un cours privé ou un projet photo.

[MENTIONS_LEGALES]
Éditeur : Votre Nom, Paris, France.
Hébergement : GitHub Pages — GitHub, Inc.

=== EN ===

[SITE_TITLE]
Your Name — Yoga & Photography

[TAGLINE]
Yoga Teacher & Photographer in Paris

[BIO]
First introductory paragraph about your yoga teaching in Paris.

Second paragraph about your background, pedagogy, and photography.

[IYENGAR_YOGA]
Introduction to Iyengar Yoga, alignment, props, and benefits (optional page).

[STUDIO_CLASSES]
Monday | 7:00 PM – 8:15 PM | Studio Exemple | Paris 11th, 10 rue de la Folie-Méricourt | https://studio-exemple.fr
Thursday | 8:30 AM – 9:30 AM | Maison du Souffle | Paris 3rd

[ZOOM_CLASSES]
Live Sunday morning Zoom class from 10:00 to 11:00 AM (Paris time).
Message me via email or WhatsApp to receive the Zoom link.

[PRIVATE_CLASSES]
Private 1-on-1 and small group sessions at home or in studio across Paris.

[CONTACT]
Note: Feel free to reach out for the Zoom link, private sessions, or photography inquiries.

[LEGAL]
Publisher: Your Name, Paris, France.
Hosting: GitHub Pages — GitHub, Inc.
```

### 2. Ajouter un titre, une intro et des légendes à un album (une seule méthode simple)

Dans n'importe quel dossier d'album (`Albums/01_.../`) créez un seul **Google Doc nommé `description`** (directement depuis l'application Google Docs sur votre téléphone) :

```text
Statues et arbres

Promenades d'automne dans les jardins de Paris, entre feuillages dorés et sculptures silencieuses.

[LEGENDES]
1 : La Liberté sous les feuilles d'automne | Liberty beneath autumn leaves
2 : Arbre d'or au jardin | Golden tree in the garden
5 : Statue et Grande Roue | Statue and Ferris wheel

=== EN ===

Statues and Trees

Autumn walks through Parisian gardens, between golden foliage and quiet sculptures.
```

- **Numéros de photos (`1 : ...`, `2 : ...`) :** correspondent simplement à l'ordre d'affichage des photos dans l'album. Laissez de côté les photos qui n'ont pas besoin de légende.
- **Bilingue optionnel :** écrivez `Français | English` pour traduire une légende, ou juste une phrase si vous voulez le même texte dans les deux langues.
- **Photo de couverture :** renommez une image `00_cover.jpg` (ou `cover.jpg`) pour la choisir comme couverture ; sinon la première photo de l'album est utilisée automatiquement.

### 3. Publishing Immediately After Editing Drive
The site rebuilds automatically every night at **03:00 UTC**. To publish right away after editing Drive:
1. Open the repository on GitHub → **Actions** tab.
2. Select **Build and Deploy to GitHub Pages** → click **Run workflow**.

---

## GitHub Pages & Google Drive Setup (One-Time)

Choose **either** Option A (recommended — **no Google Cloud account/project needed**) or Option B (Google Cloud Service Account):

### Option A — Zero-GCP Google Apps Script *(Recommended — ~2 minutes)*

> 📘 **Guide détaillé illustré (avec diagrammes Mermaid & dépannage) :** [docs/guides/apps-script-setup.md](./docs/guides/apps-script-setup.md)

1. Open [script.google.com](https://script.google.com/) signed in with your Google account → click **New project**.
2. Paste the contents of [`scripts/google-apps-script/Code.gs`](./scripts/google-apps-script/Code.gs), set `API_TOKEN` to a long random secret, and verify `ROOT_FOLDER_ID`.
3. Click **Deploy → New deployment** → **Web app** (*Execute as: Me*, *Who has access: Anyone*) → authorize and copy the Web app URL.
4. In GitHub (*Settings → Secrets and variables → Actions → **Repository secrets***), add `GOOGLE_DRIVE_ROOT_FOLDER_ID`, `GOOGLE_APPS_SCRIPT_URL`, and `GOOGLE_APPS_SCRIPT_TOKEN`.

### Option B — Google Cloud Service Account *(Alternative)*
1. In [Google Cloud Console](https://console.cloud.google.com/), pick an existing project (or create one) and enable the **Google Drive API**.
2. Create a **Service Account** (no IAM roles needed), generate a JSON key, and share `Yoga_Site_CMS/` as **Viewer** with its email (`...@...iam.gserviceaccount.com`).
3. In GitHub Secrets, add `GOOGLE_DRIVE_ROOT_FOLDER_ID` and `GOOGLE_SERVICE_ACCOUNT_JSON`.

### Enable GitHub Pages
- Open *Settings → Pages* → under **Build and deployment → Source**, select **GitHub Actions**.
- *(Optional preview before connecting Drive)*: Add repository variable `ALLOW_SAMPLE_BUILD = true`.
- *(Optional custom domain)*: Set repository variables `SITE_URL = https://yourdomain.com` and `BASE_PATH = /`.

---

## Local Development

```bash
# 1. Install dependencies
npm install
python3 -m venv .venv
.venv/bin/pip install -r scripts/requirements.txt -r scripts/requirements-dev.txt

# 2. Run tests
.venv/bin/pytest -v
npm run test:js

# 3. Sync content (choose one mode)
# Offline sample mode (generates editorial placeholder WebP images):
.venv/bin/python -m scripts.sync_drive --mode sample --clean

# Live Google Drive via Service Account:
GOOGLE_SERVICE_ACCOUNT_JSON=/path/to/key.json \
GOOGLE_DRIVE_ROOT_FOLDER_ID=1guk5alG2cakZMabGf7g_d-eowaV8cq3g \
  .venv/bin/python -m scripts.sync_drive --mode service-account --clean

# 4. Run dev server or production build + audit
npm run dev
npm run build && .venv/bin/pytest tests/verify_dist.py -v
```

---

## Customizing Colors & Typography

All visual tokens live in a single place at the top of `src/styles/global.css` (`--color-bg`, `--color-surface`, `--color-ink`, `--color-muted`, `--color-border`, `--color-accent`, `--font-serif`, `--font-sans`).

---

## Technical Documentation & ADRs

- **Documentation Index:** [docs/README.md](./docs/README.md)
- **Module Docs:** [docs/modules/](./docs/modules/) (ETL pipeline, Astro frontend, CI/CD, testing, Antigravity context)
- **Architecture Decision Records:** [docs/adr/README.md](./docs/adr/README.md)
