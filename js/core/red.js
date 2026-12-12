/* Cyber-Vet · js/core/red.js — partida en red, lado del navegador: menú, conexión con el servidor (sim/partidas.js) y predicción.
   El jugador de este PC se mueve al instante (redPaso, sin esperar) y cada comando queda guardado con su resultado. Cuando el servidor
   contesta hasta qué comando aplicó, se comparan: si difieren, se parte del estado del servidor y se repiten los comandos que faltan.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const red={
  ws:null,id:0,codigo:"",vocacion:"",jugadores:[],max:0,ips:[],puerto:0,caida:false,
  seq:0,pend:[],base:null,usar:0,reinicio:false,Pmia:null,avisado:false,
  jr:{id:-1,local:false,st,cam:{yaw:0},fp:false}, // el jugador local tal como lo simula el servidor: mismo estado (st), cámara aparte
  err:{x:0,y:0,z:0},                            // corrección que falta mostrar: se reparte en unos cuadros para que no se note el salto
  med:{correcciones:0,maxima:0,suma:0,ida:0,mensajes:0} // medidas (las lee tests/red-navegadores.js)
};
const RED_LIBRES=["camDist","sens"]; // ajustes propios de cada uno; los demás cambian la física y los fija el servidor
function redMensaje(t){$("redMsg").textContent=t;}

/* ---- conexión ---- */
function redDireccion(texto){
  const h=texto.trim().replace(/^\w+:\/\//,"").replace(/\/.*$/,"");
  if(!/^[\w.-]+(:\d{1,5})?$/.test(h))return null;
  return /:\d+$/.test(h)?h:h+":3000";
}
function redConectar(modo,direccion,codigo,vocacion){
  if(red.ws)return;
  redMensaje("Conectando…");
  let ws;
  try{ws=new WebSocket("ws://"+direccion+"/red");}catch(e){redMensaje("Esa dirección no es válida.");return;}
  red.ws=ws;red.vocacion=vocacion;
  if(typeof vestirCuerpo==="function")vestirCuerpo(CUERPO,vocacion); // el cuerpo propio toma el traje de la vocación elegida
  const sinRespuesta=setTimeout(()=>{if(!enRed&&red.ws===ws&&ws.readyState===0)ws.close();},6000);
  ws.onopen=()=>{clearTimeout(sinRespuesta);ws.send(JSON.stringify({t:modo,v:RED_VERSION,vocacion,codigo,huella:redHuella()}));};
  ws.onmessage=e=>{
    const m=JSON.parse(e.data);
    if(m.t==="e"){if(enRed)redEstado(m);}
    else if(m.t==="preparando")redMensaje("Preparando el mapa de la partida, unos segundos…");
    else if(m.t==="error"){red.ws=null;redMensaje(m.texto);ws.onclose=null;ws.close();}
    else if(m.t==="dentro")redComenzar(m);
    else if(m.t==="lista"){red.jugadores=m.jugadores;redInfo();redOtrosLista(m.jugadores);}
  };
  ws.onclose=()=>{
    clearTimeout(sinRespuesta);
    red.ws=null;
    if(!enRed)redMensaje(modo==="crear"?"No hay servidor de partidas en este PC. Cierra la ventana de npm start si está abierta y vuelve a ejecutarlo.":"No encontré una partida en esa dirección. Revisa la IP y el firewall del anfitrión.");
    else{
      red.caida=true;
      $("redCaida").hidden=false;
      if(document.pointerLockElement)document.exitPointerLock();
    }
  };
}
function redComenzar(m){
  enRed=true;
  Object.assign(red,{id:m.id,codigo:m.codigo,max:m.max,ips:m.ips,puerto:m.puerto,base:m.yo});
  red.Pmia=Object.assign({},P);
  for(const k in P_DEF)if(!RED_LIBRES.includes(k)&&Number.isFinite(m.P[k])){
    P[k]=m.P[k];
    if(inputs[k]){inputs[k][0].value=P[k];inputs[k][1].textContent=P[k];inputs[k][0].disabled=true;}
  }
  for(const e of enemies.slice())removeEnemy(e);
  redPoner(st,RED_FIS,RED_FIS_B,m.yo);
  cam.yaw=m.yaw;cam.fx=st.x;cam.fy=st.y+1.3;cam.fz=st.z;
  PS.x=st.x;PS.y=st.y;PS.z=st.z;
  redMensaje("");
  startGame(false);
  redInfo();
}
function redInfo(){
  if(!enRed)return;
  const nombre=id=>VOCACIONES.find(v=>v.id===id)?.nombre||"";
  const yo=red.jugadores.length<2&&red.ips.length?" · únete con "+red.ips[0]+(red.puerto===3000?"":":"+red.puerto):"";
  $("redInfo").textContent="PARTIDA "+red.codigo+" · "+red.jugadores.length+"/"+red.max+yo+"\n"+
    red.jugadores.map(j=>"Jugador "+j.id+" · "+nombre(j.vocacion)+(j.id===red.id?" (tú)":"")).join("\n");
}

/* ---- predicción ---- */
// reemplaza en el bucle a la física de un jugador: arma un comando por paso, lo aplica al tiro y lo manda
function redCuadro(dt,inp){
  const jugando=started&&!paused,nuevos=[];
  if(red.caida)return;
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
      b|=(pendSalto?B.salto:0)|(inp.jumpHeld?B.saltoSost:0)|(pendDesliza?B.desliza:0)|(inp.slideHeld?B.deslizaSost:0)|(inp.sprintHeld?B.sprint:0);
    }
    if(red.reinicio)b|=B.reinicio;
    const c=[++red.seq,ix,iz,b,Math.round(cam.yaw*1e4)/1e4,red.usar];
    pendSalto=pendDesliza=false;
    const destino=red.usar?redDestino(red.usar):null;
    red.usar=0;red.reinicio=false;
    redPaso(red.jr,c,FIX);
    if(destino&&Math.hypot(st.x-destino[0],st.y-destino[1],st.z-destino[2])<1)tpVista(...destino);
    red.pend.push({c,f:redLeer(st,RED_FIS,RED_FIS_B),t:performance.now()});
    nuevos.push(c);
  }
  if(n===6)acc=0;
  if(nuevos.length&&red.ws&&red.ws.readyState===1)red.ws.send(JSON.stringify({t:"c",c:nuevos}));
  const k=Math.exp(-12*dt);
  red.err.x*=k;red.err.y*=k;red.err.z*=k;
  if(jugando&&!red.avisado&&(inp.s1||inp.s2||inp.s3||inp.s4)){red.avisado=true;toast("EN RED TODAVÍA NO HAY ENEMIGOS NI HABILIDADES","#ffe14a");}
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
  if(creia.every((v,i)=>Math.abs(v-y[i])<(i<3?0.002:0.02)))return;
  const a={x:st.x,y:st.y,z:st.z},{sq,sqv,shake}=st;
  redPoner(st,RED_FIS,RED_FIS_B,y);
  efectosMudos=true;
  for(const p of red.pend){redPaso(red.jr,p.c,FIX);p.f=redLeer(st,RED_FIS,RED_FIS_B);}
  efectosMudos=false;
  Object.assign(st,{sq,sqv,shake});
  const dx=a.x-st.x,dy=a.y-st.y,dz=a.z-st.z,d=Math.hypot(dx,dy,dz);
  PS.x-=dx;PS.y-=dy;PS.z-=dz;
  if(d>3)red.err.x=red.err.y=red.err.z=0; // muy lejos (reaparición, ascensor rechazado): salto directo
  else{red.err.x+=dx;red.err.y+=dy;red.err.z+=dz;}
  if(d>0.002){red.med.correcciones++;red.med.suma+=d;red.med.maxima=Math.max(red.med.maxima,d);}
}
// E (signo 1) y Q (signo -1) en red: los ascensores viajan como parte del comando para que el servidor también los revise
function redUsarTecla(signo){
  const u=useCur;
  if(!u||(signo<0&&!u.alt))return;
  if(u.sinRed){toast("EN RED EL REFUGIO TODAVÍA NO SE PUEDE VISITAR","#ffe14a");return;}
  const n=signo*(USE.indexOf(u)+1);
  if(n&&redDestino(n))red.usar=n;
  sfx("interact");
}

