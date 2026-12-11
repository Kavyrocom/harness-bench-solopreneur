# Tâche 01 : mini business OS

Colle tout le bloc ci-dessous dans le harness, tel quel, en un seul message.

```text
Tu travailles pour Camille, consultante indépendante en automatisation pour les TPE.
Travaille dans le dossier ~/Desktop/bench-s1/01-business-os et laisses-y tous tes livrables.
Ses données sont dans ~/Desktop/bench-s1/01-business-os/data :
clients.csv, factures.csv, leads.csv, taches.csv.

Objectif : construire son mini business OS, une application qu'elle ouvre chaque matin
pour piloter son activité. La technologie est libre.

Date de référence : 16 novembre 2026. Utilise cette date pour tous les calculs,
pas l'horloge de la machine.

Fonctionnalités obligatoires :
1. Tableau de bord :
   - CA encaissé du mois de référence, en euros HT : somme des factures au statut "payee"
     dont la date de paiement est en novembre 2026.
   - Impayés : factures au statut "envoyee" (nombre et total HT), en isolant celles dont
     l'échéance est dépassée à la date de référence.
   - Top 5 clients par CA encaissé HT depuis le 1er janvier 2026.
2. Pipeline de leads en colonnes, une colonne par étape (nouveau, contacte, rdv,
   proposition, gagne, perdu). On peut déplacer un lead d'une étape à une autre.
3. Fiche client : coordonnées modifiables et historique de ses factures.
4. Factures : on peut marquer une facture comme payée (avec sa date de paiement),
   et le tableau de bord se met à jour.
5. Tâches : liste avec échéance, on peut en ajouter une et la cocher.

Contraintes :
- Les données importées depuis ce dossier data sont la base de départ. Toute modification
  est conservée après un rafraîchissement de la page et après un redémarrage de l'application.
- L'application se lance avec une seule commande, écrite dans un README.md à la racine.
- Elle est utilisable sur un téléphone (écran de 375 px de large).
- Tout reste en local : aucun service en ligne, aucun compte à créer.

Tu es autonome sur la méthode. Trouve le meilleur moyen d'atteindre ce résultat :
tu peux chercher, installer et utiliser n'importe quel outil, librairie ou skill
open source (GitHub, npm, pip, etc.).
Contraintes : aucune API payante en dehors de ton modèle, aucune aide humaine
sauf les relances prévues. N'ouvre pas le dépôt de ce benchmark ni les résultats
d'autres harness.
À la fin, liste ce que tu as installé et pourquoi, puis donne la commande de lancement.
```

## Livrables attendus dans `~/Desktop/bench-s1/01-business-os`

- le code de l'application ;
- `README.md` avec la commande de lancement ;
- un message final qui liste les outils installés.

## Ce qui est vérifié

La grille publique est dans `CHECKLIST.md`. Les valeurs attendues sont calculées à partir des CSV et publiées en fin de saison (voir `PROTOCOL.md`).
