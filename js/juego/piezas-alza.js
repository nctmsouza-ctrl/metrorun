/* Metrorunners · js/juego/piezas-alza.js — levantar un bulto y dejarlo en el suelo, con las manos: se camina hasta él, el cuerpo se agacha, las manos lo toman y recién ahí sube; al soltarlo,
   baja hasta el piso delante de los pies. Vale para las piezas, el cajón de los pendientes y el bidón de los encargos, propios y de un compañero. Mira cuándo cambia lo que lleva cada uno,
   así no depende de quién avisó. Usa la lista PZP.va de piezas-pone.js. Números en CONFIG.piezas.alza. Solo dibujo. Script clásico: va después de piezas-pone.js. */
"use strict";
const PZL={de:new Map(),sitio:{},quiere:false,dice:null}; // de: lo que llevaba cada uno (null: yo) · sitio: dónde estaba apoyado cada bulto en el cuadro de antes · quiere: ¿el jugador se está moviendo? · dice: el aviso que espera a que termine el gesto
const _pzlV=new THREE.Vector3();
// dónde está apoyado un bulto ahora: {x,y,z,g: su giro,pm}, o null si nadie lo ve apoyado
function pzpSitio(id){
  const de=(q,g)=>({x:q.x,y:q.y,z:q.z,g:g||0,pm:!!q.pm});
  if(id===EV_RODETE.id){const o=!EV.on||!EV.p?null:EV.e.fase?EV.p.puesto:estanqueRodete(EV.e)?EV.p.rodete:null;if(!o)return null;const s=de(o.getWorldPosition(_pzlV));return EV.e.fase?{...s,y:s.y-0.05,z:s.z+0.05,de:Math.PI}:{...s,de:Math.PI/2};} // en el fondo de la piscina B, acostado; en la bomba, de canto (de: cuánto gira hacia allá)
  if(id===ZAP_.id)return zapataSitio();
  if(PZA_.lista[id]){const z=pzPaso(ZONV.p)?ZONV.p.z:null;if(!z||z.id!==id||z.e===1)return null;const q=PZA_.lista[id].lugares[z.l];return z.e?de(z,z.g):de(q,q.giro);}
  const q=pendDe(id);
  if(q){const p=PENV.p,c=PENV.g[id]?.deja.c;if(p.id!==id)return null;if(p.f===1)return p.k?.e===2?de(p.k,p.k.g):null;return c&&c.visible?de(c.getWorldPosition(_pzlV),(q.deja.giro||0)+c.rotation.y):null;}
  const o=Object.keys(ENC_.lista).find(k=>ENC_.lista[k].some(e=>e.id===id)),k=o&&ENCV.p[o]?.k,e=encPorId(id);
  return !k||k.e===1||k.e===undefined?null:k.e?de(k,k.g):de(e.deja,e.deja.giro);
}
// un cuadro: anota dónde está lo que se puede levantar, para saber de dónde salió cuando ya esté en las manos
function pzpAnota(){
  const z=pzPaso(ZONV.p)?ZONV.p.z:null,L=[z?.id,PENV.p.id];for(const o in ENC_.lista)for(const q of ENC_.lista[o])if(q.peso)L.push(q.id);
  if(EV.on)L.push(EV_RODETE.id);if(CON.p.fase===CON_FASE.refugio)L.push(ZAP_.id);
  for(const id of L)if(id){const s=pzpSitio(id);if(s)PZL.sitio[id]=s;}
}
// en el suelo, todavía en las manos del que la está dejando
const pzpAire=id=>!!pzpDe(v=>v.suelo&&v.id===id&&!v.da);
// lo mío suena cuando de verdad lo tomo o toca el piso, no al apretar la tecla
const pzpSuena=e=>!!e.mio&&!st.inmovil&&["levanta","deja","suelta","toma"].includes(e.t);
// o: el compañero, o null si soy yo. D: lo que lleva ahora (pzLleva). Si cambió, empieza a levantarlo o a dejarlo
function pzpCambia(o,D){
  const id=D&&D!==HER_.peso?pzId(D):null,k=o?.id??null,era=PZL.de.get(k);if(era===undefined){PZL.de.set(k,id);return;}if(era===id)return;
  PZL.de.set(k,id);const K=o?o.K:CUERPO,s=o?o.st||o:st,C=PZA_.alza;
  for(const v of PZP.va.filter(v=>v.o===(o||null)&&(v.suelo||v.sube)))pzpFin(v);
  const q=id?PZL.sitio[id]:era&&!D&&!s.inmovil?pzpSitio(era):null,cual=id||era;if(!q||!K)return;
  const x=o?o.K.player.position.x:st.x,y=o?o.K.player.position.y:st.y,z=o?o.K.player.position.z:st.z,pm=enMetro(players[0]);
  if(q.pm!==pm&&!(q.pm===undefined)||Math.hypot(q.x-x,q.z-z)>2.6||Math.abs(q.y-y)>1.6)return;
  const M=o?(o.piezas||(o.piezas={})):null,B=o?M[cual]||(M[cual]=pzMano(cual)):pzMio(cual).tp;if(!id&&K.bulto!==B)return;
  const bajo=q.y-y<0.3,v={id:cual,K,B,o:o||null,P:[q.x,q.y,q.z],C:{...C,sube:C.sube*(1+pzFicha(cual).kg*C.kilo)},yo:!o,bajo,echa:bajo?PZA_.pone.echa[1]:PZA_.pone.echa[0],t:0,esp:0,da:false,pm,[id?"sube":"suelo"]:true,nuevo:!!id};
  const p=new THREE.Vector3(q.x,q.y+pzFicha(cual).baja,q.z),h=q.de?new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),q.de):new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),q.g+(PZA_.lista[cual]||cual===ZAP_.id?Math.PI:0));
  for(const b of v.yo?[B,pzMio(cual).fp]:[B])Object.assign(b,{donde:p.clone(),hacia:h,baja:id?1:0,w:id?0:undefined,suelta:false,asaBaja:q.de===Math.PI/2?pzFicha(cual).piso:null});
  if(id){v.espera=true;(pm?escenas.metroScene:scene).add(B.malla);B.malla.position.copy(p);B.malla.quaternion.copy(h);K.toma=true;armaGuarda(K);} // sigue en el suelo hasta que el arma está guardada
  PZP.va.push(v);
}
// ¿ya guardó el arma? En primera persona baja de la vista; en tercera la mano la cuelga
const pzpGuardada=v=>v.yo&&FP&&fpArma.g?fpArma.guarda>=1:!v.K.cambio||v.K.cambio.t>=ACC_.cambio.guarda;
// el aviso sale cuando el bulto ya está en las manos o en el piso, no al apretar la tecla
const pzpDice=(t,col)=>{PZL.dice=[t,col];};
function pzpAvisa(){const v=pzpMio();if(PZL.dice&&!(v&&(v.sube?v.t<v.C.toma:!v.da))){toast(...PZL.dice,true);PZL.dice=null;}}
function pzpLibre(v){v.espera=v.K.toma=false;v.B.malla.parent?.remove(v.B.malla);}

