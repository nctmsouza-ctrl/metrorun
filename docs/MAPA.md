# Mapa de código (generado por `npm run mapa`; no editar a mano)

Scripts clásicos con ámbito global; el orden de abajo es el orden de carga de `index.html`.
Cada archivo muestra su tamaño y sus funciones de nivel superior con `línea`. Para un cambio puntual, abre el archivo con un rango de líneas (no entero).

## js/config.js — 48 KB, 607 líneas
_aún sin usar:_
`CONFIG:7`

## js/juego/botin.js — 6 KB, 119 líneas
`LOOT_TABLES:5` `LOOT_BY_KIND:74` `lootTableFor:98` `rollLoot:104`

## js/backpack.js — 16 KB, 313 líneas
_armas y munición: los números están en CONFIG (js/config.js)_
`RAN:14` `VIEJAS:24` `DEFAULT_ROLE:38` `add:59` `spend:68` `equipar:78` `darArma:84` `soltar:93` `equipoInicial:106` `begin:122` `use:137` `craft:171` `row:183` `render:214` `open:247` `close:254` `cargar:262` `exportState:274` `importState:278`

## js/core/arranque.js — 4 KB, 64 líneas
_true en Node (sim/cargar-mundo.js): se construye el mapa con sus colisiones, pero sin pintar texturas ni armar_
`SIN_DIBUJO:7` `P_DEF:15` `SLIDERS:16` `saveP:35` `lerp:38` `clamp:39` `rng:41` `simSemilla:54` `simRnd:55`

## js/core/render.js — 5 KB, 100 líneas
_brillos, letreros y mallas sueltas que están ocultos no recalculan su lugar en cada cuadro (son cientos); al m_
`ajustarRes:21` `elegirRes:27` `setRes:28` `LUZ_DIR:47` `updShadow:48` `ENV_CITY:52`

## js/mundo/texturas.js — 15 KB, 329 líneas
_haz de neblina suave para faroles: brillante arriba (v=1 -> y=0), bordes laterales suaves y disolución hacia e_
`mkCanvas:5` `nearest:6` `repeat:7` `TX_CONE:19` `TX_PUDDLE:36` `glow:51` `ANISO:60` `smoothT:61` `blobs:69` `speck:81` `crack:88` `TX_CONC:96` `TX_PAVE:113` `TX_TILE:123` `TX_GRND:137` `TX_ASPH:150` `_pbrHash:159` `_pbrNoise:163` `derivePBR:169` `mkPBRPair:220` `loadImgTex:227` `PBR_ASPH:239` `PBR_CONC:240` `PBR_PAVE:241` `PBR_TILE:242` `TX_BARK:243` `PBR_BARK:244` `PBR_METRO_OPTS:245` `TX_LEAF:258` `TX_SPLASH:286` `TX_PROPS:297` `TX_PROPS2:306` `TX_WIN_HD:315`

## js/mundo/nivel.js — 4 KB, 102 líneas
_excavaciones: ahí no hay calle ni losa (quien pone suelo lo recorta con sinHoyos)_
`WX0:5` `HOYOS:8` `sinHoyos:9` `addBox:19` `gridAdd:26` `buildGrid:37` `qBoxesSurface:38` `qBoxes:52` `solid:56` `sueloGeo:73`

## js/mundo/ciclo-dia.js — 4 KB, 72 líneas
_Todo sale de la hora (0 a 24). alto: altura del sol (-1 a 1) · dia: 0 noche, 1 día · tarde: resplandor del_
`CICLO:5` `en:12` `NIEBLA_DIA:37` `aplicar:44`

## js/mundo/cielo.js — 14 KB, 288 líneas
_columna de humo de un incendio lejano, en la dirección dir (plano x,z): se ensancha y se deshace al subir_

## js/core/postproceso.js — 9 KB, 135 líneas
_FXAA 8 vecinos con suavizado subpíxel (mitiga el parpadeo de bordes en cubitos Vóxel HD) + grano suave al fina_
`QUAL:65` `qCfg:71` `activeDetailRadius:72` `activeRainCount:73` `setQuality:74` `elegirCalidad:84` `mkRT:86` `resizePost:91` `pass:105` `renderPost:107`

## js/mundo/ciudad-datos.js — 3 KB, 54 líneas
_id -> [muro, líneas, colores encendidos, prob. encendido, tipo (0 rejilla,1 ranura,2 balcón)]_
`DIS:4` `districtAt:14` `SEGURAS:24` `inSafe:25` `WSTY:27` `SHOP:47`

## js/mundo/maipu-datos.js — 16 KB, 410 líneas
`MAIPU_DATA:6` `_inRect:271` `MAIPU_MAP:276`

## js/mundo/ciudad.js — 16 KB, 338 líneas
_LOTE: mientras no está vacío, lo luminoso (e| y x|) va a un material propio de ese edificio, para poder apagar_
`LOTE:6` `BATCH:7` `WIND_U:16` `LEAF_DEPTH_MAT:17` `mkMat:18` `bat:116` `VCK:122` `vcOf:123` `quad:129` `leafQuad:160` `box:172` `flat:181` `glowAt:182` `BATM:187` `flushBatches:188` `MATB:214` `winTex:217`

## js/mundo/ciudad-torres.js — 8 KB, 159 líneas
_---- MALECÓN CORAL (caribe/centroamérica): arcadas pastel, balcones y palmeras_
`strip:7` `roofKey:8` `beacon:9` `mmAdd:10` `palm:12` `lamp:20` `crate:31` `topq:33` `botq:34` `INTR:35` `ponerEn:43` `tpVista:56` `tpTo:68` `annex:73` `LB:76` `LE:82` `P:83` `PE:84`

