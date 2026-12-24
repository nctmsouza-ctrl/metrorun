# Metrorunners · estado (máximo 60 líneas)

**Versión: Alfa 1.0** (2026-12-19). Qué leer: `docs/INDICE.md`. El detalle de cómo se hizo cada cosa está en `docs/archivo/ROADMAP-hasta-alfa-1.0.md` (solo si hace falta).

## Siguiente paso
Matías juega la Alfa en el 3001 (plaza, metro, malls y torre médica) y dice cómo se siente.

## En la Alfa 1.0
- **Mapa:** Maipú real del Templo al Estadio, con interiores y barrios abiertos.
- **Personajes:** seis vocaciones con habilidades en red, 4 trajes cada una (remodelados el 2026-12-22, 10 colores por traje, por jugar) y Rubén nuevo en el refugio. Caras propias, pelo con hebras y manos con uñas y venas (2026-12-24, por jugar).
- **Enemigos:** diez Pesadillas, cinco jefes y tres comunidades armadas; buscan camino y varían sus ataques.
- **Juego:** mochila en cuadrícula, saqueo con elección, alijo, aire, desmayo, sigilo, puertas, Torre Maipú por puestos y misión de la torre médica.
- **Red:** hasta 4 jugadores, la partida la guarda quien la crea y el personaje, cada uno y duelo 1 contra 1 en bruto.
- **Acabado:** texturas del metro con fotos, postproceso y medidor F3.

Casi todo está **por jugar**: falta que Matías lo apruebe.

## Después de la Alfa, en orden
1. Three.js r187: hecho, jugado por Matías y en main (2026-12-19).
   - Movimiento (en main 2026-12-19, por jugar): pies según el rumbo al apuntar, en todos; carrera propia de parkour, distinta en cada vocación. Sigue: ajustarla con Matías jugando (`docs/personajes.md`).
   - Control y cámara al correr (2026-12-21, por jugar): responde antes, dobla sin perder la carrera, frena en el aire; la cámara se mece, se ladea y golpea al caer. Perillas en `CONFIG.movimiento` (pide reiniciar el servidor) y `CONFIG.carrera` (basta recargar).
2. Estilo del Sudario: El Ariete (visto en fotos por Matías), El Ahogado y El Tendido rehechos, por jugar (`?jefe=ariete`, `?jefe=ahogado`, `?jefe=tendido`). Con esto cierra la ronda; sigue el movimiento. Retoques para después: la cara del Ariete queda oscura al rugir, y sus rieles y puertas se ven muy lisos.
3. Texturas con fotos: en todos los edificios, calles, veredas, bandejones, techos, barandas y Templo, y luz en espacio lineal (2026-12-22), por jugar (`docs/arte-y-sonido.md`).
4. La Hora Punta: solo jefa, sale a las 7-9 y 18-20 en la boca de Pajaritos (su misión se sacó el 2026-12-21); por jugar.
5. Lo definido y por hacer: salas con niveles (enfermería, infección, taller, trueque y los dos rescates ya están, por jugar), base PM-01 por zonas (los 5 pasos hechos el 2026-12-21, por jugar), tablero de misiones (hecho el 2026-12-21, por jugar), campaña de 5 misiones, grupos con líder (`docs/refugio-y-campana.md`, `combate.md`, `enemigos.md`).
6. Primera hora (2026-12-22, por jugar; un bot la completa entera, con el Ariete, desde el 2026-12-24: `tools/tester/hora.js`): Catalina antes que la torre (hay que seguirle el rastro hasta lo alto de City Point; revisada jugándola con un bot el 2026-12-24: linterna, cámara y jefes de esa salida; con más peligro en el camino y la oleada, medido con un bot novato; la torre médica, jugada entera el 2026-12-24: te siguen por la escala y la horda del final llega; el Ariete, algo más justo para uno solo; su despedida y el ascensor de la torre, por jugar), notas de los runners, puertas trancadas por dentro, voto de la luz (`?mision=voto`) y la enfermería que se enciende. Sigue: las misiones de la campaña, una a la vez.
   Misión 2 «Último turno», rescate del conductor, se abre al ganar la torre médica: en main con la decisión de Los Topos (quitarles la zapata o cambiarla), por jugar (`?mision=conductor-topos`; `docs/refugio-y-campana.md`).
   Misión 3 «Vía», la Cámara de Bombeo, con la grieta del Ahogado y el voto del agua: en main, por jugar (`?mision=bombeo`; `docs/refugio-y-campana.md`).
   Misión 4 «El filtro prestado», Elisa y la llave de la reja: en main, por jugar (`?mision=elisa`; `docs/refugio-y-campana.md`). Falta que Matías decida el aspecto de Elisa.
   Misión 5 «Señal», la antena de Ariel, la carrera, el voto de la carga y las credenciales: en main, por jugar (`?mision=senal`; `docs/refugio-y-campana.md`). Faltan los jefes del Templo, que elige Matías; el lugar está listo en `CONFIG.senal.jefes`.
