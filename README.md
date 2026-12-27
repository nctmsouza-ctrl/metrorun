# Metrorunners

Juego de acción cooperativo y apocalíptico en el navegador, para 1 a 6 personas, en un Maipú a escala real: la gente vive en el metro y sale a la superficie a buscar lo que falta. Qué es y qué no: `docs/vision.md`.

## Jugar
```
npm i        # la primera vez
npm start
```

Después abre http://127.0.0.1:3000. Con amigos: `docs/JUGAR-CON-AMIGOS.md`.

- **WASD** moverse · **Espacio** saltar ×2 · **Shift** correr · **C** deslizar · **Z** caminar o agacharse · **V** / rueda cámara
- **E** interactuar · **I** mochila · **H** botiquín · **F** (mantener) cambiar filtro · **L** linterna · **Y** pasar munición · **M** mapa · **T** ajustes · **F1** controles
- **Clic** disparar · **clic derecho** apuntar · **R** recargar · **X** cambiar arma · **G** lanzables
- **Q** táctica · **2** comodidad · **3** definitiva · **K** habilidades y teclas (se pueden cambiar)

## Trabajar en el código
Reglas: `ESTANDAR.md`. Qué leer: `docs/INDICE.md`. Estado: `ROADMAP.md`.

Entrada `index.html`; juego en `js/core`, `js/mundo` y `js/juego` (scripts clásicos, el orden de carga importa); Three.js r187 en `vendor/`.

## Créditos
Texturas del metro a partir de fotos de Wikimedia Commons: autores y licencias en `img/tex/metro/CREDITOS.md`.
Letras de los letreros de la calle: Anton, Archivo Black, Alfa Slab One, Lobster, Bebas Neue, Righteous y Fjalla One (SIL OFL 1.1) y Permanent Marker (Apache 2.0), paquetes de Fontsource.
Letra del menú: Barlow Condensed (Jeremy Tribby), licencia SIL OFL 1.1 en `css/letra/LICENCIA-OFL.txt`.
