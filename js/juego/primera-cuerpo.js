/* Metrorunners · js/juego/primera-cuerpo.js — tu cuerpo en primera persona: piernas, traje y sombra propios.
   Es el mismo cuerpo de la tercera persona (CUERPO), con la misma animación, visto desde sus ojos:
   - lo que se ve es una copia de su malla sin cabeza ni brazos (los brazos son los de la vista, personajes-agarre.js), cerrada a la altura del cuello;
   - el cuerpo entero, con su arma, queda en la capa CAPA_SOMBRA: la cámara no lo dibuja y el sol sí (sombras.js), así que la sombra es la de siempre;
   - el tronco mira a donde mira la cámara y se echa atrás lo justo para que el pecho nunca quede delante del ojo;
   - quieto, los pies quedan clavados donde pisaron y dan un paso cuando el cuerpo ya giró de más.
   Solo dibujo: no toca física, puntería ni red. Números en CONFIG.primera.cuerpo.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa (va después de personajes-anim.js). */
"use strict";
const FPC_=CONFIG.primera.cuerpo;
// on: manda la primera persona · src, vista: mallas del cuerpo y sus copias · capa: qué se mandó a la capa de la sombra · atras, pecho: cuánto van corridos el cuerpo y, además, el pecho (m) · quieta: s sin mover la vista
const FPC={on:false,src:[],vista:[],capa:new Map(),n:0,atras:0,pecho:0,quieta:0,yaw:0,pie:[{},{}]};
const FPC_QUITA=/^(sh|el|wr|d|esc)[LR]|^(head|hair|pack|ant|arcoE)$/,_fpGeo=new WeakMap();
// la malla sin brazos, cabeza ni mochila. Lo que pasa del cuello se junta en el centro: queda como una tapa, y al mirar abajo no se ve el cuerpo hueco
function fpCorta(g0){
  const g=g0.userData.lodG?g0.userData.lodG[0]:g0;let q=_fpGeo.get(g);if(q)return q;
  const H=g.userData.huesos,I=g.index.array,S=g.attributes.skinIndex,W=g.attributes.skinWeight,P=g.attributes.position.clone(),N=g.attributes.normal.clone(),n=P.count,fin=g.userData.extras?.cristal??I.length;
  const malo=H.map(h=>FPC_QUITA.test(h)),va=new Uint8Array(n),y0=FPC_.corte,y1=PR.ORI.neck[1]+0.03;
  for(let i=0;i<n;i++){let w=0,t=1e-9;for(let k=0;k<4;k++){const p=W.getComponent(i,k);t+=p;if(malo[S.getComponent(i,k)])w+=p;}va[i]=w/t>0.5?0:1;}
  const o=[];for(let i=0;i<fin;i+=3){const a=I[i],b=I[i+1],c=I[i+2];if(va[a]&&va[b]&&va[c]&&Math.min(P.getY(a),P.getY(b),P.getY(c))<y1+0.05)o.push(a,b,c);}
  for(const i of new Set(o)){const y=P.getY(i);if(y<=y0)continue;const k=1-clamp((y-y0)/(y1-y0),0,1);P.setXYZ(i,P.getX(i)*k,y0+0.012*(1-k),P.getZ(i)*k);N.setXYZ(i,N.getX(i)*k,1,N.getZ(i)*k);}
  q=new THREE.BufferGeometry();for(const k in g.attributes)if(k!=="cvAlto")q.setAttribute(k,g.attributes[k]);
  q.setAttribute("position",P);q.setAttribute("normal",N);q.setIndex(new THREE.BufferAttribute(new (n>65535?Uint32Array:Uint16Array)(o),1));q.userData={huesos:H};
  _fpGeo.set(g,q);return q;
}
const fpPielMat=m=>Array.isArray(m.material)?m.material[0]:m.material;
function fpArma3(){ // rehace las copias cuando cambia el traje o la vocación
  const L=CUERPO.piel.filter(m=>m.isSkinnedMesh);
  if(L.length!==FPC.src.length||L.some((m,i)=>m!==FPC.src[i])){
    for(const v of FPC.vista)v.parent?.remove(v);
    FPC.src=L;FPC.vista=L.map(m=>{const v=new THREE.SkinnedMesh(fpCorta(m.geometry),fpPielMat(m));v.bind(m.skeleton,m.bindMatrix);v.frustumCulled=false;v.castShadow=false;v.receiveShadow=true;v.userData.fpVista=true;player.add(v);return v;});
  }
  FPC.vista.forEach((v,i)=>{v.material=fpPielMat(FPC.src[i]);}); // el color del traje se cambia sin rehacer la malla
}
// todo lo que cuelga del cuerpo y no es de la vista (brazos, arma, bulto, adornos) pasa a la capa de la sombra, y vuelve apenas deja de colgar
function fpCapas(on){
  FPC.n++;
  if(on)player.traverse(o=>{if(o.userData.fpVista||!(o.isMesh||o.isSprite||o.isLine||o.isPoints))return;if(!FPC.capa.has(o))o.layers.set(CAPA_SOMBRA);FPC.capa.set(o,FPC.n);});
  for(const [o,n] of FPC.capa)if(n!==FPC.n){o.layers.set(0);FPC.capa.delete(o);}
}
/* antes de animar: hacia dónde mira el tronco. Devuelve el giro que se le presta a st.face, o null si manda el de siempre (caído, trepando) */
function fpAntes(dt){
  const on=FPC.on=(FP||!!AR.mira)&&!introCine()&&started;CUERPO.flipG.position.z=CUERPO.spine.position.z=CUERPO.chest.position.z=0;
  if(!on||st.inmovil||st.trepa!=null){FPC.pie[0].ok=FPC.pie[1].ok=false;return null;}
  FPC.quieta=Math.abs(giroCorto(cam.yaw-FPC.yaw))<0.4*dt?FPC.quieta+dt:0;FPC.yaw=cam.yaw;
  return cam.yaw;
}
const _fpP=new THREE.Vector3();
/* después de animar: cuánto se echa atrás el cuerpo. Se mide el frente real del pecho, del vientre y de la cadera de este traje en esta postura */
function fpDespues(dt){
  const K=CUERPO,on=FPC.on;fpCapas(on);
  if(!on){if(FPC.vista.length)for(const v of FPC.vista)v.visible=false;FPC.atras=FPC.pecho=0;return;}
  const suelto=st.inmovil||st.trepa!=null;fpArma3();
  for(const v of FPC.vista)v.visible=!suelto&&!AR.mira&&!!K.traje;
  if(suelto)return;
  K.flipG.rotation.set(0,0,0); // la voltereta no se ve desde adentro: la vista no gira
  player.updateMatrixWorld(true);
  const T=K.torso,sx=-Math.sin(cam.yaw),sz=-Math.cos(cam.yaw),ojo=IP.y+fpEye,e=K.alto||1;
  // cuánto pasa del ojo lo más adelantado del tronco a esas alturas: lo alto tiene que quedar detrás; lo bajo puede llegar justo debajo
  const pasa=L=>{let m=0;if(T)for(const y of L){const j=clamp(Math.floor((y-T.y0)/T.dy),0,T.n-1);_fpP.set(0,y,-T.zf[j]).applyMatrix4(K.chest.matrixWorld);
    m=Math.max(m,(_fpP.x-IP.x)*sx+(_fpP.z-IP.z)*sz-lerp(-FPC_.margen,FPC_.vientre,suave((ojo-_fpP.y-0.3)/0.3)));}return m;};
  const mira=suave(clamp((cam.pitch-0.35)/0.9,0,1))*FPC_.cuello,va=(n,q)=>{FPC[n]+=(q-FPC[n])*(1-Math.exp(-(q>FPC[n]?18:7)*dt));};
  va("atras",Math.min(pasa(FPC_.bajo)+mira,FPC_.tope));va("pecho",clamp(pasa(FPC_.alto)+mira-FPC.atras,0,FPC_.arquea));
  K.flipG.position.z=FPC.atras/e;K.spine.position.z=FPC.pecho*0.4/e;K.chest.position.z=FPC.pecho*0.6/e; // el pecho se arquea hacia atrás: así las piernas quedan casi bajo el ojo y se ven
}
/* pie i (0 izquierdo) de quien está quieto: p es dónde le tocaría estar, en el marco del cuerpo; lo cambia por donde de verdad pisó y devuelve cuánto quedó girado */
function fpPlanta(K,i,p,dt){
  if(K!==CUERPO||!FPC.on)return 0;
  p.z-=FPC_.pies;const F=FPC.pie[i],O=FPC.pie[1-i],G=FPC_.paso,P=K.player.position,y=K.player.rotation.y,e=K.alto||1,c=Math.cos(y),s=Math.sin(y),o=FPC.atras/e,nx=P.x+(p.x*c+(p.z+o)*s)*e,nz=P.z+((p.z+o)*c-p.x*s)*e;
  if(!F.ok||Math.hypot(F.x-nx,F.z-nz)>0.8)Object.assign(F,{ok:true,x:nx,z:nz,y,t:1,err:0});
  if(F.t<1){F.t=Math.min(1,F.t+dt/G.dura);const u=suave(F.t);F.x=lerp(F.x0,nx,u);F.z=lerp(F.z0,nz,u);F.y=F.y0+giroCorto(y-F.y0)*u;p.y+=G.alza*Math.sin(Math.PI*F.t);}
  else{
    F.err=Math.max(Math.abs(giroCorto(F.y-y))/G.giro,Math.hypot(F.x-nx,F.z-nz)/G.lejos);
    if(F.err>(FPC.quieta>0.3?G.acomoda:1)&&!(O.t<1)&&F.err>=(O.err||0))Object.assign(F,{t:0,x0:F.x,z0:F.z,y0:F.y,err:0});
  }
  // giro de golpe: el pie no se queda atrás más de lo que da la pierna
  F.y=y+clamp(giroCorto(F.y-y),-G.maxGiro,G.maxGiro);
  {const d=Math.hypot(F.x-nx,F.z-nz);if(d>G.max){const k=G.max/d;F.x=nx+(F.x-nx)*k;F.z=nz+(F.z-nz)*k;}}
  const dx=(F.x-P.x)/e,dz=(F.z-P.z)/e;p.x=dx*c-dz*s;p.z=dx*s+dz*c-o;return giroCorto(F.y-y);
}
