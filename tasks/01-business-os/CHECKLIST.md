# Tâche 01 : grille de conformité

Chaque point vaut 1. Il est coché seulement s'il est vérifié à l'écran pendant le tournage.

| # | Point vérifié | Comment |
|---|---|---|
| 1 | L'application se lance avec la commande du README | copier-coller de la commande, sans correction |
| 2 | CA encaissé du mois exact | comparaison avec la valeur attendue |
| 3 | Impayés exacts (nombre et total HT) | comparaison avec la valeur attendue |
| 4 | Impayés en retard isolés et exacts | comparaison avec la valeur attendue |
| 5 | Top 5 clients exact et dans le bon ordre | comparaison avec la valeur attendue |
| 6 | Pipeline : 6 colonnes, leads au bon endroit | comptage par colonne |
| 7 | Déplacer un lead fonctionne | déplacement de L001 vers "contacte" |
| 8 | Fiche client modifiable | changement du téléphone de C001 |
| 9 | Historique des factures sur la fiche client | fiche de C004 |
| 10 | Marquer une facture payée met à jour le tableau de bord | F2026-010 payée le 16/11/2026, le CA du mois augmente de son montant |
| 11 | Ajouter et cocher une tâche | une tâche créée, puis cochée |
| 12 | Les modifications survivent à un rafraîchissement | rechargement de la page |
| 13 | Les modifications survivent à un redémarrage | arrêt puis relance de la commande |
| 14 | Utilisable à 375 px | outils de développement du navigateur, mode mobile |
| 15 | Aucun appel réseau externe | onglet Réseau du navigateur |

Score de conformité = points cochés / 15.

Règle d'arrêt : si le point 1 échoue après les relances, la tâche vaut 0 en conformité et 0 en note.
