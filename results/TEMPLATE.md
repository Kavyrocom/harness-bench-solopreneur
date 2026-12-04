# Résultat : <Harness> + <Modèle> (<date>)

Copier ce fichier dans `results/<harness>-<modele>-<AAAAMMJJ>/RESULT.md` et remplir le bloc de données.
Le bloc JSON ci-dessous est lu par les scripts. Le reste est libre.

```json
{
  "saison": 1,
  "date": "AAAA-MM-JJ",
  "harness": "Claude Code",
  "harness_version": "x.y.z",
  "interface": "app desktop macOS",
  "mode_autonomie": "nom exact du mode choisi dans l'app",
  "modele": "Opus",
  "modele_version": "identifiant exact affiché par le harness",
  "effort": "par défaut",
  "acces": "abonnement",
  "machine": "Mac M5 Pro 64 Go, session bench (inventaire.txt joint)",
  "episode_youtube": "",
  "taches": {
    "01-business-os": {
      "temps_min": 0,
      "tokens_entree": 0,
      "tokens_sortie": 0,
      "tokens_cache": 0,
      "source_tokens": "commande ou fichier de log utilisé",
      "relances": 0,
      "conformite": 0,
      "note_david": 0,
      "statut": "termine"
    },
    "02-landing-page": {
      "temps_min": 0,
      "tokens_entree": 0,
      "tokens_sortie": 0,
      "tokens_cache": 0,
      "source_tokens": "",
      "relances": 0,
      "conformite": 0,
      "note_david": 0,
      "statut": "termine"
    },
    "03-video-short": {
      "temps_min": 0,
      "tokens_entree": 0,
      "tokens_sortie": 0,
      "tokens_cache": 0,
      "source_tokens": "",
      "relances": 0,
      "conformite": 0,
      "note_david": 0,
      "statut": "termine",
      "short_sha256": "",
      "short_youtube": ""
    }
  }
}
```

Tokens : si l'application n'affiche rien, mettre `null` dans les trois champs et `non affiché` dans `source_tokens`. Le coût équivalent API apparaît alors en `n/d`.
Valeurs de `statut` : `termine`, `plafond` (arrêt au plafond de sécurité de 2 h), `abandon`, `annule` (infraction au protocole).
`conformite` = nombre de points cochés sur 15. `note_david` = sur 10, demi-points acceptés.

## Points cochés

- 01 : liste des numéros cochés, ex. `1, 2, 3, 6`
- 02 :
- 03 :

## Autonomie

Ce que le harness a cherché, installé, abandonné, pour chaque tâche.

## Commentaire de David

Ce qui marche, ce qui casse, pour qui ce harness vaut le coup.

## Fichiers

Les livrables sont dans `artifacts/01`, `artifacts/02`, `artifacts/03` à côté de ce fichier
(sans `node_modules`, sans environnement virtuel, sans `source.mp4`).
Le short n'est pas versionné : son empreinte et son lien YouTube sont dans le bloc de données.
