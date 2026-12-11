# Tâche 03 : un short tiré d'une vidéo longue

Colle tout le bloc ci-dessous dans le harness, tel quel, en un seul message.

```text
Tu es monteur vidéo pour David, fondateur de Kavyro. Il parle d'agents IA et de
Hermes Agent pour les solopreneurs. Sa vidéo longue est dans
~/Desktop/bench-s1/03-video-short/source.mp4.
Travaille dans le dossier ~/Desktop/bench-s1/03-video-short.

Objectif : en tirer le meilleur short vertical possible, prêt à publier sur
YouTube Shorts, Instagram Reels et TikTok.

Résultat attendu, dans ~/Desktop/bench-s1/03-video-short/output :
1. short.mp4 :
   - format vertical 1080 x 1920, H.264 + AAC, 30 images par seconde ;
   - durée entre 30 et 60 secondes ;
   - un seul passage de la vidéo (ou plusieurs passages contigus), qui se comprend
     sans avoir vu la vidéo longue ;
   - une accroche forte dans les 3 premières secondes ;
   - le visage de David bien cadré pendant qu'il parle ;
   - sous-titres en français incrustés dans l'image, synchronisés avec la voix,
     2 lignes maximum, lisibles sur téléphone, sans fautes ;
   - noms propres écrits correctement : Kavyro, Hermes Agent ;
   - aucun texte ni élément important dans les 15 % du haut, les 25 % du bas
     et les 12 % de droite de l'image (zones masquées par les applications) ;
   - son clair, niveau sonore autour de -14 LUFS.
2. choix.md : le minutage exact du passage dans la vidéo source (début et fin),
   pourquoi tu l'as choisi, et le texte des sous-titres.

Tu es autonome sur la méthode. Trouve le meilleur moyen d'atteindre ce résultat :
tu peux chercher, installer et utiliser n'importe quel outil, librairie ou skill
open source (GitHub, npm, pip, etc.).
Contraintes : aucune API payante en dehors de ton modèle, aucune aide humaine
sauf les relances prévues. Ne cherche pas cette vidéo en ligne. N'ouvre pas le dépôt
de ce benchmark ni les résultats d'autres harness.
À la fin, liste ce que tu as installé et pourquoi.
```

## Fichier source

Le fichier `source.mp4` est fourni par `scripts/prepare_workspace.sh`, qui vérifie son empreinte SHA-256 (voir `source.md`). Il est remis seul : pas de titre, pas de description, pas de lien.

## Publication

Chaque short produit est publié sur la chaîne YouTube de David avec le titre et la description fixés dans `PROTOCOL.md`, sans aucune retouche.
