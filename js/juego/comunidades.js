/* Metrorunners · js/juego/comunidades.js — las comunidades se acuerdan de lo que hizo la sala (reglas). Números y frases: CONFIG.fama (js/config-comunidades.js).
   La memoria va con el alijo, así se comparte y se guarda: A.com = {t: s del día que corre, d: día, <id>: [fama, {causa: puntos de hoy}]}.
     nivel -1   enemigos: disparan al verte y mandan patrullas a buscarte
     nivel 0    no te conocen: de día avisan antes de disparar y se les puede hablar; de noche disparan, como siempre
     nivel 1    te reconocen: no disparan, cambian cosas y te levantan si caes al lado
     nivel 2    te ayudan: van a tus peleas, vienen a levantarte y te dan algo cada día
   Aparte está la ira (c.ira, hasta qué segundo): si los atacas pelean todos, sea cual sea la fama. Los heridos de la noche no disparan mientras no haya ira.
   Se engancha en humanos.js (a quién ven, qué hacen en calma, golpes) y en killEnemy. Los Topos no entran: los lleva su misión (topos.js). Las conversaciones con respuestas y las alianzas con los líderes, en dialogos.js.
   Corre igual jugando solo y en el servidor (dentro de redEnMundo). Lo que se ve está en comunidades-vista.js. Script clásico: el orden de carga importa. */
"use strict";
const FAMA=CONFIG.fama,COM_DIA=CONFIG.cielo.diaMinutos*60;
const COM_RED={ira:[]}; // en el navegador, con quiénes hay pelea ahora (lo manda el servidor)
const comGente=ci=>FAMA.gente[COMUNIDADES[ci]?.cfg.id]; // sus datos; undefined en Los Topos

/* ---- la memoria ---- */
function comGuardado(g){
  const num=(v,a,b)=>Number.isFinite(v)?clamp(v,a,b):0,r={t:num(g?.t,0,COM_DIA),d:Math.floor(num(g?.d,0,1e6))};
  for(const id in FAMA.gente){const [f,hoy]=Array.isArray(g?.[id])?g[id]:[],h={};for(const k of [...Object.keys(FAMA.gana),"regalo"])if(hoy?.[k]>0)h[k]=num(hoy[k],0,100);r[id]=[num(f,-100,100),h];}
  return dlgGuardado(r,g);
}
function comMemoria(){const A=redMundo?redMundo.alijo:typeof ciclo!=="undefined"?ciclo.alijo:null;return A?A.com||(A.com=comGuardado()):comGuardado();}
const comFama=ci=>comGente(ci)?comMemoria()[COMUNIDADES[ci].cfg.id][0]:0;
const comNivelDe=f=>f<=FAMA.enemigos?-1:f<FAMA.conocidos?0:f<FAMA.amigos?1:2;
const comNivel=ci=>comAliado(ci)?2:comNivelDe(comFama(ci)); // el aliado lo es hasta que se rompe (dialogos.js)
const comHoy=(ci,causa)=>comMemoria()[COMUNIDADES[ci].cfg.id][1][causa]||0;
// lo que les falta hoy: [cuál, {cosa: cantidad}]
function comPedido(ci){const L=comGente(ci).pide,i=(comMemoria().d+ci)%L.length;return [i,L[i]];}
function comRegalo(ci){const L=comGente(ci).regalo;return L[(comMemoria().d+ci)%L.length];}
function comAvisa(e){e={t:"com",...e};if(redMundo)redMundo.mis.ev.push(["ciclo",e]);else if(!SIN_DIBUJO)comSuceso(e);}
// suma o resta n por esa causa, con su tope del día. Devuelve cuánto cambió
function comSuma(ci,causa,n){
  if(!comGente(ci))return 0;
  const q=comMemoria()[COMUNIDADES[ci].cfg.id],antes=comNivelDe(q[0]),f=q[0];
  if(n>0){const tope=FAMA.topeDia[causa];if(tope)n=Math.min(n,tope-(q[1][causa]||0));if(n<=0)return 0;q[1][causa]=(q[1][causa]||0)+n;}
  q[0]=clamp(f+n,-100,100);
  const ya=comNivelDe(q[0]);if(ya!==antes)comAvisa({q:"nivel",ci,n:ya,sube:ya>antes});
  return q[0]-f;
}
// el día de juego: vuelven los topes y lo malo se olvida un poco. Se anota por minuto, para no mandar el alijo a cada rato
function comReloj(W,dt){
  if((W.comT=(W.comT||0)+dt)<60)return;
  W.comT-=60;const M=comMemoria();if((M.t+=60)<COM_DIA)return;
  M.t=0;M.d++;for(const id in FAMA.gente){const q=M[id];q[1]={};if(q[0]<0)q[0]=Math.min(0,q[0]+FAMA.olvido);}
}

