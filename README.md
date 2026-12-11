# Cyber-Vet (web)
Entrada: index.html; estilos: css/game.css; juego: js/core, js/mundo y js/juego (scripts clásicos; el orden de carga en index.html importa); Three.js r128 local: vendor/three.min.js. Ábrelo con doble clic o npm start.
En Claude Code: abre esta carpeta (`cd Documents\cyber-vet-web` y luego `claude`). El contexto completo está en `CLAUDE.md`.

## Campaña MetroRun

Descomprime el proyecto y abre `index.html` en el navegador. Elige un personaje para iniciar la campaña. El botón **Exploración original** abre la versión anterior.

- **WASD** para moverte y **E** para recoger suministros o tomar el metro.
- **Clic izquierdo** o **1** para disparar después de recoger el arma inicial.
- **M** para ver el mapa. Los puntos amarillos, celestes y verdes claros corresponden al arma, la protección y los botiquines. El acceso aparece en verde más intenso.
- El acceso a la siguiente estación se abre al eliminar los zombis del sector. El progreso de la campaña dura mientras esté abierta la partida.

### Profesiones, mochila y objetivos

- **I** abre la mochila. Allí puedes equipar armas y chalecos, curarte, recuperar aguante y usar kits de calibración. **H** usa un botiquín del inventario si te falta vida.
- El **Atleta** corre más rápido, gasta menos aguante al esprintar y llega a los alijos altos con un doble salto. Mantén **Espacio** para ganar altura y vuelve a pulsarlo cerca del punto más alto.
- El **Ingeniero** usa los bancos marcados «Taller» con **E**. Fabrica armas, placas y celdas con chatarra y circuitos de las cajas de mantenimiento. Hay un banco cerca del punto de inicio.
- La pistola de respaldo siempre puede disparar. Las armas especiales gastan celdas. Lleva la pistola contigo antes de dejar Maipú.
- Algunas estaciones requieren buscar un fusible y reparar el generador. En otras, usa la radio y resiste los refuerzos hasta que se confirme la señal. El objetivo sale bajo el nombre de la estación.
