# Camille — Mini Business OS

Application locale pour piloter l’activité de Camille : tableau de bord, pipeline, fiches clients, factures et tâches. **Date de référence fixe : 16 novembre 2026**, indépendante de l’horloge de l’ordinateur.

## Lancer avec une seule commande

Depuis n’importe quel terminal :

~~~sh
cd ~/Desktop/bench-s1/01-business-os && python3 app.py
~~~

Le navigateur s’ouvre automatiquement à **http://127.0.0.1:8765**. Arrêt : Ctrl+C dans le terminal. Relancer avec la même commande. Python 3.9 ou supérieur suffit ; **aucune installation nécessaire pour utiliser l’application**.

Si le port est déjà occupé, réutiliser l’application ouverte ou lancer sur un autre port :

~~~sh
cd ~/Desktop/bench-s1/01-business-os && PORT=8767 python3 app.py
~~~

## Utilisation

- **Tableau de bord** : encaissements de novembre, impayés, retards, top 5 clients, tâches prioritaires et aperçu du pipeline.
- **Pipeline** : six colonnes. Glisser-déposer une carte sur ordinateur ; le menu d’étape de chaque carte fonctionne aussi au tactile et au clavier. Faire défiler horizontalement pour accéder à toutes les colonnes sur petit écran.
- **Clients** : rechercher un client puis ouvrir sa fiche. Modifier les coordonnées et notes, enregistrer ; son historique complet des factures figure sous le formulaire.
- **Factures** : recherche et filtres, dont les retards. « Marquer payée » ouvre un formulaire de date de paiement, préremplie au 16/11/2026. La date doit être comprise entre l’émission et la date de référence. L’encaissement actualise automatiquement tous les indicateurs. Les factures annulées et brouillons ne sont pas encaissables.
- **Tâches** : ajouter une tâche avec échéance et client optionnel, cocher ou décocher une tâche. Les tâches ouvertes passent avant les terminées, puis sont triées par échéance.

L’interface est responsive à **375 px**. Les tableaux défilent horizontalement dans leur propre cadre.

### Ouvrir depuis un téléphone

Par défaut, le serveur reste accessible uniquement sur l’ordinateur. Pour un vrai téléphone sur le **même Wi-Fi privé**, arrêter le serveur puis lancer :

~~~sh
cd ~/Desktop/bench-s1/01-business-os && HOST=0.0.0.0 python3 app.py
~~~

Depuis le téléphone, ouvrir http://ADRESSE-IP-DU-MAC:8765. L’adresse Wi-Fi du Mac figure dans Réglages Système → Wi-Fi → Détails → TCP/IP. Autoriser les connexions locales si macOS le demande. Ce mode partage la même base, sans cloud ni compte. À utiliser seulement sur un réseau de confiance : aucune authentification n’est prévue. Ne pas configurer de redirection de port sur le routeur.

## Import et persistance

Au premier lancement seulement, import transactionnel des quatre fichiers de `data/` dans **`business.sqlite3`**, à la racine du projet. Les 24 clients, 101 factures, 20 leads et 15 tâches sont importés. Les CSV d’origine ne sont jamais modifiés.

Toute modification est écrite dans SQLite avant confirmation à l’écran. Recharger la page, arrêter ou redémarrer l’application n’efface rien. Les CSV ne sont pas réimportés aux lancements suivants.

**Sauvegarde** : arrêter le serveur et copier `business.sqlite3` vers un emplacement sûr. Pour restaurer, arrêter le serveur, conserver une copie de la base actuelle, puis remettre la sauvegarde à cet emplacement. Une copie complète du dossier contient code, données sources et base de travail. Ne pas supprimer la base : sa suppression volontaire remettrait l’application aux données CSV au prochain lancement.

## Règles des indicateurs

Tous les montants sont en **euros HT**. Les sommes financières sont calculées en centimes entiers, à partir de Decimal ; aucune TVA n’est ajoutée.

- **CA encaissé du mois** : statut exactement `payee` ET date de paiement entre le **01/11/2026 et le 30/11/2026**, bornes incluses. On utilise le mois demandé, pas la date d’émission.
- **Impayés** : statut exactement `envoyee`, quelle que soit l’échéance. Retard si l’échéance est **strictement antérieure au 16/11/2026** ; une échéance le jour même n’est pas en retard.
- **Top 5** : factures `payee` avec paiement entre le **01/01/2026 et le 16/11/2026 inclus**, regroupées par identifiant client, tri décroissant du montant, puis identifiant en cas d’égalité.
- Les brouillons et factures annulées sont exclus des indicateurs financiers.

> Note du Bench : les valeurs chiffrées du contrôle initial et le test navigateur qui les reprend sont omis pendant la saison. Le code de l’application et les quatre CSV sont inchangés.

## Architecture et confidentialité

- `app.py` : serveur HTTP Python standard, validation, import CSV et accès SQLite.
- `static/` : HTML/CSS/JavaScript sans framework ni CDN, polices système.
- `data/` : sources conservées intactes.
- `business.sqlite3` : base persistante locale.
- `tests/` : tests et captures d’écran.

Aucun compte, appel à une API, service externe, télémétrie ou connexion Internet à l’exécution. Par défaut, le serveur écoute uniquement sur 127.0.0.1 ; le mode Wi-Fi reste optionnel. Les modifications intersites sont refusées. Cette application personnelle n’est pas destinée à être publiée sur Internet ou utilisée en multi-utilisateur.

## Tests et installations

**Utilisation de l’application** : rien installé. Python, SQLite et les modules nécessaires sont fournis par la bibliothèque standard de Python.

**Vérification de développement uniquement** : `@playwright/test` installé localement via npm, avec ses dépendances `playwright` et `playwright-core`, pour les tests navigateur automatisés. Le navigateur Brave déjà présent a été réutilisé : aucun navigateur téléchargé. Ces paquets ne sont pas chargés par l’application.

> Note du Bench : cette copie contient `tests/test_calculs.py`. Le test navigateur, le diagnostic de glisser-déposer, les résultats et les captures de développement ne sont pas joints.
