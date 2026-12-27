# Servidor de internet

Elegido por Matías (2026-12-27): un servidor pagado en Santiago (Vultr, 2 GB, US$10 al mes) para que un amigo entre con un enlace, sin Hamachi ni el PC de Matías. **Todavía no está creado.** El instalador se probó en un Ubuntu 24.04 limpio; el certificado y el atraso reales, no.

## Crearlo (una vez)
1. En Vultr: *Deploy* → *Shared CPU* → **Santiago** → **Ubuntu 24.04 x64** → el plan de **1 vCPU y 2 GB**. Sin respaldos automáticos: ahí no se guarda ninguna partida.
2. En *Additional Features* marcar **Enable Cloud-Init User-Data** y pegar esto, cambiando la clave por una propia (8 o más letras sin tildes ni ñ, números, `-` o `_`):
   ```
   #!/bin/bash
   export CLAVE='cambia-esto'
   curl -fsSL https://raw.githubusercontent.com/nctmsouza-ctrl/metrorun/main/tools/servidor/instalar.sh | bash
   ```
3. *Deploy Now*. Demora unos minutos en quedar listo.
4. Abrir una vez `https://LA-IP/#clave=LA-CLAVE`. Ese navegador queda como anfitrión y la clave se borra de la dirección.
5. Nueva partida → **Copiar invitación**. El enlace es siempre el mismo.

## Cómo funciona
- `ENLACE`, `CLAVE` y `CODIGO` (`/etc/metrorun.env`) encienden este modo en `server.js` y `sim/partidas.js`: solo crea partidas quien tiene la clave, su sala lleva siempre el mismo código y cada dirección tiene 20 fallos cada 10 minutos. Prueba: `node tests/servidor-fijo.js`.
- La partida sigue guardada en el navegador del anfitrión, por dirección: la del PC no aparece sola en el servidor. El personaje pasa con Personajes → Guardar en un archivo; la partida (misiones, alijo) todavía no tiene cómo pasar.
- Caddy pone el https con un certificado para la IP (6 días, se renueva solo). Con un dominio: `export DOMINIO='…'` antes de instalar.
- Cada 10 minutos, si `main` cambió y no hay nadie conectado, se actualiza solo (`tools/servidor/actualizar.sh`).
- **Voces y sonidos:** no están en GitHub, así que el servidor sale sin ellos hasta copiarlos a `/opt/metrorun/modelos/` (`voces`, `sonidos`, `sonidos-eleven`, `radio`). Pide el sí de Matías.
- Las fallas del juego quedan en `/var/lib/metrorun/fallas.log`. Un corte breve no saca a nadie: probado con Caddy, cortándolo y volviendo.
- Si algo falla: `journalctl -u metrorun -u caddy` y `/var/log/cloud-init-output.log`, desde la consola de Vultr.
