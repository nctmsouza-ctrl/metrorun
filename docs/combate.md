# Armas y combate

## Hecho
- **Quedan 14 armas (Matías, 2026-12-25; por jugar)**, todas con modelo nuevo. El arma baja viene con el traje; la de medio o alto calibre es del personaje (`voc` en `CONFIG.armas`, `CONFIG.trajes.arma`).
  - Del traje: Atleta subfusil 9 mm, Ingeniero clavadora, Médica pistola 9 mm, Veterinario carabina .22, Grafitera y Músico revólver .38.
  - Del personaje: Atleta ballesta, Ingeniero, Grafitera y Músico escopeta de bombeo, Médica fusil 5,56, Veterinario cerrojo .308.
  - Fierros: tubo, machete, hacha. Lanzables: molotov y bengala.
  - Salieron once. Quien las tenía guardadas recibe la que las reemplaza (`CONFIG.cosasViejas`). El dardo de la Médica es habilidad, no arma (`DARDO` en `armas.js`).
- **Chaleco:** hay uno solo (`vest`): quita 6 de daño por golpe y pesa 3 kg. El de placas que alguien tenga guardado pasa a ser este; si tenía los dos en la mochila, el de más queda en chatarra.
- Retroceso calculado según cartucho y peso. Cada arma usa su propia munición.
- **Sensación de armas (por jugar, 2026-12-20):** daño parejo por cartucho (`CONFIG.armas`), patrón de retroceso propio y fijo por arma (`CONFIG.retroceso.patron`; agachado patea 25 % menos), recarga en pasos que suenan y se ven a la vez (`pasos`), miras alineadas al apuntar en primera persona y marcas de bala que se borran a los 45 s. Los demás jugadores todavía no ven tu recarga ni oyen tu silenciador.
- **Peso del combate (por jugar, 2026-12-24):** al recibir, la vista cede, tiembla, se oscurece el borde por donde vino y suena desde ahí, todo según la parte de la vida que quitó (`js/juego/dano-vista.js`; quien golpea avisa con `danoDe(e)` antes de `hurt`). Al pegar, herir suena a carne, matar a hueso y último aliento, el cuerpo suena al caer y un golpe fuerte deja clavada a la criatura 60 ms (`js/juego/pegada-vista.js`; no cambia daño ni cadencia). Números en `CONFIG.pelea`.
- **Cuerpo a cuerpo (por jugar, 2026-12-24):** cada arma encadena sus golpes (`serie`: derecha, revés, puntazo, remate) y el último pega más. Clic derecho (LT) sostenido levanta el arma y al soltar cae un golpe cargado que a tope bota. Pega donde se mira: punto débil o cabeza. Código: `js/juego/cuerpo-cuerpo.js`; tipos de golpe y sus poses en `CONFIG.pelea.golpes`, carga en `CONFIG.pelea.carga`.
- **Balance (por jugar, 2026-12-24):** la escopeta mata de un tiro a casi todo lo chico y al Apretados hasta unos 10 m; empuja y aturde según cuántos perdigones dan. El cerrojo y la ballesta matan de un tiro; revólver, carabina, clavadora y subfusil suben. En el duelo el daño queda como estaba (`danoDuelo`). Para ver tiros y segundos por criatura: `node tools/tester/armas.js [nivel]`.
- **Arma vacía (2026-12-24):** sin balas ni reserva cambia sola a los 0,45 s, o con el clic, a la otra arma de fuego; si tampoco tiene, al fierro (`armaVacia`).
- **Munición (por jugar, 2026-12-20):** una salida rinde cerca del doble, la mochila carga más del doble y pesa menos por bala, el taller saca dos tercios más por el mismo costo, y los enemigos sueltan del calibre que más te falta. En red, **Y** le pasa munición del arma que tiene en la mano el compañero a menos de 3 m (`CONFIG.pasar`); desde la mochila se elige cuál. El servidor revisa distancia y estado, pero no que quien da la tenga: la mochila vive en cada PC. Cuentas: `node tests/municion.js`.
- **Mirar y disparar hacia arriba (por jugar, 2026-12-25):** en tercera persona la vista se trababa a 17°; ahora llega a 83°, igual que en primera. La cámara queda a ras de suelo y se acerca para que el cuerpo no tape la mira (`CONFIG.mundo.camArriba`, `orbita` en `js/core/camara.js`); tronco, cabeza y arma acompañan. Prueba: `node tests/arriba.js`.
- Aire: el filtro se gasta afuera y se rellena en PM-01.
- Al caer se queda en el suelo y un compañero lo levanta (F, E o mando); caído se arrastra.
- **Al morir (por jugar, 2026-12-23):** solo se conserva lo del bolsillo seguro, de 6 casillas (3×2, `CONFIG.inventario.bolsillo`). Lo demás, también el chaleco y las armas puestas, queda en la bolsa donde caíste (una sola: morir de nuevo borra la anterior); al recogerla vuelve a sus ranuras. El tubo, la pistola y las dos armas de la vocación no se pierden, pero vuelven sin munición de reserva. En PM-01 no hay cajas para saquear (Matías, 2026-12-25): al salir, si entre la mochila y el alijo falta lo mínimo, Rubén completa munición y una venda (`dotacion`, `CONFIG.base.dotacion`). Nivel, trajes y habilidades no se tocan. Código: `soltarBolsa` y `recogerBolsa` en `ciclo-aire.js`.
- Muerte en ragdoll, sangre y señal de tiro a la cabeza. Barra de vida solo en jefes.
- Sigilo por toques con Z. Las pisadas no las oyen los enemigos.
- **Infección por mordida (por jugar):** los golpes de las Pesadillas y las mordidas de jefes pueden infectar. Etapa 1, vista distorsionada; 2 (a los 3 min), 35 % más gasto de aire; 3 (a los 7 min), pierdes vida de a poco. En PM-01 no avanza. El antídoto (raro, en farmacias y cajas militares) la detiene 4 min; **solo la enfermería en nivel 3 la cura**. Al morir vuelve a la etapa 1. La decide el servidor; se guarda con la partida.
- **Desgaste y ruido (por jugar):** cada arma aguanta un número de tiros o golpes (`CONFIG.taller.dura`; el tubo no se gasta), unas tres salidas con toda su munición (el triple o más desde el 2026-12-26: Matías sintió que se rompían a mitad de misión). Rota, la de fuego no dispara y la de golpe pega la mitad, hasta repararla en el taller desarmando otra igual o un arma rota. El silenciador baja el ruido del tiro al 35 %; de noche las Pesadillas oyen los tiros desde 1,4 veces más lejos (`CONFIG.noche.oido`).
- Duelo 1 contra 1 en bruto; las habilidades, el fuego y las granadas todavía no dañan al rival.

