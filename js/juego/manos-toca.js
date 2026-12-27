/* Metrorunners · js/juego/manos-toca.js — la mano que va a lo que se usa: toma la manilla y acompaña la hoja, o agarra una cosa del mueble y se la lleva al cinto.
   Es la izquierda (la derecha sigue con el arma), en los brazos de la vista y en el cuerpo, y también en los demás jugadores. Solo dibujo: no cambia cuándo se abre ni qué
   se recoge. Si lo que se usa queda más lejos que el brazo, el cuerpo se inclina y se agacha. Lo que pida las manos (disparar, recargar, caer) la corta. CONFIG.primera.toca.
   Script clásico: va después de gestos.js. */
"use strict";
const TOC_=CONFIG.primera.toca;
const _to={P:new THREE.Vector3(),W:new THREE.Vector3(),C:new THREE.Vector3(),S:new THREE.Vector3(),d:new THREE.Vector3(),n:new THREE.Vector3(),y:new THREE.Vector3(),z:new THREE.Vector3(),q:new THREE.Quaternion(),qc:new THREE.Quaternion(),qi:new THREE.Quaternion()};
const _TOCA_MANO={cosa:"garra",manilla:"puno",palma:"palma",boton:"indice"};
const _tocaDe=K=>K===fpBrazos.K?CUERPO.toca:K.toca;
/* K: quién · en(T): deja en T.p el punto que toma, en T.d hacia dónde van los dedos y en T.n lo contrario de la palma (todo en el mundo)
   o: {tipo: "manilla" | "cosa" | "palma" | "boton", queda: s con la mano puesta, sigue(): true mientras no la saque}. Devuelve el gesto, o null si no se puede */
