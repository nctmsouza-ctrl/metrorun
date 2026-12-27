#!/bin/bash
# Pone el servidor al día con GitHub si no hay nadie conectado (lo llama metrorun-actualizar.timer, ver instalar.sh). Los audios copiados a mano no están en git y se quedan.
set -euo pipefail
cd /opt/metrorun; G="sudo -u metrorun env HOME=/var/lib/metrorun"
$G git fetch -q --depth 1 origin "${RAMA:-main}"
[[ $($G git rev-parse HEAD) != $($G git rev-parse FETCH_HEAD) ]] || exit 0
# si el juego no contesta, no hay a quién cortar: se actualiza igual, que puede ser lo que lo arregle
N=$(curl -fsS -m 5 "http://127.0.0.1:${PORT:-3000}/estado" | grep -o '[0-9]\+' || echo 0)
[[ $N == 0 ]] || { echo "Hay $N conectados: se actualiza después."; exit 0; }
ANTES=$(sha1sum package-lock.json)
$G git reset -q --hard FETCH_HEAD
[[ $(sha1sum package-lock.json) == "$ANTES" ]] || $G npm ci --omit=dev --no-audit --no-fund
$G git gc -q --prune=now || true
systemctl restart metrorun
echo "Al día: $($G git log -1 --format='%h %s')"
