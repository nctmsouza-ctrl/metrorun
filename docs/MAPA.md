# Mapa de código (generado por `npm run mapa`; no editar a mano)

Scripts clásicos con ámbito global; el orden de abajo es el orden de carga de `index.html`.
Cada archivo muestra su tamaño y sus funciones de nivel superior con `línea`. Para un cambio puntual, abre el archivo con un rango de líneas (no entero).

## js/config.js — 8 KB, 152 líneas
_grupos: en las oleadas, cada walker/runner/heavy sale como uno de estos al azar (mismo andar, distinto aspecto_
`CONFIG:7`

## js/juego/botin.js — 5 KB, 112 líneas
`LOOT_TABLES:5` `LOOT_BY_KIND:68` `lootTableFor:92` `rollLoot:98`

## js/backpack.js — 9 KB, 206 líneas
`DEFAULT_ROLE:34` `add:48` `spend:54` `begin:60` `use:71` `craft:100` `row:111` `render:131` `open:155` `close:162` `shot:167` `exportState:181` `importState:185`

## js/core/arranque.js — 2 KB, 44 líneas
`P_DEF:13` `SLIDERS:14` `saveP:31` `lerp:32` `clamp:33` `rng:35`

## js/core/render.js — 4 KB, 89 líneas
_reflejos contenidos de sodio urbano, humo lejano y claridad lunar (sin neón cian/magenta)_
`setRes:18` `updShadow:37` `ENV_CITY:41`

## js/mundo/texturas.js — 17 KB, 359 líneas
_haz de neblina suave para faroles: brillante arriba (v=1 -> y=0), bordes laterales suaves y disolución hacia e_
`mkCanvas:5` `nearest:6` `repeat:7` `TX_CONE:19` `TX_PUDDLE:36` `glow:51` `ANISO:60` `smoothT:61` `blobs:69` `speck:81` `crack:88` `TX_CONC:96` `TX_PAVE:113` `TX_TILE:123` `TX_GRND:137` `TX_ASPH:150` `_pbrHash:159` `_pbrNoise:163` `derivePBR:169` `mkPBRPair:219` `loadImgTex:226` `PBR_ASPH:238` `PBR_CONC:239` `PBR_PAVE:240` `PBR_TILE:241` `TX_BARK:242` `PBR_BARK:243` `PBR_METRO_OPTS:244` `TX_LEAF:257` `TX_SPLASH:285` `TX_PROPS:296` `TX_PROPS2:305` `TX_WIN_HD:314` `WINC:324` `winPair:325` `neonSign:345`

## js/mundo/nivel.js — 4 KB, 110 líneas
_suelo (asfalto mojado PBR: relieve de grano y charcos que reflejan faroles y neón)_
`addBox:7` `gridAdd:14` `buildGrid:25` `qBoxesSurface:26` `qBoxes:40` `solid:44` `building:54`

## js/mundo/cielo.js — 9 KB, 212 líneas
_Campo de estrellas circulares con proyección esférica limpia (sin bloques cuadrados)_

## js/core/postproceso.js — 8 KB, 129 líneas
_FXAA 8 vecinos con suavizado subpíxel (mitiga el parpadeo de bordes en cubitos Vóxel HD) + grano suave al fina_
`QUAL:65` `qCfg:71` `activeDetailRadius:72` `activeRainCount:73` `setQuality:74` `mkRT:84` `resizePost:89` `pass:101` `renderPost:103`

## js/mundo/ciudad-datos.js — 3 KB, 53 líneas
_id -> [muro, líneas, colores encendidos, prob. encendido, tipo (0 rejilla,1 ranura,2 balcón)]_
`DIS:4` `districtAt:14` `inSafe:24` `WSTY:26` `SHOP:46`

## js/mundo/maipu-datos.js — 16 KB, 410 líneas
`MAIPU_DATA:6` `_inRect:271` `MAIPU_MAP:276`

## js/mundo/ciudad.js — 19 KB, 412 líneas
_búfer tipado que crece al doble: evita arreglos JS dinámicos y la copia extra de Float32BufferAttribute_
`BATCH:5` `WIND_U:14` `LEAF_DEPTH_MAT:15` `mkMat:16` `bat:107` `VCK:113` `vcOf:114` `quad:120` `leafQuad:150` `box:161` `flat:170` `sign:171` `glowAt:180` `BATM:185` `flushBatches:186` `MATB:211` `winTex:214` `ICT:336` `iconTex:337`

## js/mundo/ciudad-torres.js — 13 KB, 233 líneas
_---- AVENIDA NEÓN (gringo): rascacielos escalonados art decó_
`strip:7` `roofKey:8` `beacon:9` `mmAdd:10` `facade:11` `gringoTower:22` `chinoTower:40` `sudTower:61` `palm:77` `caribeTower:85` `periTower:95` `lowrise:100` `lamp:103` `crate:114` `topq:116` `botq:117` `INTR:118` `tpTo:125` `annex:146` `LB:149` `LE:155` `P:156` `PE:157`

## js/mundo/arquitectura.js — 25 KB, 456 líneas
_Metros reales: personaje 1,7 m · piso terminado +0,30 sobre la calzada · casas 2,70 m piso a piso (cielo 2,45)_
`aRand:9` `tnoise:21` `ANS:29` `mkTS:30` `ATX:50` `HIDU:192` `AQM:193` `hideify:194` `GFU:202` `GFAKE:204` `amat:233` `aStore:283` `abat:284` `aq:294` `abx:313` `FRM:322` `setFr:323` `WP:333` `lq:334` `alb:335` `fq:340` `hq:343` `lrb:348` `aseg:354` `acylL:361` `ivMinus:367` `rectMinus:377` `wallF:400` `floorF:401` `acolW:406` `acol:413` `alit:418` `gridDel:419` `ALODM:429` `aflush:430`

## js/mundo/arquitectura-unidades.js — 12 KB, 227 líneas
_registra un edificio ya planificado: LOD + partes fijas + colisiones exteriores; el detalle queda pendiente_
`DUID:4` `duOf:5` `wsz:14` `regB:16` `AQ_IN:31` `duDist:32` `stepDU:34` `freeDU:47` `setHid:60` `GFX:61` `updArq:62` `SDO:94` `sideC:95` `sideL:96` `asp:98` `sbx:99` `sq:104` `opsOf:108` `holesOf:109` `roomOf:113` `AWHT:119` `propUV:120` `sprop:121` `glassFake:126` `lodShell:135` `detShell:161` `winAsm:183` `doorAsm:210`

## js/mundo/arquitectura-partes.js — 13 KB, 229 líneas
_soportes laterales de fierro bajo el toldo_
`staticParts:4` `facadeProps:23` `roofGable:145` `roofFlat:185` `extCols:210`

## js/mundo/muebles.js — 12 KB, 314 líneas
_tela tejida (trama y urdimbre visibles, pelusa) — 0,3 m_

## js/mundo/muebles-malla.js — 8 KB, 153 líneas
_V,N en coordenadas locales de la pieza; UV opcional (si falta: proyección por eje dominante en el sistema del _
`fbase:5` `xfm:10` `ftint:21` `aemit:34` `RB:61` `LT:82` `TB:108` `SH:129` `TBX:142` `SPH:151` `LEG:152`

## js/mundo/muebles-interiores.js — 15 KB, 261 líneas
_tramos de muro de un borde del recinto (0=v0,1=v1,2=u0,3=u1) y sus vanos_
`APAL:4` `RFL:8` `inr:12` `edgeSegs:19` `trimP:35` `trimRun:36` `roomWalls:41` `roomDress:67` `railSeg:88` `flight:91` `plate:104` `partitions:105` `levelSlab:146` `roomRuins:175` `roomBuild:213` `curtain:251`

## js/mundo/muebles-piezas.js — 18 KB, 334 líneas
_coloca una pieza contra el muro s; h = altura (evita ventanas si es más alta que el alféizar)_
`RMI:5` `pmap:6` `pb:14` `pcol:19` `wallPF:23` `pfoot:27` `rFree:34` `edgeLen:40` `sidesByLen:41` `onWall:43` `freeAt:55` `rmInfo:56` `FACC:80` `fPlant:81` `fVase:91` `fBooks:97` `fSofa:117` `fTable:136` `fChair:155` `fTV:163` `fBed:186` `fLamp:202` `fNight:206` `fWard:211` `fKitchen:225` `fToilet:300` `fBasin:308` `fShower:323` `fTowel:331`

## js/mundo/muebles-locales.js — 13 KB, 252 líneas
`fShelf:4` `fDesk:24` `fOChair:47` `fRug:59` `fPicture:64` `fHospBed:70` `fStall:97` `fGondola:123` `fSeatRow:155` `fCounter:163` `fBoard:167` `fLocker:170` `fArmchair:179` `fFloorLamp:189` `fBench:193` `fSocket:202` `fDoor:207` `fDrape:216` `fCurtains:221` `fSchoolDesk:233` `fSchoolChair:240` `fCabinet:247`

## js/mundo/muebles-amueblar.js — 11 KB, 254 líneas
`cornerOn:4` `amueblar:5`

## js/mundo/muebles-planos.js — 10 KB, 140 líneas
`opAdd:4` `finishOps:5` `planCasa:10` `planBloque:41` `planEdif:71`

## js/mundo/muebles-publico.js — 4 KB, 79 líneas
_antejardín (pasto) y camino_
`lotParts:4` `casa:39` `bloque:60` `edificio:68`

## js/mundo/manzanas.js — 4 KB, 57 líneas
`arqSeed:5` `arqRowCasas:6` `fillBlock:16` `arqRim:47`

## js/mundo/calles.js — 33 KB, 591 líneas
_emisores de vapor animado en alcantarillas (renderizados en un solo THREE.Points en camara.js)_
`STEAM:10` `poolAt:13` `coneAt:19` `puddleAt:23` `catCable:29` `streetLamp:45` `steamGrate:58` `buildKiosk:75` `buildCheckpoint:129` `groundArrow:197` `buildSurvivorSign:209` `streetDress:224` `NEON:245` `ROUTES:246` `WARN:247` `SEM:518` `busCorridor:550` `STOPS:551`

## js/mundo/escombros.js — 16 KB, 216 líneas
_0: mancha difusa de humedad / hollín_
`_prng:9` `_seed:11` `_cellKey:12` `_rgb:13` `triV:16` `_shade:26` `_loft:29` `debrisChunk:39` `rn2:50` `rebarRod:53` `brokenSlab:63` `TX_GRIME:81` `grime:108` `grimeField:114` `_pick:120` `rubbleBurn:123` `MODEL_INST:129` `hasModel:130` `glbGeometry:133` `placeModel:154` `flushModels:155` `modelPile:164` `rubblePile:169` `PAL:173` `sandbagRow:200` `spoilHeap:214`

## js/mundo/maipu.js — 30 KB, 539 líneas
_caja rotada (eje Y) — para escombros, anillos, techos inclinados y diagonales_
`CAMPS:5` `addCamp:6` `dimc:27` `CONC:28` `MAPLOTS:29` `accOf:30` `slab:31` `stack:37` `curbLine:38` `lotSlab:46` `rbox:52` `gable:62` `TXT:78` `txtTex:79` `tsign:144` `rtsign:152` `bladeCross:161` `storeBay:183` `SANDK:241` `sandbags:243` `jersey:244` `wire:249` `rubble:256` `dirt:257` `FIRES:259` `fire:269` `beam:278` `blinker:290` `watchtower:296` `sandbagsRing:303` `tent:307` `HSTY:314` `house:316` `slabBlock:340` `room:359` `woodSeg:372` `leafCard3D:393` `tree:410` `PAL:448` `shrub:508` `weedClump:523` `grass:532` `pathQuad:533` `segDist:535`

## js/mundo/maipu-torre.js — 15 KB, 271 líneas
_montantes verticales de muro cortina (aluminio anodizado oscuro)_
`APTI:5` `APTC:7` `DOOR:8` `floorY:9` `goFloor:10` `buildTorre:14` `wall:18` `glass:24` `furnish:234` `palmIn:261`

## js/mundo/maipu-calles.js — 6 KB, 124 líneas
_pasos peatonales en cada cruce de avenidas_
`ROADS:13` `onMR:14` `onDG:21` `inRoad:28` `xD:30` `YEL:35` `paintRoads:36` `roadRubble:72` `roadLamps:80` `ZRECT:90` `ZCIRC:93` `zoneHit:94` `placeCell:101` `cellSplit:106` `gridFill:120`

## js/mundo/metro-superficie.js — 10 KB, 205 líneas
_Luz tenue de sodio y vapor escapando entre las losas partidas_
`METRO_SUP:4` `buildSurface:5`

## js/mundo/metro-refugio.js — 30 KB, 494 líneas
_Placa metálica pintada a mano / esténcil diegético (sin neón flotante)_
`REFUGIO:4` `buildUnderground:5`

## js/mundo/maipu-plaza.js — 33 KB, 586 líneas
_Gran Explanada Cívica pavimentada (sector Metro / Glorieta, conectada por la diagonal)_
`PLZ:4` `PATHS:6` `PLZX:8` `buildPlaza:9` `buildCivic:157` `buildMercado:237` `buildEstadio:355` `court:529` `field:538` `buildCampus:551`

## js/mundo/maipu-lugares.js — 28 KB, 547 líneas
_---- explanada ceremonial y escalinata monumental de acceso oriente ----_
`CROSS:4` `buildTemplo:5` `buildRail:203` `railCar:244` `buildCentro:437` `buildRim:546`

## js/mundo/maipu-ensamblado.js — 9 KB, 108 líneas
_---- Campamentos MMORPG de zombis y abominaciones por barrio (sin ratas ni drones) ----_
`ZCAMPS:26` `RAIN:101`

## js/mundo/metro-base.js — 31 KB, 638 líneas
_---- cableado aéreo con caída natural (catenaria) y guirnaldas de bombillas ----_
`TEX_FILE:14` `tex:18` `material:129` `cable:176` `festoon:183` `clothesline:191` `floor:217` `ceiling:221` `ribbedWall:231` `mosaicWall:235` `signPanel:244` `lamp:248` `greenCross:253` `crateStack:261` `beacon:266` `jerseyBarrier:273` `tent:283` `pillow:308` `bunk:309` `locker:321` `table:327` `chair:332` `waterJugs:337` `baseBuild:343` `ticketDesk:354` `turnstile:363` `shelf:368` `mezzBuild:377` `railArch:429` `wagonHome:435` `platformBuild:487` `update:555` `build:578` `enterBase:579` `enterMezz:585` `enterPlatform:591` `exit:597` `setSurfaceZone:603` `dispose:604`

## js/juego/personajes-datos.js — 7 KB, 165 líneas
_cyber-perro_
`PALH:4` `PAL:11` `FACE_DEFS:13` `ACC:21` `lim:30` `fromMaps:39` `KIT:48` `SHIN:49` `THIGH:54` `FOOT:58` `TOE:67` `PELVIS:75` `ABDO:76` `CHEST:81` `NECK:90` `HEAD:97` `HAIR:117` `UARM:121` `FARM:122` `HAND:123` `GUN:124` `PACK:135` `DBODY:141` `DHEAD:142` `DUP:150`

## js/juego/personajes.js — 8 KB, 105 líneas
_versión con contorno oscuro (tipo pixel-art) y piezas de neón a brillo pleno para destacar silueta en la oscur_
`voxGeo:4` `vox:28` `voxO:32` `coarse:47` `voxK:57` `mkLeg:64` `mkArm:80`

## js/juego/personajes-anim.js — 15 KB, 360 líneas
_---- pose del esqueleto (ángulos suavizados) ----_
`cr:9` `runLeg:13` `poseCharacter:24` `footIK:333`

## js/juego/zombis.js — 23 KB, 350 líneas
_ojos hundidos que brillan, boca, sangre seca y camisa rasgada_
`JOINTS:6` `base:12` `zbase:39` `seg:60` `face:75` `aLegs:88` `aArms:98` `DESIGN:113`

## js/juego/zombis-abom.js — 19 KB, 283 líneas

## js/juego/zombis-motor.js — 13 KB, 234 líneas
_6 caras: normal, sombreado y 4 esquinas en orden antihorario visto desde afuera_
`inside:9` `FACES:17` `SEED:25` `jointGeo:27` `CACHE:72` `geos:73` `EMAT:86` `zModel:89` `zPrewarm:114` `ABOM:143` `zInfo:159` `GAIT:168` `zAttack:172` `zAnimate:173` `CORPSES:205` `zCorpse:206` `updCorpses:212` `zClearCorpses:226`

## js/juego/zataques.js — 20 KB, 363 líneas
_se recorre una copia: si el jugador muere a mitad de un ataque, clear() vacía L dentro del ciclo (antes: "Cann_
`mesh:29` `kill:30` `marker:31` `ball:37` `hit:48` `SEEN:49` `hint:50` `add:51` `lob:54` `charco:73` `telarana:90` `fan:112` `onda:148` `puas:166` `lluvia:205` `rayo:231` `orbes:267` `salto:293` `succion:312` `later:350` `update:353` `clear:355` `busy:356`

## js/juego/particulas.js — 2 KB, 48 líneas
_una sola malla instanciada (antes: 150 mallas con 150 materiales propios = 150 draw calls)_
`puff:18` `updParts:36`

## js/core/audio.js — 10 KB, 258 líneas
_1. Lluvia urbana (superficie; se apaga bajo tierra y se atenúa en interiores)_
`AUD_VOL:6` `_applyAudioGain:13` `getAudioVol:19` `isAudioMuted:20` `setAudioVol:21` `toggleMute:27` `_mkNoiseBuffer:34` `_startAmbient:47` `initAudio:83` `tone:105` `_noiseBurst:121` `sfx:137` `updAudio:223`

## js/juego/estado.js — 3 KB, 59 líneas
`saveProg:15` `CJ_:20` `overlaps:36` `toward:37` `respawnAt:42` `respawn:57`

## js/core/entrada.js — 5 KB, 94 líneas
`GAMEKEYS:6` `doUse:57` `readInput:60`

## js/juego/avisos.js — 2 KB, 53 líneas
_tamaño del escenario cacheado (leer clientWidth cada cuadro fuerza a recalcular la página) y movimiento con tr_
`toast:6` `popup:23` `updPopups:42`

## js/juego/combate.js — 31 KB, 759 líneas
_proyectiles propios y enemigos_
`HAB:6` `NOISES:40` `emitNoise:41` `updateNoises:45` `enemyCanSee:48` `pointInBox:59` `rayHit:66` `aimDir:100` `castDart:121` `castPulse:135` `castDog:149` `castLink:157` `trySkill:174` `hurt:176` `addXP:194` `CC_:205` `DG_:206` `THREAT:207` `threatDanger:208` `campAlert:211` `patrolEnemy:216` `updateCampGroups:227` `campTarget:234` `directorBudget:243` `spawnEnemy:255` `groundYAt:256` `eOverlap:263` `moveEnemy:270` `hitEnemy:279` `bloaterBurst:301` `killEnemy:307` `wander:333` `bossSummon:345` `triggerBossAttack:355` `separateEnemies:397` `updEnemy:415` `updLights:518` `ss:551` `mixField:552` `updZone:563` `lvSprite:576` `lvColor:596` `HBMAT:597` `tacticRole:599` `tacticalTarget:607` `spawnZombieAt:620` `spawnMob:659` `removeEnemy:676` `updCamps:677` `updCombat:707`

## js/core/fisica.js — 12 KB, 312 líneas
_Tipo de salto según la dirección pedida respecto a hacia dónde mira el personaje_
`jumpKind:7` `redirect:13` `land:14` `physics:23` `NUDGES:215`

## js/core/camara.js — 22 KB, 367 líneas
_perro_
`dogPose:5` `animate:35` `setFP:123` `inInterior:132` `updCamera:137` `updUse:191` `SMK:207` `mkSmoke:208` `STM:218` `mkSteam:219` `SPL:229` `mkSplash:230` `MST:244` `mkMist:245` `updFX:259` `updAmbient:304`

## js/juego/hud.js — 18 KB, 486 líneas
_retrato pixelado_
`MMG:27` `mmNear:28` `drawMM:50` `REFIMG:110` `MAPLBL:113` `bmScale:121` `bmX:122` `drawBigMap:123` `toggleBigMap:210` `enemyNear:275` `wT:285` `wS:286` `hud:288` `togglePanel:351` `syncAudioUI:367` `openProf:444` `lockPtr:453` `startGame:454`

## js/core/escenas.js — 21 KB, 583 líneas
_Proteger mapas compartidos de entorno y PBR globales contra dispose accidental_
`SHARED_TEXTURE_KEYS:15` `protectTexture:25` `protectPBRBundle:28` `registerGlobalSharedTextures:38` `disposeSceneResources:52` `applyAtmosphere:78` `attachActorsTo:103` `normalizeId:116` `register:121` `unregister:153` `resolveList:163` `getColliders:167` `queryBoxes:171` `getInteractables:186` `persistState:190` `runWithFade:205` `switchImmediate:229` `go:252` `respawn:260` `update:270` `LABELS:328` `addMetroCollider:333` `block:342` `sign:368` `buildMetroOnce:398`

## js/core/bucle.js — 4 KB, 108 líneas
`saveSession:12` `openBackpack:23` `closeBackpack:33` `frame:72`