function tocaPide(K,en,o={}){
  if(SIN_DIBUJO||!K.ag||!K.agI||_tocaCorta(K,K===CUERPO))return null;
  const A=K.toca,T={en,tipo:o.tipo||"manilla",queda:o.queda??TOC_.queda,sigue:o.sigue,t:0,w:A?A.w:0,w0:A?A.w:0,u:0,p:new THREE.Vector3(),d:new THREE.Vector3(),n:new THREE.Vector3(),de:null,dq:null,falta:0,va:A&&A.w>0.5?TOC_.sigue:TOC_.va};
  if(A&&A.w>0.05&&A.fin){T.de=A.fin;T.dq=A.finQ;} // de una cosa a la otra, sin volver al arma
  en(T);T.lejos=Math.hypot(T.p.x-K.player.position.x,T.p.z-K.player.position.z);if(T.lejos>TOC_.lejos)return null;
  return K.toca=T;
}
function _tocaCorta(K,propio){
  if(K.gesto||K.bulto||K.libre||K.cambio||K.recargando>0||K.golpeK>0||K.caeW>0.02)return true;
  return propio&&(st.inmovil||st.trepa!=null||st.sliding||st.flipT>0||!!GES.id||!!AR.rec||AR.apretado||AR.apunta||AR.golpeT>0||introCine());
}
// cada cuadro, antes de la postura
function tocaAnda(s,hv,dt,K,propio){
  const T=K.toca;if(!T)return;
  T.t+=dt;if(!T.suelta)T.en(T);
  if(T.sigue&&T.toco&&!T.suelta&&T.sigue())T.queda=Math.max(T.queda,T.t-T.va+0.12);
  const lleva=T.tipo==="cosa"?TOC_.lleva:0,fin=T.va+T.queda+lleva,x=T.p.x-K.player.position.x,z=T.p.z-K.player.position.z;
  let a=Math.atan2(-x,-z)-s.face;a-=Math.round(a/6.28319)*6.28319;
  // parado, el cuerpo se da vuelta hacia lo que toma; corriendo de largo, la suelta
  if(propio&&!FPC.on&&hv<0.8&&T.t<T.va+T.queda){const g=a*(1-Math.exp(-TOC_.gira*dt));s.face+=g;a-=g;}
  T.a=T.a===undefined?a:T.a+(a-T.a)*(1-Math.exp(-18*dt));
  if(!T.suelta&&(T.t>=fin||_tocaCorta(K,propio)||s.inmovil||Math.hypot(x,z)>TOC_.lejos+0.15||T.toco&&T.tipo!=="cosa"&&T.falta>T.falta0+TOC_.escapa||Math.abs(a)>2.1&&!(propio&&FPC.on)))T.suelta=T.t;
  if(T.suelta)T.w=Math.max(0,T.w-dt/(T.t<fin&&T.tipo==="cosa"?0.1:TOC_.vuelve));
  else T.w=T.w0+(1-T.w0)*suave(clamp(T.t/T.va,0,1));
  if(!T.toco&&T.t>=T.va&&!T.suelta){T.toco=true;T.falta0=T.falta;}T.u=lleva?suave(clamp((T.t-T.va-T.queda)/lleva,0,1)):0;
  const alto=T.p.y-s.y,l=Math.hypot(x,z),k=T.w*(1-T.u);
  T.inclina=clamp((l-TOC_.brazo)*1.7,0,TOC_.inclina)*k;T.baja=clamp((TOC_.bajo-alto)*0.85,0,TOC_.agacha)*k;
  if(T.suelta&&T.w<=0)K.toca=null;
}
// después de la postura y antes de plantar los pies: el cuerpo acompaña a la mano
function tocaPone(s,K){
  const T=K.toca;if(!T||K===CUERPO&&FPC.on||s.inmovil){if(K.tocaZ){K.hips.position.z+=K.tocaZ;K.tocaZ=0;}return;}
  const g=clamp(T.a||0,-0.8,0.8)*T.w*(1-T.u),h=T.inclina+T.baja*1.25,{hips,spine,chest,neck,head}=K;
  // la cadera va adelante con los pies plantados. Nadie más mueve esa z: se saca lo del cuadro anterior para que no se sume
  const av=clamp(((T.lejos||0)-TOC_.adelanta[0])*0.9,0,TOC_.adelanta[1])*T.w*(1-T.u)*Math.max(0,Math.cos(T.a||0));hips.position.z+=(K.tocaZ||0)-av;K.tocaZ=av;
  hips.position.y-=T.baja+av*0.2;spine.rotation.x-=h*0.45;chest.rotation.x-=h*0.55;
  chest.rotation.y+=g*0.7-TOC_.hombro*T.w*(1-T.u);head.rotation.y+=g*0.3+TOC_.hombro*0.8*T.w*(1-T.u);neck.rotation.x+=h*0.25;head.rotation.x+=h*0.3;
}
// el arma de la vista le hace un poco de espacio a la mano
function tocaArma(g){const T=CUERPO.toca;if(!T)return;const w=T.w,A=TOC_.arma;
  _to.P.copy(T.p);camera.worldToLocal(_to.P);const e=T.tipo==="cosa"&&T.u>0?0:clamp((_to.P.x/Math.max(0.3,-_to.P.z)+0.05)/0.35,0,1);T.e=T.e===undefined?e:T.e+(e-T.e)*0.2; // si lo que toma está del lado del arma, se aparta más
  g.position.x+=(A[0]+TOC_.aparta[0]*T.e)*w;g.position.y+=(A[1]+TOC_.aparta[1]*T.e)*w;g.position.z+=A[2]*w;g.rotation.y+=A[3]*w;}
/* cada dedo se cierra hasta tocar la forma de lo que se toma, en vez de una postura fija. T.forma, desde T.p y en ejes del mundo: {c, eje, r, l} una barra · {c, q, h} una caja de medio lado h · {c, n} un plano.
   q: giro de la mano en el mundo. Se calcula una vez, cuando va llegando */
