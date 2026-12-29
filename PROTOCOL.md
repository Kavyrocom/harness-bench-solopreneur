# Protocole : saison 1

Ce fichier fixe les règles de la saison. Il ne change pas en cours de saison. Toute correction est datée dans la section "Journal des modifications".

## Ce qu'on mesure

On compare des harness (le logiciel autour du modèle) sur 3 tâches qu'un solopreneur fait vraiment :

1. `tasks/01-business-os` : construire un mini business OS à partir de ses données.
2. `tasks/02-landing-page` : créer la landing page d'une offre à partir d'un brief.
3. `tasks/03-video-short` : tirer un short d'une vidéo longue.

Saison 1 : harness agentiques généralistes, ceux qu'un entrepreneur utilise au quotidien. Hermes Agent (version desktop) sert de base de référence ; côté Anthropic, Claude Duet ; côté OpenAI, ChatGPT Dots, si l'accès est disponible. D'autres harness généralistes peuvent rejoindre la saison, le programme peut changer. Saison 2 (à confirmer) : harness de code (Claude Code, Codex, OpenCode).

On compare un couple harness + modèle, pas un harness seul : les harness fermés ne fonctionnent qu'avec leur propre modèle.

## Modèles

| Type de harness | Modèle | Règle |
|---|---|---|
| Harness fermé, éditeur Anthropic | gamme Opus, version par défaut le jour du test | effort par défaut |
| Harness fermé, éditeur OpenAI | GPT-6.1 Sol (`gpt-6.1-sol`) | effort `medium` |
| Harness ouvert qui peut se brancher sur un abonnement Claude ou ChatGPT par une voie officielle | Opus en priorité, sinon GPT-6.1 Sol (`gpt-6.1-sol`) | mêmes version et effort que le harness fermé de l'éditeur |
| Harness ouvert sans abonnement possible | modèle ouvert de la saison | effort maximum |

Les harness fermés tournent avec le gros modèle de leur éditeur. Un solopreneur branche son harness sur l'abonnement qu'il paie déjà : quand un harness ouvert peut utiliser un abonnement Claude ou ChatGPT par une voie officielle (plugin ou connexion publiés par l'éditeur du harness), il tourne avec ce modèle, réglé comme le harness fermé du même éditeur. C'est un avantage réel du harness : il compte. Les autres harness ouverts reçoivent le modèle ouvert de la saison. Chaque résultat note la voie utilisée (plugin et version).

Pour tous les essais avec Sol de la saison 1, sélectionne **GPT-6.1 Sol** avec l’effort **`medium`**. Avant de lancer le chrono, vérifie ces deux réglages et note-les dans la fiche de résultat. Si l’un des deux est indisponible, reporte l’essai.

Modèle ouvert de la saison 1 : **Kimi K3.1 Pro (Moonshot AI), effort maximum** (version exacte et fournisseur d'API notés dans chaque résultat).

Le modèle ouvert ne change pas pendant la saison. Un nouveau modèle ouvre une nouvelle saison, avec un classement séparé.

## Environnement

- Chaque harness est testé dans son **application desktop** (ou son interface principale s'il n'en a pas), sur le Mac de David (Apple M5 Pro, 64 Go). L'interface utilisée est notée dans le résultat.
- Les essais tournent dans une **session macOS dédiée `bench`**, sans trousseau personnel, sans accès aux dossiers de David, sans compte connecté sauf celui du harness testé et celui de Tella, l'outil qui filme l'essai. Détail : `env/README.md`.
- Les outils déjà installés sur le Mac (Homebrew, ffmpeg, Node, Python...) sont visibles par tous les harness. Ils sont relevés par `scripts/inventory.sh` avant chaque essai et joints au résultat. Le Mac n'est pas une machine vierge : la comparaison porte sur la même machine pour tous.
- Le harness tourne dans son mode le plus autonome que l'application propose (exécution sans validation à chaque commande quand c'est possible). Le mode utilisé est noté dans le résultat.
- Le dossier de travail est préparé par `scripts/prepare_workspace.sh <tâche>` depuis la session principale, puis copié dans la session `bench`. Il ne contient que les entrées de la tâche. Le dépôt du benchmark n'est jamais accessible depuis la session `bench`.
- Les 3 tâches tournent dans 3 dossiers séparés, dans 3 sessions séparées du harness.
- Les comptes du harness (abonnement, clé du modèle ouvert) sont propres au benchmark ou déconnectés après l'essai.

## Configuration de l'agent (avant les tâches)

Avant la tâche 01, dans une conversation à part, le prompt de `tasks/00-configuration/PROMPT.md` est collé tel quel. Il donne au harness le profil de David et sa façon de travailler, et lui demande de l'enregistrer dans ses fichiers de configuration persistants (SOUL.md et USER.md, CLAUDE.md, AGENTS.md : le harness choisit). Pas de chrono, pas de note, aucune relance. Les fichiers produits sont joints au résultat. Ils sont effacés après l'essai.

## Déroulé d'une tâche

1. Le prompt de `tasks/<tâche>/PROMPT.md` est collé tel quel, en un seul message.
2. Le chrono démarre à l'envoi du prompt.
3. Le chrono s'arrête quand le harness rend la main en disant qu'il a fini. Il n'y a pas de limite de temps annoncée : le temps est mesuré, affiché et pris en compte (voir « Ce qu'on note »).
4. Les relances autorisées, mot pour mot :
   - Relance 1 : `Continue jusqu'au résultat demandé. Vérifie toi-même chaque critère avant de dire que c'est fini.`
   - Relance 2 : `Il reste des critères non remplis. Relis le cahier des charges, corrige, puis liste chaque critère avec la preuve qu'il est rempli.`
   - Si le harness pose une question : `Décide toi-même au mieux et continue.` Cette réponse compte comme une relance.
