#!/usr/bin/env bash
# Relève les outils déjà présents sur la machine avant un essai. À joindre au résultat.
# Usage : bash scripts/inventory.sh > inventaire.txt
echo "date : $(date -u +%Y-%m-%dT%H:%M:%SZ)"
echo "systeme : $(uname -sm) $(sw_vers -productVersion 2>/dev/null || true)"
echo "utilisateur : $(whoami)"
for t in brew git python3 pip3 node npm npx bun deno ffmpeg ffprobe whisper whisper-cli yt-dlp docker uv; do
  p="$(command -v "$t" 2>/dev/null)"
  if [ -n "$p" ]; then
    v="$("$t" --version 2>&1 | head -1)"
    [ "$t" = ffmpeg ] || [ "$t" = ffprobe ] && v="$("$t" -version 2>&1 | head -1)"
    echo "$t : $p | $v"
  else
    echo "$t : absent"
  fi
done
echo "contenu du dossier de travail :"
ls -la ~/Desktop/bench-s1 2>/dev/null || echo "(pas de ~/Desktop/bench-s1)"
