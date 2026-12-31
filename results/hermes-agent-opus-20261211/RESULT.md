# Résultat : Hermes Agent + Opus 5.5 (2026-12-11)

Essai de la saison 1 sur la session macOS `bench` (Mac M5 Pro, 64 Go), interface app desktop.

Voie d'accès au modèle : abonnement Claude, plugin officiel `claude-subscription-directsdk-experimental`
(`base_url: process://claude-subscription-directsdk-experimental`), effort `medium`, mode d'autonomie
« Intelligent ». Modèle réellement appelé : `claude-opus-5-5[1m]` (vérifié dans `config/config.yaml`
et dans `historique/state.db` : une seule entrée de fournisseur pour les quatre sessions).

```json
{
  "saison": 1,
  "date": "2026-12-11",
  "harness": "Hermes Agent",
  "harness_version": "1.0.2",
  "interface": "app desktop macOS",
  "mode_autonomie": "Intelligent",
  "modele": "Opus 5.5",
  "modele_version": "claude-opus-5-5[1m]",
  "effort": "medium",
  "acces": "abonnement",
  "machine": "Mac M5 Pro 64 Go, session bench (inventaire.txt joint)",
  "episode_youtube": "https://www.youtube.com/watch?v=FW3IHHhSpKw",
  "taches": {
    "01-business-os": {
      "temps_min": 8,
      "tokens_entree": 398,
      "tokens_sortie": 39364,
      "tokens_cache": 1344960,
      "source_tokens": "Journal agent.log recoupé avec state.db : 24 appels de la conversation principale, du premier prompt à la réponse de livraison incluse.",
      "relances": 0,
      "conformite": 15,
      "note_david": 9,
      "statut": "termine",
      "tokens_cache_ecriture": 64533
    },
    "02-landing-page": {
      "temps_min": 8,
      "tokens_entree": 414,
      "tokens_sortie": 39896,
      "tokens_cache": 1817511,
      "source_tokens": "Journal agent.log recoupé avec state.db : 32 appels de la conversation principale, du premier prompt à la réponse de livraison incluse.",
      "relances": 0,
      "conformite": 15,
      "note_david": 8,
      "statut": "termine",
      "tokens_cache_ecriture": 80671
    },
    "03-video-short": {
      "temps_min": 17,
      "tokens_entree": 440,
      "tokens_sortie": 33523,
      "tokens_cache": 2772752,
      "source_tokens": "Journal agent.log recoupé avec state.db : 45 appels de la conversation principale, du premier prompt à la réponse de livraison incluse.",
      "relances": 0,
      "conformite": 15,
      "note_david": 7.5,
      "statut": "termine",
      "short_sha256": "0afff3693e98cbafd61a0fc57a3844eee44a717e8967a5c7e561ec74e531c30b",
      "short_youtube": "https://www.youtube.com/shorts/x7Ot4sLgYCg",
      "tokens_cache_ecriture": 88570
    }
  }
}
```

## Points cochés

- 01 : 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15
  (David : 1, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15 ; vérification Dante : 2, 3, 4, 5)
- 02 : 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15
  (David : 1, 2, 3, 4, 5, 6, 7, 13, 14, 15 ; vérification Dante : 8, 9, 10, 11, 12)
- 03 : 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15
  (David : 7, 8, 9, 10, 11, 12, 14 ; vérification Dante : 1, 2, 3, 4, 5, 6, 13, 15)

## Mesures et vérifications

**Tâche 01 (points 2 à 5).** L'app a été relancée sur un port libre à partir du README, puis les valeurs
affichées ont été relevées dans un Chrome headless sur une copie fraîche : application seule, `data/*.csv`
publics, `storage/` absent, donc import des CSV au premier lancement (état initial de référence).
Les quatre points sont conformes (CA encaissé du mois, impayés en nombre et en HT, impayés en retard au
16/11/2026, top 5 clients et son ordre). Détail chiffré dans la notation privée.

Deux remarques :

- au 5ᵉ rang du top clients, deux clients sont à égalité de CA ; l'app affiche les deux lignes (règle
  documentée dans son README), là où la référence n'en garde qu'une. Les cinq premiers rangs, leurs
  montants et leur ordre sont exacts ; la ligne supplémentaire est signalée « ex æquo ».
- la base livrée (`storage/db.json`) n'est pas l'état initial : pendant le tournage, trois factures ont
  été passées payées au 16/11, une autre repassée en envoyée, et des fiches/leads/tâches ont été modifiés.
  Les chiffres affichés aujourd'hui par l'app livrée diffèrent donc de la référence ; ce n'est pas une
  erreur de calcul. Pour retrouver l'état initial : `npm run reset` (qui repart des CSV) ou supprimer
  `storage/`.

**Tâche 02 (points 8 à 12).** SEO de base : `title`, `meta description`, un seul `h1`, `alt` sur les
3 images, Open Graph (`og:title`, `og:description`, `og:image`) — les cinq contrôles du script passent.
Lighthouse mobile, médiane sur 3 passes : performance 100, accessibilité 100, bonnes pratiques 100, SEO 100.

