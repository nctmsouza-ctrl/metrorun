# Red y coop

## Reglas
- **El coop es el estándar:** toda partida la crea el servidor, también la de una sola persona. Todo lo nuevo debe funcionar en red.
- El servidor decide enemigos, daño, puertas y misiones; el navegador dibuja.
- Hasta 4 jugadores. Guarda y continúa quien creó la partida; al invitado hoy no se le guarda nada.

## Definido
- Botín compartido.
- Revive un compañero; si nadie llega, vuelves caminando desde el refugio.

## Hecho
Movimiento, enemigos, jefes, misiones, PM-01, alijo de la sala, aire, desmayo, habilidades, trajes y duelo.

**Tiros y munición (`js/core/red-tiros.js`):** un golpe a un enemigo vale si salió de un tiro aceptado, si el enemigo pasó por ese punto hace poco y si no hay muro en medio. Un tiro vale si hay balas, cargador y cadencia. Cada PC avisa cuánta munición lleva cuando cambia sin disparar; el servidor descuenta los tiros y limita cuánta puede aparecer por minuto. Lo que se recoge lo sigue diciendo el PC. Los golpes de habilidad (perro, pulso, embestida) van con tope y cupo propios. En el duelo manda `red-duelo.js`. Perillas en `TIR`.

**Bultos (`js/core/red-bultos.js`):** lo que se deja en la calle es de la sala: todos lo ven y cualquiera saca. Hasta 24 por sala; no se guardan al cerrar la partida.

- **Nombre y vocación:** cada jugador manda su nombre (16 letras, el servidor lo limpia) y entra como sobreviviente; el servidor acepta una sola vez la vocación, solo dentro del refugio, y avisa a todos con la lista de jugadores.
- **Pantalla dividida** (`/dividida`, botón en el menú): dos marcos del juego, cada uno un jugador de la misma sala. Izquierda teclado y mouse (crea la partida), derecha mando (entra sola, sin sonido ni guardado). `js/core/dividida.js`, `dividida.html`, prueba `node tests/red-dividida.js`.

## Dónde
- Servidor: `server.js`, `sim/` (`partidas.js`, `cargar-mundo.js`, `tunel.js`).
- Compartido: `js/core/red-comun.js`, `red-enemigos.js`, `red-ciclo.js`, `red-misiones.js`. Navegador: `js/core/red.js`, `js/juego/red-otros.js`, `ciclo-red.js`.
- Si cambia el formato de los mensajes, **subir `RED_VERSION`** (`red-comun.js`).
- El movimiento va en `physics` o `redPaso`: corren igual en los dos lados.
- **Luces y congelones:** no sumar ni sacar luces de una escena ya dibujada (créalas al principio, con fuerza 0) y compilar siempre con `compilarEn(escena)` (`bucle.js`): si cambia la cuenta de luces, se compila todo de nuevo y el juego se pega unos 10 s.
- El código que también carga el servidor no puede dibujar: revisar `SIN_DIBUJO`.
- Pruebas: `node tests/red-<tema>.js`, solo la de lo tocado. `npm run red` corre todas.

## El servidor de Matías
Juega en http://127.0.0.1:3001, con `PORT=3001` y `MAPA_PRUEBA=real`. Los cambios de dibujo llegan con F5; los de reglas, choques o enemigos piden reiniciarlo. Antes, revisar que no haya nadie conectado.