## js/mundo/arquitectura.js — 25 KB, 459 líneas
_Metros reales: personaje 1,7 m · piso terminado +0,30 sobre la calzada · casas 2,70 m piso a piso (cielo 2,45)_
`aRand:9` `tnoise:21` `ANS:29` `mkTS:30` `ATX:51` `HIDU:193` `AQM:194` `hideify:195` `GFU:203` `GFAKE:205` `amat:234` `aStore:285` `abat:286` `aq:296` `abx:316` `FRM:325` `setFr:326` `WP:336` `lq:337` `alb:338` `fq:343` `hq:346` `lrb:351` `aseg:357` `acylL:364` `ivMinus:370` `rectMinus:380` `wallF:403` `floorF:404` `acolW:409` `acol:416` `alit:421` `gridDel:422` `ALODM:432` `aflush:433`

## js/mundo/arquitectura-unidades.js — 12 KB, 220 líneas
_registra un edificio ya planificado: LOD + partes fijas + colisiones exteriores; el detalle queda pendiente_
`DUID:4` `duOf:5` `wsz:14` `regB:16` `AQ_IN:31` `duDist:32` `stepDU:34` `freeDU:48` `setHid:62` `GFX:63` `updArq:64` `SDO:97` `sideC:98` `sideL:99` `asp:101` `sbx:102` `sq:107` `opsOf:111` `holesOf:112` `roomOf:116` `AWHT:122` `propUV:123` `sprop:124` `glassFake:129` `lodShell:138` `detShell:164` `winAsm:186` `doorAsm:213`

## js/mundo/arquitectura-partes.js — 13 KB, 231 líneas
_soportes laterales de fierro bajo el toldo_
`staticParts:4` `facadeProps:25` `roofGable:147` `roofFlat:187` `extCols:212`

## js/mundo/arquitectura-detalle.js — 13 KB, 166 líneas
_0: chorreos que nacen arriba y se pierden hacia abajo_
`TX_MURO:7` `texMuro:8` `matMuro:38` `celdaUV:40` `manchaMuro:42` `PIE_EDIF:46` `detalleEdificio:47` `pieDeEdificios:131` `PAP:132` `PATIOS:159` `patioManzana:160` `mataMaleza:163`

## js/mundo/puertas.js — 11 KB, 206 líneas
_estado de una puerta, en un solo número que viaja por la red_
`PC_:9` `PU_BASE:10` `PA_:11` `PUE:12` `puertasNuevas:18` `puertasSala:21` `puertasNumerar:25` `puertaPoner:51` `PUACUM:59` `puertaReg:63` `puertaExterior:76` `puertaInterior:89` `puertasArmar:94` `puertasSoltar:97` `puertaOcupada:102` `puertaUsar:113` `puertaDanar:140` `puertaAlFrente:152` `puertaGolpe:163` `puertaTiro:172` `puertaEmpujar:180` `puertaLlave:188` `puertasVer:200`

## js/mundo/muebles.js — 12 KB, 314 líneas
_tela tejida (trama y urdimbre visibles, pelusa) — 0,3 m_

