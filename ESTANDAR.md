# Metrorunners · Estándar de trabajo (una página)

Manda sobre cualquier otro documento del repo. Lo que Matías diga en el chat manda sobre esto.

## 1. Comunicación
- Cada encargo trae **meta medible**, **alcance** y **qué no tocar**. Si falta la meta, se propone una antes de empezar.
- Si varios hilos tocan el mismo código, cada uno en su rama, y se trae `main` justo antes de unir.
- Informe en tres líneas: **qué cambió · qué falta · cómo probarlo**. Siempre en español y sin jerga.
- Se lee `docs/INDICE.md` y el doc de la tarea. El estado vive en `ROADMAP.md` (máximo 60 líneas). `docs/archivo/` es historia: no manda.
- Si algo choca con un límite técnico, se avisa con lo que sí se puede lograr.
- Se trabaja en `main` y se sube a GitHub al terminar.
- **Calidad AA:** quien hace algo lo mira, lo juega con el bot y corrige lo peor antes de entregarlo. Las capturas sirven para eso; la última palabra la tiene Matías jugando.

## 2. Código
- Un archivo, un propósito. Archivo nuevo: máximo **600 líneas** y 40 KB. Los que ya pasan no crecen.
- Números del juego (vida, daño, tiempos, precios) solo en `js/config.js`.
- Sin código duplicado, sin archivos muertos y sin versiones "_viejo": se borra, git lo guarda. Lo que se ve en el juego no se saca sin el sí de Matías.
- Scripts clásicos con ámbito global: todo `.js` nuevo va en `index.html` en su orden. Luego `npm run mapa`.
- Azar de reglas con `simRnd()`; `rng()` solo para construir el mapa (quitar o sumar una llamada **cambia todo el mapa**).
- Cada función nueva trae su prueba corta.
- Pruebas: `npm run test:rapido` (~3 min, escena chica) en cada cambio, más la de lo tocado (`node tests/regresion.js <nombre>`; red: `npm run red`). `npm test` completo **solo en versiones grandes**.
- En pruebas nuevas, **sin esperas de tiempo fijo**: se espera una condición.
- Los fps se miden en el PC de Matías solo cuando no lo está usando (`docs/tecnico.md`). Sin marcas registradas, sin autos, sin memorial DDHH.

## 3. Visual (aprobado por Matías el 2026-12-12)
**Estilo:** materiales mate y gastados, **sin neón**; la luz viene de cinta reflectante, focos y fuego. Cruz verde, nunca roja.

| Vocación | Color | Vocación | Color |
|---|---|---|---|
| Atleta | `#d9682a` naranja | Veterinario | `#3fa5b1` petróleo |
| Ingeniero | `#d6a83c` ámbar | Grafitera | `#cf4f9f` magenta apagado |
| Médica | `#4fae80` verde | Cantante | `#a77bd0` lila |

| Objeto | Triángulos (tope) | Textura (tope) | Peso `.glb` |
|---|---|---|---|
| Personaje sin traje | 25.000 (32.000 con la cabeza de cerca, `cabeza.js`) | 2048 | 3 MB |
| Traje (se suma al personaje) | 25.000 | 2048 | 3 MB |
| Jefe | 40.000 | 2048 | 3 MB |
| Pesadilla común | 42.000 | 2048 | 3 MB |
| Manos (1.ª persona) | 5.000 | 1024 | 0,8 MB |
| Perro | 12.000 | 1024 | 1 MB |
| Arma | 22.000 | 2048 larga, 1024 chica | 1,8 MB |
| Objeto grande / escombro | 8.000 | 1024 | 0,8 MB |
| Objeto chico | 2.000 | 512 | 0,2 MB |

Topes de personajes y criaturas puestos al día el 2026-12-24 con lo que ya hay en el juego. Tres los pasan: La Camilla (63.000 y 3,5 MB), Rubén (45.000) y El Tendido (104.000 en dos mallas, 42.000 y 21.000 de lejos; 4096 y 10 MB, 5,1 MB empaquetado): mide 9 m y se le mira de cerca.

- **Nombres** (minúsculas, sin espacios ni tildes): `p_<vocación>`, `m_<vocación>`, `a_<arma>`, `prop_<nombre>` en `modelos/`; imágenes en `img/<tipo>/`.
- **Ropa que flota:** cadenas de huesos hechas con `cuelga()` (`tools/blender/trajes/piezas.py`). El **comienzo del nombre** dice qué tela es: `capa`, `abrigo`, `poncho`, `cinta`, `panuelo`, `delantal` (peso y viento en `CONFIG.trajes.telas`, no en el modelo). Otro nombre (`cadena`, `gancho`…) usa los números del modelo.
  - Paño ancho: varias cadenas de igual largo con una letra en orden de borde a borde (`abrigoa`, `abrigob`, `abrigoc`); si da la vuelta, se cierra solo. Dos paños iguales: número antes de la letra (`cinta1a`, `cinta2a`).
  - 3 a 5 huesos por cadena, una fila de vértices cada 4 cm o menos, la de arriba 100 % en el hueso padre. Se modela en reposo, sin viento y a 1 cm o más del cuerpo y la mochila. La onda del ruedo la pone el juego.
- **LOD obligatorio** en todo lo que se repite o se ve a más de 40 m, menos los edificios: nunca cambian a una versión simple (Matías, 2026-12-15).
- **Carga:** `modelos/modelos.js` máximo **26 MB** (hoy 25,0; subido el 2026-12-25 por las armas nuevas; lo revisa `tests/modelos.js`; los `.glb` no se achican a mano: `npm run modelos` los comprime y les hace las versiones livianas). Los amigos bajan todo esto al entrar: cada mega se nota.
- **Fluidez:** meta 60 fps a 2560×1440 (RTX 4060), juzgada por Matías jugando. Si falta, se busca la causa; no se bajan los gráficos. Lo medido: `docs/tecnico.md`.

## 4. Terminado significa
1. Cumple la meta medible.
2. Pasa `test:rapido` y la prueba de lo tocado, sin errores de consola.
3. Si es visual: se ve bien en 2K, respeta los topes de la sección 3 y colisiona como se ve.
4. No deja restos (código, archivos, cabeceras o ramas sin uso).
5. Doc del tema y `ROADMAP.md` al día, y commit que diga qué IA lo hizo.