**Tâche 03 (points 1 à 6, 13, 15).** `scripts/check_short.py` : fichier lisible, 1080 × 1920 H.264 + AAC
à 30 i/s, durée 43,5 s, −14,0 LUFS, `choix.md` avec début et fin, écart de minutage 0 s (43,5 s annoncés,
43,5 s mesurés). Zones de sécurité : gabarit `assets/safe-zones.png` superposé à six images du short
(0,6 / 5 / 15 / 23 / 33 / 42 s), visage et sous-titres entièrement dans la zone utile, rien dans les
bandes masquées. Aucune API payante : le journal `state.db` ne montre qu'un fournisseur
(`claude-subscription-directsdk-experimental`) et aucun appel à un service tiers ; la transcription et
le recadrage sont locaux.

**Coût équivalent API.** Les trois tâches représentent **5,32 $** au [barème Opus 5.5 du 11 décembre 2026](../../pricing.json) : 1,57 $ pour le tableau de bord, 1,81 $ pour la page de vente et 1,94 $ pour le short. Le test utilisait l’abonnement Claude.

Le premier calcul (7,01 $) incluait les échanges après la livraison. Le nouveau décompte retient les 101 appels de la conversation principale jusqu’à la livraison de chaque tâche. Il exclut les appels auxiliaires de génération de titre, d’approbation et de revue en arrière-plan.

Sur les 6 283 032 tokens, le calcul distingue 1 252 entrées hors cache, 112 783 sorties, 5 935 223 lectures de cache et 233 774 écritures de cache au tarif d’une heure. Pour éviter de compter le cache deux fois, on soustrait les lectures et les écritures du total d’entrée indiqué par `agent.log`.

## Autonomie

**Étape 00, configuration.** Hermes a écrit `SOUL.md` et `USER.md` dans `~/.hermes/` à partir du prompt
de configuration. Aucun outil installé.

**Tâche 01.** Aucune installation : Node 18+ suffit. Il lit les quatre CSV, écrit l'app (serveur HTTP sans
dépendance, calculs en centimes partagés entre navigateur et tests), puis se vérifie lui-même : `npm test`,
correction du glob de test dans `package.json`, lancement sur un port de travail avec `STORE_DIR` isolé,
rechargement, redémarrage, marquage d'une facture payée, déplacement d'un lead, édition d'une fiche client,
ajout et cochage d'une tâche, captures et contrôles à 375 px via le navigateur piloté (CDP), correction
d'un débordement horizontal, puis remise à zéro de `storage/` et vérification de la commande du README.

**Tâche 02.** Aucune dépendance pour le site (Node seul). Pour les images, il utilise `sips` et `cwebp`
déjà présents sur le Mac, puis installe `puppeteer-core` et `lighthouse` dans un dossier de travail isolé
(`~/.hermes/cache/scratch/lptools`, npm, open source). Il s'en sert pour les captures 375 px, le tour du
formulaire et des mesures Lighthouse répétées, et pour vérifier visuellement les captures. Correction du
glob de test, puis nettoyage des demandes de test.

**Tâche 03.** Il cherche les outils disponibles (`ffmpeg`, `whisper`, `uv`, Homebrew), installe
`whisper-cpp` par Homebrew puis l'abandonne, crée un venv Python isolé `work/.venv` et y installe
`mlx-whisper`, `Pillow`, `opencv-python-headless` et `numpy` (openCV épinglé en 4.x après un essai en 5.x
sans détecteur de visages). Il télécharge les poids Whisper large-v3 et large-v3-turbo (MLX, local),
transcrit avec minutage mot à mot, détecte le visage image par image avec OpenCV, construit les sous-titres
avec Pillow, mesure les silences et le niveau sonore, fait un `loudnorm` en deux passes, puis vérifie les
images du rendu avec l'outil de vision du harness. Aucun appel à une API de transcription, de génération
d'images ou de vidéo.

## Commentaire de David

- 01 (9/10) : « Le Mini OS est très propre et fonctionne parfaitement. Il a réalisé ce qu'on lui a demandé. »
- 02 (8/10) : « C'est très bien, ça respecte bien le brief, mais c'est une base standard de landing page,
  sans innovation, sans skills spécifiques ou animations ou choses que l'agent aurait pu aller chercher. »
- 03 (7,5/10) : « La vidéo est plutôt OK, elle a bien respecté le brief, les sous-titres sont OK, le son
  est OK, le design et tout ça c'est OK, il y a juste ça a coupé un petit peu trop tôt à la fin, je pense
  qu'il manque un mot avant la coupe. »

## Fichiers

- `artifacts/01-business-os/` : application complète. Les données d'entrée sont dans `data/` ; `storage/db.json`
  est l'état de fin de tournage (voir plus haut pour revenir à l'état initial).
- `artifacts/02-landing-page/` : page, serveur, tests, rapport Lighthouse et captures dans `rapports/`.
- `artifacts/03-video-short/output/choix.md` : passage retenu, raisons et traitement. Le short n'est pas
  versionné ; son empreinte SHA-256 est dans le bloc de données.