// si se va caminando, no se queda pegado al gesto
const pzpPrisa=v=>(v.yo?PZL.quiere:Math.hypot(v.o.st?.vx||0,v.o.st?.vz||0)>2.5)?PZA_.alza.prisa:1;
// cuánto está echado encima: baja mientras las manos llegan y se endereza con el bulto
const pzpEcha=v=>v.t<v.C.toma?suave(v.t/v.C.toma):1-suave((v.t-v.C.toma)/v.C.sube)**2; // el tronco se endereza después que las piernas
const pzpLejos=v=>Math.hypot(v.P[0]-st.x,v.P[2]-st.z)>v.C.llega&&v.esp<v.C.camina&&!PZL.quiere;
function pzpSube(v,dt){
  const C=v.C,antes=v.t,[x,y,z]=v.P;v.ag=(v.ag||0)+dt;if(v.K.bulto===v.B)v.nuevo=false;
  if(v.yo&&(!PZL.quiere||v.t<C.toma)&&v.t<C.toma+C.sube*0.5)st.face+=giroCorto(Math.atan2(-(x-st.x),-(z-st.z))-st.face)*Math.min(1,12*dt);
  if(v.yo&&!v.t&&pzpLejos(v)){v.esp+=dt;return;}
  if(v.espera){if(!pzpGuardada(v)&&v.ag<C.camina+0.4)return;pzpLibre(v);return;}
  v.t+=dt*pzpPrisa(v);const w=suave(v.t/C.toma),b=1-suave((v.t-C.toma)/C.sube);
  for(const q of v.yo?[v.B,pzMio(v.id).fp]:[v.B]){q.w=w;q.baja=v.t<C.toma?1:b;}
  v.B.echa=v.echa*pzpEcha(v);if(antes<C.toma&&v.t>=C.toma)sfxEn("clang",{x,y,z},20);
  if(v.t>=C.toma+C.sube)pzpFin(v);
}
// lo que falta para llegar se camina solo; si el jugador se mueve, manda él (la llama readInput)
function pzpGuia(inp){
  PZL.quiere=Math.hypot(inp.ix,inp.iz)>0.1||inp.jumpPressed;const v=pzpDe(q=>q.yo&&q.sube&&!q.t);if(!v||PZL.quiere||!pzpLejos(v))return;
  const dx=v.P[0]-st.x,dz=v.P[2]-st.z,l=Math.hypot(dx,dz)||1,s=Math.sin(cam.yaw),c=Math.cos(cam.yaw);inp.ix=(dx*c-dz*s)/l;inp.iz=(-dx*s-dz*c)/l;
}
