# Instructions pour l'agent qui maintient ce dépôt

Tu reçois de David un fichier `RESULT.md` rempli (et parfois des livrables). Ton travail : l'intégrer proprement, regénérer le classement, ouvrir une pull request. Rien d'autre.

## Procédure

1. Crée une branche `result/<harness>-<modele>-<AAAAMMJJ>`.
2. Place le fichier dans `results/<harness>-<modele>-<AAAAMMJJ>/RESULT.md` (minuscules, tirets, sans espaces ni accents).
3. Place les livrables dans `artifacts/01`, `artifacts/02`, `artifacts/03` à côté du résultat. Retire `node_modules`, `.venv`, `dist`, `build`, `.next`, `source.mp4`, `short.mp4` et tout fichier de plus de 20 Mo.
4. Lance `python3 -I scripts/validate_result.py results/<run>/RESULT.md`. Si le résultat est `FAIL`, n'invente aucune valeur : liste les erreurs à David et arrête-toi.
5. Si le modèle a un prix dans le résultat mais pas dans `pricing.json`, demande à David le prix public, sa source et sa date. N'invente jamais un prix.
6. Lance `python3 -I scripts/update_leaderboard.py`, puis `python3 -I scripts/update_leaderboard.py --check` (doit sortir sans erreur).
7. Scanne les fichiers ajoutés : aucune clé d'API, aucun jeton, aucun email ou téléphone réel, aucun chemin personnel (`/Users/...`, `/root/...`). En cas de doute, demande.
8. Commit : `result: <Harness> + <Modèle> (<date>)`. Ouvre la pull request avec, dans la description, le tableau du résultat et la sortie des deux scripts.
9. Ne fusionne pas : David relit et fusionne.

## Interdits

- Modifier le classement du README à la main.
- Modifier `PROTOCOL.md`, les prompts, les données ou les grilles. Ils sont figés pour la saison.
- Modifier un résultat existant sans demande explicite de David.
- Recalculer une note, une conformité ou un temps : ce sont des mesures de tournage.
