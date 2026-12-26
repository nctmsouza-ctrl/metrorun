/* Metrorunners · js/juego/rescates-maquinas.js — las máquinas del rescate de Nacho, en el subterráneo del Mercado (rescates.js). Las Pesadillas van donde hay ruido:
     bombas  se prenden un rato y las que estaban lejos de todos se van a golpearlas. Se pueden volver a prender
     frio    lo mismo, pero en la cámara de frío: con ellas adentro se cierra la puerta y no salen más. Se cierra una sola vez
   El generador da para una sola: prender una apaga la otra. La que tiene a alguien encima, o recién recibió un golpe, no se distrae.
   Aquí no hay pantalla ni sonido: corre igual jugando solo y en el servidor. Lo que se ve, en rescates-maquinas-vista.js; números y lugares, en CONFIG.rescates.quienes.mecanico.maq
   (metros del mercado, msMer). Script clásico: va antes de rescates.js. */
"use strict";
const RMQ_=CONFIG.rescates.quienes.mecanico.maq,RMQ_IDS=Object.keys(RMQ_.lista);
// en: la que suena, o "" · t: s que le quedan · enf: s para poder prender cada una de nuevo · cerro: la cámara ya está cerrada · presas: cuántas quedaron adentro
const maqNueva=()=>({en:"",t:0,enf:{bombas:0,frio:0},cerro:false,presas:0});
// lo que persiguen mientras suena: tiene la forma de un jugador, como el perro (combate.js: e.perT). Pegarle no le hace nada
let _maqPx=null;
function maqPresas(){
  if(!_maqPx){_maqPx={};for(const id of RMQ_IDS){const [x,z]=msMer(...RMQ_.lista[id].ruido);_maqPx[id]={id:0,esPerro:true,maquina:id,st:{...nuevoEstado(),x,y:MSU.F,z,hp:1,invuln:1e9,onGround:true}};}}
  return _maqPx;
}
const maqEsta=(q,x,y,z)=>{if(y>-2.5)return false;const [a,b]=msLocal(x,z),C=RMQ_.camara;return a>C[0]&&a<C[2]&&b>C[1]&&b<C[3];}; // ¿está dentro de la cámara de frío?
function maqLugar(q,id){
  if(typeof id!=="string"||!Object.hasOwn(RMQ_.lista,id)||q.f!==RESC_FASE.ola||id==="frio"&&q.maq.cerro)return null;
  const [x,z]=msMer(...RMQ_.lista[id].boton);return{x,y:MSU.F,z,r:RMQ_.r};
}
// j ya está al lado. Prende, o cierra la puerta si la cámara está sonando
function maqUsar(q,j,id){
  const M=q.maq,o="mecanico";
  if(id==="frio"&&M.en==="frio"){
    const L=enemies.filter(e=>e.hp>0&&!e.isBoss&&maqEsta(q,e.x,e.y,e.z));
    if(players.some(k=>rescVale(k)&&maqEsta(q,k.st.x,k.st.y,k.st.z)))return{t:"maqno",j,o,id:"gente"};
    if(!L.length)return{t:"maqno",j,o,id:"vacia"};
    for(const e of L)removeEnemy(e); // detrás de la puerta ya no las ve nadie: quedan los golpes
    M.cerro=true;M.presas=L.length;maqApaga(q);return{t:"maqcierra",j,o,n:L.length};
  }
  if(M.en===id)return null;
  if(M.enf[id]>0)return{t:"maqno",j,o,id:"fria"};
  if(M.en)maqApaga(q);
  M.en=id;M.t=RMQ_.lista[id].dura;return{t:"maqprende",j,o,id};
}
function maqSuelta(e){e.perT=0;e.perro=null;e.obj=null;}
function maqApaga(q){
  const M=q.maq;if(M.en)M.enf[M.en]=RMQ_.lista[M.en].cada;M.en="";M.t=0;
  for(const e of enemies)if(e.perT>0&&e.perro&&e.perro.maquina)maqSuelta(e);
}
function maqPaso(q,dt,js,ev){
  const M=q.maq;for(const id of RMQ_IDS)M.enf[id]=Math.max(0,M.enf[id]-dt);
  if(!M.en)return;
  if((M.t-=dt)<=0||q.f!==RESC_FASE.ola){const id=M.en;maqApaga(q);ev.push({t:"maqcalla",o:"mecanico",id});return;}
  const px=maqPresas()[M.en];
  for(const e of q.ola){
    if(e.hp<(e.maqHp??e.hp))e.maqNo=RMQ_.pica;
    e.maqHp=e.hp;e.maqNo=Math.max(0,(e.maqNo||0)-dt);
    const suya=e.perT>0&&e.perro&&e.perro.maquina,cerca=js.some(j=>rescVale(j)&&Math.abs(j.st.y-e.y)<3&&Math.hypot(j.st.x-e.x,j.st.z-e.z)<(suya?RMQ_.suelta:RMQ_.junto)&&!tapado(j.st.x,j.st.y+1.2,j.st.z,e.x,e.y+1.2,e.z));
    if(e.maqNo||cerca||e.stun>0){if(suya)maqSuelta(e);continue;}
    if(suya&&e.perro===px){e.prov=Math.max(e.prov,3);continue;}
    if(e.perT>0&&!suya||e.y>-3&&Math.hypot(e.x-px.st.x,e.z-px.st.z)>RMQ_.oye)continue; // la tiene un perro, o todavía viene muy lejos
    e.perT=1;e.perro=px;e.ret=false;e.prov=e.alert=Math.max(e.prov,3);if(e.pes&&e.pes.tac)tacSuelta(e);
  }
}
// la puerta de la cámara es la misma para todas las salas: antes de simular una se pone como ella la tiene (igual que los derrumbes del túnel)
function maqCaja(p){const b=MSU.puerta;if(!b)return;const y=p&&p.on&&p.q.mecanico.maq.cerro?MSU.F:-60;b.y0=y;b.y1=y+2.25;}
// por la red: [cuál suena (0: ninguna), s que le quedan, s para prender cada una, cerrada, presas]
const maqFoto=M=>[RMQ_IDS.indexOf(M.en)+1,Math.ceil(M.t),...RMQ_IDS.map(id=>Math.ceil(M.enf[id])),M.cerro?1:0,M.presas];
function maqLee(M,[en,t,b,f,cerro,presas]){Object.assign(M,{en:RMQ_IDS[en-1]||"",t,cerro:!!cerro,presas});M.enf.bombas=b;M.enf.frio=f;}