/* ---- ¿están en paz? ---- */
const comIra=ci=>{if(enRed)return COM_RED.ira.includes(ci);const W=humW(),c=W.c[ci];return!!c&&c.ira>W.t;};
// heri: es uno de los heridos de la noche
function comPaz(ci,heri){
  if(!comGente(ci)||comIra(ci))return false;
  if(heri)return true;
  const n=comNivel(ci);return n>0||n===0&&NOC.k<0.5;
}
const comEnPaz=e=>!!e.hu&&comPaz(e.hu.ci,e.hu.heri);
const comFoto=hum=>hum?hum.c.filter(c=>c&&c.ira>hum.t).map(c=>c.ci):[];
const comJugador=o=>!!o&&!!o.st&&!o.npc;

/* ---- lo que dicen ---- j: solo para ese jugador · cada: s sin repetirlo */
function comDice(e,k,j=null,cada=0){
  const W=humW(),c=e?.hu?.c;if(!c)return;
  const D=c.dijo||(c.dijo={});if(cada&&W.t-(D[k]??-1e9)<cada)return;D[k]=W.t;
  comAvisa({q:"dice",k,i:Math.floor(W.t)%FAMA.dice[k].length,ci:e.hu.ci,de:e.hu.cuerpo,x:red2(e.x),z:red2(e.z),...(j?{j:j.id}:{})});
  ZA.voz(e,k==="ataca"||k==="agrede"||k==="traicion"?"contacto":"calma");
}

/* ---- golpes y muertes ---- */
function comEnoja(c){c.ira=humW().t+FAMA.ira;}
// j le pegó a e. false: se lo perdonan y no responden
function comGolpe(e,dmg,j){
  const h=e.hu,c=h.c;if(!c||!comGente(h.ci))return true;
  const T=humW().t,n=comNivel(h.ci),P=FAMA.pierde;
  if(!comPaz(h.ci,h.heri)){comEnoja(c);return true;} // ya estaban peleando
  if(n>0&&!h.heri){
    let p=c.perdon;if(!p||T-p.t>FAMA.descuido.cada){p=c.perdon={t:T,d:0};comSuma(h.ci,"descuido",-P.descuido);comDice(e,"cuidado",j);}
    if((p.d+=dmg/e.max)<=FAMA.descuido.vida&&dmg<e.hp)return false;
  }
  comEnoja(c);c.culpa=true;if(comAliado(h.ci))comRompe(h.ci);
  comDice(e,n>0?"traicion":"agrede");comSuma(h.ci,"golpe",-P.golpe-(n>0?P.traicion:0));
  return true;
}
// la llama killEnemy. Solo cuenta lo que mata un jugador
function comMuere(e,j){
  if(enRed||!comJugador(j))return;
  if(e.hu){const c=e.hu.c;if(c&&comGente(e.hu.ci)){comEnoja(c);if(comEsLider(e.hu))comCaeLider(e.hu.ci);comSuma(e.hu.ci,"muerte",-(c.culpa?FAMA.pierde.muerte:FAMA.pierde.defensa));}return;}
  const causa=e.isBoss?"jefe":e.grande?"grande":"pesadilla";
  for(const c of humW().c)if(c&&c.act&&comGente(c.ci)&&!(c.ira>humW().t)&&c.gr.some(g=>g.est==="combate"&&g.obj&&!comJugador(g.obj)&&(g.vivos||[]).some(q=>q.hp>0&&Math.hypot(q.x-e.x,q.z-e.z)<FAMA.ayudaCerca)))
    comSuma(c.ci,"pesadilla",FAMA.gana[causa]);
}

