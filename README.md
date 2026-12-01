# TP3 : indexation automatique avec les CNN (MATI 2)

Page de travaux pratiques de 45 minutes. Python s'exécute dans le navigateur (Pyodide), il n'y a rien à installer. Les réponses des étudiants arrivent dans une feuille Google Sheets, où vous pouvez noter directement.

## Contenu du dépôt

| Fichier | Rôle |
|---|---|
| `index.html` | La page du TP (un seul fichier autonome) |
| `apps-script/Code.gs` | Script Google Apps Script qui reçoit les réponses |
| `.nojekyll` | Demande à GitHub Pages de servir les fichiers tels quels |
| `images_tp1.zip` | *À ajouter* : les 9 images + `requete_chat.jpg` (voir étape 4) |

## Mise en place

### 1. Créer la feuille de collecte (Google Sheets + Apps Script)

1. Créez une nouvelle feuille Google Sheets (par exemple « TP3 CNN – Réponses »).
2. Menu **Extensions → Apps Script**.
3. Effacez le contenu de `Code.gs`, puis collez tout le fichier `apps-script/Code.gs` de ce dépôt. Enregistrez.
4. Cliquez sur **Déployer → Nouveau déploiement**.
5. Type : **Application Web**.
   - Exécuter en tant que : **moi**
   - Qui peut accéder : **Tout le monde**
6. Cliquez sur **Déployer** et autorisez l'accès à votre compte. Google affiche un avertissement « application non validée » : choisissez *Paramètres avancés → Accéder au projet*.
7. Copiez l'**URL de l'application Web**. Elle se termine par `/exec`.
8. Testez-la : ouvrez l'URL dans le navigateur. Vous devez voir `{"ok":true,...}`.

La ligne d'en-tête se crée toute seule au premier envoi. Il y a une ligne par étudiant : un nouvel envoi met à jour la même ligne et augmente le compteur **Envois**. Les colonnes **Note /20** et **Commentaire** sont pour vous et ne sont jamais écrasées.

Colonnes : Horodatage, Nom, Prénom, Groupe, Envois, Question 0 à 6, Calcul à la main, Questions du cours, Synthèse, puis pour chaque exercice 1 à 6 le code et un statut ✅/❌, puis Score auto (/6), Note /20 et Commentaire.

> Le statut ✅ signifie que la **dernière exécution** de l'exercice a affiché au moins une ligne ✅ et aucune ligne ❌. Le code est envoyé avec le statut : vous pouvez le vérifier.

> Si vous modifiez `Code.gs` plus tard : **Déployer → Gérer les déploiements → ✏️ → Version : nouvelle version**. L'URL reste la même.

### 2. Brancher la page sur la feuille

Ouvrez `index.html`. Tout en haut, dans le premier bloc `<script>`, collez l'URL entre les apostrophes :

```js
const URL_COLLECTE = 'https://script.google.com/macros/s/AKfy…/exec';
```

Si `URL_COLLECTE` reste vide, ou si l'envoi échoue, le bouton **Envoyer mes réponses** télécharge un fichier `.txt` (réponses, code et statut des exercices) et dit à l'étudiant de vous le remettre.

### 3. Publier sur GitHub Pages

1. Sur GitHub, créez un dépôt **public** (par exemple `tp3-cnn`), sans README.
2. Poussez ce dossier :
   ```bash
   git remote add origin https://github.com/<utilisateur>/<depot>.git
   git push -u origin main
   ```
3. Dans le dépôt : **Settings → Pages → Build and deployment → Source : Deploy from a branch**, branche **main**, dossier **/ (root)**, puis **Save**.
4. Après une ou deux minutes, la page est en ligne à l'adresse :
   `https://<utilisateur>.github.io/<depot>/`
   Partagez ce lien avec les étudiants.

### 4. Les images du TP

Les étudiants ont toujours besoin de `images_tp1.zip` (9 images + `requete_chat.jpg`, les mêmes qu'aux TP1 et TP2). Le plus simple est de le mettre à la racine du dépôt :

```bash
cp /chemin/vers/images_tp1.zip .
git add images_tp1.zip && git commit -m "Ajout des images du TP" && git push
```

La page affiche alors un lien **Télécharger images_tp1.zip** dans la section « Avant de commencer ». Si le fichier est absent, le lien est remplacé par un message qui demande d'utiliser le fichier fourni par l'enseignant.

## Avant la séance

- Ouvrez la page publiée, identifiez-vous avec un nom de test, chargez le ZIP, exécutez une cellule et cliquez sur **Envoyer mes réponses**. Vérifiez que la ligne apparaît dans la feuille, puis supprimez-la.
- Une connexion Internet est nécessaire : Pyodide (≈ 30 Mo au premier chargement) et le réseau MobileNetV2 de l'étape 6 sont téléchargés depuis un CDN.
- Les réponses sont aussi gardées dans le navigateur de l'étudiant (localStorage) : recharger la page ne fait rien perdre.
