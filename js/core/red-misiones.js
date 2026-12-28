/* Metrorunners · js/core/red-misiones.js — las misiones en la partida en red, lado del servidor: torre médica, Cámara de Bombeo 3, La Hora Punta, los rescates y el conductor.
   Las reglas son las mismas de jugar solo (avanzadas.js, estanque.js, rescates.js, conductor.js). Cada sala tiene su copia y manda el servidor: recibe lo que cada uno
   usa ([misión, acción, dato]...), revisa que esté al lado y reparte cómo quedó todo y lo que pasó. El minijuego corre en el PC de quien lo juega, sin
   atraso; aquí solo se anota si lo ganó. El lado del navegador está en js/juego/misiones-red.js.
   Se carga también en el navegador (MISR y misionCarga los usa redPaso). Script clásico: el orden de carga de index.html importa. */
"use strict";
const MISR={resc:null,zona:null,pend:null,enca:null,torre:null,estanque:null,zonas:null,conductor:null,intro:null,filtro:null,linea:null,senal:null,caceria:null}; // las de la sala que se está simulando (en el navegador, las de mi partida)
const MIS_={cerca:1.8,alto:2.6,margen:6,cola:24,premio:130}; // m de holgura · m de altura · s de más para el minijuego · acciones en cola · m para recibir el premio
const misId=j=>j.id<0?0:j.id; // en el navegador el jugador propio se llama 0 en las reglas
const misionCarga=j=>!!MISR.torre&&MISR.torre.cargas.has(misId(j))||!!pzLleva(j);

