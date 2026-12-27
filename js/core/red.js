/* Metrorunners · js/core/red.js — partida en red, lado del navegador: conexión con el servidor (sim/partidas.js) y predicción (el menú está en js/juego/menu.js).
   El jugador de este PC se mueve al instante (redPaso, sin esperar) y cada comando queda guardado con su resultado. Cuando el servidor
   contesta hasta qué comando aplicó, se comparan: si difieren, se parte del estado del servidor y se repiten los comandos que faltan.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const red={
  ws:null,id:0,codigo:"",vocacion:"",jugadores:[],max:0,ips:[],puerto:0,caida:false,fuera:false, // fuera: la ventana del juego no está a la vista
  mia:false,duelo:false,pausa:false,seq:0,pend:[],base:null,usar:0,reinicio:false,Pmia:null,
  jr:{id:-1,local:false,st,cam:{yaw:0},fp:false}, // el jugador local tal como lo simula el servidor: mismo estado (st), cámara aparte
  err:{x:0,y:0,z:0},                            // corrección que falta mostrar: se reparte en unos cuadros para que no se note el salto
  med:{correcciones:0,maxima:0,suma:0,ida:0,mensajes:0,xp:[]} // medidas (las lee tests/red-navegadores.js)
};
const RED_LIBRES=["camDist","sens"]; // ajustes propios de cada uno; los demás cambian la física y los fija el servidor
// mal: fue un error. Al continuar no hay formulario: va en el botón. A quien entró por un enlace se le muestra el campo para corregir el código
function redMensaje(t,mal=false){
  $("redMsg").textContent=t;$("redMsg").classList.toggle("mal",mal);
  if(t&&$("elige").hidden)$("continueDonde").textContent=t;
  if(mal&&$("elige").dataset.modo==="unirse")$("redDatos").hidden=false;
}

/* ---- conexión ---- */
// clave del anfitrión en el servidor de internet: se abre una vez con #clave=... y queda guardada en este navegador. Va tras # para que no viaje en la dirección, y se borra de ahí para que no salga al copiarla
const RED_CLAVE=(()=>{try{const c=/^#clave=(.+)$/.exec(location.hash)?.[1];if(c){localStorage.setItem("cv_clave",decodeURIComponent(c));history.replaceState(null,"",location.pathname+location.search);}return localStorage.getItem("cv_clave")||"";}catch(e){return"";}})();
// de lo que se escribe o pega (IP, IP:puerto o enlace completo) a la dirección del WebSocket; null si no sirve.
// Con https (túnel de Cloudflare) va cifrado (wss) y sin puerto; con una IP a secas se supone el 3000 de npm start.
function redDireccion(texto){
  const t=texto.trim(),h=t.replace(/^\w+:\/\//,"").replace(/[/?#].*$/,"").toLowerCase();
  if(!/^[\w.-]+(:\d{1,5})?$/.test(h))return null;
  if(/^(https|wss):/i.test(t)||/\.trycloudflare\.com$/.test(h))return "wss://"+h+"/red";
  return "ws://"+h+(/:\d+$/.test(h)?"":/^http:/i.test(t)?":80":":3000")+"/red";
}
// lo que pega el invitado: el código, una dirección, o la invitación completa ("Metrorunners · sala ABCD · http://25.1.2.3:3001/?sala=ABCD").
// base: el servidor donde buscar un código que viene solo. Devuelve {dir, codigo}, o null si ahí no hay nada que sirva
function redInvitacion(texto,base){
  const t=texto.trim(),piezas=t.split(/[\s,;·]+/).filter(Boolean),esCodigo=s=>/^[A-HJKMNP-Z2-9]{4}$/i.test(s); // las letras de los códigos: LETRAS en sim/partidas.js
  const codigo=(/[?&](?:sala|unirse)=(\w{4})/i.exec(t)?.[1]||piezas.find(s=>esCodigo(s)&&s===s.toUpperCase())||piezas.find(esCodigo)||"").toUpperCase();
  const donde=/\b(?:https?|wss?):\/\/[^\s"'<>]+/i.exec(t)?.[0]||piezas.find(s=>/^([\w-]+(\.[\w-]+)+(:\d+)?|[\w-]+:\d+)([/?#]|$)/.test(s));
  if(!codigo&&!donde)return null;
  const dir=redDireccion(donde||base);
  return dir&&{dir,codigo};
}
// el personaje (nivel, armas, infección) va siempre, sea propia o ajena la partida. continuar: abre la partida guardada en este PC. El mundo (Torre, Cámara de Bombeo, alijo) lo lleva el servidor: se le manda como quedó
function redConectar(modo,direccion,codigo,vocacion,continuar=false,duelo=false){
  if(red.ws)return;
  redMensaje("Conectando…");
  let ws;
  try{ws=new WebSocket(direccion);}catch(e){redMensaje("Esa dirección no sirve.",true);return;}
  red.ws=ws;red.vocacion=vocacion;red.intro=modo==="crear"&&!duelo&&introVa(continuar);
  // 15 s contados de a uno: al pulsar Entrar la página se pega mientras prepara los dibujos, y ese rato no es culpa del servidor
  let espera=0;const sinRespuesta=setInterval(()=>{if(ws.readyState!==0)clearInterval(sinRespuesta);else if(++espera>=15){clearInterval(sinRespuesta);if(!enRed&&red.ws===ws)ws.close();}},1000);
  ws.onopen=()=>{clearInterval(sinRespuesta);ws.send(JSON.stringify({t:modo,v:RED_VERSION,...(modo==="crear"&&RED_CLAVE?{clave:RED_CLAVE}:{}),lvl:prog.lvl,xp:prog.xp,vocacion,nombre:prog.nombre,traje:trajeMio(),trajes:prog.trajes,base:prog.base,codigo,huella:redHuella(),...(red.intro?{intro:1}:{}),...(jefePide()?{jefe:jefePide()}:{}),...(duelo?{duelo:true}:{}),...(modo==="crear"&&!duelo&&CICLO.pedida!=null?{hora:CICLO.pedida}:{}),...(modo==="crear"&&!duelo&&conPide()?{mision:conPide()}:{}),...(modo==="crear"&&!duelo&&calPide()?{calle:calPide()}:{}),...(PJ.en?{inf:PJ.en.inf,arm:PJ.en.arm}:{}),...(continuar?{guardado:redGuardado()}:{})}));};
  ws.onmessage=e=>{
    const m=JSON.parse(e.data);
    if(m.t==="preparando")redMensaje("Preparando el mapa…");
    else if(m.t==="error"){red.ws=null;if(m.oficio)menuOficio();redMensaje(m.texto,true);ws.onclose=null;ws.close();}
    else if(m.t==="dentro"&&duelo&&!m.duelo){red.ws=null;redMensaje("Este servidor está sin actualizar: reinícialo para jugar el duelo.",true);ws.onclose=null;ws.close();}
    else if(m.t==="dentro"){if(modo==="unirse")redEntro(direccion);red.duelo=!!m.duelo;red.mia=modo==="crear"&&!jefePide()&&!conPide()&&!calPide()&&!red.duelo&&!(red.intro&&introPide()==="prueba");if(m.duelo||m.prueba||modo==="crear"&&!red.mia)PJ.en=null;if(m.duelo)Object.assign(prog,{lvl:1,xp:0,kills:0,traje:null,base:null,trajes:{}});if(red.mia&&!continuar)partidaNueva();pjEntra();redComenzar(m,continuar);redVigila(direccion,m.llave);if(modo==="crear"&&!continuar)abrirInvita();}
    else redOye(m);
  };
  ws.onclose=()=>{
    clearInterval(sinRespuesta);
    if(enRed){redPierde();return;}
    red.ws=null;
    redMensaje(modo==="crear"?"El servidor no responde. Ábrelo con npm start y prueba de nuevo.":"No responde "+direccion.replace(/^wss?:\/\/|\/red$/g,"")+". Revisen la red y que el servidor esté abierto.",true);
  };
}
// lo que llega ya adentro de la partida
function redOye(m){
  VUELVE.callado=0;
  if(m.t==="e"){VUELVE.k=m.k;if(enRed)redEstado(m);}
  else if(m.t==="ips"){red.ips=m.ips;if(!$("invita").hidden)listarInvita();}
  else if(m.t==="lista"){red.jugadores=m.jugadores;redInfo();redOtrosLista(m.jugadores);const yo=m.jugadores.find(j=>j.id===red.id);if(yo&&enRed&&yo.vocacion!==prog.voc)OFICIO.pone(yo.vocacion);}
}
function redGuardado(){
  const g=GS.load()||{},c=g.ciclo?.alijo;
  return {torre:g.avanzadas?.[CONFIG.avanzadas.torre.guarda||"torre"],estanque:g.estanque,conductor:g.conductor,filtro:g.filtro,linea:g.linea,senal:g.senal,resc:g.resc,intro:g.intro,alijo:c&&{stock:c.stock,cart:c.cart.map(k=>Math.round(k.seg)),sacado:c.sacado,nivel:c.nivel||0,enf:c.enf,taller:c.taller,armas:c.armas,gente:c.gente,enc:c.enc,abre:c.abre,sigue:c.sigue,caidos:c.caidos,habitaciones:c.habitaciones,anden:c.anden,viaje:c.viaje,com:c.com,pend:c.pend,pz:c.pz,pzl:c.pzl},pm:!!g.scene&&g.scene!=="superficie"};
}
function redComenzar(m,continuar=false){
  enRed=true;ZR.mun=null;red.xpBase=undefined;if(m.hora)CICLO.sincroniza(...m.hora);
  Object.assign(red,{id:m.id,codigo:m.codigo,max:m.max,ips:m.ips,puerto:m.puerto,base:m.yo});
  red.Pmia=Object.assign({},P);
  for(const k in P_DEF)if(!RED_LIBRES.includes(k)&&Number.isFinite(m.P[k])){
    P[k]=m.P[k];
    if(inputs[k]){inputs[k][0].value=P[k];inputs[k][1].textContent=P[k];inputs[k][0].disabled=true;}
  }
  for(const e of enemies.slice())removeEnemy(e);
  if(red.duelo)dueloEntrar();
  PUE.sala=puertasNuevas();puertasNumerar();
  for(const r of PUE.act.values())r.k=puertaPasa(r)?1:0;
  st.hp=ZR.hp=hpMax();
  redPoner(st,RED_FIS,RED_FIS_B,m.yo);
  cam.yaw=m.yaw;cam.fx=st.x;cam.fy=st.y+1.3;cam.fz=st.z;
  PS.x=st.x;PS.y=st.y;PS.z=st.z;
  redMensaje("");
  $("invitar").hidden=false;
  startGame(continuar);
  estanqueEmpezar();
  MISR.resc=RESCV.p;MISR.zona=ZONV.p;MISR.pend=PENV.p;MISR.enca=ENCV.p;MISR.torre=AVZ.a;MISR.estanque=EV.e;MISR.conductor=CON.p;MISR.filtro=FIL.p;MISR.linea=LIN.p;MISR.senal=SEN.p;MISR.caceria=CAZ.p;
  if(m.noc)nocheVe(m.noc,true);
  redInfo();
}
function redInfo(){
  if(!enRed)return;
  const yo=red.jugadores.length<2?" · invita desde Ajustes ("+teclaVe("KeyT")+")":"";
  const el=$("redInfo");el.textContent="PARTIDA "+red.codigo+" · "+red.jugadores.length+"/"+red.max+yo;
  for(const j of red.jugadores){const i=document.createElement("i");i.style.setProperty("--c","#"+(HCOL[j.vocacion]??0x5a5c53).toString(16).padStart(6,"0"));el.append("\n",i,jugadorNombre(j)+" · "+vocNombre(j.vocacion,trajeOtro(j.traje|0))+(j.id===red.id?" (tú)":j.aus?" (reconectando)":""));}
}

/* ---- predicción ---- */
// jugando solo, la pausa detiene la partida (saqueando o en el alijo no: el mundo sigue). Se le avisa al servidor apenas cambia
function redPausa(){
  const pausa=red.jugadores.length===1&&(red.fuera||paused&&!inventario.sigue);
  if(pausa!==red.pausa&&red.ws&&red.ws.readyState===1){red.pausa=pausa;red.ws.send(JSON.stringify({t:"c",c:[],z:pausa?1:0}));ZR.reloj=null;}
  return red.pausa;
}
// cambió de pestaña, minimizó o pasó a otra ventana: solo, la partida se detiene y queda en Ajustes. Va aquí y no en el bucle porque con la página escondida el navegador no corre cuadros
function redFuera(si){
  if(red.fuera===si)return;red.fuera=si;if(!enRed||red.caida)return;
  if(si&&started&&red.jugadores.length===1&&!paused&&!st.inmovil&&!introCine())togglePanel();
  redPausa();
}
document.addEventListener("visibilitychange",()=>redFuera(document.hidden));
addEventListener("blur",()=>{if(window===top&&!document.hasFocus())redFuera(true);}); // en pantalla dividida cada mitad pierde el foco cuando la otra lo toma
addEventListener("focus",()=>redFuera(document.hidden));
// reemplaza en el bucle a la física de un jugador: arma un comando por paso, lo aplica al tiro y lo manda
function redCuadro(dt,inp){
  const jugando=started&&!paused,nuevos=[];
  if(red.caida)return;
  if(redPausa()){acc=0;pendSalto=pendDesliza=false;return;}
  acc+=dt;
  if(jugando){pendSalto=pendSalto||inp.jumpPressed;pendDesliza=pendDesliza||inp.slidePressed;}else pendSalto=pendDesliza=false;
  let n=0;
  while(acc>=FIX&&n<6){
    acc-=FIX;n++;
    if(red.pend.length>120)continue; // 2 s sin respuesta: se espera al servidor en vez de seguir adivinando
    PS.x=st.x;PS.y=st.y;PS.z=st.z;
    const B=RED_BOT;
    let b=FP?B.fp:0,ix=0,iz=0;
    if(jugando){ // en pausa, mapa o mochila la partida sigue: se mandan las teclas sueltas
      ix=clamp(Math.round(inp.ix*1000)/1000,-1,1);iz=clamp(Math.round(inp.iz*1000)/1000,-1,1);
      b|=(pendSalto?B.salto:0)|(inp.jumpHeld?B.saltoSost:0)|(pendDesliza?B.desliza:0)|(inp.slideHeld?B.deslizaSost:0)|(inp.sprintHeld?B.sprint:0)|(inp.sigilo?B.sigilo:0)|(inp.camina?B.camina:0);
    }
    if(red.reinicio)b|=B.reinicio;
    if(AR.rec)b|=B.recarga;
    if(ZR.mira>0){b|=B.apunta;ZR.mira-=FIX;}
    const c=[++red.seq,ix,iz,b,Math.round(cam.yaw*1e4)/1e4,red.usar];
    pendSalto=pendDesliza=false;
    const destino=red.usar>=PM_USO&&red.usar<PU_BASE?pmDestino(st,red.usar-PM_USO):red.usar&&red.usar<TREPA_SUBE?redDestino(red.usar):null;
    red.usar=0;red.reinicio=false;
    if(MISR.estanque)estanqueFlota(MISR.estanque,FIX);
    redPaso(red.jr,c,FIX);
    if(destino&&Math.hypot(st.x-destino[0],st.y-destino[1],st.z-destino[2])<1)tpVista(...destino);
    red.pend.push({c,f:redLeer(st,RED_FIS,RED_FIS_B),t:performance.now()});
    nuevos.push(c);
  }
  if(n===6)acc=0;
  if(nuevos.length&&red.ws&&red.ws.readyState===1)red.ws.send(JSON.stringify(redAdjuntar({t:"c",c:nuevos})));
  redEscena();
  const k=Math.exp(-12*dt);
  red.err.x*=k;red.err.y*=k;red.err.z*=k;
}
// n: la XP que me lleva el servidor. Se compara con la diferencia que había al entrar: si se movió, algo contó en un lado y no en el otro, y manda el servidor.
// Sin esto los dos niveles se separan de a poco, y al subir la vida se ve llena sin estarlo
function redXP(n){
  if(red.duelo||progAparte)return;
  const d=n-xpTotal();if(red.xpBase===undefined){red.xpBase=d;return;}
  const falta=Math.round(d-red.xpBase);if(!falta)return;
  red.med.xp.push(falta);
  if(falta>0){addXP(falta);st.hp=ZR.hp;return;}
  const p={lvl:1,xp:0};sumarXP(p,Math.max(0,xpTotal()+falta));prog.lvl=p.lvl;prog.xp=p.xp;trajeSuma(prog,falta);st.hp=ZR.hp;saveProg();
}
// llegó el estado del servidor: ¿coincide con lo que predije para ese mismo comando?
function redEstado(m){
  let visto=null;
  while(red.pend.length&&red.pend[0].c[0]<=m.a)visto=red.pend.shift();
  if(visto){const ms=performance.now()-visto.t;red.med.ida+=(ms-red.med.ida)*0.1;}
  red.med.mensajes++;
  const creia=visto?visto.f:red.base,y=m.y;
  red.base=y;
  redOtrosEstado(m);
  redEnemigosEstado(m);
  perrosRecibe(m);
  if(m.p)redPuertas(m.p);
  if(m.du)dueloEstado(m.du);
  redCaidas(m.c||[]);
  if(m.ar)armRecibe(m.ar);
  if(m.mi||m.me)redMisiones(m.mi||{},m.me||[]);
  if(m.n!==undefined)redXP(m.n); // al final: ya se sumó todo lo que venía en este mensaje
  if(creia.every((v,i)=>Math.abs(v-y[i])<(i<3?0.002:0.02)))return;
  const a={x:st.x,y:st.y,z:st.z},{sq,sqv,shake}=st,preso=st.agT>0;
  redPoner(st,RED_FIS,RED_FIS_B,y);
  efectosMudos=true;
  for(const p of red.pend){redPaso(red.jr,p.c,FIX);p.f=redLeer(st,RED_FIS,RED_FIS_B);}
  efectosMudos=false;
  Object.assign(st,{sq,sqv,shake});
  const dx=a.x-st.x,dy=a.y-st.y,dz=a.z-st.z,d=Math.hypot(dx,dy,dz);
  PS.x-=dx;PS.y-=dy;PS.z-=dz;
  if(d>(preso?7:3))red.err.x=red.err.y=red.err.z=0; // muy lejos (reaparición, ascensor rechazado): salto directo. En el puño del Ariete el brazo avanza 4 m entre dos mensajes: se suaviza
  else{red.err.x+=dx;red.err.y+=dy;red.err.z+=dz;}
  if(d>0.002){red.med.correcciones++;red.med.suma+=d;red.med.maxima=Math.max(red.med.maxima,d);}
}
// puertas que cambiaron, [número, estado, ...]. Lo que yo pedí y el servidor todavía no procesa se vuelve a aplicar encima
function redPuertas(L){
  for(let i=0;i<L.length;i+=2)puertaPoner(L[i],L[i+1]);
  efectosMudos=true;
  for(const p of red.pend)if(p.c[5]>=PU_BASE)puertaComando(st,p.c[5]);
  efectosMudos=false;
}
// E (signo 1) y Q (signo -1) en red: los ascensores viajan como parte del comando para que el servidor también los revise
function redUsarTecla(signo){
  const u=useCur;
  if(!u||(signo<0&&!u.alt))return;
  if(u.puerta){red.usar=u.cod;return;}
  if(u.pm!==undefined){if(signo>0&&pmDestino(st,u.pm))red.usar=PM_USO+u.pm;sfx("interact");return;}
  if(u.propia){(signo>0?u.fn:u.alt)();if(!u.mudo)sfx("interact");return;} // cada uno abre sus armarios de armas
  const n=signo*(USE.indexOf(u)+1);
  if(n&&redDestino(n))red.usar=n;
  sfx("interact");
}