/* ---- cada comunidad despierta, cuatro veces por segundo ---- */
const comActivos=c=>c.gr.flatMap(g=>g.unica?[]:(g.vivos||[]).filter(e=>e.hp>0));
const comCerca=(L,s,r)=>{let b=null,m=r;for(const e of L){const d=Math.hypot(e.x-s.x,e.z-s.z);if(d<m&&Math.abs(e.y-s.y)<2.5){m=d;b=e;}}return b;};
function comSuelta(g){g.obj=null;g.est="calma";for(const e of g.vivos||[])Object.assign(e.hu,{visto:null,mo:null,cub:null});}
// una patrulla que no está peleando va corriendo a (x,z)
function comManda(c,x,z,r,T){
  let b=null,m=r;
  for(const g of c.gr){const e=g.tipo==="patrulla"&&!g.casa&&!g.corre&&(g.est==="calma"||g.est==="alerta")&&humVivoDe(g);if(!e)continue;const d=Math.hypot(e.x-x,e.z-z);if(d<m){m=d;b=g;}}
  if(!b)return null;
  b.est="alerta";b.ult={x,y:groundYAt(x,z),z};b.ultT=T+m/HU.vel.corre;b.radio=0;b.corre=true;return humVivoDe(b);
}
function comPaso(c,T,dt){
  if((c.paso=(c.paso||0)-dt)>0)return;const q=c.paso=0.25,ci=c.ci,C=COMUNIDADES[ci].cfg,n=comNivel(ci),paz=comPaz(ci);
  if(c.ira>T){if(c.gr.some(g=>g.est==="combate"&&comJugador(g.obj)&&T-g.ultT<0.5))c.ira=Math.max(c.ira,T+FAMA.ira/2);}
  else c.culpa=false;
  for(const g of c.gr)if(comJugador(g.obj)&&comPaz(ci,g.unica))comSuelta(g);
  const L=comActivos(c),av=c.av||(c.av=new Map());if(!L.length)return;
  for(const j of players){
    const s=j.st;if(s.pm)continue;
    if(j.caida){if(paz&&n>0&&j.caida.k!=="muerto")comAuxilio(c,j,L,n,T);continue;}
    if(jugadorFuera(j)||s.hp<=0)continue;
    if(n<0&&!(c.ira>T)){const B=FAMA.busca;if(T>=(c.buscaT||0)&&Math.hypot(s.x-C.x,s.z-C.z)<HU.activar&&comManda(c,s.x+Math.sin(T*3)*B.error,s.z+Math.cos(T*5)*B.error,B.r,T))c.buscaT=T+B.cada;}
    else if(n===0&&paz){let v=av.get(j.id);if(!v)av.set(j.id,v={visto:-1e9,corre:0,dentro:0});comDesconocido(c,j,L,v,T,q);}
    else if(n>1&&paz&&T>=(c.apoyoT||0)){
      const A=FAMA.apoyo;if(!enemies.some(o=>!o.hu&&o.hp>0&&o.prov>0&&o.obj===j&&Math.hypot(o.x-s.x,o.z-s.z)<A.junto))continue;
      const e=comManda(c,s.x,s.z,A.r,T);if(e){c.apoyoT=T+A.cada;comDice(e,"apoyo",j);}
    }
  }
}
// de día, alguien que no conocen: le hablan, le avisan y, si insiste, disparan
function comDesconocido(c,j,L,v,T,q){
  const U=FAMA.desconocido,s=j.st,C=COMUNIDADES[c.ci].cfg,e=comCerca(L,s,U.ve),d=e?Math.hypot(e.x-s.x,e.z-s.z):1e9,pelea=e&&e.hu.g.est==="combate";
  if(e&&!pelea&&(d<5||enemyCanSee(e,d,s))){if(T-v.visto>U.calla){comDice(e,"alto",j);e.hu.g.frena={j,T:T+U.apunta};}v.visto=T;}
  const hacia=e?((e.x-s.x)*(s.vx||0)+(e.z-s.z)*(s.vz||0))/(d||1):0;
  const sube=(k,si,[avisa,dispara],baja)=>{
    const antes=v[k];v[k]=si?antes+q:Math.max(0,antes-q*baja);
    if(antes<avisa&&v[k]>=avisa){comDice(e,k==="corre"?"corre":"adentro",j,2);e.hu.g.frena={j,T:T+U.apunta};}
    if(v[k]<dispara)return;
    v[k]=0;comDice(e,"ataca",j);comEnoja(c);humContacto(e,e.hu,j,T);
  };
  sube("corre",!!e&&!pelea&&T-v.visto<2&&d<U.cerca&&hacia>U.corre,U.corriendo,0.4);
  if(!(c.ira>T))sube("dentro",!!e&&!pelea&&T-v.visto<10&&d>U.junto&&Math.hypot(s.x-C.x,s.z-C.z)<C.r*U.dentro,U.adentro,1);
}
// m que tiene que caminar e hasta el caído
function comCamino(e,s){
  const L=navRuta(navDe(e.hu.ci),e.x,e.z,s.x,s.z);if(!L)return 1e6;
  let d=0,x=e.x,z=e.z;for(const p of L){d+=Math.hypot(p.x-x,p.z-z);x=p.x;z=p.z;}return d;
}
// alguien cayó: va el más cercano que no esté peleando
function comAuxilio(c,j,L,n,T){
  if(L.some(e=>e.hu.aux===j))return;
  const s=j.st,R=n>1?FAMA.levanta.amigos:FAMA.levanta.conocidos,A=L.filter(e=>e.hu.g.est!=="combate"&&!e.hu.aux&&Math.hypot(e.x-s.x,e.z-s.z)<=R).sort((a,b)=>Math.hypot(a.x-s.x,a.z-s.z)-Math.hypot(b.x-s.x,b.z-s.z)).slice(0,4);
  let e=null,m=1e9;for(const q of A){const l=comCamino(q,s);if(l<m){m=l;e=q;}} // por lo que hay que caminar, no en línea recta
  if(e){e.hu.aux=j;e.hu.auxT=T+60;}
}
// por qué lado del caído se agacha: el primero donde cabe. Si en 3 s no llega (un saco o un muro entre los dos), prueba el siguiente. a: por cuál parte
function comLado(e,h,j,a,T){
  const s=j.st,en=k=>[s.x-Math.sin(s.face+a+k*1.0472)*0.85,s.z-Math.cos(s.face+a+k*1.0472)*0.85];
  if(h.lad?.c!==j.caida)h.lad={c:j.caida,k:-1,T:-1};
  if(T>h.lad.T){h.lad.T=T+3;h.ruta=null;for(let i=0;i<6;i++){h.lad.k=(h.lad.k+1)%6;if(!eOverlap(e,...en(h.lad.k)))break;}}
  return en(h.lad.k);
}
// lo que hace e fuera de combate en vez de seguir su ronda. null: nada especial; si no, si va caminando
function comActua(e,h,dt,T){
  h.comAp=false;if(!comGente(h.ci))return null;
  if(h.soc)return socActua(e,h,dt,T);
  const paz=comPaz(h.ci,h.heri),n=comNivel(h.ci);
  if(h.aux){
    const j=h.aux,s=j.st;
    if(!paz||n<1||!players.includes(j)||!j.caida||j.caida.k==="muerto"||T>h.auxT)h.aux=null;
    else{
      const [x,z]=comLado(e,h,j,0,T);
      if(caidoDist(s,e.x,e.z)>1.1)return!humIr(e,h,x,z,HU.vel.corre,dt,T);
      j.caida.com=0.3;j.caida.comE=e;h.agacha=true;humMirarA(e,x,z,dt);return false; // el servidor cuenta el tiempo (redPasoCiclo)
    }
  }
  if(!paz)return null;
  const F=h.g.frena,R=n===0||h.heri?FAMA.para[0]:FAMA.para[1];let b=null,m=R;
  if(F&&T<F.T&&players.includes(F.j)&&!jugadorFuera(F.j)){b=F.j;h.comAp=!h.heri;}
  else for(const j of players){const s=j.st,d=Math.hypot(s.x-e.x,s.z-e.z);if(d<m&&Math.abs(s.y-e.y)<2.5&&!jugadorFuera(j)&&(n===0||Math.hypot(s.vx||0,s.vz||0)<3)){m=d;b=j;}}
  if(!b)return null;
  humMirarA(e,b.st.x,b.st.z,dt);return false;
}
// lo que tarda uno de ellos en levantar al caído c; 0 si no hay nadie. La llama redPasoCiclo en cada paso
function comLevanta(c,dt){if(!(c.com>0))return 0;c.com-=dt;return CAIDA_.revivir*FAMA.levanta.veces;}

