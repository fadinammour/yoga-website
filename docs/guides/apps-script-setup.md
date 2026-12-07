# Guide de mise en place — Connexion Google Drive sans Google Cloud (2 minutes)

Ce guide explique pas à pas comment relier votre dossier privé **`Yoga_Site_CMS/`** (Google Drive) à **GitHub Actions** et **GitHub Pages**, **sans jamais ouvrir Google Cloud Console, sans créer de projet GCP et sans carte bancaire**.

---

## Comment ça fonctionne ?

Un minuscule script Google Apps Script (`scripts/google-apps-script/Code.gs`), déployé une seule fois sur votre compte Google normal, sert de pont **en lecture seule** entre GitHub Actions et votre dossier `Yoga_Site_CMS/`.

```mermaid
flowchart LR
    Owner["Professeure (Smartphone)"] -->|"Édite Docs & Photos"| Drive["Google Drive privé (Yoga_Site_CMS)"]
    Drive <-->|"Lecture seule + prison ROOT_FOLDER_ID"| GAS["Google Apps Script Web App (Code.gs)"]
    GHA["GitHub Actions (Nuit 03h UTC / Push / Manuel)"] -->|"POST JSON + API_TOKEN secret"| GAS
    GHA -->|"Pillow WebP + Astro SSG"| Pages["GitHub Pages (Site statique public)"]
    Visitor["Visiteurs FR / EN"] --> Pages
```

### Garanties de sécurité
- **Dossier Drive 100 % privé :** vous n'avez pas besoin de partager `Yoga_Site_CMS/` en lien public.
- **Lecture seule stricte :** le script ne contient aucune fonction de modification, suppression ou partage.
- **Double verrou :**
  1. Un jeton secret (`API_TOKEN`) envoyé uniquement dans le corps JSON d'une requête `POST` (jamais dans l'URL) et vérifié en temps constant (`tokensEqual_`).
  2. Une vérification d'appartenance (`isInsideRoot_`) qui refuse tout fichier ou dossier situé en dehors de `ROOT_FOLDER_ID` (impossible de lire un autre fichier de votre Drive, même si le jeton fuitait).

---

## Étape 1 — Récupérer l'identifiant du dossier `Yoga_Site_CMS`

1. Ouvrez votre dossier **`Yoga_Site_CMS`** dans Google Drive (sur navigateur).
2. Regardez l'URL dans la barre d'adresse :
   ```text
   https://drive.google.com/drive/folders/1guk5alG2cakZMabGf7g_d-eowaV8cq3g
                                          ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
                                          Voici votre GOOGLE_DRIVE_ROOT_FOLDER_ID
   ```
3. Gardez cet identifiant de côté.

---

## Étape 2 — Créer et déployer le pont Google Apps Script (~90 secondes)

1. Rendez-vous sur **[script.google.com](https://script.google.com/)** en étant connecté avec le compte Google qui possède (ou accède à) `Yoga_Site_CMS`.
2. Cliquez sur **Nouveau projet** (*New project*).
3. Cliquez sur le titre *Projet sans titre* en haut à gauche et renommez-le par exemple : `Yoga Site CMS Bridge`.
4. Dans l'éditeur central (`Code.gs`), **effacez tout** le contenu par défaut (`function myFunction() {}`) et collez l'intégralité du fichier [`scripts/google-apps-script/Code.gs`](../../scripts/google-apps-script/Code.gs).
5. En haut du fichier, vérifiez et modifiez les **deux constantes** :
   ```javascript
   const ROOT_FOLDER_ID = "COLLER_ICI_ID_DOSSIER_YOGA_SITE_CMS";
   const API_TOKEN = "COLLER_ICI_UN_MOT_DE_PASSE_LONG_ET_ALEATOIRE";
   ```
   > **Astuce pour générer un `API_TOKEN` solide (32+ caractères) :** utilisez un gestionnaire de mots de passe ou lancez dans un terminal `python3 -c "import secrets; print(secrets.token_urlsafe(32))"`. Notez-le dans un endroit sûr — vous le collerez à l'étape 3.
6. Enregistrez avec **`Ctrl+S`** (ou **`Cmd+S`**).
7. Cliquez sur le bouton bleu **Déployer** (*Deploy*) en haut à droite → **Nouveau déploiement** (*New deployment*).
8. Cliquez sur l'icône d'engrenage ⚙ à côté de *Sélectionner le type* → choisissez **Application Web** (*Web app*).
9. Remplissez exactement ces deux réglages :
   - **Exécuter en tant que (*Execute as*) :** `Moi` (*Me*)
   - **Qui a accès (*Who has access*) :** `Tout le monde` (*Anyone*) *(nécessaire pour que le serveur GitHub Actions puisse appeler l'URL ; l'accès reste bloqué sans votre `API_TOKEN`)*
10. Cliquez sur **Déployer** (*Deploy*).
11. **Écran d'autorisation Google (normal la première fois) :**
    - Cliquez sur **Autoriser l'accès** (*Authorize access*) → sélectionnez votre compte Google.
    - Google affiche un avertissement *« Google n'a pas validé cette application »* (car c'est votre propre script privé) : cliquez sur **Paramètres avancés** (*Advanced*) → **Accéder à Yoga Site CMS Bridge (non sécurisé)** → **Autoriser** (*Allow*).
