// Servidor de partidas en red: salas de hasta CONFIG.jugador.maxJugadores, dentro del mismo proceso de npm start.
// Manda el servidor: recibe lo que cada jugador aprieta (comandos numerados), simula a 60 pasos por segundo con la misma
// física del juego (redPaso, js/core/red-comun.js) y reparte el estado CONFIG.red.envios veces por segundo.
// Los enemigos de cada sala también los lleva el servidor (js/core/red-enemigos.js).
//
// Mensajes (JSON). Del navegador: {t:'crear'|'unirse', v:versión, vocacion, nombre?, huella, codigo?, duelo?, hora?}, {t:'volver', codigo, id, llave, k:último paso que vio} tras un corte, {t:'chao'} al cerrar la página, y luego {t:'c', c:[comandos]}
// con, si hubo: g golpes a enemigos, r ruido (m), q dónde cayó un lanzable, s tiros, n munición que me queda si cambió sin disparar, a arma en la mano, k lo que hace con las manos, b cura de botiquín, u lo que usó de una misión, del alijo o un dardo que cura, v [carga, ahogo, tecla, desmayo, chaleco], o la vocación elegida con Rubén.
// Del servidor: {t:'preparando'}, {t:'dentro', id, codigo, P, x, z, ...}, {t:'lista', jugadores}, {t:'ips', ips}, {t:'volvio', r:último comando que me llegó, yo...}, {t:'error', texto} y el estado
// {t:'e', k:paso, a:último comando aplicado, y:[lo mío, RED_FIS], o:[[id, ...RED_VER, su último comando aplicado]...],
// c:[[id, cómo, segundos, levantado 0 a 1, quién]...] los caídos, h:[mi vida, veces que caí, y si estoy infectado: etapa, avance, freno], z:{n,m,q} enemigos (redVer), x ataques, d muertes, s tiros de los demás, k2 lo que hacen con las manos (js/juego/red-gestos.js), p puertas que cambiaron [número, estado, ...],
// mi misiones que cambiaron {torre, estanque...}, me lo que pasó en ellas [[misión, suceso]...], n la XP total que me lleva si cambió, ar desgaste y modificaciones de mis armas si cambiaron {g, m}}. Reglas en js/core/red-misiones.js.
const os = require('os'), net = require('net'), { timingSafeEqual, createHash, randomUUID } = require('crypto');
const { WebSocketServer } = require('ws');
const { cargarMundo } = require('./cargar-mundo');
const { crearRegistro } = require('./registro');

const HISTORIA = 160; // s de sucesos que se guardan para quien vuelve: lo más que se tarda en notar un corte (90) más lo que se le guarda el lugar
const FIX = 1 / 60, MAX_COLA = 90, MAX_CONEXIONES = 64;
const SIN_SALAS = 'Ese servidor no tiene ninguna sala abierta.';
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sin las que se confunden (I, L, O, 0, 1)

// direcciones de este equipo con las que otro puede entrar, rotuladas según la red: primero las que sirven por internet.
// Se omiten los adaptadores virtuales (WSL, máquinas virtuales): desde otro PC no llevan a ninguna parte.
// Solo IPv4, que es donde escucha el servidor; Hamachi también da una 2620:9b::, pero siempre junto a su 25.x.
function direcciones(redes = os.networkInterfaces()) {
  const cgnat = ip => { const [a, b] = ip.split('.').map(Number); return a === 100 && b >= 64 && b < 128; };
  const l = [];
  for (const [nombre, dirs] of Object.entries(redes)) for (const i of dirs || []) {
    const ip = i.address;
    if (i.family !== 'IPv4' || i.internal || ip.startsWith('169.254.') || /vethernet|virtualbox|vmware|wsl|docker/i.test(nombre)) continue;
    if (/hamachi/i.test(nombre) || ip.startsWith('25.')) l.push({ ip, tipo: 'Hamachi', nota: 'amigos en tu red de Hamachi', orden: 0 });
    else if (/zerotier/i.test(nombre)) l.push({ ip, tipo: 'ZeroTier', nota: 'amigos en tu red de ZeroTier', orden: 1 });
    else if (/tailscale/i.test(nombre) || cgnat(ip)) l.push({ ip, tipo: 'Tailscale', nota: 'amigos en tu red de Tailscale', orden: 2 });
    else if (/^(192\.168|10|172\.(1[6-9]|2\d|3[01]))\./.test(ip)) l.push({ ip, tipo: 'Red local', nota: 'solo PC de esta misma casa o red', orden: 3 });
    else l.push({ ip, tipo: 'Otra red', nota: nombre, orden: 4 });
  }
  return l.sort((a, b) => a.orden - b.orden).map(({ orden, ...d }) => d);
}
// solo páginas abiertas como archivo, desde este servidor o desde una red local o privada (Hamachi, Tailscale): una web cualquiera no puede conectarse
function origenPermitido(origen, host) {
  if (!origen || origen === 'null' || origen.startsWith('file:')) return true;
  let u; try { u = new URL(origen); } catch (e) { return false; }
  return u.host === host || u.hostname === 'localhost' ||
    (net.isIPv4(u.hostname) && /^(127\.|10\.|25\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.)/.test(u.hostname));
}

