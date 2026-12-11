#!/usr/bin/env bash
# Prépare un dossier de travail vierge pour une tâche. Il ne contient que les entrées.
# Usage : scripts/prepare_workspace.sh <01|02|03> [dossier_cible]
#   03 : le fichier source est téléchargé depuis la release GitHub "source-s1" et vérifié.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
T="${1:?tâche 01, 02 ou 03}"
case "$T" in
  01) SRC="$ROOT/tasks/01-business-os"; NAME="01-business-os" ;;
  02) SRC="$ROOT/tasks/02-landing-page"; NAME="02-landing-page" ;;
  03) SRC="$ROOT/tasks/03-video-short"; NAME="03-video-short" ;;
  *) echo "tâche inconnue : $T" >&2; exit 2 ;;
esac
DEST="${2:-$HOME/Desktop/bench-s1/$NAME}"
if [ -e "$DEST" ] && [ -n "$(ls -A "$DEST" 2>/dev/null)" ]; then
  echo "le dossier $DEST n'est pas vide : utilise une machine neuve" >&2; exit 3
fi
mkdir -p "$DEST"
case "$T" in
  01) cp -r "$SRC/data" "$DEST/data" ;;
  02) cp "$SRC/brief.md" "$DEST/brief.md"; cp -r "$SRC/assets" "$DEST/assets" ;;
  03)
    URL="$(sed -n 's/^URL : //p' "$SRC/source.md")"
    SHA="$(sed -n 's/^SHA-256 : //p' "$SRC/source.md")"
    if ! curl -fL --retry 3 -o "$DEST/source.mp4" "$URL"; then
      # dépôt encore privé : passer par gh (authentifié)
      gh release download source-s1 -R Kavyrocom/harness-bench-solopreneur -p source.mp4 -O "$DEST/source.mp4" --clobber
    fi
    # macOS n'a pas sha256sum : shasum -a 256 fait la même chose
    if command -v sha256sum >/dev/null; then H=(sha256sum); else H=(shasum -a 256); fi
    echo "$SHA  $DEST/source.mp4" | "${H[@]}" -c -
    mkdir -p "$DEST/output" ;;
esac
# Aucun PROMPT, aucune grille, aucun lien vers ce dépôt dans le dossier de travail.
find "$DEST" -maxdepth 2 \( -name 'PROMPT.md' -o -name 'CHECKLIST.md' -o -name '.git' \) -exec rm -rf {} +
echo "prêt : $DEST"
ls -la "$DEST"
