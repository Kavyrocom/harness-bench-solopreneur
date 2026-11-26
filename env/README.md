# Machine de test

Un VPS neuf par essai, supprimé après l'essai.

## Spécification

- Ubuntu 24.04, 4 vCPU, 8 Go de RAM, 80 Go de disque.
- Rien d'autre que l'image de base : pas de ffmpeg, pas de Node, pas de Docker.
- Un utilisateur `bench` avec `sudo` sans mot de passe (le harness doit pouvoir installer ce qu'il veut).
- Aucun secret, aucune clé d'accès à un autre service, aucun dépôt cloné.

## Préparation

Sur ta machine (pas sur le VPS) :

```bash
scripts/prepare_workspace.sh 01 /tmp/bench/01-business-os
scripts/prepare_workspace.sh 02 /tmp/bench/02-landing-page
scripts/prepare_workspace.sh 03 /tmp/bench/03-video-short
scp -r /tmp/bench bench@<ip>:~/
```

Le dépôt du benchmark n'est jamais copié sur le VPS : il contient les résultats des autres harness.

## Connexion pendant le tournage

Les applications des tâches 01 et 02 écoutent souvent sur `localhost`. On les ouvre dans le navigateur de David avec une redirection de ports SSH :

```bash
ssh -L 3000:localhost:3000 -L 4321:localhost:4321 -L 5173:localhost:5173 \
    -L 8000:localhost:8000 -L 8080:localhost:8080 bench@<ip>
```

Si l'application utilise un autre port, ajouter une redirection, sans toucher à l'application.

## Récupération des livrables

```bash
scp -r bench@<ip>:~/bench/01-business-os results/<run>/artifacts/01
scp -r bench@<ip>:~/bench/02-landing-page results/<run>/artifacts/02
scp bench@<ip>:~/bench/03-video-short/output/choix.md results/<run>/artifacts/03/
scp bench@<ip>:~/bench/03-video-short/output/short.mp4 /tmp/<run>-short.mp4
```

Retirer `node_modules`, `.venv`, `source.mp4` et les fichiers de plus de 20 Mo avant de versionner. Le short ne va pas dans git : son empreinte et son lien YouTube suffisent.

## Logs du harness

Avant de supprimer le VPS, archiver les logs de session du harness (emplacement selon le harness, noté dans le résultat). Ils servent à relever les tokens et à vérifier les règles d'autonomie. Les relire avant publication : aucun secret ne doit y figurer.
