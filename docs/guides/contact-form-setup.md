# Guide d'activation du formulaire de contact privé (3 minutes)

> **Statut sur ce dépôt :** les 3 étapes ci-dessous sont déjà en place en production (`ContactForm.gs` déployé, variable GitHub `CONTACT_FORM_URL` configurée et texte `Infos_Site` harmonisé). Ce guide reste conservé comme référence en cas de réinstallation ou de migration de compte Google.

Le formulaire de contact envoie les messages directement vers votre boîte Gmail **sans jamais exposer votre adresse e-mail, téléphone, WhatsApp ou Instagram** dans le code du site, et **sans passer par aucun service tiers**.

Il utilise un petit Google Apps Script indépendant (`scripts/google-apps-script/ContactForm.gs`), complètement séparé du pont Google Drive (`Code.gs`) et sans aucun accès à votre Drive.

---

## Étape 1 — Créer et déployer le script dans Google Apps Script

1. Ouvrez [https://script.google.com/](https://script.google.com/) avec le compte Google sur lequel vous souhaitez recevoir les messages.
2. Cliquez sur **Nouveau projet** (*New project*) et renommez-le par exemple `Yoga Site Contact Form`.
3. Remplacez tout le contenu de `Code.gs` par celui du fichier `scripts/google-apps-script/ContactForm.gs` de ce dépôt.
4. *(Optionnel)* Par défaut, les messages arrivent sur l'adresse Gmail du compte qui déploie le script (`RECIPIENT_EMAIL = ""`). Si vous préférez les recevoir sur une autre adresse, renseignez-la dans `const RECIPIENT_EMAIL = "votre-adresse@exemple.fr";`.
5. Cliquez sur **Enregistrer** (icône disquette), puis sur **Déployer → Nouveau déploiement** (*Deploy → New deployment*) :
   - Type : **Application Web** (*Web app*)
   - Exécuter en tant que (*Execute as*) : **Moi** (*Me*)
   - Qui a accès (*Who has access*) : **Tout le monde** (*Anyone*)
6. Cliquez sur **Déployer** (*Deploy*) et acceptez les autorisations demandées (`MailApp` pour l'envoi d'e-mails, ainsi que l'accès de base à votre adresse de compte si `RECIPIENT_EMAIL` est laissé vide — aucun accès à Google Drive n'est demandé).
7. Copiez l'**URL de l'application Web** (*Web app URL*, se terminant par `/exec`).

> **Important :** si vous modifiez le script ultérieurement, cliquez sur **Déployer → Gérer les déploiements → Modifier → Nouvelle version** pour que le changement prenne effet sur la même URL.

---

## Étape 2 — Activer le formulaire sur GitHub Pages

Cette URL est publique par nature (le navigateur du visiteur y envoie le formulaire) et ne donne accès à aucune donnée privée. Elle se range donc dans les **Variables** du dépôt GitHub (et non dans Secrets) :

1. Sur GitHub, ouvrez votre dépôt → **Settings → Secrets and variables → Actions**.
2. Cliquez sur l'onglet **Variables**, puis sur **New repository variable** :
   - **Name :** `CONTACT_FORM_URL`
   - **Value :** collez l'URL `/exec` copiée à l'étape 1.
3. Lancez un déploiement dans l'onglet **Actions → Build and Deploy to GitHub Pages → Run workflow**.

Dès la fin du déploiement (~1 min), testez un envoi réel sur `/fr/contact/` : l'e-mail arrive dans votre boîte de réception avec le bouton **Répondre** pré-rempli sur l'adresse du visiteur.

---

## Étape 3 *(optionnelle)* — Petite mise à jour recommandée dans `Infos_Site` (Google Drive)

Le site continue de fonctionner tel quel sans modifier `Infos_Site` (les lignes `Email:`, `WhatsApp:`, `Phone:`, `Instagram:` existantes sont simplement ignorées à l'affichage). Quand vous en aurez l'occasion, vous pouvez toutefois harmoniser deux phrases dans `Infos_Site` :

- **`[MENTIONS_LEGALES]` / `[LEGAL]` :** remplacez la phrase *« ne collecte aucune donnée personnelle »* par :
  - **FR :** *« Données personnelles : ce site statique ne dépose aucun cookie publicitaire ni traceur. Les informations saisies dans le formulaire de contact sont transmises directement à la messagerie de l'éditrice uniquement afin de répondre à votre demande et ne sont ni partagées ni revendues. »*
  - **EN :** *“Privacy: this static website uses no advertising or tracking cookies. Information submitted via the contact form is sent directly to the publisher's inbox solely to reply to your inquiry and is never shared or sold.”*
- **`[COURS_ZOOM]` / `[ZOOM_CLASSES]` :** si le texte mentionne encore *« Écrivez-moi par e-mail ou WhatsApp »*, vous pouvez le remplacer par *« Écrivez-moi via le formulaire de contact »* (*“Send a message via the contact form”*).
