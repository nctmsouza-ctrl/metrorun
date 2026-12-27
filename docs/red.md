# Red y coop

## Reglas
- **El coop es el estándar:** toda partida la crea el servidor, también la de una sola persona. Todo lo nuevo debe funcionar en red.
- El servidor decide enemigos, daño, puertas y misiones; el navegador dibuja.
- Hasta 6 jugadores (`CONFIG.jugador.maxJugadores`). La partida la guarda y continúa quien la creó; el personaje es de cada uno y se le guarda siempre.

## Definido
- Botín compartido.
- Revive un compañero; si nadie llega, vuelves caminando desde el refugio.

## Hecho
**Personaje propio (`js/juego/personajes-guardados.js`, 2026-12-22, elegido por Matías):** cada persona guarda hasta 6 personajes en su navegador (`cv_pjs`) y entra con cualquiera a su partida o a la de otro.
- Van con él: nombre, vocación, nivel, trajes (cada uno con su nivel y sus colores), mujer u hombre, mochila, desgaste y mejoras de armas, repuestos de aire e infección. Se quedan con la partida (`cv_gs_v1`): refugio, alijo, misiones y mochila perdida.
- `PJ.en` es con quién se juega; vacío (duelo, `?jefe`, `?mision`, `?intro`, mitad del mando) no se guarda nada. En el duelo todos van en nivel 1.
- El navegador guarda por dirección (`localhost:3001` y la IP de Hamachi son distintas): para pasar de una a otra, Personajes → Guardar en un archivo.
- Editar el archivo permite trampas: el servidor solo limita lo imposible (nivel, trajes, mejoras, munición).

Movimiento, enemigos, jefes, misiones, PM-01, alijo de la sala, aire, desmayo, habilidades, trajes y duelo.

**Tiros y munición (`js/core/red-tiros.js`):** un golpe a un enemigo vale si salió de un tiro aceptado, si el enemigo pasó por ese punto hace poco y si no hay muro en medio. Un tiro vale si hay balas, cargador y cadencia. Cada PC avisa cuánta munición lleva cuando cambia sin disparar; el servidor descuenta los tiros y limita cuánta puede aparecer por minuto. Lo que se recoge lo sigue diciendo el PC. Los golpes de habilidad (perro, pulso, embestida) van con tope y cupo propios. En el duelo manda `red-duelo.js`. Perillas en `TIR`.

**Golpes recibidos (`e.le`, `js/juego/dano-vista.js`):** `[quién, clase, x, y, z, encima, fuerza]` por cada golpe de una criatura, en el mismo mensaje que la vida. Un `hurt` nuevo no tiene que hacer nada más que llamar antes a `danoDe`.

**Gestos (`js/juego/red-gestos.js`):** golpes, lanzamientos, curas, recargas, gestos de las habilidades, armas colgadas y la mano apoyada en lo que se usa, de los demás. Cada PC avisa solo cuando algo empieza o se corta (`m.k`), el servidor lo reparte (`e.k2`) y se dibuja con las mismas funciones del cuerpo propio. Es solo vista: no toca daño ni munición. Prueba: `tests/red-gestos.js`.

**Bultos (`js/core/red-bultos.js`):** lo que se deja en la calle es de la sala: todos lo ven y cualquiera saca. Hasta 24 por sala; no se guardan al cerrar la partida.

- **Nombre y vocación:** cada jugador manda su nombre (16 letras, el servidor lo limpia) y entra como sobreviviente; el servidor acepta cambiar de traje (`m.o`) solo dentro del refugio y fuera de un duelo (`trajeCambia`), lleva el nivel de cada uno y avisa a todos con la lista de jugadores.
- **Pantalla dividida** (`/dividida`, botón en el menú): dos marcos del juego, cada uno un jugador de la misma sala. Izquierda teclado y mouse (crea la partida), derecha mando (entra sola, sin sonido ni guardado). `js/core/dividida.js`, `dividida.html`, prueba `node tests/red-dividida.js`. Cada marco sabe su lado por `window.name`, así que no lo pierde al recargar (volver al menú con `divInicio()`, nunca a `/`), y los menús del lado del mando no toman el foco del teclado.
- «Lo pendiente» (2026-12-24): `mis.pend` va en la foto de misiones y lo cerrado en `alijo.pend`; el servidor decide y paga a todos. Desde la versión 115 viaja también quién lo lleva (`j`) y el estado del modo (`k`, sin lo que empieza con `_`). La racha (`sal`) viaja con el personaje: la lleva cada PC y no afecta a los demás (`tests/red-pendientes.js`).
- Encargos (versión 125): `mis.enca` lleva uno por quien pide, `{n,f,k}`, igual que lo pendiente; los cumplidos van en `alijo.enc`. Lo pide y lo entrega cualquiera, y el servidor paga a todos (`tests/red-encargos.js`).

## Dónde
- Servidor: `server.js`, `sim/` (`partidas.js`, `cargar-mundo.js`, `tunel.js`).
- Compartido: `js/core/red-comun.js`, `red-enemigos.js`, `red-ciclo.js`, `red-misiones.js`. Navegador: `js/core/red.js`, `js/juego/red-otros.js`, `ciclo-red.js`.
- Si cambia el formato de los mensajes, **subir `RED_VERSION`** (`red-comun.js`).
- El servidor manda la XP total que te lleva cada vez que cambia (`n`, `redXP` en `red.js`). Si algo se contó en un solo lado, manda la suya: los dos niveles no se separan.
- El movimiento va en `physics` o `redPaso`: corren igual en los dos lados.
- **Luces y congelones:** no sumar ni sacar luces de una escena ya dibujada (créalas al principio, con fuerza 0) y compilar siempre con `programas(o)` o `prepara(o)` (`preparar.js`): si cambia la cuenta de luces, se compila todo de nuevo y el juego se pega unos 10 s.
- El código que también carga el servidor no puede dibujar: revisar `SIN_DIBUJO`.
- Pruebas: `node tests/red-<tema>.js`, solo la de lo tocado. `npm run red` corre todas.

## Cómo baja el juego un amigo (`sim/entrega.js`)
- La primera vez son unos 36 MB hasta el menú (modelos 19, texturas 16) y unos 74 ya jugando, sin contar voces (medido el 2026-12-27). El menú no aparece hasta que responde: antes de eso, barra de carga (`#carga`, index.html).
- Los jefes de la intro (28 MB) se piden cuando el personaje elegido ya se ve (`vistaPrevia.alVer`): antes bajaban a la vez y con 20 Mbps su último archivo llegaba 17 s más tarde.
- `modelos.js` va en pedazos con `?v=`, y el juego en unas 30 partes (`js/parte-N.js`, las arma `server.js`): el navegador los guarda y un F5 no los baja de nuevo. Entre una parte y otra la página respira, así que lo que demora al cargar va en su propio archivo (`js/mundo/ensambla-*.js`).
- No volver a poner `no-store` en los archivos del juego: por Hamachi cada recarga bajaba todo otra vez.

## El servidor de Matías
Juega en http://127.0.0.1:3001, con `PORT=3001`. Los cambios de dibujo llegan con F5; los de reglas, choques o enemigos piden reiniciarlo. Antes, revisar que no haya nadie conectado.