const _tocaL={pos:null,eje:null,o:new Float32Array(20)},_TOCA_R=[0.0095,0.009,0.008];
// los huesos de los dedos de la izquierda, cada uno desde el anterior, y las yemas
function manoHuesos(K){
  const l=K.mano&&K.mano.L;if(!l)return null;
  if(!l.pos){const x=K.mano.m.geometry.userData.extras;if(!x.puntas)return null;l.pos=[];for(let f=0;f<5;f++){for(let k=0;k<3;k++)l.pos.push(l.b[f*3+k].position.clone());const p=x.huesos["f"+(f+1)+"3"],u=x.puntas[f+1];l.pos.push(new THREE.Vector3(p[0]-u[0],u[1]-p[1],u[2]-p[2]));}}
  return l;
}
function tocaDedos(K,T,q){
  const l=K.mano&&K.mano.L,F=T.forma;if(!l||!F||typeof MANOJ==="undefined")return null;
  if(!manoHuesos(K))return null;
  const L=_tocaL,i=q.clone().invert(),c=F.c.clone().applyQuaternion(i).add(K.agI),v=new THREE.Vector3();L.pos=l.pos;L.eje=l.eje;let d,barra=false;
  if(F.eje){const e=F.eje.clone().applyQuaternion(i),m=F.l||9;barra=true;d=p=>{v.copy(p).sub(c);return v.addScaledVector(e,-clamp(v.dot(e),-m,m)).length()-F.r;};}
  else if(F.h){const g=i.multiply(F.q).invert(),h=F.h;d=p=>{v.copy(p).sub(c).applyQuaternion(g);const x=Math.abs(v.x)-h.x,y=Math.abs(v.y)-h.y,z=Math.abs(v.z)-h.z;return Math.hypot(Math.max(x,0),Math.max(y,0),Math.max(z,0))+Math.min(0,Math.max(x,y,z));};}
  else{const n=F.n.clone().applyQuaternion(i);d=p=>v.copy(p).sub(c).dot(n);}
  if(F.junta){ // un cargador: los dedos juntos, y el que no alcanza a tocar se dobla como el de al lado
    const de=MANOS.P.abierta.slice(1),R=MANOS.P.rollo;for(let f=0;f<5;f++)de[f*4]=R[1+f*4]*0.8;MANOJ.cierra(L,de,d,_TOCA_R,1,false);
    for(let f=2;f<5;f++)for(let k=1;k<4;k++){const a=L.o[f*4-4+k];L.o[f*4+k]=clamp(L.o[f*4+k],a-9,a+9);}return[0,...L.o];}
  const fina=barra&&F.r<0.02;MANOJ.cierra(L,(fina?MANOS.P.abierta:MANOS.P.estira).slice(1),d,_TOCA_R,fina?1:0.75,!fina);
  return[0,...L.o];
}
// con el arma ya puesta: K son los brazos de la vista (fp) o el cuerpo. Todo en el marco del pecho
function tocaManos(K,fp){
  if(!K)return;const T=_tocaDe(K);if(!T||!(T.w>0)||!K.ag)return;
  const G=_to,I=K.armL,L=11*V,F=GES_[fp?"fp":"cuerpo"],w=T.w;
  K.chest.updateWorldMatrix(true,false);G.P.copy(T.p);
  // de muy cerca la vista no distingue 10 cm más allá: si no alcanza, la mano queda sobre la línea entre el ojo y la cosa
  if(fp){G.d.copy(T.p).sub(camera.position);const l=G.d.length();T.falta=Math.max(0,l-TOC_.vista);if(T.falta)G.P.copy(camera.position).addScaledVector(G.d,TOC_.vista/l);}
  K.chest.worldToLocal(G.P);K.chest.getWorldQuaternion(G.qi).invert();G.d.copy(T.d).applyQuaternion(G.qi);G.n.copy(T.n).applyQuaternion(G.qi);
  _gesMano(G.q,G.d,_gesOrto(G.n,G.d),true);
  if(T.dedos===undefined&&T.t>=T.va*0.5&&K.mano)T.dedos=tocaDedos(K,T,G.qc.copy(G.qi).invert().multiply(G.q));
  if(T.de){const k=suave(clamp(T.t/T.va,0,1));G.P.lerpVectors(T.de,G.P,k);G.P.y+=0.04*Math.sin(Math.PI*k);G.qc.copy(T.dq).slerp(G.q,k);G.q.copy(G.qc);}
  if(T.u>0){G.C.set(...F.cinto);G.y.set(...F.cintoDedos).normalize();G.d.copy(G.y);_gesMano(G.qc,G.d,_gesOrto(G.z.set(-1,0,0),G.d),true);G.P.lerp(G.C,T.u);G.P.y+=0.05*Math.sin(Math.PI*T.u);G.q.slerp(G.qc,T.u);}
  if(fp===!!(FPC.on||FP)||K!==CUERPO){T.fin=(T.fin||new THREE.Vector3()).copy(G.P);T.finQ=(T.finQ||new THREE.Quaternion()).copy(G.q);}
  const W=G.W.copy(K.agI).applyQuaternion(G.q).multiplyScalar(-1).add(G.P);let S,H=fp?null:K.torso;
  if(fp){ // el hombro no se ve: el brazo entra por abajo a la izquierda, casi estirado
    G.y.set(0,1,0).applyQuaternion(G.q);G.z.set(...AGARRE.FP.dL).normalize();G.y.lerp(G.z,0.4).normalize();S=G.S.copy(W).addScaledVector(G.y,1.93*L);
    const m=_fpMarco(K);if(m&&cam.pitch>0){H=m.T;const B=AGARRE.FP.baja,v=suave((cam.pitch-B[0])/(B[1]-B[0]));if(v>0){const d=W.distanceTo(m.S),R=2*L*0.97;G.y.copy(m.S);if(d>R)G.y.lerp(W,(d-R)/d);S.lerp(G.y,v);}}
    S=I.sh.position.lerp(S,w);_aq.gr=1.6;}
  else{_aq.gr=1;S=_hombro(K,I,-1,W,{wS:w},G.S);T.falta=Math.max(0,W.distanceTo(S)-2*L*0.999);}
  const r=_brazoIK(H,S,W,G.q,fp?AGARRE.POLO.fpL:AGARRE.POLO.L,K.tocaFi);K.tocaFi=r[0];T.mun=r[1];_brazoPone(I,w);
  if(K.mano){K.mano.L.w*=1-w;MANOS.pide(K,-1,T.t<T.va*0.6||T.suelta?"abierta":T.dedos||_TOCA_MANO[T.tipo],w);}
}
// dónde está la palma de quien toma una cosa, en el mundo
function tocaPalma(K,o){const B=K===CUERPO&&FP&&fpBrazos.K&&fpBrazos.K.chest.visible?fpBrazos.K:K;return B.armL.wr.localToWorld(o.copy(B.agI));}

