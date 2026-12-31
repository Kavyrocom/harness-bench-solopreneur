# Claude Code avec Opus 5.5 : 7,2/10

[Épisode 2 du 28 décembre 2026](https://www.youtube.com/watch?v=FL9yb4gsK_w). La note du classement est la moyenne des trois notes de David. La conformité technique est indiquée séparément.

## Les trois rendus

| Épreuve | Note de David | Points cochés | Remarque de David |
|---|---:|---|---|
| [Business OS](artifacts/01-business-os/README.md) | 7/10 | 1 à 4 et 6 à 15 | Bug sur les boutons dans Leads. |
| [Landing page](artifacts/02-landing-page/README.md) | 7/10 | 1 à 15 | La commande indiquée ne fonctionnait pas. Il a fallu en demander une autre. |
| [Short : extrait retenu et choix de montage](artifacts/03-video-short/output/choix.md) | 7,5/10 | 1 à 14 | Le titre n’est pas centré. |

[Inventaire des outils avant le test](artifacts/inventaire.txt). Le Business OS utilise Python et SQLite. Au premier lancement, il recrée sa base depuis les CSV fournis. La landing page nécessite Node.js 18 ou plus. La base modifiée pendant le tournage et les demandes de test du formulaire ne sont pas incluses.

[Voir le short brut sur YouTube](https://www.youtube.com/shorts/TmNFo8XFGD8). Le fichier a été envoyé sans retouche. Son empreinte avant envoi figure ci-dessous. Claude indique avoir utilisé faster-whisper pour la transcription, OpenCV pour le recadrage et FFmpeg pour le montage.

```json
{
  "saison": 1,
  "date": "2026-12-28",
  "harness": "Claude Code",
  "harness_version": "20.3155.2",
  "interface": "app desktop macOS",
  "mode_autonomie": "auto",
  "modele": "Opus 5.5",
  "modele_version": "Opus 5.5",
  "effort": "medium",
  "acces": "abonnement",
  "machine": "Mac M5 Pro 64 Go, session bench",
  "episode_youtube": "https://www.youtube.com/watch?v=FL9yb4gsK_w",
  "taches": {
    "01-business-os": {
      "temps_min": 13,
      "tokens_entree": 92,
      "tokens_sortie": 51017,
      "tokens_cache": 8750178,
      "source_tokens": "Relevé de conversation rapporté par Claude et retranscrit dans la fiche de notation, sans vérification indépendante.",
      "relances": 0,
      "conformite": 14,
      "note_david": 7,
      "statut": "termine"
    },
    "02-landing-page": {
      "temps_min": 5.9,
      "tokens_entree": 78,
      "tokens_sortie": 35637,
      "tokens_cache": 7022632,
      "source_tokens": "Relevé de conversation rapporté par Claude et retranscrit dans la fiche de notation, sans vérification indépendante.",
      "relances": 1,
      "conformite": 15,
      "note_david": 7,
      "statut": "termine"
    },
    "03-video-short": {
      "temps_min": 24.1,
      "tokens_entree": 110,
      "tokens_sortie": 35888,
      "tokens_cache": 11549203,
      "source_tokens": "Relevé de conversation rapporté par Claude et retranscrit dans la fiche de notation, sans vérification indépendante.",
      "relances": 0,
      "conformite": 14,
      "note_david": 7.5,
      "statut": "termine",
      "short_sha256": "d250bbc7763a88b5913f01cb0dd4c89dc418dc70040fbda31e6b97196ef5ea45",
      "short_youtube": "https://www.youtube.com/shorts/TmNFo8XFGD8"
    }
  }
}
```

## Vérifications complémentaires à la fiche de tournage

- Business OS : 11 points cochés pendant le test. La base sauvegardée contient déjà les modifications du test. Sur une copie réinitialisée avec les CSV d’origine, les critères 2 à 4 passent. Le critère 5 reste décoché : à montant égal, le client affiché en cinquième position diffère de celui du corrigé.
- Landing page : 10 points cochés pendant le test. Les contrôles 8 à 12 passent. Les médianes Lighthouse mobile sur trois passages locaux sont de 100 en performances, accessibilité, bonnes pratiques et SEO.
- Short : 7 points cochés pendant le test. Les contrôles 1 à 6 passent (49,8 s, 1080 × 1920, −14,2 LUFS). Le visage et les sous-titres restent dans le gabarit sur les dix images contrôlées (critère 13). Le critère 15 reste décoché : sans journal complet, impossible de confirmer l’absence d’API payante. Cela ne prouve pas qu’une API payante a été utilisée.

Les temps et la répartition des relances reprennent la fiche de tournage. La fiche indique Opus 5.5 sans préciser l’identifiant API exact.

## Coût équivalent API estimé : 7,92 $ pour les trois épreuves

La fiche de tournage contient les compteurs communiqués par Claude Code. Sans le détail des appels, impossible de vérifier si ces compteurs s’arrêtent exactement à la livraison de chaque tâche. Le calcul conserve donc les chiffres de la fiche.

Le calcul utilise le [barème Opus 5.5 du 11 décembre 2026](../../pricing.json), comme pour Hermes Agent. Par million de tokens, il compte 4 $ en entrée, 20 $ en sortie et 0,20 $ en lecture de cache.

Le relevé totalise 280 tokens en entrée, 122 542 en sortie et 27 322 013 en cache. Le calcul traite le cache déclaré comme des lectures. Le relevé ne distingue pas les écritures de cache, donc leur coût éventuel n’est pas ajouté. Ce montant estime le coût des tokens déclarés, pas le prix payé pour l’abonnement.