/* ---- menú ---- */
{
  const form=$("redForm"),ip=$("redIp"),cod=$("redCod"),voc=$("redVoc"),menu=$("menuInicio");
  let modo="crear",previo={};
  try{previo=JSON.parse(localStorage.getItem("cv_red")||"null")||{};}catch(e){}
  for(const v of VOCACIONES){
    const l=document.createElement("label"),r=document.createElement("input"),s=document.createElement("span");
    r.type="radio";r.name="vocacion";r.value=v.id;r.checked=v.id===(previo.vocacion||"atleta");
    s.textContent=v.nombre;l.className=v.id;l.append(r,s);voc.append(l);
  }
  // quien abrió el juego desde la dirección del anfitrión ya la tiene puesta
  const local=location.protocol==="file:"||/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  ip.value=local?previo.ip||"":location.host;
  const abrir=m=>{
    modo=m;
    $("redTitulo").textContent=m==="crear"?"CREAR PARTIDA EN RED LOCAL":"UNIRSE A UNA PARTIDA";
    $("redDatos").hidden=m==="crear";
    menu.hidden=true;form.hidden=false;redMensaje("");
    if(m==="unirse")ip.focus();
  };
  $("redCrear").addEventListener("click",()=>abrir("crear"));
  $("redUnirse").addEventListener("click",()=>abrir("unirse"));
  $("redVolver").addEventListener("click",()=>{
    if(red.ws){red.ws.onclose=null;red.ws.close();red.ws=null;}
    form.hidden=true;menu.hidden=false;
  });
  form.addEventListener("submit",e=>{
    e.preventDefault();
    const vocacion=voc.querySelector("input:checked")?.value||"atleta";
    const dir=modo==="crear"?(location.protocol==="file:"?"127.0.0.1:3000":location.host):redDireccion(ip.value);
    if(!dir){redMensaje("Escribe la dirección del anfitrión, por ejemplo 192.168.1.20");return;}
    try{localStorage.setItem("cv_red",JSON.stringify({vocacion,ip:modo==="unirse"?ip.value.trim():previo.ip}));}catch(x){}
    redConectar(modo,dir,modo==="unirse"?cod.value.trim():"",vocacion);
  });
  $("redRecargar").addEventListener("click",()=>location.reload());
}
