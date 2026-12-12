# Jugar con amigos

Uno de ustedes es el **anfitrión**: en su PC corre la partida. Los demás solo necesitan Chrome o Edge; **no instalan el juego**.
Si no están en la misma casa, todos necesitan además un programa que los junte en una red privada: Hamachi o Tailscale.

Por ahora, en compañía se puede recorrer Maipú, verse y usar los ascensores. Los enemigos, las habilidades y el refugio todavía son solo del modo solitario.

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
3. Abre http://127.0.0.1:3000, elige **Crear partida** y tu vocación.
4. Aparece la lista de direcciones. Aprieta **Copiar** en la de la red que comparten (Hamachi, Tailscale o Red local) y mándasela a tu amigo. Para volver a verla: Ajustes (T) → **Invitar amigos**.

Enciende Hamachi o Tailscale **antes** de crear la partida; si no, su dirección no sale en la lista.

## 3. Entrar (amigos)

Abre el enlace que te mandaron, elige tu vocación y aprieta **Entrar**. La primera vez puede demorar un poco, porque baja el juego.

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
