# Metrorunners · Diseño de referencia (secciones 2–5 y 7 del ROADMAP)

> Archivo de consulta: **no hace falta leerlo en cada sesión**. Léelo solo si la tarea toca diseño de fondo (ideas, estaciones, arquitectura objetivo, riesgos).

---

## 2. Diagnóstico: con qué contamos

### Fortalezas (apostar fuerte)

| Fortaleza | Cómo la explotamos |
|---|---|
| Todo es procedural, sin archivos de arte | Las estaciones nuevas se **programan**, no se modelan. Una plantilla y datos bastan. |
| Interiores amoblados **con tipo** (cocina, baño, hospital, mercado, oficina…) | **El loot sale de los muebles que ya existen**: el hospital da medicinas, la cocina comida, la oficina chips. Es lo más original que tenemos. |
| Carga por zonas (detalle que se arma y desarma) | Base para escenas separadas: estación y superficie. |
| Niebla y color por barrio | Peligros atmosféricos (neblina ácida, tormentas). |
| Pruebas automáticas (check, fotos, rendimiento) | Cada fase se cierra con evidencia y no con "parece que funciona". |
| GPU de escritorio (RTX 4060 en el PC de desarrollo) | Sombras, decenas de luces, reflejos y bloom: ver `prototipos/`. |

### Límites (y cómo los esquivamos)

| Límite | Mitigación |
|---|---|
| `index.html` de 442 KB y 2.873 líneas | Fase 0: dividir en módulos. Así cada sesión de IA gasta menos cuota y se puede editar a mano. |
| Sin git | Fase 0: git desde el primer paso. |
| No hay juego: sin inventario, guardado, misiones ni escenas | Fase 1 construye la plomería **antes** del contenido. |
| Rendimiento real sin medir (2,3 a 3,2 M de vértices visibles) | Medir FPS en PC en Fase 0 y definir presupuestos. El juego es **solo para PC** (decisión del 2026-12-07). |
| 6 luces dinámicas, sin sombras | Estilo "oscuridad + neón + brillos falsos". El subterráneo lo favorece. |
| Three.js r128 cargado desde internet | Copiarlo dentro del proyecto (`vendor/`). No actualizarlo por ahora. |
| Personajes de bloques contra edificios semi-realistas | Dirección de arte: siluetas oscuras, equipo con luces, máscaras. Los bloques se leen como "trajes". |
| Superficie continua = cara | **Superficie por estación como zona acotada** (radio de unos 150 m), no una ciudad infinita. |

---

## 3. Ideas e innovaciones

### 3.1 El radio de exploración es diegético: el **filtro**
- No hay un muro invisible. Llevas un filtro de aire que se gasta y un **marcador de filtro** en pantalla.
- La **baliza** de la estación es una columna de luz cian visible desde toda la zona: siempre sabes dónde está tu casa.
- Cuanto más lejos de la baliza, más rápido se gasta el filtro y más interferencia hay en el HUD (ruido, glitch en el minimapa).
- **Progresión = radio**: mejores filtros y antenas repetidoras que instalas en la superficie amplían la zona segura.

### 3.2 Loot que nace de los muebles
- Cajones, refrigeradores, botiquines, estantes de góndola y escritorios son puntos **E: REVISAR**.
- Tablas de loot por tipo de recinto: `hosp → medicina, vendas` · `kit → comida, agua` · `ofi → chips, baterías` · `merc → comida, chatarra` · `bat → químicos`.
- Lo revisado queda marcado (puerta del cajón abierta). Reaparece después de X expediciones.
- **No cuesta geometría nueva**: usa lo que ya está construido.

### 3.3 El perro como sensor
- Aprovechando al veterinario y al perro: tecla o botón **"OLFATEAR"**. El perro corre hacia el loot más cercano y ladra; aparece un pulso en el minimapa.
- Más adelante el perro gruñe antes de un peligro. El compañero se vuelve mecánica, no adorno.

### 3.4 Eres el veterinario de la estación
- Clínica veterinaria como mejora de la base: curas animales (perros, gatos, ratas cibernéticas de carga) que te dan recompensas o compañeros con habilidades.
- Da identidad propia al juego frente a otros "metro postapocalípticos".

### 3.5 La estación evoluciona a la vista
Niveles de la base, cada uno visible al instante porque todo es procedural:
1. **Oscuro**: fogatas, carpas y una sola linterna colgante.
2. **Generador reparado**: los fluorescentes vuelven, parpadeando.
3. **Mercado**: puestos en la mezzanina y un vendedor con inventario.
4. **Huerto hidropónico**: luz violeta y comida estable.
5. **Clínica**: el veterinario y los compañeros.
6. **Radio**: anuncios y misiones de otras estaciones.
7. **Túnel abierto**: siguiente estación.

### 3.6 Sonido sin archivos de audio
- **Web Audio procedural**: zumbido de fluorescentes, goteras, eco, trenes fantasma lejanos y lluvia arriba. Sin descargar nada.
- **Altavoz de la estación** con `speechSynthesis` en español: *"Atención, vecinos: el mercado abre en el andén dos."* Anuncios generados con plantillas. Es gratis y muy atmosférico.
- **Vibración del control** (Gamepad API) al recibir daño o cuando el perro detecta algo.

### 3.7 Clima que obliga a volver
- **Tormenta de neblina ácida**: aviso por el altavoz, el cielo cambia de color y tienes 60 s para refugiarte en un edificio o en el metro.
- Crea tensión sin necesidad de muchos enemigos.