/* ---- hablarles: ["com", acción, dato]. Lo que se entrega ya salió de la mochila de quien lo pide; si no se puede, vuelve ---- */
const comEnteros=(t,n)=>{const L=String(t).split(":").map(Number);return L.length===n&&L.every(v=>Number.isInteger(v)&&v>=0)?L:null;};
const comPuede=s=>!s.inmovil&&!s.pm&&s.hp>0;
const comQuien=(ci,s)=>{const c=humW().c[ci];return c&&comPuede(s)&&comPaz(ci)?comCerca(comActivos(c),s,FAMA.habla+2):null;}; // con holgura: caminan mientras se elige
function comUsar(j,accion,dato){
  if(dlgUsar(j,accion,dato))return;
  const s=j.st,da=(L,ci)=>{for(const id in L)if(ARMAS[id]&&j.arm){delete j.arm.g[id];delete j.arm.m[id];}comAvisa({q:"da",j:j.id,ci,L});},no=L=>comAvisa({q:"no",j:j.id,L});
  if(accion==="cura"){
    const e=enemies.find(o=>o.id===dato&&o.hu&&o.hu.heri&&o.hp>0),h=e&&e.hu;
    if(!h||h.sano||!comPuede(s)||!comPaz(h.ci,true)||Math.hypot(e.x-s.x,e.z-s.z)>FAMA.habla+2||Math.abs(e.y-s.y)>2.5){no({venda:1});return;}
    h.sano=true;e.hp=e.max;comSuma(h.ci,"cura",FAMA.gana.cura);comLid(h.ci).cura=h.cuerpo; // el líder se acuerda de quién fue
    comDice(e,(h.g.vivos||[]).every(q=>q.hu.sano)?"curados":"cura",j);return;
  }
  if(accion==="roba"){ // abrió la carga de los heridos sin haberlos ayudado
    const ev=nocW().ev,g=ev&&ev.id===dato&&ev.gente?ev.gente[0].gr[ev.gente[1]]:null,e=g&&(g.vivos||[]).find(q=>q.hp>0&&!q.hu.sano);
    if(!e||ev.robo||Math.hypot(ev.x-s.x,ev.z-s.z)>5||comIra(e.hu.ci))return;
    ev.robo=true;const c=e.hu.c;comEnoja(c);c.culpa=true;comDice(e,"roba");if(comAliado(c.ci))comRompe(c.ci);comSuma(c.ci,"robo",-FAMA.pierde.robo);humContacto(e,e.hu,j,humW().t);return;
  }
  const P=comEnteros(dato,accion==="regalo"?1:2),G=P&&comGente(P[0]);if(!G)return;
  const [ci,i]=P,e=comQuien(ci,s),n=comNivel(ci);
  if(accion==="ofrece"){
    const L=G.pide[i];if(!L)return;
    if(!e||comHoy(ci,"pedido")||comPedido(ci)[0]!==i){no(L);return;}
    comSuma(ci,"pedido",FAMA.gana.pedido);comDice(e,"gracias",j);
  }else if(accion==="cambia"){
    const q=G.cambia[i];if(!q)return;
    if(!e||n<(q.amigos?2:1)){no(q.por);return;}
    comSuma(ci,"cambio",FAMA.gana.cambio);da(q.da,ci);
  }else if(accion==="regalo"&&e&&n>1&&!comHoy(ci,"regalo")){
    comMemoria()[COMUNIDADES[ci].cfg.id][1].regalo=1;comDice(e,"toma",j);da(comRegalo(ci),ci);
  }
}