## Definido
- **Revivir:** lo hace un compañero. Si nadie te rescata, vuelves caminando desde el refugio.
- **Taller:** nivel 1 repara, nivel 2 hace munición con chatarra y pólvora, nivel 3 pone mejoras (mira, cargador, silenciador).
- Mochila con peso.

## Dónde
- Infección: `js/juego/infeccion.js`, `infeccion-vista.js`; números en `CONFIG.infeccion`.
- Números: `CONFIG.armas`, `retroceso`, `municion`, `efectos`, `arsenal`, `caida`, `ragdoll`, `sangre`, `duelo`.
- Código en `js/juego/`: `armas.js`, `cuerpo-cuerpo.js`, `combate.js`, `retroceso.js`, `armas-piezas.js`, `armas-recarga.js`, `efectos-tiro.js`, `efectos-impacto.js`, `lanzables.js`, `arsenal.js`, `personajes-caido.js`, `ciclo-aire.js`, `duelo-vista.js`; en `js/core/`, `red-duelo.js`.
- Modelos: `tools/blender/armas_nuevas/<arma>.py`, uno por arma, con el taller `taller_armas.py`. Orden para un arma nueva: `python tools/blender/armas_nuevas/<arma>.py modelos`, `npm run modelos a_<arma>`, dedos (`tools/manos-agarres.js` y `manos_poses.py`) e ícono (`armas_nuevas/icono.py <arma>`).
- Pruebas: `node tests/infeccion.js`, `node tests/red-infeccion.js`, `node tests/golpes.js`, `node tests/cuerpo-cuerpo.js`, `node tests/tiros.js`, `node tests/regresion.js armas armasReglas armasNuevas armasPulidas retroceso`, `node tests/red-duelo.js`.
