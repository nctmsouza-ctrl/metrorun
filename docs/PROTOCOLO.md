# Protocolo para trabajar con varias IA (antes sección 8 del ROADMAP)

> Resumen operativo en `AGENTS.md`. Este archivo es la versión larga; consúltalo solo si dudas del flujo.

Cuando se acaba la cuota de una IA, el trabajo sigue con otra. Para que eso funcione, **el proyecto debe explicarse solo**: ninguna IA recuerda conversaciones anteriores, todo lo importante tiene que estar escrito aquí.

### Archivos de arranque
| Archivo | Lo lee | Contenido |
|---|---|---|
| `AGENTS.md` | Todas las IA | **Reglas (fuente de verdad)**, ahorro de tokens, pruebas y cierre |
| `GEMINI.md` | Gemini CLI | Apunta a `AGENTS.md` |
| `CLAUDE.md` | Claude Code | Contexto técnico (mapa, arquitectura) |
| `ROADMAP.md` | Todas | Plan, decisiones, siguiente paso y notas de cierre |

Si una regla cambia, se cambia **solo en `AGENTS.md`**; los demás solo apuntan.

### Al empezar cualquier sesión (con cualquier IA)
> "Lee `AGENTS.md` y `ROADMAP.md`. Haz el **siguiente paso exacto** y nada más. Al terminar, deja la nota de cierre en la sección 10 y actualiza el siguiente paso."

### Al terminar cualquier sesión: nota de cierre (pegar en la sección 10)
```
### AAAA-MM-DD · <Claude / Gemini / otra>
Hecho: …
Verificado: npm run check ✔/✘ · consola sin errores ✔/✘ · fotos revisadas ✔/✘
No probado: …
Siguiente paso exacto: …
```

### Reglas para que el relevo no rompa nada
- **Commit al final de cada sesión**, con un mensaje que diga qué IA lo hizo. Si la siguiente IA rompe algo, se vuelve atrás con git.
- **Una sesión = un paso** del checklist. Nunca dejar `index.html` (o los módulos) a medio editar.
- **Verificar siempre igual**, sin importar la IA: `npm run check`, sin errores de consola, fotos con `tests/` o `prototipos/foto.js`.
- Las decisiones tomadas (sección 12) **no se reabren** sin preguntarte. Una IA nueva no debe "mejorar" el estilo por su cuenta.
- Pedir trabajo **nombrando el archivo** (sobre todo tras dividir en módulos): la IA lee menos y se equivoca menos.

### Qué IA para qué (sugerencia)
- **Diseñar sistemas nuevos** (escenas, estado, plantilla de estación): el modelo más potente disponible.
- **Tareas mecánicas** (mover código, ajustar valores, textos, correr pruebas): cualquiera, incluso un modelo económico.
- **Revisión cruzada:** que una IA revise el commit de la otra antes del siguiente paso. Atrapa errores baratos.

### Lo que puedes hacer tú entre sesiones
- Diseñar personajes en **MagicaVoxel** (sección 12) y guardarlos en `references/personajes/`.
- Cambiar perillas en `js/config.js` (cuando exista).
- Probar el juego y anotar bugs en la sección 9.
- Dibujar las estaciones en papel y juntar fotos de referencia en `references/`.
- Escribir textos: anuncios del altavoz, ítems, diálogos y misiones.