function crearPartidas({ servidor, puerto = 3000, log = console.log, enemigos = true, fijo = null, registro = crearRegistro() }) {
  const salas = new Map();
  let mundo = null, reloj = null, previo = 0, resto = 0, conexiones = 0, pasos = 0, tunel = null;
  // direcciones que ve cada uno: a quien entró por el túnel no se le muestran las de la red del anfitrión
  const invitaciones = ws => fijo ? [{ url: fijo.url, tipo: 'Internet', nota: 'cualquier amigo, sin instalar nada' }] : [...(tunel ? [{ url: tunel, tipo: 'Cloudflare (internet)', nota: 'cualquier amigo, sin instalar nada' }] : []), ...(ws.porTunel ? [] : direcciones())];

  // el mapa tarda unos segundos y ocupa memoria: se carga una vez, con la primera partida, y lo comparten todas las salas
  function cargar() {
    if (mundo) return mundo;
    const t0 = performance.now(), { evaluar } = cargarMundo();
    mundo = {
      evaluar,
      ...evaluar(`({CONFIG,jefxOlvida,P,vocInfo,esSobreviviente,nombreLimpio,RED_VERSION,RED_FIS,RED_FIS_B,RED_VER,RED_VER_B,crearJugador,redPaso,redResorte,redLeer,redComandoValido,redAparicion,redMundoNuevo,redPasoEnemigos,redVer,solGuarda,perrosVer,redGolpesValidos,redGestosValidos,redPasoTiros,tirosReloj,municionValida,municionAvisa,tiroVale,tiroZona,golpesLlegan,redZonasValidas,redZonasVer,hpMax,ARMAS,puertasSala,puertasVer,puertaTiro,trajeDeNivel,trajeNivel,trajeTono,trajeOtro,trajesLimpio,trajeCambia,trajeHay,nivelTraje,habLimpia,trajeCodigo,tonoVale,redPasoCiclo,cicloValido,caidasVer,pmPoner,PMR,misionesPoner,conPrueba,conPruebaEn,conPruebaPozo,conPruebaFiltro,conPruebaLinea,conPruebaSenal,conPruebaCaceria,conPruebaResc,conPruebaHora,conPruebaLuz,CAL_TIPOS,CON_PRUEBAS,CN_,introAbre,introLugar,INT_F,misionValida,redPasoMisiones,misionesFoto,misionesVer,sudarioHora,redPasoDuelo,dueloRecibe,dueloNuevo,dueloMundo,dueloPone,redPasoRonda,dueloVer,infeccionGuardada,infeccionVer,nocheVer,armGuardado,armVer,armTiro,xpTotal})`),
      huella: (evaluar('redServidor();puertasNumerar()'), evaluar('redHuella()')),
      arena: evaluar('dueloArena()'), // después de la huella: solo existe para los duelos
      // muros interiores de los edificios cercanos a algún jugador: mismas distancias que updArq, sin dibujar nada
      // (revisar=false solo sigue armando lo pendiente, 5 ms por paso; si alguien ya está encima, se termina de inmediato)
      interiores: evaluar(`(js,revisar,ms=5)=>{
        if(!revisar&&!AQQ.length)return;
        const cerca=u=>Math.min(...js.map(j=>duDist(u,j.st.x,j.st.z)));
        if(revisar)for(const u of DUS){
          if(u.st===0){if(cerca(u)<AQ_IN){u.st=1;AQQ.push(u);}}
          else if(cerca(u)>AQ_OUT){
            if(u.st===2)freeDU(u);
            else{const i=AQQ.indexOf(u);if(i>=0)AQQ.splice(i,1);u.st=0;u.gen=null;u.S=null;}
          }
        }
        if(revisar&&AQQ.length)AQQ.sort((a,b)=>!!b.gen-!!a.gen||cerca(a)-cerca(b));
        const t0=performance.now();
        while(AQQ.length&&stepDU(AQQ[0],t0,cerca(AQQ[0])<6?1500:ms))AQQ.shift();
      }`)
    };
    log(`Partidas en red: mapa listo en ${Math.round(performance.now() - t0)} ms`);
    return mundo;
  }

  // en el servidor de internet (fijo: {url, clave, codigo}) solo crea partidas quien tiene la clave, y cada dirección falla pocas veces: ni la clave ni un código se sacan probando
  const FALLOS = 20, CADA = 600e3, MAX_POR_IP = 12, porIp = new Map(), resumen = t => createHash('sha256').update(String(t)).digest();
  const cuenta = ip => { let c = porIp.get(ip); if (!c) porIp.set(ip, c = { hay: 0, fallos: 0, desde: Date.now() }); if (Date.now() - c.desde > CADA) { c.fallos = 0; c.desde = Date.now(); } return c; };
  const claveVale = c => typeof c === 'string' && timingSafeEqual(resumen(c), resumen(fijo.clave));

  const enviar = (ws, m) => { if (ws.readyState === 1) ws.send(typeof m === 'string' ? m : JSON.stringify(m)); };
  const todos = () => [...salas.values()].flatMap(s => s.jugadores);
  const medir = ws => { ws.medido = performance.now(); ws.ping(); }; // ws.ida: ms de ida y vuelta (lo usa el duelo)
  const lista = sala => {
    const m = JSON.stringify({ t: 'lista', jugadores: sala.jugadores.map(j => ({ id: j.id, nombre: j.nombre, vocacion: j.vocacion, arma: j.arma, traje: j.traje, trofeo: j.arm && j.arm.t || 0, ...(j.ausente ? { aus: 1 } : {}) })) });
    for (const j of sala.jugadores) enviar(j.ws, m);
  };
  function nuevoCodigo() {
    if (fijo && fijo.codigo && !salas.has(fijo.codigo)) return fijo.codigo; // así la invitación es siempre la misma
    for (;;) {
      const c = Array.from({ length: 4 }, () => LETRAS[Math.floor(Math.random() * LETRAS.length)]).join('');
      if (!salas.has(c)) return c;
    }
  }

  // devuelve el jugador ya dentro de la sala, o un texto con el motivo para no entrar
  function entrar(ws, m) {
    const codigo = String(m.codigo || '').toUpperCase();
    if (m.t === 'volver') return volver(ws, m, codigo);
    // el enlace del túnel es público: solo sirve para entrar a una partida ya creada y con su código
    if (ws.porTunel && m.t === 'crear') return 'Por este enlace solo puedes unirte a una sala.';
    if (ws.porTunel && !codigo) return 'Falta el código de la sala.';
    if (ws.porTunel && !salas.has(codigo)) return `No existe la sala ${codigo.slice(0, 8)}. Revisa el código.`;
    if (fijo) {
      const c = cuenta(ws.ip);
      if (c.fallos >= FALLOS) return 'Demasiados intentos. Espera 10 minutos y prueba de nuevo.';
      if (m.t === 'crear' && !claveVale(m.clave)) { c.fallos++; return 'En este servidor solo crea partidas el anfitrión. Pídele el enlace de su sala.'; }
      if (m.t === 'unirse' && !codigo) return 'Falta el código de la sala.';
      if (m.t === 'unirse' && codigo === fijo.codigo && !salas.has(codigo)) return 'La sala está cerrada: el anfitrión todavía no entra. Prueba de nuevo en un rato.';
      if (m.t === 'unirse' && !salas.has(codigo)) { c.fallos++; return `No existe la sala ${codigo.slice(0, 8)}. Revisa el código.`; }
    }
    const M = cargar();
    if (m.v !== M.RED_VERSION || m.huella !== M.huella) return m.t === 'crear' ? 'El servidor tiene otra versión del juego: reinícialo.' : 'Tu versión es distinta: abre el enlace del anfitrión en el navegador.';
    if (!M.vocInfo(m.vocacion)) return 'Elige una vocación.';
    const sinOficio = M.esSobreviviente(m.vocacion), DUELO = { texto: 'Es un duelo: elige tu vocación.', oficio: 1 };
    if (m.duelo === true && sinOficio) return DUELO;
    // quien creó una partida y se fue (recargó, o se le cortó más de un minuto) vuelve a la misma si adentro queda alguien: abrir otra los separaba, y lo que avanzaran no se guardaba
    const suya = m.t === 'crear' && m.duelo !== true && !m.intro && !m.mision && !m.jefe && !m.calle && m.suya && typeof m.suya.llave === 'string' && salas.get(m.suya.codigo);
    // si el corte todavía no se notó, su conexión vieja sigue ahí, muda (2 s): se reemplaza. Si habla, es otra ventana de la misma persona y abre la suya. Sin cupo, también
    const vieja = suya && suya.jugadores.find(q => q.id === 1), otros = suya ? suya.jugadores.filter(q => q !== vieja).length : 0;
    const regresa = otros > 0 && otros < M.CONFIG.jugador.maxJugadores && suya.duena === m.suya.llave && (!vieja || !!vieja.ausente || vieja.callado > 120);
    if (regresa) { if (vieja) { salir(vieja); vieja.ws.terminate(); } m = { ...m, t: 'unirse' }; }
    let sala; const cupo = s => s.mundo.duelo ? M.CONFIG.duelo.jugadores : M.CONFIG.jugador.maxJugadores;
    if (m.t === 'crear') {
      if (fijo && salas.has(fijo.codigo) && salas.get(fijo.codigo).jugadores.every(q => q.ausente)) salas.get(fijo.codigo).jugadores.slice().forEach(salir); // el anfitrión empieza otra: la que quedó sin nadie suelta el código de la invitación
      if (salas.size >= M.CONFIG.red.maxPartidas) return 'Este servidor ya tiene el máximo de partidas.';
      sala = { codigo: nuevoCodigo(), jugadores: [], paso: 0, ids: 1, hist: [], mundo: M.redMundoNuevo(m.duelo === true ? undefined : m.guardado) };
      if (['ariete', 'sudario', 'tendido', 'ahogado', 'zancuda', 'porton', 'bestias'].includes(m.jefe)) sala.mundo.prueba = m.jefe; // partida para probar a un jefe
      else if (m.duelo !== true && m.hora >= 0 && m.hora < 24) sala.mundo.hora = m.hora; // ?hora= de quien la crea
      else if (m.duelo === true) M.dueloMundo(sala.mundo); // los jugadores se dañan entre ellos: js/core/red-duelo.js
    } else {
      if (!regresa && !codigo && salas.size > 1) return 'Hay varias salas abiertas: escribe el código.';
      sala = regresa ? suya : codigo ? salas.get(codigo) : [...salas.values()][0];
      if (!sala) return codigo ? `No existe la sala ${codigo.slice(0, 8)}. Revisa el código.` : SIN_SALAS;
      if (sala.jugadores.length >= cupo(sala)) return `La sala ${sala.codigo} está llena (${cupo(sala)} de ${cupo(sala)}).`;
    }
    if (sala.mundo.duelo && sinOficio) return DUELO;
    let lugar = 0; while (sala.jugadores.some(j => j.lugar === lugar)) lugar++;
    const p = M.redAparicion(lugar, sala.mundo.prueba ? (M.CONFIG[{ sudario: 'jefeSudario', tendido: 'jefeTendido', ahogado: 'jefeAhogado', zancuda: 'bestias', porton: 'bestias', bestias: 'bestias' }[sala.mundo.prueba] || 'jefeAriete']).pruebaEn : undefined), j = M.crearJugador(regresa ? 1 : sala.ids++); // 1: quien la creó
    Object.assign(j, { ws, llave: randomUUID(), ausente: 0, perdidos: [], sala, lugar, vocacion: M.vocInfo(m.vocacion).id, nombre: M.nombreLimpio(m.nombre), cola: [], ack: 0, recibido: 0, credito: 0, callado: 0, deuda: 0, vuelta: 0, llegaron: 0, volvio: 0, golpes: [], ruido: 0, tiros: [], golpeados: 0, zonas: [], zonasVistas: new Set(), arma: null, vistos: new Map(), caidas: 0, caida: null, ciclo: [0, 0, 0, 0, 0], arm: M.armGuardado(), curo: 0, usos: [], hace: [], du: M.dueloNuevo() });
    j.prog.voc = j.vocacion; // a cada vocación se le da mejor un minijuego
    // nivel de su personaje: decide su vida máxima y la XP que recibe. En el duelo todos van en nivel 1
    if (Number.isInteger(m.lvl) && m.lvl >= 1 && !sala.mundo.duelo) j.prog.lvl = Math.min(M.CONFIG.jugador.nivelMax, m.lvl);
    if (Number.isFinite(m.xp) && m.xp >= 0 && m.xp < 1e6) j.prog.xp = m.xp;
    if (!sala.mundo.duelo) Object.assign(j.prog, { trajes: M.trajesLimpio(m.trajes), base: M.trajeHay(m.base) ? m.base : null }); // cada traje con su nivel (js/juego/trajes-progreso.js)
    j.traje = trajeDe(M, j, m.traje);
    j.st.hp = M.hpMax(j.prog);
    Object.assign(j.st, { x: p.x, y: p.y, z: p.z, face: j.cam.yaw });
    if (sala.mundo.duelo) M.dueloPone(j, lugar);
    if (m.t === 'crear' && !sala.mundo.duelo && m.guardado && m.guardado.pm) M.pmPoner(j.st, M.PMR.pasos[0].a); // la dejó en el refugio
    if (m.t === 'crear' && !sala.mundo.duelo && M.CON_PRUEBAS.includes(m.mision)) { // ?mision=: directo a «Último turno»
      sala.ensayo = true; // de prueba, como las de jefe: nadie guarda
      sala.mundo.mis.conductor = M.conPrueba(m.mision, sala.mundo.alijo);
      const pozo = M.conPruebaPozo(m.mision); if (pozo) sala.mundo.mis.estanque = pozo;
      const filtro = M.conPruebaFiltro(m.mision); if (filtro) sala.mundo.mis.filtro = filtro;
      const linea = M.conPruebaLinea(m.mision, sala.mundo.alijo); if (linea) sala.mundo.mis.linea = linea;
      const senal = M.conPruebaSenal(m.mision); if (senal) { sala.mundo.mis.senal = senal; sala.mundo.mis.torre.luz = M.conPruebaLuz(m.mision); }
      const caza = M.conPruebaCaceria(m.mision, sala.mundo.alijo); if (caza) { sala.mundo.mis.caceria = caza; sala.mundo.hora ??= caza.hora; }
      sala.mundo.hora ??= M.conPruebaHora(m.mision) ?? undefined;
      const resc = M.conPruebaResc(m.mision, sala.mundo.alijo); if (resc) sala.mundo.mis.resc = resc;
      const a = M.conPruebaEn(m.mision); M.pmPoner(j.st, a); j.st.pm = a[1] < -6; // el subterráneo del Mercado también es hondo, pero no es PM-01
    }
    if (!sala.mundo.duelo) { j.inf = M.infeccionGuardada(m.inf); j.arm = M.armGuardado(m.arm); } // lo que trae su personaje, entre a la partida que entre
    if (m.t === 'crear' && (sala.ensayo || process.env.SIN_CALLE)) sala.mundo.mis.calle.off = true; // en las de prueba no salen eventos al azar
    if (m.t === 'crear' && M.CAL_TIPOS.includes(m.calle)) { sala.ensayo = true; Object.assign(sala.mundo.mis.calle, { va: m.calle, off: false }); } // ?calle=: uno tras otro del mismo tipo
    const I = sala.mundo.mis.intro; // partida nueva: despiertan en la plaza. El que llega con la huida andando, o después, aparece en el refugio
    if (m.t === 'crear' && m.intro && !process.env.SIN_INTRO && !sala.mundo.duelo && !sala.mundo.prueba && !m.mision) M.introAbre(I);
    if (I.fase === M.INT_F.espera) { const q = M.introLugar(lugar); Object.assign(j.st, { x: q.x, y: q.y, z: q.z, face: q.giro, pm: false }); j.cam.yaw = q.giro; }
    else if (I.fue) M.pmPoner(j.st, M.PMR.pasos[0].a);
    if (regresa && m.guardado && m.guardado.pm) M.pmPoner(j.st, M.PMR.pasos[0].a);
    if (j.id === 1 && !sala.mundo.duelo && !sala.mundo.prueba && !sala.ensayo) sala.duena = j.llave;
    sala.jugadores.push(j);
    if (sala.mundo.duelo) medir(ws);
    salas.set(sala.codigo, sala);
    M.interiores(todos(), true, 1500);
    enviar(ws, { t: 'dentro', id: j.id, llave: j.llave, codigo: sala.codigo, max: cupo(sala), duelo: sala.mundo.duelo, prueba: !!(sala.mundo.prueba || sala.ensayo), ips: invitaciones(ws), puerto, P: M.P, paso: sala.paso, yo: M.redLeer(j.st, M.RED_FIS, M.RED_FIS_B), yaw: sala.mundo.duelo ? j.st.face : j.cam.yaw, hora: M.sudarioHora(sala.mundo), noc: M.nocheVer(sala.mundo) });
    lista(sala);
    if (!reloj) { previo = performance.now(); resto = 0; reloj = setInterval(latido, 5); }
    return j;
  }
  // el traje que pide, hasta donde su nivel lo deja, con su color si existe (js/juego/trajes-color.js: un solo número)
  function trajeDe(M, j, c) {
    if (!Number.isInteger(c) || c < 1) return 1;
    const n = Math.max(1, Math.min(M.trajeNivel(c), M.trajeDeNivel(M.nivelTraje(j.prog)))), t = M.trajeTono(c);
    return M.trajeCodigo(n, M.tonoVale(j.vocacion, t) ? t : 0, M.trajeOtro(c) && M.trajeHay(j.vocacion));
  }
  /* se le cortó la conexión: su lugar queda guardado. Si era el único, el mundo espera; si no, los demás siguen y él queda quieto donde estaba.
     Con otros jugando, lo que pasó mientras tanto (sala.hist) se le cuenta al volver */
  function corta(j, codigo) {
    if (j.sala.mundo.duelo || codigo === 1000 || codigo === 1001 || codigo === 1005) return salir(j); // cerró la página: se fue
    j.ausente = performance.now(); j.cola.length = j.ciclo[2] = 0; lista(j.sala); // ciclo[2]: que no siga levantando a nadie
  }
  // vuelve a su lugar con el secreto que se le dio al entrar (el enlace y el código son públicos). No gasta intentos ni pide la clave
  function volver(ws, m, codigo) {
    const sala = salas.get(codigo), j = sala && sala.jugadores.find(q => q.id === m.id), M = mundo;
    if (!j || typeof m.llave !== 'string' || m.llave !== j.llave) return 'La partida ya no está.';
    const vieja = j.ws;
    // desde el último mensaje que de verdad le llegó (m.k), no desde que se notó el corte: un wifi que se va tarda medio minuto en notarse
    j.perdidos = Number.isInteger(m.k) ? sala.hist.filter(h => h[0] > m.k).map(h => h[1]).slice(-300) : [];
    // olvida lo que ya le había contado: se le manda todo de nuevo
    Object.assign(j, { ws, ausente: 0, cola: [], ack: j.recibido, credito: 0, callado: 0, deuda: 0, vuelta: 0, llegaron: 0, pausa: false, vistos: new Map(), zonasVistas: new Set(), misVistas: null, sueloVisto: null, puRev: 0, armVisto: null, xpDicha: undefined });
    M.jefxOlvida(j);
    if (vieja !== ws) vieja.terminate();
    enviar(ws, { t: 'volvio', r: j.recibido, yo: M.redLeer(j.st, M.RED_FIS, M.RED_FIS_B), ips: invitaciones(ws), hora: M.sudarioHora(sala.mundo), noc: M.nocheVer(sala.mundo) });
    lista(sala);
    return j;
  }
  function salir(j) {
    const sala = j.sala;
    if (!sala.jugadores.includes(j)) return;
    sala.jugadores.splice(sala.jugadores.indexOf(j), 1);
    if (sala.jugadores.length) lista(sala); else salas.delete(sala.codigo);
    if (!salas.size) { clearInterval(reloj); reloj = null; }
  }

  // un paso de 1/60 s de un jugador
  function pasoJugador(M, j) {
    const lim = Math.round(M.CONFIG.red.silencio * 60);
    j.credito = Math.min(60, j.credito + 1.02); // nadie avanza más rápido que el reloj del servidor (2 % de holgura entre relojes)
    if (!j.cola.length) {
      // sin noticias: al principio se espera; si sigue mudo se le sueltan las teclas (cae, frena) y esos pasos se le descuentan al volver
      if (++j.callado > lim) { M.redPaso(j, [0, 0, 0, 0, j.cam.yaw, 0], FIX); M.redResorte(j.st, FIX); j.deuda = Math.min(MAX_COLA, j.deuda + 1); j.vuelta = j.llegaron = 0; }
      return;
    }
    j.callado = 0;
    // los atrasados pueden llegar de a uno: la deuda se guarda hasta 1 s después de la vuelta. Si se olvidara con el primero, los demás
    // quedarían en cola sin crédito para alcanzarlos, y el jugador seguiría atrasado mucho después del corte
    // (un comando que usa un ascensor nunca se descarta)
    // Solo se descartan los que llegaron de más respecto del reloj desde que volvió: si lo que se pegó fue su PC (cargando un lugar nuevo) no hay atrasados,
    // y botarle los comandos recién apretados lo hacía saltar hasta 0,6 m al caminar
    while (j.deuda > 0 && j.llegaron - (performance.now() - j.volvio) / 1000 / FIX > 8 && j.cola.length > 1 && !j.cola[0][5]) { j.ack = j.cola.shift()[0]; j.deuda--; j.llegaron--; }
    if (j.deuda > 0 && ++j.vuelta > 60) j.deuda = 0;
    for (let n = j.cola.length > 4 ? 2 : 1; n > 0 && j.cola.length && j.credito >= 1; n--) {
      const c = j.cola.shift();
      M.redPaso(j, c, FIX); M.redResorte(j.st, FIX);
      j.ack = c[0]; j.credito--;
    }
  }
  // no manda nada ni contesta: se le fue la conexión, aunque todavía no se cierre
  const mudo = j => !j.cola.length && j.callado > 180 && j.ws.callo >= 1;
  // cada parte del paso va cuidada: si una misión se cae, queda en fallas.log y la partida sigue. Antes se cerraba el servidor entero, con todas las salas
  function pasoSala(M, sala) {
    const cuida = (que, f) => registro.cuida('servidor, ' + que, f);
    if (sala.jugadores.every(j => j.pausa || j.ausente)) return; // solo y en pausa: el mundo espera (un compañero al que se le cortó no cuenta)
    if (sala.jugadores.every(j => j.ausente || mudo(j))) return;
    sala.paso++;
    cuida('poner misiones', () => M.misionesPoner(sala.mundo, FIX));
    cuida('puertas', () => M.puertasSala(sala.mundo.puertas, sala.jugadores, sala.mundo.enemigos));
    for (const j of sala.jugadores) cuida('jugador', () => pasoJugador(M, j));
    for (const j of sala.jugadores) for (; j.golpeados < j.tiros.length; j.golpeados++) { const t = j.tiros[j.golpeados]; cuida('tiro a puerta', () => M.puertaTiro(j, t[0], t[1], t[3], sala.paso)); }
    const R = M.CONFIG.red, w = sala.mundo;
    cuida('tiros', () => w.duelo ? M.redPasoDuelo(w, sala.jugadores, sala.paso) : M.redPasoTiros(w, sala.jugadores, sala.paso, sala.paso % R.cadaEnemigos === 0));
    if (enemigos && sala.paso % R.cadaEnemigos === 0) cuida('enemigos', () => M.redPasoEnemigos(w, sala.jugadores, FIX * R.cadaEnemigos));
    if (sala.paso % R.cadaEnemigos === 0) cuida('ciclo', () => M.redPasoCiclo(w, sala.jugadores, FIX * R.cadaEnemigos));
    if (w.duelo && sala.paso % R.cadaEnemigos === 0) cuida('ronda', () => M.redPasoRonda(w, sala.jugadores, FIX * R.cadaEnemigos));
    if (sala.paso % R.cadaEnemigos === 0) cuida('misiones', () => M.redPasoMisiones(w, sala.jugadores, FIX * R.cadaEnemigos));
    if (sala.paso % Math.round(60 / M.CONFIG.red.envios) === 0) {
      const otros = sala.jugadores.map(j => [j.id, ...M.redLeer(j.st, M.RED_VER, M.RED_VER_B), j.ack]);
      const tiros = sala.jugadores.flatMap(j => (j.golpeados = 0, j.tiros.splice(0)).map(s => [j.id, ...s])), conZ = sala.paso % Math.round(60 / R.enviosEnemigos) === 0;
      if (conZ) M.solGuarda(w.enemigos, sala.paso * FIX);
      const hacen = sala.jugadores.flatMap(j => j.hace.splice(0).map(a => [j.id, ...a]));
      const sucesos = w.mis.ev.splice(0);
      for (const s of sucesos) sala.hist.push([sala.paso, s]);
      while (sala.hist.length && sala.hist[0][0] < sala.paso - HISTORIA * 60) sala.hist.shift();
      if (sucesos.length || sala.paso % 10 === 0) cuida('foto de misiones', () => M.misionesFoto(w.mis, w.alijo, w.bultos, w.hum));
      const caidos = M.caidasVer(sala.jugadores);
      for (const j of sala.jugadores) cuida('envío a uno', () => {
        if (j.ausente) return;
        const suyos = j.perdidos.length ? j.perdidos.splice(0).concat(sucesos) : sucesos;
        const e = { t: 'e', k: sala.paso, a: j.ack, y: M.redLeer(j.st, M.RED_FIS, M.RED_FIS_B), o: otros.filter(o => o[0] !== j.id), h: [Math.round(j.st.hp * 10) / 10, j.caidas, ...M.infeccionVer(j)] };
        if (w.muertes.length) { // quien lo mató y mi XP
          e.d = w.muertes.filter(d => j.vistos.has(d[0]) || d[2][j.id]).map(d => [d[0], d[1], d[2][j.id] || 0, ...(d[3] ? [1] : [])]);
          for (const d of e.d) j.vistos.delete(d[0]);
        }
        if (conZ) { e.z = M.redVer(w, j); const pe = M.perrosVer(sala.jugadores, j); if (pe) e.pe = pe; }
        if (w.ataques.length) e.x = w.ataques;
        if (w.duele.length) e.le = w.duele; // quién recibió un golpe, de dónde y cómo (danoNota)
        const f = M.redZonasVer(w, j); if (f.length) e.f = f; // fuego, humo y bengalas que todavía no conoce
        const p = M.puertasVer(w.puertas, j); if (p.length) e.p = p; // puertas que cambiaron
        const mi = M.misionesVer(w.mis, j, w.suelo); if (mi) e.mi = mi;
        if (suyos.length) e.me = suyos;
        if (sucesos.length || sala.paso % 30 === 0) { const ar = M.armVer(j); if (ar) { e.ar = ar; if ((ar.t || 0) !== (j.trofeo || 0)) { j.trofeo = ar.t || 0; lista(sala); } } }
        const n = M.xpTotal(j.prog); if (n !== j.xpDicha) e.n = j.xpDicha = n; // la XP que lleva el servidor, si cambió
        if (caidos.length) e.c = caidos;
        if (w.ronda && (sucesos.length || sala.paso % 30 === 0)) e.du = M.dueloVer(w);
        const s = tiros.filter(t => t[0] !== j.id); if (s.length) e.s = s;
        const h = hacen.filter(a => a[0] !== j.id); if (h.length) e.k2 = h;
        enviar(j.ws, e);
      });
      w.muertes.length = w.ataques.length = w.duele.length = 0;
    }
  }
  function paso() {
    const M = mundo;
    for (const sala of salas.values()) registro.cuida('servidor, envío', () => pasoSala(M, sala));
    registro.cuida('servidor, interiores', () => M.interiores(todos(), ++pasos % 12 === 0));
  }
  function latido() {
    const t = performance.now();
    resto += (t - previo) / 1000; previo = t;
    if (resto > 0.25) { // el PC se trabó: ese tiempo no se simula, pero se acredita, porque los jugadores sí siguieron mandando comandos.
      // Sin esto sus atrasados quedarían en cola y los verían con ese atraso por muchos segundos
      const perdidos = (resto - 0.25) / FIX; resto = 0.25;
      for (const j of todos()) j.credito = Math.min(60, j.credito + perdidos);
    }
    while (resto >= FIX) { resto -= FIX; paso(); }
  }

  // Caddy agrega al final la dirección de quien llega; lo que venga antes lo pudo inventar él
  const ipDe = req => String(req.headers['x-forwarded-for'] || req.socket.remoteAddress).split(',').pop().trim();
  const wss = new WebSocketServer({
    server: servidor, path: '/red', maxPayload: 16 * 1024,
    verifyClient: ({ origin, req }) => conexiones < MAX_CONEXIONES && !(fijo && cuenta(ipDe(req)).hay >= MAX_POR_IP) && origenPermitido(origin, req.headers.host)
  });
  wss.on('error', () => {}); // el puerto ocupado lo avisa server.js
  wss.on('connection', (ws, req) => {
    let j = null, esperando = false;
    conexiones++;
    ws.porTunel = !!req.headers['cf-connecting-ip'] || /\.trycloudflare\.com$/.test(req.headers.host || '');
    if (fijo) { ws.ip = ipDe(req); cuenta(ws.ip).hay++; }
    ws._socket.setNoDelay(true);
    ws.callo = 0;
    ws.on('pong', () => { ws.callo = 0; if (ws.medido) { const ms = performance.now() - ws.medido; ws.ida = ws.ida ? ws.ida * 0.6 + ms * 0.4 : ms; ws.medido = 0; } });
    ws.on('error', () => {});
    ws.on('close', codigo => { conexiones--; if (fijo) porIp.get(ws.ip).hay--; if (j && j.ws === ws) registro.cuida('servidor, salir', () => corta(j, codigo)); j = null; });
    ws.on('message', dato => registro.cuida('servidor, mensaje', () => {
      let m; try { m = JSON.parse(dato); } catch (e) { return; }
      if (!m || typeof m !== 'object') return;
      if (j) {
        if (j.ws !== ws) return; // ya volvió por otra conexión
        if (m.t === 'chao') { salir(j); j = null; return; } // cerró la página: no se le guarda el lugar
        if (m.t !== 'c' || !Array.isArray(m.c)) return;
        if (m.z !== undefined) j.pausa = !!m.z;
        j.sinLuz = m.l === 0; // linterna apagada: las polillas no lo ven
        let nuevos = 0;
        for (const c of m.c) {
          if (!mundo.redComandoValido(c) || c[0] <= j.recibido) continue;
          nuevos++;
          j.recibido = c[0]; j.cola.push(c); if (!j.llegaron++) j.volvio = performance.now();
        }
        mundo.tirosReloj(j, nuevos);
        if (mundo.misionValida(m.u) && j.usos.length < 48) j.usos.push(...m.u);
        if (mundo.cicloValido(m.v)) j.ciclo = m.v;
        if (m.r > 0 && m.r <= 200) j.ruido = Math.max(j.ruido, m.r);
        const w = j.sala.mundo, du = w.duelo, n = m.n !== undefined && mundo.municionValida(m.n) ? m.n : null; // en un duelo cada tiro trae además su abanico
        const T = Array.isArray(m.s) ? m.s.slice(0, 12).filter(s => Array.isArray(s) && s.length === (du ? 7 : 6) && Object.hasOwn(mundo.ARMAS, s[0]) && s.slice(1).every(Number.isFinite)) : [];
        if (n) mundo.municionAvisa(j, n, T);
        if (T.length && j.tiros.length < 24) {
          const L = T.filter(s => mundo.tiroVale(w, j, s, j.sala.paso) && mundo.armTiro(w, j, s[0])); // sin balas o con un arma rota no sale el tiro
          if (du) mundo.dueloRecibe(j, L, j.sala.paso);
          j.tiros.push(...L.map(s => s.slice(0, 6)));
        }
        // después de los tiros: un golpe o un lanzable que cayó tiene que venir de uno que valió (js/core/red-tiros.js)
        if (mundo.redGolpesValidos(m.g)) { if (du) { if (j.golpes.length < 256) j.golpes.push(...m.g.map(g => g.slice(0, 7))); } else mundo.golpesLlegan(j, m.g, j.sala.paso); }
        if (mundo.redZonasValidas(m.q) && j.zonas.length < 8) j.zonas.push(...m.q.filter(z => du || mundo.tiroZona(j, z)));
        if (mundo.redGestosValidos(m.k)) for (const a of m.k) if (j.hace.length < 16) j.hace.push([j.recibido, ...a]);
        if (typeof m.a === 'string' && m.a !== j.arma && Object.hasOwn(mundo.ARMAS, m.a)) { j.arma = m.a; lista(j.sala); }
        if (Number.isInteger(m.w) && trajeDe(mundo, j, m.w) !== j.traje) { j.traje = trajeDe(mundo, j, m.w); lista(j.sala); }
        if (typeof m.o === 'string' && j.st.pm && !du && mundo.trajeCambia(j.prog, m.o)) { j.vocacion = j.prog.voc; j.traje = 1; mundo.habLimpia(j); lista(j.sala); } // se puso otro traje: solo en el refugio. Su ropa y su color llegan con el próximo m.w
        if (m.b > 0 && !j.caida && performance.now() - j.curo > mundo.CONFIG.red.curaMs) { j.curo = performance.now(); j.st.hp = Math.min(mundo.hpMax(j.prog), j.st.hp + Math.min(80, m.b)); }
        while (j.cola.length > MAX_COLA) j.ack = j.cola.shift()[0];
        return;
      }
      if ((m.t !== 'crear' && m.t !== 'unirse' && m.t !== 'volver') || esperando) return;
      if (m.t === 'volver' && !mundo) return enviar(ws, { t: 'error', texto: 'La partida ya no está.' });
      if (m.t === 'unirse' && !salas.size && !fijo) return enviar(ws, { t: 'error', texto: SIN_SALAS });
      esperando = true;
      if (!mundo && !ws.porTunel) enviar(ws, { t: 'preparando' });
      setTimeout(() => { // deja salir el aviso antes de ponerse a cargar el mapa
        esperando = false;
        if (ws.readyState !== 1) return;
        const r = registro.cuida('servidor, entrar', () => entrar(ws, m)) || 'El servidor no pudo abrir la partida. Vuelve a intentarlo; la falla quedó en fallas.log.';
        if (typeof r === 'string') { const medio = todos().find(q => q.ws === ws); if (medio) registro.cuida('servidor, salir', () => salir(medio)); } // alcanzó a entrar antes de la falla: que no quede un jugador sin nadie detrás
        if (typeof r === 'string' || r.texto) enviar(ws, { t: 'error', ...(r.texto ? r : { texto: r }) }); else { j = r; ws.entro = performance.now(); }
      }, 30);
    }));
  });
  // quien se fue sin avisar (cable, suspensión) se saca a los 30 s: antes de eso puede ser un amigo con la conexión llena, todavía bajando modelos
  // mientras entra y en su primer minuto se le aguantan 90 s: un PC lento se pega preparando los dibujos y no contesta
  const aguante = ws => ws.entro && performance.now() - ws.entro > 60000 ? 6 : 18;
  const ronda = setInterval(() => {
    for (const j of todos()) if (j.ausente && performance.now() - j.ausente > mundo.CONFIG.red.vuelve * 1000) registro.cuida('servidor, salir', () => salir(j));
    for (const ws of wss.clients) { if (ws.callo >= aguante(ws)) { ws.terminate(); continue; } ws.callo++; medir(ws); } }, 5000);
  ronda.unref();
  const olvida = setInterval(() => { for (const [ip, c] of porIp) if (!c.hay && Date.now() - c.desde > CADA) porIp.delete(ip); }, CADA);
  olvida.unref();
  // el enlace puede aparecer (o caerse) con la partida ya creada: se avisa a los que están dentro
  function ponerTunel(url) {
    tunel = url;
    for (const sala of salas.values()) for (const j of sala.jugadores) enviar(j.ws, { t: 'ips', ips: invitaciones(j.ws) });
  }
  return { salas, ponerTunel, conectados: () => conexiones + todos().filter(j => j.ausente).length, // un lugar guardado cuenta: que no se actualice el servidor en medio de un corte
    cerrar() { clearInterval(reloj); clearInterval(ronda); clearInterval(olvida); for (const ws of wss.clients) ws.terminate(); wss.close(); } };
}

module.exports = { crearPartidas, origenPermitido, direcciones };
