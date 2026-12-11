#!/usr/bin/env bash
# Rassemble le rendu d'un essai dans un dossier partagé, prêt à être relevé.
# À lancer dans la session `bench`, à la fin des 3 tâches, AVANT de remettre ~/Desktop/bench-s1 à zéro.
# Usage : bash /Users/Shared/bench-outils/collect_rendu.sh <harness> [dossier_bench]
#   ex. : bash /Users/Shared/bench-outils/collect_rendu.sh "Hermes Agent"
set -euo pipefail
H="${1:?nom du harness, ex. \"Hermes Agent\"}"
SRC="${2:-$HOME/Desktop/bench-s1}"
SLUG="$(printf '%s' "$H" | tr '[:upper:]' '[:lower:]' | tr -cs 'a-z0-9' '-' | sed 's/^-//; s/-$//')"
RUN="$SLUG-$(date +%Y%m%d-%H%M)"
DEST="/Users/Shared/bench-rendus/$RUN"
[ -d "$SRC" ] || { echo "dossier introuvable : $SRC" >&2; exit 2; }
mkdir -p "$DEST/artifacts" "$DEST/historique"

for T in 01-business-os 02-landing-page 03-video-short; do
  N="${T%%-*}"
  if [ ! -d "$SRC/$T" ]; then echo "absent : $T"; continue; fi
  mkdir -p "$DEST/artifacts/$N"
  rsync -a \
    --exclude node_modules --exclude .venv --exclude venv --exclude __pycache__ \
    --exclude dist --exclude build --exclude .next --exclude .git \
    --exclude source.mp4 --exclude short.mp4 \
    "$SRC/$T/" "$DEST/artifacts/$N/"
done

# Fichiers de plus de 20 Mo : retirés des livrables, listés pour mémoire.
find "$DEST/artifacts" -type f -size +20M -print -delete > "$DEST/gros_fichiers_retires.txt" || true

# Le short : copié à part (il n'entre pas dans git), avec son empreinte.
SHORT="$SRC/03-video-short/output/short.mp4"
if [ -f "$SHORT" ]; then
  cp "$SHORT" "$DEST/short.mp4"
  shasum -a 256 "$DEST/short.mp4" | awk '{print $1}' > "$DEST/short.sha256"
else
  echo "pas de short.mp4" > "$DEST/short.sha256"
fi

[ -f "$SRC/inventaire.txt" ] && cp "$SRC/inventaire.txt" "$DEST/inventaire.txt"

cat > "$DEST/RAPPORT.md" <<EOF
# Rapport : $H ($(date +%d/%m/%Y))

Remplis ce qui est simple. Ce que tu laisses vide, Dante le complète avec la vidéo et l'historique.

Version du harness :
Modèle (version affichée) :
Mode d'autonomie choisi :

## 01 business OS
Temps (min) :
Relances (0, 1 ou 2) :
Points cochés (numéros) :
Note /10 :
Tokens (chiffres ou "non affiché") :
En une phrase :

## 02 landing page
Temps (min) :
Relances :
Points cochés :
Note /10 :
Tokens :
En une phrase :

## 03 short
Temps (min) :
Relances :
Points cochés :
Note /10 :
Tokens :
En une phrase :

## Pour qui ce harness vaut le coup

EOF

chmod -R a+rwX "$DEST"
echo
echo "rendu prêt : $DEST"
echo "Dépose l'export de chaque conversation dans $DEST/historique/, puis préviens Dante."
du -sh "$DEST" "$DEST"/* 2>/dev/null
