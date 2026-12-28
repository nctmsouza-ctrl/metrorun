/* Metrorunners · js/juego/piezas-pone.js — instalar una pieza en PM-01: su lugar espera marcado con cinta y su nombre, el que la lleva la baja hasta ahí con las manos (agachado si va en el
   suelo), y recién apoyada parte. Números en CONFIG.piezas.pone; la regla de dónde pararse, en pzDonde (piezas.js). Solo dibujo. Script clásico: va después de niveles-cosas.js. */
"use strict";
const PZP={va:[],marcas:{},halo:null}; // va: {id, K: quién la baja, B: su bulto, yo, o: el compañero, P: dónde queda, C: sus tiempos, t, da: ¿ya está apoyada?, suelo: la deja en el piso, sube: la levanta (las dos, en piezas-alza.js)}
const pzpDe=q=>PZP.va.find(q);
// en el suelo o en alto: hay que agacharse para dejarla
const pzpBajo=id=>{const D=PZA_.lista[id];return !D.cuelga&&D.puesta[1]-pzDonde(id).y<0.3;};
const pzAgacha=()=>!!pzpDe(v=>v.yo&&v.bajo&&(v.sube?v.t>0&&v.t<v.C.toma+v.C.sube*0.55:v.t<v.C.baja+0.15));
// la pieza ya está en su lugar: lo que cuenta para dibujarla puesta
const pzpLista=id=>!!ciclo.alijo.pz?.[id]&&!pzpDe(v=>v.id===id&&!v.da);
function pzpMesa(g,D){ // sobre lo que va, si no hay banco: está desde antes que la pieza
  const mat=pcMat(0x8f979b,0.5,0.55),fierro=(w,h,d,x,y,z)=>pcPone(g,new THREE.BoxGeometry(w,h,d),mat,x,y,z);
  if(D.mesa){fierro(0.72,0.03,0.52,0,-0.015,0);fierro(0.66,0.02,0.46,0,-D.mesa+0.2,0);for(const x of[-0.33,0.33])for(const z of[-0.23,0.23])fierro(0.03,D.mesa,0.03,x,-D.mesa/2,z);}
  if(D.cuelga)fierro(0.04,D.cuelga,0.04,-0.17,0.49+D.cuelga/2,0);
}
// cinta azul de pintor en las cuatro esquinas de lo que ocupa, y una tira con el nombre. La lámpara lo lleva colgando de su fierro
function pzpMarca(id,D){
  const g=new THREE.Group(),n=D.nombre.split(" ").slice(0,D.nombre.startsWith("LÁMPARA")||D.nombre.startsWith("CAJA")?9:1).join(" ").toLowerCase(),L=Math.min(0.5,0.09+n.length*0.028),tira=pcCara(Math.round(L*900),72,(c,w,h)=>{
    c.fillStyle="#e9dcb4";c.fillRect(0,0,w,h);for(let i=0;i<40;i++){c.fillStyle=i%2?"rgba(255,248,220,.16)":"rgba(120,96,52,.13)";c.fillRect((i*97)%w,0,2+i%4,h);}
    c.textAlign="center";pcLetra(c,n,w/2,52,48,"#1f2a4a",undefined,w-24);}),cinta=pcMat(0x6aa6d8,0.8),liso=(w,h,x,y,z,m,gira=0)=>{const o=pcPone(g,new THREE.PlaneGeometry(w,h),m,x,y,z,-Math.PI/2);o.rotation.z=gira;o.castShadow=false;};
  tira.side=THREE.DoubleSide;pzpMesa(g,D);
  if(D.cuelga){const o=pcPone(g,new THREE.PlaneGeometry(L,0.08),tira,-0.17,0.43,0);o.rotation.set(0,0,-0.12);const p=pcPone(g,new THREE.TorusGeometry(0.035,0.006,8,18,Math.PI*1.3),pcMat(0x8f979b,0.45,0.6),-0.17,0.475,0);p.rotation.z=2.6;return g;}
  const m="prop_"+D.prop,G=hasModel(m)?muebleGLB(m)[0]:null;if(G&&!G.boundingBox)G.computeBoundingBox();
  const b=G?.boundingBox,y=D.cinta||0.004,x0=(b?b.min.x:-0.3)-0.02,x1=(b?b.max.x:0.3)+0.02,z0=(b?b.min.z:-0.2)-0.02,z1=(b?b.max.z:0.2)+0.02,l=0.15,a=0.04;
  [[x0,z0,1,1],[x1,z0,-1,1],[x0,z1,1,-1],[x1,z1,-1,-1]].forEach(([x,z,sx,sz],i)=>{liso(l,a,x+sx*l/2,y,z,cinta,(i-1.5)*0.03);liso(a,l,x,y+0.0006,z+sz*l/2,cinta,(1.5-i)*0.035);});
  liso(L,0.08,(x0+x1)/2,y+0.0012,z1-0.07,tira,0.03);
  return g;
}
function pzpInstalar(){ // una vez (la llama piezasInstalar)
  for(const id in PZA_.lista){const D=PZA_.lista[id],g=PZP.marcas[id]=pzpMarca(id,D),[x,y,z,r]=D.puesta;juntarGrupo(g,[],true);g.position.set(x,y,z);g.rotation.y=r;g.visible=false;escenas.metroScene.add(g);}
  PZP.halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffb040,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0.55,fog:false}));PZP.halo.visible=false;escenas.metroScene.add(PZP.halo);
}
// el servidor (o la partida) ya la dio por instalada: el que la llevaba la baja. Al que no está en PM-01 no se le muestra
function pzPone(id,e){
  const o=e.mio?null:otros.get(e.j),K=e.mio?CUERPO:o?.K,B=e.mio?pzMio(id).tp:o?.piezas?.[id];
  if(!B||K.bulto!==B||escenas.current!=="metro-pm01")return false;
  for(const v of PZP.va.filter(v=>v.B===B))pzpFin(v); // la instaló antes de terminar de levantarla
  const C=PZA_.pone,D=PZA_.lista[id],[x,y,z,g]=D.puesta,q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),g+Math.PI),p=new THREE.Vector3(x,y+D.baja,z),v={id,K,B,o,P:[x,y,z],C,yo:!!e.mio,bajo:pzpBajo(id),echa:D.cuelga?0:pzpBajo(id)?C.echa[1]:C.echa[0],t:0,da:false,pm:true};
  for(const b of v.yo?[B,pzMio(id).fp]:[B])Object.assign(b,{donde:p.clone(),hacia:q,baja:0});
  PZV.puestas[id].userData.prende?.(false);PZP.va.push(v);return true;
}
function pzpFin(v){
  if(v.espera)pzpLibre(v);
  for(const b of v.yo?[v.B,pzMio(v.id).fp]:[v.B]){b.donde=b.hacia=null;b.baja=b.echa=0;b.w=undefined;b.suelta=false;b.malla.visible=true;}
  if(!v.sube&&v.K.bulto===v.B){v.B.malla.parent?.remove(v.B.malla);cargarBulto(v.K,null);}
  PZP.va.splice(PZP.va.indexOf(v),1);if(v.suelo||v.sube)return;const f=PZV.puestas[v.id].userData.prende;if(f){f(true);const [x,y,z]=PZA_.lista[v.id].puesta;sfxEn("interact",{x,y,z},20);} // recién sola, parte
}
// lo que sigue en las manos aunque la regla ya no lo cuente. fp: primera persona, solo hasta que toca su lugar
const pzpBulto=o=>pzpDe(v=>v.o===o)?.B||null;
const pzpMio=()=>pzpDe(v=>v.yo);
const pzpFP=()=>{const v=pzpMio();return v&&!v.da&&!v.sube?pzMio(v.id).fp:null;};
// en primera persona la vista se va con el cuerpo, que se echa encima: si no, los brazos no llegan y se les ve el hombro cortado. [x, z] en m
const _pzpOjo=[0,0];
function pzpOjo(){
  const v=pzpMio();_pzpOjo[0]=_pzpOjo[1]=0;if(!v)return _pzpOjo;
  const [x,,z]=v.P,d=Math.hypot(x-st.x,z-st.z)||1,C=PZA_.pone,w=v.sube?pzpEcha(v):v.da?1-suave((v.t-v.C.baja)/v.C.suelta):suave(v.t/v.C.baja),k=clamp(d-C.ojo[0],0,C.ojo[1])*w/d;
  _pzpOjo[0]=(x-st.x)*k;_pzpOjo[1]=(z-st.z)*k;return _pzpOjo;
}
// un cuadro (la llama updTraidas, antes de repartir los bultos)
function updPone(dt){
  const A=ciclo.alijo,p=ZONV.p,lleva=pzLleva(players[0]);
  for(const v of [...PZP.va]){
    if(v.o&&!otros.has(v.o.id)||v.yo&&(st.inmovil||enMetro(players[0])!==v.pm)||v.K.bulto!==v.B){if(!v.nuevo||v.K.bulto){pzpFin(v);continue;}}
    const C=v.C;if(v.sube){pzpSube(v,dt);continue;}
    v.t+=dt*(v.suelo?pzpPrisa(v):1);const [x,y,z]=v.P,u=suave(v.t/C.baja);
    if(v.yo&&Math.hypot(st.vx,st.vz)<1)st.face+=giroCorto(Math.atan2(-(x-st.x),-(z-st.z))-st.face)*Math.min(1,12*dt);
    if(!v.da){for(const b of v.yo?[v.B,pzMio(v.id).fp]:[v.B])b.baja=u;
      v.B.echa=v.echa*u;
      if(v.t>=C.baja){v.da=true;cargaSuelta(v.K,v.pm?escenas.metroScene:scene);v.B.malla.visible=false;v.B.baja=0;sfxEn("clava",{x,y,z},20);}}
    else v.B.echa=v.echa*(1-suave((v.t-C.baja)/C.suelta));
    if(v.t>=C.baja+C.suelta)pzpFin(v);
  }
  for(const id in PZP.marcas){
    const z=PZ_ZONA[id],i=ZON_.misiones[z].findIndex(M=>M.pasos.some(s=>s.pieza===id)),M=ZON_.misiones[z][i],g=PZP.marcas[id];
    g.visible=!pzpLista(id)&&(zonaNivel(A,z)===i||!!pzpDe(v=>v.id===id))&&!!A.gente?.includes(M.de);
  }
  const id=lleva&&PZ_ZONA[pzId(lleva)]?pzId(lleva):null,h=PZP.halo;h.visible=!!id&&enMetro(players[0]);
  if(h.visible){const [x,y,z]=PZA_.lista[id].puesta;h.position.set(x,y+(PZA_.lista[id].cuelga?0.35:0.14),z);h.scale.setScalar(1);}
}
