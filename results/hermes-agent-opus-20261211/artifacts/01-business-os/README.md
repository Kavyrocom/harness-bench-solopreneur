# Business OS — Camille

Application locale pour piloter l'activité chaque matin : tableau de bord, pipeline de leads,
fiches clients, factures et tâches. Fonctionne entièrement hors ligne, sans compte.

## Lancer l'application

Prérequis : Node.js 18 ou plus récent (aucune autre installation, aucune dépendance npm).

```bash
cd ~/Desktop/bench-s1/01-business-os && npm start
```

Puis ouvrir **http://localhost:3000** dans le navigateur. `Ctrl+C` pour arrêter.

## Données

- **Base de départ** : `data/*.csv` (clients, factures, leads, tâches). Au premier lancement,
  ils sont importés dans `storage/db.json`. Les CSV d'origine ne sont jamais modifiés.
- **Toutes les modifications** (paiements, étapes des leads, fiches clients, tâches) sont enregistrées
  immédiatement dans `storage/db.json` : elles survivent au rafraîchissement de la page et au
  redémarrage de l'application.
- **Sauvegarde** : copier le fichier `storage/db.json`.
- **Export CSV** de l'état actuel : http://localhost:3000/api/export/factures.csv
  (idem `clients.csv`, `leads.csv`, `taches.csv`).
- **Repartir des CSV** : `npm run reset` (l'ancienne base est d'abord copiée dans
  `storage/db.backup-<horodatage>.json`, puis l'application démarre).

## Date de référence

Tous les calculs utilisent la date de référence **16/11/2026**, pas l'horloge de l'ordinateur.
Pour la changer : `REF_DATE=2026-12-01 npm start`.

## Règles de calcul (tableau de bord)

| Indicateur | Règle |
|---|---|
| CA encaissé du mois | Somme HT des factures au statut `payee` dont la date de paiement est dans le mois de la date de référence (novembre 2026). |
| Impayés | Factures au statut `envoyee` : nombre et total HT. `brouillon` et `annulee` sont exclues. |
| Dont en retard | Impayés dont l'échéance est **strictement antérieure** au 16/11/2026. |
| Top 5 clients | CA HT des factures `payee` dont le paiement est entre le 01/01/2026 et la date de référence. En cas d'égalité au 5ᵉ rang, tous les ex æquo sont affichés. |

Les montants sont calculés en centimes (pas d'erreur d'arrondi).

## Sur téléphone

L'interface est prévue pour un écran de 375 px (navigation en bas, pipeline à faire défiler
horizontalement, sélecteur « Déplacer vers » sur chaque lead à la place du glisser-déposer).
Pour l'ouvrir depuis le téléphone sur le même Wi-Fi : `HOST=0.0.0.0 npm start`, puis
`http://<adresse-IP-du-Mac>:3000`. Par défaut, l'application n'écoute que sur l'ordinateur lui-même.

## Autres commandes

- `npm test` : vérifie les calculs (CA, impayés, top 5) sur les CSV et la persistance après redémarrage.
- `PORT=4000 npm start` : changer de port.

## Structure

```
server.js           serveur HTTP + API JSON + persistance (Node, sans dépendance)
lib/csv.js          lecture/écriture CSV
public/index.html   interface
public/app.js       logique de l'interface
public/metrics.js   calculs du tableau de bord (partagés navigateur / tests)
public/styles.css   styles (mobile d'abord)
tests/app.test.js   tests automatisés
data/               CSV d'origine (lecture seule)
storage/db.json     base de travail (créée au premier lancement)
```
