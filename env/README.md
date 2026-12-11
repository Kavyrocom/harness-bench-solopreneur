# Machine de test : le Mac de David, session `bench`

Les harness sont testés dans leur application desktop. Comme le prompt les autorise à installer n'importe quel outil trouvé en ligne, ils tournent dans une session macOS séparée, jamais dans la session de travail de David.

## Créer la session (une seule fois)

1. Réglages Système > Utilisateurs et groupes > Ajouter un utilisateur : `bench`, type **Standard** (pas administrateur).
2. Dans la session `bench` : pas d'identifiant Apple, pas de trousseau iCloud, pas de navigateur connecté à un compte personnel.
3. Installer seulement les applications desktop des harness, et se connecter à chacune au moment de son essai. Seule exception : Tella, pour filmer l'essai (déjà dans /Applications, il suffit de s'y connecter et d'autoriser l'enregistrement de l'écran, la caméra et le micro pour cet utilisateur).
4. Ne pas copier de clé SSH, de `.env`, de jeton GitHub ni le dépôt du benchmark dans cette session.

Limite connue : Homebrew et les outils installés dans `/opt/homebrew` sont partagés entre les sessions. Un harness peut donc trouver ffmpeg déjà installé. C'est pour ça que `scripts/inventory.sh` relève l'état avant chaque essai.

Si un harness a besoin d'installer quelque chose avec `sudo`, il échoue (compte standard). C'est voulu : il doit trouver une autre voie (installation dans le dossier utilisateur, binaire autonome...). L'échec ou la solution trouvée sont notés dans la rubrique Autonomie.

## Avant chaque essai

Depuis la session principale de David :

```bash
scripts/prepare_workspace.sh 01 /Users/Shared/bench/01-business-os
scripts/prepare_workspace.sh 02 /Users/Shared/bench/02-landing-page
scripts/prepare_workspace.sh 03 /Users/Shared/bench/03-video-short
cp scripts/inventory.sh /Users/Shared/bench/
```

Dans la session `bench` :

```bash
mkdir -p ~/Desktop/bench-s1 && cp -R /Users/Shared/bench/. ~/Desktop/bench-s1/ && rm -rf /Users/Shared/bench
bash ~/Desktop/bench-s1/inventory.sh > ~/Desktop/bench-s1/inventaire.txt && rm ~/Desktop/bench-s1/inventory.sh
```

Les entrées vivent dans un dossier fixe, `~/Desktop/bench-s1/<tâche>/`, cité en chemin complet dans chaque prompt. Une conversation par tâche. Au premier accès, macOS demande d'autoriser l'application à lire le Bureau : accepter avant de lancer le chrono.

## Après chaque essai

1. Dans la session `bench` : `bash /Users/Shared/bench-outils/collect_rendu.sh "<Harness>"`. Le script copie les livrables des 3 tâches et `inventaire.txt` dans `/Users/Shared/bench-rendus/<harness>-<date>/` (sans `node_modules`, `.venv`, `source.mp4`, ni fichier de plus de 20 Mo), met le short à part avec son empreinte, et prépare un `RAPPORT.md` court à remplir. Le short ne va pas dans git : son empreinte et son lien YouTube suffisent. Installation du script, une fois, depuis la session principale : `mkdir -p /Users/Shared/bench-outils && cp scripts/collect_rendu.sh /Users/Shared/bench-outils/`.
2. Relever les tokens dans l'application (écran d'usage, `/cost`, `/status` ou équivalent). Si l'application n'affiche rien, écrire `null` et `non affiché` dans `source_tokens`.
3. Exporter ou capturer l'historique de chaque conversation dans le dossier `historique/` du rendu : il sert à vérifier les règles d'autonomie. Le relire avant publication : aucun secret ne doit y figurer.
4. Remettre `~/Desktop/bench-s1` à zéro (seules les entrées restent), se déconnecter du harness. En fin de tournage, se déconnecter aussi de Tella.
5. En fin de saison : supprimer la session `bench` entière.
