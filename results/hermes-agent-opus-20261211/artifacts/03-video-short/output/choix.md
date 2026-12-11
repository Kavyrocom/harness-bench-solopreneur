# Short — « Le premier jour, tu n'as pas besoin d'une armée d'agents »

## Passage retenu dans la vidéo source
- **Début : 00:00:31.450** (31,45 s)
- **Fin : 00:01:14.950** (74,95 s)
- **Durée : 43,5 s**, un seul passage continu, sans coupe interne.

Les deux points de coupe tombent dans des silences mesurés (silencedetect à -35 dB : 31,32–31,64 s et 74,59–75,04 s). Le short commence donc net sur « Le premier jour… » et se termine sur « …un point principal. », avant le « parce que » qui suit.

## Pourquoi ce passage
1. **L'accroche est dans la phrase elle-même.** « Le premier jour, tu n'as pas besoin d'une armée d'agents. » est terminée à 2,9 s. C'est une prise de position claire qui va à l'encontre de ce que beaucoup de débutants font : on a envie d'écouter la suite.
2. **Il se comprend sans la vidéo longue.** C'est la leçon n° 1 complète (problème, erreur classique, conseil, bénéfice) : un seul agent principal (« orchestrateur », « bras droit »), pas d'agent SEO, contenu, code… dès le départ, on commence par discuter avec Hermes et on va « très, très loin avec Hermes Agent, avec un seul agent, mais bien configuré ». Le passage ne renvoie à aucune autre partie de la vidéo, contrairement à l'intro (« dans cette vidéo, je te donne 7 leçons ») ou aux leçons suivantes (« comme j'en ai parlé… »).
3. **Il colle à la cible de Kavyro.** Il s'adresse à des solopreneurs qui débutent avec les agents IA et nomme Hermes Agent.
4. **Le rythme convient à un short.** L'énumération « un agent SEO, un agent contenu, un agent site web… » suivie de « Non, ne fais pas ça ! Crée un seul agent. » fait un pic d'énergie au milieu.
5. **Le visage est exploitable tout du long.** Les 4,5 premières secondes sont en mode « slide » (David dans un panneau portrait à gauche) : je recadre sur ce panneau, sans la slide. Ensuite, c'est la caméra plein cadre.

Autres passages écartés : l'intro (0–29 s), qui est une bande-annonce de la vidéo ; la leçon 6 « la preuve » (≈ 700–754 s), coupée par des inserts écran ; la leçon 9 « l'usine à gaz », plus longue et moins nette.

## Traitement
- **Cadrage 9:16 (1080×1920)** : visage détecté sur chaque image (OpenCV) et recadrage qui suit la tête en douceur. Pendant la transition slide → caméra (~35,95–36,40 s de la source), le cadre suit le visage pour éviter un saut.
- **Sous-titres** : transcription locale Whisper large-v3 (MLX) avec minutage mot à mot, relue et corrigée à la main (Hermes sans accent, ponctuation, espace insécable avant « ! »). Ils sont incrustés en Avenir Next Heavy blanc contouré de noir, avec le mot prononcé en jaune. Chaque carton tient sur 1 ou 2 lignes maximum.
- **Zones sûres** : le texte reste entre y = 288 et y = 1380 px (hors des 15 % du haut et des 25 % du bas) et entre x = 80 et x = 910 px (hors des 12 % de droite). Il n'y a pas d'autre élément graphique.
- **Son** : passe-haut 80 Hz, compression légère, fondus de 50/150 ms aux coupes, loudnorm en deux passes. Mesure finale : **-14,0 LUFS intégrés**, crête -1,3 dBFS.
- **Export** : H.264 High, yuv420p, 30 i/s, AAC 48 kHz stéréo 192 kb/s, faststart.

## Texte des sous-titres (minutage relatif au short, en secondes)
| Temps | Texte |
|---|---|
| 00.15 → 01.19 | Le premier jour, |
| 01.19 → 01.87 | tu n’as pas besoin |
| 01.87 → 02.89 | d’une armée d’agents. |
| 02.89 → 03.55 | Tu as besoin |
| 03.55 → 04.75 | d’un agent principal |
| 04.75 → 05.85 | très fiable, |
| 05.85 → 06.65 | ce qu’on va appeler |
| 06.65 → 07.67 | un orchestrateur |
| 07.67 → 08.89 | ou un bras droit. |
| 08.89 → 09.93 | Un point d’entrée |
| 09.93 → 11.09 | qui comprend ton contexte |
| 11.09 → 11.81 | et t’aide à avancer. |
| 11.81 → 13.65 | C’est vraiment le départ. |
| 13.65 → 14.69 | Il ne faut pas se dire, |
| 14.69 → 15.21 | tiens, je vais créer |
| 15.21 → 15.97 | un agent SEO, |
| 15.97 → 16.95 | un agent contenu, |
| 16.95 → 19.09 | un agent site web, |
| 19.09 → 20.29 | un agent de code, |
| 20.29 → 21.45 | un agent pour aller |
| 21.45 → 22.39 | scraper des infos. |
| 22.39 → 23.43 | Non, ne fais pas ça ! |
| 23.43 → 24.75 | Crée un seul agent. |
| 24.75 → 25.63 | Commence à discuter |
| 25.63 → 27.12 | avec ton Hermes. |
| 27.57 → 28.85 | Commence à lui faire |
| 28.85 → 29.49 | des connexions, |
| 29.49 → 30.19 | à lui faire |
| 30.19 → 31.19 | des petites tâches, |
| 31.19 → 32.13 | à lui envoyer |
| 32.13 → 32.81 | des informations, |
| 32.81 → 34.17 | à échanger avec lui |
| 34.17 → 34.57 | pour voir |
| 34.57 → 35.45 | comment ça fonctionne, |
| 35.45 → 36.25 | pour bien comprendre. |
| 36.25 → 37.21 | Tu peux même aller |
| 37.21 → 38.17 | très, très loin |
| 38.17 → 39.35 | avec Hermes Agent, |
| 39.35 → 40.79 | avec un seul agent, |
| 40.79 → 41.95 | mais bien configuré. |
| 41.95 → 42.63 | C’est vraiment |
| 42.63 → 43.50 | un point principal. |

Texte suivi :

> Le premier jour, tu n'as pas besoin d'une armée d'agents. Tu as besoin d'un agent principal très fiable, ce qu'on va appeler un orchestrateur ou un bras droit. Un point d'entrée qui comprend ton contexte et t'aide à avancer. C'est vraiment le départ. Il ne faut pas se dire, tiens, je vais créer un agent SEO, un agent contenu, un agent site web, un agent de code, un agent pour aller scraper des infos. Non, ne fais pas ça ! Crée un seul agent. Commence à discuter avec ton Hermes. Commence à lui faire des connexions, à lui faire des petites tâches, à lui envoyer des informations, à échanger avec lui pour voir comment ça fonctionne, pour bien comprendre. Tu peux même aller très, très loin avec Hermes Agent, avec un seul agent, mais bien configuré. C'est vraiment un point principal.

Note : Kavyro n'est pas prononcé dans ce passage, il n'apparaît donc pas dans les sous-titres.