/* ---- qué se toca ---- */
// una cosa del mueble: los dedos hacia ella, la palma un poco hacia abajo. alto: el de la cosa (m)
// forma: su caja (tocaForma), si se sabe: la palma baja hasta tocarla y los dedos la rodean
function tocaCosa(K,x,y,z,forma){
  if(forma)return tocaPide(K,T=>{if(T.t)return;const c=K.player.position,h=forma.h,q=forma.q,X=forma.c.x-c.x,Z=forma.c.z-c.z,l=Math.hypot(X,Z)||1,e=_to.y;
    T.d.set(X/l,-0.25,Z/l).normalize();T.n.set(0,1,0).addScaledVector(T.d,0.25).normalize();
    const largo=u=>{e.copy(u).applyQuaternion(_to.qi.copy(q).invert());return Math.abs(e.x)*h.x+Math.abs(e.y)*h.y+Math.abs(e.z)*h.z;}; // cuánto mide hacia u desde su centro
    const alto=largo(_to.z.set(0,1,0)),hondo=largo(_to.z.set(X/l,0,Z/l));
    const ancho=Math.max(hondo,largo(_to.z.set(-Z/l,0,X/l)));
    if(ancho<TOC_.lata&&alto>ancho*1.2){ // algo parado y delgado (un tarro, una botella): de costado, como un vaso
      T.d.set(X/l,0,Z/l);T.n.set(T.d.z,0,-T.d.x);T.p.copy(forma.c).addScaledVector(T.n,-(TOC_.hueco-ancho-0.003)).addScaledVector(T.d,-0.01);T.p.y-=alto*0.05;
      T.forma={c:forma.c.clone().sub(T.p),eje:new THREE.Vector3(0,1,0),r:ancho,l:alto};return;}
    T.p.copy(forma.c);T.p.x-=X/l*Math.max(0,hondo-TOC_.abarca);T.p.z-=Z/l*Math.max(0,hondo-TOC_.abarca);T.p.y+=alto+0.004-TOC_.hueco; // si es más grande que la mano, la toma por el borde de este lado
    T.forma={c:forma.c.clone().sub(T.p),q,h};},{tipo:"cosa",queda:TOC_.toma});
  return tocaPide(K,T=>{if(T.t)return;const c=K.player.position;T.p.set(x,y,z);T.d.set(x-c.x,Math.min(0.1,y-c.y-1.25)*0.8,z-c.z).normalize();T.n.set(0,1,0).addScaledVector(T.d,0.2);T.p.addScaledVector(T.d,-TOC_.palma);},{tipo:"cosa",queda:TOC_.toma});
}
// la caja de una malla, derecha con ella
function tocaForma(g,m){
  if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox,q=new THREE.Quaternion(),c=new THREE.Vector3(),e=new THREE.Vector3(),h=new THREE.Vector3();
  m.decompose(c,q,e);b.getSize(h).multiply(e).multiplyScalar(0.5);h.set(Math.abs(h.x),Math.abs(h.y),Math.abs(h.z));return{c:b.getCenter(c).applyMatrix4(m),q,h};
}
/* Lo demás que se usa con E (máquinas, tableros, válvulas, cajas): se busca con rayos la superficie que de verdad se ve hacia ese lado y ahí se apoya la mano, así no queda
   en el aire ni metida. Si no hay nada al alcance, no hay gesto. Con la tecla apretada la mano se queda. u.mano:{x,y,z} dice el punto justo que aprieta el índice, o la barra que toma con tipo:"manilla"; u.mano:false, ninguno */
