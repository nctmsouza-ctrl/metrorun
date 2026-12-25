# Mapa

El único mapa es el **Maipú real**. El viejo de grilla salió el 2026-12-24 con lo que solo vivía en él (la Torre Maipú de lujo, el edificio de vecinos, la feria y la base anterior); quedó copia en la rama `archivo/mapa-viejo`. `?prueba` abre una escena chica y plana, solo para pruebas.

Los armarios de armas y las cajas fijas van adentro de edificios que calzan con su nombre: `tests/botin-lugares.js` revisa que se llegue caminando. Una escala trancada deja libre su primer peldaño, para que quien cae al fondo pueda subir (`tests/escalas.js`).

## Hecho
- Del Templo Votivo al Estadio, a escala real: plaza y metro, Pajaritos, 5 de Abril, los dos malls, Templo, Municipalidad, Mercado, Piscina, Estadio, Instituto, universidad, Bomberos y barrios.
- Cerca de 1.400 casas, talleres y colegios se abren solos (`maipu-barrios.js`).
- Torre médica del mall grande: seis pisos, misión del generador y El Ariete.
- Niebla tóxica solo en los bordes del mapa.

## Definido
- Se entra y se sale del refugio por la **escalera del metro de la avenida**, con portón (Matías, 2026-12-21; reemplaza la escalera escondida del 19).
- Mapa libre: la misión es un ancla, no un pasillo.
- Las zonas se vacían y se rellenan lento. Lo raro está en las zonas peligrosas.
- Las 5 misiones largas ocurren en esta misma zona de Maipú.

## Estándar
- **La Plaza y el mall chico son el nivel de detalle** para todo lo nuevo: hecho a mano, medido con planos, satélite y fotos; el derrumbe va encima, sin cambiar la forma.
- Los edificios nunca cambian a una versión simple de lejos.
- Se respeta lo que se ve: si parece pared, choca; si parece puerta, se abre.

## Dónde
- Código en `js/mundo/`: `maipu-<lugar>*.js`; suelo y casas lejanas en `maipu-lejos*.js`, generado por `tools/maipu-lejos.js`. Para hacer un lugar a mano se reserva su recuadro con `LJ_SIN.push([x0,x1,z0,z1])`.
- Botín: `saqueo-lugares.js`, `botin-suelo.js`, `saqueo-bandeja.js`, `CONFIG.botin`, `CONFIG.inventario`.
- **Botín que se ve (2026-12-25, aprobado por Matías; en todo el mapa):** cada cosa está sobre un mueble vacío y se toma mirándola con E; mantener E sigue con lo demás de ese mueble. Es de todos: lo que toma uno desaparece para el resto. Hay un mueble por clase de lugar, y donde no hay muro, una lona con un jabón (`suelto`). Dónde queda cada uno: `lugarMueble` (`saqueo-lugares.js`); `tests/botin-suelo.js` revisa los 1.044. Los armarios de armas siguen con la bandeja, porque cada jugador saca la suya.
  Reglas en `botin-suelo.js` (las mismas solo y en el servidor; en red viaja solo lo cercano que cambió), dibujo en `botin-vista.js`. Modelos: `tools/blender/botin.py`, después `npm run botin`; el archivo `modelos/botin/botin.js` se pide al acercarse. Un objeto nuevo necesita su modelo en `botin.py` (`tests/botin-suelo.js` avisa si falta).
- En PM-01 no hay nada que saquear (Matías, 2026-12-25). En otras estaciones y túneles, sí.
- Templo: tras cambiarlo, `node tools/templo-solido.js --genera` y `node tools/templo-chequeo.js`.
- Pruebas: `node tests/oriente.js <lugar>`, `tests/sur.js`, `tests/pajaritos.js`, `tests/lejos.js`, `tests/interiores.js`, `tests/desniveles.js`, `tests/mision-mall.js`.

## Cuidado
`rng()` construye el mapa: sumar o quitar una llamada **lo cambia entero**. Para reglas se usa `simRnd()`.
