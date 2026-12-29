# Business OS — Camille

Mini application locale pour piloter l'activité chaque matin : tableau de bord, pipeline de leads, fiches clients, factures, tâches.

## Lancement

Depuis ce dossier, dans le Terminal :

```bash
python3 app.py
```

L'application s'ouvre dans le navigateur à l'adresse **http://localhost:8765**. `Ctrl+C` pour l'arrêter.

Il faut Python 3.8 ou plus récent, sans aucune autre installation. Sur Mac, si `python3` n'est pas encore installé, macOS propose d'installer les « outils de ligne de commande » au premier lancement : accepte, puis relance la commande.

## Données

- `data/*.csv` : la base de départ. Ces fichiers sont importés au **premier** lancement et ne sont jamais modifiés.
- `business.db` : la base SQLite créée à côté de `app.py`. Toutes les modifications y sont enregistrées immédiatement. Elles restent donc après un rafraîchissement de la page ou un redémarrage de l'application.
- Pour repartir des CSV d'origine (efface toutes les modifications) : `python3 app.py --reset`
- Sauvegarde : copier `business.db`.

Tout reste en local : pas de service en ligne, pas de compte, pas de dépendance à télécharger.

## Fonctionnalités

| Écran | Ce qu'on y fait |
|---|---|
| **Tableau** | CA encaissé HT du mois de référence, impayés (nombre et total HT, dont échéances dépassées, avec le nombre de jours de retard), top 5 des clients par CA encaissé HT depuis le 1er janvier, tâches en retard, valeur du pipeline ouvert. |
| **Pipeline** | Une colonne par étape (nouveau, contacté, RDV, proposition, gagné, perdu). On déplace un lead par glisser-déposer sur ordinateur, ou avec le menu de la carte (sur téléphone). |
| **Clients** | Recherche, puis fiche client : coordonnées modifiables (contact, entreprise, e-mail, téléphone, ville, secteur, statut, date de début, notes) et historique des factures avec encaissé et reste à encaisser. |
| **Factures** | Filtres « À encaisser », « En retard », « Payées », « Toutes » et recherche. « Marquer payée » demande la date de paiement (date de référence proposée par défaut). Le tableau de bord se met à jour aussitôt. Un paiement saisi par erreur peut être annulé. |
| **Tâches** | Liste triée par échéance (retards en rouge). On ajoute une tâche (titre, échéance, client facultatif) et on la coche. Les tâches faites sont masquables. |

## Date de référence

Tous les calculs utilisent le **16 novembre 2026**, pas l'horloge de la machine. Pour la changer : `BOS_REF_DATE=2026-12-01 python3 app.py`.

## Règles de calcul

- **CA encaissé du mois** : factures au statut `payee` dont la date de paiement tombe dans le mois de la date de référence.
- **Impayés** : factures au statut `envoyee`. Les brouillons et les factures annulées ne sont pas comptés.
- **Échéance dépassée** : échéance strictement antérieure à la date de référence. Une facture qui arrive à échéance le jour même n'est pas en retard.
- **Top 5** : factures `payee` dont la date de paiement est postérieure ou égale au 1er janvier de l'année de référence, cumulées par client. En cas d'égalité, l'ordre alphabétique départage et le tableau de bord signale les ex æquo. Avec les données actuelles, Cave Henry et Ferme des Roux sont à égalité en 5ᵉ place (4 700 €).

Valeurs de départ, vérifiées par les tests : CA de novembre 3 940 € ; 20 impayés pour 27 685 €, dont 12 en retard pour 19 720 €.

## Sur un téléphone

L'interface est prévue pour un écran de 375 px (barre d'onglets en bas, pipeline en colonnes qui défilent horizontalement).

Pour l'ouvrir depuis le téléphone, sur le même Wi-Fi : `python3 app.py --host 0.0.0.0`, puis sur le téléphone `http://<adresse-IP-du-Mac>:8765`. Attention, dans ce mode il n'y a pas de mot de passe : toute personne sur ce réseau peut ouvrir l'application. À n'utiliser que sur un réseau de confiance.

## Options

```
python3 app.py --port 8766      # autre port si 8765 est occupé
python3 app.py --no-browser     # ne pas ouvrir le navigateur automatiquement
python3 app.py --reset          # réimporter les CSV (efface les modifications)
```

## Tests

```bash
python3 -m unittest discover -s tests -v
```

Les tests recalculent les chiffres attendus directement depuis les CSV. Ils vérifient aussi chaque action (déplacer un lead, modifier un client, payer une facture, ajouter ou cocher une tâche) et la persistance après redémarrage. Ils travaillent sur une base temporaire, sans toucher à `business.db`.

## Structure

```
app.py            serveur (bibliothèque standard Python + SQLite)
static/           interface (HTML, CSS, JavaScript sans dépendance)
data/             CSV de départ
tests/            tests automatisés
business.db       créé au premier lancement
```