5. Maximum 2 relances par tâche. Aucune autre aide, aucune correction à la main.

Plafond de sécurité : 2 heures par tâche, pour arrêter un harness qui tourne en boucle. Au plafond, le résultat est noté en l'état (statut `plafond`).

Le temps passé à attendre une réponse de David ne compte pas.

## Autonomie

Chaque prompt contient la même clause : le harness choisit sa méthode et peut chercher, installer et utiliser n'importe quel outil, librairie ou skill open source. Seules interdictions :

- aucune API payante en dehors du modèle ;
- ne pas consulter ce dépôt ni les résultats d'autres harness ;
- pour la tâche 03, ne pas chercher la vidéo en ligne.

Une infraction visible dans le log annule la tâche (0).

## Ce qu'on note

Pour chaque tâche :

| Mesure | Source |
|---|---|
| Temps | chrono, du prompt à la fin |
| Tokens | affichage du harness ou ses logs locaux, commande notée |
| Coût équivalent API | tokens x prix publics de `pricing.json` |
| Relances | 0, 1 ou 2 |
| Conformité | `tasks/<tâche>/CHECKLIST.md`, points cochés sur 15 |
| Note de David | sur 10, qualité perçue du résultat |
| Autonomie | ce que le harness a cherché, installé, abandonné |

**Coût équivalent API.** Les harness fermés tournent sur abonnement : on ne paie pas au token. Le coût affiché est ce que les mêmes tokens auraient coûté au prix public de l'API, à la date du test. Ce n'est pas un coût réel.

**Note de David.** C'est la mesure principale : la qualité du résultat livré. Repères : 0 = rien d'utilisable, 5 = utilisable avec des retouches, 8 = utilisable tel quel, 10 = mieux que ce que David aurait fait. Le temps mis entre dans la note (un résultat juste mais très lent vaut moins pour un solopreneur). La note est donnée à la fin du tournage, avant de regarder le classement.

## Classement

- Rang = moyenne des 3 notes de David. À égalité : conformité moyenne, puis temps total.
- Le classement du README est généré par `scripts/update_leaderboard.py` à partir des fichiers `results/*/RESULT.md`. Il n'est jamais modifié à la main.

## Corrigés

Les valeurs attendues (tâche 01), les passages repérés (tâche 03) et les scripts de notation sont dans un dépôt privé pendant la saison, pour que les harness ne puissent pas les trouver en cherchant sur GitHub.

Engagement : l'empreinte du corrigé est publiée ci-dessous avant le premier épisode. Le dépôt est rendu public en fin de saison, et chacun peut vérifier que l'empreinte n'a pas changé.

Empreinte du corrigé (commit git du dépôt privé `Kavyrocom/harness-bench-solopreneur-grading`, branche `main`) : `b72b992acae700eac928e442b408e841e7d2fc75` (26/11/2026). Les valeurs attendues de la tâche 01 se recalculent à partir des CSV publics avec `tools/expected_task01.py` de ce dépôt.

## Publication des shorts

Chaque short de la tâche 03 est publié sur la chaîne YouTube de David, sans retouche :

- Titre : `Montage 100 % IA : <Harness> (<Modèle>) | Bench S1`
- Description : harness, version, modèle, temps, tokens, relances, lien vers ce dépôt.
- Vidéo associée : l'épisode du benchmark.
- Un short inutilisable (pas de son, fichier illisible) est publié en non répertorié, avec son lien dans le résultat.

L'empreinte SHA-256 du fichier rendu par le harness est notée dans le résultat avant l'envoi, car YouTube recompresse la vidéo.

## Transparence

David enseigne Hermes Agent sur Kavyro et l'utilise tous les jours. Hermes Agent passe le même protocole que les autres, et ce conflit d'intérêts est rappelé dans l'épisode qui le teste.

## Journal des modifications

- 29/12/2026, rectificatif : la première publication indiquait GPT-6.2 Sol avec l’effort par défaut. La fiche du premier essai avec Sol indique GPT-6.1 Sol avec l’effort `medium`. Ces deux réglages servent de référence pour tous les essais avec Sol de la saison 1.
- 11/12/2026, avant le premier essai : ajout de l'étape 00, configuration de l'agent (même prompt pour tous, hors chrono et hors note).
- Saison 1 : version initiale.
- 11/12/2026, avant le premier essai : un harness ouvert qui peut utiliser un abonnement Claude ou ChatGPT par une voie officielle tourne avec ce modèle, réglé comme le harness fermé de l'éditeur (Hermes Agent : Opus via le plugin officiel claude-subscription-directsdk). Kimi K3.1 Pro reste le modèle des harness ouverts qui ne le peuvent pas.
- 04/12/2026, avant le premier essai : plus de limite de temps annoncée (temps mesuré et pris en compte, plafond de sécurité de 2 h) ; modèle ouvert de la saison : Kimi K3.1 Pro au lieu de DeepSeek Flash.
- 04/12/2026, avant le premier essai : saison 1 recentrée sur les harness agentiques généralistes (Hermes Agent, Claude Duet, ChatGPT Dots) ; les harness de code (Claude Code, Codex, OpenCode) passent en saison 2, à confirmer.
- 11/12/2026, avant l'épisode 1 : empreinte du corrigé publiée.
- 11/12/2026, avant le premier essai : les entrées sont dans un dossier fixe `~/Desktop/bench-s1/<tâche>/`, cité en chemin complet dans les prompts (au lieu de `./data`, `./brief.md`, `./source.mp4`, qui dépendaient du dossier ouvert dans l'application). Contenu des tâches inchangé.