const _tocaR=typeof THREE.Raycaster==="function"?new THREE.Raycaster():null,_tocaM=new THREE.Matrix3(),_tocaB=new THREE.Sphere(),_TOCA_NO=/^(HABLAR|ESCUCHAR|CARGAR|LEVANTAR|LEER|VOLVER|ENTRAR|SALIR|SUBIR A|BAJAR A|BAJAR POR|CRUZAR)/,_TOCA_TOMA=/^(TOMAR|RECOGER|SACAR|BULTO)/;
// mallas que se pueden tocar cerca de o: ni gente, ni brillos, ni las enormes, que cuestan
function _tocaMallas(raiz,o,r){
  const L=[];
  (function ve(q){
    if(!q.visible||q===player||q===camera||q.isSkinnedMesh)return;
    if(q.isMesh){const g=q.geometry,m=Array.isArray(q.material)?q.material[0]:q.material,n=(g.index||g.attributes.position)?.count||0;
      if(m&&m.visible!==false&&!(m.transparent&&(m.opacity<0.5||m.blending!==THREE.NormalBlending||!m.depthWrite))&&n&&n<TOC_.puntos){
        let s=q.isInstancedMesh?(q.boundingSphere||(q.computeBoundingSphere(),q.boundingSphere)):(g.boundingSphere||(g.computeBoundingSphere(),g.boundingSphere));
        if(_tocaB.copy(s).applyMatrix4(q.matrixWorld).distanceToPoint(o)<r)L.push(q);}}
    for(const c of q.children)ve(c);
  })(raiz);
  return L;
}
// {p, n} de la superficie a la que llega la mano de K yendo hacia u, o null
function tocaBusca(K,u,raiz,toma){
  if(!_tocaR)return null;
  const c=K.player.position,O=new THREE.Vector3(c.x,c.y+1.3,c.z),D=new THREE.Vector3(),dx=u.x-c.x,dz=u.z-c.z,l=Math.hypot(dx,dz);if(l<0.08)return null;
  const L=_tocaMallas(raiz,O,TOC_.lejos),A=Math.atan2(dx,dz);let b=null,mb=1e9;_tocaR.near=0.2;_tocaR.far=TOC_.aparato+0.25; // lo pegado al pecho (un destello, algo que lleva puesto) no es lo que va a tocar
  if(L.length)for(const y of TOC_.alturas)for(const g of TOC_.abanico){
    D.set(Math.sin(A+g),0,Math.cos(A+g)).multiplyScalar(Math.max(0.55,Math.min(l,TOC_.aparato)));D.y=y-1.3;D.normalize();_tocaR.set(O,D);
    const h=_tocaR.intersectObjects(L,false).find(h=>h.face);if(!h)continue;
    const d=Math.hypot(h.point.x-c.x,h.point.z-c.z);if(d>TOC_.aparato||d<0.2||Math.hypot(h.point.x-u.x,h.point.z-u.z)>TOC_.junto||h.point.y<c.y+0.3)continue;
    const n=h.face.normal.clone();if(h.object.isInstancedMesh){const m=new THREE.Matrix4();h.object.getMatrixAt(h.instanceId,m);n.applyNormalMatrix(_tocaM.getNormalMatrix(m.premultiply(h.object.matrixWorld)));}else n.applyNormalMatrix(_tocaM.getNormalMatrix(h.object.matrixWorld));
    if(n.dot(D)>0)n.negate();if(n.y<-0.4)continue;
    const nota=Math.abs(y-(n.y>0.6?1.12:TOC_.pared))*0.8+Math.abs(g)*0.5+Math.max(0,d-0.6)*0.6+(1+n.dot(D))*0.35-(toma?Math.max(0,n.y)*0.7:0); // lo que se toma está encima del mueble
    if(nota<mb){mb=nota;b={p:h.point.clone(),n,o:h.object};}
  }
  return b;
}
function tocaAparato(K,u){
  if(SIN_DIBUJO||u.mano===false||u.pm!==undefined||!K.ag||K===CUERPO&&_tocaCorta(K,true))return null;
  const txt=String(u.txt||"").replace(/^MANTENER · /,"");if(!u.mano&&(u.aviso||_TOCA_NO.test(txt)))return null;
  const c=K.player.position;let q=u.mano?{p:new THREE.Vector3(u.mano.x,u.mano.y,u.mano.z)}:tocaBusca(K,u,typeof escenas!=="undefined"&&escenas&&escenas.current!=="superficie"?escenas.metroScene:scene,_TOCA_TOMA.test(txt));
  if(!q||Math.hypot(q.p.x-c.x,q.p.z-c.z)>TOC_.aparato)return null;
  if(K===CUERPO&&FP){let a=Math.atan2(c.x-q.p.x,c.z-q.p.z)-cam.yaw;a-=Math.round(a/6.28319)*6.28319;if(Math.abs(a)>TOC_.mira)return null;} // fuera de lo que mira no se vería: el arma se movería sola
  if(_TOCA_TOMA.test(txt)){const o=q.o,suelta=o&&!o.isInstancedMesh&&!o.isLOD&&o.geometry.boundingSphere&&o.geometry.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis()<TOC_.chica,T=tocaCosa(K,q.p.x,q.p.y,q.p.z,suelta?tocaForma(o.geometry,o.matrixWorld):null);
    if(T&&suelta)sueloCopia(o,K,T);if(T)_tocaAvisa(K,T,q);return T;}
  const T=tocaApoya(K,q.p,q.n,!u.mano?"palma":u.mano.tipo==="manilla"?"manilla":"boton",K===CUERPO?()=>!paused&&useCur===u&&!!(keys.KeyE||gpPrev[12]):null);
  if(T)_tocaAvisa(K,T,q);return T;
}
// lo que hizo la mano propia, para que los demás la vean en el mismo punto (gestosAdjunta, red-gestos.js)
const _tocaAvisa=(K,T,q)=>{if(K===CUERPO&&enRed)TOCA.aviso={T,p:q.p.clone(),n:q.n?q.n.clone():null};};
// la mano en un punto p del mundo, n: hacia dónde mira la superficie. tipo: "palma" | "manilla" (una barra) | "boton"
function tocaApoya(K,p,normal,tipo,sigue){
  const c=K.player.position,q={p},barra=tipo==="manilla",boton=tipo==="boton",n=normal||new THREE.Vector3(c.x-p.x,0,c.z-p.z).normalize();
  return tocaPide(K,T=>{if(T.t)return;const X=q.p.x-c.x,Z=q.p.z-c.z,l=Math.hypot(X,Z)||1;
    if(barra){T.d.set(X/l,0,Z/l);T.n.set(T.d.z,0,-T.d.x);T.p.copy(q.p).addScaledVector(T.n,0.012).addScaledVector(T.d,-0.025);T.forma={c:q.p.clone().sub(T.p),eje:new THREE.Vector3(0,1,0),r:0.012};return;}
    if(boton){T.d.set(X/l,0.05,Z/l).normalize();T.n.set(0,1,0).addScaledVector(T.d,0.1);T.p.copy(q.p).addScaledVector(T.d,-TOC_.dedo);return;}
    // la palma contra la superficie: los dedos hacia arriba en una pared, hacia adelante en una mesa
    T.n.copy(n);T.d.set(X/l,0,Z/l).multiplyScalar(n.y>0.6?1:0.25);T.d.y+=n.y>0.6?0:1;T.d.addScaledVector(n,-T.d.dot(n)).normalize();{ // en una pared la mano va recostada: apoya los dedos, y la muñeca no se quiebra
      const v=1-clamp(n.y/0.6,0,1),e=TOC_.recuesta*v,cs=Math.cos(e),sn=Math.sin(e),D=_to.y.copy(T.d);T.d.multiplyScalar(cs).addScaledVector(n,-sn);T.n.multiplyScalar(cs).addScaledVector(D,sn);T.p.copy(q.p).addScaledVector(n,TOC_.piel-TOC_.hueco+TOC_.talon*sn);T.forma={c:q.p.clone().sub(T.p),n};}
  },{tipo,queda:TOC_.apoya,sigue});
}
// la manilla más cercana de una puerta, por la cara en que está la persona; se mueve con la hoja
function tocaPuerta(K,r,acc){
  const c=K.player.position;let H=null,md=9;const mod=r.tipo==="doble"?"doble":r.tipo==="interior"?"interior":"casa",[W,A]=PUW[mod];
  if(acc===PA_.buzon&&r.buzon)return tocaPide(K,T=>{T.p.set(r.buzon.x,r.buzon.y,r.buzon.z);T.d.set(T.p.x-c.x,0,T.p.z-c.z).normalize();T.n.set(0,1,0);});
  const lx=mod==="doble"?W-0.11:W-(mod==="casa"?0.117:0.115),ly=mod==="doble"?1.16:0.998,lz=mod==="doble"?0.078:mod==="casa"?0.073:0.07;
  const giro=h=>h.g0+h.dg*clamp(r.k,0,1.04);
  for(const h of r.hojas){const g=giro(h),x=lx*h.w/W,d=Math.hypot(h.x+x*Math.cos(g)-c.x,h.z-x*Math.sin(g)-c.z);if(d<md){md=d;H=h;}}
  if(!H)return null;
  const g0=giro(H),lado=(c.x-H.x)*Math.sin(g0)+(c.z-H.z)*Math.cos(g0)>=0?1:-1;
  return tocaPide(K,T=>{const g=giro(H),cs=Math.cos(g),sn=Math.sin(g),x=lx*H.w/W,z=lado*lz;
    T.p.set(H.x+x*cs+z*sn,H.y+ly*H.h/A,H.z-x*sn+z*cs);{const X=T.p.x-c.x,Z=T.p.z-c.z,l=Math.hypot(X,Z)||1;T.d.set(-lado*sn*0.45+X/l*0.7,0.1,-lado*cs*0.45+Z/l*0.7).normalize();} // entre la hoja y el brazo: si no, la muñeca se quiebra
    if(mod==="doble")T.n.set(lado*-cs,0,lado*sn);else T.n.set(0,1,0);
    // el tirador va contra la palma, no en medio del hueco de la mano; en la palanca el puño de siempre queda mejor
    if(mod==="doble"){const b=T.p.clone();T.p.addScaledVector(T.n,-(TOC_.hueco-0.013));T.forma={c:b.sub(T.p),eje:new THREE.Vector3(0,1,0),r:0.014};}});
}
// al apretar E: la mano va a la puerta (el botín pide la suya al tomarlo)
const TOCA={id:-1,t:-9,aviso:null};
function tocaUso(u){if(!u)return;if(!u.puerta){tocaAparato(CUERPO,u);return;}const id=(u.cod-PU_BASE)>>2,r=PUE.act.get(id);if(!r)return;TOCA.id=id;TOCA.t=performance.now();if(tocaPuerta(CUERPO,r,(u.cod-PU_BASE)&3))r.espera=TOC_.va+TOC_.manilla;}
// una puerta cambió sin que fuera uno: la movió el compañero que está al lado y la mira
function tocaOtroPuerta(r){
  if(r.id===TOCA.id&&performance.now()-TOCA.t<900||!enRed)return;
  const o=_tocaQuien(r.x,r.z,PU.alcance+0.3);if(o&&tocaPuerta(o.K,r,PA_.abrir))r.espera=TOC_.va+TOC_.manilla;
}
function _tocaQuien(x,z,max){let b=null,m=max;for(const o of otros.values()){if(!o.K.player.visible||o.s.inmovil)continue;const dx=x-o.pos.x,dz=z-o.pos.z,d=Math.hypot(dx,dz);if(d<m&&(d<0.5||(-Math.sin(o.s.face)*dx-Math.cos(o.s.face)*dz)/d>-0.4)){m=d;b=o;}}return b;}
