# Landing page « Diagnostic Automatisation » – Atelier Lumen

Site de démonstration, entreprise fictive.

## Lancer la page (une seule commande)

Prérequis : [Node.js](https://nodejs.org) 18 ou plus récent. Aucune dépendance à installer, aucun `npm install`.

```bash
npm start
```

Puis ouvre **http://localhost:3000**.

(Équivalent sans npm : `node server.js`. Autre port : `PORT=3001 npm start`.)

Sur Mac, tu peux aussi **double-cliquer sur `lancer.command`** : il se place dans le bon dossier, vérifie que Node.js est installé et ouvre la page dans le navigateur.

### Si `npm start` ne marche pas

- `command not found: npm` → Node.js n'est pas installé : télécharge la version LTS sur https://nodejs.org (fichier .pkg), puis ouvre un nouveau Terminal.
- `Could not read package.json` / `ENOENT` → tu n'es pas dans le bon dossier : `cd ~/Desktop/bench-s1/02-landing-page` puis `npm start`.
- `Le port 3000 est déjà utilisé` → `PORT=3001 npm start`.

## Lire les demandes reçues

Chaque envoi du formulaire est enregistré sur la machine, dans `data/demandes.jsonl` (une demande par ligne, format JSON).

- En ligne de commande : `npm run demandes`
- Dans le navigateur : **http://localhost:3000/demandes** (export brut : `/demandes.json`)

Ces deux pages ne répondent qu'aux requêtes venant de la machine elle-même.

## Ce que fait le formulaire

- Champs : nom, email, entreprise, message, case de consentement (tous obligatoires).
- Validation dans le navigateur (messages d'erreur sous chaque champ, email vérifié, consentement obligatoire) **et** sur le serveur (mêmes règles).
- Message de confirmation affiché après l'envoi.
- Fonctionne aussi sans JavaScript (le serveur renvoie une page de confirmation ou d'erreur).
- Champ piège invisible contre les robots : ces envois sont ignorés.

## Structure

```
server.js            serveur Node sans dépendance (pages, formulaire, lecture des demandes)
package.json         commandes npm start / npm run demandes
public/index.html    la landing page (CSS et JS intégrés)
public/img/          images optimisées (WebP) + image Open Graph 1200×630
public/robots.txt, public/sitemap.xml
data/demandes.jsonl  demandes reçues (créé au premier envoi)
assets/              images d'origine fournies (non modifiées)
brief.md             brief d'origine
```

## Mise en ligne

Sur l'hébergement final, définir l'adresse du site pour que les balises canonical, Open Graph, robots.txt et sitemap pointent au bon endroit :

```bash
SITE_URL=https://ton-domaine.fr HOST=0.0.0.0 PORT=80 NODE_ENV=production node server.js
```

La page `/demandes` reste réservée aux accès locaux (127.0.0.1) : en ligne, lire les demandes avec `npm run demandes` sur le serveur.

## Résultats vérifiés

- Lighthouse 13.9 (mobile) : Performance 100, Accessibilité 100, Bonnes pratiques 100, SEO 100.
- Aucun défilement horizontal à 375 px ni à 1440 px.
- SEO : `title`, `meta description`, un seul `h1`, `alt` sur toutes les images, balises Open Graph, canonical, robots.txt, sitemap.
