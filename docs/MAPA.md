# Mapa de código (generado por `npm run mapa`; no editar a mano)

Scripts clásicos con ámbito global; el orden de abajo es el orden de carga de `index.html`.
Cada archivo muestra su tamaño y sus funciones de nivel superior con `línea`. Para un cambio puntual, abre el archivo con un rango de líneas (no entero).

## js/core/dividida.js — 3 KB, 30 líneas
_qué mitad es sale del nombre del marco: la dirección se pierde al recargar (al salir del probador la izquierda_
`DIVIDIDA:7`

## js/core/fallas.js — 3 KB, 36 líneas
_una malla con puntos inválidos: Three avisa sin decir cuál. Se anota de quién cuelga, cuántos puntos tiene mal_
`FALLAS:6` `fallaAvisa:7` `_fallaForma:18` `cuida:26`

## js/config.js — 226 KB, 1801 líneas
_dura: s del pisotón, doblando y devolviéndose · aguanta: cuánto espera el paso ahí · rad: abre, clava: cuánto _
`CONFIG:7`

## js/config-zonas.js — 5 KB, 50 líneas
_vestidor de PM-01 (js/juego/vestidor.js): x, z: el primer gancho · paso: m entre ganchos · alto: el riel · r: _

## js/config-piezas.js — 23 KB, 139 líneas
_lo que dejó escrito el que se la llevó, en el cartón que hay donde ya no está_

## js/config-tramos.js — 1 KB, 12 líneas

## js/config-volver.js — 23 KB, 138 líneas
_lo que espera en la compuerta al volver a salir, por racha (1, 2, 3…). Una vez por cada salida que contó_

## js/config-volver-gente.js — 6 KB, 43 líneas

## js/config-pendientes.js — 16 KB, 127 líneas
_números de cada modo_

## js/config-encargos.js — 7 KB, 61 líneas

## js/config-gestos.js — 16 KB, 159 líneas
_por sobre el hombro izquierdo: se echa atrás, y el brazo cruza hasta la rodilla contraria_

## js/config-gente.js — 4 KB, 74 líneas
_cómo corre cada cuerpo: la carrera de una vocación (CONFIG.parkour). Los que no salen aquí, con la de siempre_

## js/config-vecinos.js — 15 KB, 154 líneas
_cama: cuál es la suya (sitios.cama) · edad: nino, adulto, mayor · fragil: cuánto más rápido le hace mal [hambr_

## js/config-charlas.js — 24 KB, 130 líneas
_r: m a los que se le puede hablar · lejos: m a los que se corta · letras y piso: s que queda cada frase, por l_

## js/config-charlas-2.js — 18 KB, 116 líneas

## js/config-charlas-3.js — 14 KB, 67 líneas

## js/config-charlas-entre.js — 10 KB, 77 líneas
_las cartas_

## js/config-charlas-duelo.js — 9 KB, 42 líneas

## js/config-contextura.js — 5 KB, 66 líneas
_runners_

## js/config-tonos.js — 2 KB, 19 líneas

## js/config-figura.js — 1 KB, 15 líneas
_hace  alto hombros pecho cintura cadera busto brazos piernas pelo_

## js/config-manos.js — 3 KB, 22 líneas

## js/config-ojos.js — 3 KB, 29 líneas
_piel: viveza del color (1 = como viene en el modelo, menos = menos naranja) y cuánto se aclaran las más oscura_

## js/config-caras.js — 24 KB, 170 líneas
_cae: a quién se le baja la vuelta del gorro para tapar el borde que asomaba debajo (m)_

## js/config-voces.js — 2 KB, 22 líneas
_la voz grabada (modelos/voces/, no va en el repositorio). false: solo texto, y la boca y los gestos siguen igu_

## js/config-primera.js — 8 KB, 67 líneas
_quieto y girando la vista: con cuánto giro (rad) o distancia (m) el pie da un paso, cuánto dura (s) y cuánto s_

## js/config-ambiente.js — 1 KB, 26 líneas

## js/config-comunidades.js — 5 KB, 55 líneas
_de -100 a 100. Hasta "enemigos" te buscan y te disparan; desde "conocidos" cambian cosas y ya no te disparan d_

## js/config-dialogos.js — 9 KB, 97 líneas
_la tijera hidráulica: en una carpa del campamento, dentro del estadio. ve: m a los que te pillan de noche; de _

## js/config-calle.js — 7 KB, 63 líneas
_el que ya ayudaron se va: m/s tranquilo y perseguido · m a los que una criatura lo apura · s que se queda dand_

## js/config-tactica.js — 4 KB, 30 líneas

## js/config-suelo.js — 4 KB, 36 líneas

## js/juego/botin.js — 8 KB, 159 líneas
_comida y bebida: cocinas, almacenes, cafeterías_
`LOOT_TABLES:5` `LOOT_BY_KIND:114` `lootTableFor:138` `rollLoot:144`

## js/juego/cuadricula.js — 8 KB, 140 líneas
_[[id,cantidad]…] guardadas en otra versión → las de hoy: lo que ya no existe se convierte o desaparece (CONFIG_
`cosasDeHoy:7` `crearCuadricula:14` `hueco:21` `repartir:29` `entrar:36`

## js/backpack.js — 19 KB, 353 líneas
_armas y munición: los números están en CONFIG (js/config.js)_
`RAN:18` `DEFAULT_ROLE:40` `MOCH:50` `ponerNivel:57` `rejilla:59` `add:75` `spend:84` `equipar:94` `darArma:100` `intentar:108` `tomarOtra:119` `ponerEnRanura:124` `sacarDeRanura:136` `soltar:144` `armaTraje:160` `equipoInicial:182` `begin:198` `use:216` `craft:255` `recetas:266` `cargar:276` `exportState:288` `importState:292`

## js/core/arranque.js — 5 KB, 72 líneas
_true en Node (sim/cargar-mundo.js): se construye el mapa con sus colisiones, pero sin pintar texturas ni armar_
`SIN_DIBUJO:7` `PRUEBA:10` `P_DEF:18` `SLIDERS:19` `saveP:39` `lerp:46` `clamp:47` `rng:49` `simSemilla:62` `simRnd:63`

## js/core/niebla.js — 3 KB, 29 líneas
_x: cuánto tapa el muro · y: metros de bruma antes de llegar a él_
`NIEBLA_GLSL:5` `nieblaBorde:18`

## js/core/render.js — 12 KB, 152 líneas
_la tarjeta de video cortó el dibujo: sin esto quedaba todo blanco con el HUD encima y nada que hacer. Se recar_
`NUBES:45` `ajustarRes:62` `elegirRes:68` `setRes:69` `LUZ_DIR:92` `SOM_A:94` `updShadow:95` `ENV_CITY:104`

## js/core/acabado.js — 8 KB, 62 líneas
_e: metros en el objeto. El grano fino se apaga de lejos, para que no hierva_
`ACAB_RUIDO:5` `ACAB_COLOR:10` `CLARO_VIEJO:15` `acabadoSombrea:17` `acabadoBordes:36` `ACAB_CAPA:43` `acabadoCapas:44` `acabadoPasos:46` `acabadoCapa:47` `cajaBisel:49` `rocaGeo:59`

## js/core/escena-lista.js — 5 KB, 50 líneas
_bola: centro y radio de cada quieta, seguidos en memoria. Mirar miles de objetos costaba medio ms por cuadro; _
`ESL:6` `eslQuieta:8` `eslOrdena:13` `eslDan:19` `eslAusente:22` `eslCon:49`

## js/core/profundidad.js — 3 KB, 27 líneas
_el material que marca: respeta por dónde se ve la pieza y cuánto la empuja su propio material_
`PROF:4` `profMaterial:6` `profMueve:11` `profSirve:18` `profJunta:21`

## js/core/sombras.js — 6 KB, 66 líneas
_fijas: los lotes de la ciudad, que nunca se mueven; los de la torre de Pajaritos (@tv) no, porque se apagan po_
`CAPA_SOMBRA:5` `SOMBRAS:6` `sombrasFijas:8` `LEJOS:15` `sombraLejosCalidad:16` `sombraLejosToca:17` `sombraNoLlega:21` `sombraFuera:26` `sombra:35`

## js/core/preparar.js — 14 KB, 144 líneas
_Se cumple cuando le toca seguir a quien la espera. Hay un solo turno para todos: con setTimeout de 0, los paso_
`PREP:7` `turnoSigue:15` `GLB_LISTO:26` `prepHilos:27` `fotoCopia:44` `fotoChica:46` `glbAdelanta:48` `fotoAbre:55` `texturaSube:62` `prepReloj:64` `texturaPone:66` `prepPaso:69` `programasQuedan:78` `conJugador:80` `PREP_MAPAS:85` `compila:88` `progCupo:101` `compilaTramos:103` `prepMalla:118` `prepara:120` `postProgramas:127` `mundoListo:133`

## js/core/duerme.js — 4 KB, 46 líneas
_cambia todas las imágenes de d por las de otro lado (0: completas)_
`DUE:5` `duermeCuida:6` `duermeMenu:15` `duermeCambia:26` `duermePaso:38`

## js/core/puerta.js — 7 KB, 72 líneas
_ya: por material, las combinaciones que ya se pueden dibujar · va: las que se están armando · geo: número de c_
`PUERTA:6` `puertaFirma:9` `puertaAbre:17` `puertaCierra:20` `puertaPaso:35` `puertaDeAPocos:46` `puertaEntrada:51`

## js/mundo/texturas.js — 16 KB, 303 líneas
_nube de humo o polvo: bordes deshilachados y densidad dispareja (blanca; el color lo pone quien la usa)_
`mkCanvas:5` `TX_HUMO:17` `TX_FOGON:22` `TX_LLAMA:29` `TX_PUDDLE:35` `glow:50` `ANISO:59` `smoothT:60` `blobs:68` `speck:80` `crack:87` `TX_CONC:95` `TX_PAVE:112` `TX_TILE:122` `TX_GRND:136` `TX_ASPH:149` `_pbrHash:158` `_pbrNoise:162` `derivePBR:168` `mkPBRPair:220` `loadImgTex:227` `texFoto:240` `PBR_ASPH:244` `PBR_CONC:245` `PBR_PAVE:246` `PBR_GRND:247` `PBR_TILE:248` `TX_BARK:249` `PBR_BARK:250` `TX_SPLASH:260` `TX_PROPS:271` `TX_PROPS2:280` `TX_WIN_HD:289`

## js/mundo/nivel.js — 7 KB, 119 líneas
_excavaciones: ahí no hay calle ni losa (quien pone suelo lo recorta con sinHoyos)_
`WX0:5` `HOYOS:9` `HONDO:11` `RELIEVE:14` `POZO:16` `enHondo:17` `pisoHondo:19` `sinHoyos:21` `addBox:31` `gridAdd:38` `buildGrid:49` `qBoxesSurface:50` `qBoxes:65` `solid:71` `sueloGeo:89`

## js/mundo/ciclo-dia.js — 7 KB, 95 líneas
_Todo sale de la hora (0 a 24). alto: altura del sol (-1 a 1) · dia: 0 noche, 1 día · tarde: resplandor del_
`CICLO:5` `en:12` `sincroniza:37` `suelta:40` `NIEBLA_NOCHE:44` `luzDeDia:52` `parejaDe:58` `aplicar:65`

## js/core/entorno.js — 3 KB, 20 líneas
_colores de pantalla de la franja a la altura y (1 arriba, -1 abajo): los mismos tramos que pinta cielo.js_
`ENTORNO:4` `entornoColor:6` `updEntorno:10`

## js/mundo/cielo.js — 18 KB, 336 líneas
_la cúpula de nubes vista desde abajo; mientras la foto no llega, un gris parejo_
`CIELO_RAYO:330` `cieloRayo:331`

## js/mundo/tormenta.js — 4 KB, 64 líneas
_cuánto se está dentro de la tormenta (0 a 1): sube suave en los últimos metros del borde_
`TORMENTA:6` `DIA:9` `cuanto:12` `puntito:17` `nube:22` `mueve:31` `aplicar:39`

## js/core/contacto.js — 10 KB, 93 líneas
_base: centro del cuerpo a ras de suelo y fuerza · esf: esferas, todo relativo a la cámara · lam: dónde está la_
`AO_GLSL:8` `CTO:11` `CUERPOS:71` `contactoAnota:72` `contactoVisible:74` `contactoLampara:76` `CTO_LAM:80` `contactoCuerpos:81`

## js/core/rebote.js — 22 KB, 167 líneas
_la linterna es el foco con cvCanal 1 (minijuegos-vista.js): a 2 m de un muro no lo quema y a 20 m alumbra casi_
`REB:8` `RBU:10` `REBO:42` `reboteFoto:48` `reboteGuarda:52` `reboteFalta:56` `reboteMat:60` `reboteFijas:67` `reboteMallas:70` `REB_LOTE:72` `reboteNace:96` `rebotePone:106` `reboteLuces:113` `reboteCanales:127` `reboteLugar:132` `rebotePuertas:143` `rebotePareja:145` `rebotePrepara:151` `reboteFin:166`

## js/core/reflejo.js — 3 KB, 24 líneas
_rt: donde queda; de: la escena recién dibujada, con su profundidad_
`reflejoPasa:22`

## js/core/haces.js — 10 KB, 87 líneas
_¿llega el sol a este punto? La sombra fina manda en su recuadro y, al borde, la toma la de la ciudad; más allá_
`AIRE:9` `SUBE_GLSL:48` `AIRE_L:55` `airePuntos:56` `AIRE_V:57` `airePrepara:61`

## js/core/postproceso.js — 22 KB, 244 líneas
_lo que el jugador ajusta en el panel (T); solo cliente, se recuerda en este navegador_
`POST_FABRICA:7` `setPostFX:8` `aoNivel:10` `CINE_FX:17` `n8Prepara:20` `QUAL:123` `qCfg:129` `activeRainCount:130` `setQuality:131` `elegirCalidad:141` `mkRT:143` `resizePost:153` `pass:181` `renderPost:183`

## js/mundo/ciudad-datos.js — 3 KB, 56 líneas
_límite poniente del campus, al sur de 5 de Abril_
`DIS:4` `xD:15` `districtAt:20` `SEGURAS:30` `inSafe:34` `WSTY:36`

## js/mundo/maipu-datos.js — 9 KB, 175 líneas
_la compuerta de PM-01, vista desde afuera_
`MAIPU_DATA:6` `_inRect:67` `MAIPU_MAP:72`

## js/mundo/ciudad.js — 17 KB, 312 líneas
_LOTE: mientras no está vacío, lo luminoso (e| y x|) va a un material propio de ese edificio, para poder apagar_
`LOTE:6` `BATCH:7` `WIND_U:16` `mkMat:17` `bat:89` `VCK:95` `vcOf:96` `QFINO:102` `quad:103` `box:134` `flat:143` `glowAt:144` `BATM:149` `LOTE_MAX:153` `partirLote:154` `ORDEN_PISO:166` `flushBatches:167` `MATB:188` `winTex:191`

## js/mundo/viento.js — 3 KB, 33 líneas
_fuerza de la ráfaga en un punto, de 0 a 1: en promedio 0,4_
`VIENTO:5` `vientoEn:7` `VIENTO_GL:8` `vientoPone:11` `cableMaterial:15` `cableVivo:23`

## js/mundo/follaje.js — 8 KB, 89 líneas
_celdas de la lámina; la hoja de palma ocupa dos_
`FOL_C:6` `FOL_UV:7` `FOL:8` `follajeImagen:9` `FOL_VERT:16` `FOL_CORTE:39` `FOL_MADERA:42` `FOL_MAPA:49` `follajeMaterial:52` `follajeSombra:72` `follajeBajo:79`

## js/mundo/arbol-formas.js — 17 KB, 136 líneas
_puntos del eje, suavizados y más juntos abajo_
`arbPunto:8` `arbTubo:10` `arbSuave:19` `arbTronco:25` `arbMatas:50` `arbHoja:55` `arbCopa:63` `arbCedro:97` `arbPalma:112` `ARB_CAT:125`

## js/mundo/repetidas.js — 5 KB, 50 líneas
_las formas van en el orden en que llegan: primero lo de cerca, que tapa a lo demás_
`RPT:6` `repetidas:8` `rptPone:18` `rptEntra:20` `rptPaso:38`

## js/mundo/arboles.js — 3 KB, 28 líneas
_qué forma le toca a cada uno: solo se modelan las que se usan_
`ARB:5` `arbolesPlanta:7` `arbolesPaso:24`

## js/mundo/utileria.js — 7 KB, 59 líneas
_mueble largo hecho de varios iguales, uno al lado del otro: de 0 a w, fondo f y alto a. t: medidas del modelo_
`utPon:10` `utFila:14` `utCaja:18` `UT_VENT:23` `utLocal:24` `UT_SUELTO:26` `utSuelta:27` `utFoto:32` `UT_CLARO:38` `UT_CUPO:39` `utileriaArma:40` `utEntra:48` `utSale:54` `utileriaPaso:55`

## js/mundo/muros-locales.js — 5 KB, 36 líneas
_qué afiches van en cada local (AFIC.D, vitrinas.js): el del plato solo donde se vende comida y el de la polera_
`MURO_COMIDA:6` `muroLocal:8`

## js/mundo/agua.js — 5 KB, 46 líneas
_anota un charco: medios largos a y b, y hacia dónde mira a (ux, uz)_
`AGUA:4` `aguaPon:6` `aguaEn:11` `aguaCharco:18` `aguaOnda:22` `aguaPaso:23` `AGUA_GOTA:25` `aguaSombrea:35`

## js/mundo/ciudad-torres.js — 2 KB, 55 líneas
_«E · Abrir»: la tecla va en su estación. El texto queda entero, con su punto, para quien lo lea_
`roofKey:6` `mmAdd:7` `topq:8` `INTR:9` `pistaPone:14` `ponerEn:25` `tpVista:38` `tpTo:50`

## js/mundo/vidrio-roto.js — 2 KB, 18 líneas
_rumbo de la grieta k (de n) y a qué distancia del golpe parte_
`VIDRIO_ROTO_ON:4` `VIDRIO_ROTO_FN:6` `VIDRIO_ROTO_GL:9`

## js/mundo/arquitectura.js — 32 KB, 505 líneas
_Metros reales: personaje 1,7 m · piso terminado +0,30 sobre la calzada · casas 2,70 m piso a piso (cielo 2,45)_
`aRand:9` `tnoise:21` `ANS:29` `mkTS:30` `ATX:51` `HID_N:195` `AQM:196` `hideify:197` `GFU:206` `GFAKE:208` `amat:251` `aStore:306` `ALISO:308` `alisoDe:309` `alisar:311` `ALI:316` `abat:317` `aq:327` `abx:347` `FRM:356` `setFr:357` `WP:367` `lq:368` `alb:371` `fq:377` `hq:380` `lrb:385` `aseg:391` `acylL:398` `ivMinus:404` `rectMinus:414` `wallF:437` `floorF:438` `acolW:443` `acol:450` `alit:456` `gridDel:457` `ALODM:467` `aflush:495` `juntarChicos:497`

## js/mundo/edificios-fotos.js — 13 KB, 104 líneas
_material: [imagen, metros que cubre la foto, fuerza del relieve]_
`EDF:6` `edfImagen:9` `EDF_T:11` `edfTextura:12` `OXI:16` `oxidoTex:17` `OXI_GL:20` `CASC:26` `edificioFoto:32` `EDF_GL:38` `metalViejo:84` `edificioDesgaste:85` `edificioGrano:102`

## js/mundo/arquitectura-unidades.js — 14 KB, 226 líneas
_registra un edificio ya planificado: LOD + partes fijas + colisiones exteriores; el detalle queda pendiente_
`DUID:4` `duOf:5` `wsz:14` `regB:16` `AQ_IN:31` `duDist:32` `stepDU:36` `freeDU:50` `duGrande:66` `duVer:67` `setHid:72` `GFX:73` `updArq:74` `SDO:103` `sideC:104` `sideL:105` `asp:107` `sbx:108` `sq:113` `opsOf:117` `holesOf:118` `roomOf:122` `AWHT:128` `propUV:129` `sprop:130` `glassFake:135` `lodShell:144` `detShell:170` `winAsm:192` `doorAsm:219`

## js/mundo/arquitectura-partes.js — 13 KB, 231 líneas
_soportes laterales de fierro bajo el toldo_
`staticParts:4` `facadeProps:25` `roofGable:147` `roofFlat:187` `extCols:212`

## js/mundo/arquitectura-detalle.js — 10 KB, 120 líneas
_0: chorreos que nacen arriba y se pierden hacia abajo_
`TX_MURO:7` `texMuro:8` `matMuro:38` `celdaUV:40` `manchaMuro:42` `detalleEdificio:46`

## js/mundo/puertas.js — 11 KB, 206 líneas
_estado de una puerta, en un solo número que viaja por la red_
`PC_:9` `PU_BASE:10` `PA_:11` `PUE:12` `puertasNuevas:18` `puertasSala:21` `puertasNumerar:25` `puertaPoner:51` `PUACUM:59` `puertaReg:63` `puertaExterior:76` `puertaInterior:89` `puertasArmar:94` `puertasSoltar:97` `puertaOcupada:102` `puertaUsar:113` `puertaDanar:140` `puertaAlFrente:152` `puertaGolpe:163` `puertaTiro:172` `puertaEmpujar:180` `puertaLlave:188` `puertasVer:200`

## js/mundo/muebles.js — 13 KB, 315 líneas
_tela tejida (trama y urdimbre visibles, pelusa) — 0,3 m_

## js/mundo/muebles-malla.js — 7 KB, 152 líneas
_V,N en coordenadas locales de la pieza; UV opcional (si falta: proyección por eje dominante en el sistema del _
`fbase:5` `xfm:10` `ftint:21` `aemit:34` `RB:61` `LT:82` `TB:108` `SH:129` `TBX:142` `SPH:151`

## js/mundo/muebles-interiores.js — 14 KB, 247 líneas
_tramos de muro de un borde del recinto (0=v0,1=v1,2=u0,3=u1) y sus vanos_
`APAL:4` `RFL:8` `inr:12` `edgeSegs:19` `trimP:35` `trimRun:36` `roomWalls:41` `roomDress:67` `railSeg:88` `flight:91` `plate:104` `partitions:105` `levelSlab:142` `roomRuins:171` `roomBuild:209`

## js/mundo/muebles-piezas.js — 18 KB, 341 líneas
_coloca una pieza contra el muro s; h = altura (evita ventanas si es más alta que el alféizar)_
`RMI:5` `pmap:6` `pb:14` `pcol:19` `wallPF:23` `pfoot:27` `rFree:34` `edgeLen:40` `sidesByLen:41` `onWall:43` `freeAt:55` `rmInfo:56` `FACC:81` `fPlant:82` `fVase:92` `LIBRO_C:99` `libroParado:101` `fBooks:105` `fSofa:124` `fTable:143` `fChair:162` `fTV:170` `fBed:193` `fLamp:209` `fNight:213` `fWard:218` `fKitchen:232` `fToilet:307` `fBasin:315` `fShower:330` `fTowel:338`

## js/mundo/muebles-locales.js — 12 KB, 243 líneas
`fShelf:4` `fDesk:24` `fOChair:47` `fRug:59` `fPicture:64` `fHospBed:70` `fStall:97` `fGondola:123` `fSeatRow:155` `fCounter:163` `fBoard:167` `fLocker:170` `fArmchair:179` `fFloorLamp:189` `fBench:193` `fSocket:202` `fDrape:207` `fCurtains:212` `fSchoolDesk:224` `fSchoolChair:231` `fCabinet:238`

## js/mundo/muebles-amueblar.js — 10 KB, 254 líneas
`cornerOn:4` `amueblar:5`

## js/mundo/muebles-planos.js — 8 KB, 110 líneas
`opAdd:4` `finishOps:5` `planCasa:10` `planEdif:41`

## js/mundo/muebles-publico.js — 3 KB, 72 líneas
_antejardín (pasto) y camino_
`lotParts:4` `casa:39` `edificio:60`

## js/mundo/modelos-lector.js — 11 KB, 123 líneas
_normal ↔ octaedro de 2 enteros (0..m)_
`hasModel:5` `CVM:8` `cvmLector:25` `cvmTriangulos:45` `cvmAbre:64` `cvmBytes:89` `glbGeometry:91` `MUEBLES:102` `muebleGLB:103` `conLOD:108`

## js/mundo/escombros.js — 11 KB, 155 líneas
_0: mancha difusa de humedad / hollín_
`_prng:9` `_seed:11` `_cellKey:12` `_rgb:13` `triV:16` `_shade:26` `_loft:29` `debrisChunk:39` `rn2:50` `rebarRod:53` `brokenSlab:63` `TX_GRIME:81` `grime:108` `grimeField:114` `_pick:120` `MODEL_INST:127` `flushModels:128` `sandbagRow:142`

## js/mundo/maipu.js — 6 KB, 102 líneas
_chapa gastada: chorreos de óxido y agua, marco hundido, pintura saltada_
`CAMPS:4` `addCamp:5` `dimc:24` `CONC:25` `stack:26` `TXT:28` `txtTex:29` `tsign:47` `FIRES:55` `fire:57` `woodSeg:66` `tree:89` `segDist:98`

## js/mundo/fuego.js — 2 KB, 20 líneas
`FUEGO:4` `fuegoCrea:5` `updFuego:19`

## js/mundo/estanque.js — 22 KB, 188 líneas
_escaleras: se sube por ellas desde el fondo de cada piscina y desde el pasillo a la calle_
`ESQ:8` `esqC:13` `esqB:15` `esqPano:20` `esqTono:29` `esqMuro:40` `esqPiso:45` `esqCano:52` `esqBaranda:61` `esqLampara:68` `estanqueConstruir:75` `MAC:81`

## js/mundo/veredas.js — 3 KB, 69 líneas
_índice de losas ("f" bajas, sin contar el suelo general); se pone al día solo, con las cajas agregadas desde l_
`SUELO:6` `sueloAlDia:8` `losaBajo:23` `losaEn:30` `OCUP:33` `ocupAlDia:34` `ocupado:50` `reservado:60` `arbolCabe:65`

## js/mundo/metro-acabado.js — 2 KB, 45 líneas
_une las piezas quietas (userData.une) del mismo material y nivel: cientos de mallas pasan a unas pocas. Los vi_
`METRO_ACABADO:4` `junta:5` `unir:25`

## js/mundo/maipu-real-datos.js — 39 KB, 411 líneas
_[id, categoría, alto en m, pisos, [x,z, x,z, ...], [[x0,x1,z0,z1], ...] rectángulos con fachada e interior]_
`MAIPU_REAL:5`

## js/mundo/maipu-locales.js — 78 KB, 576 líneas
_marco del local: x a lo largo del muro del fondo, z desde el fondo hacia el frente (la vitrina queda en z=D)_
`mlMarco:11` `mlAt:22` `mlLibre:24` `mlToma:26` `mlMuro:28` `mlTramo:34` `mlSuelta:37` `MLB:42` `mlCaja:44` `mlMeson:48` `mlGondolaBaja:51` `mlCara:58` `mlProductos:60` `mlColgadas:93` `mlMuroRopa:97` `mlRackRedondo:100` `mlMesaDoblada:106` `mlManiqui:109` `mlProbador:116` `mlLuminoso:120` `mlBancada:122` `mlVitrina:125` `mlJoyas:130` `mlSilla:136` `mlMesaRedonda:139` `ML_PAL:141` `mlPiso:148` `mlCorre:150` `mlDisco:152` `mlMostrador:154` `mlRepisas:156` `mlListones:160` `mlMesaCuad:161` `mlMesaDos:163` `mlRopa:165` `mlLenceria:172` `mlFarmacia:182` `mlPisoTramo:216` `mlJoyeria:217` `mlOptica:223` `mlCalzado:236` `mlDeportes:249` `mlSucursal:261` `mlTelefonia:270` `mlVitrinaFundas:280` `mlElectronica:282` `mlBelleza:289` `mlPeluqueria:296` `mlLibreria:305` `mlPasteleria:312` `mlDonas:325` `mlCafeteria:338` `mlComidaRapida:349` `mlJugueteria:365` `mlCambio:370` `mlSalud:376` `mlDental:383` `mlCajaCompensacion:391` `mlBanos:399` `mlBodega:441` `mlMuroPerfume:449` `mlIslaCosmetica:452` `mlBarraDoble:457` `mlTarima:460` `mlMuroSeccion:462` `mlMuroZapatos:463` `ML_DIB:465` `mlCartel:467` `mlPasillo:473` `mlMultiEntrada:475` `mlLavadora:523` `mlSofa:525` `mlAmbiente:527` `mlCama:533` `mlComedor:536` `mlModulo:540` `mlVacio:552` `ML_BOTIN:572`

## js/mundo/maipu-pumay.js — 65 KB, 557 líneas
_tablillas horizontales: "pytab" (revestimiento gris de la fachada, 20 cm) y "pycor" (cortina metálica enrollab_
`PY_W:11` `PYC:12` `pyFr:29` `pyB:30` `pyCol:31` `pyBC:32` `pyCara:34` `pyPlano:40` `pyVidrioFalso:42` `pyMuro:49` `PY_L1:54` `PY_L2:77` `PY_PISO2:94` `PY_MEC:102` `PY_ASC:109` `PY_PTA:110` `PY_ESC:113` `PUMAY:116` `PY_MODULOS:117` `mrPumay:119` `SEC:128` `PY_ROT:143` `mlPuntoCaja:149` `pumayFachadas:151` `pumayMultiFachada:182` `pyCajon:205` `pySal:214` `pyAfic:216` `pyVidriera:219` `pyCafe:230` `pumayFrentesSur:234` `pumayTorre:248` `pumayPajaritos:267` `pumayMesaTerraza:309` `PY_CL:321` `pumayTechos:322` `pumayClaraboya:368` `pumayClima:378` `pumayLejos:380` `pumayMampara:431` `pumayMultiMuros:437` `pumayCenefa:447` `pumayBaranda:449` `PY_LUZ:455` `pumayTabiques:457` `PY_LETRA:467` `pumayFrente:469` `pumayMecanica:495` `pumayEscala:510` `pyLampara:517` `pyReja:522` `pyMacetero:528` `pumayCostado:530` `pumayAtrio:535`

## js/mundo/maipu-pajaritos-locales.js — 35 KB, 213 líneas
_cara plana hacia el frente de la pieza (2 triángulos)_
`PJ_BOTIN:8` `PJ_ROT:11` `PJ_ENV:15` `pjCara:21` `pjMercaderia:23` `pjEstante:28` `pjGondola:33` `pjMeson:35` `pjPOS:37` `pjFrio:41` `pjIsla:46` `pjCajas:48` `pjSilla:50` `pjMesa:52` `pjJuego:54` `pjPanel:57` `pjPerchero:60` `pjMesaPilas:63` `pjVitrinaBaja:64` `pjMuroZapatos:67` `pjAcero:70` `pjCampana:76` `pjSillon:77` `pjCarro:78` `pjSuper:81` `pjBodega:96` `pjBanos:103` `pjFarmacia:108` `pjConveniencia:113` `pjCafe:116` `pjHamburguesas:123` `pjZapatillas:126` `pjOptica:130` `pjBazar:136` `PJ_ROPA:139` `pjProbadores:140` `pjModa:142` `pjBelleza:147` `pjCalzadoNinos:152` `pjAccesorios:156` `pjJoyas:159` `pjManicure:162` `pjHogar:166` `pjMedico:172` `pjComida:183` `pjMesas:189` `pjTerraza:190` `pjJuegos:191` `pjVacioL:202` `PJ_ARMA:205` `pjLocal:208`

## js/mundo/maipu-pajaritos-terminaciones.js — 10 KB, 69 líneas
_luz de día que llega a un punto (0 a 1): entra por la lucarna, los ventanales de la esquina y la terraza; la l_
`PJ_FONDO:6` `PJ_VN:7` `pjLuzDia:10` `pjCenefa:13` `pjJardinera:15` `pjMuroVestido:19` `pjTerminaciones:27` `pjExhibidores:50` `pjExhibidor:51`

## js/mundo/maipu-pajaritos-saqueo.js — 14 KB, 90 líneas
_dens: piezas por m² de piso_
`PJ_QUEDA:6` `PJ_CON_CAJA:8` `pjRincon:9` `pjCajaAbierta:12` `PJ_TIRADO:14` `pjRegados:17` `pjGondolaCaida:26` `pjMonton:28` `pjLosaCaida:35` `PJ_VIDRIOS:39` `pjQuiebres:41` `pjVidrioAlto:44` `pjVidrioCalle:46` `pjPasillosSucios:57` `pjEstacCaido:60` `PT_ABRE:63` `PT_HOLLIN:64` `PT_BOTIN:66` `ptCajaEn:67` `ptQuemado:69` `ptClausura:86`

## js/mundo/maipu-pajaritos-interior.js — 25 KB, 188 líneas
_locales por nivel: [id, e0,n0,e1,n1, frente, rubro, color, variante]_
`PJ_LOCALES:9` `PJ_SIN_FRENTE:28` `PJ_YT:29` `pjBaranda:75` `pjTramo:79` `pjAscensor:89` `pjNucleo:96` `pjEstacionamiento:104` `pjTabiques:124` `pjFrente:132` `pjColumnas:158` `pjMacetero:162` `pjBasurero:164` `pjBanca:165` `pjDecoracion:166` `pjPatioComidas:180`

## js/mundo/maipu-pajaritos-escenas.js — 8 KB, 60 líneas
_recuadros que ptQuemado deja sin escombro para la escena: [e0, n0, e1, n1]_
`PT_ESCENA_Z:8` `PT_SANGRE:9` `ptVolcada:11` `ptSacos:12` `ptColchon:13` `ptVela:14` `ptBalon:15` `PT_ESCENA:17` `ptEscena:59`

## js/mundo/maipu-pajaritos-torre.js — 24 KB, 186 líneas
_planta del piso (en L) sin el núcleo_
`PT_CAB:14` `PT_CUARTOS:20` `PT_TIPOS:22` `ptMarco:23` `ptPunto:25` `ptSuelo:28` `ptFijo:34` `ptLuzDia:53` `ptPuertasAscensor:55` `ptCabina:59` `ptNucleo:75` `ptGenerador:94` `ptVentanal:104` `ptTab:109` `ptPiso:111` `ptCamilla:130` `ptAmueblar:134` `PT_ARMA:147` `ptVer:179`

## js/mundo/maipu-pajaritos-marcas.js — 7 KB, 58 líneas
_caja apoyada en y, de w × h × f, con su centro en (t, d) y volcada "rol" radianes a lo largo de la puerta_
`mcCaja:7` `mcChoque:12` `mcEscritorio:15` `mcSilla:16` `pjTrancados:17` `mcTextura:31` `pjMarcas:49`

## js/mundo/maipu-pajaritos.js — 28 KB, 228 líneas
_vacío del atrio, escalas fijas y mecánicas (las usan las losas, el interior y los muebles)_
`PJ_W:9` `PJC:10` `PJ_VACIO:16` `PJ_A:18` `PJ_PLANTA:20` `PJ_OCHAVO:21` `PAJARITOS:22` `pjLin:24` `pjCaja:25` `pjChoque:29` `pjDiag:31` `pjArco:34` `mrPajaritos:41` `SEC:49` `pjVer:66` `pjPlacas:71` `pjPilar:72` `pjCortina:74` `pjPerfiles:76` `pjVitrina:82` `pjFachadas:89` `pjAviso:126` `pjOvalo:128` `pjEsquina:133` `pjCuerpoVidrio:158` `pjTorre:164` `pjClima:181` `pjLosa:183` `pjPoligono:186` `pjPisoOchavo:187` `pjTechos:188` `PJ_SIN_ARBOL:215` `pjVereda:216` `pjLejos:221`

## js/mundo/maipu-oriente-base.js — 13 KB, 114 líneas
_caja en un marco girado: mismas caras y mismos bits de "skip" que abx_
`OR_ANG:6` `OR_HECHOS:7` `orFr:8` `albGir:10` `acolGir:19` `orB:25` `orCol:26` `orBC:27` `orCara:29` `orPlano:32` `orFalso:35` `orMuro:37` `orRelleno:44` `orArcos:47` `orVentana:52` `orTecho:61` `orLosa:68` `orEn:70` `orTramo:73` `orBaranda:78` `orEscombro:82` `orPapeles:90` `orHoja:92` `OR_PLANTAS:104` `orEdificio:105` `mrOriente:113`

## js/mundo/maipu-smapa.js — 11 KB, 98 líneas
_vanos de los pisos altos: cada 6,3 m, cinco paños entre machones_
`SMC:9` `SM_VANOS:12` `smapaConstruir:13` `smFuera:18` `smCelosia:77` `smLejos:95`

## js/mundo/maipu-smapa-interior.js — 19 KB, 137 líneas
_tándem de sillas negras sobre una viga metálica_
`smSillas:8` `smSilla:13` `smPantalla:17` `smEscritorio:20` `smArchivador:27` `smRepisa:31` `smCaja:34` `smPoste:37` `smLuz:40` `smCasete:41`

## js/mundo/maipu-tesoreria.js — 7 KB, 61 líneas
_arcos: [centro, ancho, abajo, arriba]_
`TSC:11` `tesoreriaConstruir:13` `tsFronton:18` `tsFuera:25` `tsLejos:60`

## js/mundo/maipu-tesoreria-interior.js — 14 KB, 92 líneas
_escritorio de madera con cajonera de fierro: cajones abiertos a distinta medida_
`tsBanca:4` `tsSilla:9` `tsMesa:13` `tsKardex:17` `tsTubo:18` `tsCercha:20` `TS_CIFRA:23` `tsGaveta:26` `tsCofre:31`

## js/mundo/maipu-patio.js — 9 KB, 60 líneas
_toro de fierro negro sobre su pedestal, de 2,3 m de largo_
`PTO:6` `ptMundo:7` `ptToro:9` `ptVerja:16` `patioConstruir:19` `ptVerde:58`

## js/mundo/maipu-biblioteca.js — 5 KB, 43 líneas
_al patio: ventanas de fierro, tres puertas de tabla (la del medio, abierta) y un arco tapiado_
`BBC:10` `bibliotecaConstruir:11` `bbFuera:15` `bbVentanaRecta:38` `bbLejos:42`

## js/mundo/maipu-biblioteca-mural.js — 5 KB, 33 líneas
_una pincelada: polígono de borde irregular. lados por vuelta, y cada una un pelo delante de la anterior_
`bbMural:5`

## js/mundo/maipu-biblioteca-interior.js — 11 KB, 76 líneas
_un libro parado o acostado_
`bbLibro:6` `bbEstante:8` `bbEstanteCaido:15` `bbTirados:16` `bbSilla:18` `bbMesa:22` `bbCurvo:24` `bbSofa:26` `bbEspejo:27`

## js/mundo/vidrio-caido.js — 5 KB, 33 líneas
_P(t, alto, d): punto del marco; t a lo largo, d hacia un lado del vidrio. Vano t0..t1 × y0..y1; y: suelo. o.fo_
`VCAIDO_EN:4` `VCAIDO_CANTO:5` `vidrioCaido:7` `vcPanos:29`

## js/mundo/maipu-b-piezas.js — 11 KB, 70 líneas
_cortina metálica: "baja" = parte que tapa (1 = cerrada); a medio abrir queda doblada abajo_
`B_G:7` `bCortina:10` `bFrente:16` `bVano:35` `bEdificio:38` `muTri:45` `bFuera:46` `bLimas:59` `bLocal:64`

## js/mundo/maipu-b-rubros.js — 16 KB, 65 líneas
_góndola de fierro de n cuerpos, 0,45 de fondo; fr = caras con mercadería_
`rbCosa:5` `rbGondola:7` `rbBotada:10` `rbMeson:12` `rbCaja:14` `rbRefri:16` `rbSilla:25` `rbMesa:28` `rbEscritorio:31` `rbRepisa:32` `B_RUBROS:34`

## js/mundo/maipu-interior-base.js — 9 KB, 61 líneas
_marco de un mueble: x a lo largo de la pared, z hacia adentro_
`CI_PLAN:9` `ciEn:12` `ciHuella:13` `ciPone:18` `ciHoja:23` `ciGradas:26` `ciCieloRaso:43` `ciMarco:48` `ciEscala:50` `ciBaranda:52` `ciLibre:56` `ciVentana:58`

## js/mundo/maipu-interior-muebles.js — 20 KB, 61 líneas
_rollizo acostado a lo largo de z_
`acylZ:54`

## js/mundo/maipu-interior-casas.js — 16 KB, 66 líneas
_casa chica de una persona mayor: estar con cocina y un dormitorio_

## js/mundo/maipu-interior-patios.js — 16 KB, 64 líneas
_taller de confección: corte, bodega con el techo abierto y oficina_

## js/mundo/maipu-interior-oriente.js — 18 KB, 69 líneas
_sala de clases de 7 m: mesa del profesor al poniente y seis puestos, con alguno menos y sillas botadas_

## js/mundo/maipu-alberto-llona.js — 6 KB, 44 líneas
_portón de aspa azul entre la oficina baja y esta hilera: una hoja quedó abierta_
`ALAZ:6` `ALL:7` `bMedianera:42` `albertoLlonaConstruir:43`

## js/mundo/maipu-teatro.js — 12 KB, 90 líneas
_pisos_
`TEC:8` `TE_VANOS:9` `teatroConstruir:10` `teFuera:15` `teLejos:89`

## js/mundo/maipu-teatro-interior.js — 12 KB, 82 líneas
_butaca quemada: queda el fierro y, a veces, un trozo del tapiz naranjo_
`teButaca:6` `teCercha:9` `teTocador:12`

## js/mundo/maipu-rapanui.js — 13 KB, 82 líneas
_reja con lonas verdes, rasgadas; se entra por el portón del sur, que quedó abierto, y por un paño caído al ori_
`rapaNuiConstruir:7` `rnTenis:12` `rnBanca:32` `rnMuro:37` `rnBaranda:42` `rnTubo:44` `rnPlaza:45` `rnVerde:73`

## js/mundo/maipu-estacionamiento.js — 12 KB, 80 líneas
_zonas [x0,x1,z0,z1] donde los pasillos venían puestos como calles angostas y dejaban zanjas: se rellenan con u_
`ES_LOSA:6` `estacionamientoSin:8` `ES_VENT:17` `ESE:18` `estacionamientoConstruir:34` `ES_ARB:37` `esSuelo:39` `esObjetos:51`

## js/mundo/maipu-lejos-datos.js — 69 KB, 68 líneas
_[ancho, clase (0 pasaje, 1 calle, 2 colectora, 3 avenida), [x,z,...]]_
`MAIPU_LEJOS:4`

## js/mundo/maipu-lejos-casas1.js — 26 KB, 21 líneas

## js/mundo/maipu-lejos-casas2.js — 25 KB, 21 líneas

## js/mundo/huida-explanada.js — 5 KB, 47 líneas
_a cuántos metros del camino de la huida queda un punto_
`hxCamino:8` `hxDuna:12` `hxSilla:23` `huidaExplanada:35`

## js/mundo/maipu-lejos.js — 13 KB, 83 líneas
_el vaso de la piscina municipal va hundido: ahí no hay suelo, y las áreas que lo tocan se pintan por celdas_
`LJ_TIERRA:9` `lejosSin:16` `maipuLejos:19` `ljGrilla:21` `ljRects:36` `ljChoques:38` `ljBarra:42` `ljCaja:45` `ljDibujo:49` `ljArboles:58` `ljCables:63` `ljCalle:69`

## js/mundo/maipu-lejos-edificios.js — 13 KB, 80 líneas
_recuadros [x0,x1,z0,z1] hechos a mano en otros archivos: ahí no va ningún edificio genérico (se agrega con LJ__
`LJ_SIN:6` `LJ_MURO:7` `ljAnota:10` `ljOcupa:13` `LJ_MAT:15` `ljMateriales:16` `ljTecho:19` `ljQ:22` `ljChoque:27` `ljEdificios:28` `ljCasa:34` `VID:48` `ljReja:68` `ljVolumen:74`

## js/mundo/maipu-municipalidad.js — 14 KB, 98 líneas
_ventanas de un muro: vidrio (o tablas) con marco y palillos; t = cuáles van tapiadas_
`MUC:10` `municipalidadConstruir:11` `muVanos:16` `MU_ALTO:21` `muHastial:23` `muLucarna:27` `muFuera:35` `muMirador:58` `muSaco:65` `muCama:66`

## js/mundo/maipu-municipalidad-recinto.js — 24 KB, 126 líneas
_sala de atención de público: mesón con separaciones, bancas y números botados_
`REV:8` `maceta:16` `pileta:18` `REC:21` `alcaldiaPatio:55` `recintoConstruir:69` `juzgadoConstruir:72` `recintoPatio:98` `MU_ARB:112` `recintoSuelo:115`

## js/mundo/maipu-mercado.js — 14 KB, 81 líneas
_lucernarios chicos, en coordenadas del mundo_
`MER:8` `MERC:13` `mercadoConstruir:16` `merLado:22` `merFuera:38` `merPergola:55` `merBanca:57` `merTinaja:59` `merTerraza:60` `merPatioSur:65` `merPatioNorte:71` `merSuelo:76`

## js/mundo/maipu-mercado-interior.js — 10 KB, 55 líneas
_lista de puestos: i, esquina a, plano b del frente, lado al que mira_
`MER_COC:5` `MER_AB:6` `merPuestos:8` `merPatio:30`

## js/mundo/maipu-mercado-sub.js — 18 KB, 108 líneas
_rampas en coordenadas del mundo: esquina, giro y si se baja hacia donde crece el largo; va0, va1: hasta dónde _
`MSU:6` `mercadoSubHuecos:17` `mercadoSubConstruir:20` `msRampa:38` `msEscalera:51`

## js/mundo/maipu-relieve.js — 14 KB, 112 líneas
_X, Z: líneas donde el terreno puede quebrarse (incluyen los bordes de la zona); alto(x,z): cuánto baja en cada_
`REL:7` `relZona:9` `relEnZona:14` `relEn:18` `relPlano:20` `relCorte:28` `relMalla:32` `relLote:53` `relTemplo:56` `relRango:59` `relCajas:62` `REL_HUECO:77` `relHuecoMalla:78` `relHuecoCajas:85` `relAplicar:94` `relUnidad:111`

## js/mundo/maipu-piscina.js — 13 KB, 73 líneas
_fondo del vaso: [z, profundidad]_
`PISC:8` `PIC:11` `piscinaConstruir:13` `piVaso:24` `piReja:41` `piToldo:42` `piBorde:43` `piChica:53` `piParque:55` `PI_ARB:64` `piSuelo:65`

## js/mundo/maipu-piscina-camarines.js — 9 KB, 50 líneas
_ventana corrida con barrotes por fuera_
`cmVent:6` `camarinesConstruir:7` `cmFuera:9` `cmRojo:22` `cmBanca:27` `cmCasilleros:28` `pabellonConstruir:42`

## js/mundo/maipu-piscina-sur.js — 7 KB, 51 líneas
_alto del terreno: borde en z -230, talud hasta el muro de piedra y fondo parejo; al sur vuelve a nivel en ramp_
`PSU:6` `psAlto:8` `psSuelo:13` `psMurete:20` `psEscalera:25` `psGradas:29` `psMuroPiedra:37` `psBordes:42` `piscinaSurConstruir:45` `desnivelesConstruir:50`

## js/mundo/maipu-ramirez.js — 10 KB, 74 líneas
_senderos: puntos, ancho, color_
`RZC:9` `rzH:12` `RZ_SEND:14` `rzEn:21` `ramirezConstruir:22` `rzSuelo:24` `rzSenda:34` `rzMuros:37` `rzFarol:50` `rzBanca:51` `rzMuebles:52` `rzVerde:66`

## js/mundo/maipu-consistorial.js — 12 KB, 73 líneas
_caseta del guardia del estacionamiento_
`CNC:7` `consistorialConstruir:8` `cnFachadas:19` `cnPinta:43` `cnMural:45` `cnTecho:70`

## js/mundo/maipu-estadio.js — 18 KB, 84 líneas
_cancha: bandas, medio, áreas y círculo, muy gastados_
`ESC:8` `estEn:11` `estadioConstruir:12` `estPista:14` `estTablero:25` `estTorres:39` `estCarpa:45` `estCampo:49` `estNorte:60` `estTribuna:63` `estReja:76` `estAro:77` `estPiso:79` `estCanchas:81`

## js/mundo/maipu-estadio-gimnasios.js — 20 KB, 104 líneas
_alto del suelo levantado; null donde manda el del mapa_
`GIC:8` `giH:12` `gimnasiosConstruir:14` `giSuelo:15` `giPlataforma:19` `giCancha:31` `giRayado:34` `giFrente:41` `giCasco:59` `giCerchas:65` `giCatre:66` `giNuevo:69` `giViejo:92` `giRayado2:103`

## js/mundo/maipu-campus-rubros.js — 6 KB, 30 líneas
`caPupitre:4`

## js/mundo/maipu-instituto.js — 14 KB, 101 líneas
_bloques: a0..a1 de punta a punta, b0..b1 el cuerpo cerrado, g = lado de la galería que da al patio_
`INC:9` `IN_BL:12` `IN_FR:13` `institutoConstruir:17` `inPlataforma:21` `inBloque:30` `inGaleria:35` `IN_PU:49` `inBaranda:51` `inVidriera:54` `inPatio:73` `inTecho:92`

## js/mundo/maipu-instituto-recinto.js — 8 KB, 44 líneas
_reja de barrotes a lo largo de una línea quebrada; h = alto, cae = cuántos paños faltan (de 0 a 1)_
`caReja:5` `inRecinto:10` `inSur:29`

## js/mundo/maipu-universidad.js — 12 KB, 81 líneas
_banda de ventanas de un piso: vano oscuro, vidrios y palillos claros; s = cara, c = plano_
`UNC:9` `universidadConstruir:11` `unBanda:20` `unFrente:23` `unLados:43` `unAtras:52` `unTerraza:57` `unRecinto:67`

## js/mundo/maipu-transversal.js — 14 KB, 72 líneas
_[centro x, z, ancho de oriente a poniente, largo de norte a sur, giro en grados]_
`PT_H:6` `PT_P:10` `ptToldo:13` `ptMesas:16` `ptJardinera:17` `PT_M:18` `transversalConstruir:19` `ptMesas2:71`

## js/mundo/maipu-transversal-frente.js — 6 KB, 41 líneas
_la franja entre la solera y la vereda es de esta cuadra: sin árboles sueltos del mapa general_
`PT_T:4` `transversalFrente:8` `ptSeto:9` `ptCerco:12` `ptTramo:13` `ptEsquina:39`

## js/mundo/maipu-bomberos.js — 13 KB, 74 líneas
_chaquetón colgado con su casco; rollo de manguera_
`BOM:6` `BOC:8` `boTraje:10` `boRollo:11` `bomberosConstruir:44` `bomPatio:62`

## js/mundo/maipu-abril-poniente.js — 13 KB, 58 líneas
_banda de plancha acanalada en el frente norte_
`apPlancha:22` `abrilPonienteConstruir:23` `apVereda:49`

## js/mundo/maipu-abril-carmen.js — 15 KB, 69 líneas
_hilera de ventanas simuladas del piso alto_
`ACC:9` `acAltos:11` `abrilCarmenConstruir:12` `suMuralito:41` `acColegio:43` `acSur:56` `giRayadoEn:68`

## js/mundo/maipu-rodriguez.js — 15 KB, 69 líneas
_esquina de dos pisos, beige, con franja naranja hacia la calle_
`rodriguezConstruir:11` `suHilera:49` `rzCalle:52`

## js/mundo/maipu-abril-norte.js — 11 KB, 48 líneas
_edificio verde angosto de tres pisos_
`abrilNorteConstruir:5` `apPlanchaE:23` `anFrente:25`

## js/mundo/maipu-plaza-monumento.js — 13 KB, 86 líneas
_terraza de la pirámide, en tierra apisonada con parches, y la explanada de pastelones con franjas oscuras_
`MMC:9` `mmH:11` `monumentoConstruir:14` `MM_SEND:15` `mmSuelo:17` `mmMuros:28` `mmPiramide:43` `mmMuebles:65` `mmVerde:79`

## js/mundo/maipu-chacabuco.js — 9 KB, 52 líneas
_edificio por su frente sur: de x0 a x1, fachada en zf, fondo L_
`cjToldos:8` `chacabucoConstruir:9` `giRayadoO:36` `cjCalle:38`

## js/mundo/maipu-obra.js — 16 KB, 78 líneas
_fuente de soda azul con toldos verdes_
`obraConstruir:6` `obFrente:29` `obGrua:70` `OB_N:77`

## js/mundo/maipu-colonia.js — 10 KB, 48 líneas
_estar: sillón contra el muro, mueble del televisor al frente y alfombra_
`LC_OCUPA:23` `LC_MURO:24` `lcCobertizo:28` `lcCasa:31` `LC_CASAS:45` `coloniaConstruir:47`

## js/mundo/maipu-colonia-plaza.js — 10 KB, 55 líneas
_fila de casas pareadas del condominio: dos pisos blancos con techo de teja roja; una puerta por casa_
`lcFila:7` `coloniaPlazaConstruir:12` `lcSuelos:26` `lcPlaza:32` `lcCerco:40` `giRayadoN:46` `lcSitio:48`

## js/mundo/maipu-barrios.js — 13 KB, 61 líneas
_huellas del mapa que pisaban algo hecho a mano: [x,z] en décimas -> medida recortada_
`LB_ZONAS:5` `LB_AJUSTE:7` `lbPisa:10` `lbPartes:12` `lbLocal:18` `lbEscuela:23` `lbObstaculos:28` `barriosConstruir:30` `lbBlock:49` `blocksConstruir:54` `lbPatio:56`

## js/mundo/maipu-barrios-sitios.js — 6 KB, 39 líneas
_edificio blanco de tres pisos, revestido en planchas_
`sitiosConstruir:6` `LB_SUR:15` `lbEriazo:17` `lbChacabuco:32`

## js/mundo/maipu-barrios-plazas.js — 4 KB, 26 líneas
_centro aproximado de cada área; quedan fuera la plaza, la ex Medialuna, el Templo y los bandejones_
`LB_PLAZAS:5` `barriosPlazas:6` `lbJuegos:23`

## js/mundo/maipu-rejas.js — 4 KB, 35 líneas
_reja de barrotes planos con postes; h: alto. A veces falta un barrote o hay un paño botado_
`RJC:4` `rejaCalle:6` `hojaAspa:12` `hojaRecta:14` `jardinera:16` `rejasConstruir:17`

## js/mundo/maipu-medicos-muebles.js — 25 KB, 138 líneas
_registra los recintos: una unidad de detalle por sector de ~26 × 18 m, con cada nivel en mallas aparte, y las _
`MDC:6` `mdLocal:9` `mdSectores:20` `mdTab:28` `mdVano:30` `mdPuerta:32` `mdTirado:38` `mdPiso:41` `mdZocalo:42` `mdEscritorio:45` `mdGiro:48` `mdCamilla:50` `mdLavabo:53` `mdBiombo:55` `mdCarro:56` `mdAtril:57` `mdCaido:58` `mdPantalla:59` `mdMonton:128`

## js/mundo/letras-formas.js — 28 KB, 35 líneas
`LETF:4`

## js/mundo/letreros-datos.js — 7 KB, 68 líneas
`LET_REAL:4`

## js/mundo/letreros.js — 14 KB, 92 líneas
_los que salen de lo que hay de verdad en ese punto (letreros-datos.js); sin K, W, X ni Ñ, que no están en letr_
`LET_RUBRO:5` `LET_FAMILIA:19` `LET_FIJAS:21` `LET_PUESTAS:22` `LET_CERCA:25` `letReal:27` `letLista:33` `avisoPone:45` `LET_ESTILO:69` `letForma:71` `letrasPone:79`

## js/mundo/rubros-reales.js — 23 KB, 117 líneas
_[x, z del letrero, rubro que tenía, rubro real]_
`RUB_REAL:5` `RUB_PUESTOS:9` `rubroReal:10` `RR_IZQ:12` `rrBotella:13` `rrBotellero:15` `rrRueda:17` `rrCamilla:19` `rrBiombo:20` `rrTambor:21` `RR_SILLAS:22` `rrIslas:24` `rrPool:26` `rrPrenda:32` `rrManiqui:41` `rrVentanilla:49`

## js/mundo/interior-fondo.js — 7 KB, 55 líneas
_antes de armar: hasta dónde llegaba cada lote. Después se le pasa a fondoPinta_
`fondoMarca:7` `FONDO_NO:8` `fondoPinta:9` `FONDO_MERCA:17` `fondoAnota:21` `fondoLuz:23` `fondoMerca:29` `fondoSaqueado:36` `fondoGaleria:48`

## js/mundo/piezas-gastadas.js — 12 KB, 99 líneas
_casi rectangular por un lado y mordida por otro; el canto cae a plomo, con dientes, sin bisel parejo_
`gasMalla:7` `gasCascote:17` `gasCascajo:26` `gasToldo:31` `gasLona:43` `gasQuiosco:55` `gasMoho:75` `GAS_POSTE:79` `gasPoste:80`

## js/mundo/frentes-mall.js — 8 KB, 52 líneas
_tinta que se lee sobre ese fondo ya sucio_
`MALL_PAL:4` `mallLetra:11` `mvZapato:19` `mvFrasco:24` `mvCaja:26` `mvBusto:30` `mvLentes:33` `mvOso:35` `MALL_COSA:36` `mallCosa:39`

## js/mundo/lona-caida.js — 4 KB, 29 líneas
_el armazón caído: [desde, hasta, alto en cada punta]. La lona descansa encima y cae a los lados_
`feLona:4`

## js/mundo/carpas-feria.js — 7 KB, 55 líneas
_mugre de la lona, de 0 a 1: chorreras que bajan de la punta, y barro y verdín donde se junta el agua, cerca de_
`fePano:10` `feFaldon:19` `feMeson:26` `feCarpa:35` `feSombrilla:45` `feCosas:54`

## js/mundo/pie-muros.js — 4 KB, 37 líneas
_frente de un local, avisado por quien lo arma: dos puntas y un punto hacia la calle, en (x,z) del mundo_
`PIEM:6` `pieLocal:8` `pieMuros:11` `cielo:35`

## js/mundo/veredas-quebradas.js — 6 KB, 55 líneas
_recorta el polígono P [[x,z]…] dejando el lado donde (p-o)·n < 0_
`quebCorta:6` `quebrada:11` `quebGrieta:35` `veredasQuebradas:42`

## js/mundo/calzada-quebrada.js — 6 KB, 50 líneas
_a menos de d de una raya, flecha o cruce pintado_
`CALQ:5` `calqBache:10` `calqGrieta:36` `calzadaQuebrada:40`

## js/mundo/veredas-rotas.js — 8 KB, 52 líneas
_un piso de pastelones recién puesto: polígono convexo [[x,y,z]…] parejo y su color_
`VROT:5` `VROT_L:6` `vrotAnota:8` `vrotCubre:11` `vrotPiso:14` `vrotLibre:17` `vrotLosa:20` `veredasRotas:31`

## js/mundo/vitrinas.js — 10 KB, 71 líneas
_[palabras por renglón, letra, fondo, tinta, dibujo]_
`AFIC:5` `aficTextura:9` `aficPone:41` `VIDRIO_GL:48` `VIDRIO_REFLEJO:53` `vidrioViejo:55` `VINILO_GL:60` `viniloMaterial:65` `LACA_POLVO:70`

## js/mundo/envases.js — 5 KB, 41 líneas
_[palabra, letra, fondo, franja, tinta, dibujo]_
`ENV:5` `envTextura:11` `envCara:39`

## js/mundo/maipu-citypoint.js — 22 KB, 186 líneas
_vinilo pegado por dentro de una vitrina que da al oriente: desteñido y soplado, se fue arrancando en tiras des_
`cpVinilo:9` `CP_W:17` `CP_F:18` `CP_TW:19` `CP_FOSO:20` `CP_SUB:21` `CP_MEC:22` `CPC:23` `CITYPOINT:26` `cpRec:28` `mrCityPoint:30` `cpVer:42` `cpSuelo:47` `cpLosa:53` `cpSuelos:54` `cpPlacas:67` `cpVentanal:69` `cpAcceso:72` `CP_RUBROS:76` `cpLetra:77` `cpDisco:82` `cpPlaca:84` `cpPatio:123` `cpBajada:139` `cpTorre:150` `cpTechos:166` `cpLejos:179`

## js/mundo/maipu-citypoint-locales.js — 27 KB, 120 líneas
_góndola doble alta: casi pelada, con alguna repisa descolgada y cabecera de color_
`CPM:5` `cpGondola:8` `cpCaja:14` `cpCarro:16` `cpMural:19` `cpFrutero:20` `cpColgador:45` `cpMuroRopa:46` `mlCorre2:82` `CP_COL:93` `CP_HOYO:96` `CP_LOCALES:97`

## js/mundo/maipu-citypoint-interior.js — 18 KB, 143 líneas
_plantas de cada nivel (para piso y cielo) y vacíos que las atraviesan_
`CP_PLANTA:7` `CP_VESC:9` `CP_VCAE:11` `cpTrozos:12` `cpTramo:37` `cpEscala:42` `cpMecanica:56` `cpTrancas:65` `cpCaida:79` `cpMarco:89` `cpRecinto:91` `CP_LADOS:101` `cpTienda:103` `cpVestibulo:108` `cpComidas:120` `cpMuros:128` `cpHall:133`

## js/mundo/maipu-meds.js — 13 KB, 98 líneas
_solo se dibuja el nivel en que se está; en la escala, también los vecinos; desde la calle, el primero; desde l_
`ME_W:7` `ME_UW:8` `ME_R:9` `ME_ESC:10` `MEC:11` `MEDSE:12` `mrMeds:13` `meVer:25` `meCinta:28` `meJuntas:30` `ME_STACK:32` `meVanosN:33` `meAltos:36` `mePrimero:56` `ME_VU:78` `meUltimo:79` `meTechos:85` `meLejos:94`

## js/mundo/maipu-meds-interior.js — 12 KB, 68 líneas
_recepción del instituto, espera junto a la escala y restos en los pasillos_
`ME_LADOS:19` `meMarco:20` `mePizarra:36` `ME_LOCALES:51`

## js/mundo/maipu-sur-base.js — 14 KB, 104 líneas
_desde la calle se dibuja el primer piso; adentro, el piso propio; en la escala, también los vecinos_
`SUR_HECHOS:7` `SUC:8` `SU_TORRES:10` `suTorre:11` `suVer:22` `suMarco:24` `suFalso:36` `suVentana:37` `suLetrero:40` `suJuntas:43` `suCortina:45` `suDiagonal:47` `suChaflan:50` `suClima:52` `suReja:54` `suB:60` `suFalsaB:80` `SUC_LOCAL:82` `suRubro:84` `suTexto:87` `suCenefa:89` `suRejaB:98` `suReserva:101` `mrSur:103`

## js/mundo/maipu-sur-rubros.js — 10 KB, 48 líneas
_minimercado de esquina: murales de frío al fondo, góndolas bajas, mesón de caja y máquina de café_

## js/mundo/maipu-sur-esquina.js — 12 KB, 77 líneas
_muros: zócalo, franja roja y blanca a media altura, hormigón gris con juntas_
`SE_MINI:7` `SE_DENT:35` `SE_OFI:58` `suEsquina:75`

## js/mundo/maipu-sur-clinica.js — 5 KB, 32 líneas
_portal rojo de la óptica, con la cortina a medio subir_
`SC_LOTE:6` `SC_E:7` `suClinica:30`

## js/mundo/maipu-sur-galeria.js — 17 KB, 108 líneas
_a = x - 30 a la altura de cada bloque_
`SG_A:8` `SG_TIPOS:10` `SG_HONDO:22` `SG_LETRA:23` `sgHilera:24` `SG_N:32` `SG_ISLAS:53` `sgLucarnas:56` `sgCerchas:58` `sgCampana:60` `sgIsla:62` `sgManiqui:68` `sgLona:70` `SG_PASAJE:74` `sgFuera:75` `SG_OESTE:96` `sgOeste:97` `SG_ESTE:101` `sgEste:102` `suGaleriaPH:105`

## js/mundo/maipu-sur-5abril.js — 15 KB, 77 líneas
_galpón de hormigón rayado, al sur del paso de autos_
`suAbril:75`

## js/mundo/maipu-sur-pajaritos.js — 10 KB, 60 líneas
_funeraria y el local de parapeto blanco, con portal de pilares de madera_
`suMarcoMalla:53` `suPajaritos:56` `suToldo:58`

## js/mundo/maipu-sur-salud.js — 7 KB, 41 líneas
_frente: ventanas con cortina a los lados y acceso al centro_
`SS_A:7` `SS_E:8` `suSalud:39`

## js/mundo/maipu-sur-poniente.js — 12 KB, 57 líneas
_galería La Colonia: cuerpo blanco de dos pisos, alero de tejas y pasillo de puestos de ropa_
`suPoniente:55`

## js/mundo/maipu-sur-parroquia.js — 7 KB, 46 líneas
_techo: esquinas bajas, cumbrera en diagonal de norte a suroriente_
`sqFuera:25` `suParroquia:41`

## js/mundo/maipu-sur-manzana.js — 13 KB, 72 líneas
_hogar: camas armadas sin ropa, sillones corridos y repisas de loza casi vacías_
`SM_PAL:16` `SM_T:17` `SM_E:40` `SM_C:55` `suManzana:70`

## js/mundo/maipu-sur-monumento.js — 17 KB, 77 líneas
_tira de locales iguales: q = lista de "tipo:rubro:botín" (a abierta, v vitrina, c cerrada, t tapiada)_
`suMural:9` `SN_K:71` `suQuioscos:72` `suMonumento:75`

## js/mundo/maipu-sur-casas.js — 19 KB, 107 líneas
_frontón de otro color: triángulo pegado al hastial, por tramos_
`scPuerta:8` `scFronton:10` `scCasa:11` `scBalcon:15` `SC_MURO:72` `scMuro:73` `SC_PATIO:74` `scPatio:75` `SC_RC:81` `SC_CAJAS:103` `suCasas:104`

## js/mundo/maipu-real.js — 14 KB, 204 líneas
_uso de cada categoría en edificio() (muebles-publico.js): kind de los pisos de arriba, g del primer piso_
`MAIPU_REAL_ON:6` `MR_USO:8` `MR_GRANDE:10` `mrFachada:13` `MRL:25` `MR_PROGRAMA:40` `mrProgramar:54` `MR_FACHADA:71` `mrAjuste:78` `mrPaneles:93` `MR_ESTILO:103` `mrFranjas:108` `maipuReal:128` `maipuArboles:197`

## js/mundo/matas.js — 2 KB, 19 líneas
_lo que tapa el suelo donde podría salir pasto: [x, z, coseno, seno, medio largo, medio ancho] de cada paño de _
`CAIDO_SOBRE:5` `mataForma:8`

## js/mundo/maipu-plaza-metro-base.js — 17 KB, 184 líneas
_textura repetible pintada a mano, con su relieve y rugosidad_
`PZM:5` `pzTex:12` `pzMateriales:20` `PZ_ESC:93` `pzV:95` `PINTADO:97` `pzP:98` `pzPiso:113` `pzCorta:122` `pzDentro:125` `pzCaja:127` `pzBarra:137` `PZ_UV:146` `pzMancha:147` `pzHoja:152` `pzMata:154` `pzBaranda:159`

## js/mundo/metro-fotos.js — 3 KB, 29 líneas
_relieve y aspereza: f=fuerza, ns=escala del relieve, a/b=aspereza minima y maxima, ch=charcos_
`juego:13` `poner:22`

## js/mundo/maipu-plaza-metro.js — 27 KB, 286 líneas
_prado poniente: del borde de la terraza (0,15) al murete que baja hacia las graderías_
`PZ_W:15` `pzPradoNO:25` `PZ_ESCALAS:32` `pzEscY:43` `PZ_EXPL:45` `PZ_RNO:47` `PZ_RSE:48` `PZ_RNE:49` `PZ_CUE:50` `PZ_PNO:51` `PZ_PO:52` `PZ_PE:53` `PZ_PS:54` `PZ_FOSO:55` `PZ_BAJO:57` `pzSuelo:65` `PZ_BORDE:67` `PZ_TAPA:69` `PLAZA_METRO_IDS:71` `plazaMetroSin:73` `pzFilas:82` `pzChoques:91` `PZC:113` `pzMuro:115` `pzDibujaEscala:122` `pzRelleno:140` `pzZonas:147` `pzPasto:157` `pzMalla:164` `pzDibuja:170` `pzPuente:250` `maipuPlazaMetro:282`

## js/mundo/maipu-plaza-metro-accesos.js — 11 KB, 104 líneas
_pabellón: nave de 9 x 14,8 m. reja: lado abierto, "n" o "s"_
`PZN:4` `pzPabellon:7` `pzQuiebre:52` `pzBajada:57` `plazaAccesos:82`

## js/mundo/cierre-pm01.js — 14 KB, 135 líneas
_lo que choca a una Pesadilla: lo de todos, más el recinto entero_
`CIERRE:6` `qMob:16` `cierreEcha:22` `CIE:30` `cierreTramo:32` `cierreOfrece:51` `cierreSacos:55` `cierreInstalar:59` `cierreCompuerta:65` `cierreTecho:84` `cierreHoja:91` `cierreMueve:100` `cierreAcopio:107` `cierrePM01:111`

## js/mundo/maipu-plaza-metro-mobiliario.js — 14 KB, 124 líneas
_transforma puntos locales: gira yaw sobre su base y se tumba "cae" radianes hacia +x local_
`pzQuitasol:7` `pzFarol:21` `pzFarolito:29` `pzBanca:36` `pzMacetero:42` `pzParadero:50` `pzToldo:59` `plazaMobiliario:67` `pzVallas:95` `pzRespiradero:100` `pzPlazoleta:107` `pzGlorieta:115`

## js/mundo/raices.js — 4 KB, 31 líneas
_Q: puntos [x, y, z, radio] del eje; col: color [r,g,b]; W: azar. Tubo aplastado de 8 lados con vetas a lo larg_
`raizTubo:6` `raicesArbol:16` `hojasContra:26`

## js/mundo/arboles-taza.js — 4 KB, 31 líneas
_x, z: tronco; y: suelo; w, d: medidas de la taza; seca: tierra más clara_
`ARB_TAZAS:4` `arbolTaza:6` `arbolTazaArma:8` `arbolesTazas:23`

## js/mundo/maipu-plaza-metro-arboles.js — 9 KB, 81 líneas
_árbol de copa (el dibujo, en arboles.js). tipo: 0 plátano (ancho), 1 quillay (cerrado y oscuro), 2 seco_
`pzAlcorque:4` `pzArbol:9` `pzArbolito:14` `pzConifera:20` `pzPalma:21` `PZ_PRADOS:23` `pzParque:34` `plazaArboles:55` `qBoxesLibre:80`

## js/mundo/maipu-plaza-metro-ruina.js — 10 KB, 76 líneas
_montón de escombros con polvo debajo. choca: si estorba el paso_
`pzEscombros:5` `pzBolsa:13` `pzChorreo:24` `pzLosaRota:26` `plazaRuina:30`

## js/mundo/maipu-avenidas.js — 11 KB, 100 líneas
_andenes y bandejones a 0,15 m: contorno y lado de la solera amarilla se pinta entero_
`AV_LOSAS:6` `AV_SEP:18` `AV_ZONAS:20` `avenidasSin:23` `AVC:30` `avMateriales:32` `avTrazos:45` `avLosa:46` `avenidas:53` `avMarcas:65` `avTapa:88` `AV_SUMI:98` `avSumideroPone:99`

## js/mundo/maipu-avenidas-objetos.js — 16 KB, 108 líneas
_refugio de andén: losa plana de canto rojo sobre una fila de columnas al centro, con banca a ambos lados. eje:_
`avRefugio:6` `avCabeza:19` `avSemaforo:25` `avPoste:33` `avNeumatico:43` `avObjetos:44` `avBache:80` `avDerrumbe:86`

## js/mundo/cruce-control.js — 5 KB, 44 líneas
_saco de arena lleno: almohada aplastada con las puntas cosidas. Cae un poco distinto cada vez_
`cruSaco:7` `cruSacos:16` `cruceControl:20`

## js/mundo/suelos-fotos.js — 3 KB, 21 líneas
_la imagen es gris medio y el color del material la oscurece. Sin nada de aspereza la foto se veía negra: el br_
`SUELO_M:5` `suelosFotos:6`

## js/mundo/veredas-acabado.js — 29 KB, 210 líneas
_qué acabado lleva cada tipo de suelo de la grilla: [material, color]_
`VR_SUELO:8` `VR_TRIZ:12` `VR_RUIDO:13` `vrSombrea:14` `VR_GL_BAL:24` `VR_GL_PAS:47` `VR_GL_TIE:50` `VR_GL_SOL:54` `VR_GL_ASF:69` `VR_GL_PLA:88` `vrMateriales:95` `vrCorta:128` `vrBorde:131` `vrAdentro:134` `vrPerfil:136` `VR_Y:138` `vrSolera:139` `vrBandejones:143` `vrBarrios:151` `BAL:157` `vrSector:169` `VR_PARCHES:181` `vrParche:182` `vrDesgaste:187` `vrSumideros:203` `veredasAcabado:209`

## js/mundo/veredas-radier.js — 5 KB, 42 líneas
_escobillado y arena, solo de cerca_
`RAD:5` `RAD_GL:6` `radMaterial:24` `radPano:29`

## js/mundo/maipu-pajaritos-mision.js — 6 KB, 61 líneas
_por dentro: del hall al pasillo norte, por el costado del atrio y por la puerta de peatones al estacionamiento_
`misionTorreMedica:7` `irPiso:49` `goFloor:50`

## js/mundo/maipu-templo-datos.js — 5 KB, 29 líneas
_rectángulos [x0,x1,z0,z1] del recinto, sin las calles que lo rodean_
`TEMPLO_DATOS:4`

## js/mundo/maipu-templo-base.js — 27 KB, 259 líneas
_de día se oscurece con la distancia: su cara en sombra quedaba del gris justo de la bruma y se borraba_
`TV_X:7` `TV_C:8` `TVS:11` `tvAmbos:13` `tvMundo:14` `tvZona:15` `TVREG:17` `tvPieza:18` `tvReg:19` `TVC:21` `TVM:24` `TV_NIEBLA:25` `tvNiebla:27` `tvMateriales:29` `TVB:80` `TVAIRE:81` `tvAire:82` `tvBuf:83` `tvCara:85` `tvCaraW:86` `tvTapa:102` `tvChoque:104` `tvPrisma:109` `tvCaja:125` `tvCil:128` `tvSup:139` `tvBarra:152` `tvBarraW:153` `tvMuro:164` `tvCaracol:203` `TV_DENTRO:214` `tvMallas:215` `tvRejasLejos:229` `tvVer:239` `tvGradas:241` `tvChoqueF:254`

## js/mundo/maipu-templo-exterior.js — 18 KB, 188 líneas
_ángulo en que el radio R corta la línea v=f(u)_
`TVH:5` `TV_HC:6` `TV_HL:7` `TV_LIM:9` `TV_LAT:10` `TVO:15` `TV_BRAZO:22` `tvBulbo:24` `tvPlataforma:26` `tvMata:51` `tvVidrio:53` `tvEn:60` `tvAbside:63` `tvBrazo:87` `TV_ESCAL:106` `tvCrucero:107` `tvVanoTramo:128` `TV_M2:130` `tvManto2:131` `tvMantos:137` `tvIntermedio:160` `TV_TER:165` `tvAla:166`

## js/mundo/maipu-templo-torre.js — 21 KB, 196 líneas
_contrafuerte: cada escalón se recoge 80 cm_
`TVT:5` `tvTorreBase:6` `tvTorreon:25` `tvFrente:55` `tvVitral:82` `tvCoro:93` `tvMirador:108` `tvCampanario:149` `tvTrozo:180` `TV_CASCOTE:183` `tvEscombro:185`

## js/mundo/maipu-templo-enseres.js — 14 KB, 76 líneas
_canasto de mimbre con flores secas, en pie o volcado_
`tvTope:8` `tvSilla:10` `tvReclina:14` `tvConfesionario:18` `tvVelas:27` `tvCandelabro:29` `tvFlores:33` `tvEstacion:38` `tvLienzo:43` `tvLampara:48` `tvSaco:52` `tvColchon:55` `tvBidon:56` `tvJaba:59` `tvBidonAgua:61` `tvToldo:63` `tvLosaRota:67` `tvRepisa:73`

## js/mundo/maipu-templo-ruina.js — 21 KB, 154 líneas
_bordes rasgados y el tramo que arrancaron, hecho un rollo_
`tvAlfombra:5` `tvSucio:15` `tvMenudo:26` `tvZocalos:31` `tvVestirAltar:37` `tvVestirNaves:54` `tvVestirCapillas:73` `tvVestirCamarin:89` `tvVestirVestibulo:96` `TV_CAMPO:109` `tvVestirCrucero:111` `tvCampamentos:120` `tvDerrumbes:133` `tvVestirMirador:146` `tvRuina:151`

## js/mundo/maipu-templo-nave.js — 17 KB, 162 líneas
_zócalo gris azulado de 3,5 m en las alas y el crucero_
`TV_LUGARES:5` `TVP:8` `tvBanca:10` `tvPisoNave:20` `TV_LIBRE:28` `tvBancas:29` `tvPresbiterio:45` `tvRetablo:69` `TV_CAM:85` `tvDeambulatorio:86` `tvCapillas:111` `tvVestibulo:126` `tvTechos:140` `tvGrieta:148` `tvDano:150` `tvNave:155`

## js/mundo/maipu-templo-explanada.js — 17 KB, 143 líneas
_eje de cada columnata, de la escalinata hacia el oriente_
`TVX:5` `tvCurva:12` `tvColumnata:18` `tvSuelos:56` `tvCapilla:71` `tvJinete:91` `tvMonumento:100` `tvBanos:111` `tvArbol:119` `tvParque:122` `tvExplanada:139`

## js/mundo/maipu-templo-rejas.js — 8 KB, 69 líneas
_paño de barrotes entre a y b: up es hacia dónde suben (vertical, inclinado o acostado)_
`TV_REJA:5` `TV_PORTONES:6` `tvPano:8` `tvHoja:15` `tvRejas:23` `tvAndamio:50` `tvRutas:61`

## js/mundo/maipu-templo-solido.js — 235 KB, 190 líneas
`TEMPLO_SOLIDO:4` `tvSolido:189`

## js/mundo/maipu-templo-relieve.js — 1 KB, 10 líneas
`TVR_N:6` `temploRelieve:8`

## js/mundo/maipu-templo.js — 1 KB, 19 líneas
_suelo del recinto: tierra y pasto a la altura de las veredas, con su solera; las calles vecinas quedan afuera_
`tvRecinto:5` `maipuTemplo:12`

## js/mundo/maipu-comunidades.js — 5 KB, 71 líneas
_¿cabe una persona de pie en (x,z)? y: alto del suelo_
`COMUNIDADES:38` `comLibre:40` `comLargo:45` `comSuelo:47` `comunidadesConstruir:48`

## js/mundo/maipu-calle.js — 6 KB, 43 líneas
`CALLE_LUGARES:4`

## js/mundo/maipu-colapso.js — 9 KB, 76 líneas
_marco local: u a lo largo, v a lo ancho_
`COLAPSO:6` `CLP_MANTA:7` `clpMarco:9` `clpBlando:13` `clpSuero:23` `clpZapatos:24` `clpSuelo:26` `CLP:34` `clpCabe:58` `colapsoConstruir:64`

## js/mundo/menudencias.js — 20 KB, 148 líneas
_en la calle, la ráfaga les levanta la punta a hojas y diarios (aV: cuánto; los de interior no lo traen y no se_
`MND:5` `mndMaterial:6` `mndMalla:41` `MNDP:50` `MND_MONTON:98` `mndMonton:140` `mndGeo:147`

## js/mundo/fachadas-muros-datos.js — 48 KB, 36 líneas
`FACH_MUROS:3`

## js/mundo/fachadas-techos-datos.js — 16 KB, 15 líneas
`FACH_TECHOS:3`

## js/mundo/fachadas.js — 16 KB, 97 líneas
_caja; sin: caras que no se ven ("zyx" en minúscula la de atrás, en mayúscula la de adelante). Los cantos de ab_
`FACH:5` `fachPieza:7` `fachAspas:21` `FACH_G:24` `FACH_K:60` `FACH_TONO:62` `fachadasArma:63` `fachadasPaso:77` `REPET:84` `loteMaterial:85` `repetidosArma:87` `repetidosPaso:93`

## js/mundo/remates-datos.js — 108 KB, 67 líneas
`REMATES:3`

## js/mundo/remates.js — 3 KB, 32 líneas
_el tono es del edificio: cambia cada 16 m de mapa_
`rematesArma:4`

## js/mundo/escenas-calle-libres.js — 18 KB, 97 líneas
`ECA_LIBRES:3`

## js/mundo/muro-caido.js — 11 KB, 70 líneas
_paño de muro caído, con el estuco hacia arriba: hiladas de ladrillo con traba que asoman en el canto quebrado _
`PANO_ESTUCO:6` `caidoPano:9` `caidoLadrillo:37` `caidoCadena:39` `caidoLoma:51` `caidoPiedra:59`

## js/mundo/calle-caidos.js — 10 KB, 76 líneas
_cable suelto: curva lisa por los puntos Q [a, alto, b] y, en la punta, los hilos de cobre abiertos_
`caidoCable:6` `caidoMarco:10` `CAIDO_GRIS:14` `caidoTrozos:16` `CAIDO_PANOS:19` `caidoApoyo:21` `CAIDO_T:24` `caidoTronco:58` `caidosReparte:64`

## js/mundo/escenas-calle.js — 10 KB, 89 líneas
_medio largo, alto y medio fondo de lo que choca de cada mueble (del modelo, sin adornos)_
`ECALLE:5` `ECA_M:7` `ECA_T:11` `ECA_ORDEN:33` `ecaLibres:35` `escenasCalle:39` `escMete:79` `escDibuja:81`

## js/mundo/calle-detalle.js — 5 KB, 35 líneas
_agua empozada: cuatro siluetas de borde irregular y espejo oscuro. Sin relieve propio: three (empaquetar-three_
`CDET:5` `cdetAgua:7` `calleDetalle:12` `CUN:19`

## js/mundo/hojarasca.js — 5 KB, 42 líneas
_alto del suelo justo en el punto (comSuelo toma todo el cuadro de la grilla, y junto a una solera ya da el alt_
`HJR:5` `HJR_ARB:6` `hojarascaMaterial:7` `hjSuelo:12` `hojarascaPone:14` `hojarascaMonton:21` `hojarasca:22`

## js/mundo/pasto.js — 8 KB, 59 líneas
_alto del triángulo t en (x,z), o null si cae fuera; o: si viene, recibe el color del suelo ahí_
`PASTO:6` `pastoPrepara:8` `pastoEn:20` `pastoGeo:23` `pastoMaterial:26` `PASTO_MAX:36` `pastoMalla:37` `pastoPlanta:40` `pastoAire:51` `pastoPaso:52`

## js/mundo/lotes-juntos.js — 8 KB, 70 líneas
_cuánto brilla y cuánto es metal también caben en cada vértice (junRM, acabado.js), si no vienen de una imagen:_
`juntarAspecto:8` `juntarGrupo:19` `juntarVecinos:44` `juntarBufer:49`

## js/mundo/pasillo-acabado.js — 11 KB, 77 líneas
_rectángulo en metros del mundo; o.tipo: "placas" (cielo de placas) o "tubos" (cañerías a la vista) · o.franja:_
`PASA:6` `pasilloAnota:10` `pasilloViste:14` `LUZ:26` `cuelga:67` `escalaViste:70` `pilarLuz:74`

## js/mundo/interior-detalle.js — 7 KB, 47 líneas
_1. caras que miran hacia arriba, en una grilla de 25 cm: por celda, sus alturas y en qué trozo del edificio es_
`IDET:5` `IDET_CASA:6`

## js/mundo/ensambla-planta.js — 0 KB, 4 líneas

## js/mundo/ensambla-templo.js — 0 KB, 4 líneas

## js/mundo/ensambla-barrios.js — 0 KB, 4 líneas

## js/mundo/maipu-ensamblado.js — 6 KB, 58 líneas
_---- Campamentos de Pesadillas por barrio: cada una donde tiene sentido su miedo (jaurías al sur y poniente, b_
`ZCAMPS:7`

## js/mundo/ensambla-calle.js — 0 KB, 5 líneas

## js/mundo/ensambla-detalle.js — 1 KB, 5 líneas

## js/mundo/ensambla-veredas.js — 0 KB, 5 líneas

## js/mundo/ensambla-lotes.js — 2 KB, 37 líneas
_respiraderos de vapor_
`RAIN:30`

## js/mundo/duelo-arena.js — 7 KB, 104 líneas
_desde aquí, coordenadas respecto del centro_
`ARENA:6` `dueloArena:22` `pared:41`

## js/mundo/tunel-l5.js — 11 KB, 105 líneas
_muros, techo y cierres_
`CN_:6` `tunelArma:10` `TELA:52` `tunelAnden:79` `tunelVia:89`

## js/mundo/metro-niveles.js — 4 KB, 49 líneas

## js/mundo/metro-zonas.js — 21 KB, 199 líneas
_piso de la zona: linóleo o goma encima del granito, y su borde pintado a mano, gastado_
`piso:9` `letrero:16` `cortina:28` `calco:35` `franja:37` `uso:44` `estar:58` `esclusa:65` `alijo:86` `comedor:98` `AMP:127` `mando:129` `enfermeria:137` `taller:150` `habitaciones:159` `vestidor:172` `ventilador:185`

## js/mundo/metro-real.js — 59 KB, 670 líneas
_---- cotas (y = cara superior del piso) ----_
`MEZ:10` `PIL0:16` `PASO:26` `lienzo:28` `tex:32` `material:88` `box:99` `bar:117` `muro:123` `luz:129` `matMosaico:132` `matNombre:147` `boveda:157` `muroVano:175` `perfilOval:183` `perfilTunel:189` `marco:192` `escalera:201` `perfil:251` `piedra:267` `derrumbe:271` `baranda:296` `reticulado:303` `pared:319` `vidriada:327` `muroVanoX:332` `papeles:339` `basura:349` `local:360` `mezanina:381` `ascensorPuerta:429` `torniquetes:434` `boleteria:451` `hallLibre:475` `pagadas:492` `OJO:515` `intermedio:516` `ARCO:529` `cambioAnden:530` `brazo:557` `bordesAnden:598` `andenes:607` `tunel:613` `update:644` `build:650`

## js/juego/personajes-datos.js — 2 KB, 34 líneas
`MC_SPRINT:20`

## js/juego/sobrevivientes.js — 2 KB, 15 líneas
_la gente que vive en PM-01 (CONFIG.oficios): cuerpo propio y sin arma (tools/blender/npc/refugio.py). No se el_
`SOBREV:5` `CUERPOS_PM:8` `CUERPOS_GENTE:10` `NOMBRE_MAX:13`

## js/juego/personajes-redondos.js — 21 KB, 272 líneas
_origen de cada hueso en reposo (igual que crearCuerpo): a cada pieza se le resta para dejarla en coordenadas d_
`ORIP:19` `ESF:24` `cajaR:25` `cuerpo:90` `pelo:111` `VOC:112` `mallas:114` `vestirPerro:124` `geos:139` `grupos:146` `vocLocal:155` `PGLB:165` `ROPA:168` `pielLuz:177` `matPiel:188` `matCristal:212` `pielGLB:223` `vestirCuerpo:246`

## js/juego/personajes-vocaciones.js — 16 KB, 207 líneas
_cinta reflectante en brazos (y) o tobillos_
`ATRAS:10` `cintas:12` `mascara:15` `antiparras:20` `rodilleras:25`

## js/juego/personajes-armas.js — 15 KB, 152 líneas
_empuñadura inclinada y guardamonte, comunes a casi todas_
`ARMAS3D:6` `delTaller:37` `INFO:47` `AG_DEF:68` `AG_TIPO:75` `agarre:77` `GEO:84` `MATG:86` `geo:87` `malla:95` `PIEL:102` `IZQ:103` `MFP:106` `manosGLB:107` `manos:115` `vestirArma:144`

## js/juego/personajes-armas2.js — 6 KB, 71 líneas
_lanzables: se toman del cuerpo y asoman del puño_
`PALA:51` `EJE:52` `jala:53`

## js/juego/personajes-agarre.js — 49 KB, 489 líneas
_giro de la mano derecha respecto del cañón, en las armas con gatillo_
`AGARRE:11` `TOMAS:26` `PORTE:32` `torsoDe:63` `_dentro:84` `_saca:92` `_brazoIK:104` `_cruza:153` `_brazoPone:156` `_hombro:158` `agarreManos:170` `_recargaMano:227` `_apoyoIzq:235` `_porte:244` `poseArmaIK:245` `_brazosRetazos:304` `_brazosGeo:310` `_brazosAngosta:324` `_brazosPuno:337` `_brazosHolgura:350` `_fpMarco:363` `_hombroIzqFP:377` `agarreFP:383` `agarreMide:434` `dedosPrepara:458` `_dedos:482`

## js/juego/personajes-deltoides.js — 6 KB, 52 líneas
_los huesos de ayuda de un brazo (K.armL o K.armR): el de la tela, que devuelve, y el de la hombrera_
`DEL_:9` `deltoides:12` `_delHueso:13` `deltoidesViste:27` `deltoidesPone:31`

## js/juego/manos-tabla.js — 15 KB, 225 líneas
`MANOS_TABLA:5`

## js/juego/manos.js — 15 KB, 142 líneas
_el guante terminaba justo en la manga: con las de boca ancha (atleta) quedaba un hueco y se veía a través del _
`MANOS:11` `alarga:31` `geo:45` `mat:65` `quita:73` `saca:83` `viste:85` `calza:102` `calzaI:103` `arma:106` `pide:108` `mueve:112` `pone:138`

## js/juego/personajes-carga.js — 9 KB, 105 líneas
_los dedos cerrados hasta tocar la barra del asa: una vez por bulto y toma. Con la mano de sesgo el índice qued_
`CARGA:6` `_cargaTomas:11` `_cargaDedos:17` `cargarBulto:27` `cargaSuelta:35` `_cargaPlomo:37` `_cargaAsa:48` `_cargaMano:50` `_cargaPose:63` `poseBulto:73` `poseBultoFP:83` `cargaMide:97`

## js/juego/contextura.js — 7 KB, 69 líneas
_ancho del tronco a cada altura: [y, veces el ancho], con paso suave entre una y otra_
`_ctxPerfil:8` `contexturaPone:15` `contexturaSisa:49` `contexturaCuello:60`

## js/juego/ojos-tabla.js — 3 KB, 12 líneas
`OJOS_TABLA:3`

## js/juego/piel-ojos.js — 18 KB, 159 líneas
_centro del ojo de una persona en su modelo ya vestido: la contextura agranda la cabeza desde el cuello_
`OJOS:9` `CARNE_GLSL:17` `pielPoros:40` `OJO_GLSL:52` `OJOG_V:72` `OJOG_F:73` `ojosDe:99` `CARAL:103` `caraCerca:104` `caraLuz:105` `ojosMalla:115` `OJOP_V:123` `OJOP_V2:125` `OJOP_F:131` `OJOP_BASE:142` `ojosPes:148`

## js/juego/caras-tabla.js — 2 KB, 4 líneas
`CARAS_TABLA:3`

## js/juego/caras.js — 32 KB, 274 líneas
_del cuerpo ya vestido a la cabeza de modelado: la contextura agranda la cabeza desde el cuello y el torso ensa_
`CARA_EJE:12` `caraMueve:17` `caraPone:35` `CARA_V:48` `caraDe:133` `peloPartes:141` `peloAlisa:151` `peloHebras:163` `peloMat:170` `bigoteNace:179` `bigotePega:201` `peloArma:206` `trenzaVieja:213` `peloViste:268`

## js/juego/cabeza.js — 41 KB, 280 líneas
_la llama cada archivo piel_<nombre>.js: color de la mejilla e imagen_
`CABEZA:8` `CABEZA_ARCO:9` `CABEZA_BAJA:10` `CABEZA_TIPO:11` `cabezaAbre:13` `CABEZA_PIEL:19` `cabezaPide:20` `cabezaPiel:27` `cabezaRasgos:30` `cabezaForma:35` `cabezaJunta:49` `cabezaAros:61` `cabezaPanuelo:69` `cabezaRef:145` `CABEZA_PLIEGUE:147` `cabezaCierra:148` `cabezaRaices:171` `cabezaDe:178` `CAB_V:179` `cabezaParte:249` `cabezaMat:255` `cabezaViste:277`

## js/juego/rejilla.js — 3 KB, 5 líneas
`REJILLA_UV:3`

## js/juego/cortes.js — 91 KB, 583 líneas
_bajo techo casi toda la luz viene de todos lados: sin la banda del ambiente (am) el pelo negro era una mancha _
`CORTES:5` `CORTE:6` `cortePide:12` `corteMat:16` `cortePar:39` `corteCorreas:44` `corteCentro:61` `gorroAla:63` `gorroCine:76` `alaRuedo:97` `gorroVuelta:107` `cascoMete:126` `vidrioHunde:147` `viseraSube:152` `CAP:163` `capuchaBusca:164` `capuchaCraneo:171` `capuchaAlisa:177` `capuchaPelo:188` `capuchaRuedo:195` `capuchaCinta:215` `capuchaCose:222` `filtrosBusca:230` `filtroRejilla:248` `gomaBusca:266` `gomaParche:272` `gomaLabio:278` `valvulaBusca:297` `valvulaArma:305` `lentesBusca:315` `lentesArma:324` `lentesVidrio:345` `lentesMat:353` `corteGorro:457` `COLETA:488` `coletaViste:489` `corteRedondea:495` `CORTE_FLECO:518`

## js/juego/correas-mascara.js — 16 KB, 99 líneas
_las dos vueltas de la máscara: la de arriba, sobre la coronilla, y la de la nuca_
`MCOR:5` `mcorBusca:7` `mcorArma:24` `mcorLuz:64` `mcorEtiqueta:90`

## js/juego/cejas.js — 32 KB, 235 líneas
_mismo arco y mismo grosor que la ceja pintada (caras.js, «cejas»)_
`cejasNacen:5` `cejaPena:43` `cejasMueve:45` `peloSuma:51` `nacimientoPelos:58` `patillaPelos:82` `peloLleno:150` `flequilloPelos:156` `nucaPelos:190`

## js/juego/pestanas.js — 5 KB, 40 líneas
_el punto de la lámina que tiene esas coordenadas: x a lo largo del ojo, y de la raíz a la punta_

## js/juego/orejas.js — 7 KB, 56 líneas
_los puntos repetidos por las costuras de la foto cuentan como uno; la normal, por área_
`orejasFinas:5` `linternaRedonda:32`

## js/juego/pelo-jugables.js — 9 KB, 68 líneas
_tipo con «desde»: pelo pintado sobre la piel (la médica); se siembra desde esa altura (cada vez más tupido en _
`jugablePelos:16`

## js/juego/gente-trama.js — 9 KB, 95 líneas
_paso: metros que cubre la foto · rel: cuánto levanta el hilo · luz: claros y oscuros · grueso: la misma trama _
`TRAMA:10` `tramaPide:11` `PIEL_TONO:18` `TRAMA_V:20` `TRAMA_CLASE:75` `TRAMA_MANO:80` `tramaPone:82`

## js/juego/trajes.js — 20 KB, 197 líneas
_ropa que corresponde a un nivel del traje (trajes-progreso.js): 1 (el inicial) a 4. El cuerpo sin traje (0) ya_
`TRAJE:8` `_trajeArchivo:17` `trajeCara:28` `cuerpoArma:37` `trajeCarga:46` `_trajeEnsancha:62` `_trajePartes:79` `_trajeSobra:89` `TRAJE_REPARTE:102` `_trajePeso:104` `_trajeReparte:109` `_trajeConHueso:126` `_trajeTapado:132` `_trajeCuerpo:140` `trajeOri:157` `trajeHuesos:162` `trajePiezas:167` `trajeEspalda:181` `trajePone:183` `_trajeViste:191`

## js/juego/trajes-figura.js — 4 KB, 40 líneas
_las piezas que cuelgan se corren con el hueso del que nacen: a cada hueso nuevo le toca el tipo de su padre_
`_figuraTipos:6` `_figuraMalla:8` `_figuraPunto:14` `figuraArma:24` `figuraCola:33`

## js/juego/trajes-color.js — 6 KB, 68 líneas
_¿con ese sexo ("f", "m" o nada: el de siempre) toca el otro cuerpo?_
`TRAJE_OTRO:6` `TONO_GLSL:18` `matTono:25` `trajePinta:40` `TRAJE_ALTO:46` `trajeAlto:47` `trajeMira:53` `tonoTira:56` `tonoElige:67`

## js/juego/trajes-fisica.js — 19 KB, 198 líneas
_nombre de la cadena -> {t: tipo de tela o null, grupo, letra}: "abrigo2b" es la segunda cadena del paño 2 de u_
`TRAJE_CAPS:11` `TELA_BRAZOS:13` `TELA_ALIAS:14` `telaDe:16` `_capDist:23` `trajeCadenas:27` `_trajeBultoDe:47` `BULTO_AIRE:52` `_trajeBulto:53` `PIERNAS:67` `_trajePano:68` `_trajeEn:76` `trajeViento:79` `_trajeCulata:84` `trajeFisica:91` `_trajeAire:110` `_trajeUne:127` `_trajeCubre:132` `_trajeAquieta:144` `_trajeAta:150` `_trajeDobla:168` `_trajeLargo:176` `_trajeGira:177` `trajeOnda:185` `TRAJE_ONDA_GLSL:192`

## js/juego/personajes.js — 4 KB, 45 líneas
_arma un cuerpo completo: el del jugador de este PC y, en red, uno por cada compañero. Aquí solo van los huesos_
`crearCuerpo:9` `mkLeg:13` `mkArm:17` `CUERPO:22` `lucesSiguen:28` `perroCuerpo:32`

## js/juego/personajes-anim.js — 37 KB, 504 líneas
_---- pose del esqueleto (ángulos suavizados) ----_
`PIERNA:8` `iniciarPose:9` `cr:11` `runLeg:15` `PASO0:30` `ritmoPaso:34` `medidaPaso:41` `altoPaso:54` `piernaApoyo:58` `curvaPaso:64` `piernaCarrera:68` `poseCharacter:81` `ACTITUD:289` `actitud:309` `SOSTEN:332` `correBrazos:334` `apuntaAnda:336` `brazosArma:344` `poseArma:379` `_ikFK:423` `manoIzqIK:428` `piernaIK:470` `footIK:478`

## js/juego/personajes-rumbo.js — 5 KB, 57 líneas
_K.rumbo · x, z: velocidad alisada · at: va hacia atrás · atW: cuánto, 0 a 1 · e: rumbo de las piernas respecto_
`rumboPies:9` `pasoIdaVuelta:25` `pasoRumbo:31`

## js/juego/personajes-reposo.js — 17 KB, 158 líneas
_postura base sin moverse: brazos sueltos, rodillas casi rectas y respiración_
`REP_:7` `reposoPose:9` `REP_GESTO:17` `REP_PALMA:32` `reposoPalma:33` `REP_CON:38` `reposoVive:40` `reposoMira:62` `reposoAgachado:69` `reposoAntes:85` `frenaParte:95` `frenaCae:100` `frenaVa:102` `frenaPie:107` `reposoPlanta:109` `pieReposo:128`

## js/juego/primera-cuerpo.js — 7 KB, 81 líneas
_on: manda la primera persona · src, vista: mallas del cuerpo y sus copias · capa: qué se mandó a la capa de la_
`FPC_:10` `FPC:12` `FPC_QUITA:13` `fpCorta:15` `fpArma3:27` `fpCapas:36` `fpAntes:42` `fpDespues:50` `fpPlanta:67`

## js/juego/personajes-parkour.js — 5 KB, 52 líneas
_K.pk · E: números de su vocación · w: cuánto manda · arr: arranque 0 a 1 · dobla: -1 a 1 · tr: resorte del tro_
`PKC_:6` `parkourAnda:8` `parkourRitmo:28` `parkourPose:30` `parkourSuelo:42`

## js/juego/personajes-quiebre.js — 13 KB, 116 líneas
_cuánto manda el resbalón con que se detiene al caer del quiebre (1 recién caído, 0 ya parado)_
`QUI_:5` `quiebreAnda:7` `quiebreDobla:30` `quiebreTope:45` `quiebreAlto:46` `quiebrePose:51` `quiebreSuelo:62` `quiebreGira:70` `quiebreDerrapa:98` `saltaLado:108`

## js/juego/personajes-muro.js — 4 KB, 48 líneas
_el pie en la pared: a "alto" m de la cadera y pegado al muro. La rodilla sale sola_
`MUR_:5` `muroPie:8` `muroPose:12` `muroGira:19` `muroSale:34` `muroMano:41`

## js/juego/personajes-vacio.js — 3 KB, 34 líneas
_después de que el arma pidió sus brazos: la izquierda la suelta y busca equilibrio dando vueltas; sin arma lar_
`VAC_:5` `vacioAnda:7` `vacioPose:18` `vacioBrazos:28`

## js/juego/personajes-sigilo.js — 6 KB, 58 líneas
_fase por segundo. K.sigK elige la medida de cada paso_
`SIG_:6` `pieSigilo:12` `piernaSigilo:20` `rodillaCarga:26` `altoCamina:27` `poseSigilo:33`

## js/juego/personajes-caido.js — 13 KB, 128 líneas
_tiende el cuerpo o acerca al que levanta. K.caeW: cuánto está en el suelo · K.reW: cuánto está arrodillado (0 _
`CAI_:8` `caidoCuerpo:11` `YAC_LARGO:29` `yaceMide:30` `yaceEn:36` `yaceAnda:37` `yaceSuelta:52` `reaSube:60` `reaVa:66` `poseCaido:97`

## js/juego/personajes-ragdoll.js — 20 KB, 188 líneas
_puntos: 0 cuello · 1 cabeza · 2,3 hombros · 4,5 codos · 6,7 muñecas · 8,9 caderas · 10,11 rodillas · 12,13 tob_
`RAG_:6` `RAG_R:8` `RAG_U:10` `RAG_M:12` `RAG_NADA:14` `RAG_PUNTA:16` `ragLimpia:19` `ragEmpieza:20` `ragVive:36` `ragCabeza:47` `ragChoca:52` `ragUne:60` `ragPaso:61` `ragMarco:78` `ragHuesos:80` `ragCuerpo:100` `ragVuelve:119` `ragPiso:127` `ragGira:137` `RAG_TRONCO:143` `ragRueda:144` `ragBrazos:161` `ragPosa:166` `ragArma:174` `ragArmaDe:184`

## js/juego/personajes-tirado.js — 12 KB, 134 líneas
_cada tanto deja de empujar, le busca el pulso en el cuello y acerca la cara a ver si respira: 0 empuja, 1 escu_
`TIR_:9` `tirMiembro:23` `tirAlcanza:31` `tirFloja:38` `tirArrastre:47` `tirPie:70` `tirEspalda:72` `tirToma:82` `tirHunde:89` `tirPeso:93` `tirReanima:98` `tirSujeta:110` `tirMiembros:119` `tirFrena:130`

## js/juego/enemigos-motor.js — 1 KB, 24 líneas
`Z_MEDIDA:5` `zAnimate:9` `zCorpse:18` `updCorpses:23`

## js/juego/zataques.js — 8 KB, 102 líneas
_bordes blandos para un cilindro de luz: se apaga donde la superficie queda de canto, así se ve como un haz y n_
`hazBlando:10` `mesh:25` `kill:26` `hit:33` `SEEN:34` `hint:35` `add:36` `onda:39` `rayo:57` `later:88` `update:91` `clear:93` `busy:94`

## js/juego/particulas.js — 6 KB, 67 líneas
_qué es, según su color: cálido y brillante, chispa; con color y oscuro, gota (sangre, barro, óxido); lo gris, _
`PARTN:6` `pTipo:11` `puff:42` `partLuz:56` `updParts:58`

## js/juego/avisos-piso.js — 18 KB, 147 líneas
_ruido y placas de pavimento quebrado; los usan también las bestias del Templo (bestias-marcas.js)_
`AVPQ:12` `AVP_NADA:13` `AVPS:14` `avpCirculo:15` `avpBanda:16` `avpMedia:17` `AVP_RUIDO:20` `AVP_FS:25` `AVP_VS:28` `AVP_VS_BORDE:29` `AVP_FIN:30` `avpMat:31` `AVP_PISO:33` `AVP_BORDE:46` `avpRoca:50` `avpArma:53` `avpAlto:60` `avpNueva:66` `avpOla:93` `avpFila:103` `avpPiedra:105` `avpCalienta:107` `avpPaso:110` `avpZonaPaso:119` `avpOlaPaso:136`

## js/juego/avisos-piso-pieles.js — 8 KB, 63 líneas
_lomo de agua que corre (avpOla y avpFila): oscuro, con vetas que suben y espuma rota en la cresta_
`AVP_AGUA:7` `AVP_LOMO:19` `AVP_RASGO:23` `AVP_NIEBLA:33` `AVP_PIEL:36` `AVP_TUBO:53` `avpColumna:54`

## js/core/audio.js — 20 KB, 361 líneas
_1. Lluvia urbana (superficie; se apaga bajo tierra y se atenúa en interiores)_
`AUD_VOL:6` `_applyAudioGain:14` `getAudioVol:20` `isAudioMuted:21` `setAudioVol:22` `toggleMute:28` `MUS_ARCHIVOS:36` `MUS_VOL:37` `getMusicaVol:39` `setMusicaVol:40` `_applyMusica:45` `_startMusica:46` `_mkNoiseBuffer:57` `_startAmbient:70` `initAudio:113` `tone:136` `_noiseBurst:152` `AUD_FALTA:168` `_trueno:170` `sfx:176` `updAudio:321`

## js/core/audio-lugar.js — 5 KB, 60 líneas
_quien oye: el jugador, mirando hacia donde mira la cámara; en la cinemática, la cámara_
`AUD_A:10` `AUD_LADO:12` `_oidoPon:14` `_oidoPara:26` `audDesde:39` `audEn:44` `audLuego:46` `audLugares:48` `AUD_BAJA_T:50` `audBaja:51` `AUD_OIDO:55` `audAturde:57`

## js/core/audio-armas.js — 14 KB, 154 líneas
_pasos de una recarga, más graves o agudos según el arma (f: frecuencia del golpe metálico)_
`SFX_MEC:10` `SFX_CAL:17` `SFX_ARMA:21` `SFX_COMUN:58` `AUD_ARM:63` `ECOS:65` `_ecoBuffer:66` `_armSalida:75` `ECO_VOL:87` `_armCapas:89` `armTiroCapas:108` `sfxArma:116` `sfxPaso:135` `SFX_PEGA:140` `sfxPegaBala:147`

## js/core/audio-eco.js — 3 KB, 35 líneas
_un sonido manda parte de lo suyo aquí: solo suena el eco del lugar, y al cambiar de lugar uno se funde con otr_
`ECO:5` `ecoMide:6` `ecoEntra:16` `ecoPone:21` `ecoSale:25` `updEco:30` `ecoReinicia:34`

## js/core/audio-muestras.js — 11 KB, 145 líneas
_criaturas_
`MUE_SFX:7` `MUE_SIN:20` `MUE_SOLO:21` `MUE:23` `mueCarga:25` `mueBaja:35` `mueToca:41` `muestra:50` `mueQuejido:66` `mueBotin:71` `MUE_TIRO:74` `MUE_CARGA:78` `MUE_FIERRO:79` `MUE_FILO:80` `muePasoArma:81` `muePegaBala:82` `mueArma:89` `mueLugar:110` `mueAmbiente:119` `mueCuerpo:131` `updMuestras:141`

## js/core/audio-eleven.js — 5 KB, 65 líneas
_qué variante toca ahora: se reparten como naipes, y la primera de una mano nunca es la última de la anterior_
`ELE:7` `eleCarga:8` `eleAbre:14` `eleCriatura:18` `mueTurno:20` `eleComunes:25` `ELE_TIRO:29` `ELE_BAJO:34` `ELE_CARGA:36` `ELE_CIERRA:40` `ELE_FIERRO:42` `ELE_CAE:43` `elePaso:44` `eleArma:45`

## js/core/audio-pasos.js — 5 KB, 62 líneas
_material (nombre en MATB, AQM o el metro) → piso. Lo que no está no suena propio: pintura, papeles, muebles de_
`PISO_CLASES:7` `PISO_DE:9` `PISO_K:16` `PISO:17` `pisoClase:19` `pisoZona:26` `pisoPon:27` `pisoListo:34` `pisoLee:36` `pisoPisa:43` `PASO_SUYO:52` `muePaso:53` `mueCae:61`

## js/core/musica.js — 4 KB, 49 líneas
_en qué nivel va: para subir pide más peligro que para quedarse, y así no salta de un tema a otro_
`PEL:7` `peligroMide:8` `musicaPide:17` `musicaNivel:24` `musicaApaga:25` `musicaParte:26` `updMusica:33` `musicaReinicia:48`

## js/juego/trajes-progreso.js — 5 KB, 63 líneas
_progreso de un personaje nuevo (sin nombre ni vocación)_
`trajesLimpio:12` `trajesMigra:20` `trajeCambia:26` `trajeSuma:35` `armasMias:47` `trajeArmas:53`

## js/juego/estado.js — 7 KB, 114 líneas
_voc: al empezar, un sobreviviente (js/juego/menu.js); después, la vocación que se elige con Rubén (vocacion-ru_
`PROBADOR:10` `saveProg:27` `progNuevo:29` `progVolver:30` `partidaNueva:32` `CJ_:40` `crearJugador:71` `addPlayer:76` `removePlayer:82` `distJugadores:85` `overlaps:86` `toward:87` `respawnAt:92` `respawn:110`

## js/core/teclas.js — 5 KB, 57 líneas
_le pone la tecla c a la acción l. Si era de otra, esa se queda con la que l deja_
`TECLAS_GRUPOS:6` `TECLAS:13` `T_VENTANA:14` `T_NOMBRE:15` `T_MIAS:16` `teclaPone:23` `teclasGuarda:30` `teclasRestaura:31` `teclasRotula:33` `teclaTraduce:36`

## js/core/entrada.js — 7 KB, 107 líneas
`GAMEKEYS:6` `doUse:62` `readInput:67`

## js/juego/avisos.js — 3 KB, 77 líneas
_los avisos piden cualquier color, pero en pantalla hay cuatro tonos (css/estilo.css): rojo peligro, naranjo oj_
`tonoAviso:7` `toast:12` `recogido:22` `popup:46` `updPopups:66`

## js/juego/voces-boca.js — 31 KB, 217 líneas
`VOZ_T:4`

## js/juego/voces.js — 10 KB, 125 líneas
_la misma cuenta que clave() de tools/voces/arma.py: sin las palabras que no tienen minúsculas (teclas, horas, _
`VOZ_ALFA:7` `VOZ:8` `vozClave:10` `vozTrae:19` `vozAbre:27` `VOZ_V:33` `vozCuerpo:35` `vozDonde:41` `vozParte:44` `vozCine:50` `vozRunner:52` `VOZ_GRITOS:54` `vozGrito:55` `vozGritoFin:60` `updGritos:61` `vozToca:68` `vozConecta:72` `vozLugar:86` `vozCalla:92` `vozCorta:96` `vozBoca:99` `updVoces:106` `vozVigila:124`

## js/juego/habla.js — 7 KB, 74 líneas
_d: mano que manda (1 derecha, -1 izquierda). Ángulos de los huesos del juego: sh?X + adelante · shRZ/-shLZ + h_
`HABLA_G:7` `hablaOracion:17` `hablaPose:22` `RUBH:44` `rubenRitmo:48` `rubenHabla:49` `rubenBoca:63`

## js/juego/radio.js — 4 KB, 50 líneas
_frase: lo que se dice (si falta, va el titular). Los rojos son urgentes: cortan al que esté hablando y pasan p_
`RADIO:5` `radio:7` `radioContesta:21` `radioAbrir:27` `radioLetras:37` `updRadio:41`

## js/juego/ruben-radio.js — 23 KB, 249 líneas
_voz: tiene video grabado (el texto es lo que se oye). Las demás esperan su audio: son las que faltan por graba_
`RUBEN_GUION:8` `RUBEN_RADIO:155` `rubenDice:159` `rubenRadioArmar:165` `rubenHolo:172` `rubenVoz:187` `rubenRadioNueva:191` `rubenSalida:207` `rubenAsigna:209` `rubenTorreLista:222` `rubenPiso:224` `rubenJefes:231` `rubenPaso:239`

## js/juego/ruben-atento.js — 10 KB, 108 líneas
_{donde}: "al norte, a 90 metros". El Ariete no va aquí: su llegada ya la cuenta la misión de la torre (avzCont_
`RUBEN_DICE:6` `RUBEN_LUGARES:23` `RUBEN_AT:40` `rubenAtentoNuevo:41` `rubenElige:45` `rubenComenta:50` `RUBEN_RUMBOS:53` `rubenDonde:54` `rubenViene:63` `rubenReta:72` `rubenCaido:82` `rubenAmbiente:94` `rubenAtento:104`

## js/juego/combate.js — 28 KB, 583 líneas
_¿el enemigo e ve al jugador cuyo estado es st? (d = distancia horizontal)_
`NOISES:13` `emitNoise:14` `updateNoises:19` `golpeTapado:24` `enemyCanSee:30` `veA:42` `OBJ:54` `elegirObjetivo:55` `pointInBox:82` `rayHit:89` `hurt:123` `sumarXP:147` `xpTotal:148` `addXP:149` `CC_:164` `DG_:165` `THREAT:166` `threatDanger:167` `campAlert:170` `patrolEnemy:175` `updateCampGroups:188` `campTarget:195` `directorBudget:204` `spawnEnemy:217` `groundYAt:218` `eOverlap:228` `moveEnemy:235` `hitEnemy:250` `killEnemy:283` `seVaEnemigo:303` `premioEnemigo:308` `wander:321` `separateEnemies:333` `dibujarEnemigo:352` `updLights:370` `ss:405` `updZone:409` `lvSprite:422` `lvColor:442` `HBMAT:443` `spawnZombieAt:446` `spawnMob:482` `removeEnemy:494` `repartirHorda:496` `updCamps:509` `pensarEnemigos:539` `updCombat:553`

## js/juego/cuerpos.js — 8 KB, 121 líneas
_tamaño de la criatura y sus medidas; se saca una vez_
`CUE:6` `cuerpoClase:8` `cuerpoSuelo:15` `cuerpoCae:21` `cuerpoSale:35` `cuerpoSalta:42` `cuerpoEsquiva:47` `CUE_VIAS:60` `cuerpoVias:62` `cuerpoArriba:89` `cuerpoSube:105` `cuerpoJefe:114`

## js/juego/aire.js — 6 KB, 108 líneas
_aire de un jugador. ahogo, desmayo, caido y muerto son segundos que faltan (0 = no está así)_
`AIRE_:6` `compresorToma:19` `compresorCarga:24` `efectoPeso:31` `aireEntorno:38` `aireGasto:47` `airePaso:64`

## js/juego/infeccion.js — 2 KB, 33 líneas
_un golpe de "como" (CONFIG.infeccion.prob) le llegó a j. Solo decide el servidor_
`INF_:6` `infecta:9` `muerde:14` `infeccionPaso:19` `infeccionFrena:28`

## js/juego/enfermeria.js — 3 KB, 37 líneas
_con la médica en PM-01 la sala rinde un nivel más: cura entero desde el 1 y la infección desde el 2_
`ENF_:6` `enfermeriaUsar:16` `enfermeriaTrae:32`

## js/juego/taller.js — 10 KB, 147 líneas
_m a los que se le puede pedir algo a alguien: 2 desde su puesto, más lo que se aleja en su ronda. Sin eso, al _
`TAL_:10` `ARMI:19` `TRAJES_:21` `armUsa:26` `armaCon:34` `armGuarda:46` `armSaca:51` `armGuardado:60` `tallerGuardado:67` `armVer:79` `armTiro:81` `armTope:87` `reparaDesarma:99` `cartGastado:109` `tallerUsar:112` `sobrevivienteRescata:143`

## js/juego/armas.js — 28 KB, 436 líneas
_el dardo curativo de la Médica es una habilidad, pero vuela y pega por el mismo camino que un tiro: se encuent_
`DARDO:8` `ARMAS:9` `empunar:27` `cambiarArma:35` `armaVacia:41` `recargar:46` `recPaso:57` `armaPunto:59` `updRecarga:64` `RAYO:77` `rayoEnemigos:78` `tapado:111` `MIRA:115` `apuntar:117` `dispersion:142` `desviar:149` `ESTELAS:157` `estela:163` `bocaArma:174` `VUELO:181` `lanzar:187` `CLAVADAS:203` `clavar:204` `updClavadas:211` `HERIDA:222` `impacto:224` `updVuelo:236` `encarar:284` `dispararArma:297` `disparar:331` `K_ALZA:356` `armasEntrada:358` `pintaMarcas:378` `updArmas:392` `jefeSuelta:423` `sueltaMunicion:428`

## js/juego/cuerpo-cuerpo.js — 14 KB, 139 líneas
_parte un golpe. carga: 0 (normal) a 1 (a tope)_
`PEG:9` `golpear:12` `golpeBusca:23` `golpePaso:29` `golpeCarga:37` `updGolpe:46` `golpeCae:56` `tubazo:63` `avanceGolpe:84` `PEGV:94` `golpeFP:95` `LANZA_:112` `lanzaEn:113` `lanzaCarga:118` `lanzaU:119` `lanzaTP:121` `lanzaCadera:127` `golpeTP:128`

## js/juego/retroceso.js — 12 KB, 174 líneas
_golpe que, desde quieto, lleva el resorte justo hasta "alto"_
`RCFG:9` `RDATO:12` `muelleAnda:22` `RT_MUELLES:43` `retroLimpia:44` `retroTiro:53` `retroGolpe:81` `retroPega:85` `retroAnda:96` `retroVaiven:123` `retroRespira:144` `retroCamara:150` `retroVista:156` `retroCuerpo:169`

## js/juego/dano-vista.js — 6 KB, 72 líneas
_cómo pegó (corta, tira, aplasta, levanta, grito o empuja), por lo que estaba haciendo. Si ya volvió a la calma_
`DANO:6` `DAN_MODO:7` `danoBusca:9` `danoModo:22` `danoLee:24` `DAN_CLASES:34` `danoNota:35` `danoRecibe:37` `danoSiente:47` `danoAnda:67` `danoCamara:71`

## js/juego/personajes-pelea.js — 7 KB, 65 líneas
_K.fir · w: cuánto está plantado · q: qué tan quieto está · ap: apuntando · t: s desde que apuntó o pegó · al: _
`PLA_:7` `peleaGolpe:14` `peleaAnda:18` `peleaPone:31` `peleaPie:54` `peleaPivota:61`

## js/juego/personajes-acciones.js — 22 KB, 231 líneas
_puntos de la ropa que no son de los brazos, en reposo_
`ACC_:7` `_accPuntos:15` `accLugar:24` `armaDeja:53` `armaGuarda:55` `armaSaca:57` `accCuelga:59` `accEquipo:70` `armaCambia:78` `accTermina:85` `_accEnPecho:89` `_accCambio:95` `_accBrazoA:103` `accSostiene:111` `accionManos:119` `accionAnda:142` `accRecarga:176` `accionPone:179` `_aireEn:200` `airePose:206` `impulsoPose:219` `impulsoBaja:227`

## js/juego/personajes-correa.js — 9 KB, 84 líneas
_contorno de afuera de unos puntos [a, b, ...], en orden_
`COR_:7` `correaRodea:9` `correaTramo:14` `correaGeo:21` `correaMat:59` `correaPone:68`

## js/juego/personajes-fierro.js — 4 KB, 46 líneas
_rodilla, media canilla, tobillo y punta del pie izquierdo, en el marco de la cadera_
`FIE_:6` `fierroPierna:9` `fierroAbre:15` `fierroCuelga:22` `fierroPiso:39`

## js/juego/personajes-fusil.js — 7 KB, 57 líneas
_hacia dónde queda el suelo visto desde la espalda, y cuánto giró el tronco desde el cuadro pasado_
`FUS_:7` `fusilCuelga:8` `armasPiso:32`

## js/juego/personajes-dosmanos.js — 3 KB, 30 líneas
_¿este golpe va a dos manos? Devuelve su ficha o null_
`DOS_:6` `dosManosDe:8` `dosManosPone:9`

## js/juego/personajes-golpe.js — 7 KB, 72 líneas
_K.golpe · x, z: tronco adelante/atrás y a los lados · g: torcido · cx, cz: la cabeza, más lenta · y: cuánto se_
`GOLC:6` `GOL_W:9` `golpeTambalea:11` `golpeCuerpo:16` `golpeAnda:23` `golpePie:43` `golpePone:48`

## js/juego/armas-piezas.js — 11 KB, 118 líneas
_separa los bultos de una malla por el centro de su caja; los triángulos que quedan forman el arma fija_
`PIEZAS:7` `PAL_PEGA:17` `separa:21` `DENTRO:35` `_giraZ:49` `_giraX:50` `cerrojoEn:53` `cerrojoPone:59` `bolitaCerrojo:61` `cerrojoYa:64` `VAINA_TARDA:65` `piezasMueve:69` `updPiezas:88` `conBombeo:97` `cargaVista:99` `manoCerrojo:105`

## js/juego/armas-recarga.js — 20 KB, 226 líneas
_piezas que solo se mueven al recargar: se separan igual que las de armas-piezas.js. Ejes de giro en el arma_
`REC_Q:11` `REC_PIEZA:13` `recGolpe:21` `recVista:28` `REC_DEDOS:37` `REC_BOCA:39` `_recYemas:42` `_recPinza:50` `recToma:54` `_recDedos:80` `recEstado:86` `REC_:126` `recCae:128` `_caeEcha:140` `recSuelta:146` `recCaen:149` `REC_CART:162` `REC_EMPUJA:163` `VIR_TOMA:164` `_cartucho:165` `_cargadorPistola:183` `recPiezas:190` `recBala:208` `recPega:214` `recBalaPega:222`

## js/juego/armas-carga.js — 4 KB, 48 líneas
_antes de la postura. El cuerpo propio ya tiene sus piezas al día (updPiezas)_
`CARGA_:5` `cargaTiro:8` `cargaQuita:9` `cargaAnda:14` `cargaMano:24`

## js/juego/gestos.js — 17 KB, 177 líneas
_la llama la mochila al gastar algo (backpack.js, view.usado)_
`GES_:7` `RGES:12` `gestoPide:14` `updGesto:17` `gesAvanza:25` `gestoArma:43` `_gesMalla:50` `_gesObjeto:58` `GES:59` `_gesFaja:65` `GES:66` `_gesTira:95` `_gesMano:109` `gestoManos:112` `GES:113` `_gesMuslo:150` `_gesPierna:158` `GES:159`

## js/juego/manos-toca.js — 19 KB, 202 líneas
_cada cuadro, antes de la postura_
`TOC_:6` `tocaPide:12` `_tocaCorta:19` `tocaAnda:24` `tocaPone:42` `tocaArma:51` `manoHuesos:58` `tocaDedos:63` `tocaManos:77` `tocaPalma:99` `tocaCosa:104` `tocaForma:118` `_tocaMallas:126` `tocaBusca:139` `tocaAparato:154` `tocaApoya:168` `tocaPuerta:179` `TOCA:194` `tocaUso:195` `tocaOtroPuerta:197` `_tocaQuien:201`

## js/juego/personajes-desliza.js — 12 KB, 124 líneas
_altura de la cadera mientras va por el suelo; al irse frenando sube un poco_
`DES_:7` `deslizaAnda:9` `deslizaPose:23` `deslizaEmpuja:38` `cuerpoBajo:42` `hombroRueda:50` `deslizaSuelo:51` `deslizaPisa:64` `deslizaCuelga:74` `deslizaMano:82` `caeApuntando:100` `voltereta:105` `ruedaMano:117`

## js/juego/personajes-escala.js — 33 KB, 301 líneas
_los peldaños que se usan: trepa rápido, así que salta de a varios; de a uno, manos y piernas iban a cinco vuel_
`escalaDe:11` `escalaGuarda:16` `escalaPaso:20` `escalaPose:25` `escalaMano:44` `escalaCruza:51` `escalaPierna:65` `escalaPone:73` `manosOjo:112` `escalaFP:121` `_manoFP:136` `caidoFP:144` `reanimaFP:158` `cuerpoFoto:175` `cuerpoDesde:179` `alzaAnda:186` `alzaPose:196` `alzaPiernas:203` `alzaFrena:208` `alzaArma:213` `alzaToma:221` `alzaRecoge:231` `recogePone:250` `alzaSaca:257` `alzaCarga:259` `alzaRodilla:265` `alzaPaso:272` `alzaPone:281`

## js/juego/personajes-levanta.js — 10 KB, 84 líneas
_el valor de una tabla [[u, v], …] en u, suave entre una fila y la otra_
`LEV_:5` `levEn:7` `levLugar:9` `levPone:16` `levFrente:30` `levJunta:35` `levDa:39` `levToma:47` `levTira:53` `levFusil:59` `levPunta:69` `levPisa:74`

## js/juego/personajes-inercia.js — 7 KB, 54 líneas
_dónde quedan manos y pies desde el lugar del jugador, sin tocar las matrices. P, h: la cadera, en ese mismo ma_
`INE_:6` `inerciaPunta:9` `inerciaPone:15` `inerciaQuita:51` `inerciaCorre:53`

## js/juego/personajes-preso.js — 10 KB, 114 líneas
_w: cuánto manda · aire, lleva: cuánto está alzado y cuánto lo arrastran (0 a 1) · mira: hacia dónde está quien_
`PRE_:6` `presoArma:17` `presoHacia:22` `presoBrazos:27` `presoToca:36` `presoAnda:52` `presoPose:79` `presoBrazo:101` `presoPone:106`

## js/juego/efectos-tiro.js — 11 KB, 116 líneas
_llamarada: dos planos cruzados a lo largo del cañón_
`FXT:5` `humo:26` `CAL:30` `tiro:33` `boca:49` `vaina:60` `chispa:69` `toma:76` `alumbra:80` `relampago:87` `upd:91`

## js/juego/efectos-impacto.js — 7 KB, 68 líneas
_el desconche: el muro saltado alrededor, más claro que la pintura y con trizaduras, y al centro el hoyo hondo._
`IMPACTO:5` `cara:25` `marca:35` `linterna:41` `polvo:46` `bala:53` `upd:61`

## js/juego/efectos-sangre.js — 20 KB, 138 líneas
_¿ese tiro dio en la cabeza? Los jefes dicen qué zona tocó; los demás, la altura_
`SANGRE:7` `TINTE:14` `moja:31` `liquido:45` `charcoDibujo:53` `gotasDibujo:61` `piso:80` `mancha:81` `muro:85` `salpica:90` `rompe:105` `chorrea:113` `gotea:117` `charco:119` `tiro:122` `marca:125` `upd:126`

## js/juego/charcos.js — 4 KB, 43 líneas
_gotas que saltan de (x,y,z) empujadas por (vx,vz). k: 0,3 paso lento, 1 carrera, 2 caída o jefe_
`CHARCO:4` `charcoSalta:6` `charcoPie:17` `charcoPisa:25` `charcoCuerpo:30` `updCharcos:38`

## js/juego/ceniza-papeles.js — 12 KB, 114 líneas
_en el aire la hoja se comba y aletea (aVu: 0 posada, 1 volando)_
`TECHO:6` `techoAlto:7` `techoPaso:12` `CENIZA:21` `cenizaCrea:22` `cenizaPaso:40` `PAPEL:49` `papelesCrea:50` `papelPiso:61` `papelTapa:62` `papelPone:64` `papelSuelta:70` `papelMueve:71` `papelEmpuja:92` `papelesPaso:94` `updCenizaPapeles:107`

## js/juego/lanzables.js — 12 KB, 229 líneas
_t: s que lleva (negativo: todavía no empieza) · j: quién la puso (el daño del fuego cuenta como suyo)_
`ZONAS:7` `zonaNueva:9` `zonaDeArma:14` `zonaBorra:20` `pisoBajo:22` `zonaCae:28` `zonaCiega:38` `updZonas:47` `empunarLanzable:78` `lanzableEntrada:85` `arrojar:92` `soltarLanzable:103` `updLanzable:113` `nube:164` `piso:172` `luz:176`

## js/juego/gancho.js — 5 KB, 71 líneas
_gaF: 0 nada · 1 hacia el muro · 2 pasa el borde del techo. gaX, gaY, gaZ: a dónde va ahora · gaA, gaB, gaC: dó_
`GAN_ST:7` `ganchoCodigo:10` `ganchoLee:14` `ganchoPasa:20` `ganchoDonde:26` `ganchoTira:40` `ganchoPaso:49` `ganchoUsa:63`

## js/juego/habilidades.js — 23 KB, 380 líneas
_¿ya se ganó? Lo decide el nivel del traje puesto. Sin traje anotado (duelo, partidas de prueba) se tienen toda_
`HAB:7` `HORDEN:9` `HABZ:17` `zonaPone:28` `habZona:37` `habHace:61` `habExtra:81` `habVel:92` `placaAguanta:97` `balaPinta:104` `habTiempos:110` `habLimpia:130` `habServidor:137` `cargaSalta:152` `quiebreSalta:159` `cuerdaEmpezar:168` `cuerdaPaso:179` `habGolpe:202` `habMuerte:203` `habRegen:204` `habNo:207` `trySkill:209` `habGasta:219` `habEntrada:225` `habCaida:227` `habPide:232` `habDelante:240` `habMira:245` `habCae:250` `habPared:252` `habAmarra:261` `habCompa:273` `habEnemigo:284` `habTirado:295` `HACE:307` `habEmbiste:361` `habSuceso:374`

## js/juego/perro.js — 13 KB, 195 líneas
_aparece junto a su dueño: no había cómo llegar, o cambió de lugar por un ascensor o la compuerta_
`PER_:8` `perroNuevo:9` `perroSuelta:15` `perroVuelve:16` `perroAparece:18` `perroMira:22` `perroTopa:24` `perroPisa:26` `perroVa:42` `perroManda:57` `perroMuerde:59` `perroOrden:61` `perroGuiaA:69` `perrosPaso:72` `PERRO_HACE:78` `perroPaso:124` `perroLado:139` `perroSigue:148` `perroVigila:180` `perrosVer:190`

## js/juego/arsenal.js — 4 KB, 59 líneas
_da una de esas armas que no tengas y te quepa. Devuelve su id, "lleno" si ninguna cabe, o null si ya las tiene_
`ARS:6` `darUna:9` `abrirArmario:17` `sueltaEquipo:26` `updArmarios:53`

## js/juego/saqueo-lugares.js — 7 KB, 95 líneas
_el rótulo manda sobre la tabla; se prueba en orden_
`LUGAR_ROTULO:6` `LUGAR_TABLA:16` `lugarDe:18` `lugarChoca:24` `lugarContraMuro:37` `lugarPiso:77` `lugarMueble:83`

## js/juego/botin-suelo.js — 5 KB, 75 líneas
_una mochila de mentira que solo sabe qué armas lleva ese jugador: en red el servidor no conoce la de verdad, a_
`SUE:6` `SUE_SOLO:8` `sueloParte:15` `sueloTira:29` `sueloPaso:39` `sueloToma:52` `sueloUsar:62` `sueloVer:68`

## js/juego/saqueo.js — 3 KB, 56 líneas
_suma {id:cantidad} a la mochila b; devuelve los nombres de lo que cupo_
`BOT:5` `darBotin:8` `tirarBotin:17` `botinViaje:23` `azarDe:31` `sueltaBotin:35` `contenidoCaja:44` `reponeEn:53`

## js/juego/minijuegos.js — 2 KB, 30 líneas
_una tecla: devuelve "bien", "roce" (error perdonado), "gana" o "falla"; null si el juego ya terminó_
`MJ_:5` `nuevoJuego:7` `mjTecla:17` `mjPaso:25`

## js/juego/torre-cortina.js — 6 KB, 74 líneas
_t: de dónde a dónde va, a lo largo de la puerta (m) · paso: el vano por donde se camina · agarra: dónde cuelga_
`CTN_:7` `CTN_Q:9` `ctnLugar:17` `ctnFrente:22` `ctnOcupado:25` `ctnCajas:30` `ctnPerro:39` `ctnTrabaja:45` `ctnSuelta:65`

## js/juego/avanzadas.js — 22 KB, 321 líneas
_pisos de la torre: MT viene de js/mundo/maipu-pajaritos-mision.js_
`AVZ_:6` `avzEsconde:9` `nuevaAvanzada:16` `trabajoTomado:27` `trabajosCorta:29` `avzBateria:32` `avzCaja:38` `avzDespertar:39` `avanzadaUsar:42` `avanzadaSuelta:93` `avzTermina:100` `avzDesenchufa:125` `avzAscCaja:138` `avzAscPaso:142` `avzOla:157` `avzRuta:173` `avzGuiar:184` `avanzadaPaso:199` `LUZ_:245` `avzVoto:248` `votoGana:255` `avzCuenta:261` `avzVotoPaso:266` `avzCasa:268` `avzRuido:276` `avzLlama:288` `avzJefe:289` `avanzadaCalmar:298` `avanzadaEncender:309` `avanzadaSegura:316`

## js/juego/jefe-fases.js — 10 KB, 125 líneas
_cuánto entra en esa parte: con un fierro, lo de JEF.fierro.parte_
`JEF:30` `jefVence:35` `jefCae:44` `jefSigue:53` `jefCadena:60` `jefPeso:68` `jefOdia:73` `jefTurno:77` `jefOtro:79` `jefPiso:84` `jefRacimo:86` `jefSuelo:90`

## js/juego/jefe-ariete.js — 23 KB, 370 líneas
_cuerpo sin mallas: el servidor no dibuja. En el navegador lo viste arieteViste (jefe-ariete-vista.js)_
`ZA_ROCA:9` `ARI:10` `ARI_ACC:11` `arieteModelo:19` `arietePrepara:25` `arieteLlega:29` `arieteNace:40` `arietePoner:48` `arieteApunta:53` `arieteParte:66` `ARI_SON:78` `arieteGolpe:80` `ariAvance:93` `ARI_POZO:159` `ariTopa:160` `ariPaso:169` `ariBarre:176` `ariEncara:182` `ariCamina:187` `arieteNube:211` `arieteAire:213` `ariElige:215` `ariEmpieza:231` `ariLanza:244` `ariLlama:252` `ariArrolla:261` `arietePiensa:270` `arieteVer:353` `arieteRecibe:363`

## js/juego/jefe-ariete-ataques.js — 12 KB, 206 líneas
_agarre: solo la marca_
`ariCabe:74` `ariLugar:84` `ariDonde:90` `ariBaja:100` `ariVuelo:106` `ARI_HACE:112` `ARI_SIGUE:125` `ARI_PUNO:170` `ariPuno:171` `ariSostiene:175` `ariTiraHacia:185` `ariAgarra:195` `ariPegados:201`

## js/juego/jefe-ariete-suelo.js — 9 KB, 134 líneas
_cosa sólida que sale del suelo. partes: [color, x, y, z, ancho, alto, fondo, giro en z]; se arma acostada en e_
`ariVaria:95` `ariVariante:96` `ariPuertas:103` `ariRemata:125` `ariCornea:130`

## js/juego/jefe-sudario.js — 22 KB, 276 líneas
_cuántas veces más filtro se gasta en ese punto (aire.js)_
`SUD:22` `SUD_ACC:23` `SUD_SOLO:24` `sudarioAire:30` `sudarioNoche:43` `AVZ_PRUEBA_SUD:57` `sudCabe:59` `sudLugar:61` `sudarioLlega:67` `sudarioNace:70` `sudarioModelo:76` `sudarioPrepara:77` `sudPoner:81` `SUD_CARA:86` `SUD_PUNTOS:87` `sudFrente:89` `sudarioApunta:90` `sudarioParte:103` `sudarioGolpe:111` `sudAislado:149` `sudElige:152` `sudEmpieza:162` `sudCoro:170` `sudAgarra:171` `sudLleva:178` `sudSuelta:182` `sudReaparece:191` `sudarioPiensa:196` `sudarioVer:257` `sudarioRecibe:267`

## js/juego/jefe-tendido.js — 38 KB, 479 líneas
_el poniente es de casas bajas sin azotea: ronda los edificios al norte de la plaza y de la torre médica_
`JEFX:15` `jefxAire:17` `jefxNoche:18` `jefxVer:19` `jefxRecibe:21` `TEN:43` `TEN_ACC:44` `TEN_SOLO:45` `TEN_CUERPO:48` `TEN_PEGADO:49` `TEN_T:52` `tenTechos:53` `TEN_N:71` `tenLado:74` `tenLadoLibre:76` `tenEnMuro:82` `tenCuerpo:87` `tenBase:94` `tendidoNoche:102` `tendidoLlega:115` `tendidoNace:130` `tendidoModelo:135` `tendidoPrepara:136` `tenPoner:141` `tenTramo:143` `tenAvanzaTramo:144` `tenInclina:154` `TEN_PUNTOS:164` `tenArriba:167` `tendidoApunta:168` `tendidoParte:184` `tendidoGolpe:193` `tenRecarga:208` `tenDerriba:210` `tenCamino:246` `tenSaltoEntre:252` `tenRutaA:253` `tenTechoCerca:264` `tenTechoSalto:271` `tenGira:277` `tenInercia:284` `tenSigue:293` `tenVe:332` `tenElige:333` `tenEmpieza:349` `tenAgarra:356` `tenBoca:363` `tenLleva:366` `tenSuelta:370` `tenBlanco:376` `tenVeDesde:378` `tenDePared:380` `tendidoPiensa:384` `tendidoVer:458` `tendidoRecibe:468`

## js/juego/jefe-tendido-rayos.js — 15 KB, 177 líneas
_qué tan cargado está (0 a 1): la estática le levanta el pelo y deja ver la cara. Lo usan las reglas (daño a la_
`tenCarga:22` `POSTE:40` `tenPiso:103` `tenLibre:105` `tenSobre:107` `tenRueda:112` `TEN_EMPIEZA:117` `TEN_SIGUE:133` `tenOnda:170` `tenVivo:172`

## js/juego/jefe-ahogado.js — 25 KB, 281 líneas
_en el Maipú real: la avenida al sur de la oficina del agua. zona: hasta donde persigue; al norte parte la del _
`AHO_REAL:32` `AHO:35` `AHO_ACC:36` `AHO_SOLO:37` `AHO_AGUA:38` `AHO_ABAJO:43` `ahogadoAire:50` `ahogadoNoche:58` `ahogadoNace:69` `ahogadoLlega:76` `ahoTapaPara:78` `ahogadoModelo:83` `ahogadoPrepara:84` `ahoPoner:88` `ahoAsoma:90` `AHO_PUNTOS:94` `ahogadoApunta:96` `ahoCara:106` `ahoFrente:112` `ahogadoParte:113` `ahogadoGolpe:120` `ahoElige:171` `ahoEmpieza:185` `ahoAgarra:194` `ahoTapaCerca:199` `ahoLleva:200` `ahoSuelta:201` `ahogadoPiensa:206` `ahogadoVer:266` `ahogadoRecibe:272`

## js/juego/jefe-ahogado-agua.js — 6 KB, 88 líneas
_tras el zarpazo: nada, el revés con la otra mano, o las dos palmas al suelo_
`ahoZarpa:42` `ahoMarea:45` `AHO_EMPIEZA:46` `AHO_SIGUE:52` `ahoRemata:79` `ahoEscupe:83`

## js/juego/montar.js — 11 KB, 108 líneas
_por dónde pasa el cuerpo (los pies), en metros desde la criatura, mirando a -z: [cuánto del camino, x por lado_
`MON_:23` `MON_RUTA:25` `montaPuede:32` `montaPunto:39` `montaLibre:49` `montaSuelta:50` `montaPaso:58` `montaAnda:86` `montaRecibe:95` `montaSigue:101`

## js/juego/jefe-ahogado-camara.js — 14 KB, 185 líneas
_la barra de la pelea: llena al partir y vacía cuando se lo lleva el agua. dura: ahora no le entra nada, y el n_
`AHC:29` `ahcBarra:34` `ahcPresa:56` `ahcDano:57` `ahcVa:59` `ahcGira:69` `ahoTapando:72` `AHC_HACE:83` `ahcSalta:176` `ahcDe:179` `ahogadoTapa:181`

## js/juego/pesadillas.js — 17 KB, 201 líneas
_vida: por la vida base de CONFIG.campamentos · vel: m/s cazando · anda: m/s tranquila · giro: rad/s · dano: po_
`PES:36` `PES_ACC:37` `pesPoner:45` `pesListo:46` `pesBlancos:50` `pesPega:57` `pesAlFrente:66` `pesMueve:73` `pesCamina:78` `pesLibra:92` `pesQuieta:93` `pesCielo:95` `pesAlto:97` `pesPiensa:100` `pesSabe:111` `pesAnda:119` `pesElige:146` `pesPrepara:153` `pesGolpe:161` `pesBota:166` `pesLlama:168` `pesVer:171` `pesRecibe:177` `pesModelo:183` `PES_PR:190` `pesPrueba:191`

## js/juego/pesadillas-ruta.js — 17 KB, 204 líneas
_la búsqueda está ocupada: queda anotada la que lleva más rato esperando, y la que caza pasa antes que la que p_
`RUT:6` `RUT_V:8` `pesRutaPaso:9` `rutTurno:19` `rutSigueA:24` `rutParte:32` `rutPide:34` `rutEnsancha:43` `rutSigue:48` `rutCajas:57` `pesCelda:67` `RUT_LADO:86` `rutCabe:87` `pesRecta:93` `pesDerecho:110` `RUT_YA:116` `pesTraza:117` `rutMapa:160` `rutBorde:162` `pesRumbo:173`

## js/juego/pesadillas-escala.js — 4 KB, 52 líneas
_en qué nivel de la torre está quien anda a la altura y (-1: en ninguno)_
`PES_ESC:4` `escNivel:10` `escLugar:15` `escSuelo:21` `escPaso:28` `escCamina:46`

## js/juego/pesadillas-mentes.js — 22 KB, 284 líneas
_en grupo forman un muro: cada uno toma su lugar en una fila de frente al objetivo_
`pesRevienta:91` `pesSuelta:158` `pesMuerde:221` `pesVuela:229` `PES_ROBO:253` `PES_QUIERE:254` `pesDevuelve:262` `pesTrepaTodo:269`

## js/juego/pesadillas-ataques.js — 13 KB, 144 líneas
_ronda: m a los que espera su turno · agil: probabilidad de correrse a un lado al recibir un golpe_
`PES_MAS:8` `PES_PLAN:25` `PES_CALMA:33` `pesEscoge:35` `pesRonda:43`

## js/juego/pesadillas-grandes.js — 8 KB, 97 líneas
_caja: medio ancho, medio largo, abajo, arriba y cuánto va adelante del centro (m): los tiros usan esta caja gi_
`rayoCaja:21` `CAM_FELIZ:30` `camTurno:32` `camSuelta:33`

## js/juego/pesadillas-citypoint.js — 1 KB, 19 líneas
_alto y ancho que reciben los tiros según cómo está; lo calculan el servidor y cada pantalla, cada uno por su c_
`CP_FRENTE:9` `cpMide:11`

## js/juego/pesadillas-pliegue.js — 7 KB, 75 líneas
_¿está parada, con el pecho a la vista?_
`PLI_ABIERTA:17` `pliMide:20` `pliLibre:22`

## js/juego/pesadillas-tabique.js — 7 KB, 82 líneas
_caja, suelta, botado: [medio ancho, medio largo, abajo, arriba, cuánto va adelante del centro] (m)_
`tabMide:25`

## js/juego/pesadillas-ovillo.js — 10 KB, 105 líneas
_¿tiene las placas separadas, con la luz a la vista?_
`OVI_CERRADO:23` `oviAlto:29` `oviMide:30` `oviRumbo:56`

## js/juego/pesadillas-cortina.js — 7 KB, 83 líneas
_cuánto va girada en el aire (rad, hacia el lado l) a los u segundos de soltar el velo_
`COR_GIRO:21` `corMide:27` `corLaMira:30` `corGira:47`

## js/juego/pesadillas-abrazo.js — 8 KB, 95 líneas
_¿tiene los brazos abiertos, con la luz a la vista?_
`ABR_ABIERTO:21` `abrMide:24` `abrLeDaLaEspalda:26` `abrSuelta:30`

## js/juego/pesadillas-horapunta.js — 16 KB, 191 líneas
_cuánto avanzó la ola (m) a los t segundos, y su medio ancho ahí_
`HOR_ABRE:35` `HOR_SUBE:40` `horDonde:41` `horSuelta:42` `horTrepa:46` `horTermina:84` `horElige:93` `horBaja:99` `horAvisa:106` `HOR_PALMA:109` `HOR_SOLO:179` `horaPuntaPaso:180`

## js/juego/pesadillas-tactica.js — 17 KB, 219 líneas
_cuántas más pueden atacarlo a la vez_
`TAC_:11` `TAC:14` `tacPaso:25` `tacDetras:42` `tacManda:50` `tacFlanco:55` `tacAnda:65` `tacCruza:75` `tacJunta:82` `tacEntra:94` `tacEsquina:100` `tacTapa:106` `tacAguanta:114` `tacAvanza:120` `tacArco:128` `tacBlanco:139` `tacTira:149` `tacSaca:153` `tacPuesto:159` `tacVaPuesto:163` `TAC_GEO:175` `tacCosa:176` `tacSueltas:205` `tacLlama:206` `tacGolpe:218`

## js/juego/torre-vecinos.js — 2 KB, 22 líneas
_[piso, criatura, e, n, 1 si sale solo de noche] en ejes reales (e = este, n = norte). El piso 1 queda en calma_
`PT_VECINOS:6` `TVE:8` `torreVecinosPaso:11`

## js/juego/humanos.js — 30 KB, 485 líneas
_margen de 0,55 m (más de media celda): así hasta una reja de 6 cm tapa al menos un centro de celda_
`HUM_SOLO:15` `humW:16` `HUM_ZOMBI:18` `HN_C:23` `navDe:24` `navCeldaLibre:30` `navConstruir:35` `navComp:44` `navZona:52` `navCerca:61` `navLinea:72` `NAV_V:78` `NAV_MAX:79` `navRuta:80` `HUM_FORM:115` `humComunidad:116` `humRonda:135` `humAparece:151` `humanosNoche:164` `humGrupos:194` `humSt:206` `humMira:211` `humContacto:227` `humDispara:239` `humVoz:271` `humCubre:278` `humIr:303` `humMirarA:322` `humanoPiensa:325` `humanoModeloDatos:451` `humanoPrepara:452` `humanoGolpe:461` `humanoApunta:474`

## js/juego/noche.js — 9 KB, 143 líneas
_un lugar libre en la calle, entre r0 y r1 m de (x,z) y a más de "lejos" de los jugadores; null si no hay_
`NOC:6` `NOC_SOLO:7` `vaciaFoco:17` `reponeFocos:18` `nocheRecoge:21` `nocheTira:38` `nocheCaja:48` `nocheSitio:57` `nocheSaca:68` `NOC_EV:76` `nocheAvisa:103` `nocheEvento:104` `nocheCierra:114` `nochePaso:120`

## js/juego/sueltas.js — 2 KB, 34 líneas
_¿se vería aparecer ahí? De noche, más allá de SUE_.noVe metros no se distingue_
`SUE_:5` `sueSitio:9` `updSueltas:17`

## js/juego/comunidades.js — 13 KB, 208 líneas
_lo que les falta hoy: [cuál, {cosa: cantidad}]_
`FAMA:11` `COM_RED:12` `comGuardado:16` `comMemoria:21` `comPedido:27` `comRegalo:28` `comAvisa:29` `comSuma:31` `comReloj:40` `comPaz:49` `comDice:59` `comEnoja:67` `comGolpe:69` `comMuere:82` `comSuelta:93` `comManda:95` `comPaso:101` `comDesconocido:120` `comCamino:134` `comAuxilio:139` `comLado:146` `comActua:153` `comLevanta:174` `comUsar:180`

## js/juego/estanque.js — 11 KB, 155 líneas
_dónde está cada punto de uso_
`EQ_:9` `EV_P:12` `EQ_LADOS:14` `nuevoEstanque:18` `viaPoner:35` `estanqueBalsas:39` `estanqueAguaEn:44` `EV_PELD:52` `estanqueNada:56` `estanqueUsar:90` `estanqueFlota:111` `estanqueRuido:116` `estanqueEscucha:122` `estanqueTraga:130` `estanquePaso:138`

## js/juego/estanque-camara.js — 5 KB, 65 líneas
_¿se puede hacer ahora?_
`CEQ_:13` `CAM_BOCA:18` `camParte:22` `camUsar:23` `camAbre:29` `camPaso:30` `camGrua:46` `camTapon:47`

## js/juego/llegadas.js — 2 KB, 26 líneas
_las entradas que sirven ahora; si las están mirando todas, la que queda más lejos de la gente_
`LLE_:6` `llegaEntradas:9` `llegaOla:14`

## js/juego/rescates-maquinas.js — 4 KB, 62 líneas
_en: la que suena, o "" · t: s que le quedan · enf: s para poder prender cada una de nuevo · cerro: la cámara y_
`RMQ_:8` `maqPresas:13` `maqLugar:18` `maqUsar:23` `maqSuelta:37` `maqApaga:38` `maqPaso:42` `maqCaja:58` `maqLee:61`

## js/juego/rescates.js — 11 KB, 150 líneas
_on: solo en el Maipú real, y no en un duelo · de: id de quien lo guía_
`RSC_:10` `rescLugar:23` `rescGuia:33` `rescUsar:35` `rescLanza:53` `rescLlama:58` `rescOla:59` `rescLibre:80` `rescDecide:86` `rescTrae:96` `rescSigue:101` `rescFalta:123` `rescAnda:125` `rescPaso:134`

## js/juego/hernan.js — 6 KB, 81 líneas
_¿todavía hay que llevarlo? Mientras tanto Catalina no se separa de él_
`HER_:9` `herLugar:17` `herTiende:24` `herBaja:29` `herUsar:31` `herAntes:44` `herPaso:52` `herEscolta:70`

## js/juego/zonas.js — 7 KB, 93 líneas
_cuántas misiones de la zona valen por cumplidas: las de un nivel que ya se tenía (partidas de antes) también_
`ZON_:8` `zonasPide:17` `zonaLugar:24` `zonaOla:37` `zonaSigue:41` `zonaLlama:43` `zonaUsar:48` `zonaCumplida:67` `zonaPaso:74` `zonasGuardadas:92`

## js/juego/piezas.js — 9 KB, 109 líneas
_en qué zona se instala cada una, y dónde_
`PZA_:8` `PZ_ZONA:10` `pzNace:18` `pzLugar:24` `pzDelante:32` `pzCae:42` `pzUsar:44` `pzAnda:61` `pzGuardado:77` `pzFaltan:87` `pzAhora:89` `pzAca:98` `PZ_PRUEBA:108`

## js/juego/zonas-modos.js — 7 KB, 97 líneas
_lo que hay al lado de lo que se defiende y no se mueve (junto: la antena, la bomba, la mesa): choca igual juga_
`ZMO_:9` `zmParte:14` `zmLugar:20` `zmUsar:28` `zmPaso:36` `zmTexto:59` `pzLimpio:74` `_zmFrente:82`

## js/juego/zonas-uso.js — 3 KB, 43 líneas
_lo guardado con el alijo, sin nada que no valga_
`ZUSO:7` `zonasUsoGuardado:10` `alijoEntra:15` `trenManda:25` `zonasReloj:30` `zonaDon:37` `descansa:40` `descansoPaso:42`

## js/juego/vecinos.js — 11 KB, 141 líneas
_los puestos libres junto a la cama de un muerto; primero, junto a quien quería_
`VEC_:7` `vecNuevo:8` `vecJunto:23` `vecElige:31` `vecSitio:53` `vecVive:60` `vecDia:76` `vecArregla:84` `vecReparte:94` `vecPaso:100` `vecTrae:125` `vecGuardado:130`

## js/juego/vecinos-camino.js — 6 KB, 77 líneas
_choques a la altura del cuerpo que tocan el punto, separándose r. Un colchón en el piso también cuenta: nadie _
`VEV_:5` `vcamColchones:8` `vcamArma:13` `vcamVe:22` `vcamEntrada:28` `vcamBusca:41` `VPIE:68` `VEC_SENTADO:69` `vecAsiento:70`

## js/juego/topos.js — 4 KB, 60 líneas
_¿Los Topos dejan tranquilo a j? Antes de decidir, hasta la entrada del campamento; con trato, siempre_
`TOPO_LADOS:8` `conPaz:13` `conRompe:15` `topoVoto:27` `topoSaca:35` `topoVuelta:37` `topoPaso:42`

## js/juego/anden.js — 6 KB, 83 líneas
_¿dejan tranquilos a los jugadores? null: no es asunto de esta pelea_
`AND:7` `andGolpe:14` `andCajas:22` `andEmpuja:28` `andSale:32` `andBajan:35` `andPaso:40` `andTermina:68` `andCambia:69` `andCarro:73`

## js/juego/conductor.js — 16 KB, 213 líneas
_el conductor, con la forma de un jugador ajeno (npc) para que los enemigos lo puedan perseguir y golpear_
`CON_FASE:14` `nuevoConductor:18` `aliados:38` `aliadoDuele:45` `conCajas:47` `TREN_AN:50` `trenAnden:56` `trenCajas:57` `trenEmpuja:59` `conLugar:76` `conUsar:90` `conEscolta:101` `conManos:103` `conLimpia:115` `conTopos:118` `conOla:128` `conPaso:139` `conDonPaso:160` `conTareas:179` `CON_ENTRA:200` `CON_PRUEBA:201` `conPrueba:209` `conPruebaPozo:212`

## js/juego/calle.js — 23 KB, 376 líneas
_f: s que llevan en la calle · prox: a los cuántos sale el que viene · bolsa: los tipos que faltan de esta vuel_
`CAL:13` `CAL_SOLO:16` `calAvisa:24` `calXP:30` `calLugar:38` `calPared:46` `calSaca:59` `calGuarda:73` `calLlama:78` `calQuien:81` `calCae:94` `calSuelo:99` `calSeVa:103` `calHuye:105` `calCorre:118` `calAnda:133` `CAL_EV:142` `CAL_TIPOS:297` `calLibre:298` `calTranquila:305` `calTocan:312` `calEmpieza:317` `calCierra:327` `callePaso:328` `calUsar:348` `calFoto:368`

## js/juego/pendientes.js — 5 KB, 73 líneas
_el que toca ahora; null si faltan condiciones o ya no queda ninguno_
`VOL_:8` `pendLugar:15` `pendSaca:22` `pendUsar:30` `pendCierra:41` `pendPaso:55`

## js/juego/pendientes-modos.js — 15 KB, 228 líneas
_una quieta mirando hacia g (rad, como e.g.rotation.y se calcula desde el rumbo). Un golpe la saca de eso_
`PMO_:12` `pendMansa:22` `pendDespierta:29` `pendSitios:32` `pendQuietas:40` `pendCamino:48` `pendMetas:217`

## js/juego/encargos.js — 11 KB, 175 líneas
_el que pide o ahora; null si no está en PM-01 o ya no le falta nada_
`ENC_:9` `encLugar:19` `encTodo:23` `encUsar:25` `encEntrega:35` `encPaso:44` `encCarga:158` `encMetas:163`

## js/juego/dato.js — 4 KB, 60 líneas
_el número en CAJAS del n-ésimo; prev: el anterior, para que no quede al lado_
`DAT_:7` `datoLugares:11` `datoElige:18` `datoCual:24` `datoPaso:35`

## js/juego/tramos.js — 3 KB, 34 líneas
_recién terminada la primera mitad, sin haber empezado la segunda_
`TRM_:8` `TRM_CORTE:10` `TRM_ANTES:11` `tramoPaso:25`

## js/juego/tablero.js — 20 KB, 144 líneas
_aca(j): la misma línea cuando quien la lee ya está en el lugar, para no mandarlo a donde ya llegó (ahora-vista_
`TAB_:7` `TAB_RUMBO:13` `tabTorre:22` `tabConductor:33` `tabRescate:44` `TAB_ZONA:52` `tabZona:53` `tabEncargo:66` `tabEstanque:71` `tabLinea:78` `tabFiltro:88` `tabSenal:99` `tabCaceria:109` `tabPend:117` `tableroUsar:137`

## js/juego/intro.js — 12 KB, 135 líneas
_g: lo guardado. Una partida de antes, que ya pasó la intro, no vuelve a hacer la llegada_
`INT_:12` `INT_RELOJ:18` `INT_DURA:19` `introAbre:24` `introLugar:26` `INT_LARGO:30` `introVa_m:32` `introEn:38` `INT_TRAMO:43` `introCaeEn:45` `introElias:50` `introCae:56` `introUsar:63` `introLimpia:71` `introTermina:72` `introCerco:74` `introLlegaPaso:84` `introPaso:99` `INT_COME:118` `introPiensa:120`

## js/juego/intro-jefes.js — 20 KB, 234 líneas
_alguien cayó y volvió a los u metros: los jefes le dan espacio, y lo que había ahí se va_
`INT_JEFES:12` `introJefes:13` `introRetrocede:23` `introTope:30` `introTecho:31` `INT_CARRIL:33` `introAl:35` `introCarril:36` `introArco:52` `introVuela:57` `introAzotea:59` `INT_GIRA:79` `introPuesto:80` `introAparta:89` `INT_GRITA:97` `INT_MATA:99` `introJefe:102` `INT_ATACA:166` `C_HOR:194` `INT_ZARPA:196` `introZarpa:197` `introDirige:206` `introGrupos:215`

## js/juego/intro-lanza.js — 9 KB, 83 líneas
_para que nada se trabe la primera vez: se preparan durante la cinemática, bajo el suelo_
`LANZA:6` `lanzaArma:7` `LANZA_HACE:16` `lanzaPrepara:23` `lanzaMano:26` `lanzaTramo:31` `LANZA_VUELA:32` `LANZA_CAE:40` `LANZA_QUEDA:53`

## js/juego/filtro.js — 13 KB, 169 líneas
_g: lo guardado. Quien estaba abajo al cerrar el juego vuelve a encontrarla_
`FIL_:8` `nuevoFiltro:10` `filReja:21` `FIL_RASTRO:24` `filUsar:32` `filLimpia:46` `filNace:47` `filPuebla:48` `filLlegan:54` `filDecide:59` `filFuria:60` `filPaso:63` `filCalma:89` `FIL_HACE:118` `filPiensa:143` `filPrepara:149`

## js/juego/filtro-plaza.js — 9 KB, 125 líneas
_las del rastro que quedan dentro de su plaza_
`FPZ:22` `FPZ_BENG:24` `fpzLuz:36` `fpzUsar:38` `fpzLlegan:57` `fpzTrae:64` `fpzSuelta:68` `fpzGolpe:70` `fpzLleva:76` `fpzBengalas:84` `fpzPaso:93` `misHora:113`

## js/juego/conductor-boca.js — 8 KB, 109 líneas
_g: lo guardado. La pelea vuelve a empezar; lo que ya había pasado de aquí no vuelve atrás_
`BTU:23` `bocTrae:37` `bocSuelta:42` `bocGolpe:44` `HOR_QUIETA:56` `bocUsar:62` `bocPaso:77`

## js/juego/linea.js — 19 KB, 235 líneas
_g: lo guardado. Lo que quedó a medias parte del último empalme; la pelea, desde el principio_
`LIN_:38` `LIN_ON:39` `nuevaLinea:42` `LIN_ESCALA:54` `LIN_LEJOS:64` `linUsar:67` `linLlegan:94` `linTrae:103` `linLimpia:115` `linGolpe:117` `linLleva:124` `linCaza:143` `linPaso:150` `linCorte:171` `linPica:192` `linUne:193` `linPelea:204` `linAguanta:210` `conPruebaLinea:231` `linPaga:234`

## js/juego/senal.js — 22 KB, 241 líneas
_agu: s que se lleva aguantando con la señal ya afuera · fr: cuántas veces ha pedido más · libre: s sin nadie e_
`SEN_:14` `nuevaSenal:21` `senCalle:49` `senVota:56` `senUsar:57` `senCae:75` `senLimpia:90` `senNace:91` `senDuerme:93` `senBesModo:98` `senLlama:108` `senRehace:109` `senBesMuere:111` `senManada:117` `senPaso:125` `senTemplo:137` `senAguanta:166` `senParte:171` `senVuelta:177` `senGrupos:204` `senAgua:218` `conPruebaSenal:239`

## js/juego/caceria.js — 16 KB, 199 líneas
_dónde puede salir cada huella; se elige una por fila, y nunca la misma dos veces seguidas_
`CAZ_:45` `nuevaCaceria:48` `CAZ_JEFE:49` `cazFalta:61` `cazCirculo:68` `cazEmpieza:69` `cazMeta:83` `cazUsar:89` `cazCierra:96` `cazVuelve:98` `cazTope:104` `cazRompe:112` `cazHuyo:118` `cazMuere:123` `cazSuelta:129` `cazPaso:136` `conPruebaCaceria:193`

## js/juego/caceria-jefes.js — 11 KB, 146 líneas
_de una lista de lugares, el que caiga más cerca sin quedar encima de nadie. null si no cabe en ninguno_
`cazSitioSale:51` `cazSitioHuye:56` `cazDespeja:62` `TEN_TRANSITO:92` `cazAtajos:139`

## js/juego/caceria-final.js — 15 KB, 182 líneas
_pelea: s que pelea entre un hueco y otro · mira y quieto: como en el Ariete · pisa: m a los que bota al que se_
`CFN:21` `cfinSitio:23` `cfinCajas:40` `cfinEmpieza:47` `cfinCae:55` `CFN_PONE:57` `cfinVa:59` `cfinCorre:64` `cfinLlega:76` `cfinUsar:77` `cfinPisa:86` `CFIN:94` `SUD_NOMBRA:181`

## js/juego/caceria-horapunta.js — 9 KB, 113 líneas
_pelea: s entre una canción y otra · canta: s que dura · toca: s de guitarra para cortarla, uno solo · tira: m _
`cazHorCerca:54`

## js/juego/rescates-rastro.js — 6 KB, 84 líneas
_g: lo guardado de ese rescate. Solo se toma lo que existe_
`nuevoRastro:11` `rescRetoma:18` `rescPista:29` `rescLee:33` `rescVe:38` `rescRastro:43` `conPruebaResc:78`

## js/juego/torre-mover.js — 5 KB, 79 líneas
_trF: 0 no trepa · 1 se acomoda al pie de la escala · 2 en la escala, manda el jugador · 3 pasa el borde a la a_
`TREPA_FASE:6` `TREPA_SUBE:7` `TREPAS:8` `TREPA_TOPE:10` `torreSuelta:15` `torrePiso:17` `trepaEmpezar:21` `huecoEmpezar:29` `torreMover:36` `huecoPaso:71`

## js/core/fisica.js — 16 KB, 339 líneas
_Tipo de salto según la dirección pedida respecto a hacia dónde mira el personaje_
`jumpKind:7` `redirect:13` `land:14` `INP_NADA:26` `physics:28` `NUDGES:241`

## js/core/red-comun.js — 10 KB, 116 líneas
_vocaciones del menú. rol y desc: qué hace en el equipo, en dos palabras y en una línea. Artista se juega por u_
`RED_VERSION:5` `VOCACIONES:7` `vocInfo:19` `RED_BOT:27` `RED_FIS:30` `RED_FIS_B:35` `RED_VER:37` `RED_VER_B:38` `redLeer:40` `redPoner:41` `redComandoValido:42` `redDestino:48` `redPaso:55` `redPasoYa:59` `redResorte:98` `redAparicion:102` `redHuella:111`

## js/core/red-misiones.js — 14 KB, 172 líneas
_g: cómo quedó el mundo en la partida guardada del que la crea (viene de su navegador: solo se acepta lo que ti_
`MISR:7` `MIS_:8` `MIS_CAJAS:13` `misionesServidor:14` `misionesGuardadas:20` `misionesNuevas:35` `misionesPoner:43` `misionLugar:52` `misionUsar:66` `misionXP:100` `redPasoMisiones:106` `misionesFoto:149` `misionesVer:166`

## js/juego/dialogos.js — 14 KB, 202 líneas
_en el refugio de un aliado el aire es limpio (aire.js)_
`DLG:8` `dlgGuardado:12` `DLG_SI:26` `DLG_HAZ:33` `dlgAlianza:45` `comRompe:50` `comCaeLider:58` `DLG_VOTA:59` `dlgInicio:63` `dlgFin:68` `dlgPone:70` `dlgElige:78` `dlgCuenta:88` `dlgUsar:99` `dlgPaso:119` `socPaso:132` `socSale:151` `socIr:169` `socActua:177` `DLG_PRUEBA:193`

## js/core/red-ciclo.js — 15 KB, 228 líneas
_m: el gestor de escenas. Los choques y los lugares salen de la misma construcción en los dos lados_
`PM_USO:6` `PMR:7` `pmInstalar:9` `pmPoner:18` `pmDestino:20` `CIR:26` `caidoDist:28` `alijoPaga:36` `SALAS:38` `alijoGasta:41` `alijoMejora:46` `alijoNuevo:54` `cicloKilos:68` `redCae:76` `municionPasa:96` `alijoDevuelve:111` `cicloUsar:116` `redPasoCiclo:176`

## js/core/red-duelo.js — 9 KB, 176 líneas
_s: [arma, x, y, z, fuerza, distancia, abanico?]. Espera a que se aplique el último comando que llegó con él: a_
`RIVALES:7` `dueloRecibe:14` `dueloAnota:15` `dueloBlancos:23` `dueloDana:34` `dueloToca:41` `dueloGolpe:48` `dueloTiro:52` `dueloVuela:73` `redPasoDuelo:82` `dueloMundo:97` `dueloPone:104` `rondaNueva:114` `redPasoRonda:128` `dueloMira:160` `DUS_:165` `dueloSuceso:166`

## js/core/red-tiros.js — 9 KB, 134 líneas
_de qué se descuenta: la munición o, en los lanzables, ellos mismos. tope: cuánta puede haber entre la mochila _
`TIR:9` `TIR_HAB:17` `TIR_TOPE:20` `tirosReloj:27` `tirosSuma:34` `municionAvisa:37` `tiroVale:47` `tiroZona:71` `golpesLlegan:72` `redPasoTiros:76` `golpeToca:89` `tiroLibre:97` `golpeVale:102` `municionAdjunta:123` `municionTiro:133`

## js/core/red-bultos.js — 2 KB, 34 líneas
`BUL:5` `bultoUsar:9`

## js/juego/bestias-huesos.js — 25 KB, 29 líneas
`BES_HUESOS:4`

## js/juego/bestias-cara.js — 14 KB, 31 líneas
_radio de la piel de la pieza c hacia (dx,dz) a la altura y, con el hueso en reposo; 0 si ahí no hay nada_
`BES_CARA_N:6` `BES_CARA:7` `besRadio:19` `BES_CARA_T:21` `besCaraTex:22` `besCara:25`

## js/juego/bestia-cuerpos.js — 8 KB, 51 líneas
_f: en qué momento del ciclo pisa cada una (atrás derecha, adelante derecha, atrás izquierda, adelante izquierd_
`BES_CUERPO:7`

## js/juego/bestia-marcha.js — 39 KB, 260 líneas
_exacto para cualquier dt: no explota con cuadros largos_
`JUNTA:16` `PELO:17`

## js/juego/bestia-pelea.js — 19 KB, 138 líneas
_cómo cae: [s desde lo anterior, postura, brío]. Lo repite el que la dibuja, porque muerta ya no la lleva nadie_
`BES_COMUN:9` `BES:12` `BES_MUERE:34` `besTiro:132`

## js/juego/bestia-ataques.js — 15 KB, 66 líneas
_la vieron o le dispararon: se da vuelta, se levanta y ruge. Recién después ataca_

## js/juego/bestias-suelo.js — 8 KB, 98 líneas
_avanza el cálculo unos ms; devuelve true cuando ya está_
`BES_T:9` `BES_S:15` `besSueloPaso:18` `besSuelo:59` `BES_RONDA:74` `BES_VUELTA:80` `besCerca:82` `BES_CAMPO:85`

## js/juego/bestia-techo.js — 11 KB, 79 líneas
_su sueño: s de descanso entre una cosa y otra · qué hace y cuán seguido · al asomarse: hasta dónde se estira y_
`BES_ALTO:10` `besTerraza:20` `besTecha:22` `besSube:29` `BES_CAMPO_ALTO:34`

## js/juego/bestias.js — 16 KB, 171 líneas
_cubierto: con techo encima, o parado en algo más alto que una terraza. alto: contra El Portón del techo, ahí e_
`BEC:23` `BES_ZONAS:24` `BES_CEN:25` `besMueve:43` `besNace:52` `besVida:61` `besPone:62` `besEcha:64` `besSigue:66` `besRonda:67` `besVa:81` `besAtaca:87` `besPiensa:96` `besNoche:115` `BES_CUERPO_V:124` `besGolpe:127` `besMuere:133` `besEscribe:137` `besEscribeE:145` `besEstado:152` `besVer:154` `besPrepara:160` `besRayo:162` `besMano:166`

## js/juego/cuerpos-solidos.js — 6 KB, 81 líneas
_cápsulas en metros, mirando a -z: [x, z, x2, z2, radio, desde, hasta]. libre: acciones en que no estorba, y de_
`SOL_:29` `solForma:33` `solAnota:38` `solGuarda:41` `solDonde:43` `solHonda:52` `solAparta:61`

## js/core/red-enemigos.js — 16 KB, 273 líneas
_cada ataque que lanza el servidor queda anotado para que los navegadores lo repitan: [nombre, azar, a quién ap_
`CR_:9` `ZA_RED:14` `redServidor:16` `redMundoNuevo:30` `redEnMundo:35` `redDanoTope:46` `redGolpesValidos:51` `redZonasValidas:55` `redZonasVer:59` `redPasoEnemigos:65` `redPremio:101` `redVer:113` `ZR_PASO:133` `redGolpe:135` `redRuido:143` `redTiro:145` `redAdjuntar:152` `redVida:166` `redEnemigosEstado:176` `redQuitar:235` `redAtaque:237` `updZombisRed:252`

## js/core/camara.js — 29 KB, 358 líneas
_pegado a un muro, el cuerpo gira hacia él. En red lo hace redPaso_
`miraMuro:6` `animarCuerpo:8` `cuerpoAnima:18` `animate:54` `updFpArma:68` `setFP:94` `bajoTecho:106` `inInterior:111` `CARR:119` `carreraCamara:120` `orbita:140` `updCamera:145` `updUse:217` `SMK:242` `mkSmoke:243` `SPL:253` `mkSplash:254` `MST:268` `mkMist:269` `updFX:283` `updAmbient:294`

## js/juego/puertas-vista.js — 22 KB, 352 líneas
_acumula caras con normal, veta y color; "veta" 1 = fibra vertical (montantes), 0 = horizontal (travesaños)_
`puTaller:7` `PUB:64` `puManilla:66` `puBisagras:80` `PUW:82` `puHoja:84` `puModelos:105` `PUMAX:177` `puIniciar:178` `puCopia:190` `PUCOL:197` `puDibujarUna:198` `updPuertas:220` `puChirrido:261` `puSuena:273` `puertaCerca:330`

## js/juego/mapa.js — 16 KB, 228 líneas
_colores de los dos mapas: los mismos de css/estilo.css_
`MAPA:5` `MAPA_R:8` `MAPA_P:9` `mapaPlanta:23` `mapaMeta:36` `mapaOtra:37` `mapaCriaturas:40` `mapaTu:45` `mapaPm:46` `drawMM:55` `MAPA_CALLES:102` `mapaSigue:106` `MAPA_TRAZOS:111` `mapaNombres:113` `bmScale:126` `bmX:127` `drawBigMap:128` `toggleBigMap:186`

## js/juego/hud.js — 17 KB, 309 líneas
_cambia de vocación: guarda la elección y viste el cuerpo. El nivel y la XP no cambian._
`elegirVocacion:6` `hudVe:26` `hudAparece:27` `hudLugar:38` `hudVentana:44` `wT:48` `wS:49` `hudArma:62` `hud:83` `togglePanel:133` `panelTramos:152` `ajustesVer:154` `syncAudioUI:163` `DIST:213` `ponerDist:214` `elegirDist:215` `POST_INP:220` `ajusteFabrica:229` `AJUSTE_FABRICA:238` `LOCK:276` `lockPtr:277` `startGame:278` `continuaTexto:302`

## js/juego/ciclo-aire.js — 21 KB, 282 líneas
_la llama startGame antes de que la mochila se cargue; el alijo y la bolsa perdida se conservan aunque se parta_
`cicloEmpezar:17` `cicloGuardar:30` `mochilaPoner:42` `mochilaCantidad:43` `RADIO_NIVEL:46` `radioAire:48` `dotacion:65` `cicloSalir:76` `cicloLlegar:83` `caerEnCombate:92` `segundoAliento:101` `soltarBolsa:111` `recogerBolsa:132` `reaparecer:158` `columnaLuz:168` `BALIZA_XZ:177` `updBaliza:187` `BOLSA:194` `ponerBolsa:203` `hudAire:220` `updCiclo:248`

## js/juego/compresores.js — 2 KB, 30 líneas
_un cuadro, en la superficie (lo llama updCiclo)_
`COMPRESORES:5` `compresorUsar:6` `compresorListo:11` `updCompresores:24`

## js/juego/infeccion-vista.js — 4 KB, 66 líneas
_h: lo que manda el servidor sobre mí: [vida, caídas, etapa, avance, freno]; sin infección vienen solo los dos _
`INFV:5` `infeccionRecibe:10` `updInfeccion:18` `antidotoUsar:23` `enfermeriaFabrica:30` `enfermeriaInstalar:35` `enfermeriaSuceso:48`

## js/juego/habilidades-vista.js — 17 KB, 241 líneas
_pintura sobre el piso o un muro: un plano con dibujo propio_
`HCOL:5` `dibujo:20` `rastroCamino:155` `perroOlfato:180` `perroGuia:191` `ONDAS:199` `habOnda:202` `updHab:204` `HIC:221` `hudHab:226`

## js/juego/habilidades-cuerpo.js — 16 KB, 200 líneas
_textura de fierro oxidado y rayado, con restos de pintura ocre_
`HCU:12` `placaMat:17` `placaGeo:31` `placaGeos:45` `placaPone:50` `placaBota:56` `placaPaso:65` `placaCae:78` `CAMU_GLSL:87` `camuMat:99` `camuPone:111` `camuSaca:112` `camuPrepara:114` `camuPaso:120` `camuBorde:130` `ANIMO:140` `animoPaso:144` `GANV:162` `ganchoArma:163` `ganchoVe:170` `GAN_UP:185` `HCU_EL:187` `habCuerpos:188`

## js/juego/habilidades-gesto.js — 19 KB, 201 líneas
_parte el gesto id en el cuerpo K. "pincha": el de curarse, que ya existe (gestos.js)_
`HAG_:6` `habGestoParte:8` `habGesto:14` `habGestoAnda:19` `habCosa:30` `habGestoPone:48` `habTrae:56` `habArma:67` `habIzquierda:72` `habGestoMano:79` `habUntada:90` `habPinta:97` `habHombro:103` `habCarga:109` `habCuelgaPose:115` `habBaja:121` `habCuerdaY:123` `habCuelga:128` `_poleaPiezas:142` `habPolea:149` `habCable:158` `habArmaFP:162` `habOjo:169` `K_OJO:172` `habManoFP:174`

## js/juego/perro-vista.js — 6 KB, 87 líneas
_una orden nueva: ladra, y si volvía de morder, suena la mordida_
`PERV:5` `perroCrea:7` `perroQuita:11` `perrosRecibe:15` `perroSuena:25` `perroPone:33` `perrosDibuja:41` `perroPose:59`

## js/juego/saqueo-bandeja.js — 6 KB, 116 líneas
_cosas: {id: cantidad}. busca: parte tapado y se descubre de a una_
`crearBandeja:7` `abrirMueble:35` `BULTOS:43` `bultoNuevo:47` `bultoPide:56` `bultoManda:66` `bultosRed:74` `bultoLlega:87` `bultoCerca:98` `bultoQuitar:104` `bultoDejar:108`

## js/juego/botin-vista.js — 15 KB, 219 líneas
_la malla de un modelo: null mientras no está. Se abre uno por cuadro, para que llegar a una tienda no dé un ti_
`SUV:5` `sueloRed:13` `SUE_LUGARES:18` `sueloArchivo:23` `sueloForma:30` `sueloAbre:35` `sueloAcuesta:44` `sueloMalla:49` `sueloReparte:63` `SUE_VE:94` `sueloUbica:96` `updSuelo:101` `sueloCerca:134` `sueloPide:151` `sueloLlega:160` `sueloSeguido:167` `SUE_BORDE:179` `sueloMarca:183` `sueloSale:189` `sueloCopia:198` `sueloEnMano:202` `sueloVuela:208`

## js/juego/noche-vista.js — 3 KB, 46 líneas
_callado: se entró con el evento ya andando_
`NOCV:4` `NOCHE_DICE:5` `nocheVe:11` `nocheCajaPone:18` `nocheCajaQuita:33` `updNoche:34`

## js/juego/comunidades-vista.js — 6 KB, 91 líneas
_entrega de la mochila lo que cuesta y pide el cambio; si no se puede, vuelve (comSuceso "no")_
`COMV:4` `comPide:8` `comPaga:10` `comRecibe:16` `comLista:32` `COM_TRATO:40` `comAbre:41` `comHabla:47` `COM_URGE:55` `COM_NIVEL:56` `comSuceso:57` `comMapa:69` `updComunidades:78`

## js/juego/dialogos-vista.js — 10 KB, 132 líneas
_d: lo que se ve {j, e, ci, de, n, op, texto, T: s que quedan en pantalla} · voto: {k, ci, j, si, no, n, t, mio_
`DLGV:7` `DLG_TECLA:8` `DLG_AVISO:19` `dlgTexto:25` `dlgSuceso:29` `dlgCierra:53` `dlgDibuja:54` `DLG_VOTO:65` `dlgVotoDibuja:66` `dlgContesta:75` `dlgAprieta:82` `dlgSuelta:87` `dlgAvance:88` `dlgEntrada:96` `dlgTijeraArma:108` `dlgMapa:121` `updDialogos:127`

## js/juego/ciclo-base.js — 5 KB, 85 líneas
_guarda n de una cosa: la saca de la mochila y la pone en el alijo. Devuelve cuántas_
`alijoMeter:7` `alijoDescargar:21` `alijoSacar:34` `alijoMejoras:47` `alijoMejorado:55` `alijoAcomoda:70` `alijoRecuerda:75` `alijoAbrir:76` `alijoInstalar:79`

## js/juego/taller-vista.js — 11 KB, 142 líneas
_una línea de la lista: qué cuesta (del alijo) y qué hace_
`tallerPide:5` `tallerLista:21` `oficioLista:33` `bandejaAbre:44` `tallerAbrir:45` `oficioAbrir:46` `tallerSuceso:48` `armRecibe:57` `armaGasta:59` `armaEstado:66` `OFIV:75` `ORON_:76` `oficiosInstalar:78` `oficioRonda:83` `oficioDonde:92` `oficioDice:102` `oficioCharla:105` `oficiosPrecarga:116` `oficiosMueve:117` `oficioPon:137`

## js/juego/minijuegos-vista.js — 6 KB, 95 líneas
_titulo: lo que se arregla · alTocar(k): aplica la tecla y devuelve lo que dijo mjTecla · alSoltar(): lo deja a_
`MJ_TECLAS:6` `minijuegoAbrir:15` `minijuegoCerrar:20` `mjToca:21` `minijuegoEntrada:41` `mjDibuja:58` `updMinijuego:70` `LINT:80` `linternaCambia:84` `updLinterna:86`

## js/juego/avanzadas-vista.js — 23 KB, 297 líneas
_las de los pasillos y dos del vestíbulo tienen batería propia: sin corriente quedan bajas_
`AVZ:6` `LUCES_TORRE:8` `avzLuzHasta:13` `AVZ_LUZ:16` `avanzadasEmpezar:22` `avanzadasGuardar:35` `AVZ_NO:38` `avzUsar:41` `avzNo:50` `avanzadaSoltar:58` `avzFaltan:66` `avzBitacora:68` `avzBotiquin:72` `avzPremio:77` `avzHueco:113` `avzTrepa:124` `avzMalla:130` `GEO:138` `avzPintar:173` `avzZumbido:204` `avzPanel:210` `avanzadasMinimapa:222` `avzGolpe:237` `avzContar:240` `avzTextoGanada:275` `updAvanzadas:282`

## js/juego/luz-vista.js — 7 KB, 102 líneas
_lo que pasó con la luz (lo llama avzContar). Devuelve true si hay que guardar_
`ENF_PRENDE:7` `LUZ_DA:10` `luzVota:12` `votoPanel:20` `luzSuceso:29` `luzFocos:41` `luzAvenida:51` `enfLinterna:60` `enfLuz:65` `luzProbar:87` `updLuz:97`

## js/juego/avanzadas-ascensor.js — 6 KB, 62 líneas
_el número del piso, sobre la puerta: una pantallita ámbar chica, apagada mientras no hay corriente_
`ASC:4` `ascArma:6` `ascNumero:19` `ASC_Q:23` `ascSuceso:26` `updAscensor:48`

## js/juego/torre-cortina-vista.js — 22 KB, 235 líneas
_el cajón donde se enrolla y las dos guías_
`CTN:6` `CTNV:7` `ctnTextura:11` `ctnArma:18` `ctnForma:45` `ctnPinta:56` `ctnTirador:67` `CTN_POSE:79` `ctnTramo:86` `ctnCuerpo:93` `ctnDespues:124` `ctnCuerpos:128` `ctnGolpe:146` `CTN_CARGA:154` `ctnToca:155` `ctnCarga:161` `ctnVuelve:171` `ctnSuceso:173` `ctnRadioMalla:180` `ctnRadio:189` `CTN_CAM:197` `ctnGiro:198` `ctnCamara:207` `updCortina:218`

## js/juego/golpes-vista.js — 47 KB, 394 líneas
_herida en w.xyz (lugar de reposo del modelo) de radio w.w. Devuelve x: sangre que escurre sobre la piel · y: p_
`GOLPE_N:7` `GOLPE_GLSL:9` `GOLPE:23` `CORTE:26` `porHueso:38` `RES:44` `busca:45` `puertas:55` `PELO:67` `mallaJefe:69` `hiere:73` `perdigona:79` `da:87` `mana:126` `jefeHiere:130` `empapa:133` `asusta:137` `dobla:138` `latigo:159` `frente:164` `acusa:174` `secuela:179` `miembro:188` `duele:193` `encoge:198` `tres:208` `desgarra:216` `pose:224` `cara:234` `rebota:243` `renguea:245` `jefeDobla:253` `cede:272` `repone:281` `cediendo:282` `empuja:288` `flaquea:293` `vence:295` `endereza:300` `remata:303` `corteDe:313` `vivo:314` `suelta:320` `arranca:335` `mocho:343` `trozoHuesos:344` `muere:350` `mochoCaido:357` `pedazos:364` `trozoPaso:372` `upd:380`

## js/juego/golpes-motor.js — 11 KB, 107 líneas
_lx, lz: hacia dónde iba el golpe, visto desde ella (lz>0: le dio de frente) · F: fuerza · fierro: id del arma _
`GOLMOT:6`

## js/juego/golpes-metal.js — 10 KB, 86 líneas
_el dibujo: hueco negro, labio de metal pelado que brilla, la plancha hundida alrededor y el tizne que deja la _
`METAL:5` `dibujo:9` `trizado:21` `planchas:38` `toca:47` `chispas:54` `pega:60` `upd:74` `mueve:77`

## js/juego/fierro-sangre.js — 6 KB, 71 líneas
_ruido suave de 0 a 1_
`FIERRO:6` `ruido:12` `copia:15` `tri:25` `prepara:37` `pinta:45` `pega:51` `upd:52` `toca:60`

## js/juego/pegada-vista.js — 2 KB, 33 líneas
_la suya si está grabada (audio-eleven.js); si no, una común con el tono de cada criatura_
`PEGA:5` `pegaVoz:8` `pegaSuena:10` `pegaMuere:21` `pegaCae:27` `pegaTiempo:32`

## js/juego/jefes-piel.js — 8 KB, 68 líneas
_grano: repeticiones por unidad del modelo · hondo: relieve del grano, en unidades del modelo · mojado: cuánto _
`JPI:6` `jefeDetalle:11` `JPI_GLSL:18` `jefePiel:22`

## js/juego/jefe-ariete-vista.js — 20 KB, 222 líneas
_se pide antes de que llegue, para que entre entero_
`ARI_PIEL:7` `ARI_PIEL_H:8` `ARI_CLAVE:9` `ariCalienta:21` `ariCuerpo:31` `arieteViste:36` `ariMuda:49` `ariPiel:57` `ARI_JIRON:64` `arieteOye:67` `ariRetumba:68` `arieteSuena:70` `arieteImpacto:108` `ARI_MOMENTO:124` `arieteGuia:134` `ARI_ABRE:142` `arieteAnima:145` `ariNube:185` `arieteBorra:193` `arieteCae:196` `arieteCaidos:201` `arieteProbar:213`

## js/juego/jefe-ariete-anim.js — 30 KB, 280 líneas
_embestida_
`ARI_N:12` `ARI_T:13` `ARI_BASE:14` `ARI_POSE:16` `ARI_PASO:103` `ARI_TRAS:106` `ariGuion:124` `ariMuestra:156` `ariResorte:164` `ARI_MARCHA:170` `ariPies:171` `ariPosar:210` `ariMueve:234` `ariPisada:277`

## js/juego/jefe-sudario-vista.js — 14 KB, 160 líneas
_acabado (jefes-piel.js): el plástico deja pasar la luz de atrás y el pecho se hincha al inhalar_
`SUD_PIEL:11` `SUD_MALLAS:12` `SUD_HUESOS:14` `sudarioTrae:22` `sudReparte:33` `sudarioViste:44` `sudarioSuena:62` `sudarioImpacto:82` `sudarioPierde:92` `sudarioAnima:100` `sudNube:113` `SUD_COLOR:124` `sudarioNiebla:125` `sudarioBorra:131` `sudarioCae:134` `sudarioCaidos:140` `sudarioProbar:152`

## js/juego/jefe-sudario-anim.js — 20 KB, 209 líneas
_m: las dos manos por igual_
`SUD_N:10` `SUD_T:11` `SUD_POSE:12` `SUD_TRAS:53` `sudGuion:59` `sudMuestra:82` `SUD_PASO:90` `SUD_CORRE:92` `jefVuelo:94` `sudApoyos:98` `sudPisa:130` `sudLlega:138` `sudMueve:151`

## js/juego/manos-jefes.js — 15 KB, 157 líneas
_dir y dorso: hacia dónde caen los dedos y mira el dorso en reposo (los del modelo del cuerpo; s: 1 derecha, -1_
`MANOJ:8` `TOPE:22` `esqueleto:24` `marco:27` `quita:31` `GEO:44` `geo:45` `viste:51` `cierra:75` `pone:90` `piso:97` `cuerpo:102` `toma:110` `agarra:131` `postura:136` `mueve:141`

## js/juego/jefe-tendido-marcha.js — 16 KB, 159 líneas
_huesos en reposo, en las coordenadas del juego (frente = -z): [padre, x, y, z]. Salen de tools/blender/jefes/t_
`TEN_HUESOS:10` `TEN_EXT:15` `TEN_PIE:20` `TEN_ANDA:30` `TEN_YACE:34` `tenPega:39` `tenPies:60` `tenPisa:129` `tenMiembros:138`

## js/juego/jefe-tendido-cables.js — 8 KB, 77 líneas
_raíces en el codo y el antebrazo derechos, y adónde llega cada una en el lomo (el otro lado es el espejo)_
`TENC:8` `TEN_RAIZ:10` `TEN_LOZA:12` `TEN_CABLES:13` `tenCablesHaz:25` `tenCables:36` `tenCorriente:62` `tenArco:71`

## js/juego/jefe-tendido-vista.js — 31 KB, 315 líneas
_dos archivos con el mismo esqueleto: la carne (tools/blender/jefes/tendido-carne) y lo duro: crucetas, loza, p_
`TEN_PIEL:9` `TEN_LUZ:10` `TENV:11` `TEN_MALLAS:13` `tendidoTrae:14` `tendidoViste:24` `jefxEsqueleto:38` `tenLuces:43` `tenHilo:53` `tenOye:64` `tendidoSuena:65` `tendidoImpacto:96` `tendidoRevienta:106` `tendidoRayo:113` `tendidoAnima:124` `tenChispas:228` `tenCuelga:239` `tenLatigo:242` `tendidoBorra:263` `tendidoCae:266` `tenDespena:272` `tendidoQuema:284` `tendidoQuemaFuera:288` `tendidoCaidos:289` `tendidoProbar:304` `tendidoPrecarga:313`

## js/juego/jefe-ahogado-vista.js — 11 KB, 137 líneas
_huesos en reposo, en las coordenadas del juego (frente = -z): [padre, x, y, z]. Los escribe el taller en tools_
`AHO_PIEL:7` `AHOV:8` `AHO_HUESOS:11` `ahogadoTrae:14` `ahogadoViste:23` `ahoBoca2:35` `ahoOye:43` `ahogadoSuena:44` `ahoSalpica:82` `ahogadoImpacto:83` `ahogadoRevienta:91` `ahogadoBorra:97` `ahogadoCae:100` `ahogadoCaidos:105` `AHO_TAPAS:115` `ahogadoTapas:116` `ahogadoProbar:128`

## js/juego/jefe-ahogado-anim.js — 28 KB, 211 líneas
_lo que cuelga (pelo, velo del brazo) no gira con el hueso que lo lleva: cae derecho, con un vaivén (x, z) de m_
`AHO_RES:5` `AHO_APOYO:6` `ahoCuelga:13` `ahogadoAnima:14` `ahoVelo:162` `ahoCola:172` `ahoApoyos:189` `ahoPisa:207`

## js/juego/montar-vista.js — 20 KB, 209 líneas
_un punto del lomo (m, con la criatura quieta y mirando a -z) llevado al mundo por los huesos de verdad_
`MOV_:5` `VOX_:14` `MONV:16` `montaCuero:19` `montaLado:24` `montaCuadro:28` `montaChispa:60` `montaCadera:65` `montaPone:73` `montaPuno:124` `montaEnMano:126` `montaRaiz:138` `montaToma:143` `montaBrazo:149` `montaFierro:160` `montaCae:162` `montaPatalea:175` `montaManoOye:183` `montaArma:191` `montaManda:194` `montaEntrada:196` `MONTA_USO:201` `montaPista:204`

## js/juego/pesadillas-peso.js — 3 KB, 34 líneas
_cabezas [cuello, cabeza] de cada una · pecho: hueso que se tuerce al doblar · ojo: altura de la vista (m) · in_
`PES_PESO:6` `pesMiraA:16` `pesPeso:18`

## js/juego/pesadillas-poses.js — 31 KB, 265 líneas
_L: extremidades [hueso1, hueso2, hueso3, fase del paso (null: brazo libre), hacia dónde dobla] · zanc: m por c_
`PESP:7` `PES_BOCA:25` `PES_POSE:26` `PES_CARGA:163` `pesTensa:164` `pesNuevo:174` `MITAD_X:179` `pesMitad:180` `pesAnima:181` `pesPosaSube:227` `pesDesdeRaiz:232` `P_ABRE:234` `pesPie:235` `pesFormas:257`

## js/juego/pesadillas-polillas.js — 13 KB, 96 líneas
_silueta: puntos repartidos dentro de una persona de 1,9 m, con los brazos abiertos_
`POL:5` `polDibujo:10` `polMalla:35` `polNube:55` `polAnima:58` `polDibuja:77` `polCae:86` `polFocos:91`

## js/juego/pesadillas-vista.js — 40 KB, 354 líneas
_balazos: las heridas de cada una van al final de su fila (golpes-vista.js)_
`PESV:6` `PESV_GLSL:9` `pesPiel:12` `pesHeridas:20` `PES_SANA:28` `PES_NOCHE:30` `pesNocheLuz:31` `pesTrae:40` `pesViste:60` `pesPrecarga:62` `pesMonta:63` `pesTinte:71` `pesFila:73` `pesSolo:78` `pesHuesoEn:82` `pesPegados:86` `pesDibuja:93` `pesSuela:114` `pesSombras:119` `pesApunta:145` `pesOye:156` `pesVoz:160` `pesVoces:167` `PES_SON:175` `pesSuena:185` `pesTic:190` `pesGas:194` `pesImpacto:199` `pesEstalla:205` `PES_EXT:212` `pesUniones:213` `pesTopes:225` `pesGrosor:235` `pesBase:245` `pesCae:251` `pesSeParte:285` `pesTela:289` `pesPasoCaido:295` `pesHuesosCaidos:318` `pesCaidos:338` `pesProbar:349`

## js/juego/clavado-vista.js — 4 KB, 43 líneas
_recién después de GOLPE.da, que deja en RES el hueso y el punto. id: el arma · v: hacia dónde volaba · mun: mu_
`CLAVO:5` `pone:10` `saca:21` `suelta:23` `muere:25` `anda:27`

## js/juego/pesadillas-tactica-vista.js — 3 KB, 39 líneas
_la: cuáles extremidades son los brazos · an: qué tan separadas van las manos con la carga · al: m de la carga _
`TACV:7` `tacLleva:14` `TAC_POSA:18`

## js/juego/pesadillas-pinta.js — 7 KB, 64 líneas
_tonos que multiplican la textura: ropa gastada y piel de gente distinta_
`PES_ROPA:8` `pesCara:11` `PES_PERRO:16` `PES_PINTA:17` `pesPinta:38` `PES_TALLE:46` `pesTalle:47` `pesCabeza:52` `pesTelas:55`

## js/juego/pesadillas-grandes-vista.js — 12 KB, 112 líneas
_quien manda levanta la cabeza; los otros dos se dejan llevar_
`camBlanco:54` `PES_FORMA:60` `camRevienta:67` `PES_SFX:71` `camBocas:90` `camVoz:96` `camMareo:103` `pesGrandeImpacto:107`

## js/juego/pesadillas-citypoint-vista.js — 2 KB, 22 líneas

## js/juego/pesadillas-pliegue-vista.js — 21 KB, 155 líneas
_varillas: ángulo desde la cabeza hacia afuera, abiertas · cerradas: hacia dónde apunta cada una [afuera, arrib_
`PLI:8` `CARA:13` `VAR:29` `arma:68` `LISTA:79` `pide:80` `roce:109` `piel:116` `avisa:132` `zona:139` `alPegar:144`

## js/juego/pesadillas-tabique-vista.js — 18 KB, 126 líneas
_el pie que quedó muy atrás da el paso ya: no arrastra el cuerpo_
`TAB:9` `CARA:10` `TANTEA:69` `tabPide:72` `sacude:100` `tabAvisos:106` `tieso:118`

## js/juego/pesadillas-ovillo-vista.js — 20 KB, 137 líneas
_lo calculan ov.py y pliega_o.py: cuánto gira cada vértebra respecto de la anterior para cerrar la rueda (grado_
`REL:10` `PLIEGA:11` `CARA:12` `COLA:24` `CUBRE:79` `PANZA:80` `oviPide:82` `oviAvisos:112`

## js/juego/pesadillas-cortina-vista.js — 25 KB, 201 líneas
_postura · manos: [derecha, izquierda] y cada una [afuera, arriba, atrás] desde el eje del cuerpo (m) · aro: [a_
`viste:108` `corPide_:139` `LUZ:173` `luzPaso:175` `luzDe:181` `tapa:186` `avisos:192`

## js/juego/pesadillas-abrazo-vista.js — 14 KB, 112 líneas
_la muñeca, desde el pecho; el hombro acompaña_
`CRUZA:18` `QUIETAS:61` `abrPide:62` `abrAvisos:92` `LATE:103`

## js/juego/pesadillas-horapunta-gente.js — 27 KB, 309 líneas
`HORA_GENTE:3`

## js/juego/pesadillas-gente.js — 6 KB, 61 líneas
_el modelo trae a los diez en fila: se parte en diez mallas por nivel de detalle, que comparten textura y hueso_
`GENTE:5` `genteTrae:10` `horaHombro:24` `genteUna:31` `genteSusto:42` `genteEnOla:47`

## js/juego/pesadillas-horapunta-vista.js — 20 KB, 156 líneas
_los brazos eran blancos y a rayas: van apagados y amoratados, y se aclaran hacia la mano_
`HORA_BRAZO:11` `horaTinte:12` `horaPega:61` `horaRompe:70` `HMA:73` `HMA_FS:74` `horaMarcasArma:76` `horaMarcas:80` `HOLA:96` `horaOlaArma:97` `horaOla:102` `horaCuadro:114` `HVI:129` `horaViento:130` `horaHojas:131` `horaApunta:153`

## js/juego/humanos-vista.js — 8 KB, 108 líneas
_trazadoras y llamaradas: pocas a la vez, de una reserva_
`HUV:8` `CAIDOS:10` `upd:17` `boca:30` `disparo:35` `vozSuena:55` `enVista:67` `anima:69` `cae:93` `borra:98` `HUM_ARMA3D:102` `HUM_SFX:103`

## js/juego/estanque-agua.js — 5 KB, 43 líneas
_x: cuánta agua hay debajo · y: m hasta lo primero que asoma_
`EVA:5` `EVA_GL:6` `evaMaterial:19` `evaPaso:38`

## js/juego/estanque-vista.js — 22 KB, 237 líneas
_lo que se lleva en las manos va por el mismo camino que las piezas (piezas-alza.js). baja: con el rodete acost_
`EV_NO:6` `EV_RODETE:8` `estanqueGuardar:12` `evOlas:15` `evFundir:23` `viaArma:38` `viaVer:51` `evMalla:58` `GEO:69` `evUsar:132` `evBitacora:137` `evPremio:143` `estanqueEmpezar:161` `evContar:172` `evPanel:195` `updEstanque:208`

## js/juego/estanque-camara-vista.js — 22 KB, 186 líneas
_la boca: un tubo grande con su collar apernado y, adentro, negro_
`CAMV:5` `CAM_AGUA:6` `camHaceYo:7` `camDeja:8` `camArma:11` `camTapa:56` `camTapaVa:68` `camPinta:82` `camSombra:107` `camHold:124` `camPostura:129` `camPoses:136` `camSuceso:150` `aguaSilbido:170` `camPanel:173`

## js/juego/agua-vista.js — 13 KB, 132 líneas
_lo que ha oído, de 0 a 1: cuánto gira la cabeza (jefe-ahogado-vista.js)_
`AGU_:12` `AGU_NOMBRES:19` `aguaCinta:20` `aguaFila:25` `TONO:29` `aguaDibujos:42` `aguaArma:53` `aguaLlave:67` `aguaCasa:79` `aguaSuceso:101` `updAgua:111`

## js/juego/rescates-vista.js — 8 KB, 105 líneas
_llegó del servidor, unas 6 veces por segundo: se guarda con su hora y se dibuja con RSC_.atraso s de retraso, _
`RESCV:5` `rescInstalar:7` `rescHabla:17` `rescAnota:23` `rescAlcanza:30` `rescRed:34` `rescSuceso:40` `rescAvisa:59` `updRescates:68` `rescMapa:95`

## js/juego/rescates-maquinas-vista.js — 9 KB, 89 líneas
_la hoja de la cámara: panel blanco con su manilla, colgada del riel por fuera_
`RMV:5` `maqHace:8` `maqInstalar:12` `maqArma:23` `RMV_MOTOR:44` `maqSuena:45` `maqSuceso:60` `updMaquinas:68`

## js/juego/rescates-escena.js — 16 KB, 195 líneas
_el farol con que atiende: en el suelo, a los pies de él, le da en la cara y en las manos_
`RESE:5` `RESE_M:6` `RESE_NOMBRE:7` `reseCorta:8` `reseDice:9` `RESE_FAROL:13` `RESE_F:14` `reseFrazada:15` `rescPaciente:22` `reseSabana:36` `RESE_SUBE:45` `resePaciente:46` `reseHace:56` `rescEscenaInstalar:60` `resePanel:64` `rescEscena:72` `reseCalla:87` `reseSolo:88` `RESE_T:93` `RESE_LUZ:98` `reseNotaToma:100` `reseToma:104` `updRescEscena:111` `resePose:132` `RESE_MANOS:145` `reseTareas:147` `reseManos:165` `reseLleva:178` `reseCuadro:187`

## js/juego/hernan-vista.js — 21 KB, 197 líneas
_la mascarilla: una copa blanda sobre nariz y boca, su borde, la boquilla y el elástico_
`HERV:5` `HER_NOMBRE:6` `HERV_:7` `herDial:16` `herCilindro:24` `herViste:35` `herArropa:52` `herArma:57` `herManguera:63` `herEnBrazos:73` `herSujeta:93` `herTendido:108` `herQuien:126` `updHernan:127` `herEsconde:155` `herReloj:161` `herHace:168` `herSuelta:173` `herInstalar:174` `herSuceso:183` `herGrita:196`

## js/juego/calle-vista.js — 8 KB, 130 líneas
_f: la foto · q: la persona {x, y, z, g, va} · K, s: su cuerpo y su estado · caja: de qué evento es el bulto pu_
`CALV:6` `calleInstalar:13` `calAccion:20` `calPideRegla:27` `calToca:28` `calCuerpoFuera:37` `calRed:44` `calCuerpo:58` `CAL_GENTE:77` `calSuceso:79` `calHabla:92` `calFierro:103` `updCalle:111` `calMapa:117`

## js/juego/rescates-rastro-vista.js — 7 KB, 77 líneas
_lo último que saben, dicho de otra manera. n: cuántas veces lo ha repetido_
`RASTV:4` `rescatesEmpezar:6` `rescRepite:14` `rastroSuceso:15` `rastroHoja:28` `rastroArma:42` `rastroInstalar:62` `rastroPaso:68` `rastroMapa:70` `rescPisoListo:76`

## js/juego/topos-vista.js — 8 KB, 92 líneas
_"" como siempre · oscuro: sin zapata, solo la fogata · claro: hubo trato, prenden hasta los que estaban muerto_
`TOPOV:5` `topoFocos:10` `topoLuces:16` `topoDibujo:27` `topoBaterias:46` `toposInstalar:53` `topoPanel:60` `topoSuceso:69` `updTopos:87`

## js/juego/anden-vista.js — 11 KB, 93 líneas
_un letrero de estación de la Línea 5_
`ANV:4` `anvLetrero:7` `anvCarro:15` `anvCambio:47` `andenInstalar:58` `andenSuceso:65` `updAnden:81`

## js/juego/conductor-vista.js — 19 KB, 240 líneas
_dos coches de la Línea 5 con el frente hacia +z y el origen en el centro del primero. Cada material es una sol_
`CON:6` `conMat:11` `conTrenArma:16` `conTrenLuz:57` `conductorEmpezar:60` `conductorGuardar:69` `conViaja:71` `conductorInstalar:78` `conHace:110` `conRed:115` `conRugen:124` `conSuceso:128` `conPaga:151` `conCuerpo:159` `conPon:163` `conGente:169` `conBoca:189` `updConductor:201` `conTren:229`

## js/juego/zonas-vista.js — 9 KB, 113 líneas
_lo que hay en un punto de una misión, con un resplandor ámbar; oculto hasta que toque. El farol que lo señala,_
`ZONV:5` `zonaHace:9` `zonaPunto:14` `zonasInstalar:23` `zonaDuerme:39` `zonaSuceso:44` `zonaEntrega:67` `zonaLinea:69` `zonaLineas:74` `zonaFaltan:84` `zonaMapa:88` `updZonasPM:96`

## js/juego/piezas-vista.js — 7 KB, 84 líneas
_instalada: sola, sobre su mesita o colgada del techo_
`PZV:5` `piezaMalla:9` `pzPuesta:15` `pzMano:22` `pzBulto:28` `pzSoltar:30` `pzToma:31` `piezasInstalar:32` `pzSuceso:53` `pzMarcas:63` `updTraidas:71`

## js/juego/zonas-modos-vista.js — 5 KB, 54 líneas
_lo que pasó; true si era de aquí (la llama zonaSuceso)_
`ZMV:5` `zmInstalar:9` `ZM_DICE:19` `zmSuceso:20` `updModos:29`

## js/juego/pendientes-cosas.js — 23 KB, 162 líneas
_el uso de los años, el mismo para todo lo que se modela aquí: mugre en los cantos y abajo, manchas, chorreados_
`pcUso:9` `pcCara:21` `pcUsoCaja:27` `pcPapel:36` `PC_IMP:42` `PEND_COSA:49` `pcFajo:138` `pcMesita:143` `pcRonda:145` `pcFotoEspejo:152` `pcCuna:154`

## js/juego/pendientes-lugares.js — 38 KB, 212 líneas
_plato de loza visto desde arriba: el filo azul gastado, dos saltaduras y el polvo de meses en el fondo_
`plSombra:15` `plMarco:17` `plRetrato:23` `plVela:50` `plRamo:58` `plEscritorio:67` `plAlmohada:72` `PL_MURO:84` `PEND_LUGAR:85` `pendLugarDe:208`

## js/juego/pendientes-oficios.js — 22 KB, 122 líneas
_un palo entre dos puntos_
`poPalo:10` `poRueda:12` `poPlanchar:23` `poMostrador:33` `poBanco:43` `PEND_DEJA:52` `PO_MUEBLE:121`

## js/juego/pendientes-muebles.js — 12 KB, 88 líneas
_varias geometrías ya puestas en su lugar, en una sola. uv(x, y, z): de qué parte del dibujo sale cada punto; s_
`pmJunta:6` `PM_BUZ:17` `PM_GENTE:18` `pmBuzones:19` `pmSaca:54` `pmPoste:72`

## js/juego/pendientes-mesas.js — 19 KB, 99 líneas
_cubierta de esquinas redondas, con su dibujo entero arriba_
`pnCubierta:6` `pnSillita:21` `pnParvulo:31` `pnCarro:50` `pnTecnico:68`

## js/juego/pendientes-muros.js — 17 KB, 81 líneas
_un gancho de perchero: placa y doblez_
`PU_CURSO:5` `puGancho:7` `puPerchas:9` `puGuardia:26` `pcEspejo:49` `puCamarin:79`

## js/juego/pendientes-vista.js — 12 KB, 138 líneas
_un mueble de los del juego, o los hechos aquí_
`PENV:5` `pendHace:7` `pendInstalar:12` `pendMueble:29` `pendEncima:37` `pendMonta:45` `pendEspejos:57` `PEN_VE:61` `pendDibuja:62` `pendSuceso:78` `pendMapa:91` `updPend:102` `pendPizarra:113` `pendPinta:122`

## js/juego/pendientes-modos-vista.js — 7 KB, 63 líneas
_con todo junto o marcado, el cuadro se va: la orden que sigue la dice ahora-vista.js_
`PMV:5` `PM_DICE:12` `PM_AVISO:26` `pmSuceso:36` `pmSuena:43` `updPendModo:53`

## js/juego/encargos-cosas.js — 23 KB, 148 líneas
_sombra de contacto: sin ella las cosas puestas parecen flotar sobre el piso_
`ecSombra:10` `ecVacia:15` `ecCajita:23` `ecReguero:30` `ecCaja:36` `ecArchivador:53` `ecBidon:78` `ecSangre:109` `ecTablero:118`

## js/juego/encargos-lugares.js — 8 KB, 79 líneas
_frazada tirada: w por l, con pliegues que corren hacia un lado y orillas que no son rectas. alto(u, v): cuánto_
`euFrazada:12` `euMamadera:22` `euLavatorio:31` `euCuna:38` `euTaller:57`

## js/juego/zonas-cosas.js — 11 KB, 100 líneas
_antena de techo sobre un trípode, con su barra para girarla. Devuelve lo que gira_
`ZCO:6` `zcAntena:9` `zcCable:27` `zcBomba:29` `zcMesa:51` `ZC_ARCO:58` `zcManometro:60` `ZC_HACE:76` `zcInstalar:77` `updCosasZona:81`

## js/juego/zonas-vivas.js — 11 KB, 94 líneas
_a qué z está el frente de un mueble en ese punto; si no hay nada ahí, z0_
`zvFrente:6` `ZV_CAJA:10` `zvCaja:11` `zvCajaVa:45` `zvGenerador:57` `zvGeneradorVa:58` `zvFrio:63` `zvGrados:69` `zvTablero:75` `zvTableroVa:84` `ZV_HACE:85` `zvPon:87` `updVivas:89`

## js/juego/niveles-cosas.js — 8 KB, 63 líneas
_el tablero: chapa esmaltada con la línea y sus estaciones, saltada en los bordes, y lo que él anota encima_
`NV_LINEA:6` `nvLinea:8` `nvCajon:25` `nvLampara:31` `nvRadio:40` `nivelesCosas:48` `nvBrillo:54` `nvAnda:55`

## js/juego/piezas-pone.js — 7 KB, 80 líneas
_en el suelo o en alto: hay que agacharse para dejarla_
`PZP:4` `pzpMesa:11` `pzpMarca:17` `pzpInstalar:29` `pzPone:34` `pzpFin:42` `pzpOjo:54` `updPone:60`

## js/juego/piezas-alza.js — 6 KB, 69 líneas
_dónde está apoyado un bulto ahora: {x,y,z,g: su giro,pm}, o null si nadie lo ve apoyado_
`PZL:5` `pzpSitio:8` `pzpAnota:18` `pzpCambia:28` `pzpAvisa:46` `pzpLibre:47` `pzpSube:54` `pzpGuia:65`

## js/juego/piezas-huella.js — 14 KB, 112 líneas
_el polvo de años alrededor y el piso limpio donde estuvo, con la forma de cada cosa: patas, ruedas o tizne. Lo_
`pzhHuella:7` `PZH_LETRA:30` `PZH_FONDO:31` `pzhCarton:32` `pzhLado:52` `pzhSeVe:57` `pzhMuro:63` `PZH_EN:81` `pzhComo:84` `pzhArma:92` `pzhVe:106`

## js/juego/encargos-vista.js — 16 KB, 153 líneas
_lo que llega del servidor_
`ENCV:5` `encHace:8` `encRed:13` `encEntregaA:16` `encLineas:18` `encInstalar:22` `encMalla:40` `encMonta:41` `encClava:56` `encDibuja:61` `ENC_DICE:83` `ENC_AVISO:90` `encSuceso:102` `encMapa:118` `updEnc:133`

## js/juego/salida.js — 20 KB, 185 líneas
_cuánto cuesta conseguir una unidad: lo que sale a montones pesa poco_
`SAL:5` `SALIDA:6` `TRIUNFO:7` `salidaNueva:8` `metasLista:15` `metaDice:22` `metaClase:31` `metaMapa:39` `rachaPone:51` `rachaVuelve:53` `genteHoras:62` `genteDice:67` `genteSemana:83` `genteFila:87` `salidaCierra:93` `salidaCorta:103` `salTrae:109` `salMod:115` `salSirve:119` `salidaMuestra:133` `salToma:166` `salidaCuenta:172` `updSalida:176`

## js/juego/racha-vista.js — 22 KB, 201 líneas
_a pilas, de camping: base, vidrio con la luz adentro, tapa y asa. Alumbra de mentira: un resplandor y una manc_
`RAV:5` `rubenFarol:9` `rubenCarton:26` `rachaSigue:39` `rachaCartel:44` `updCartel:50` `rachaEscribe:56` `rachaBajaArma:83` `rachaToma:86` `rachaAlto:96` `BAUL:98` `baulParte:99` `rachaInstalar:114` `rachaVe:140` `rachaTiza:142` `MURO:146` `rachaMuro:147` `rachaRaya:158` `rachaTapa:174` `updRacha:180`

## js/juego/farol-mision-vista.js — 4 KB, 44 líneas
_los puntos que se usan ahora: {k, x, y, z, giro, prop, an: medio ancho, si no es el del mueble}_
`FMV:5` `farolPuntos:7` `farolSitio:22` `farolPrende:30` `updFarolMision:32`

## js/juego/recibe-vista.js — 18 KB, 153 líneas
_cambia solo cuando no se está mirando: nada aparece de golpe. ya: con el alijo abierto, que tapa la vista_
`RCB_:5` `RCA:6` `RECV:7` `RES_:8` `updReservas:12` `recibeInstalar:18` `hazInstalar:26` `HOJ:39` `hojaInstalar:40` `updHoja:49` `hojaPlano:58` `hojaPinta:70` `recibeFrase:93` `recibeLlega:104` `recibeCamino:112` `recibeLuz:114` `RECL:120` `recibeLleva:121` `recibePaso:132`

## js/juego/porton-vista.js — 10 KB, 88 líneas
_resplandor pintado sobre una superficie_
`PTN:6` `PTN_:7` `portonLava:9` `portonCharco:11` `portonFarol:17` `portonPlaca:25` `portonManta:40` `portonGuardia:51` `portonAlambre:59` `portonVapor:60` `portonFlecha:65` `portonInstalar:71` `updPorton:83`

## js/juego/torre-lejos-vista.js — 4 KB, 33 líneas
_las ventanas que miran a la plaza (norte y oriente), en coordenadas del juego: [x, y, z, hacia dónde: "n" o "e_
`TLJ:5` `torreVentanas:7` `torrePinta:14` `torreLejosInstalar:19` `updTorreLejos:26`

## js/juego/animita-vista.js — 9 KB, 58 líneas
_dónde va cada vela en la repisa: [x, z, alto]. Las doce primeras caben sin tocarse; siempre las mismas, para q_
`ANI:5` `ANI_SITIOS:8` `aniVela:9` `aniCasa:16` `aniPapeles:34` `animitaInstalar:39` `updAnimita:51`

## js/juego/guirnalda-vista.js — 5 KB, 43 líneas
_de 0 a 1: cuántas de las mejoras que se pueden hacer en la base ya están_
`GUI:5` `guirnaldaVa:7` `guirnaldaTraza:9` `guirnaldaPalo:17` `guirnaldaInstalar:24` `guirnaldaPrende:35` `updGuirnalda:39`

## js/juego/letrero-vista.js — 7 KB, 54 líneas
_trazos de cada letra: alto 1, desde abajo a la izquierda_
`LTR:5` `LTR_TRAZO:7` `letreroTrazos:10` `letreroPuntos:15` `letreroPinta:19` `letreroInstalar:31` `updLetrero:49`

## js/juego/patio-vista.js — 12 KB, 100 líneas
_---- la hoja del portón: óxido, pintura vieja y brochazos. Sin esto es lata pelada y la linterna la quema_
`PAT:4` `patioHoja:6` `patioPintaHoja:15` `PAT_ROPA:21` `patioTela:26` `patioPrenda:33` `patioRopa:39` `patioLonaTex:50` `patioLona:60` `patioInstalar:67` `patioHumoMalla:81` `patioHumo:88` `updPatio:95`

## js/juego/acopio-vista.js — 5 KB, 36 líneas
_el alto de la lona en (u,v) de 0 a 1: plano entre las puntas de los palos, vencido al medio y con un pliegue q_
`ACO:4` `acopioAlto:6` `acopioLona:9` `acopioInstalar:15` `updAcopio:31`

## js/juego/camino-vista.js — 6 KB, 42 líneas
_hacia dónde y a cuántos metros (de 10 en 10) queda cada lugar de la lista desde el poste. giro: el que deja la_
`CMN:4` `caminoLugares:6` `caminoLetra:10` `caminoTabla:17` `caminoInstalar:22` `updCamino:39`

## js/juego/llegada-vista.js — 11 KB, 77 líneas
_dónde va cada mano en el muro, en m desde el centro: [x, y, giro, tamaño, zurda, color]. Las primeras quedan a_
`LLG:5` `llegadaManos:7` `llegadaMano:13` `LLG_LETRA:28` `llegadaLetras:29` `llegadaGasta:39` `llegadaPinta:46` `llegadaRendija:53` `llegadaInstalar:59` `updLlegada:72`

## js/juego/recibe-caja.js — 5 KB, 61 líneas
_cajón de tablas con dos asas de cuerda, la base en el origen_
`RCJ:5` `recibeCajon:7` `recibeLlena:17` `recibeSuelta:38` `updCaja:40` `recibeDeja:50` `recibeMuestra:55` `recibeMiraCaja:60`

## js/juego/recibe-mesa.js — 6 KB, 62 líneas
_de lata enlozada, con el asa hacia afuera y té adentro. La base en el origen_
`TAZA:4` `tazaMalla:6` `mesaInstalar:14` `tazaDeja:17` `tazaSorbo:19` `LATAS:29` `lataMalla:30` `updLatas:40` `updMesa:53`

## js/juego/recibe-animo.js — 10 KB, 96 líneas
_después de animarCuerpo. v: {K, s} de quien te recibe. v.an: cuánta pena se le ve (0 a 1) · v.am: cuánto tiene_
`recibeAnimo:6` `updAnimo:14` `recibeVecino:20` `recibeDespide:29` `recibeDespideLlega:36` `recibeVecinoFrase:42` `recibeVecinoDice:47` `recibeMiraVecino:52` `recibeMesa:57` `updMesaCome:62` `recibeMiraCajon:71` `updVecinoEspera:75` `recibeSaludo:83` `recibeGesto:89`

## js/juego/recibe-comida.js — 9 KB, 76 líneas
_para cuántos días alcanza lo que hay, con lo guardado en el alijo_
`RCM:5` `comidaTexto:9` `comidaPinta:14` `comidaInstalar:27` `comidaBrinda:37` `comidaLuz:54` `updComida:63`

## js/juego/recibe-despensa.js — 10 KB, 78 líneas
_la misma lámina, partida: arriba el tablón de atrás, abajo el cartón que cuelga del canto_
`DSP:5` `despensaInstalar:7` `despensaCajas:21` `despensaPuesto:33` `despensaPinta:35` `despensaCuenta:51` `despensaPone:56` `updDespensa:68`

## js/juego/vecinos-objetos.js — 16 KB, 142 líneas
_una cuchara o un cucharón: el mango nace en el origen y va hacia -y; la punta queda a l_
`VOB:5` `_vobPon:7` `vobCuchara:9` `vecObjetos:13` `mesaPuesta:66` `mesaSegun:81` `vobAlmohada:86` `VOB_BULTO:93` `VOB_TAPADO:95` `vobFrazada:97` `vobRopa:112` `vobCucharaEn:122` `vobPalo:123` `vobSuelta:125` `vobLejos:127` `vobVentilador:133` `vobElastico:137`

## js/juego/vecinos-poses.js — 20 KB, 183 líneas
_un punto respecto de su cadera sentada: fw adelante, r a la derecha, y sobre el piso (m)_
`vpoMano:14` `vpoHerramienta:21` `vpoGesto:29` `vpoPiernas:46` `vpoCadera:53` `vpoAcuesta:55` `vpoMira:68` `vpoGracias:77` `VPO_HACE:85` `VPO_LUCHE:158` `vpoLuche:159` `vpoDespues:174`

## js/juego/vecinos-falta.js — 10 KB, 102 líneas
_una lata por ración sobre el cajón: de a quince por capa. Ninguna quedó derecha_
`VEF_:5` `vefArma:8` `vefCosas:24` `vefVentilador:35` `vefSiente:44` `vefTronco:55` `VEF_LIBRE:59` `vefCara:61` `vefGuata:72` `vefDice:79` `vecinoDe:92` `vecinosInstalar:95` `vecinosSuceso:101`

## js/juego/vecinos-duelo.js — 4 KB, 48 líneas
_¿alguien vería el cambio? Cerca y dentro del cuadro_
`VED_:5` `vedSeVe:7` `vedVela:11` `vedMueve:18` `vedDe:41` `vecinosAviso:42`

## js/juego/vecinos-vista.js — 11 KB, 143 líneas
_en todo momento, estés donde estés_
`VECV:4` `vecRed:5` `updVecinos:8` `vecCuerpo:14` `vecSitioDe:21` `vecDeja:23` `vecPlanta:28` `vecRumbo:29` `vecEstorbos:31` `vecAnda:37` `vecTurno:55` `vecGira:66` `vecOjos:68` `vecOye:83` `vecPaso1:87` `vecinosMueve:108` `vecDibuja:133`

## js/juego/charlas.js — 6 KB, 69 líneas
_lo que está pasando, para las condiciones. id: la persona que habla, o "" si es entre varios_
`CHA_:7` `chaPasa:12` `chaVale:25` `CHA_NOM:32` `chaVivo:33` `chaElige:40` `chaAnota:46` `chaToca:48` `chaTemaDicho:59` `chaEntre:62`

## js/juego/recibe-pm01.js — 15 KB, 177 líneas
_g: la repisa con lo suyo · cola: lo que falta decir, [s de pausa, quién, qué] o [s, función] · lleg y cred: lo_
`RCB:10` `INT_ORDEN:11` `REC_N:16` `REC_CUENTA:17` `REC_DE:19` `REC_TRAJE:27` `recDice:30` `recGuion:31` `recCharla:33` `recSonia:37` `recRenata:39` `recHabla:61` `recPortazo:66` `ESC_PUERTA:70` `REC_PX:73` `recArma:74` `recPon:87` `recCuelga:92` `recVaCredencial:97` `recCredenciales:105` `recManilla:117` `recRueda:120` `recPuerta:132` `recInstala:137` `recGuarda:148` `updRecibe:151` `recFuera:176`

## js/juego/charlas-vista.js — 10 KB, 126 líneas
_CHA.d = {id, o: su cuerpo, L: frases, i, op: respuestas, tema, k: clave de lo suelto, t: s que lleva la frase,_
`CHA_COL:6` `charlaAbre:10` `chaDice:18` `chaSigue:26` `chaContesta:31` `charlaCorta:36` `chaEntreCorta:49` `updEntre:50` `LIB:70` `chaLibreta:71` `chaPagina:81` `chaSonia:89` `updCharlas:111` `charlasInstalar:118`

## js/juego/perdida-vista.js — 5 KB, 50 líneas
_las armas primero, después lo más valioso; las balas, al final_
`MOP_:5` `perdidaLugar:10` `perdidaSigno:17` `perdidaPlano:21` `perdidaCae:29` `perdidaVuelve:36` `perdidaMapa:45`

## js/juego/dato-vista.js — 4 KB, 50 líneas
_el mismo farol que se ve al lado del mueble; en el mapa grande, con el nombre_
`DATV:4` `datoSuceso:6` `datoSigno:12` `datoMapa:16` `datoMarca:21` `datoDice:39` `updDato:43`

## js/juego/intro-vista.js — 18 KB, 225 líneas
_"nueva": en el mapa real, sin otra prueba pedida en la dirección · "prueba": con ?intro · "": no va_
`INT:5` `introPide:7` `introSordo:22` `introEmpezar:37` `introRed:47` `introCierra:53` `introEntrada:61` `introAyuda:70` `introSalta:74` `introInstalar:77` `introArma:83` `introFuera3D:92` `introCosasFuera:94` `introFiltro:100` `introFiltros:106` `introCuerpo:110` `introPantalla:117` `introOjos:119` `INT_RADIO:121` `introGuia:129` `introRadio:139` `introCorre:140` `introAire:147` `introHuye:159` `INT_LLEGA:176` `INT_DESPIDE:178` `INT_LLEGA_RUB:180` `introLlegada:183` `updIntro:194`

## js/juego/intro-cuadrilla.js — 19 KB, 171 líneas
_cómo se le dice, nombre completo, lo que se cuenta y la nota que dejó con lo que le faltó (las que no tienen m_
`INT_JEFE_DE:6` `INT_ES:7` `INT_LIDER:8` `INT_RUNNER:11` `INT_NOTA_LIDER:16` `INT_LISTA:17` `INT_CUERPO:20` `INT_ELENCO:21` `INT_FLAIL:27` `INT_HACE:30` `INT_PASO_T:36` `introCuaVa:38` `introCuaUno:45` `introPrecarga:51` `introListos:57` `introEnsaya:65` `introCuaPon:82` `introCuaDonde:89` `introCuadrilla:90` `INT_OFICIO:113` `introNotas:118` `introCredPinta:120` `introTablero:126` `introTabMias:148` `introNotaPinta:159` `introCredencial:167`

## js/juego/intro-cuerpos.js — 23 KB, 211 líneas
_el escenario: O: {x, z, y, f: [x,z] hacia donde se huye, l: [x,z] al costado}_
`CP_:10` `cineS:21` `cineK:24` `cinePierna:34` `cineBrazo:42` `cinePosa:52` `cineLleva:72` `cineYo:87` `cineMiraA:121` `cineMeParo:126` `cineElisa:146`

## js/juego/intro-luz.js — 7 KB, 62 líneas
_una bengala: vara y dos halos_
`INT_LUZ:5` `introLuz:6` `introBengala:12` `introBengalaArde:17` `introCeniza:23` `introCenizaMueve:29` `INT_RAYOS:35` `introRelampago:36` `introJeringa:38` `introAparato:47` `introCredCuelga:61`

## js/juego/intro-dron.js — 13 KB, 140 líneas
_el modelo se pide una vez; f recibe el cuerpo y la cabeza ya con sus texturas_
`DRON:9` `DR_MOTOR:10` `dronHaz:14` `DR_ASPA:20` `dronAspa:21` `dronModelo:30` `dronArma:32` `dronAlto:46` `dronPunto:48` `dronDecide:56` `dronMira:72` `dronVuela:76` `dronLuces:99` `dronLuz:109` `dronSuena:111` `dronCalla:122` `dronEntra:126` `dronFuera:130` `INT_VE:132` `dronVe:133`

## js/juego/intro-cielo.js — 7 KB, 61 líneas
_cuánto manda: toda en la cinemática; corriendo, se apaga con la distancia_
`INT_CIELO:6` `introCieloVa:8` `introAmbiente:15` `introVitrales:28` `introNubes:30` `introCharco:54`

## js/juego/intro-tierra.js — 2 KB, 27 líneas
_n terrones desde un punto. f: con cuánta fuerza (m/s) · dx, dz: hacia dónde se van más · g: tamaño_
`INT_TIERRA:5` `introTierra:7` `introTierraMueve:14` `introTierraFuera:26`

## js/juego/intro-muertes.js — 31 KB, 204 líneas
_por dónde pasa Manuel en la mano del Ariete desde que se le acaban los tiros: [u, m adelante del jefe, alto de_
`INT_LUZ_FIN:9` `INT_SUELTA:10` `INT_AZOTE:15` `introAzote:16` `introVuelca:22` `introSueltaCuerpo:29` `INT_MUERTE:35` `introHiere:110` `introSangreMate:112` `introGotea:113` `introTiroDe:115` `INT_GRAVEDAD:117` `introCopia:119` `introArmaCae:120` `introGrieta:132` `introMuertesFuera:138` `introLug:143` `INT_MUERTE_TOMAS:148` `INT_MUERTE_SUENA:181` `introSangra:187` `INT_MANO:189` `introAgarres:190` `introMuerte:200`

## js/juego/intro-prologo.js — 11 KB, 115 líneas
_curva suave por puntos [hora, a, b, c...]: pasa por todos sin quiebres_
`INT_ABRE:8` `introCurva:10` `INT_CAIDA:16` `introDronBusca:20` `INT_LLEGAN:27` `introLlega:28` `introFaro:36` `introFaros:43` `introFarosFuera:44` `INT_HIELO:46` `introCongela:49` `introBalas:54` `introVuelta:66` `introContraluz:72` `introHalo:79` `introCaeCam:85` `introCorrenCam:90` `INT_TIT:95` `introTitulo:96` `introBronce:101` `INT_TAMBOR:102` `introPrologoSuena:103`

## js/juego/intro-cine.js — 27 KB, 191 líneas
_quién habla va con el nombre delante; sin nombre es Elisa. Las voces, en voces.js (vozCine): si se cambia una _
`INT_PARA:10` `INT_CINE:13` `INT_GRITOS:15` `INT_TOMAS:16` `INT_PLANO:21` `INT_LEJOS:46` `INT_PRENDE:54` `INT_SUELO:56` `introLuces:57` `introCosas:75` `introGesto:104` `INT_CERCA:111` `introLente:112` `introMira:113` `introSuena:175`

## js/juego/linea-piezas.js — 14 KB, 120 líneas
_un cable que cuelga entre dos puntos_
`LINP:6` `linTira:9` `linArma:15` `evFundirGeo:62` `linDibujo:67` `LIN_LUCES:76` `linPuntos:77` `linMaipu:90` `linAmbiente:100` `linHorario:107`

## js/juego/linea-vista.js — 18 KB, 179 líneas
_en alguna parte de Maipú un tocadiscos quedó con el disco puesto: parte arrastrado, alcanza a tomar vuelo y se_
`LIN:5` `lineaEmpezar:9` `linHace:14` `linRed:18` `linSuceso:23` `linCancion:59` `lineaInstalar:65` `linPostura:80` `linPoses:88` `linManoEn:96` `linNachoPinta:102` `linCurva:119` `linPiezasPinta:125` `updLinea:159`

## js/juego/kim-vista.js — 7 KB, 50 líneas
_la puerta gira en su canto izquierdo; lo que va en ella se arma en las medidas del casillero_
`KIMV:7` `kimInstalar:8` `KIM_PIDE:27` `kimPapeles:28` `kimPuerta:43` `kimMira:44`

## js/juego/conductor-boca-vista.js — 14 KB, 136 líneas
_la canción de la Vivi: siempre la misma frase, como de acordeón y desde adentro de ella_
`BTV:5` `BTV_DICE:6` `BTV_CANCION:8` `btvTimbre:14` `btvGolpes:15` `btvSuceso:18` `BTV_CUENTA:34` `bocaInstalar:42` `BTV_VERDAD:80` `BTV_VT:85` `BTV_KIM:86` `rubenVerdad:90` `updBoca:104` `bocaEmpezar:135`

## js/juego/filtro-plaza-vista.js — 9 KB, 101 líneas
_los pacientes de la Pame, dónde los encontró y quién estuvo con ellos al final. La última es ella, y nadie la _
`FPV:5` `FPV_LISTA:7` `fpvSuceso:10` `fpvInstalar:30` `fpvHoja:39` `fpvLee:58` `fpvPoses:67` `updFiltroPlaza:79` `FPV_I:89` `fpvPinta:90` `fpvLuz:96`

## js/juego/filtro-vista.js — 18 KB, 187 líneas
_la radio de ella todavía guarda lo último que hablaron: lo encaró por mandar a un novato, y él le dijo dónde_
`FIL:6` `FIL_RESP:7` `filtroEmpezar:10` `filHace:15` `filRed:19` `filSuceso:22` `filRadio:40` `FIL_VOTO:43` `filVotoPanel:47` `filtroInstalar:56` `filRejaArma:68` `filBengala:76` `filArma:81` `filRespira:98` `filDeslava:103` `FIL_POSE:110` `FIL_ACC:121` `filAnima:122` `filBorra:142` `filCuerpoFuera:143` `filCae:145` `filCaidos:146` `updFiltro:150` `filLejana:178`

## js/juego/senal-vista.js — 32 KB, 293 líneas
_por dónde sube el cable: [x, y, z], de la explanada al mirador por los dos caracoles_
`SEN:7` `SEN_CABLE:10` `senalEmpezar:20` `SEN_PRUEBAS:26` `senHace:27` `senRed:31` `SEN_ROTA:35` `senSuceso:36` `senSuena:66` `senEco:72` `SEN_KIM:77` `senKim:78` `senTermina:86` `senPostura:96` `senPoses:100` `senDespues:109` `senTensores:116` `SEN_VOTO:130` `senVotoPanel:134` `senalInstalar:143` `SEN_MOCHILA:160` `senArma:161` `senAnillo:183` `senFlechas:192` `senCalleArma:200` `senCalleVe:217` `senElisa:225` `senCorro:237` `SEN_AIRE:244` `senCargas:247` `senCargaVe:256` `updSenal:264`

## js/juego/senal-final.js — 8 KB, 78 líneas
_[quién, qué dice, s de silencio después]. "TÚ": lo que se le cuenta_
`SEN_CUENTA:7` `SEN_DIALOGO:9` `SEN_LLAMA:15` `SEN_DT:17` `SFI:18` `SEN_VA:19` `senFinEmpezar:22` `senFinal:23` `senFinPaso:26` `senUltima:39` `senCuentaPanel:50` `senFinInstalar:55` `rubenFinal:60`

## js/juego/bestias-marcas.js — 22 KB, 173 líneas
_q: 0 el suelo se quiebra en redondo · 1 grieta larga · 2 soplido en abanico · 3 sombra de un pie que viene baj_
`BEQ:7` `BMR:8` `BES_VS:13` `BES_FS:15` `besTabla:47` `besHueso:53` `besMarcas:59` `besPolvo:81` `besPolvoA:85` `besVuela:86` `besClava:91` `besPuas:92` `besPeligro:104` `besQuita:111` `besVive:113` `besCir:131` `besDibuja:133` `besLosas:146` `besHoja:153` `besPeligros:162` `besMarcasPaso:163`

## js/juego/bestias-sonido.js — 7 KB, 69 líneas
_varias gargantas a la vez, que se quiebran_
`BSO:5` `besRuido:9` `besTono:13` `besVoz:18` `besSuena:26` `besPisa:55` `besPega:56` `besSuceso:58` `besBalas:66`

## js/juego/bestias-vista.js — 22 KB, 225 líneas
_la geometría viene por columnas: diferencias, bytes bajos y después altos. Se rehace cediendo el cuadro cada t_
`BEV:10` `BESM:20` `BES_DET:21` `besBaja:27` `besDetalle:28` `besAbre:36` `BES_COME:64` `BES_RUIDO:65` `besComun:68` `besConDetalle:77` `besMece:95` `besMaterial:97` `besTrae:114` `besAnillo:134` `besRecibe:170` `BES_YO:175` `besLocal:176` `besAnima:178` `besImpacto:182` `besCae:188` `besMuriendo:191` `besQuitaTodo:200` `besBorra:201` `besCuadro:205` `besProbar:217`

## js/juego/bestia-lejos.js — 4 KB, 31 líneas
_espera: s en la calle antes de bajarla · sube: m que se le hincha el lomo · cada: s por respiro · asoma: cada _
`BLE:8` `besLejosTrae:10` `besLejosPaso:24`

## js/juego/caceria-vista.js — 12 KB, 150 líneas
_charco dibujado una vez. tipo 0: con pelo · 1: el hoyo de la tapa · 2: arrastre con manos · 3: gotas_
`CAZV:5` `CAZ:6` `caceriaEmpezar:8` `cazHace:12` `cazSuceso:17` `cazMancha:30` `cazPiso:47` `cazTapa:52` `cazPuntos:59` `cazHuella:64` `cazAgua:70` `caceriaInstalar:77` `cazMapa:84` `cazSitio:95` `cazTrofeoHace:112` `CAZ_TROFEO:121` `cazTrofeo:123` `updCaceria:137`

## js/juego/caceria-jefes-vista.js — 18 KB, 192 líneas
_calco dibujado una vez. pinta(k, azar): k es el lienzo de 512 × 512_
`cjCalco:10` `cjPiso:16` `cjMuro:21` `cjPared:30` `cjTrozos:35` `cjLosa:39` `cjReja:61` `cjHilo:106` `cjAislador:111` `cjTira:155` `cjCareta:162`

## js/juego/caceria-final-vista.js — 21 KB, 171 líneas
_letrero pintado a mano: L, los renglones_
`CFV:5` `cfvLetras:10` `CFV_DE:23` `cfvSuceso:115` `cfvSilba:138` `cfvPoses:141` `cfvInstala:151` `cfvQuita:157` `cfvRed:159` `updCazaFinal:162`

## js/juego/caceria-horapunta-vista.js — 17 KB, 140 líneas
_el cuero: secciones de talón a punta [x, medio ancho, alto]; la suela, la misma huella un poco más ancha_
`CH_HORMA:9` `chUno:15` `CH_CUERO:20` `chPar:21` `chBoletos:25` `chMochila:26` `CH_CU:52` `chFrase:65` `chGuitarra:69`

## js/juego/ruben-vista.js — 24 KB, 250 líneas
_esqueleto: un grupo por hueso, en su origen de reposo y colgando de su padre_
`RUBEN:10`

## js/juego/ciclo-red.js — 8 KB, 151 líneas
_la tecla del filtro; al lado de un caído también sirven E y la cruceta arriba del mando, que son las de usar_
`CIC:5` `cicloVolver:11` `cicloAvisa:13` `cicloAdjuntar:14` `redEscena:19` `redCaidas:29` `cicloCerca:36` `curables:49` `reanimaA:56` `pasaA:64` `munPasa:75` `pasaSuceso:85` `cicloSuceso:101` `alijoPide:146` `alijoRed:150`

## js/juego/duelo-vista.js — 4 KB, 66 líneas
_marcador: la marca de uno y la del otro, con un tramo por ronda ganada_
`DUV:5` `dueloEntrar:6` `dueloEstado:26` `dueloRonda:34` `dueloToma:46` `dueloVista:58`

## js/juego/misiones-red.js — 4 KB, 80 líneas
_el servidor aceptó: el minijuego corre en este PC y se le avisa cómo terminó_
`misionPide:6` `redMisiones:10` `misionSuceso:45` `misionJuego:67` `updMisionesRed:72`

## js/core/escenas.js — 17 KB, 501 líneas
_Proteger mapas compartidos de entorno y PBR globales contra dispose accidental_
`SHARED_TEXTURE_KEYS:15` `protectTexture:25` `protectPBRBundle:28` `registerGlobalSharedTextures:38` `disposeSceneResources:51` `applyAtmosphere:77` `attachActorsTo:102` `normalizeId:115` `register:120` `unregister:152` `resolveList:162` `getColliders:166` `queryBoxes:170` `getInteractables:185` `persistState:189` `runWithFade:204` `switchImmediate:228` `go:251` `respawn:259` `update:269` `addMetroCollider:332` `block:343` `buildMetroOnce:369`

## js/core/red.js — 14 KB, 208 líneas
_mal: fue un error. Al continuar no hay formulario: va en el botón. A quien entró por un enlace se le muestra e_
`RED_LIBRES:13` `redMensaje:15` `RED_CLAVE:23` `redDireccion:26` `redInvitacion:34` `redSuya:43` `redConectar:45` `redOye:70` `redGuardado:76` `redComenzar:80` `redInfo:104` `redCuadro:113` `redXP:152` `redEstado:161` `redPuertas:191` `redUsarTecla:198`

## js/core/red-vuelve.js — 4 KB, 74 líneas
_usos: lo que hice y no sé si llegó, [número del comando con que viajó, acciones]_
`VUELVE:5` `redAnota:8` `redVigila:11` `redPierde:24` `redIntenta:36` `redVuelve:50` `redSeFue:68`

## js/core/red-pausa.js — 2 KB, 31 líneas
_red.fuera: la ventana del juego no está a la vista · red.debe: falta abrir Ajustes, "esc" o "fuera". Queda deb_
`redPausa:6` `redDebe:12` `redFuera:17`

## js/juego/red-otros.js — 6 KB, 107 líneas
_El tiempo t de cada estado son los comandos (1/60 s) que ese jugador lleva aplicados, no la hora en que llegó:_
`OTRO_MAX_ADIVINA:10` `OTRO_SUAVES:12` `otroLetrero:14` `redOtrosLista:24` `redOtrosEstado:49` `otroMuestra:64` `updOtros:86`

## js/juego/red-gestos.js — 8 KB, 111 líneas
_el punto que toca la mano, en cm desde sus pies, y en un solo número con qué mano y hacia dónde mira la superf_
`GR_GOLPES:9` `GRY:10` `GR_MANO:11` `manoCod:13` `manoDecod:17` `gestosAdjunta:24` `gestosRecibe:45` `gestoEmpieza:47` `gestosOtro:61` `recOtro:87` `gestoPiezas:101`

## js/juego/inicio-escena.js — 12 KB, 148 líneas
_lugar de cada vocación en el andén: x, z y cuánto se gira (0 = de frente a la cámara, que mira hacia -z)_
`INI_X:146`

## js/juego/habilidades-libro.js — 10 KB, 103 líneas
_qué hace cada una, sin números. recurso: cómo se llena el de esa vocación_
`HTIPO:5` `HLIBRO:7` `LIBRO:22` `pide:37` `recibe:41` `verHabilidades:53` `verTeclas:68` `dibuja:74` `abrir:80` `cerrar:88`

## js/juego/personajes-guardados.js — 6 KB, 67 líneas
_lo guardado, o lo que trae un archivo, con forma conocida; null si no es un personaje. El resto lo revisan imp_
`pjLimpio:9` `pjLee:19` `pjEscribe:20` `pjPone:25` `pjUsa:27` `pjTraje:28` `pjTono:29` `pjBorra:30` `pjEntra:32` `pjGuarda:39` `pjBaja:46` `pjSube:52`

## js/juego/menu.js — 16 KB, 211 líneas
_opciones: una por vocación; la Artista además elige rama_
`TITULO:9` `BOTON:10` `listar:26` `mostrarPj:35` `marcar:47` `marcarActual:49` `mostrar:50` `listarTrajes:69` `abrir:90` `volver:99` `copiar:161` `copiaEn:170`

## js/juego/menu-mando.js — 4 KB, 58 líneas
_la ventana que está encima de todo; null: se está jugando_
`MENU_NAV:5` `capa:7` `mueve:18` `mando:42`

## js/juego/inventario-cuerpo.js — 3 KB, 49 líneas
_sin nada: el del jugador, con lo que lleva. Con voc, traje y arma: el que se está mirando (vocacion-ruben.js)_

## js/juego/vocacion-ruben.js — 10 KB, 100 líneas
_qué ropa de ese traje se ganó y cuál tiene elegida_
`OFICIO:6` `ropa:21` `viste:23` `nombres:24` `muestra:26` `abrir:39` `cerrar:49` `acaba:58` `pone:60` `updOficio:96`

## js/juego/vestidor.js — 4 KB, 48 líneas
_copia de la malla sin los triángulos que cuelgan de esos huesos_
`VESTIDOR:5` `vacia:10` `percha:17` `limpia:23` `cuelga:24` `pinta:30` `instala:38` `upd:44` `vestidorInstalar:47`

## js/juego/tablero-vista.js — 14 KB, 145 líneas
_cuáles se ven lo decide tableroMuestra (tablero.js); aquí, en qué orden y el renglón que cuenta las demás_
`TABV:5` `TAB_DICE:8` `TABLERO:13` `ficha:19` `dibuja:28` `abrir:38` `cerrar:44` `tabPlano:58` `tableroElige:79` `tableroSuceso:83` `tableroInstalar:89` `tabRenglones:99` `tableroPinta:100` `tabPunta:115` `tableroMapa:121` `updTablero:136`

## js/juego/ahora-vista.js — 4 KB, 45 líneas
_una misión grande que está aquí mismo manda sobre la que se sigue, si esa queda en otra parte. Una a medias (H_
`AHV:5` `ahoraAqui:10` `ahoraCual:16` `AHORA_ATAJO:22` `ahoraGuarda:23` `updAhora:24` `ahoraMapa:39`

## js/juego/inventario-vista.js — 30 KB, 486 líneas
_las filas que faltan se ven apagadas; el bolsillo, en la esquina de abajo_
`RAN:8` `icono:25` `caja:34` `pieza:35` `piezaOtra:45` `dibujarBandeja:55` `ranura:68` `dibujar:79` `marcar:112` `cae:126` `llego:135` `olvida:144` `DATOS:149` `DATOS_CH:150` `comparar:151` `fichar:169` `ayuda:196` `avisar:207` `cambio:209` `pasar:219` `tomarTodo:234` `usar:241` `dejar:248` `ordenar:256` `tomar:257` `suelta:258` `conCur:260` `girar:265` `poner:273` `arrastrar:310` `fabricar:362` `cursorEn:365` `mover:373` `aceptar:401` `FLECHAS:414` `mando:433`

## js/core/bucle.js — 9 KB, 149 líneas
_bandeja: lo que se abre al lado (mueble, bulto o alijo); con ella el mundo no se detiene_
`saveSession:8` `openBackpack:21` `closeBackpack:31` `prepararRefugio:71` `CUADRO_MUNDO:89` `CUADRO_VISTA:90` `frame:91`

## js/juego/probador.js — 3 KB, 41 líneas
`PROB_VOC:6` `probadorEntrar:7` `probadorPone:17`

## js/juego/medidor.js — 2 KB, 35 líneas
`CLAVE:6` `cuadro:8` `poner:19`

## js/juego/depurar-fisica.js — 7 KB, 98 líneas
_aristas de una caja en el arreglo P (12 segmentos)_
`LEJOS:11` `arista:15` `COL:19` `lineas:22` `cambia:23` `nuevo:24` `verCajas:26` `cilindro:37` `verCuerpos:42` `verPisa:57` `texto:67` `cuadro:77` `poner:84`
