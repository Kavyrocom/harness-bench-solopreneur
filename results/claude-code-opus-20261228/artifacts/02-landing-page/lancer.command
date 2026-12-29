#!/bin/bash
# Double-clique sur ce fichier pour lancer la landing page.
cd "$(dirname "$0")" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/.volta/bin:$PATH"
[ -s "$HOME/.nvm/nvm.sh" ] && . "$HOME/.nvm/nvm.sh"
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js n'est pas installé sur ce Mac."
  echo "Installe la version LTS depuis https://nodejs.org (fichier .pkg), puis relance ce fichier."
  read -r -p "Appuie sur Entrée pour fermer."; exit 1
fi
V=$(node -p "process.versions.node.split('.')[0]")
if [ "$V" -lt 18 ]; then
  echo "Node.js $(node -v) est trop ancien : il faut la version 18 ou plus (https://nodejs.org)."
  read -r -p "Appuie sur Entrée pour fermer."; exit 1
fi
( sleep 1; open "http://localhost:${PORT:-3000}" ) &
node server.js
