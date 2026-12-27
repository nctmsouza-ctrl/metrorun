/* Metrorunners · js/juego/rescates-maquinas-vista.js — las máquinas de Nacho en pantalla: el generador que se oye desde la rampa, los dos tableros con su luz, la puerta corrediza
   de la cámara de frío y lo que golpea adentro. Cuando él corta la corriente se apaga todo y queda el silencio. Reglas en rescates-maquinas.js.
   Solo navegador. Script clásico: va después de rescates-vista.js. */
"use strict";
const RMV={g:null,hoja:null,tab:{},luz:[],son:null,k:0,gen:1,golpe:0,presas:0,tCerro:0}; // k: cuánto está corrida la puerta (1: cerrada) · gen: cuánto gira el generador (0: parado)
const maqQ=()=>RESCV.p.q.mecanico,maqViva=()=>RESCV.p.on&&maqQ().f<=RESC_FASE.ola; // el generador anda hasta que él lo corta
const maqPunto=(a,b,h=1.1)=>{const [x,z]=msMer(a,b);return{x,y:MSU.F+h,z};};
function maqHace(id){
  if(enRed){misionPide("resc","maquina",id);return;}
  const r=rescUsar(RESCV.p,players[0],"maquina",id);if(r)rescSuceso({...r,mio:true});
}
function maqInstalar(){ // la llama rescInstalar
  if(!RESCV.p.on&&!MAIPU_REAL_ON)return;
  for(const id of RMQ_IDS){
    const C=RMQ_.lista[id],P=maqPunto(...C.boton),u={mano:maqPunto(C.boton[0],C.boton[1]+0.17,1.24),x:P.x,y:MSU.F,z:P.z,r:RMQ_.r,height:2.4,propia:true,mision:true,txt:"",
      si:()=>{if(!ciclo.on||red.duelo||st.pm||!maqLugar(maqQ(),id))return false;const M=maqQ().maq;
        u.txt=id==="frio"&&M.en==="frio"?"CERRAR LA PUERTA · "+Math.ceil(M.t)+" S":M.en===id?C.nombre+" SUENAN · "+Math.ceil(M.t)+" S":M.enf[id]>0?C.nombre+" · ESPERA "+Math.ceil(M.enf[id])+" S":"PRENDER "+C.nombre;return true;},
      fn:()=>maqHace(id)};
    USE.push(u);
  }
}
/* ---- lo que se ve ---- */
function maqArma(){
  const G=RMV.g=new THREE.Group(),F=MSU.F,m=(c,o)=>new THREE.MeshStandardMaterial({color:c,roughness:0.6,metalness:0.4,...o}),caja=(p,w,h,d,mt)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mt);o.position.copy(p);o.rotation.y=-MER.ang;o.castShadow=o.receiveShadow=true;G.add(o);return o;};
  // la hoja de la cámara: panel blanco con su manilla, colgada del riel por fuera
  const H=RMV.hoja=new THREE.Group(),en=(w,h,d,x,y,z,mt)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mt);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;H.add(o);};
  const bl=m(0xb4b9b6,{roughness:0.5,metalness:0.15}),fi=m(0x6a7072,{metalness:0.7});
  en(1.72,2.2,0.09,0,1.12,0,bl);for(const y of [0.12,2.12])en(1.72,0.12,0.11,0,y,0,fi);for(const x of [-0.8,0.8])en(0.1,2.2,0.11,x,1.12,0,fi);en(0.06,0.5,0.09,-0.62,1.1,-0.09,m(0xa83a2c));for(const x of [-0.6,0.6])en(0.1,0.16,0.05,x,2.27,0,fi);
  H.rotation.y=-MER.ang;G.add(H);
  // los tableros: caja gris, botón y foco. Verde: se puede · ámbar: suena · rojo: descansa
  for(const id of RMQ_IDS){
    const [a,b]=RMQ_.lista[id].boton,p=maqPunto(a,b+0.3,1.3);caja(new THREE.Vector3(p.x,p.y,p.z),0.36,0.5,0.14,m(0x565c5a));
    const q=maqPunto(a,b+0.21,1.24),bt=caja(new THREE.Vector3(q.x,q.y,q.z),0.12,0.12,0.06,m(0xa83a2c));const f=maqPunto(a,b+0.2,1.45),foco=new THREE.Mesh(new THREE.SphereGeometry(0.035,12,8),new THREE.MeshBasicMaterial({color:0x30ff70})),h=glow(0x30ff70,0.6,0.6,0.7);
    foco.position.set(f.x,f.y,f.z);h.position.set(f.x,f.y,f.z);G.add(foco,h);RMV.tab[id]={foco,h,bt};
  }
  // las ampolletas que alimenta el generador: dos en la sala de máquinas, una en la cámara y una sobre cada tablero
  for(const [a,b,h,col,k] of [[77,53,2.7,0xffd9a0,3.4],[69.8,47.4,2.5,0xffd9a0,3],[16.5,53,2.6,0xcfe6ff,2.8],[60,47.4,2.5,0xffd9a0,2.4],[17.6,47.4,2.5,0xffd9a0,2.6]]){
    const p=maqPunto(a,b,h),L={x:p.x,y:p.y-0.15,z:p.z,col,k,k0:k,in:true,off:true},o=new THREE.Mesh(new THREE.SphereGeometry(0.05,12,8),new THREE.MeshBasicMaterial({color:col})),hl=glow(col,0.7,0.7,0.4),c=new THREE.Mesh(new THREE.CylinderGeometry(0.006,0.006,MSU.T-p.y,5),m(0x17191a));
    o.position.set(p.x,p.y,p.z);hl.position.copy(o.position);c.position.set(p.x,(p.y+MSU.T)/2,p.z);G.add(o,hl,c);LS.push(L);RMV.luz.push({L,o,hl,col:new THREE.Color(col)});
  }
  scene.add(G);
}
/* ---- lo que se oye ---- un motor por máquina: dos dientes de sierra graves y aire, cada uno desde su lugar */
const RMV_MOTOR={gen:{f:47,lp:520,v:0.11,r:17,p:[72,53]},bombas:{f:71,lp:900,v:0.17,r:22,p:[57.8,55.6]},frio:{f:58,lp:640,v:0.17,r:22,p:[16.6,56.5]}};
function maqSuena(dt,cerca){
  if(!AC||!AUD_FONDO||!AC.createStereoPanner)return;
  if(!RMV.son){if(!cerca)return;RMV.son={};
    for(const k in RMV_MOTOR){const C=RMV_MOTOR[k],S=RMV.son[k]={g:AC.createGain(),lp:AC.createBiquadFilter(),pan:AC.createStereoPanner(),o:[],p:maqPunto(...C.p)};S.g.gain.value=0;S.lp.type="lowpass";S.lp.frequency.value=C.lp;S.lp.connect(S.g);S.g.connect(S.pan);S.pan.connect(AUD_FONDO);
      for(const [n,v] of [[1,0.5],[1.018,0.4],[0.5,0.45],[3.02,0.12]]){const o=AC.createOscillator(),q=AC.createGain();o.type="sawtooth";o.frequency.value=C.f*n;q.gain.value=v;o.connect(q);q.connect(S.lp);o.start();S.o.push([o,n]);}
      if(AUD_NOISE){const r=AC.createBufferSource(),q=AC.createGain();r.buffer=AUD_NOISE;r.loop=true;q.gain.value=0.35;r.connect(q);q.connect(S.lp);r.start();}}}
  const t=AC.currentTime,M=maqQ().maq;
  for(const k in RMV_MOTOR){
    const C=RMV_MOTOR[k],S=RMV.son[k],on=k==="gen"?RMV.gen:M.en===k?1:0,dx=S.p.x-camera.position.x,dz=S.p.z-camera.position.z,d=Math.hypot(dx,dz,(S.p.y-camera.position.y)*2);
    S.on=(S.on||0)+(on-(S.on||0))*Math.min(1,dt*(on>(S.on||0)?2.2:1.4));const carga=k==="gen"&&M.en?0.86:1; // con una máquina prendida, el generador se queja
    for(const [o,n] of S.o)o.frequency.setTargetAtTime(Math.max(8,C.f*n*carga*(0.35+0.65*S.on)*(1+0.012*Math.sin(t*5.3+n))),t,0.08);
    S.g.gain.setTargetAtTime(cerca&&!paused&&!AUD_MUTED?C.v*S.on/(1+Math.pow(d/C.r,2)):0,t,0.1);S.pan.pan.setTargetAtTime(d>0.5?clamp((dx*Math.cos(cam.yaw)-dz*Math.sin(cam.yaw))/d,-1,1)*0.7:0,t,0.08);
  }
}
/* ---- lo que pasó ---- true si el suceso era de las máquinas */
function maqSuceso(e){
  const C=RMQ_.lista[e.id],M=maqQ().maq,oye=(k,p,v)=>{const q=maqPunto(...p),n=v*clamp(1.2-Math.hypot(st.x-q.x,st.z-q.z)/70,0,1);if(n>0.03)sfx(k,{v:n,en:q});};
  if(e.t==="maqprende"){oye("interact",C.boton,1);oye("compuerta",C.ruido,0.5);if(e.mio||!enRed)toast(e.id==="frio"?"SUENA LA CÁMARA · CUANDO ENTREN, CIERRA":"SUENAN LAS BOMBAS · VAN PARA ALLÁ","#ffe2a8",true);return true;}
  if(e.t==="maqno"){if(e.mio||!enRed||misMio(e.j)===0)toast(e.id==="gente"?maqEsta(maqQ(),st.x,st.y,st.z)?"ESTÁS ADENTRO · SAL PRIMERO":"HAY ALGUIEN DE LOS TUYOS ADENTRO":e.id==="vacia"?"TODAVÍA NO ENTRA NINGUNA":"SE RECALENTÓ · ESPERA UN POCO","#ffb347",true);return true;}
  if(e.t==="maqcierra"){oye("compuerta",[16.2,49],1);toast(e.n===1?"UNA QUEDÓ ENCERRADA":e.n+" QUEDARON ENCERRADAS","#9dffc9",true);if(!enRed||e.xp)addXP(e.xp||RSC_.xpPresa*e.n);st.shake=Math.max(st.shake||0,Math.hypot(st.x-maqPunto(16.2,49).x,st.z-maqPunto(16.2,49).z)<6?0.25:0);return true;}
  return e.t==="maqcalla";
}
/* ---- un cuadro ---- lo llama updRescates */
function updMaquinas(dt){
  const q=maqQ(),M=q.maq,cerca=!st.pm&&escenas.current==="superficie"&&Math.hypot(st.x-350,st.z+262)<95;
  if(!enRed)maqCaja(RESCV.p);maqSuena(dt,cerca);
  if(!RMV.g){if(!cerca)return;maqArma();RMV.k=M.cerro?1:0;RMV.gen=maqViva()?1:0;}
  const ve=cerca&&st.y<4;RMV.g.visible=ve;
  // al cortarlo no se apaga de golpe: tose, baja y se queda callado
  RMV.gen=clamp(RMV.gen+(maqViva()?dt*0.8:-dt*0.42),0,1);
  const t=performance.now()/1000,g=RMV.gen,tos=g>0&&g<1?0.55+0.45*Math.sin(t*31)*Math.sin(t*11):M.en?0.8+0.12*Math.sin(t*13)*Math.sin(t*3.7):1;
  for(const {L,o,hl,col} of RMV.luz){const v=g*tos;L.off=!ve||v<0.03;L.k=L.k0*v;o.material.color.copy(col).multiplyScalar(0.06+0.94*v);hl.visible=v>0.05;hl.material.opacity=0.4*v;}
  if(!ve)return;
  const quiere=M.cerro?1:0;RMV.k+=clamp(quiere-RMV.k,-dt*1.2,dt*2.6);const s=suave(RMV.k),p=maqPunto(lerp(14.5,16.2,s),48.87,0);RMV.hoja.position.set(p.x,p.y,p.z);
  for(const id of RMQ_IDS){
    const T=RMV.tab[id],viva=g>0.5&&!(id==="frio"&&M.cerro),c=M.en===id?(t%0.5<0.3?0xffb030:0x4a3000):M.enf[id]>0?0xff3a22:0x30ff70;
    T.foco.material.color.setHex(viva?c:0x101412);T.h.visible=viva&&q.f===RESC_FASE.ola;T.h.material.color.setHex(c);
  }
  // las que quedaron adentro golpean la puerta, cada vez menos: se van quedando quietas
  if(M.cerro){RMV.tCerro+=dt;const r=RMV.tCerro/RMQ_.golpes;
    if(r<1&&(RMV.golpe-=dt)<=0&&RMV.k>0.95){RMV.golpe=(0.35+Math.random()*1.1)*(1+r*4);const w=maqPunto(16.2,49,1.2),d=Math.hypot(st.x-w.x,st.z-w.z),v=(1-r*0.7)*clamp(1.1-d/40,0,1);if(v>0.03)audDesde(w,()=>{_noiseBurst(0.16,210,"lowpass",0.9,0.34*v,70);tone(88,44,0.2,"triangle",0.2*v);});RMV.empuja=0.03;}
    RMV.empuja=Math.max(0,(RMV.empuja||0)-dt*0.2);RMV.hoja.position.z-=RMV.empuja;
  }else RMV.tCerro=0;
}