/* ================= Servidor ================= */
const MIS_CAJAS=[]; // las cortinas son las mismas cajas para todas las salas: antes de simular una se ponen como ella las tiene
function misionesServidor(){
  torreSinLuz=()=>!!MISR.torre&&MISR.torre.fase!==2;
  torreLuz=()=>MISR.torre?.luz||"";torreTrancada=()=>MISR.torre?.asc==="tranca";torreBaja=()=>!!MISR.torre&&avzAscPiso(MISR.torre)>0;
  torreHueco=k=>{if(tpCaptura)tpCaptura.hueco=k;};
}
// g: cómo quedó el mundo en la partida guardada del que la crea (viene de su navegador: solo se acepta lo que tiene sentido)
function misionesGuardadas(g){
  const r={},t=g&&g.torre,e=g&&g.estanque,C=AVZ_.torre,voc=v=>typeof v==="string"&&!!vocInfo(v);
  if(t&&typeof t==="object"){
    r.torre={fase:t.fase===2?2:0,hechos:{},autores:{},leida:!!t.leida,vencido:!!(t.vencido??(t.fase===2&&t.premio))};
    for(const q of [...C.fusibles,...C.baterias])if(voc(t.hechos?.[q.id]))r.torre.hechos[q.id]=t.hechos[q.id];
    for(const k of ["arriba","adentro","afuera"])if(voc(t.autores?.[k]))r.torre.autores[k]=t.autores[k];
    if(r.torre.vencido&&r.torre.fase===2){r.torre.radio=t.radio===true||t.pta===4;if(LUZ_LADOS.includes(t.luz))r.torre.luz=t.luz;r.torre.enf=t.enf===true;}
    if(r.torre.fase===2)r.torre.asc=t.asc==="tranca"?"tranca":"abre";
    const E=t.escondites,vale=q=>{const p=E[q.id];return p&&q.lugares.some(l=>l.piso===p.piso&&l.pista===p.pista&&Math.hypot(C.x+l.x-p.x,C.z+l.z-p.z)<0.1);};
    if(E&&C.baterias.every(vale))r.torre.escondites=Object.fromEntries(C.baterias.map(q=>{const p=E[q.id];return[q.id,{piso:p.piso,x:p.x,y:MT.y(p.piso),z:p.z,pista:p.pista}];}));
  }
  if(e&&[0,1,2,3,4,5].includes(e.fase)&&[0,1,2].includes(e.nivel))r.estanque={fase:e.fase,nivel:e.nivel,sello:!!e.sello,leida:!!e.leida,destino:eqLado(e.destino),oida:!!e.oida,bomba:!!e.bomba};
  r.intro=g&&g.intro;r.conductor=g&&g.conductor;r.filtro=g&&g.filtro;r.linea=g&&g.linea;r.senal=g&&g.senal;r.resc=g&&g.resc; // nuevoConductor, nuevoFiltro y nuevaSenal solo toman de ahí lo que tiene sentido
  return r;
}
function misionesNuevas(g){
  g=misionesGuardadas(g);
  const m={torre:nuevaAvanzada("torre",g.torre),estanque:nuevoEstanque(g.estanque),resc:nuevoRescate(g.resc),zona:nuevaZona(),pend:nuevoPend(),enca:nuevosEncargos(),conductor:nuevoConductor(g.conductor),intro:nuevaIntro(g.intro),filtro:nuevoFiltro(g.filtro),linea:nuevaLinea(g.linea),senal:nuevaSenal(g.senal),caceria:nuevaCaceria(),calle:calleNueva(),ev:[],texto:{}};
  m.torre.accesos.forEach((c,i)=>{c.cajas=MIS_CAJAS[i]||(MIS_CAJAS[i]=ctnCajas(c.q.id));});
  if(AVZ_.torre.ascensor){const [x,z,w,h]=avzAscVano();m.torre.ascCaja=MIS_CAJAS.asc||(MIS_CAJAS.asc=addBox(x,0,z,w,h,0.12,"b"));}
  return m;
}
// deja el mapa como lo tiene esta sala. Va antes de mover a sus jugadores
function misionesPoner(w,dt){
  const m=w.mis;
  MISR.resc=m.resc;MISR.zona=m.zona;MISR.pend=m.pend;MISR.enca=m.enca;MISR.torre=m.torre;MISR.estanque=m.estanque;MISR.zonas=w.zonas;MISR.conductor=m.conductor;MISR.intro=m.intro;MISR.filtro=m.filtro;MISR.linea=m.linea;MISR.senal=m.senal;MISR.caceria=m.caceria;conCajas(m.conductor);maqCaja(m.resc);trenCajas(m.conductor,w.alijo);viaPoner(m.estanque);filReja(m.filtro);cfinCajas(m.caceria);
  for(const c of m.torre.accesos)avzCaja(c);
  avzAscCaja(m.torre);
  avanzadaSegura(m.torre);
  estanqueFlota(m.estanque,dt);
}
// dónde hay que estar para cada acción
function misionLugar(m,que,id){
  if(m==="torre"){
    const C=AVZ_.torre;
    if(que==="fusible"){const q=C.fusibles.find(f=>f.id===id);return q&&{x:q.x,y:C.techo,z:q.z,r:2.4};}
    if(que==="bateria"){const q=C.baterias.find(f=>f.id===id),p=q&&avzBateria(MISR.torre,q);return p&&{x:p.x,y:p.y,z:p.z,r:2.4};}
    if(que==="acceso"||que==="levanta"){const q=C.accesos.find(f=>f.id===id);return q&&{x:q.x,y:0.17,z:q.z,r:q.r};}
    if(que==="ascensor")return C.ascensor&&{x:C.ascensor.x,y:0.17,z:C.ascensor.z,r:2.6};
    if(que==="radio")return AVZ_.radio;
    if(que==="tablero"||que==="bitacora"||que==="voto")return{...C[que==="voto"?"tablero":que],y:0.17,r:2.4};
  }else if(m==="estanque"){const p=Object.hasOwn(EV_P,que)&&EV_P[que];return p&&{...p,r:2.2};}
  return null;
}
const misionValida=u=>Array.isArray(u)&&u.length<=MIS_.cola&&u.every(q=>Array.isArray(q)&&q.length<=3&&typeof q[0]==="string"&&typeof q[1]==="string"&&(q[2]===undefined||typeof q[2]==="string"||Number.isFinite(q[2])));
// una acción de j. Lo que pase queda en "ev"
function misionUsar(m,j,[mis,que,dato],js,ev){
  const t=m.torre,e=m.estanque,hay=mis==="torre"?t:mis==="estanque"?e:null;
  if(mis==="intro"){introUsar(m.intro,j,que,dato,js);return;}
  if(mis!=="resc"&&mis!=="conductor"&&mis!=="zona"&&mis!=="pend"&&mis!=="enca"&&mis!=="filtro"&&mis!=="linea"&&mis!=="senal"&&mis!=="caceria"&&!hay)return;
  if(j.st.hp<=0||j.st.inmovil)return;
  if(mis==="zona"){const r=zonaUsar(m.zona,redMundo.alijo,j,que,dato);if(r)ev.push(r);return;}
  if(mis==="pend"){const r=pendUsar(m.pend,redMundo.alijo,j,que,dato);if(r)ev.push(r);return;}
  if(mis==="enca"){const r=encUsar(m.enca,redMundo.alijo,j,que,dato);if(r)ev.push(r);return;}
  if(mis==="conductor"){const r=conUsar(m.conductor,j,que,dato,redMundo.alijo);if(r)ev.push(r);return;}
  if(mis==="filtro"){const r=filUsar(m.filtro,j,que,dato);if(r)ev.push(r);return;}
  if(mis==="linea"){const r=linUsar(m.linea,j,que,dato);if(r)ev.push(r);return;}
  if(mis==="senal"){const r=senUsar(m.senal,j,que,dato);if(r)ev.push(r);return;}
  if(mis==="caceria"){const r=cazUsar(m.caceria,j,que,dato);if(r)ev.push(r);return;}
  if(que==="suelta"){if(hay){hay.trabajos.delete(j.id);hay.at?.delete(j.id);}return;}
  if(que==="fin"){ // terminó su minijuego (dato 1: lo ganó). Nadie lo gana en un instante
    const w=hay&&hay.trabajos.get(j.id);
    if(w&&w.juego&&!w.juego.fin)w.juego.fin=dato===1&&w.juego.t>0.4?"gana":"falla";
    return;
  }
  if(mis==="torre"&&que==="va"){const w=t.trabajos.get(j.id);if(w&&w.cor&&w.juego&&dato>w.juego.n)w.juego.n=Math.min(dato,w.juego.total-1);return;} // otra letra buena: otro tirón
  if(mis==="torre"&&que==="deja"){if(avanzadaSuelta(t,j))ev.push({t:"deja",j});return;}
  const q=mis==="resc"?(!j.st.pm||que==="hernan")&&rescLugar(m.resc,que,dato):misionLugar(mis,que,dato);
  if(!q||Math.hypot(q.x-j.st.x,q.z-j.st.z)>q.r+MIS_.cerca||Math.abs(q.y-j.st.y)>MIS_.alto)return;
  if(mis==="resc"){const r=rescUsar(m.resc,j,que,dato);if(r)ev.push(r);return;}
  if(que==="bitacora"){hay.leida=true;return;}
  const r=mis==="torre"?avanzadaUsar(t,j,que,dato,js):estanqueUsar(e,j,que,dato);
  if(r===null){
    const w=hay.trabajos.get(j.id),g=w.juego;
    g.seg+=MIS_.margen; // el reloj que vale es el del navegador; este solo evita que quede pegado
    ev.push({t:"juego",j,que:w.tipo||w.que,id:dato,juego:g.tipo});
  }else if(typeof r==="string")ev.push({t:"no",j,por:r});
  else ev.push(...r);
}
// experiencia para todos los que estaban cerca de c: {id: cuánta}. Sin c, a toda la sala: quien murió ayudando no se queda sin nada
function misionXP(c,n,js){
  const xp={};
  for(const j of js)if(!c||Math.hypot(j.st.x-c.x,j.st.z-c.z)<MIS_.premio){xp[j.id]=n;if(sumarXP(j.prog,n))j.st.hp=hpMax(j.prog);}
  return xp;
}
// un paso de las misiones de una sala, dentro de su mundo: aquí aparecen y piensan los zombis de las oleadas
function redPasoMisiones(w,js,dt){
  redEnMundo(w,js,()=>{
    const m=w.mis,ev={torre:[],estanque:[],resc:[],zona:[],pend:[],enca:[],conductor:[],intro:[],filtro:[],linea:[],senal:[],caceria:[]};if(w.duelo)m.resc.on=false;
    for(const j of js)for(const u of j.usos.splice(0))if(Object.hasOwn(ev,u[0]))misionUsar(m,j,u,js,ev[u[0]]);
    if(introActiva(m.intro)){ // mientras dura, la ciudad espera: solo corre ella
      if(introPaso(m.intro,dt,js)==="todo")for(const j of js)if(!j.st.pm)pmPoner(j.st,PMR.pasos[0].a); // se la saltaron: directo al refugio
      return;
    }
    if(!w.duelo)sueloPaso(w.suelo||(w.suelo=sueloNuevo()),dt,js);
    if(!w.duelo&&!w.prueba)for(const e of datoPaso(w.suelo,w.alijo,js,w.vec)){for(const j of js)if(sumarXP(j.prog,DAT_.xp))j.st.hp=hpMax(j.prog);m.ev.push(["ciclo",e]);} // a todos, estén donde estén
    if(!w.duelo)introLlegaPaso(m.intro,dt,js,w.vec);
    if(!w.duelo&&!w.prueba){for(const e of vecDia(w.vec,dt,pesHora(),w.alijo,m.torre.enf))m.ev.push(["ciclo",e]);m.vec=w.vec.foto;} // la gente de PM-01 (vecinos.js)
    ev.torre.push(...avanzadaPaso(m.torre,dt,js));
    ev.estanque.push(...estanquePaso(m.estanque,dt,js,false));
    conAbre(m.conductor,m.filtro);
    ev.conductor.push(...conPaso(m.conductor,dt,js,w.alijo));
    for(const e of ev.conductor)if(e.t==="lista"){e.xp={};for(const j of js){e.xp[j.id]=CN_.xp;if(sumarXP(j.prog,CN_.xp))j.st.hp=hpMax(j.prog);}} // a todos, estén donde estén
    linAbre(m.linea,m.estanque,w.alijo);ev.linea.push(...linPaso(m.linea,dt,js));
    for(const e of ev.linea)if(e.t==="hecha"){linPaga(w.alijo,e.id);e.xp={};for(const j of js){e.xp[j.id]=LIN_.xp;if(sumarXP(j.prog,LIN_.xp))j.st.hp=hpMax(j.prog);}} // a todos, estén donde estén
    filAbre(m.filtro,m.torre,m.estanque,m.linea);ev.filtro.push(...filPaso(m.filtro,dt,js));misHora(w);
    for(const e of ev.filtro)if(e.t==="dice"){e.xp={};for(const j of js){e.xp[j.id]=FIL_.xp;if(sumarXP(j.prog,FIL_.xp))j.st.hp=hpMax(j.prog);}} // a todos, estén donde estén
    senAbre(m.senal,m.filtro,m.conductor);ev.senal.push(...senPaso(m.senal,dt,js));
    for(const e of ev.senal)if(e.t==="hecha"){e.xp={};for(const j of js){e.xp[j.id]=SEN_.xp;if(sumarXP(j.prog,SEN_.xp))j.st.hp=hpMax(j.prog);}} // a todos, estén donde estén
    ev.caceria.push(...cazPaso(m.caceria,dt,js,w.alijo));
    zonaDon(w.alijo,m.conductor.fase);estanqueDon(w.alijo,m.estanque);lineaDon(w.alijo,m.linea);senalDon(w.alijo,m.senal);
    ev.zona.push(...zonaPaso(m.zona,dt,js,w.alijo),...zonasReloj(m.zona,w.alijo,dt));
    for(const e of ev.zona)if(e.t==="cumple")for(const j of js)if(sumarXP(j.prog,ZON_.xp))j.st.hp=hpMax(j.prog); // a todos, estén donde estén
    if(!w.duelo&&!w.prueba)ev.pend.push(...pendPaso(m.pend,w.alijo,dt,js));
    for(const e of ev.pend)if(e.t==="cierra")for(const j of js)if(sumarXP(j.prog,PEN_.xp))j.st.hp=hpMax(j.prog); // a todos, estén donde estén
    if(!w.duelo&&!w.prueba)ev.enca.push(...encPaso(m.enca,w.alijo,dt,js));
    for(const e of ev.enca)if(e.t==="cumple")for(const j of js)if(sumarXP(j.prog,ENC_.lista[e.o][e.n].xp))j.st.hp=hpMax(j.prog); // a todos, estén donde estén
    ev.resc.push(...rescPaso(m.resc,dt,js,w.alijo.gente));
    for(const e of ev.resc)if(e.t==="maqcierra")e.xp=misionXP(e.j.st,RSC_.xpPresa*e.n,js);else if(e.t==="llega"){sobrevivienteRescata(w,e.o);e.da=rescTrae(m.resc,w.alijo,e.o)||undefined;e.xp=misionXP(null,RSC_.xp,js);}else if(e.t==="acuesta")e.xp=misionXP(null,RSC_.xp,js);
    avzRuido(ev.torre);estanqueRuido(ev.estanque);
    for(const e of ev.torre)if(e.t==="vencido")e.xp=misionXP(null,AVZ_.torre.xp,js);
    for(const e of ev.estanque){
      if(e.t==="andando")e.xp=misionXP(null,EQ_.xp,js);
      else if(e.t==="ahogo")hurt(e.dano,e.j);
    }
    for(const k in ev)for(const e of ev[k])m.ev.push([k,{...e,j:e.j?e.j.id:undefined,q:e.q?e.q.id:undefined}]);
  });
}
// cómo están: una línea por misión. Solo viaja la que cambió (misionesVer)
function misionesFoto(m,alijo,bultos,hum){
  const t=m.torre,e=m.estanque;
  m.texto={
    ...(m.vec?{vec:m.vec}:null),alijo:JSON.stringify(alijo),bultos:JSON.stringify(bultosFoto(bultos)),com:JSON.stringify(comFoto(hum)),
    torre:JSON.stringify({fase:t.fase,vencido:t.vencido,jefe:!!t.jefe,hechos:t.hechos,autores:t.autores,leida:t.leida,escondites:t.escondites,sueltas:t.sueltas,cargas:[...t.cargas],vidas:t.accesos.map(c=>Math.ceil(c.vida)),arranque:Math.round(t.arranque*10)/10,nOla:t.nOla,baja:t.accesos.map(c=>Math.round(c.baja*100)/100),tiran:ctnTiran(t),radio:t.radio,luz:t.luz,enf:t.enf,asc:t.asc,votos:[...t.votos],votoT:Math.ceil(t.votoT)}),
    estanque:JSON.stringify(eqFoto(e)),
    resc:JSON.stringify(rescFoto(m.resc)),
    zona:JSON.stringify(zonaFoto(m.zona)),
    pend:JSON.stringify(pendFoto(m.pend)),enca:JSON.stringify(encFoto(m.enca)),
    conductor:JSON.stringify(conFoto(m.conductor)),
    intro:JSON.stringify(introFoto(m.intro)),
    filtro:JSON.stringify(filFoto(m.filtro)),
    linea:JSON.stringify(linFoto(m.linea)),
    senal:JSON.stringify(senFoto(m.senal)),
    caceria:JSON.stringify(cazFoto(m.caceria)),calle:JSON.stringify(calFoto(m.calle))
  };
}
function misionesVer(m,j,suelo){
  const v=j.misVistas||(j.misVistas={}),r={};let hay=false;
  for(const k in m.texto)if(v[k]!==m.texto[k]){v[k]=m.texto[k];r[k]=JSON.parse(m.texto[k]);hay=true;}
  const s=sueloVer(suelo,j);if(s){r.suelo=s;hay=true;}
  return hay?r:null;
}
