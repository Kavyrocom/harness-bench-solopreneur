# Harness Bench Solopreneur

Quel harness IA fait vraiment le travail d'un solopreneur ?

On prend un harness agentique généraliste (Hermes Agent en version desktop comme base de référence, Claude Duet côté Anthropic, ChatGPT Dots côté OpenAI si l'accès est disponible, et d'autres selon le programme), on lui donne 3 tâches du quotidien d'un indépendant, toujours les mêmes, et on regarde ce qu'il livre. Chaque essai est filmé sans préparation et publié sur la chaîne YouTube de [David Schkiwisk](https://www.youtube.com/@davidschk).

Les prompts, les données, les règles et les résultats sont ici, pour que chacun puisse refaire le test et vérifier les chiffres.

## Les 3 tâches

| Tâche | Ce que le harness doit livrer |
|---|---|
| [01 business OS](tasks/01-business-os/PROMPT.md) | une appli de pilotage (CA, impayés, pipeline, clients, tâches) à partir de vrais fichiers CSV |
| [02 landing page](tasks/02-landing-page/PROMPT.md) | la page de vente d'une offre, avec un formulaire qui fonctionne |
| [03 short vidéo](tasks/03-video-short/PROMPT.md) | un short vertical sous-titré, tiré d'une vidéo longue |

Le harness choisit sa méthode : il peut chercher et installer n'importe quel outil open source. Pas de limite de temps annoncée : ce qui compte d'abord, c'est la qualité du résultat ; le temps est mesuré et pris en compte. Règles complètes : [PROTOCOL.md](PROTOCOL.md).

## Classement saison 1

Saison 1 : les agents généralistes et Claude Code. Le 28/12/2026, avant son essai, Claude Code a rejoint le programme de la saison 1 pour l'épisode 2. Cette décision remplace son affectation provisoire à la saison 2 dans le protocole initial. Les trois épreuves, les consignes et le barème restent identiques.

Modèles : chez Anthropic, on utilise la version d’Opus proposée par défaut le jour du test. Chez OpenAI, on garde **GPT-6.1 Sol, effort `medium`** pour toute la saison 1. Les harness ouverts qui acceptent officiellement un abonnement Claude ou ChatGPT suivent les mêmes réglages, avec priorité à Opus. Les autres tournent sur Kimi K3.1 Pro (effort maximum).

Saison 2 (à confirmer) : Codex et OpenCode.

<!-- LEADERBOARD:BEGIN -->
| Rang | Harness | Modèle | Note /10 | 01 | 02 | 03 | Conformité /15 | Temps (min) | Tokens | Coût équiv. API | Relances | Date |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | [Hermes Agent 1.0.2](results/hermes-agent-opus-20261211/RESULT.md) | Opus 5.5 | **8,2** | 9,0 | 8,0 | 7,5 | 15,0 | 33,0 | 7 233 396 | 7,01 $ | 0 | 2026-12-11 |
| 2 | [OpenClaw 2026.12.23](results/openclaw-sol-20261229/RESULT.md) | GPT-6.1 Sol | **7,2** | 7,0 | 8,0 | 6,5 | 15,0 | 35,6 | 5 301 615 | 1,74 $ | 0 | 2026-12-29 |
| 3 | [Claude Code 20.3155.2](results/claude-code-opus-20261228/RESULT.md) | Opus 5.5 | **7,2** | 7,0 | 7,0 | 7,5 | 14,3 | 43,0 | 27 444 835 | 7,92 $ | 1 | 2026-12-28 |
<!-- LEADERBOARD:END -->

Note /10 = moyenne des notes de David sur les 3 tâches. Conformité = points de la grille cochés (sur 15). Le coût équivalent API est ce que les tokens auraient coûté au prix public : ce n'est pas le coût réel d'un abonnement.

Les deux essais Opus 5.5 utilisent le même [barème](pricing.json). Le relevé d’Hermes Agent distingue les écritures de cache, incluses dans son coût. Celui de Claude Code ne les détaille pas : son estimation compte le cache déclaré au tarif de lecture. Les deux montants ne sont donc pas directement comparables.

Ce classement est généré par `scripts/update_leaderboard.py` à partir de `results/`. Il n'est jamais modifié à la main.

## Refaire le test

1. Une session macOS dédiée, sans tes comptes : voir [env/README.md](env/README.md).
2. `scripts/prepare_workspace.sh 01` (puis 02, 03) depuis ta session principale, puis copie dans la session de test.
3. Coller le prompt de la tâche, tel quel.
4. Remplir [results/TEMPLATE.md](results/TEMPLATE.md) et ouvrir une pull request.

## Transparence

David enseigne Hermes Agent sur [Kavyro](https://kavyro.com) et l'utilise tous les jours. Hermes Agent passe exactement le même protocole que les autres. Les corrigés sont privés pendant la saison pour que les harness ne puissent pas les trouver en ligne ; leur empreinte est publiée d'avance dans le protocole.

Les entreprises, personnes et données de ce dépôt sont fictives.

## Licence

Code : MIT. Données, prompts et textes : CC BY 4.0. Vidéo source de la tâche 03 : tous droits réservés, fournie pour le benchmark uniquement.
