/* Metrorunners · js/juego/pendientes-modos-vista.js — lo que se ve y se oye mientras se cumple un pendiente: el panel (qué hacer ahora y cómo va), los avisos de cada modo y sus sonidos,
   que salen siempre de algo que está ahí: el teléfono, la puerta que él golpea, la que cuenta, la cinta. Las reglas están en pendientes-modos.js.
   Solo navegador. Script clásico: va después de pendientes-vista.js. */
"use strict";
const PMV={nuevo:0,t:0,n:-1,el:document.createElement("div")}; // nuevo: s que el panel se queda a la vista tras recogerlo · t: s para el próximo sonido · n: el último número que contó
PMV.el.id="pendModo";PMV.el.className="votoSala";PMV.el.hidden=true;PMV.el.innerHTML="<h3></h3><div><i></i></div><p><b></b><span></span></p><small></small>";stage.append(PMV.el);
const [pmTit,pmBarra,pmQue,pmVa,pmNota]=["h3","i","b","span","small"].map(q=>PMV.el.querySelector(q));
const pmCerca=(s,r)=>Math.hypot(st.x-s.x,st.z-s.z)<r&&Math.abs(st.y-s.y)<5;
const pmMin=t=>Math.floor(t/60)+":"+String(Math.floor(t%60)).padStart(2,"0");
// con todo junto o marcado, el cuadro se va: la orden que sigue la dice ahora-vista.js
// lo que dice el panel: [parte de la barra (0 a 1), qué se mide, cómo va, qué hacer, ¿a la vista?]
const PM_DICE={
  ronda:(k,q)=>[k.n/4,"Ronda",zmCero(k.n,4),k.n>3?"Firma la salida en la caseta":k.n===3?"Vuelve a revisar el punto 2, como hacía él":"Ve al punto de ronda "+(k.n+1)+" y márcalo con E",k.n<4],
  suena:k=>k.r?[k.u,"Teléfono","Está sonando","Quédate quieto para cortarlo",true]:[0,"Teléfono","Callado","Cuando suene, quédate quieto",false],
  cuenta:k=>k.v===1?[Math.min(1,k.n/5),"Rosa","Contando: "+Math.max(1,k.n),"Avanza ahora, está de espaldas",true]:k.v===2?[1,"Rosa","Te está mirando","No te muevas",true]:[0,"Rosa",k.v===3?"Se dio cuenta":"Cuenta en el jardín",k.v===3?"Déjale la lista en la mesita":"Avanza solo mientras cuenta",k.v===3],
  silencio:(k,q)=>k.v===2?[1,"Velorio","Despertaron","Ponle el reloj igual",pmCerca(q.iba,25)]:[k.r,"Velorio",k.r>0.05?"Te están oyendo":"Nadie te oye",st.sigilo?"Llega a la banca y deja el reloj":"Agáchate y llega a la banca, al fondo",!!k.v&&pmCerca(q.iba,25)],
  carga:(k,q,p)=>[0,"El cajón",k.e===2?"Está en el suelo":k.j===0?"Lo llevas tú":"Lo lleva "+misNombre(k.j),k.e===2?"Levántalo y sigue":k.j===0?tabRuta(st,q.iba,"Suéltalo para disparar","Déjalo en la mesa"):tabRuta(st,q.iba,"Cuídalo","Cuídalo hasta la mesa"),true],
  limpio:(k,q,p)=>[1-k.m/3,"Vestido",k.m?k.m+(k.m>1?" manchas de 3":" mancha de 3"):"Limpio",tabRuta(st,q.iba,p.j===0?"Que no te peguen":"Que no le peguen a quien lo lleva","Déjalo en la silla, junto al maniquí"),true],
  cual:(k,q)=>[0,"Espejos",k.no?.length?"Descartados: "+k.no.length:"Uno es el suyo","Busca la marca que dejó la foto",pmCerca(q.iba,22)],
  oido:(k,q)=>{const d=Math.hypot(st.x-q.iba.x,st.z-q.iba.z);return k.v===2?[1,"Raúl","Dejó de golpear","Deja la carta en esa puerta",pmCerca(q.iba,40)]:[clamp(1-d/60,0,1),"Golpes",d<14?"Es aquí":d<30?"Se oyen cerca":"Se oyen lejos",d<14?"Deja la carta sin tocarlo a él":"Camina hacia donde suenan más fuerte",!!k.v&&d<75];},
  junta:k=>{const n=Object.keys(k.h||{}).length;return[n/4,"Fajos",zmCero(n,4),n<4?"Búscalos en el suelo del mall chico":"Lleva la caja a la bóveda del banco",n<4];},
  arma:(k,q)=>[k.v,"Cuna",Math.floor(k.v*100)+" %",k.u?"El ruido las llama. Suelta E para parar":k.v?"En silencio no vienen. Mantén E para seguir":"Mantén E para armarla",pmCerca(q.iba,18)],
  escucha:(k,q)=>[k.t/PMO_.escucha.dura,"La cinta",k.r>0?"No la oyen, por los tiros":k.c?k.c===1?"Una se paró a escuchar":k.c+" se pararon a escuchar":"Está leyendo",pmCerca(q.iba,PMO_.escucha.r)?"No dispares y quédate cerca":"Se detuvo: vuelve al lado",!!k.on],
  carrera:(k,q)=>k.t>0?[k.t/PMO_.carrera.seg,"Tiempo",pmMin(k.t),tabRuta(st,q.iba,"Corre","Déjalo en la camilla"),true]:[0,"Tiempo","Se acabó",tabRuta(st,q.iba,"Llévalo igual","Déjalo en la camilla"),true]
};
const PM_AVISO={ // sonido, qué dice y tono
  marca:e=>["clang",e.n>3?"RONDA COMPLETA · FIRMA EN LA CASETA":"PUNTO "+(e.i+1)+" MARCADO"],
  suena:()=>[null,"SUENA EL TELÉFONO · QUÉDATE QUIETO","#ffb347"],corta:()=>["interact"],sonoEntero:()=>[null,"SONÓ ENTERO · VIENEN","#ff5060"],
  teVio:()=>[null,"SE DIO CUENTA","#ff5060"],despiertan:()=>[null,"SE DESPERTÓ EL VELORIO","#ff5060"],
  levanta:e=>["clang",e.mio?"LLEVAS EL CAJÓN · E PARA SOLTARLO":""],deja:e=>["clava",e.mio?"DEJASTE EL CAJÓN EN EL SUELO":"EL CAJÓN QUEDÓ EN EL SUELO","#ffb347"],
  llegan:()=>[null,"VIENEN POR EL CAMINO","#ffb347"],mancha:e=>[null,"SE MANCHÓ EL VESTIDO · "+e.n+" DE 3","#ffb347"],arruina:()=>["clava","SE ARRUINÓ · HAY OTRO EN LA LAVANDERÍA","#ff5060"],
  noEra:()=>["clava","ESE NO ERA · EL SUYO TIENE LA MARCA DE LA FOTO","#ffb347"],interrumpe:()=>[null,"LO INTERRUMPIERON","#ff5060"],
  fajo:e=>["recoge",e.n<e.de?"FAJO "+e.n+" DE "+e.de:"ESTÁ TODO · A LA BÓVEDA DEL BANCO"],pone:()=>["interact","EMPEZÓ LA CINTA · QUÉDATE CERCA"],rompe:()=>[null,"LOS TIROS TAPARON LA CINTA","#ffb347"],tarde:()=>[null,"SE ACABÓ EL TIEMPO · LLÉVALO IGUAL","#ffb347"]
};
const pmPuerta=e=>audDesde(e,()=>{for(let i=0;i<3;i++)audLuego(()=>{_noiseBurst(0.09,240,"lowpass",1.1,0.42,90);tone(118,74,0.11,"sine",0.16);},i*290);});
function pmSuceso(e,q){
  if(e.t==="golpea"){if(!st.pm&&pmCerca(e,PMO_.oido.oye)){pmPuerta(e);puff(e.x,e.y,e.z,2,0xb8ad96,0.5,0.5);}return;}
  if(e.t==="mira"||e.t==="cuenta"){PMV.n=-1;if(e.t==="mira")audDesde(q.iba,()=>{_noiseBurst(0.16,900,"bandpass",1.2,0.14,380);tone(150,96,0.35,"sawtooth",0.035);});return;}
  const a=PM_AVISO[e.t]?.(e);if(!a)return;
  if(a[0]&&!pzpSuena(e))sfx(a[0]);if(a[1]&&!st.pm)(e.mio&&(e.t==="levanta"||e.t==="deja")?pzpDice:toast)(a[1],a[2]||"#83ffd7",true);
}
// sonidos que se repiten mientras dura cada cosa. Devuelve cada cuántos segundos
function pmSuena(q,k,p){
  const s=q.iba,yo=p.j===0,m=q.modo;
  if(m==="suena"&&k.r){const a=yo?1:0.35;for(let i=0;i<2;i++)audLuego(()=>{tone(880,880,0.16,"triangle",0.07*a);tone(1108,1108,0.16,"triangle",0.05*a);},i*210);return 1.4;}
  if(m==="silencio"&&yo){tone(2300,1900,0.02,"square",0.008);return 1;} // el reloj, en el bolsillo
  if(m==="arma"&&k.u){audDesde({x:s.x,y:s.y+0.6,z:s.z},()=>sfx("clava",{v:0.4}));return 0.55+Math.random()*0.25;}
  if(m==="escucha"&&k.on&&pmCerca(s,30)){audDesde({x:s.x,y:s.y+0.6,z:s.z},()=>{const f=[210,235,190,250][Math.random()*4|0];tone(f,f*0.9,0.13,"triangle",0.045);_noiseBurst(0.12,1100+Math.random()*900,"bandpass",2.4,0.035,900);});return Math.random()<0.16?0.6:0.15+Math.random()*0.09;} // alguien lee, sin que se entienda
  if(m==="carrera"&&k.t>0&&yo){tone(960,960,0.06,"sine",0.03);return k.t<20?0.5:k.t<50?1:2;}
  return 0.2;
}
// un cuadro (lo llama updPend)
function updPendModo(dt,p,q){
  const M=PENV.mano;if(M&&(paused||useCur!==M||!(keys.KeyE||gpPrev[12]))){PENV.mano=null;pendHace("suelta");} // al soltar la tecla, o al alejarse, se avisa
  const k=q&&p.f===1&&p.id===q.id&&p.k||null;if(!paused&&PMV.nuevo>0)PMV.nuevo-=dt;
  const d=k&&PM_DICE[q.modo](k,q,p),va=!!d&&!st.pm&&!red.duelo&&!enMetro(players[0])&&(d[4]||PMV.nuevo>0)&&ZMV.el.hidden;
  if(PMV.el.hidden===va)PMV.el.hidden=!va;
  if(va){wT(pmTit,q.nombre);wS(pmBarra,"width",pct(clamp(d[0],0,1)*100));wT(pmQue,d[1]);wT(pmVa,d[2]);wT(pmNota,d[3]);}
  if(!k||paused||st.pm)return;
  if(q.modo==="cuenta"&&k.v===1&&k.n!==PMV.n){PMV.n=k.n;if(k.n)audDesde({x:q.iba.x,y:q.iba.y+1.4,z:q.iba.z},()=>{tone(230-k.n%3*18,205,0.2,"triangle",0.06);_noiseBurst(0.14,1300,"bandpass",2,0.03,900);});}
  if((PMV.t-=dt)<0)PMV.t=pmSuena(q,k,p);
}
