#!/bin/bash
# Instala Metrorunners en un servidor nuevo (Ubuntu 24.04, 2 GB) y lo deja con https, prendido siempre y al día con main.
# Se pega al crear el servidor (docs/servidor.md) o se corre como root:  CLAVE='…' bash instalar.sh
# CLAVE: la de quien crea partidas (8 o más letras, números, - o _). DOMINIO: opcional; sin él va con la IP.
set -euo pipefail
RAMA=${RAMA:-main} REPO=${REPO:-https://github.com/nctmsouza-ctrl/metrorun.git} DIR=/opt/metrorun NODE=22.24.0 CADDY=2.11.2
[[ ${CLAVE:-} =~ ^[A-Za-z0-9_-]{8,}$ ]] || { echo "Falta CLAVE: 8 o más letras (sin tildes ni ñ), números, guion o guion bajo."; exit 1; }
[[ $(uname -m) == x86_64 ]] || { echo "Este instalador es para x86_64."; exit 1; }
export DEBIAN_FRONTEND=noninteractive HOME=/root
apt-get update -q && apt-get install -yq git curl xz-utils ca-certificates

# 2 GB de respaldo de memoria, por si algo crece
if [[ ! -e /swapfile ]] && ! swapon --show | grep -q .; then fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile && echo '/swapfile none swap sw 0 0' >> /etc/fstab; fi

T=$(mktemp -d); cd "$T"
curl -fsSLO "https://nodejs.org/dist/v$NODE/node-v$NODE-linux-x64.tar.xz"
curl -fsSL "https://nodejs.org/dist/v$NODE/SHASUMS256.txt" | grep " node-v$NODE-linux-x64.tar.xz$" | sha256sum -c -
tar -xJf "node-v$NODE-linux-x64.tar.xz" -C /usr/local --strip-components=1 --no-same-owner
A=caddy_${CADDY}_linux_amd64.tar.gz B=https://github.com/caddyserver/caddy/releases/download/v$CADDY
curl -fsSLO "$B/$A"; curl -fsSL "$B/caddy_${CADDY}_checksums.txt" | grep " $A$" | sha512sum -c -
tar -xzf "$A" caddy && install -m 755 caddy /usr/local/bin/caddy
cd /; rm -rf "$T"

id metrorun &>/dev/null || useradd --system --create-home --home-dir /var/lib/metrorun --shell /usr/sbin/nologin metrorun
id caddy &>/dev/null || useradd --system --create-home --home-dir /var/lib/caddy --shell /usr/sbin/nologin caddy
[[ -d $DIR/.git ]] || { install -d -o metrorun -g metrorun "$DIR"; sudo -u metrorun git clone -q --depth 1 --branch "$RAMA" "$REPO" "$DIR"; }
cd "$DIR"; sudo -u metrorun env HOME=/var/lib/metrorun npm ci --omit=dev --no-audit --no-fund

# la dirección: el dominio, o la IP pública (certificado de 6 días que Caddy renueva solo)
IP=${IP:-$(curl -fsS -m 5 http://169.254.169.254/v1/interfaces/0/ipv4/address || curl -fsS4 -m 10 https://api.ipify.org)}
SITIO=${DOMINIO:-$IP}
CODIGO=$(sed -n 's/^CODIGO=//p' /etc/metrorun.env 2>/dev/null || true)
[[ $CODIGO ]] || CODIGO=$(node -e 'const l="ABCDEFGHJKMNPQRSTUVWXYZ23456789",{randomInt}=require("crypto");console.log(Array.from({length:4},()=>l[randomInt(l.length)]).join(""))')
umask 077
printf 'PORT=3000\nENLACE=https://%s\nCLAVE=%s\nCODIGO=%s\nRAMA=%s\n' "$SITIO" "$CLAVE" "$CODIGO" "$RAMA" > /etc/metrorun.env
umask 022; install -d /etc/caddy
if [[ ${DOMINIO:-} ]]; then printf '%s {\n\treverse_proxy 127.0.0.1:3000\n}\n' "$DOMINIO"
else printf '{\n\tdefault_sni %s\n}\nhttps://%s {\n\ttls {\n\t\tissuer acme {\n\t\t\tprofile shortlived\n\t\t}\n\t}\n\treverse_proxy 127.0.0.1:3000\n}\n' "$IP" "$IP"; fi > /etc/caddy/Caddyfile

cat > /etc/systemd/system/metrorun.service <<U
[Unit]
Description=Metrorunners
After=network-online.target
Wants=network-online.target
[Service]
User=metrorun
WorkingDirectory=$DIR
EnvironmentFile=/etc/metrorun.env
# con ProtectSystem no puede escribir en su carpeta: el registro de fallas va aquí
Environment=FALLAS_LOG=/var/lib/metrorun/fallas.log
StateDirectory=metrorun
ExecStart=/usr/local/bin/node server.js
Restart=always
RestartSec=2
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
[Install]
WantedBy=multi-user.target
U
cat > /etc/systemd/system/caddy.service <<U
[Unit]
Description=Caddy (https de Metrorunners)
After=network-online.target
Wants=network-online.target
[Service]
User=caddy
Environment=HOME=/var/lib/caddy
ExecStart=/usr/local/bin/caddy run --config /etc/caddy/Caddyfile
Restart=always
RestartSec=5
AmbientCapabilities=CAP_NET_BIND_SERVICE
LimitNOFILE=65536
NoNewPrivileges=yes
ProtectSystem=full
PrivateTmp=yes
[Install]
WantedBy=multi-user.target
U
# cada 10 minutos: si main cambió y no hay nadie conectado, se pone al día
install -m 755 "$DIR/tools/servidor/actualizar.sh" /usr/local/bin/metrorun-actualizar
cat > /etc/systemd/system/metrorun-actualizar.service <<U
[Unit]
Description=Metrorunners al día con GitHub
[Service]
Type=oneshot
EnvironmentFile=/etc/metrorun.env
ExecStart=/usr/local/bin/metrorun-actualizar
U
cat > /etc/systemd/system/metrorun-actualizar.timer <<U
[Unit]
Description=Metrorunners al día con GitHub
[Timer]
OnBootSec=10min
OnUnitActiveSec=10min
[Install]
WantedBy=timers.target
U
if command -v ufw >/dev/null; then ufw allow 80/tcp; ufw allow 443/tcp; fi
systemctl daemon-reload; systemctl enable --now metrorun caddy metrorun-actualizar.timer
echo "Listo: https://$SITIO/?sala=$CODIGO"
