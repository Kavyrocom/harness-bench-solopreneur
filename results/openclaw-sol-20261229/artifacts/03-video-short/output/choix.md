# Choix du short — Kavyro / Hermes Agent

## Passage retenu

- Source : ../source.mp4.
- **Début inclus : 00:00:29.700** (image source 891, indexée à partir de zéro).
- **Fin exclue : 00:01:13.500** (image source 2205).
- **Durée : 43,800 secondes**, soit 1 314 images à 30 i/s.
- Un seul passage continu : aucun réarrangement, aucun saut temporel, aucune accélération.
- Premiers mots : « Commence simple. » Derniers mots : « mais bien configuré ».

## Pourquoi ce passage

**Une idée, une promesse, une action : commencer avec un seul agent fiable, pas une armée.**

L’accroche visuelle « Un seul agent. Pas une armée. » est présente dès la première image. La voix démarre avec « Commence simple ». Le contraste avec la tentation de multiplier les agents est immédiatement compréhensible pour un solopreneur.

Le passage se suffit à lui-même : il présente le problème, propose l’agent principal comme bras droit, donne des actions concrètes — connexions, petites tâches, informations, échanges — et se termine sur une conclusion nette : un seul agent, mais bien configuré. Il nomme Hermes Agent et ne dépend d’aucune vidéo précédente, d’un lien ou d’une leçon manquante.

## Montage

- Vertical 1080 × 1920, H.264, yuv420p, 30 i/s constants ; AAC stéréo à 48 kHz ; MP4 avec démarrage rapide.
- Suivi du visage, y compris pendant la transition initiale et le passage en incrustation ; petits resserrements sur les phrases clés.
- Sous-titres français incrustés : 28 cartons, deux lignes au maximum, police grasse de 56 px (réduite seulement si nécessaire), fond sombre et contraste renforcé.
- Tous les titres et sous-titres sont dans la zone sûre : sous y = 288, au-dessus de y = 1440, à gauche de x = 950. Cartons contenus entre x = 48 et x = 922.
- Voix d’origine, coupe-bas à 70 Hz, normalisation audio en deux passes. Aucune musique ajoutée, aucun doublage ni voix synthétique.
- Synchronisation calculée localement avec Whisper et alignement DTW.

## Texte des sous-titres

Les temps ci-dessous sont relatifs au début du short. Pour les retrouver dans la source, ajouter **00:00:29.700**. Les retours à la ligne reproduisent les cartons incrustés. Ponctuation et orthographe normalisées ; le « scrap » oral est écrit « scraper ».

### 01 — 00:00:00.000 → 00:00:02.000

> Commence simple.

### 02 — 00:00:02.000 → 00:00:03.720

> Le premier jour,
> tu n’as pas besoin

### 03 — 00:00:03.720 → 00:00:04.800

> d’une armée d’agents.

### 04 — 00:00:04.800 → 00:00:07.780

> Tu as besoin d’un agent
> principal très fiable,

### 05 — 00:00:07.780 → 00:00:09.460

> ce qu’on va appeler
> un orchestrateur

### 06 — 00:00:09.460 → 00:00:10.680

> ou un bras droit.

### 07 — 00:00:10.680 → 00:00:12.920

> Un point d’entrée qui
> comprend ton contexte

### 08 — 00:00:12.920 → 00:00:13.720

> et t’aide à avancer.

### 09 — 00:00:13.720 → 00:00:15.540

> C’est vraiment le départ.

### 10 — 00:00:15.540 → 00:00:16.520

> Il ne faut pas se dire :

### 11 — 00:00:16.520 → 00:00:17.920

> « Tiens, je vais créer
> un agent SEO,

### 12 — 00:00:17.920 → 00:00:18.860

> un agent contenu,

### 13 — 00:00:18.860 → 00:00:20.960

> un agent site web,

### 14 — 00:00:20.960 → 00:00:22.180

> un agent de code,

### 15 — 00:00:22.180 → 00:00:24.240

> un agent pour aller
> scraper des infos. »

### 16 — 00:00:24.240 → 00:00:25.300

> Non, ne fais pas ça !

### 17 — 00:00:25.300 → 00:00:26.680

> Crée un seul agent.

### 18 — 00:00:26.680 → 00:00:28.940

> Commence à discuter
> avec ton Hermes.

### 19 — 00:00:28.940 → 00:00:31.600

> Commence à lui faire
> des connexions,

### 20 — 00:00:31.600 → 00:00:33.100

> à lui faire
> des petites tâches,

### 21 — 00:00:33.100 → 00:00:34.900

> à lui envoyer
> des informations,

### 22 — 00:00:34.900 → 00:00:35.980

> à échanger avec lui

### 23 — 00:00:35.980 → 00:00:37.360

> pour voir
> comment ça fonctionne,

### 24 — 00:00:37.360 → 00:00:38.160

> pour bien comprendre.

### 25 — 00:00:38.160 → 00:00:40.040

> Tu peux même aller
> très, très loin

### 26 — 00:00:40.040 → 00:00:41.100

> avec Hermes Agent,

### 27 — 00:00:41.100 → 00:00:42.700

> avec un seul agent,

### 28 — 00:00:42.700 → 00:00:43.800

> mais bien configuré.

## Habillage supplémentaire

- Signature : **Kavyro / Hermes Agent**.
- Accroche : **Un seul agent. / Pas une armée.**

## Installations et ressources locales

Aucune API payante et aucun envoi de la vidéo à un service externe.

1. **whisper.cpp**, compilé localement : transcription française et alignement des mots par DTW. Code et compilation conservés dans ../work/whisper.cpp/. L’installation Homebrew a été refusée faute de droits ; aucune permission système n’a été modifiée.
2. **Modèle Whisper large-v3-turbo**, fichier ggml-large-v3-turbo.bin : reconnaissance vocale exécutée sur le Mac. Modèle téléchargé depuis la distribution publique de whisper.cpp sur Hugging Face, conservé dans ../work/ (environ 1,5 Gio).
3. **Pillow 13.0.0**, dans ../work/venv/ : composition des titres, cartons, recadrage et images de contrôle.
4. **Environnement virtuel Python**, ../work/venv/ : isolement des dépendances ; pas d’installation Python globale.

Déjà présents et réutilisés, sans installation : FFmpeg/ffprobe, Git, CMake, Python, Swift et le framework Apple Vision pour la détection du visage.

## Fichiers et utilisation

- **short.mp4** : prêt à importer dans YouTube Shorts, Instagram Reels et TikTok.
- **choix.md** : cette note et le texte des sous-titres.
- Scripts, transcriptions, mesures et images de contrôle conservés dans ../work/, hors du dossier de livraison.
- Aucun lancement ni aucune installation nécessaire pour publier le MP4.
- **Reste à faire : aucun pour le montage ; publication non effectuée.**

## Résultats des contrôles finaux

- MP4 final : **43.800 s**, **1314 images**, 1080 × 1920, H.264 + AAC, 30 i/s.
- Son mesuré après encodage AAC : **-14.26 LUFS intégrés**, crête vraie **-1.36 dBTP**.
- Décodage complet : aucune erreur.
- 28 cartons de sous-titres contrôlés : deux lignes maximum et respect des zones sûres.
- Position du visage contrôlée sur les 1 314 images. La transition initiale a été corrigée avant validation.
- Revue visuelle d’images prises dans le MP4 final au début, pendant les changements de plan, au milieu et à la fin.
- Rapport détaillé : ../work/verification.json.
