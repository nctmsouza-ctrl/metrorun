# Para Cline: qué falta, gustos y descartados (2026-12-31)

Léelo al proponer, diseñar o retomar algo; no hace falta en un arreglo chico. Si algo choca, vale lo más nuevo que diga Matías. La visión completa está en `vision.md`.

## Qué falta
Meta: que cada aspecto llegue a 8,5 de 10 y Matías lo apruebe jugando, sin limitarse a la primera hora. Aspectos: caras y boca al hablar, manos que tocan lo que agarran, animación de cuerpo entero, calles y árboles de cerca, combate y jefes solo y de a dos, misiones que se entienden sin explicación, ganas de volver, voces y sonido, cero errores, fluidez sin tirones y entrar con un enlace. Lo hecho y lo que espera a Matías: `ROADMAP.md`.

## Cambio sin subir a GitHub
Las armas de los trajes, las grandes y la pistola se guardan en el alijo o se sueltan; el tubo se queda siempre. Falta probar cambiarse de traje con el arma guardada. Archivos: `js/backpack.js`, `js/juego/{ciclo-aire,hud,trajes-progreso,vocacion-ruben}.js`, `tests/{inventario,vestidor}.js`, `docs/{MAPA,combate,personajes}.md`. Copia: `Documents\metrorun-respaldo-2026-12-31\armas-en-alijos-sin-subir.patch`.

## Trabajo a medias en ramas de GitHub (`origin/claude/…`)
Ninguna está en `main`. Mírala con `git diff --stat main...origin/claude/RAMA` y únela solo si Matías lo pide.

| Rama | Qué tiene |
|---|---|
| `fluidez-ronda9` | la calle se arma en cinco tramos y el menú no queda pegado |
| `diag-negro` | lo anterior y `tests/diag-negro.js`, que mide el negro de la intro; solo para medir |
| `misiones-variadas` | «Último turno»: zapata, barretas y cabina, sin terminar |
| `animacion-v4` | correr hacia atrás derecho y cambiar de lado apuntando, sin probar |
| `combate-sonido` | estela de la bala más fina, sin probar |
| `calles-ronda51` | maniquíes, ropa botada, lona y letrero, sin terminar de probar |
| `ganas-ronda-59` | lata en la mano de quien despide, sin probar |
| `mano-derecha` | audífono, micrófono y filtros redondos; falta la prueba `trajes` |
| `cuerpos-ronda-24` | pantalón y calcetas de la atleta, sin probar; choca con `main` |
| `menu-y-pantalla` | menú y paneles de misión, del 24 de diciembre; choca con `main` |

Las demás `diag-*`, `fluidez-*`, `tirones` y `calles-ronda*` son mediciones o rondas viejas.

Esta carpeta guarda el historial desde el 28 de diciembre de 2026. `menu-y-pantalla` y las ramas viejas no están aquí: se miran en `Documents\metrorun-respaldo-2026-12-31\historial-completo`. No corras `git fetch --unshallow`: vuelve a bajar los 2 GB.

## Gusto
- Salidas de 10 a 15 minutos con objetivo claro. Difícil, pero justo. La noche da miedo.
- Volver a PM-01 da adrenalina, culpa e incertidumbre: lo que se decide repercute en la gente.
- Las Pesadillas no reconocen a nadie: solo repiten lo pendiente. «Horror bello», sin gritos agudos. Cara a la vista solo en las humanas; nunca objetos por cabeza.
- Combate a distancia, con alternativa cuerpo a cuerpo; esconderse sirve. El error de uno no perjudica a todos.
- Personajes robustos, jugadores con la cara tapada. Nada infantil, de plasticina ni copiado de otro juego.
- Gente chilena, con vida propia y sin clichés. Humor negro solo en Rubén. Catalina es profesional y seria.
- Letreros con el rubro real y nombre inventado. Se dice «Músico» o «Música», nunca «cantante».
- Le molesta: caminar o correr raro, manos y caras falsas, fallas visuales, falta de detalle, lo repetitivo.
- Para mostrarle un diseño: imágenes del modelo real, no dibujos planos.

## Descartado: no volver a proponer
- **Criaturas:** Tosedora, Remezón, Reja, El Recorrido. **Misiones:** la de La Hora Punta (queda como jefa) y la de la feria.
- **Gente y base:** Rosa, Elba, Lalo, el huerto, la familia de Elisa; aire y energía como sala.
- **Historia:** la niebla, «La última línea», video en la intro, RCP, las frases del café y de la apnea.
- **Herramientas:** Tripo, Meshy, Hunyuan, Mixamo, captura de movimiento propia, audios de Rubén grabados por Matías, bots que juegan. Los modelos se hacen con scripts de Blender (`tools/blender/`); ElevenLabs, solo voces y sonidos.
- **Juego:** clases o ramas nuevas, ritmo musical, barricada del ingeniero, y las habilidades cable pelado, chorro, bomba de pintura y acople.
- **Acabado:** animaciones a medias, afirmar una cortina con la espalda, golpes que suenan sin nadie golpeando, objetos que aparecen de golpe, versiones livianas de edificios, calidad baja.
- **En pausa, no insistir:** La Inauguración, los jefes del Templo y el duelo.