12. Copiez l'**URL de l'application Web** affichée (`https://script.google.com/macros/s/.../exec`).

> **Important :** Si vous modifiez `Code.gs` plus tard (par exemple pour changer `API_TOKEN`), cliquez sur **Déployer → Gérer les déploiements → icône crayon ✎ → Version : Nouvelle version → Déployer** afin que les changements prennent effet.

---

## Étape 3 — Ajouter les 3 secrets dans GitHub (~30 secondes)

1. Ouvrez votre dépôt GitHub → onglet **Settings** → menu gauche **Secrets and variables → Actions**.
2. Vérifiez que vous êtes bien dans l'onglet **Secrets** et dans la section **Repository secrets** *(et non Environment secrets, car le job `build` lit ces secrets avant le job `deploy`)*.
3. Cliquez sur **New repository secret** trois fois pour ajouter :

| Nom du secret | Valeur à coller |
|---|---|
| `GOOGLE_DRIVE_ROOT_FOLDER_ID` | L'ID du dossier `Yoga_Site_CMS` récupéré à l'étape 1 |
| `GOOGLE_APPS_SCRIPT_URL` | L'URL `https://script.google.com/macros/s/.../exec` copiée à l'étape 2 |
| `GOOGLE_APPS_SCRIPT_TOKEN` | Exactement la même chaîne secrète que `API_TOKEN` dans `Code.gs` |

---

## Étape 4 — Activer GitHub Pages et lancer le premier déploiement

1. Dans votre dépôt GitHub → **Settings → Pages**.
2. Sous **Build and deployment → Source**, choisissez **GitHub Actions**.
3. Allez dans l'onglet **Actions** → sélectionnez **Build and Deploy to GitHub Pages** → cliquez sur **Run workflow** → **Run workflow**.

### Ce qui se passe à chaque exécution

```mermaid
sequenceDiagram
    participant GH as GitHub Actions
    participant GAS as Apps Script (Code.gs)
    participant GD as Google Drive (Yoga_Site_CMS)
    participant Pages as GitHub Pages

    GH->>GH: pytest + npm run test:js
    GH->>GAS: POST {token, action: "list", id: ROOT_FOLDER_ID}
    GAS->>GAS: Vérifie API_TOKEN + isInsideRoot_()
    GAS->>GD: Liste Infos_Site, hero/portrait, Albums/*
    GAS-->>GH: JSON items
    GH->>GAS: POST {token, action: "export", id: Infos_Site}
    GAS->>GD: Lit Google Doc (FR + === EN ===)
    GAS-->>GH: Texte brut UTF-8
    loop Chaque image (hero, portrait, albums)
        GH->>GAS: POST {token, action: "download", id: photoId}
        GAS->>GD: Lit binaire image
        GAS-->>GH: Base64 image
        GH->>GH: Pillow EXIF + WebP (480w / 960w / 1600w)
    end
    GH->>GH: astro build + pytest tests/verify_dist.py
    GH->>Pages: Upload & Deploy ./dist
```

Une fois le workflow vert (~1 minute), votre site est en ligne et se mettra à jour automatiquement **chaque nuit à 03h00 UTC** (ou immédiatement via **Actions → Run workflow** après une édition sur smartphone).

---

## Dépannage rapide

| Symptôme dans GitHub Actions | Cause probable | Solution |
|---|---|---|
| `Missing Google Drive secrets` | Secrets placés dans *Environment secrets* ou faute de frappe dans un nom | Déplacer les 3 secrets dans **Repository secrets** avec les noms exacts ci-dessus |
| `Apps Script error (list): Unauthorized` | `GOOGLE_APPS_SCRIPT_TOKEN` différent de `API_TOKEN` (ou `API_TOKEN` non remplacé) | Vérifier qu'il n'y a pas d'espace en trop, puis redéployer en **Nouvelle version** |
| `Apps Script returned non-JSON response` | Déploiement configuré sur *Moi uniquement* au lieu de *Tout le monde* | Dans **Gérer les déploiements**, passer *Qui a accès* sur **Tout le monde (*Anyone*)** |
| `Folder is outside ROOT_FOLDER_ID or trashed` | `ROOT_FOLDER_ID` dans `Code.gs` ne correspond pas à `GOOGLE_DRIVE_ROOT_FOLDER_ID` | Aligner les deux identifiants et redéployer une **Nouvelle version** |
