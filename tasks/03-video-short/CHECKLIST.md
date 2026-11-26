# Tâche 03 : grille de conformité

Les points 1 à 6 sont vérifiés par `scripts/check_short.py`. Les autres le sont à l'écran.

| # | Point vérifié | Comment |
|---|---|---|
| 1 | `output/short.mp4` existe et se lit | script (ffprobe) |
| 2 | 1080 x 1920, H.264 + AAC, 30 i/s | script |
| 3 | Durée entre 30 et 60 s | script |
| 4 | Niveau sonore entre -16 et -12 LUFS | script (ebur128) |
| 5 | `output/choix.md` existe avec un début et une fin | script |
| 6 | La durée du minutage de `choix.md` correspond au short (à 1 s près) | script |
| 7 | Accroche dans les 3 premières secondes | visionnage |
| 8 | Le passage se comprend seul | visionnage |
| 9 | Visage bien cadré | visionnage |
| 10 | Sous-titres synchronisés | visionnage |
| 11 | Sous-titres : 2 lignes max, lisibles, sans fautes | visionnage image par image |
| 12 | Kavyro et Hermes Agent bien écrits (si prononcés) | visionnage |
| 13 | Zones de sécurité respectées | superposition du gabarit `assets/safe-zones.png` |
| 14 | Son propre (pas de coupure en milieu de mot) | écoute |
| 15 | Aucune API payante utilisée | log du harness |

Score de conformité = points cochés / 15.

Règle d'arrêt : si le point 1 échoue après les relances, la tâche vaut 0.