## js/mundo/muebles-malla.js — 8 KB, 152 líneas
_V,N en coordenadas locales de la pieza; UV opcional (si falta: proyección por eje dominante en el sistema del _
`fbase:5` `xfm:10` `ftint:21` `aemit:34` `RB:61` `LT:82` `TB:108` `SH:129` `TBX:142` `SPH:151`

## js/mundo/muebles-interiores.js — 14 KB, 257 líneas
_tramos de muro de un borde del recinto (0=v0,1=v1,2=u0,3=u1) y sus vanos_
`APAL:4` `RFL:8` `inr:12` `edgeSegs:19` `trimP:35` `trimRun:36` `roomWalls:41` `roomDress:67` `railSeg:88` `flight:91` `plate:104` `partitions:105` `levelSlab:142` `roomRuins:171` `roomBuild:209` `curtain:247`

## js/mundo/muebles-piezas.js — 18 KB, 335 líneas
_coloca una pieza contra el muro s; h = altura (evita ventanas si es más alta que el alféizar)_
`RMI:5` `pmap:6` `pb:14` `pcol:19` `wallPF:23` `pfoot:27` `rFree:34` `edgeLen:40` `sidesByLen:41` `onWall:43` `freeAt:55` `rmInfo:56` `FACC:81` `fPlant:82` `fVase:92` `fBooks:98` `fSofa:118` `fTable:137` `fChair:156` `fTV:164` `fBed:187` `fLamp:203` `fNight:207` `fWard:212` `fKitchen:226` `fToilet:301` `fBasin:309` `fShower:324` `fTowel:332`

## js/mundo/muebles-locales.js — 12 KB, 243 líneas
`fShelf:4` `fDesk:24` `fOChair:47` `fRug:59` `fPicture:64` `fHospBed:70` `fStall:97` `fGondola:123` `fSeatRow:155` `fCounter:163` `fBoard:167` `fLocker:170` `fArmchair:179` `fFloorLamp:189` `fBench:193` `fSocket:202` `fDrape:207` `fCurtains:212` `fSchoolDesk:224` `fSchoolChair:231` `fCabinet:238`

## js/mundo/muebles-amueblar.js — 11 KB, 254 líneas
`cornerOn:4` `amueblar:5`

## js/mundo/muebles-planos.js — 10 KB, 140 líneas
`opAdd:4` `finishOps:5` `planCasa:10` `planBloque:41` `planEdif:71`

## js/mundo/muebles-publico.js — 4 KB, 79 líneas
_antejardín (pasto) y camino_
`lotParts:4` `casa:39` `bloque:60` `edificio:68`

## js/mundo/manzanas.js — 4 KB, 57 líneas
`arqSeed:5` `arqRowCasas:6` `fillBlock:16` `arqRim:47`

## js/mundo/calles.js — 31 KB, 565 líneas
_emisores de vapor animado en alcantarillas (renderizados en un solo THREE.Points en camara.js)_
`STEAM:10` `poolAt:13` `coneAt:19` `puddleAt:23` `catCable:29` `streetLamp:45` `steamGrate:58` `buildKiosk:75` `buildCheckpoint:122` `groundArrow:177` `survivorTrace:189` `PUESTOS_CTRL:203` `MARCAS_SOBREV:211` `KIOSCOS_CURADOS:222` `streetDress:224` `NEON:245` `SEM:500` `busCorridor:524` `STOPS:525`

## js/mundo/modelos-lector.js — 9 KB, 105 líneas
_normal ↔ octaedro de 2 enteros (0..m)_
`hasModel:5` `CVM:8` `cvmLector:24` `cvmTriangulos:36` `cvmAbre:55` `glbGeometry:80` `conLOD:91`

## js/mundo/escombros.js — 14 KB, 193 líneas
_0: mancha difusa de humedad / hollín_
`_prng:9` `_seed:11` `_cellKey:12` `_rgb:13` `triV:16` `_shade:26` `_loft:29` `debrisChunk:39` `rn2:50` `rebarRod:53` `brokenSlab:63` `TX_GRIME:81` `grime:108` `grimeField:114` `_pick:120` `rubbleBurn:123` `MODEL_INST:129` `placeModel:131` `flushModels:132` `modelPile:141` `rubblePile:146` `PAL:150` `sandbagRow:177` `spoilHeap:191`

## js/mundo/maipu.js — 27 KB, 471 líneas
_caja rotada (eje Y) — para escombros, anillos, techos inclinados y diagonales_
`CAMPS:5` `addCamp:6` `dimc:28` `CONC:29` `MAPLOTS:30` `accOf:31` `slab:32` `stack:38` `curbLine:39` `lotSlab:47` `rbox:53` `gable:63` `TXT:79` `txtTex:80` `tsign:98` `bladeCross:107` `storeBay:129` `SANDK:188` `sandbags:190` `jersey:191` `wire:196` `rubble:203` `dirt:204` `FIRES:206` `fire:216` `beam:225` `blinker:237` `watchtower:243` `sandbagsRing:250` `tent:254` `HSTY:261` `house:263` `room:288` `woodSeg:301` `leafCard3D:322` `tree:339` `PAL:378` `shrub:438` `weedClump:454` `grass:464` `pathQuad:465` `segDist:467`

## js/mundo/maipu-torre.js — 5 KB, 75 líneas
_muro exterior: solo choca; lo dibuja torre-plano.js_
`DOOR:5` `floorY:6` `goFloor:9` `irPiso:10` `TORRE_CIELO:15` `buildTorre:16` `wall:19`

## js/mundo/torre-plano.js — 21 KB, 255 líneas
_marco local: u = x - TW.x + 22 (oeste a este) · v = z - TW.z + 13 (norte a sur) · lados: f norte, b sur, l oes_
`TORRE:7` `torreDepto:11` `planTorre:24` `torreRegistrar:65` `torreFachada:73` `HOR:74` `EJES:75` `torreAzotea:118` `PIN:138` `TORRE_MALETAS:151` `torrePiezas:153` `torreArmarPiezas:161` `torreVer:173` `torreNada:192` `torreManchas:194` `torrePasillo:200` `torreRecibidor:216` `torreVestibulo:226`

## js/mundo/torre-zonas.js — 14 KB, 155 líneas
_al centro del recinto, mirando al norte o al sur según de qué lado está la ventana_
`TZ_MET:6` `zMesaOperar:8` `zCarro:16` `zMonitor:22` `zFrio:26` `zLitera:31` `zRackBat:37` `zTablero:44` `zBanco:49` `zLavadora:56` `zPantallas:59` `zArmero:63` `zCentro:71` `zJunto:73` `ZONA:80` `TORRE_USOS:132` `torreUsar:141` `torreControl:146`

## js/mundo/edificio-vecinos.js — 9 KB, 81 líneas
_se llama al final del mapa (maipu-ensamblado.js): el edificio ya existe y solo falta decir qué era cada recint_
`VEC:7` `vColchon:9` `vCamilla:12` `vPerchero:16` `vBidones:19` `vParapeto:23` `vOllas:28` `vBici:32` `vCostura:39` `VZONA:45` `VEC_USOS:67` `vecinosUsar:73`

## js/mundo/estanque.js — 10 KB, 113 líneas
_escaleras: se sube por ellas desde el fondo de cada piscina y desde el pasillo a la calle_
`ESQ:7` `esqB:12` `esqC:14` `esqTubo:15` `estanqueConstruir:17` `MURO:19`

## js/mundo/feria.js — 5 KB, 72 líneas
_toldo: la lona es la pasarela (2,8 m), sobre cuatro fierros y un mesón con cajones_
`FERIA:6` `buildFeria:7` `TOLDO:9` `FRUTA:13` `puesto:14`

## js/mundo/maipu-calles.js — 7 KB, 129 líneas
_pasos peatonales en cada cruce de avenidas_
`onMR:13` `onDG:20` `xD:28` `YEL:33` `paintRoads:34` `roadRubble:70` `roadLamps:78` `ZRECT:95` `ZCIRC:98` `zoneHit:99` `placeCell:106` `cellSplit:111` `gridFill:125`

## js/mundo/veredas.js — 7 KB, 147 líneas
_índice de losas ("f" bajas, sin contar el suelo general); se pone al día solo, con las cajas agregadas desde l_
`SUELO:9` `sueloAlDia:11` `sueloVestido:25` `losaBajo:29` `losaEn:36` `enVereda:37` `EXPLANADAS:43` `veredasDeBorde:44` `MAXG:45` `OCUP:93` `ocupAlDia:94` `ocupado:110` `reservado:121` `arbolCabe:130` `matorralCabe:135` `sitioEnVereda:137`

## js/mundo/metro-superficie.js — 10 KB, 203 líneas
_Luz tenue de sodio y vapor escapando entre las losas partidas_
`METRO_SUP:4` `buildSurface:5`

## js/mundo/metro-acabado.js — 7 KB, 111 líneas
_metros que cubre una repetición de cada textura (sin esto, un muro de 40 m estiraba una sola)_
`METRO_ACABADO:4` `PASO:6` `EJES:8` `caja:10` `lienzo:35` `capas:41` `junta:74` `unir:93`

## js/mundo/metro-estaciones.js — 8 KB, 111 líneas
`METRO_ESTACIONES:5` `armar:6`

## js/mundo/metro-refugio.js — 22 KB, 355 líneas
_Piso de hormigón húmedo con parches y juntas de dilatación_
`REFUGIO:4` `buildUnderground:5`

## js/mundo/maipu-plaza.js — 33 KB, 579 líneas
_Gran Explanada Cívica pavimentada (sector Metro / Glorieta, conectada por la diagonal)_
`PLZ:4` `PATHS:6` `PLZX:8` `buildPlaza:9` `buildCivic:159` `buildMercado:234` `buildEstadio:350` `court:523` `field:532` `buildCampus:545`

## js/mundo/maipu-lugares.js — 27 KB, 541 líneas
_---- explanada ceremonial y escalinata monumental de acceso oriente ----_
`CROSS:4` `buildTemplo:5` `buildRail:203` `railCar:244` `buildCentro:435` `buildRim:540`

## js/mundo/maipu-ensamblado.js — 9 KB, 123 líneas
_---- Campamentos MMORPG de zombis y abominaciones por barrio (sin ratas ni drones) ----_
`ZCAMPS:27` `RAIN:116`

## js/mundo/metro-base.js — 27 KB, 556 líneas
_sombra de contacto: todo lo que se apoya en el piso de la base la deja sola_
`TEX_FILE:14` `tex:18` `material:129` `cable:178` `festoon:185` `clothesline:193` `floor:219` `mosaicWall:223` `greenCross:232` `crateStack:252` `beacon:253` `jerseyBarrier:260` `baseBuild:273` `ticketDesk:282` `turnstile:291` `shelf:296` `mezzBuild:305` `railArch:351` `wagonHome:357` `platformBuild:408` `update:472` `build:495` `enterBase:497` `enterMezz:503` `enterPlatform:509` `exit:515` `setSurfaceZone:521` `dispose:522`

## js/juego/personajes-datos.js — 2 KB, 34 líneas
`MC_SPRINT:20`

## js/juego/personajes-redondos.js — 20 KB, 259 líneas
_origen de cada hueso en reposo (igual que crearCuerpo): a cada pieza se le resta para dejarla en coordenadas d_
`ORIP:19` `ESF:24` `cajaR:25` `cuerpo:90` `pelo:111` `VOC:112` `mallas:114` `vestirPerro:124` `geos:139` `grupos:146` `vocLocal:155` `PGLB:165` `ROPA:168` `matPiel:173` `matCristal:206` `pielGLB:213` `vestirCuerpo:234`

## js/juego/personajes-vocaciones.js — 17 KB, 207 líneas
_cinta reflectante en brazos (y) o tobillos_
`ATRAS:10` `cintas:12` `mascara:15` `antiparras:20` `rodilleras:25`

## js/juego/personajes-armas.js — 17 KB, 183 líneas
_empuñadura inclinada y guardamonte, comunes a casi todas_
`ARMAS3D:6` `INFO:51` `AG_DEF:78` `AG_TIPO:86` `agarre:88` `GEO:95` `MATG:97` `geo:98` `geoFlecha:108` `malla:115` `tensar:126` `PIEL:133` `IZQ:134` `MFP:137` `manosGLB:138` `manos:146` `vestirArma:175`

## js/juego/personajes-armas2.js — 7 KB, 73 líneas
_lanzables: se toman del cuerpo y asoman del puño_
`PALA:57`

## js/juego/personajes-agarre.js — 30 KB, 347 líneas
_percentil 97: una correa o una manguera suelta no engorda el tronco_
`AGARRE:11` `TOMAS:26` `PORTE:33` `torsoDe:55` `_dentro:76` `_saca:83` `_brazoIK:92` `_cruza:120` `_brazoPone:123` `_hombro:125` `agarreManos:137` `_recargaMano:183` `_apoyoIzq:189` `_porte:197` `poseArmaIK:198` `_brazosGeo:242` `agarreFP:255` `agarreMide:293` `dedosPrepara:317` `_dedos:341`

## js/juego/personajes-carga.js — 5 KB, 75 líneas
_el bulto cuelga derecho aunque el tronco se incline: deshace el cabeceo del pecho (K.bulto.inc)_
`CARGA:6` `cargarBulto:10` `_cargaPlomo:18` `_cargaMano:25` `_cargaPose:38` `poseBulto:47` `poseBultoFP:55` `cargaMide:67`

## js/juego/trajes.js — 15 KB, 173 líneas
_traje que corresponde a un nivel del personaje: 1 (el inicial) a 4. El cuerpo sin traje (0) ya no se ve en el _
`TRAJE:8` `_trajeArchivo:17` `trajeCarga:23` `_trajeEnsancha:33` `_trajePartes:48` `_trajeSobra:54` `TRAJE_REPARTE:67` `_trajePeso:69` `_trajeReparte:74` `_trajeConHueso:92` `TRAJE_PONCHO:97` `_trajePoncho:98` `_trajeCuerpo:115` `trajeOri:131` `trajeHuesos:136` `trajePiezas:141` `trajeEspalda:154` `trajePone:156` `_trajeViste:164` `trajeMira:172`

## js/juego/trajes-fisica.js — 12 KB, 129 líneas
_nombre de la cadena -> {t: tipo de tela o null, grupo, letra}: "abrigo2b" es la segunda cadena del paño 2 de u_
`TRAJE_CAPS:11` `TELA_BRAZOS:13` `TELA_ALIAS:14` `telaDe:16` `_capDist:23` `trajeCadenas:27` `_trajeEn:45` `trajeViento:48` `trajeFisica:53` `_trajeAire:70` `_trajeUne:86` `_trajeAta:91` `_trajeLargo:107` `_trajeGira:108` `trajeOnda:116` `TRAJE_ONDA_GLSL:123`

## js/juego/personajes.js — 3 KB, 36 líneas
_arma un cuerpo completo: el del jugador de este PC y, en red, uno por cada compañero. Aquí solo van los huesos_
`crearCuerpo:9` `mkLeg:13` `mkArm:17` `CUERPO:22`

## js/juego/personajes-anim.js — 37 KB, 622 líneas
_---- pose del esqueleto (ángulos suavizados) ----_
`PIERNA:8` `iniciarPose:9` `cr:11` `runLeg:15` `PASO0:30` `ritmoPaso:34` `medidaPaso:41` `altoPaso:52` `piernaApoyo:56` `curvaPaso:62` `piernaCarrera:66` `poseCharacter:79` `ACTITUD:402` `actitud:410` `SOSTEN:433` `correBrazos:435` `brazosArma:436` `poseArma:477` `_ikFK:518` `manoIzqIK:523` `piernaIK:565` `pieReposo:573` `footIK:598`

## js/juego/personajes-sigilo.js — 4 KB, 45 líneas
_fase por segundo. K.sigK elige la medida de cada paso_
`SIG_:6` `piernaSigilo:12` `poseSigilo:23`

## js/juego/zombis.js — 23 KB, 350 líneas
_ojos hundidos que brillan, boca, sangre seca y camisa rasgada_
`JOINTS:6` `base:12` `zbase:39` `seg:60` `face:75` `aLegs:88` `aArms:98` `DESIGN:113`

## js/juego/zombis-abom.js — 19 KB, 283 líneas

## js/juego/zombis-motor.js — 22 KB, 335 líneas
_la pintura oscura (cuencas, boca) se talla en la piel; la que brilla (ojos, pústulas) pasa a ser un bulto sóli_
`inside:9` `SEED:18` `dist:20` `campo:28` `ARISTAS:37` `jointGeo:40` `CACHE:121` `geos:122` `EMAT:143` `zModel:146` `POZOS:165` `pozo:166` `meter:171` `poner:181` `medirFinos:192` `zDibujar:198` `zPrewarm:209` `ABOM:240` `zInfo:256` `GAIT:265` `zAttack:269` `zAnimate:270` `CORPSES:304` `zCorpse:305` `updCorpses:312` `zClearCorpses:327`

## js/juego/zataques.js — 21 KB, 371 líneas
_apuntar: estado del jugador que persigue e · golpear: se revisa a cada jugador j de players[]_
`mesh:29` `kill:30` `marker:31` `ball:37` `hit:50` `SEEN:51` `hint:52` `add:53` `lob:56` `charco:75` `telarana:93` `fan:116` `onda:152` `puas:171` `lluvia:210` `rayo:236` `orbes:273` `salto:299` `succion:319` `later:357` `update:360` `clear:362` `busy:363`

## js/juego/particulas.js — 2 KB, 49 líneas
_una sola malla instanciada (antes: 150 mallas con 150 materiales propios = 150 draw calls)_
`puff:18` `updParts:37`

## js/core/audio.js — 23 KB, 378 líneas
_1. Lluvia urbana (superficie; se apaga bajo tierra y se atenúa en interiores)_
`AUD_VOL:6` `_applyAudioGain:13` `getAudioVol:19` `isAudioMuted:20` `setAudioVol:21` `toggleMute:27` `_mkNoiseBuffer:34` `_startAmbient:47` `initAudio:90` `tone:112` `_noiseBurst:128` `sfx:144` `SFX_ARMA:259` `SFX_COMUN:314` `sfxArma:316` `updAudio:340`

## js/juego/estado.js — 6 KB, 105 líneas
_voc: vocación elegida en el menú (js/juego/menu.js) · prof: la que abre habilidades; hoy solo existe "vet" (Ví_
`PROBADOR:7` `saveProg:20` `progNuevo:22` `progVolver:23` `partidaNueva:25` `CJ_:33` `crearJugador:64` `addPlayer:69` `removePlayer:75` `distJugadores:78` `overlaps:79` `toward:80` `respawnAt:85` `respawn:101`

## js/core/entrada.js — 6 KB, 102 líneas
`GAMEKEYS:6` `doUse:59` `readInput:62`

## js/juego/avisos.js — 2 KB, 56 líneas
_imprescindible: se muestra aunque CONFIG.pantalla.todosLosAvisos esté apagado_
`toast:7` `popup:25` `updPopups:45`

## js/juego/radio.js — 2 KB, 35 líneas
_frase: lo que se dice (si falta, va el titular). Los rojos son urgentes: cortan al que esté hablando y pasan p_
`RADIO:5` `radio:7` `radioAbrir:16` `radioLetras:23` `updRadio:27`

## js/juego/combate.js — 34 KB, 770 líneas
_proyectiles enemigos (los propios están en armas.js)_
`HAB:6` `NOISES:31` `emitNoise:32` `updateNoises:37` `enemyCanSee:41` `veA:53` `OBJ:64` `elegirObjetivo:65` `pointInBox:77` `rayHit:84` `castPulse:118` `castDog:132` `castLink:140` `trySkill:157` `hurt:160` `sumarXP:179` `addXP:180` `CC_:193` `DG_:194` `THREAT:195` `threatDanger:196` `campAlert:199` `patrolEnemy:204` `updateCampGroups:217` `campTarget:224` `directorBudget:233` `spawnEnemy:246` `groundYAt:247` `eOverlap:254` `moveEnemy:261` `hitEnemy:272` `bloaterBurst:297` `killEnemy:304` `premioEnemigo:322` `wander:335` `bossSummon:347` `triggerBossAttack:357` `separateEnemies:399` `updEnemy:417` `dibujarEnemigo:504` `updLights:522` `ss:555` `updZone:559` `lvSprite:572` `lvColor:592` `HBMAT:593` `tacticRole:595` `tacticalTarget:603` `spawnZombieAt:618` `spawnMob:656` `removeEnemy:673` `repartirHorda:675` `updCamps:688` `pensarEnemigos:717` `updCombat:731`

## js/juego/aire.js — 5 KB, 93 líneas
_aire de un jugador. ahogo, desmayo, caido y muerto son segundos que faltan (0 = no está así)_
`AIRE_:6` `efectoPeso:20` `aireEntorno:27` `aireGasto:35` `airePaso:52`

## js/juego/armas.js — 24 KB, 417 líneas
_cd: s para el próximo disparo · rec: recarga en curso {t,dur} · ap: 0 a 1, cuánto se está apuntando · tens: ar_
`ARMAS:7` `empunar:23` `cambiarArma:31` `recargar:36` `updRecarga:46` `RAYO:61` `rayoEnemigos:62` `tapado:89` `MIRA:93` `apuntar:95` `dispersion:120` `desviar:127` `ESTELAS:135` `estela:141` `bocaArma:150` `VUELO:157` `lanzar:166` `CLAVADAS:184` `clavar:185` `updClavadas:192` `impacto:202` `AR_DUERME:214` `updVuelo:215` `encarar:261` `golpear:266` `tubazo:275` `dispararArma:298` `disparar:330` `K_ALZA:354` `armasEntrada:356` `updArmas:381` `sueltaMunicion:407`

## js/juego/retroceso.js — 12 KB, 167 líneas
_golpe que, desde quieto, lleva el resorte justo hasta "alto"_
`RCFG:9` `RDATO:12` `muelleAnda:22` `RT_MUELLES:43` `retroLimpia:44` `retroTiro:52` `retroGolpe:77` `retroPega:78` `retroAnda:89` `retroVaiven:116` `retroRespira:137` `retroCamara:143` `retroVista:149` `retroCuerpo:162`

## js/juego/armas-piezas.js — 9 KB, 105 líneas
_separa los bultos de una malla por el centro de su caja; los triángulos que quedan forman el arma fija_
`PIEZAS:7` `separa:20` `DENTRO:34` `_giraZ:47` `_giraX:48` `cerrojoEn:51` `VAINA_TARDA:55` `piezasMueve:59` `updPiezas:80` `conBombeo:89` `cargaVista:91` `manoCerrojo:97`

## js/juego/efectos-tiro.js — 6 KB, 79 líneas
_llamarada: dos planos cruzados a lo largo del cañón_
`FXT:5` `humo:24` `CAL:28` `tiro:30` `vaina:42` `chispa:51` `upd:56`

## js/juego/lanzables.js — 14 KB, 255 líneas
_t: s que lleva (negativo: todavía no empieza) · j: quién la puso (el daño del fuego cuenta como suyo)_
`ZONAS:7` `zonaNueva:9` `zonaDeArma:14` `zonaBorra:20` `pisoBajo:22` `zonaCae:28` `zonaCiega:38` `updZonas:51` `empunarLanzable:81` `lanzableEntrada:88` `arrojar:95` `soltarLanzable:106` `updLanzable:116` `nube:165` `piso:173` `luz:177` `COL:202` `explota:205`

## js/juego/arsenal.js — 4 KB, 66 líneas
_da una de esas armas que no tengas y te quepa. Devuelve su id, "lleno" si ninguna cabe, o null si ya las tiene_
`ARS:6` `darUna:9` `abrirArmario:17` `sueltaEquipo:33` `updArmarios:60`

## js/juego/saqueo.js — 3 KB, 61 líneas
_suma {id:cantidad} a la mochila b; devuelve los nombres de lo que cupo_
`BOT:6` `darBotin:9` `tirarBotin:15` `azarDe:21` `sueltaBotin:25` `abrirCaja:33` `updCajas:55`

## js/juego/minijuegos.js — 2 KB, 30 líneas
_una tecla: devuelve "bien", "roce" (error perdonado), "gana" o "falla"; null si el juego ya terminó_
`MJ_:5` `nuevoJuego:7` `mjTecla:17` `mjPaso:25`

## js/juego/avanzadas.js — 11 KB, 198 líneas
_pisos de la Torre: floorY(k) y TW vienen de js/mundo/maipu-torre.js_
`AVZ_:6` `avzEsconde:9` `nuevaAvanzada:16` `avzBateria:28` `avzVanoOcupado:34` `avzCaja:39` `avzDespertar:44` `avanzadaUsar:47` `avanzadaSuelta:77` `avzTermina:84` `avzOla:106` `avzGuiar:122` `avanzadaPaso:134` `avzLlama:170` `avzJefe:171` `avanzadaCalmar:177` `avanzadaEncender:186` `avanzadaSegura:193`

## js/juego/jefe-ariete.js — 20 KB, 341 líneas
_cuerpo sin mallas: el servidor no dibuja. En el navegador lo viste arieteViste (jefe-ariete-vista.js)_
`ARI:8` `ARI_ACC:9` `arieteModelo:16` `arietePrepara:22` `arieteLlega:26` `arietePoner:40` `arieteApunta:45` `arieteParte:58` `ARI_SON:70` `arieteGolpe:72` `ariTopa:156` `ariPaso:164` `ariBarre:171` `ariEncara:177` `ariCamina:182` `arieteNube:201` `arieteAire:203` `ariElige:205` `ariEmpieza:218` `ariLanza:229` `ariLlama:237` `ariArrolla:246` `arietePiensa:255` `arieteVer:324` `arieteRecibe:334`

## js/juego/estanque.js — 6 KB, 118 líneas
_fase: 0 parada · 1 bomba armada · 2 huyendo del agua · 3 andando_
`EQ_:7` `nuevoEstanque:9` `estanqueBalsas:19` `estanqueAguaEn:25` `estanqueNada:35` `estanqueUsar:47` `estanqueHorda:76` `estanquePaso:90`

## js/juego/posta.js — 2 KB, 37 líneas
_devuelve null si no hay nada que entregar, o {entera}: llegó con más de la mitad del frío_
`POS_:6` `postaTomar:8` `postaHielo:12` `postaEntregar:17` `postaPaso:24`

## js/core/fisica.js — 14 KB, 326 líneas
_Tipo de salto según la dirección pedida respecto a hacia dónde mira el personaje_
`jumpKind:7` `redirect:13` `land:14` `INP_NADA:26` `physics:28` `NUDGES:229`

## js/core/red-comun.js — 6 KB, 92 líneas
_vocaciones del menú. Artista se juega por una de sus dos ramas: lo que se guarda y viaja por la red es el id d_
`RED_VERSION:5` `VOCACIONES:7` `vocInfo:19` `RED_BOT:26` `RED_FIS:29` `RED_FIS_B:31` `RED_VER:33` `RED_VER_B:34` `redLeer:36` `redPoner:37` `redComandoValido:38` `redDestino:43` `redPaso:50` `redResorte:76` `redAparicion:78` `redHuella:87`

## js/core/red-enemigos.js — 13 KB, 248 líneas
_cada ataque que lanza el servidor queda anotado para que los navegadores lo repitan: [nombre, azar, a quién ap_
`CR_:9` `ZA_RED:14` `redServidor:16` `redMundoNuevo:29` `redEnMundo:34` `redDanoTope:45` `redGolpesValidos:50` `redZonasValidas:54` `redZonasVer:58` `redPasoEnemigos:64` `redPremio:96` `redVer:107` `ZR_PASO:127` `redGolpe:129` `redRuido:137` `redTiro:139` `redAdjuntar:141` `redVida:151` `redEnemigosEstado:161` `redQuitar:210` `redAtaque:212` `updZombisRed:227`

## js/core/camara.js — 28 KB, 429 líneas
_mueve un cuerpo según el estado "s" de su jugador, en la posición ya suavizada "pos". propio: el de este PC (s_
`dogPose:5` `animarCuerpo:36` `animate:74` `updFpArma:124` `setFP:145` `bajoTecho:157` `inInterior:162` `CARR:169` `carreraCamara:170` `updCamera:184` `updUse:249` `SMK:268` `mkSmoke:269` `STM:279` `mkSteam:280` `SPL:290` `mkSplash:291` `MST:305` `mkMist:306` `updFX:320` `updAmbient:365`

## js/juego/puertas-vista.js — 22 KB, 349 líneas
_acumula caras con normal, veta y color; "veta" 1 = fibra vertical (montantes), 0 = horizontal (travesaños)_
`puTaller:7` `PUB:64` `puManilla:66` `puBisagras:80` `PUW:82` `puHoja:84` `puModelos:105` `PUMAX:177` `puIniciar:178` `puCopia:190` `PUCOL:197` `puDibujarUna:198` `updPuertas:220` `puChirrido:259` `puSonido:270` `puertaCerca:327`

## js/juego/hud.js — 21 KB, 525 líneas
_retrato pixelado_
`ROL_RETRATO:24` `elegirVocacion:26` `MMG:38` `mmNear:39` `drawMM:61` `REFIMG:126` `MAPLBL:129` `bmScale:137` `bmX:138` `drawBigMap:139` `toggleBigMap:226` `enemyNear:290` `wT:300` `wS:301` `hudArma:315` `hud:331` `togglePanel:396` `syncAudioUI:412` `lockPtr:494` `startGame:495`

## js/juego/ciclo-aire.js — 13 KB, 223 líneas
_la llama startGame antes de que la mochila se cargue; el alijo y la bolsa perdida se conservan aunque se parta_
`xpTotal:16` `cicloEmpezar:18` `cicloGuardar:25` `mochilaPoner:34` `mochilaCantidad:35` `RADIO_NIVEL:38` `radioAire:40` `cicloSalir:53` `cicloLlegar:60` `caerEnCombate:71` `segundoAliento:80` `soltarBolsa:90` `recogerBolsa:103` `reaparecer:117` `columnaLuz:127` `BALIZA:135` `updBaliza:138` `BOLSA:143` `ponerBolsa:152` `hudAire:168` `updCiclo:191`

## js/juego/ciclo-base.js — 5 KB, 97 líneas
_pasa materiales y suministros al alijo, menos la munición de las armas que llevas en las ranuras; lo que no ca_
`alijoDescargar:9` `alijoSacar:31` `alijoDibujar:48` `alijoAbrir:65` `alijoCerrar:72` `alijoInstalar:85`

## js/juego/minijuegos-vista.js — 6 KB, 92 líneas
_titulo: lo que se arregla · alTocar(k): aplica la tecla y devuelve lo que dijo mjTecla · alSoltar(): lo deja a_
`MJ_TECLAS:6` `minijuegoAbrir:15` `minijuegoCerrar:20` `mjToca:21` `minijuegoEntrada:40` `mjDibuja:58` `updMinijuego:70` `LINT:78` `linternaCambia:81` `updLinterna:83`

## js/juego/avanzadas-vista.js — 21 KB, 298 líneas
_las de los pasillos y dos del vestíbulo tienen batería propia: sin corriente quedan bajas_
`AVZ:6` `LUCES_TORRE:7` `avzLuzHasta:12` `AVZ_LUZ:15` `avanzadasEmpezar:21` `avanzadasGuardar:34` `AVZ_NO:37` `avzUsar:39` `avanzadaSoltar:52` `avzPisosFaltan:57` `avzBitacora:58` `avzBotiquin:62` `avzPremio:67` `avzHueco:102` `avzTrepa:115` `avzBajarse:120` `avanzadaTrepar:122` `avzMalla:156` `GEO:164` `avzPintar:201` `avzZumbido:229` `avzPanel:235` `avanzadasMinimapa:247` `avzContar:258` `updAvanzadas:287`

## js/juego/jefe-ariete-vista.js — 13 KB, 176 líneas
_los dos tanques de la espalda pasan a tener hueso propio: así se sueltan al romperse_
`ARI_CLAVE:6` `arieteTanques:9` `arieteViste:20` `arieteOye:31` `ariRetumba:32` `arieteSuena:34` `ARI_POSE:55` `ariPose:71` `ARI_J:88` `ariPosar:89` `arieteAnima:99` `ariNube:138` `arieteBorra:146` `arieteCae:149` `arieteCaidos:153` `arieteProbar:167`

## js/juego/estanque-vista.js — 17 KB, 217 líneas
_lo que se lleva en las manos va por el mismo camino que las baterías de la Torre_
`EV_NO:6` `estanqueGuardar:12` `EV_P:14` `evOlas:18` `evFundir:26` `evMalla:40` `GEO:51` `evUsar:108` `evBitacora:116` `evPremio:122` `estanqueEmpezar:142` `evContar:151` `evPanel:173` `updEstanque:185`

## js/juego/posta-vista.js — 4 KB, 63 líneas
_un cuadro (lo llama el bucle)_
`POSTA:5` `postaCaja:6` `postaIniciar:13` `postaPremio:27` `postaContar:36` `updPosta:45`

## js/core/escenas.js — 20 KB, 550 líneas
_Proteger mapas compartidos de entorno y PBR globales contra dispose accidental_
`SHARED_TEXTURE_KEYS:15` `protectTexture:25` `protectPBRBundle:28` `registerGlobalSharedTextures:38` `disposeSceneResources:52` `applyAtmosphere:78` `attachActorsTo:103` `normalizeId:116` `register:121` `unregister:153` `resolveList:163` `getColliders:167` `queryBoxes:171` `getInteractables:186` `persistState:190` `runWithFade:205` `switchImmediate:229` `go:252` `respawn:260` `update:270` `addMetroCollider:332` `block:341` `buildMetroOnce:367`

## js/core/red.js — 8 KB, 156 líneas
_de lo que se escribe o pega (IP, IP:puerto o enlace completo) a la dirección del WebSocket; null si no sirve._
`RED_LIBRES:13` `redMensaje:14` `redDireccion:19` `redConectar:25` `redComenzar:53` `redInfo:73` `redCuadro:82` `redEstado:115` `redPuertas:139` `redUsarTecla:146`

## js/juego/red-otros.js — 5 KB, 99 líneas
_El tiempo t de cada estado son los comandos (1/60 s) que ese jugador lleva aplicados, no la hora en que llegó:_
`OTRO_MAX_ADIVINA:10` `OTRO_SUAVES:12` `otroLetrero:14` `redOtrosLista:24` `redOtrosEstado:43` `otroMuestra:58` `updOtros:80`

## js/juego/inicio-escena.js — 19 KB, 215 líneas
_lugar de cada vocación en la formación: x, z y giro (0 = de frente a la cámara)_

## js/juego/menu.js — 8 KB, 126 líneas
_opciones: una por vocación; la Artista además elige rama_
`TITULO:8` `BOTON:9` `mostrar:21` `abrir:52` `copiar:86`

## js/core/bucle.js — 6 KB, 126 líneas
_salto y deslizamiento apretados que aún no vio la física: en monitores de más de 60 Hz hay cuadros sin paso de_
`saveSession:12` `openBackpack:23` `closeBackpack:33` `frame:77`

## js/juego/probador.js — 2 KB, 38 líneas
`PROB_VOC:6` `probadorEntrar:7` `probadorPone:17`
