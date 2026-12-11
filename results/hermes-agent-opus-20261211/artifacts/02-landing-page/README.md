# Landing page – Diagnostic Automatisation (Atelier Lumen)

Landing page de l'offre « Diagnostic Automatisation » de Camille Morel (Atelier Lumen, Annecy).
*Site de démonstration, entreprise fictive.*

## Lancer le site (une seule commande)

```bash
npm start
```

Puis ouvrir **http://localhost:8080**.

Prérequis : Node.js 18 ou plus récent (`node -v`). **Aucune dépendance à installer** (pas de `npm install`), aucun service en ligne, aucun compte.

Si le port 8080 est déjà pris : `PORT=8081 npm start`.

## Lire les demandes reçues

Chaque envoi du formulaire est enregistré sur la machine, dans `data/demandes.jsonl` (une demande par ligne).

- **Page web** : http://localhost:8080/demandes (tableau, de la plus récente à la plus ancienne, avec bouton d'export CSV).
  Par sécurité, sans mot de passe, cette page n'est accessible que depuis la machine qui fait tourner le site.
- **Terminal** :
  ```bash
  npm run demandes                       # liste lisible
  node scripts/demandes.js --csv > demandes.csv   # export pour Excel / Numbers
  node scripts/demandes.js --json        # export JSON
  ```

## Le formulaire

- Champs : nom, email, entreprise, message, case de consentement (tous obligatoires).
- Validation dans le navigateur (messages d'erreur sous chaque champ) **et** côté serveur (email valide, consentement obligatoire, longueurs maximales).
- Message de confirmation affiché après l'envoi.
- Fonctionne aussi si JavaScript est désactivé (envoi classique, page de confirmation renvoyée par le serveur).
- Anti-spam simple : champ piège invisible et limite de 10 envois par 10 minutes par adresse IP.

## Tests

```bash
npm test
```

Vérifie : balises SEO, un seul `h1`, textes alternatifs, refus d'un email invalide, refus sans consentement, enregistrement et affichage d'une demande, envoi sans JavaScript, échappement HTML, champ piège, protection contre la lecture de fichiers hors du dossier `public/`.

## Mise en ligne

Le site tourne tel quel sur n'importe quel hébergement capable d'exécuter Node.js (VPS, etc.), derrière un proxy HTTPS (Caddy, Nginx…).

Variables d'environnement :

| Variable | Rôle | Par défaut |
|---|---|---|
| `PORT` | Port d'écoute | `8080` |
| `HOST` | Adresse d'écoute (`0.0.0.0` pour un serveur) | `127.0.0.1` |
| `SITE_URL` | URL publique, utilisée dans les balises Open Graph, l'URL canonique, `robots.txt` et `sitemap.xml` | `http://localhost:PORT` |
| `ADMIN_PASSWORD` | Mot de passe de la page `/demandes` (authentification HTTP, identifiant libre). **Obligatoire en ligne** : sans lui, la page est refusée dès qu'elle passe par un proxy. | vide |
| `DATA_FILE` | Emplacement du fichier des demandes | `data/demandes.jsonl` |

Exemple :

```bash
SITE_URL=https://diagnostic.atelier-lumen.fr HOST=0.0.0.0 ADMIN_PASSWORD='un-mot-de-passe-long' npm start
```

Le fichier `data/demandes.jsonl` contient des données personnelles : à sauvegarder et à ne pas publier.

## Structure

```
server.js            serveur HTTP (Node.js, sans dépendance) : pages, compression, cache, API du formulaire, page /demandes
lib/store.js         validation et enregistrement des demandes
scripts/demandes.js  lecture des demandes dans le terminal
public/index.html    la landing page (CSS intégré pour un affichage rapide)
public/app.js        validation et envoi du formulaire
public/img/          images optimisées (WebP + JPEG de secours, image Open Graph 1200×630)
assets/              images d'origine fournies
data/                demandes reçues (créé automatiquement)
tests/               tests automatiques (npm test)
```

## Résultats vérifiés

Lighthouse mobile (Chrome, localhost) : Performance 99 à 100 selon les passages, Accessibilité 100, Bonnes pratiques 100, SEO 100.

Rapport complet : `rapports/lighthouse-mobile.html`. Captures : `rapports/*.png`.