### 3.8 Morir no borra todo (extracción ligera)
- Si caes en la superficie, pierdes la **mochila**, no el equipo. La mochila queda marcada en el mapa y puedes recuperarla en la siguiente salida.

### 3.9 El diagrama de la red como menú
- Pantalla de mapa estilo diagrama de metro, con diseño propio: estaciones apagadas, encendidas y en conflicto.
- Es la pantalla de progreso, de viaje rápido entre estaciones conquistadas y de misiones.

### 3.10 Túneles entre estaciones como niveles de transición
- Tramos generados por semilla: vagones abandonados, bifurcaciones, ratas, agua y derrumbes. Cortos (2 a 4 minutos), oscuros y con linterna.
- La linterna gasta batería y es **una de las 6 luces**, así que el límite técnico se vuelve mecánica.

### 3.11 Vagones como casas
- Los trenes detenidos en el andén son viviendas: cortinas, ropa colgada, luces de colores. Es reaprovechamiento visible y muy fotogénico.

### 3.12 Semilla compartible
- Cada mundo tiene una semilla. Un código de 6 letras permite que otra persona juegue la misma superficie.

### 3.13 Modo foto
- Cámara libre que oculta el HUD (ya tenemos la técnica en `tests/interior.js`). Sirve para mostrar el juego y para revisar arte.

---

## 4. Las estaciones (borrador)

Cada estación es un **archivo de datos** más su decoración propia. Nombres reales; señalética propia.

| Acto | Estación | Tema / idea | Nuevo en el juego |
|---|---|---|---|
| 1 | **Plaza de Maipú** | Hogar. Andén isla, mezzanina mercado, salida a la plaza. | Todo el bucle básico. |
| 1 | Túnel a Santiago Bueras | Primer túnel, tutorial de linterna. | Túneles. |
| 2 | **Del Sol / Laguna Sur** | Estaciones elevadas o en superficie: refugio expuesto, vientos ácidos. | Clima como enemigo. |
| 3 | **San Pablo** | Gran nodo de combinación: ciudad-mercado, facción comerciante. | Facciones y comercio entre estaciones. |
| 4 | **Quinta Normal** | Parque y museos tomados por la vegetación mutada. | Fauna, la clínica veterinaria brilla. |
| 5 | **Plaza de Armas** | Centro histórico, catedral como fortaleza. | Mazmorra vertical. |
| 6 | **Baquedano** | Frontera: la red se corta. Cliffhanger. | Final del primer arco. |

*El orden y las estaciones se ajustan cuando terminemos el Acto 1.*

### Plantilla de estación (datos)
```js
{ id:"plaza-maipu", nombre:"Plaza de Maipú", linea:5,
  anden:{tipo:"isla", largo:80, ancho:9, profundidad:-14},
  mezzanina:{mercado:true}, salidas:[{x:312,z:-68}],
  superficie:{distrito:5, radio:150, semilla:1},
  loot:"urbano", peligros:["perros","neblina"],
  faccion:"vecinos", nivelBase:0 }
```

---

## 5. Arquitectura técnica objetivo

```
cyber-vet-web/
  index.html            ← solo carga scripts, sin lógica
  vendor/three.min.js   ← local, ya no desde internet
  js/
    config.js           ← PERILLAS editables a mano (radio, precios, loot, colores)
    core/   render, input, fisica, camara, luces, audio
    mundo/  geometria (abat, RB, LT…), texturas, edificios, interiores, muebles, superficie
    juego/  estado, guardado, inventario, items, loot, misiones, escenas, hud
    estaciones/ plaza-maipu.js, (siguientes…)
  tests/   check, fotos, perf, + guardado y escenas
```

- **Scripts clásicos (`<script src>`)**, sin bundler: se sigue abriendo igual y cualquiera lo entiende.
- **Gestor de escenas**: `Escena {cargar, descargar, actualizar}`. La superficie de Maipú y la estación son escenas. El cambio se hace con un fundido a negro y la memoria se libera.
- **Estado único serializable** (`GS`): jugador, inventario, mejoras de la base, misiones y semilla. Se guarda en `localStorage`, con exportar e importar.
- **Ítems y loot como tablas de datos**, nunca escritos dentro de la lógica.
- **Bus de eventos** (`emit("loot",…)`) para que las misiones escuchen sin ensuciar el código.

### Presupuestos (se fijan en Fase 0 con mediciones en PC)
| Medida | PC modesto | PC objetivo |
|---|---|---|
| FPS | ≥ 30 | ≥ 60 |
| Vértices visibles | por definir | por definir |
| Luces dinámicas | 4 | 6 |
| Carga inicial | < 8 s | < 4 s |

---

## 7. Riesgos y planes B

| Riesgo | Señal | Plan B |
|---|---|---|
| El PC no mueve la superficie con todo activado | < 45 FPS en Fase 0 | Calidad baja: menos interiores cargados, radio de detalle menor, sin brillos. |
| Dividir el archivo rompe algo sutil | Fotos distintas antes y después | Dividir en pasos pequeños, un commit por módulo, comparar fotos en cada paso. |
| El alcance crece sin control | Fase con más de 6 sesiones | Recortar a lo que exige el pilar; el resto va a "Ideas en espera". |
| Se acaba la cuota a mitad de tarea | — | Commits pequeños + nota de cierre (sección 8). Nunca dejar el juego roto en `main`. |

---
