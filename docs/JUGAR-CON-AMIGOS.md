# Jugar con amigos

Uno de ustedes es el **anfitrión**: en su PC corre la partida. Los demás solo necesitan Chrome o Edge; **no instalan el juego**.
Si no están en la misma casa hay dos caminos: un enlace de internet (Cloudflare, lo más fácil para tu amigo) o una red privada (Hamachi o Tailscale).

Caben hasta 6 personas y se juega todo juntos: refugio, misiones, jefes, aire y botín. La partida la guarda el anfitrión; cada uno guarda su personaje.

**Antes de empezar (anfitrión):** el servidor tiene que partir con el Maipú real. En PowerShell, escribe una vez `$env:MAPA_PRUEBA="real"` en la misma ventana donde vas a usar `npm start` o `npm run tunel`; sin eso se abre un mapa viejo de pruebas. En el PC de Matías basta con `Metrorunners.bat`, que lo deja en el puerto 3001 (donde aquí dice 3000, es 3001).

## Lo más fácil: enlace de internet con Cloudflare

Solo el anfitrión instala algo, una única vez. No hace falta cuenta ni tocar el router o el firewall, y es gratis.

1. Instala el programa del túnel: `winget install --id Cloudflare.cloudflared`
2. Si hay una ventana vieja con `npm start`, ciérrala.
3. En la carpeta del juego ejecuta `npm run tunel` y espera a que diga **Túnel listo**. Deja la ventana abierta.
4. Abre http://127.0.0.1:3000, elige **Nueva partida** y tu personaje, y aprieta **Empezar**.
5. Aprieta **Copiar invitación · Cloudflare (internet)** y mándasela a tu amigo. Él abre el enlace, elige su personaje y entra.

Ten en cuenta:
- Los datos dan una vuelta por Cloudflare, así que puede sentirse más atraso que con Hamachi o Tailscale. Si molesta, usen una de esas.
- El enlace cambia cada vez que ejecutas `npm run tunel`, y deja de servir al cerrar la ventana.
- Cualquiera que tenga el enlace con el código puede entrar: mándalo solo a tus amigos, no lo publiques. Por el enlace solo se ve el juego, no el resto de tu PC, y nadie puede unirse sin el código.
- Es un servicio de prueba de Cloudflare, sin garantía de que esté siempre disponible. A veces responde que hay demasiados pedidos: espera unos 10 minutos y repite, o usen Hamachi.

Los pasos que siguen son para jugar en la misma casa o con una red privada.

## 1. Quedar en la misma red

| Dónde están | Qué usar |
|---|---|
| En la misma casa | Nada: pasa al paso 2 |
| Cada uno en su casa, hasta 5 PC | Hamachi (gratis hasta 5 PC por red, contando al anfitrión) |
| Cada uno en su casa, hasta 6 | Tailscale (gratis hasta 6 personas) |

**Hamachi**
1. Todos lo instalan desde su página oficial, https://vpn.net, abren sesión y aprietan el botón de encender.
2. El anfitrión: *Red → Crear una nueva red*. Elige un nombre y una contraseña.
3. Los amigos: *Red → Unirse a una red existente*, con ese nombre y esa contraseña.
4. Listo cuando cada uno ve a los otros en la lista con un punto verde.

**Tailscale**
1. Todos lo instalan desde https://tailscale.com/download y abren sesión, cada uno con su propia cuenta.
2. El anfitrión entra a https://login.tailscale.com/admin/machines, busca su PC y en el menú *⋯ → Share* crea un enlace de invitación para cada amigo.
3. El amigo abre ese enlace y acepta.

**ZeroTier** también sirve: el juego reconoce su dirección igual.

## 2. Crear la partida (anfitrión)

1. Si hay una ventana vieja con `npm start`, ciérrala.
2. En la carpeta del juego ejecuta `npm start` y deja esa ventana abierta.
3. Abre http://127.0.0.1:3000, elige **Nueva partida** y tu personaje, y aprieta **Empezar**.
4. Aparece el código de la sala. **Copiar invitación** copia el código y el enlace de la mejor red (Hamachi antes que la de la casa); si comparten otra, usa el **Copiar** de esa fila. Mándasela a tu amigo. Para volver a verla: Ajustes (T) → **Invitar amigos**.

Enciende Hamachi o Tailscale **antes** de crear la partida; si no, su dirección no sale en la lista.

## 3. Entrar (amigos)

Abre el enlace que te mandaron, elige tu personaje y aprieta **Entrar** (o Enter). Si ya tienes el juego abierto: **Unirse**, pega la invitación completa o solo el código, y Enter. La primera vez demora, porque baja el juego: una barra muestra cuánto falta.

## Si el amigo no logra entrar

Casi siempre es el **firewall de Windows del anfitrión**. Windows trata cada red como *Pública* o *Privada*, y Node.js (el programa que corre la partida) necesita permiso en la que se esté usando: Hamachi suele quedar como **Pública** y Tailscale como **Privada**.

1. Menú Inicio → escribe *Permitir una aplicación a través de Firewall de Windows*.
2. *Cambiar la configuración* y busca **Node.js JavaScript Runtime**.
3. Marca la columna de la red que usan (Pública para Hamachi, Privada para Tailscale). Acepta.

No apagues el firewall completo: no hace falta. Cuando dejes de jugar puedes desmarcar la casilla.

Otras causas:
- La dirección no abre ni la página: revisen que los dos aparezcan conectados en Hamachi o Tailscale.
- Dice que la versión o el mapa es distinto: el amigo tiene que entrar por el enlace, no con una copia propia del juego.
- Se ve a saltos: en Hamachi, un triángulo junto al nombre indica conexión indirecta, que es más lenta. Prueben Tailscale o cable en vez de Wi-Fi.

La partida termina cuando el anfitrión cierra la ventana de `npm start`. Pásale la dirección solo a gente de confianza.

## Tu personaje
Cada uno guarda los suyos en su navegador y vuelve con lo que ganó, juegue donde juegue. El navegador guarda por dirección: si tu amigo entró por tu enlace y después abre su propia copia, lo pasa con Personajes → Guardar en un archivo, y allá Cargar personaje de un archivo. Con el enlace de Cloudflare la dirección cambia cada vez: ahí el invitado guarda su archivo al terminar y lo carga la próxima.