7. La noche más difícil (enemigos, escuadrones, eventos, zonas y pieza de refuerzo): hecha, por jugar (`docs/enemigos.md`).
8. Rendimiento (2026-12-23): sin copia de stencil, la plaza a 2K pasó de 38 a 104 fps con la misma imagen; por jugar. Los lotes quietos van en una sola orden: calle de unos 42 a 51 y plaza de unos 85 a 111 (2026-12-24). Los tirones cortos eran la ruta de la gente armada hacia un lugar cerrado: ya no (falta medirlo en el PC) (`docs/tecnico.md`).
9. Sensación de las 25 armas (daño por cartucho, retroceso, sonido, recarga a la vista, miras e impactos): hecha, por jugar (`docs/combate.md`). Peso del combate, sonido con lado, arma vacía que cambia sola, golpes encadenados y cargados, y escopeta que mata de cerca (2026-12-24): por jugar, mismo doc. Pasos según el piso, eco del lugar, unas 25 voces por criatura y nueve temas que suben con el peligro, con ElevenLabs y sin repetirse (2026-12-24): por escuchar (`docs/arte-y-sonido.md`).
10. Ambiente (2026-12-20, por jugar): cielo cubierto de smog, noche azul con luna fría, sombras suaves que siguen al jugador, lo verde solo cerca del límite, tono polvoriento, y panderetas y rejas con fotos (`docs/arte-y-sonido.md`).
8. Menús pulidos e invitación en una línea (enlace `?sala=CÓDIGO`): hecho, por jugar (`docs/arte-y-sonido.md`, `docs/JUGAR-CON-AMIGOS.md`).
11. Munición y botín (2026-12-20): cerca del doble por salida, más cabida, taller más barato y pasar balas con Y; por jugar (`docs/combate.md`).
12. Jefes más difíciles (2026-12-20): tres fases, ataques encadenados, suelo peligroso, castigo por juntarse y punto débil que premia la puntería; por jugar (`docs/enemigos.md`).
13. Intro de partida nueva «El filtro» (2026-12-20): cinemática con los cinco jefes (rehecha el 2026-12-22: prólogo, tiempo congelado, una muerte propia para cada runner, título) y huida del Templo a PM-01 guiada por Rubén; por jugar (`?intro`; `docs/refugio-y-campana.md`).
14. Antes de la vocación (2026-12-21): eliges mujer u hombre y nombre, y Rubén te da la vocación y el traje en PM-01; por jugar (`docs/personajes.md`).
15. Reacción a los disparos (2026-12-21): criaturas y jefes se doblan, quedan heridos donde pega la bala, tropiezan y pierden partes; por jugar (`docs/enemigos.md`).
16. Radio de Rubén que reacciona (2026-12-21): jefe cerca, poco filtro, compañero caído y comentarios contados; por jugar (`docs/personajes.md`). Voz, boca y gestos de Rubén, Catalina y Nacho en la primera hora (2026-12-24): por escuchar.
17. Personaje propio (2026-12-22): cada uno guarda los suyos y entra con ellos a cualquier partida, también como invitado; por jugar (`docs/red.md`).
18. Gente del lore con cuerpo propio (2026-12-22): runners caídos, Los Topos y las tres comunidades, 42 personas sin repetir modelo; por jugar (`docs/personajes.md`).
19. Manos con dedos y abatidos con peso (2026-12-22): agarre propio por arma, arrastre, reanimación y pararse; por jugar (`docs/personajes.md`).
20. Carrera sin saltos de rodilla al girar, mangas angostas en primera persona y Catalina a paso parejo (2026-12-23): por jugar. Paso con la rodilla estirada, pies que se acomodan al girar y frenar, y gente quieta que sigue viva; correr sin latigazo de rodilla, cuerpo que acusa los golpes y Pesadillas que se inclinan y miran (2026-12-24): por jugar (`docs/personajes.md`).
17. Auditoría visual (2026-12-22): suelos sin parpadeo, sombra de la ciudad hasta 340 m, reflejos por hora, bordes suaves, nada liso, polvo, chispas, humo y fuego nuevos; metal oxidado, basura y charcos en las calles y cosas botadas en los interiores; por jugar (`docs/arte-y-sonido.md`).
21. Sombra de contacto y aire con volumen en todo el mapa (2026-12-23): por jugar (`docs/arte-y-sonido.md`). Luz que rebota en todos los interiores (2026-12-23): por jugar, mismo doc. Piel, tela y ojos de personajes y criaturas (2026-12-23): por jugar (`docs/personajes.md`). Primera persona con cuerpo, y gestos al curarse y recargar (2026-12-23): por jugar (`docs/personajes.md`).
22. Ambiente vivo en todo el mapa (2026-12-23): viento con ráfagas, cables que se mecen, ceniza, papeles y charcos que salpican; por jugar (`docs/arte-y-sonido.md`). Comunidades que recuerdan: trueque, ayuda o ataque según lo que hiciste (2026-12-23): por jugar (`docs/enemigos.md`). Conversar con respuestas y aliarse o romper con Osvaldo, de Bomberos (2026-12-24): por jugar (`?mision=osvaldo`; `docs/enemigos.md`). Eventos al azar en la calle: rescates, emboscadas y llamados por radio (2026-12-23): por jugar (`docs/enemigos.md`).
23. Ganas de volver (2026-12-24): cierre de cada salida, racha, lo que falta poco y las doce historias de «Lo pendiente»; por jugar (`docs/refugio-y-campana.md`). Misión de Nacho en tres tandas y oleadas que entran por las puertas (`docs/refugio-y-campana.md`). Criaturas que rodean, sacan del escondite, llaman y entran juntas (2026-12-24): por jugar (`docs/enemigos.md`). Pasillos de City Point y la torre médica (también sus salas) con terminaciones y luces de emergencia, dos barricadas ardiendo, una misa abandonada donde parte la huida, un puesto de control en el cruce del mall y su hall terminado (2026-12-24): por jugar (`docs/arte-y-sonido.md`).

## Pendientes chicos
- Munición en red: el servidor cuenta cada tiro, pero lo que se recoge lo declara cada PC (solo se limita el ritmo; `docs/red.md`).
- En el duelo, habilidades, fuego y granadas no dañan al rival.
- Torre Maipú: faltan pisos. Puertas: barricadas y guardarlas.
- El mapa viejo de grilla sigue siendo el que abre `npm start` sin `MAPA_PRUEBA=real`.

## Espera a Matías
- Estación final. Jugar a Osvaldo antes de seguir con Marcela y Ximena.
- Inicio: tono, amenaza visible y música.
- Botín: ¿sale poco, justo o demasiado?
