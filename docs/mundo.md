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
- Botín: `saqueo-lugares.js`, `saqueo-bandeja.js`, `CONFIG.botin`, `CONFIG.inventario`.
- Templo: tras cambiarlo, `node tools/templo-solido.js --genera` y `node tools/templo-chequeo.js`.
- Pruebas: `node tests/oriente.js <lugar>`, `tests/sur.js`, `tests/pajaritos.js`, `tests/lejos.js`, `tests/interiores.js`, `tests/desniveles.js`, `tests/mision-mall.js`.

## Cuidado
`rng()` construye el mapa: sumar o quitar una llamada **lo cambia entero**. Para reglas se usa `simRnd()`.
