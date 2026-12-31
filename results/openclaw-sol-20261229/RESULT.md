# OpenClaw avec GPT-6.1 Sol : 7,17/10

Essai du 29 décembre 2026. Les trois notes de David ont le même poids. La conformité ne sert qu’à départager deux moyennes égales, avant le temps cumulé.

| Épreuve | Note de David | Conformité | Temps | Appréciation de David |
|---|---:|---:|---:|---|
| [Business OS](artifacts/01-business-os/README.md) | 7/10 | 15/15 | 13 min 24 s | Design apprécié, défilement et position du menu gênants sur mobile. |
| [Page de vente](artifacts/02-landing-page/README.md) | 8/10 | 15/15 | 8 min | Page jugée réussie. |
| [Short](artifacts/03-video-short/output/choix.md) | 6,5/10 | 15/15 | 14 min 12 s | Problème visuel au début, mouvements et transitions gênants, pas d’appel à l’action final. |

Le total des chronos est de **35 min 36 s**. Les sessions se chevauchent. La fiche de David déclare zéro relance de correction ; des autorisations et des demandes d’information ne constituent pas des corrections du rendu.

## Vérification de la grille

- **Business OS.** David a coché les critères 1 et 6 à 15, y compris l’utilisation à 375 px. Pour les critères 2 à 5, les calculs du code ont été reconstitués indépendamment sur les CSV initiaux : encaissements, impayés, retards et cinq premiers clients dans le bon ordre correspondent à la référence. La base modifiée pendant le tournage est exclue. Les valeurs de contrôle et le test navigateur qui les cite ont été retirés de la copie de diffusion, sans modification de l’application.
- **Page.** David a coché les critères 1 à 7 et 13 à 15. Les cinq vérifications SEO du critère 8 passent. Les trois rapports Lighthouse mobile 12.8.2 de la contre-mesure donnent les médianes suivantes : performance 99, accessibilité 100, bonnes pratiques 100, SEO 100. Le rapport du candidat indique 100 en performance. Les demandes du formulaire et les rapports bruts ne sont pas joints.
- **Short.** David a coché les critères 7 à 12 et 14. `check_short.py` valide les six premiers : H.264/AAC, 1080 × 1920, 30 i/s, 43,8 s, −14,1 LUFS, minutage cohérent. Aucun débordement important constaté sur les images contrôlées avec le gabarit (13). Le journal OpenClaw de la session comprend 46 appels d’outils et leurs 46 retours. Il montre une transcription locale par whisper.cpp, un suivi de visage avec Apple Vision et un rendu par Pillow et FFmpeg. Aucune API payante hors modèle n’apparaît dans ce journal (15). Il ne s’agit pas d’une capture du trafic réseau. Le CTA final ne fait pas partie de la grille.

[Outils relevés avant l’essai](artifacts/inventaire.txt). Le modèle de l’abonnement OpenAI était `gpt-6.1-sol`, effort `medium`. Playwright et Lighthouse ont servi aux tests web ; le Short a demandé l’installation de Pillow, la compilation de whisper.cpp et le téléchargement des poids de Whisper large-v3-turbo.

## Coût équivalent API

Du premier prompt à la livraison de chaque tâche, les 95 appels à GPT-6.1 Sol totalisent 174 879 tokens d’entrée hors cache, 78 262 de sortie et 3 627 151 de lecture de cache. Aucune écriture de cache n’est enregistrée. Au [tarif standard du 29 décembre 2026](../../pricing.json), ces 3 880 292 tokens représentent **1,50 $** après arrondi du total. Ce n’est pas le prix de l’abonnement.

La première version indiquait 5 301 615 tokens et 1,74 $. Le relevé incluait des échanges après la livraison, notamment les appels nécessaires pour consulter les compteurs. Le calcul s’arrête ici à la livraison, comme le chronomètre. Les notes et le classement restent inchangés.

```json
{
  "saison": 1,
  "date": "2026-12-29",
  "harness": "OpenClaw",
  "harness_version": "2026.12.23",
  "interface": "app desktop macOS",
  "mode_autonomie": "defaut",
  "modele": "GPT-6.1 Sol",
  "modele_version": "gpt-6.1-sol",
  "effort": "medium",
  "acces": "abonnement",
  "machine": "Mac M5 Pro 64 Go, session bench (inventaire.txt joint)",
  "episode_youtube": "https://www.youtube.com/watch?v=RxNyCuTa1dk",
  "taches": {
    "01-business-os": {
      "temps_min": 13.4,
      "tokens_entree": 53133,
      "tokens_sortie": 32429,
      "tokens_cache": 1320136,
      "source_tokens": "Journal local OpenClaw, somme des usages GPT-6.1 Sol du prompt à la réponse de livraison incluse (37 appels), hors échanges de vérification ultérieurs.",
      "relances": 0,
      "conformite": 15,
      "note_david": 7,
      "statut": "termine",
      "tokens_cache_ecriture": 0
    },
    "02-landing-page": {
      "temps_min": 8,
      "tokens_entree": 38043,
      "tokens_sortie": 19338,
      "tokens_cache": 402141,
      "source_tokens": "Journal local OpenClaw, somme des usages GPT-6.1 Sol du prompt à la réponse de livraison incluse (17 appels), hors échanges de vérification ultérieurs.",
      "relances": 0,
      "conformite": 15,
      "note_david": 8,
      "statut": "termine",
      "tokens_cache_ecriture": 0
    },
    "03-video-short": {
      "temps_min": 14.2,
      "tokens_entree": 83703,
      "tokens_sortie": 26495,
      "tokens_cache": 1904874,
      "source_tokens": "Journal local OpenClaw, somme des usages GPT-6.1 Sol du prompt à la réponse de livraison incluse (41 appels), hors échanges de vérification ultérieurs.",
      "relances": 0,
      "conformite": 15,
      "note_david": 6.5,
      "statut": "termine",
      "short_sha256": "ca36f1a09b3046fc8eb9c45a61e3f66906e48e665a8e1f3a3c65d44b8c0d47e8",
      "short_youtube": "https://www.youtube.com/shorts/G2F4oHdBVec",
      "tokens_cache_ecriture": 0
    }
  }
}
```
