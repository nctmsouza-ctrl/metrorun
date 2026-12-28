/* Metrorunners · js/juego/personajes-agarre.js — las dos manos en el arma, en tercera y en primera persona (solo dibujo: no toca física, puntería ni red).
   Cada arma dice dónde se toma (ARMAS3D.AG, personajes-armas.js): empuñadura en el origen para la mano derecha, punto de apoyo para la izquierda
   (guardamano, corredera, tubo, puño de la pistola), culata y por dónde entra la munición. Aquí:
   - AGARRE.PORTE: cómo se lleva cada tipo de arma (reposo, corriendo, recargando, apuntando), como lugar y giro del arma respecto del pecho.
   - agarreManos: con el arma ya puesta, resuelve los dos brazos (IK de dos huesos). El codo busca un "polo" (afuera y abajo) y nunca entra al tronco
     (K.torso: perfil del tronco de cada vocación, medido en su malla); la muñeca gira lo que falte para que la mano calce.
   - poseArmaIK: tercera persona · agarreFP: brazos de la primera persona (los mismos del personaje, colgados de la cámara).
   K.munR / K.munL: giro de cada muñeca (rad) · K.ikErr: cuánto le falta a la palma izquierda para llegar al apoyo · K.ikFalta: cuánto se corrió la mano hacia atrás.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const AGARRE=(()=>{
  const RX=a=>new THREE.Quaternion().setFromEuler(new THREE.Euler(a,0,0));
  const D=RX(-Math.PI/2); // arma respecto de la mano derecha: el cañón sigue al antebrazo
  /* mano izquierda -> arma (en coordenadas de Blender: x derecha, y frente, z arriba): una barra a lo largo del cañón descansa en la palma.
     psi: el antebrazo llega más desde atrás · phi: la mano corrida alrededor de la barra (0: palma por debajo; positivo: por el costado izquierdo). */
  const toma=(psi,phi)=>{const M=new THREE.Matrix4(),col=[];
    for(const e of [[1,0,0],[0,1,0],[0,0,1]]){
      const h=[e[0],-e[2],e[1]];let g=[-h[2],h[1],h[0]];
      g=[g[0]*Math.cos(psi)-g[1]*Math.sin(psi),g[0]*Math.sin(psi)+g[1]*Math.cos(psi),g[2]];
      g=[g[0]*Math.cos(phi)+g[2]*Math.sin(phi),g[1],-g[0]*Math.sin(phi)+g[2]*Math.cos(phi)];
      col.push(new THREE.Vector3(g[0],g[2],-g[1]));}
    M.makeBasis(col[0],col[1],col[2]);return new THREE.Quaternion().setFromRotationMatrix(M);};
  const EY=RX(Math.PI/2); // barra vertical (puño de la pistola): lo que era "hacia la boca" pasa a ser "hacia arriba"
  const lista=(phis,psis,vertical)=>{const L=[];for(const phi of phis)for(const psi of psis){const q=toma(psi,phi);L.push(vertical?EY.clone().multiply(q):q);}return L;};
  /* tomas posibles de la mano izquierda según el apoyo; en cada momento se usa la que deja el codo afuera y la muñeca más cómoda */
  const TOMAS={
    guardamano:lista([-0.8,-0.4,0,0.4,0.8,1.2],[0.1,0.45,0.8,1.1]), // por debajo, de un costado al otro
    barra:lista([-1.2,-0.6,0,0.6,1.2,1.8],[0,0.4]),          // tubo: puño cerrado desde cualquier lado
    apoyo:lista([1.2,1.55,1.9],[0,0.3],true)};               // pistola a dos manos: la palma por el costado izquierdo, los dedos por delante
  /* cómo se lleva cada tipo de arma. p: dónde va la empuñadura respecto del pecho (x derecha, y arriba, z atrás) · r: giro del arma [alza, hacia la izquierda, ladeo]
     rep: reposo (el cañón baja y la culata pasa por sobre el antebrazo; más horizontal o más abajo, atraviesa la manga: tests/trajes.js culata) · and: caminando, con el tronco echado adelante: cruzada delante del cuerpo · cor: corriendo fuerte · rec: recargando · ap: apuntando (piv: punto fijo, off: de ahí a la empuñadura a lo largo del arma; "culata": la culata al hombro) */
  const PORTE={
    largo:{rep:{p:[0.06,-0.11,-0.24],r:[-0.55,1.07,0]},and:{p:[0.06,-0.04,-0.3],r:[-0.25,1.45,0]},cor:{p:[0.05,-0.09,-0.2],r:[0.55,0.95,0]},sig:{p:[0.07,-0.08,-0.25],r:[0.45,0.5,0]},rec:{p:[0.09,-0.02,-0.27],r:[0.42,0.45,-0.3]},ap:"culata"},
    corto:{rep:{p:[0.06,-0.11,-0.245],r:[-0.55,0.97,0]},and:{p:[0.1,-0.04,-0.3],r:[-0.35,1.2,0]},cor:{p:[0.06,-0.1,-0.2],r:[0.5,0.85,0]},sig:{p:[0.07,-0.08,-0.255],r:[0.45,0.45,0]},rec:{p:[0.08,0.01,-0.28],r:[0.5,0.4,-0.3]},ap:{piv:[0.11,0.13,0],off:[0,-0.06,-0.3]}},
    una:{rec:{p:[0.035,0.02,-0.265],r:[0.55,0.35,-0.2]},ap:{piv:[0.005,0.46,-0.02],off:[0,-0.02,-0.45]}},
    suelta:{}, // en una mano, sin porte: sigue al brazo (herramientas cortas, lanzables)
    golpe:{rep:{p:[-0.015,-0.14,-0.215],r:[0.9,0.6,0]}}};
  const v3=a=>new THREE.Vector3(a[0],a[1],a[2]),nor=a=>v3(a).normalize();
  const Di=D.clone().conjugate(),EJX=new THREE.Vector3(1,0,0),EJY=new THREE.Vector3(0,1,0),qm=new THREE.Quaternion();
  // giro de la mano derecha respecto del cañón, en las armas con gatillo
  const guina=A=>A.dedG?0:CONFIG.manos.guina;
  // q: giro del arma; queda el de la mano derecha que la toma
  const mano=(q,A)=>{const y=guina(A);if(y)q.multiply(qm.setFromAxisAngle(EJY,y));if(A.giro)q.multiply(qm.setFromAxisAngle(EJX,-A.giro));return q.multiply(Di);};
  return {D,Di,mano,guina,TOMAS,PORTE,PORTE_RUEDA:{p:[0.12,-0.05,-0.24],r:[-0.12,1.35,0]},PORTE_RODAR:{p:[0.13,-0.02,-0.19],r:[0.95,0.95,0]},munMax:1.05,pron:1.57,
    // reposo con el arma más afuera [x,y,z] para quien no la cabe pegada al pecho con el traje: el protector del brazo izquierdo del Veterinario mide 9 cm de grueso; con @ es solo ese nivel de traje
    afuera:{veterinario:[-0.05,0,-0.09],ingeniero:[-0.02,0,-0.04],grafitera:[-0.02,0,-0.04],cantante:[-0.02,0,-0.06],'atleta@3':[0,0,-0.04]},
    hombro:0.045, // cuánto puede adelantarse el hombro para alcanzar
    bolsillo:[-0.06,0.11,-0.07], // dónde apoya la culata respecto del hombro derecho
    codoVa:8, // rad/s: lo más rápido que el codo cambia de lado en tercera persona
    POLO:{R:nor([0.8,-0.55,0.2]),L:nor([-0.8,-0.55,0.2]),apR:nor([0.85,-0.5,0.1]),apL:nor([0.3,-0.95,0.1]),fpL:nor([-0.9,-0.45,0.1])},
    /* primera persona: dónde quedan el pecho y los hombros respecto de la cámara (los hombros se adelantan: es el truco de siempre para que los brazos alcancen) */
    FP:{pecho:[0,-0.44,0.1],hR:[0.25,-0.33,0.06],hL:[-0.13,-0.35,-0.2],dL:[-0.24,-0.34,0.16],uR:nor([0.3,0.9,-0.1]).toArray(),uL:nor([-0.3,0.9,-0.1]).toArray(),sigue:0.9,codo:[0.34,-0.62,0.05],
      // manga: radio (m) de la manga a medio brazo, vista de cerca, y el de quien es más corpulento · puno: el del puño · baja: entre qué cabeceos (rad) el brazo izquierdo pasa del hombro adelantado al de verdad (bajaG: con un fierro) · saleHombro: cuánto se abre y se adelanta ese hombro al cruzar el brazo (m) · giro: lo más rápido que da vuelta el codo (rad/s)
      manga:0.056,mangas:{ingeniero:0.064,atleta:0.06,veterinario:0.06,trabajador:0.06},puno:0.053,baja:[0.4,0.95],bajaG:[0.3,0.8],saleHombro:[-0.03,-0.1],giro:8,codoI:[-1.1,-1.7,0.35],mun:0.8}};
})();
const _aq={gr:1,sua:1,gp:new THREE.Vector3(),c:new THREE.Quaternion(),g:new THREE.Quaternion(),h:new THREE.Quaternion(),hl:new THREE.Quaternion(),t:new THREE.Quaternion(),t2:new THREE.Quaternion(),q0:new THREE.Quaternion(),
  qs:new THREE.Quaternion(),qe:new THREE.Quaternion(),qw:new THREE.Quaternion(),bs:new THREE.Quaternion(),bw:new THREE.Quaternion(),be:new THREE.Quaternion(),ga:new THREE.Quaternion(),rs:new THREE.Quaternion(),re:new THREE.Quaternion(),rw:new THREE.Quaternion(),
  v:new THREE.Vector3(),d:new THREE.Vector3(),e:new THREE.Vector3(),wr:new THREE.Vector3(),wl:new THREE.Vector3(),G:new THREE.Vector3(),B:new THREE.Vector3(),v0:new THREE.Vector3(),
  S:new THREE.Vector3(),sl:new THREE.Vector3(),p:new THREE.Vector3(),X:new THREE.Vector3(1,0,0),Y:new THREE.Vector3(0,1,0),X0:new THREE.Vector3(),uno:new THREE.Quaternion(),eu:new THREE.Euler()};

/* ---- perfil del tronco de una vocación (en el marco del pecho), medido en los vértices que mueven la cadera, la columna y el pecho ---- */
const _TORSO={};
function torsoDe(voc,g){
  if(_TORSO[voc])return _TORSO[voc];
  const y0=-0.34,dy=0.04,n=15,T={y0,dy,n,ax:new Float32Array(n).fill(0.13),zf:new Float32Array(n).fill(0.1),zb:new Float32Array(n).fill(0.1)};
  const H=g&&g.userData.huesos,si=g&&g.attributes.skinIndex,sw=g&&g.attributes.skinWeight;
  if(H&&si&&sw){
    const P=g.attributes.position,O=PR.ORI.chest,C=Array.from({length:n},()=>[[],[],[]]),es=new Set(["hips","spine","chest"].map(h=>H.indexOf(h)));
    for(let i=0;i<P.count;i++){
      let w=0,tot=1e-9;for(let k=0;k<4;k++){const p=sw.array[i*4+k];tot+=p;if(es.has(si.array[i*4+k]))w+=p;}w/=tot;
      if(w<0.7)continue;
      const x=Math.abs(P.getX(i)-O[0]),y=P.getY(i)-O[1],z=P.getZ(i)-O[2],j=Math.floor((y-y0)/dy);
      if(j<0||j>=n)continue;
      if(x<0.15)C[j][0].push(x);if(x<0.12){if(z<0)C[j][1].push(-z);else C[j][2].push(z);}
    }
    // percentil 97: una correa o una manguera suelta no engorda el tronco
    const pc=(L,min)=>{if(L.length<8)return min;L.sort((p,q)=>p-q);return Math.max(min,L[Math.floor(L.length*0.97)]);};
    for(let j=0;j<n;j++){T.ax[j]=pc(C[j][0],0.13);T.zf[j]=pc(C[j][1],0.1);T.zb[j]=pc(C[j][2],0.1);}
    for(let j=0;j<n;j++){T.ax[j]=Math.min(T.ax[j],0.165);T.zf[j]=Math.min(T.zf[j],0.19+(g.userData.cuerpo?.panza||0)*0.3);T.zb[j]=Math.min(T.zb[j],0.16);}
  }
  return _TORSO[voc]=T;
}
// ¿está el punto dentro del tronco (con margen m)? 0 = afuera; si no, más o menos cuánto se mete
function _dentro(T,x,y,z,m){
  if(!T)return 0;
  if(T.m){const e=T.m.elements,a=x,b=y,c=z;x=e[0]*a+e[4]*b+e[8]*c+e[12];y=e[1]*a+e[5]*b+e[9]*c+e[13];z=e[2]*a+e[6]*b+e[10]*c+e[14];} // los brazos de la vista cuelgan de la cámara: el tronco está en otro marco
  const j=Math.floor((y-T.y0)/T.dy);if(j<0||j>=T.n)return 0;
  const nx=Math.abs(x)/(T.ax[j]+m),nz=z<0?-z/(T.zf[j]+m):z/(T.zb[j]+m),q=nx*nx+nz*nz;
  return q>=1?0:(1-Math.sqrt(q))*(T.zf[j]+m);
}
// cuánto hay que adelantar el punto (hacia -z) para sacarlo del tronco
function _saca(T,x,y,z,m){
  if(!T)return 0;
  const j=Math.floor((y-T.y0)/T.dy);if(j<0||j>=T.n)return 0;
  const nx=Math.abs(x)/(T.ax[j]+m);if(nx>=1||z>T.zb[j])return 0;
  const zr=-(T.zf[j]+m)*Math.sqrt(1-nx*nx);return z>zr?z-zr:0;
}

/* brazo de dos huesos: hombro en S, muñeca en W con la mano girada Qh (todo en el marco del pecho). Deja en _aq.bs/be/bw los giros de hombro, codo y muñeca
   y devuelve [giro del codo alrededor del eje hombro-muñeca, giro que queda en la muñeca (rad), costo, cuánto entra al tronco]. */
const _giroY=q=>{const a=2*Math.atan2(q.y,q.w);return a-6.28319*Math.round(a/6.28319);};
// mu: cuánto pesa no torcer la muñeca; con menos, el codo manda y la mano se acomoda · paso: {e: dónde estaba el codo en el cuadro anterior, max: rad, va: dónde queda}, lo más que gira, para que no salte
// pron: el antebrazo gira sobre su eje (pronación, hasta AGARRE.pron rad) aparte de lo que se dobla la muñeca, como uno de verdad; sin eso, el codo se daba vuelta para arriba con tal de acomodar la mano
function _brazoIK(T,S,W,Qh,polo,prev,mu=1,paso=null,pron=false){
  const Q=_aq,L=11*V,d=Q.d.copy(W).sub(S),len=d.length(),dist=clamp(len,0.09,2*L*0.999),e=2*Math.acos(dist/(2*L));
  d.multiplyScalar(1/Math.max(len,1e-6));
  Q.v0.set(0,-(1+Math.cos(e)),-Math.sin(e)).normalize();Q.q0.setFromUnitVectors(Q.v0,d);
  Q.be.setFromAxisAngle(Q.X,e);
  const wx=S.x+d.x*dist,wy=S.y+d.y*dist,wz=S.z+d.z*dist;
  if(paso&&paso.e.lengthSq()>0){ // el giro que deja el codo donde estaba, medido contra el eje de ahora
    const a=Q.v0.set(0,-L,0).applyQuaternion(Q.q0),b=Q.e.copy(paso.e);a.addScaledVector(d,-a.dot(d));b.addScaledVector(d,-b.dot(d));
    if(a.lengthSq()>1e-5&&b.lengthSq()>1e-5){const c=a.dot(b);prev=Math.atan2(a.cross(b).dot(d),c);}
  }
  let mejor=1e9,fi=prev||0,penM=0;
  // el codo da vueltas alrededor del eje hombro-muñeca: parte fija + un círculo (u, v)
  const c0=Q.e.set(0,-L,0).applyQuaternion(Q.q0),k=c0.dot(d),ux=c0.x-d.x*k,uy=c0.y-d.y*k,uz=c0.z-d.z*k,vx=d.y*uz-d.z*uy,vy=d.z*ux-d.x*uz,vz=d.x*uy-d.y*ux,pl=Math.hypot(ux,uy,uz)||1e-6,cerca=Math.min(1,pl/0.07);
  const fuerza=polo.length(),exige=clamp(fuerza-1,0,1);
  const prueba=f=>{ // lo barato va primero: si con eso ya pierde, no se mide lo demás (todo suma, así que el elegido es el mismo)
    const cf=Math.cos(f),sf=Math.sin(f),px=ux*cf+vx*sf,py=uy*cf+vy*sf,pz=uz*cf+vz*sf,qx=px+d.x*k,qy=py+d.y*k,qz=pz+d.z*k; // codo respecto del hombro
    let df=f-(prev||0);df-=Math.round(df/6.2832)*6.2832;
    const pol=(1-(px*polo.x+py*polo.y+pz*polo.z)/pl)*cerca;
    const ad=Math.max(0,-px*Math.sign(polo.x)/pl-0.12)*cerca; // codo doblado hacia el lado del cuerpo
    // el codo no entra al tronco, busca su polo (afuera y abajo), no sube sobre el hombro y deja la muñeca lo menos torcida que se pueda
    let c=0.9*pol+1.4*ad+3*Math.max(0,qy-0.04)+(prev===undefined?0:0.05*Math.abs(df));
    if(c>=mejor)return;
    Q.qs.setFromAxisAngle(d,f).multiply(Q.q0);Q.qw.copy(Q.qs).multiply(Q.be).conjugate().multiply(Qh);
    let ang=2*Math.acos(Math.min(1,Math.abs(Q.qw.w)));
    if(pron){const g=Math.abs(_giroY(Q.qw));ang=2*Math.acos(Math.min(1,Math.hypot(Q.qw.w,Q.qw.y)));c+=0.12*g+5*(Math.max(0,g-AGARRE.pron)+Math.max(0,ang-AGARRE.munMax))+6*cerca*exige*Math.max(0,0.6-(px*polo.x+py*polo.y+pz*polo.z)/pl/fuerza);} // un codo que mira al lado contrario se ve quebrado al revés
    c+=mu*(2.5*Math.max(0,ang-0.8)+0.2*ang);
    if(c>=mejor)return;
    const ex=S.x+qx,ey=S.y+qy,ez=S.z+qz,r=Q.gr,pen=_dentro(T,ex,ey,ez,0.07*r)+_dentro(T,(ex+wx)/2,(ey+wy)/2,(ez+wz)/2,0.042*r)+_dentro(T,ex*0.25+wx*0.75,ey*0.25+wy*0.75,ez*0.25+wz*0.75,0.04*r)+_dentro(T,S.x+qx*0.6,S.y+qy*0.6,S.z+qz*0.6,0.03*r);
    c+=40*pen;
    if(c<mejor){mejor=c;fi=f;penM=pen;}};
  // las 16 vueltas del codo, partiendo por donde estaba: casi siempre es la mejor y las demás se descartan con la cuenta barata
  {const i0=Math.round(((prev||0)+Math.PI)/(Math.PI/8));for(let j=0;j<16;j++)prueba(-Math.PI+(((i0+(j&1?(j+1)>>1:-(j>>1)))%16+16)%16)*Math.PI/8);}
  {const f0=fi;for(const o of [-0.26,-0.13,0.13,0.26])prueba(f0+o);}
  if(prev!==undefined)prueba(prev); // quedarse donde está también compite: sin esto el codo saltaba entre dos vueltas vecinas en cada cuadro
  for(const o of [0.065,0.032,0.016,0.008]){const f0=fi;prueba(f0-o);prueba(f0+o);}
  if(Q.sua<1&&prev!==undefined){let df=fi-prev;df-=Math.round(df/6.2832)*6.2832;fi=prev+clamp(df*Q.sua,-Q.suaM,Q.suaM);} // y cuando cambia de lado, llega girando, sin latigazo (AGARRE.codoVa)
  if(paso&&prev!==undefined&&paso.e.lengthSq()>0){let df=fi-prev;df-=Math.round(df/6.2832)*6.2832;fi=prev+clamp(df,-paso.max,paso.max);}
  Q.bs.setFromAxisAngle(d,fi).multiply(Q.q0);if(paso)paso.va.set(0,-L,0).applyQuaternion(Q.bs);
  Q.bw.copy(Q.bs).multiply(Q.be).conjugate().multiply(Qh);if(Q.bw.w<0)Q.bw.set(-Q.bw.x,-Q.bw.y,-Q.bw.z,-Q.bw.w);
  if(pron){ // giro del antebrazo y doblez de la muñeca, cada uno con su tope; la mitad del giro la lleva el antebrazo
    const g=_giroY(Q.bw),t=clamp(g,-AGARRE.pron,AGARRE.pron);Q.qs.setFromAxisAngle(Q.Y,-g);Q.bw.multiply(Q.qs);if(Q.bw.w<0)Q.bw.set(-Q.bw.x,-Q.bw.y,-Q.bw.z,-Q.bw.w);
    const a=2*Math.acos(Math.min(1,Q.bw.w));if(a>AGARRE.munMax)Q.bw.slerp(Q.uno,1-AGARRE.munMax/a);
    Q.qs.setFromAxisAngle(Q.Y,t/2);Q.be.multiply(Q.qs);Q.bw.premultiply(Q.qs.conjugate()).multiply(Q.qe.setFromAxisAngle(Q.Y,t));
    return [fi,Math.max(a,g===t?0:AGARRE.munMax+0.01),mejor+8*Math.max(0,len-2*L*0.985),penM];}
  const ang=2*Math.acos(Math.min(1,Q.bw.w));
  if(ang>AGARRE.munMax)Q.bw.slerp(Q.uno,1-AGARRE.munMax/ang); // tope de la muñeca: mejor una mano algo desalineada que una muñeca rota
  return [fi,ang,mejor+8*Math.max(0,len-2*L*0.985),penM];
}
// cuánto se mete el antebrazo izquierdo (con su protección, de unos 7 cm de radio) en el arma: distancia de dos puntos del antebrazo al eje del cañón que pasa por Q.B
function _cruza(S,W,Qt){const Q=_aq;let c=0;Q.e.set(0,-11*V,0).applyQuaternion(Q.bs).add(S);Q.d.set(0,0,-1).applyQuaternion(Qt);
  for(const t of [0.35,0.7]){Q.v.copy(W).lerp(Q.e,t).sub(Q.B);const k=Q.v.dot(Q.d);c+=Math.max(0,0.09-Math.sqrt(Math.max(0,Q.v.lengthSq()-k*k)));}
  return 12*c;}
function _brazoPone(A,peso,der){const Q=_aq;A.sh.quaternion.slerp(der?Q.rs:Q.bs,peso);A.el.quaternion.slerp(der?Q.re:Q.be,peso);A.wr.quaternion.slerp(der?Q.rw:Q.bw,peso);}
// hombro de un brazo en reposo y adelantado hacia donde tiene que llegar la mano (o.fp: hombros puestos a mano, no se tocan)
function _hombro(K,A,lado,W,o,S){
  const b=A.sh0||(A.sh0=new THREE.Vector3(lado*8.2*V,8.5*V,0));
  if(o.fp)return S.copy(A.sh.position);
  S.copy(b);
  const d=W.distanceTo(b),R=2*11*V*0.97;
  if(d>R){const m=K.M&&K.M.hom||0,f=Math.min(AGARRE.hombro+m*2,d-R)/d;S.x+=(W.x-b.x)*f*(m?0.85:0.5);S.y+=(W.y-b.y)*f*0.5;S.z+=(W.z-b.z)*f;}
  A.sh.position.lerpVectors(b,S,o.wS===undefined?1:o.wS);
  return S;
}
/* Pone las dos manos en un arma que está en G (origen = empuñadura) con giro Qt, todo en el marco del pecho de K.
   o: {A: ARMAS3D.AG del arma · wR, wL: cuánto manda el agarre en cada brazo (0 a 1) · c: centro de la barra que toma la izquierda (en el arma) o null ·
       poloR, poloL · k: suavizado del cambio de toma · fp: primera persona}. Deja en _aq.G el origen del arma donde de verdad quedó y devuelve si movió el arma. */
function agarreManos(K,G,Qt,o){
  const Q=_aq,A=o.A,AR=K.armR,AL=K.armL,L=11*V,T=o.fp?null:K.torso,TI=T||o.T||null; // TI: el tronco que esquiva el brazo izquierdo
  K.munR=K.munL=0;K.ikErr=0;K.ikFalta=0;K.pen=0;MANOS.calza(K);Q.gr=o.fp?1.6:K.M&&K.M.m&&K.M.m.el?1+(K.M.m.el-1)*2:1; // la manga del traje es más gruesa: el codo se separa más
  AGARRE.mano(Q.h.copy(Qt),A); // mano derecha
  if(o.fp&&K.pegF)Q.h.premultiply(Q.t2.setFromAxisAngle(Q.v.set(0,0,-1).applyQuaternion(Qt),K.pegF));
  Q.G.copy(G);
  // nada dentro del tronco: si la mano derecha o el apoyo de la izquierda quedan metidos, el arma se adelanta
  if(T){let dz=0;Q.wr.copy(K.gunB).applyQuaternion(Q.h).multiplyScalar(-1).add(Q.G);
    dz=Math.max(dz,_saca(T,Q.wr.x,Q.wr.y,Q.wr.z,0.05),_saca(T,Q.G.x,Q.G.y,Q.G.z,0.05));
    if(o.c){Q.B.copy(o.c).applyQuaternion(Qt).add(Q.G);dz=Math.max(dz,_saca(T,Q.B.x,Q.B.y,Q.B.z,0.06));}
    if(A.cul){Q.v.set(0,A.cul[0],A.cul[1]).applyQuaternion(Qt).add(Q.G);dz=Math.max(dz,_saca(T,Q.v.x,Q.v.y,Q.v.z,0.012));}
    Q.G.z-=dz;}
  let tI=K.tomaI||0,falta=0;
  for(let paso=0;paso<2;paso++){
    // mano derecha
    Q.gp.copy(Q.G);Q.wr.copy(K.gunB).applyQuaternion(Q.h).multiplyScalar(-1).add(Q.G);
    Q.sua=o.fp?1:Math.min(1,o.k||1);Q.suaM=o.giro||9;const SR=_hombro(K,AR,1,Q.wr,o,Q.S);let a=_brazoIK(T,SR,Q.wr,Q.h,o.poloR||AGARRE.POLO.R,K.fiR);
    if(o.fp&&K.pegF)for(let q=0;q<4&&a[1]>AGARRE.munMax;q++){Q.h.copy(Q.bs).multiply(Q.be).multiply(Q.bw);Q.wr.copy(K.gunB).applyQuaternion(Q.h).multiplyScalar(-1).add(Q.G);a=_brazoIK(T,SR,Q.wr,Q.h,o.poloR||AGARRE.POLO.R,a[0]);} // como la izquierda, más abajo
    Q.sua=1;
    Q.rs.copy(Q.bs);Q.re.copy(Q.be);Q.rw.copy(Q.bw);
    if(paso||!o.c||!(o.wL>0.01)){_brazoPone(AR,o.wR,1);K.fiR=a[0];K.munR=a[1];K.pen=Math.max(K.pen,a[3]);}
    // dónde quedó de verdad el origen del arma (si el brazo no alcanzó, no es donde se pidió)
    Q.ga.copy(Q.bs).multiply(Q.be);Q.v.set(0,-L,0).applyQuaternion(Q.ga);Q.e.set(0,-L,0).applyQuaternion(Q.bs).add(Q.v).add(SR);
    Q.ga.multiply(Q.bw);Q.p.copy(K.gunB).applyQuaternion(Q.ga).add(Q.e);
    if(o.wR>0.99)Q.G.copy(Q.p);
    if(!o.c||!(o.wL>0.01)){K.fiL=undefined;K.qI=null;break;}
    // en primera persona (hI) cada toma se juzga con el hombro que le tocaría: con el de la toma de antes, mano y hombro se perseguían y la mano temblaba
    // mano izquierda: la toma que deja el codo afuera y la muñeca más cómoda (la actual lleva ventaja para que no salte)
    const TM=AGARRE.TOMAS[A.tomas||"guardamano"],R=2*L*0.985;
    const pone=(t,qh,at)=>{Q.B.copy(o.c);Q.B.z+=(at||0)*t;Q.B.applyQuaternion(Qt).add(Q.G);return Q.wl.copy(K.agI).applyQuaternion(qh).multiplyScalar(-1).add(Q.B);};
    if(!paso){let mc=1e9;if(tI>=TM.length)tI=0;
      for(let i=0;i<TM.length;i++){MANOS.calzaI(K,i);Q.hl.copy(Qt).multiply(TM[i]);pone(0,Q.hl);const SL=o.hI?_hombroIzqFP(K,Q.hl,Q.B,Q.sl,o.hI.S,o.hI.u):_hombro(K,AL,-1,Q.wl,o,Q.sl),c=_brazoIK(TI,SL,Q.wl,Q.hl,o.poloL||AGARRE.POLO.L,K.fiL,o.muL,null,o.pron)[2]-(i===K.tomaI?0.15:0)+(T&&!A.tomas?_cruza(SL,Q.wl,Qt):0);if(c<mc){mc=c;tI=i;}}
      K.tomaI=tI;}
    MANOS.calzaI(K,tI);
    const RT=o.fp?RV:K.rv,wt=RT&&RT.id===K.arma?recTomaW(RT):0,atras=(A.atras||0)*(1-wt); // recargando, la mano toma el cargador por el costado (armas-recarga.js)
    Q.hl.copy(TM[tI]);if(wt>0){K.agI.x+=(MANOS.palmaX()-K.agI.x)*wt;Q.hl.slerp(recTomaQ(RT,Q.t2,o.fp),wt);}Q.hl.premultiply(Qt);
    if(!K.qI||K.qIa!==K.arma){K.qI=Q.hl.clone();K.qIa=K.arma;}else if(!paso)K.qI.slerp(Q.hl,Math.min(1,(o.k||1)*0.6)); // el cambio de toma se hace girando la mano, no de golpe
    Q.hl.copy(K.qI);
    pone(0,Q.hl);let SL=_hombro(K,AL,-1,Q.wl,o,Q.sl),d=Q.wl.distanceTo(SL),t=0;
    if(d>R&&atras>0){let t0=0,d0=d;for(let q=1;q<=4;q++){const tq=q/4;pone(tq,Q.hl,atras);const dq=Q.wl.distanceTo(SL);if(dq<=R){t=t0+(tq-t0)*(d0-R)/Math.max(1e-6,d0-dq);pone(t,Q.hl,atras);d=Q.wl.distanceTo(SL);break;}t0=t=tq;d0=d=dq;}}
    K.ikFalta=t*atras;falta=Math.max(0,d-R);
    if(falta>0.0002&&!paso&&o.wR>0.99&&!(o.fp&&K.pegF)){ // ni corriendo la mano alcanza: el arma se acerca al hombro izquierdo lo que falte, desde donde se pidió, y se resuelve de nuevo
      const f=Math.min(falta,0.12)/d;Q.G.copy(Q.gp);Q.G.x+=(SL.x-Q.wl.x)*f;Q.G.y+=(SL.y-Q.wl.y)*f;Q.G.z+=(SL.z-Q.wl.z)*f;continue;}
    if(!paso){_brazoPone(AR,o.wR,1);K.fiR=a[0];K.munR=a[1];K.pen=Math.max(K.pen,a[3]);}
    Q.sua=o.fp?1:Math.min(1,o.k||1);Q.suaM=o.giro||9;let b=_brazoIK(TI,SL,Q.wl,Q.hl,o.poloL||AGARRE.POLO.L,K.fiL,o.muL,o.paso,o.pron||wt>0.3);Q.sua=1;
    // la muñeca llegó a su tope y la mano quedó menos girada que lo pedido: se corre para que la palma siga en el arma (de cerca, un par de centímetros se notan)
    if(o.fp)for(let q=0;q<3&&b[1]>AGARRE.munMax;q++){Q.hl.copy(Q.bs).multiply(Q.be).multiply(Q.bw);pone(t,Q.hl,atras);b=_brazoIK(TI,SL,Q.wl,Q.hl,o.poloL||AGARRE.POLO.L,b[0],o.muL,o.paso,o.pron);}
    if(o.paso)o.paso.e.copy(o.paso.va);
    _brazoPone(AL,o.wL);K.fiL=b[0];K.munL=b[1];K.pen=Math.max(K.pen,b[3]);
    K.ikErr=Math.max(0,Q.wl.distanceTo(SL)-2*L*0.999);
    break;
  }
  _dedos(K,A,o.wR,o.c?o.wL:0,o.gat);
  return Q.G;
}
// por dónde anda la mano izquierda al recargar (armas-recarga.js): u la lleva del apoyo a la boca de carga; baja con lo vacío (RV.baja) y vuelve con lo nuevo
const _cT=new THREE.Vector3(),_cM=[0,0,0];
function _recargaMano(A,c,u,o,RV,fp){
  const T=RV.toma,M=T&&fp&&T.fp||T,m=T?_cT.copy(M.p).lerp(M.b,RV.gol).toArray(_cM):A.car,b=RV.baja,q=RV.q;
  o.set(lerp(c[0],m[0]+q[0]*b,u),lerp(c[1],m[1]+q[1]*b-0.06*(RV.palma||0),u),lerp(c[2],m[2]+q[2]*b+RV.z,u));
  const P=RV.pal>0&&T&&T.tira&&(fp?T.tira.fp:T.tira);if(P){const w=RV.pal,s=Math.sin(Math.PI*w);o.lerp(P.p,w);o.x-=0.11*s;o.y+=0.055*s;o.z+=0.055*RV.cierra*w;} // la palanca: rodea el arma por la izquierda y le cae por encima
  return o;
}
// centro de la barra que toma la mano izquierda, en el arma: apoyo fijo o recorrido de la recarga
const _cI=new THREE.Vector3();
function _apoyoIzq(A,u,R,fp){ // u: 0 en el apoyo · 1 en la recarga
  if(!A.c)return null;
  const c=A.c;
  (u>0&&A.car?_recargaMano(A,c,u,_cI,R,fp):_cI.set(c[0],c[1],c[2])).z+=(1-u)*(R?.corre||0); // corre: la bomba, atrás (armas-carga.js)
  return _cI;
}

/* ---- tercera persona ---- */
const _pg={G:new THREE.Vector3(),q:new THREE.Quaternion(),qa:new THREE.Quaternion(),v:new THREE.Vector3()};
function _porte(P,q,G){_aq.eu.set(P.r[0],P.r[1],P.r[2],"YXZ");q.setFromEuler(_aq.eu);G.set(P.p[0],P.p[1],P.p[2]);}
function poseArmaIK(s,hv,dt,K,I,k){
  if(!I)I={tipo:"golpe"};
  const Q=_aq,g=K.gunM,A=ARMAS3D.agarre(K.arma),P=AGARRE.PORTE[A.porte],w=K.apuntaW,r=K.recargando||0,AR=K.armR,AL=K.armL,W=_pg;
  MANOS.calza(K);g.position.copy(K.gunB);
  if(AR.sh0){AR.sh.position.copy(AR.sh0);AL.sh.position.copy(AL.sh0);}
  const corre=clamp((hv-7.5)/2,0,1),golpea=I.tipo==="golpe"&&K.golpeK>0;
  const rv=K.rv,remata=rv&&rv.id===K.arma&&rv.fin<ACC_.recarga.remata; // al terminar no la baja de inmediato: la bombeo se bombea arriba
  K.recW=(K.recW||0)+(((r>0||remata)&&P.rec?1:0)-(K.recW||0))*k*(r>0?1:0.6);K.golpeW=(K.golpeW||0)+((golpea?1:0)-(K.golpeW||0))*(golpea?Math.min(1,k*2):k*0.6);
  K.corW=(K.corW||0)+(corre-(K.corW||0))*k*(corre>(K.corW||0)?CONFIG.carrera.nivel.sube:1);
  // cuánto manda el agarre: las armas que se llevan a dos manos, siempre; la pistola, al apuntar o recargar; el tubo suelta la izquierda al golpear y al correr
  const base=!P.rep&&!P.ap?0:P.rep?K.llevaW:K.llevaW*Math.max(w,K.recW),pesoR=clamp(base*(1-K.golpeW)*(P.cor||!P.rep?1:1-K.corW),0,1);
  // giro del arma cuando va suelta en la mano: la pistola sigue al antebrazo; el tubo cruza el puño
  _qE.set(I.tipo==="golpe"?(K.golpeK>0?-0.9:-0.45):-Math.PI/2,0,0,"XYZ");_qB.setFromEuler(_qE);if(I.tipo!=="golpe"&&AGARRE.guina(A))_qB.multiply(W.qa.setFromAxisAngle(Q.Y,-AGARRE.guina(A)));
  K.ikW=pesoR;K.munR=K.munL=0;K.ikErr=0;K.ikFalta=0;K.pen=0;
  if(pesoR<0.01){_dedos(K,A,I.tipo==="golpe"?1:0,0,0);g.quaternion.copy(_qB);K.fiR=K.fiL=undefined;K.qI=null;return;}
  Q.c.copy(K.hips.quaternion).multiply(K.spine.quaternion).multiply(K.chest.quaternion);
  // porte: reposo -> corriendo -> recargando -> apuntando
  const P0=P.rep||P.rec||null;
  if(P0){_porte(P0,W.q,W.G);const f=P.rep&&K.clave&&(AGARRE.afuera[K.clave.replace("@100","@")]||AGARRE.afuera[K.clave.split("@")[0]]);if(f){W.G.x+=f[0];W.G.y+=f[1];W.G.z+=f[2];}}
  const An=P.and&&AGARRE.PORTE[A.and||A.porte].and;if(An){K.andW=(K.andW||0)+(clamp(((K.andV||0)-0.6)/1.6,0,1)-(K.andW||0))*k*0.4;if(K.andW>0.01){const f=AGARRE.afuera[K.clave&&K.clave.split("@")[0]];_porte(An,W.qa,W.v);if(f)W.v.z+=f[2];W.q.slerp(W.qa,K.andW);W.G.lerp(W.v,K.andW);}}
  if(P.sig&&K.agaW>0.01){_porte(P.sig,W.qa,W.v);W.q.slerp(W.qa,K.agaW);W.G.lerp(W.v,K.agaW);} // agachado: el arma lista al frente
  if(P.cor&&K.corW>0.01){_porte(P.cor,W.qa,W.v);W.G.y+=0.012*Math.sin(2*(s.phase||0));W.q.slerp(W.qa,K.corW);W.G.lerp(W.v,K.corW);}
  if(P.cor){ // el tronco se echa adelante al correr y atrás al frenar: el arma lo compensa en parte, si no apunta al suelo o pasa sobre la cabeza
    const N=CONFIG.carrera.nivel,q=N.cuanto*(1-w)*(1-(K.agaW||0))*(1-K.recW)*(1-(K.ruedaW||0))*(K.acc&&K.acc.aire?0:1);K.nivW=(K.nivW||0)+(q-(K.nivW||0))*k;
    if(K.nivW>0.01)W.q.premultiply(W.qa.setFromAxisAngle(Q.X,clamp((N.corre*K.corW-Math.asin(clamp(W.v.set(0,0,-1).applyQuaternion(Q.c).y,-1,1)))*K.nivW,-N.tope,N.tope)));}
  if(K.ruedaW>0.01&&I.tipo==="dos"){_porte(AGARRE.PORTE_RODAR,W.qa,W.v);W.q.slerp(W.qa,K.ruedaW);W.G.lerp(W.v,K.ruedaW);} // rodando: en diagonal contra el pecho, con el cañón hacia el hombro que queda arriba; más abajo se metía entre las piernas
  {const q=presoCruza(K);K.tumW=(K.tumW||0)+(q-(K.tumW||0))*k*0.8;if(K.tumW>0.01&&I.tipo==="dos"){_porte(AGARRE.PORTE_RUEDA,W.qa,W.v);W.q.slerp(W.qa,K.tumW);W.G.lerp(W.v,K.tumW);}} // de boca y al pararse también: si no, el cañón entraba al suelo
  {const q=presoArma(K);if(q&&I.tipo==="dos")W.q.premultiply(W.qa.setFromAxisAngle(Q.X,q[0])).premultiply(W.qa.setFromAxisAngle(Q.Y,q[1]));}
  if(P.rec&&K.recW>0.01){if(P.rec!==P0){_porte(P.rec,W.qa,W.v);W.q.slerp(W.qa,K.recW);W.G.lerp(W.v,K.recW);}
    if(K.acc&&rv){const R=ACC_.recarga,b=(rv.baja||0)*K.recW,y=K.acc.y.x*R.arma;W.q.premultiply(W.qa.setFromAxisAngle(Q.X,R.busca*b-y*4)).multiply(W.qa.setFromAxisAngle(_ejeZ,-R.muestra*rv.mano*K.recW));W.G.y-=0.02*b+y;}} // mientras busca lo nuevo, el cañón sube; con cada tirón el arma acusa el golpe
  if((w>0.001&&P.ap)||!P0){ // un porte sin postura de apuntar (tubo) no la mezcla, aunque quede resto de apuntado del arma anterior
    Q.eu.set((K.alza||0)+(K.patada||0)*0.12,0,0,"YXZ");Q.g.setFromEuler(Q.eu);
    W.qa.copy(Q.c).conjugate().multiply(Q.g); // apuntando: giro exacto respecto del cuerpo, llevado al marco del pecho
    const ap=P.ap;
    if(ap==="culata"){const b=AGARRE.bolsillo,c=A.cul||[0.01,0.3];W.v.set(0,-c[0],-c[1]).applyQuaternion(W.qa);W.v.x+=(AR.sh0?AR.sh0.x:8.2*V)+b[0];W.v.y+=8.5*V+b[1];W.v.z+=b[2];}
    else W.v.set(ap.off[0],ap.off[1],ap.off[2]).applyQuaternion(W.qa).add(Q.v.set(ap.piv[0],ap.piv[1],ap.piv[2]));
    Q.v.set(0,-(K.pisaAp||0),0.02*(K.patada||0)).applyQuaternion(W.qa);W.v.add(Q.v);
    if(P0){W.q.slerp(W.qa,w);W.G.lerp(W.v,w);}else{W.q.copy(W.qa);W.G.copy(W.v);}
  }
  if(K.acc){ // saltando y cayendo, el arma llega tarde; al recibir el golpe el cañón sube, para no clavarlo en el suelo
    W.G.y+=K.acc.flota.x*(1-0.6*w);if(K.acc.aire||K.acc.tl<1)W.q.premultiply(W.qa.setFromAxisAngle(Q.X,K.acc.flota.x*ACC_.salto.ladea*(1-w)));const fi=I.tipo==="golpe"&&!dosManosDe(K)?ACC_.cae.brazos.fierro*Math.min(1,K.acc.brA):0;if(fi>0.004){W.q.premultiply(W.qa.setFromAxisAngle(Q.X,-fi));W.G.y-=0.1*fi;W.G.z-=0.06*fi;}const b=(1-w)*Math.min(1.1,(fi>0?0:K.acc.cae)*ACC_.cae.canon+(K.pk?Math.max(0,K.pk.cae.x)*K.pk.w*K.pk.corre*4.5:0));if(b>0.004){W.q.premultiply(W.qa.setFromAxisAngle(Q.X,b));W.G.y+=0.1*b;W.G.z-=0.05*b;}
  }
  // si la muñeca izquierda queda forzada (cuerpos anchos), el arma se aleja de a poco del pecho hasta que la mano descansa; con histéresis para que no tiemble
  if(K.adel){W.G.z-=K.adel*(1-w);}
  const pesoL=A.c?pesoR*(A.porte==="golpe"?1:1)*(P.rep?1:Math.max(w,K.recW)):0;
  agarreManos(K,W.G,W.q,{giro:AGARRE.codoVa*dt,A,wR:pesoR,wL:pesoL,c:_apoyoIzq(A,K.rv?K.rv.mano:0,K.rv),k,wS:pesoR,gat:A.dedG?0:0.32*w,
    poloR:w>0.5?AGARRE.POLO.apR:AGARRE.POLO.R,poloL:w>0.5?AGARRE.POLO.apL:AGARRE.POLO.L});
  if(K.adelA!==K.arma){K.adelA=K.arma;K.adel=0;K.adelF=false;}
  // si tuvo que alejarse, ahí se queda hasta que cambie de postura: volver apenas descansa la forzaba de nuevo, y el brazo no paraba de ir y venir
  const pt=(K.corW>0.5?1:0)+(K.agaW>0.5?2:0)+(K.recW>0.5?4:0)+(w>0.5?8:0);if(K.adelP!==pt){K.adelP=pt;K.adelF=false;}
  if(A.c&&pesoL>0.5&&w<0.5){if(K.munL>1.05){K.adel=Math.min(0.14,(K.adel||0)+0.004);K.adelF=true;}else if(K.munL<0.86&&!K.adelF)K.adel=Math.max(0,(K.adel||0)-0.004);}
  // el arma: giro exacto, cualquiera sea la mezcla de los brazos
  Q.t.copy(AR.sh.quaternion).multiply(AR.el.quaternion).multiply(AR.wr.quaternion).conjugate().multiply(W.q);
  g.quaternion.copy(Q.t).slerp(_qB,1-pesoR);
}

/* ---- primera persona: los brazos del personaje (misma malla, misma textura) colgados de la cámara, con las manos puestas en el arma de la vista ---- */
const _FPG={};
// saca los retazos de menos de 20 triángulos y 6 cm: piel que quedó bajo la ropa y de cerca se veía como basura negra flotando junto a la muñeca
function _brazosRetazos(g,sal){
  const P=g.attributes.position,de=new Map(),pa=new Map(),r=x=>{while(pa.get(x)!==x)x=pa.get(x);return x;},id=v=>{const s=Math.round(P.getX(v)*5000)+","+Math.round(P.getY(v)*5000)+","+Math.round(P.getZ(v)*5000);let k=de.get(s);if(k===undefined){de.set(s,k=v);pa.set(v,v);}return k;};
  for(let i=0;i<sal.length;i+=3){const a=r(id(sal[i]));pa.set(r(id(sal[i+1])),a);pa.set(r(id(sal[i+2])),a);}
  const C=new Map(),T=[];for(let i=0;i<sal.length;i+=3){const k=r(id(sal[i]));let c=C.get(k);if(!c)C.set(k,c={n:0,b:new THREE.Box3()});c.n++;for(let e=0;e<3;e++)c.b.expandByPoint(new THREE.Vector3().fromBufferAttribute(P,sal[i+e]));T.push(c);}
  let o=0;T.forEach((c,i)=>{if(c.n<20&&c.b.min.distanceTo(c.b.max)<0.06)return;for(let e=0;e<3;e++)sal[o++]=sal[i*3+e];});sal.length=o;
}
function _brazosGeo(voc,g,solo){ // solo los triángulos de mangas y manos (solo: de esos huesos, para las piezas de los trajes)
  if(_FPG[voc])return _FPG[voc];
  const H=g.userData.huesos,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,ix=g.index.array,n=g.attributes.position.count,es=new Uint8Array(n);
  const br=new Set((solo||["shL","shL2","shL3","elL","wrL","shR","shR2","shR3","elR","wrR","dL1","dL2","dR1","dR2","dRi"]).map(h=>H.indexOf(h)).filter(i=>i>=0));
  for(let i=0;i<n;i++){let w=0,tot=1e-9;for(let k=0;k<4;k++){const p=sw.array[i*4+k];tot+=p;if(br.has(si.array[i*4+k]))w+=p;}es[i]=w/tot>0.75?1:0;}
  const sal=[];for(let i=0;i<ix.length;i+=3)if(es[ix[i]]&&es[ix[i+1]]&&es[ix[i+2]])sal.push(ix[i],ix[i+1],ix[i+2]);
  if(g.userData.tapados){const T=g.userData.tapados,P=g.attributes.position,y=PR.ORI.elL[1]-0.03;for(let i=0;i<T.length;i+=3)if([0,1,2].every(k=>es[T[i+k]]&&P.getY(T[i+k])>y))sal.push(T[i],T[i+1],T[i+2]);} // del codo para arriba, el brazo entero
  if(!solo)_brazosRetazos(g,sal);
  const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);
  {const w2=sw.clone(),a=w2.array;for(let i=0;i<n;i++){if(!es[i])continue;let t=0,t0=0;for(let k=0;k<4;k++){t0+=a[i*4+k];if(!br.has(si.array[i*4+k]))a[i*4+k]=0;t+=a[i*4+k];}for(let k=0;k<4;k++)a[i*4+k]=a[i*4+k]*t0/(t||1);}q.setAttribute("skinWeight",w2);} // solo huesos del brazo: lo que colgaba del pecho se estiraba en cintas
  q.setIndex(new THREE.BufferAttribute(new (n>65535?Uint32Array:Uint16Array)(sal),1));q.userData=g.userData;
  return _FPG[voc]=q;
}
// de cerca, una manga acolchada de 9 cm de radio era un tubo cuatro veces más ancho que la mano: se angosta (tela y piezas por igual) alrededor del hueso hasta AGARRE.FP.manga
function _brazosAngosta(mallas,voc){
  if(mallas.some(m=>m.geometry.userData.fpManga))return; // esta ropa ya está angostada (_FPG la guarda)
  const V3=new THREE.Vector3(),R=[],L=[];
  for(const m of mallas){const g=m.geometry,H=g.userData.huesos,P=g.attributes.position.clone(),e=["elR","elL"].map(h=>{V3.setFromMatrixPosition(m.skeleton.boneInverses[H.indexOf(h)]);return [-V3.x,-V3.z];}),I=new Set(g.index.array);
    for(const i of I){const [x,z]=e[P.getX(i)>0?0:1];R.push(Math.hypot(P.getX(i)-x,P.getZ(i)-z));}
    L.push([m,g,P,e,I]);}
  R.sort((a,b)=>a-b);const M=AGARRE.FP.mangas[voc]||AGARRE.FP.manga,f=Math.min(1,M/(R[Math.floor(R.length*0.9)]||1));
  for(const [m,g,P,e,I] of L){for(const i of I){const [x,z]=e[P.getX(i)>0?0:1];const r=Math.hypot(P.getX(i)-x,P.getZ(i)-z)*f,u=clamp((PR.ORI.elR[1]-0.05-P.getY(i))/0.15,0,1),k=lerp(1,AGARRE.FP.puno/M,u*u*(3-2*u))*f*(r>M?(M+(r-M)*0.3)/r:1); // lo que sobresale (aros, rieles) se recoge más; hacia el puño se afina, como un antebrazo
      P.setX(i,x+(P.getX(i)-x)*k);P.setZ(i,z+(P.getZ(i)-z)*k);}
    if(g.userData.extras&&g.userData.extras.puno)_brazosPuno(voc,g,P,I);else{V3.setFromMatrixPosition(m.skeleton.boneInverses[g.userData.huesos.indexOf("wrR")]);_brazosHolgura(voc,P,I,-V3.x,-V3.z);}
    g.setAttribute("position",P);g.userData={...g.userData,fpManga:f};}
}
// las chaquetas con puño tejido (tools/blender/trajes/puno.py): el puño ya ciñe el guante y no se angosta; la tela que cae encima nunca queda más adentro que él, y la que va guardada adentro sigue adentro
function _brazosPuno(voc,g,P,I){
  const G=geoPiel(voc).attributes.position,A=g.attributes.position,R=_trajePartes(g),Z=new Map(),dentro=new Set(),puno=k=>Z.get(k)[0]>0.71&&Z.get(k)[1]<0.765;let d=0,n=0; // G: el cuerpo sin traje. Cada traje lo ensancha y corre el brazo hacia afuera (d)
  for(const i of I){const k=R(i),y=G.getY(i);let z=Z.get(k);if(!z)Z.set(k,z=[9,0]);z[0]=Math.min(z[0],y);z[1]=Math.max(z[1],y);}
  for(const i of I)if(puno(R(i))){d+=Math.abs(A.getX(i))-Math.abs(G.getX(i));n++;}
  d/=n||1;
  for(const i of I){const y=G.getY(i),s=Math.sign(G.getX(i)),l=s*(0.2045+d),k=R(i);
    if(puno(k)){const c=1-0.13*clamp((y-0.735)/0.02,0,1);P.setXYZ(i,l+(G.getX(i)-s*0.2045)*c,0.766-(0.758-y)*0.78,(G.getZ(i)+0.007)*0.86*c-0.003);continue;} // de cerca la mano entra más en la manga: el puño va más corto, para no tapar el guante
    if(y>0.8||Z.get(k)[1]<1)continue;if(voc==="veterinario"&&s<0){dentro.add(i);continue;} // su manga izquierda termina debajo del brazal de cuero
    const q=Math.hypot((P.getX(i)-l)/0.0325,(P.getZ(i)+0.003)/0.0314),b=y<0.7505,t=b?0.5:y<0.785?clamp(q,1.08,1.14+Math.max(0,y-0.755)*18):q;if(q!==t){const f=t/Math.max(0.05,q);if(b)P.setY(i,0.75);P.setX(i,l+(P.getX(i)-l)*f);P.setZ(i,-0.003+(P.getZ(i)+0.003)*f);}}
  const a=g.index.array,o=[];for(let i=0;i<a.length;i+=3)if(!dentro.has(a[i])&&!dentro.has(a[i+1])&&!dentro.has(a[i+2]))o.push(a[i],a[i+1],a[i+2]);
  g.setIndex(new THREE.BufferAttribute(new a.constructor(o),1));
}
// el puño de los trajes se cierra en punta por dentro de la mano, y el guante cortaba esa punta en zigzag: lo que quede más adentro que el guante sale a ceñirlo, 4 a 7 mm afuera. mx, mz: la muñeca derecha en el origen de la ropa, que no es el de las manos
function _brazosHolgura(voc,P,I,mx,mz){
  const d=MANOS.estilo(voc);if(!d)return;const G=MANOS.geo(d[0]).attributes.position,n=G.count/2,O=PR.ORI.wrR,y0=O[1]-0.004,B=0.008,S=16,C=[],R=[]; // la derecha: la izquierda es su espejo
  for(let b=0;b<11;b++){C.push([0,0,0]);R.push(new Float32Array(S));}
  const bY=y=>Math.floor((y-y0)/B),sec=(x,z)=>Math.floor((Math.atan2(z,x)/6.28319+1)*S)%S;
  for(let i=0;i<n;i++){const c=C[bY(G.getY(i))];if(c){c[0]+=G.getX(i)-O[0];c[1]+=G.getZ(i)-O[2];c[2]++;}}
  let u=[0,0];for(const c of C){if(c[2]>5)u=[c[0]/c[2],c[1]/c[2]];c[0]=u[0];c[1]=u[1];}
  for(let i=0;i<n;i++){const b=bY(G.getY(i));for(const e of [b-1,b,b+1])if(C[e]){const x=G.getX(i)-O[0]-C[e][0],z=G.getZ(i)-O[2]-C[e][1],s=sec(x,z),r=Math.hypot(x,z);for(const q of [s,(s+1)%S,(s+S-1)%S])R[e][q]=Math.max(R[e][q],r*(q===s?1:0.96));}}
  for(const i of I){const b=bY(P.getY(i)),c=C[b];if(!c)continue;const l=P.getX(i)>0?1:-1,x=P.getX(i)*l-mx-c[0],z=P.getZ(i)-mz-c[1],r=Math.max(1e-4,Math.hypot(x,z)),t=R[b][sec(x,z)]+0.007;if(t<0.012||r>=t)continue;
    const k=(t-0.003+0.003*r/t)/r;P.setX(i,(mx+c[0]+x*k)*l);P.setZ(i,mz+c[1]+z*k);if(P.getY(i)<O[1]+0.028)P.setY(i,O[1]+0.028);} // y el ruedo, parejo
}
const fpBrazos={K:null,voc:""};
/* dónde está el cuerpo visto desde los brazos de la vista (que cuelgan de la cámara): S hombro izquierdo · q giro del pecho · T tronco que hay que esquivar. null si el cuerpo no se dibuja */
const _fpM={S:new THREE.Vector3(),q:new THREE.Quaternion(),q2:new THREE.Quaternion(),m:new THREE.Matrix4(),T:null,de:null};
function _fpMarco(K){
  const B=CUERPO;if(!FPC.on||!B.torso||!FPC.vista.some(v=>v.visible))return null;
  const M=_fpM;B.chest.updateWorldMatrix(true,false);K.chest.updateWorldMatrix(true,false);
  M.m.copy(B.chest.matrixWorld).invert().multiply(K.chest.matrixWorld);if(M.de!==B.torso){M.de=B.torso;M.T={...B.torso,m:M.m};}
  M.S.copy(B.armL.sh0||B.armL.sh.position);M.S.x+=AGARRE.FP.saleHombro[0];M.S.z+=AGARRE.FP.saleHombro[1];M.S.applyMatrix4(B.chest.matrixWorld);K.chest.worldToLocal(M.S);
  K.chest.getWorldQuaternion(M.q).invert().multiply(B.chest.getWorldQuaternion(M.q2));return M;
}
// hacia dónde va el codo izquierdo: abajo, afuera y atrás DEL CUERPO, no de la cámara (mirando abajo, el «abajo» de la cámara es la guata). El largo es cuánto pesa
const _fpPo=new THREE.Vector3();
const _fpPolo=(m,u=1)=>{_fpPo.set(...AGARRE.FP.codoI);if(m)_fpPo.applyQuaternion(m.q);return u<1?_fpPo.lerp(AGARRE.POLO.fpL,1-u):_fpPo;}; // u: cuánto manda (un fierro mirando al frente entra desde abajo y su codo no se ve)
// arma de la vista (g, hija de la cámara) -> brazos. Devuelve false si esta vocación no tiene modelo con manos de agarre (quedan las manos sueltas de antes)
// hombro izquierdo de la vista para la mano puesta en B con el giro qh: el brazo sigue de largo detrás del antebrazo y sale de cuadro casi estirado (doblado, la manga de arriba quedaba a la vista como un trozo suelto)
const _hiV=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()];
// H, u: mirando abajo, el hombro del cuerpo y cuánto manda (si no alcanza, se adelanta lo que falte)
function _hombroIzqFP(K,qh,B,S,H=null,u=0){
  const F=AGARRE.FP,[w,e,d]=_hiV;w.copy(K.agI).applyQuaternion(qh).multiplyScalar(-1).add(B);e.set(0,1,0).applyQuaternion(qh);d.set(F.dL[0],F.dL[1],F.dL[2]).normalize();
  S.copy(w).addScaledVector(e.lerp(d,F.va).normalize(),1.93*11*V);
  if(H&&u>0){const l=w.distanceTo(H),R=22*V*0.96;d.copy(H);if(l>R)d.lerp(w,(l-R)/l);S.lerp(d,u);}
  return S;
}
function agarreFP(g,id,voc,ver,dt,r,golpe,ap){
  const F=fpBrazos,tr=CUERPO.voc===voc&&CUERPO.traje||0,clave=trajeClave(voc,tr),lleva=clave+"/"+(CUERPO.tono||0);
  if(!tr&&CUERPO.trajeQ){if(F.K)F.K.player.visible=false;return true;} // el traje viene cargando: sin brazos hasta que llegue
  if(F.voc!==lleva){
    if(F.K)camera.remove(F.K.player);
    F.voc=lleva;F.K=null;
    const K=crearCuerpo(voc);deltoidesEntero(K);_trajeViste(K,trajeCodigo(tr,CUERPO.tono));const [m,pz]=K.piel;
    if(K.ag&&m&&m.isSkinnedMesh){m.geometry=_brazosGeo(clave,m.geometry);if(pz){pz.geometry=_brazosGeo(clave+"t",pz.geometry,["elL","wrL","elR","wrR"]);pz.castShadow=pz.receiveShadow=false;for(const q of K.sueltos)q.visible=false;} /* del traje, solo lo que va en el antebrazo */ if(K.mano)_brazosAngosta(pz?[m,pz]:[m],voc); if(Array.isArray(m.material))m.material=m.material[0]; /* sin el vidrio de las gafas: con lista de materiales y sin grupos no se dibujaba nada */ m.castShadow=m.receiveShadow=false;iniciarPose(K);K.gunM.remove(K.armaG);K.bulto=null;K.torso=null; /* el arma de la vista es otra (fpArma): la de este cuerpo se saca, no basta con esconderla, porque otras funciones vuelven a mostrar gunM */
      for(const c of K.player.children)if(c.isLight)c.visible=false;
      const p=AGARRE.FP.pecho;K.player.position.set(p[0],p[1]-PR.ORI.chest[1],p[2]);camera.add(K.player);F.K=K;}
  }
  const K=F.K;if(!K)return false;
  K.player.visible=ver;if(!ver)return true;
  const A=ARMAS3D.agarre(id),p=AGARRE.FP.pecho,hR=AGARRE.FP.hR,hL=AGARRE.FP.hL,k=1-Math.exp(-18*dt);
  K.arma=id;
  for(const a of [K.armL,K.armR]){a.sh.quaternion.set(0,0,0,1);a.el.quaternion.set(0,0,0,1);a.wr.quaternion.set(0,0,0,1);}
  _pg.G.set(g.position.x-p[0],g.position.y-p[1],g.position.z-p[2]);
  // los hombros no se ven: se ponen donde el antebrazo sigue a la mano sin torcer la muñeca: codo detrás de la mano y brazo en el plano en que dobla el codo (uR, uL en el marco de la mano)
  {const F=AGARRE.FP,L=11*V,Q=_aq,v=Q.v,e=Q.e;
    AGARRE.mano(Q.h.copy(g.quaternion),A);
    // al pegar, el antebrazo sigue saliendo de abajo a la derecha (si acompañara a la mano, el brazo se vería colgando desde arriba): la mano gira alrededor del mango, que es redondo, y la muñeca pone lo que falta
    K.pegW=(K.pegW||0)+((ARMAS[id].ranura==="cuerpo"&&golpe>0?1:0)-(K.pegW||0))*(1-Math.exp(-(golpe>0?30:7)*dt));
    K.pegF=0;if(K.pegW>0.01){v.copy(K.gunB).applyQuaternion(Q.h).multiplyScalar(-1).add(_pg.G);e.set(0,1,0).applyQuaternion(Q.h);Q.d.set(F.codo[0]-p[0],F.codo[1]-p[1],F.codo[2]-p[2]).sub(v);
      const a=Q.X0.set(0,0,-1).applyQuaternion(g.quaternion);e.addScaledVector(a,-e.dot(a));Q.d.addScaledVector(a,-Q.d.dot(a));K.pegF=Math.atan2(v.crossVectors(e,Q.d).dot(a),e.dot(Q.d))*K.pegW;Q.h.premultiply(Q.t2.setFromAxisAngle(a,K.pegF));}
    v.copy(K.gunB).applyQuaternion(Q.h).multiplyScalar(-1).add(_pg.G);e.set(0,L,0).applyQuaternion(Q.h);Q.d.set(F.uR[0],F.uR[1],F.uR[2]).applyQuaternion(Q.h).multiplyScalar(L);
    if(K.pegW>0.01){Q.X0.set(F.codo[0]-p[0],F.codo[1]-p[1],F.codo[2]-p[2]).sub(v).setLength(L);const w=K.pegW*Math.min(1,AGARRE.munMax*0.8/Math.max(0.01,e.angleTo(Q.X0)));e.lerp(Q.X0,w).setLength(L);Q.d.lerp(Q.X0,w).setLength(L);} // hasta donde da la muñeca: más allá la mano se salía del mango
    e.add(v);Q.d.add(e);K.armR.sh.position.copy(Q.d);
    if(A.c){v.copy(_apoyoIzq(A,RV.mano,RV,true)).applyQuaternion(g.quaternion).add(_pg.G);const S=K.armL.sh.position;S.set(v.x+F.dL[0],v.y+F.dL[1],v.z+F.dL[2]);
      F.va=lerp(F.sigue,0.9,RV.toma?suave(Math.min(1,RV.toma.fp?RV.mano:RV.pal*4)):0);if(K.qI&&K.qIa===id)_hombroIzqFP(K,K.qI,v,S);}
    else K.armL.sh.position.set(hL[0]-p[0],hL[1]-p[1],hL[2]-p[2]);}
  const marco=_fpMarco(K),B=AGARRE.FP[A.porte==="golpe"?"bajaG":"baja"],baja=suave((cam.pitch-B[0])/(B[1]-B[0]));
  const usaIzq=A.c&&!(A.porte==="golpe"&&golpe>0);
  K.fpL=(K.fpL===undefined?1:K.fpL)+((usaIzq?1:0)-(K.fpL===undefined?1:K.fpL))*Math.min(1,k*1.5);
  { // mirando abajo se ve el cuerpo: el brazo izquierdo sale del hombro de verdad, no de uno adelantado que caía en medio de la guata
    const Q=_aq,S=K.armL.sh.position,u=marco?baja:0,H=marco&&marco.S;
    if(H&&A.c&&u>0){const c=_apoyoIzq(A,RV.mano,RV,true);Q.d.copy(c).applyQuaternion(g.quaternion).add(_pg.G);if(K.qI&&K.qIa===id)Q.d.sub(Q.v.copy(K.agI).applyQuaternion(K.qI));
      const d=Q.d.distanceTo(H),R=22*V*0.96;Q.v.copy(H);if(d>R)Q.v.lerp(Q.d,(d-R)/d);S.lerp(Q.v,u);} // si no alcanza, el hombro se adelanta lo que falte
    if(K.fpL<0.99){const L=K.armL,C=CUERPO.armL; // la mano que suelta cuelga como en el cuerpo
      if(H){S.lerp(H,1-K.fpL);L.sh.quaternion.copy(marco.q).multiply(C.sh.quaternion);L.el.quaternion.copy(C.el.quaternion);L.wr.quaternion.copy(C.wr.quaternion);}
      else L.sh.quaternion.setFromEuler(Q.eu.set(0.9,0,-0.5));}
  }
  const P=K.fpPaso||(K.fpPaso={e:new THREE.Vector3(),va:new THREE.Vector3(),max:0,id:""}); // de cerca un codo que cambia de lado en un cuadro se ve como un corte: gira a lo más `giro` rad/s
  P.max=AGARRE.FP.giro*dt;if(P.id!==id||K.fpL<0.05){P.id=id;P.e.set(0,0,0);}
  agarreManos(K,_pg.G,g.quaternion,{A,paso:P,wR:1,wL:A.c?K.fpL:0,c:_apoyoIzq(A,RV.mano,RV,true),k,fp:true,hI:K.fpL>0.99?{S:marco&&marco.S,u:marco?baja:0}:null,T:marco&&cam.pitch>0?marco.T:null,gat:A.dedG?0:0.32*(ap||0),poloR:AGARRE.POLO.R,poloL:_fpPolo(cam.pitch>0?marco:null,A.porte==="golpe"?Math.min(1,baja*12):1),pron:A.porte!=="golpe"||baja>0,muL:A.porte==="golpe"&&!(baja>0)?1:AGARRE.FP.mun});
  return true;
}

/* ---- medición (pruebas y fotos): con el cuerpo ya puesto, qué tan bien tomada está el arma y si algo del brazo entra al tronco ----
   dI: distancia (m) entre la palma izquierda y su apoyo en el arma (-1 si esa mano va suelta) · ejeI: ángulo entre la mano y la barra que toma ·
   dentro: vértices de antebrazo y mano dentro del tronco · hondo: cuánto entra el peor (m) · n: vértices revisados */
const _AGV={};
function agarreMide(K){
  const A=ARMAS3D.agarre(K.arma),r={dI:-1,ejeI:0,dentro:0,hondo:0,n:0,munR:K.munR||0,munL:K.munL||0,ikW:K.ikW||0},m=K.piel[0];
  K.player.updateMatrixWorld(true);
  const p=new THREE.Vector3(),q=new THREE.Vector3();
  if(A&&A.c&&K.armaG&&K.agI&&K.fiL!==undefined){
    const c=_apoyoIzq(A,0);K.armaG.localToWorld(p.copy(c));K.armL.wr.localToWorld(q.copy(K.agI));r.dI=p.distanceTo(q);
    // eje de la barra visto desde la mano (en la mano va a lo largo de -z del juego) contra el eje de la barra en el arma
    const e=A.tomas==="apoyo"?new THREE.Vector3(0,1,0):new THREE.Vector3(0,0,-1);
    e.transformDirection(K.armaG.matrixWorld);q.set(0,0,-1).transformDirection(K.armL.wr.matrixWorld);r.ejeI=Math.acos(clamp(e.dot(q),-1,1));
  }
  if(m&&m.isSkinnedMesh&&K.torso){
    const g=m.geometry,L=_AGV[K.clave]||(_AGV[K.clave]=(()=>{const H=g.userData.huesos,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,o=[],es=new Set(["elL","wrL","elR","wrR"].map(h=>H.indexOf(h)));
      for(let i=0;i<g.attributes.position.count;i++){let w=0,t=1e-9;for(let k=0;k<4;k++){const x=sw.array[i*4+k];t+=x;if(es.has(si.array[i*4+k]))w+=x;}if(w/t>0.8)o.push(i);}return o;})());
    const inv=new THREE.Matrix4().copy(K.chest.matrixWorld).invert();m.skeleton.update();
    for(const i of L){m.applyBoneTransform(i,p.fromBufferAttribute(g.attributes.position,i));p.applyMatrix4(m.matrixWorld).applyMatrix4(inv);
      const d=_dentro(K.torso,p.x,p.y,p.z,0);r.n++;if(d>0.004){r.dentro++;if(d>r.hondo)r.hondo=d;}}
  }
  return r;
}

/* ---- dedos: dos articulaciones por mano, agregadas aquí a la malla del personaje (el .glb trae la mano como una sola pieza) ----
   Los cuatro dedos de la izquierda y los tres de la derecha que rodean la empuñadura (el índice queda junto al gatillo) pasan a dos huesos nuevos por mano:
   d?1 en los nudillos y d?2 en la mitad del dedo. Así la mano se cierra sobre un tubo delgado o se abre para abrazar algo ancho (ARMAS3D.agarre(id).dedI / dedD).
   Las medidas son las de manos() en tools/blender/personajes.py. */
function dedosPrepara(g){
  const H=g.userData.huesos,e=g.userData.extras||{},si=g.attributes.skinIndex,sw=g.attributes.skinWeight,P=g.attributes.position;
  if(!H||!si||!sw||!e.agarre||!e.ax||H.includes("dL1"))return g;
  const uno=sw.array instanceof Float32Array?1:sw.array instanceof Uint16Array?65535:255,AX=e.ax,n0=H.length,ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
  H.push("dL1","dL2","dR1","dR2","dRi");
  // articulaciones en coordenadas del modelo (x, y arriba, z atrás): [lado, distancia al centro de la mano hacia la palma, altura]
  g.userData.dedos={dL1:[-AX+0.012,0.635,-0.012],dL2:[-AX+0.05,0.6205,-0.012],dR1:[AX-0.01,0.632,-0.0],dR2:[AX-0.037,0.6255,-0.0],dRi:[AX-0.002,0.63,-0.048]};
  for(let i=0;i<P.count;i++){
    const x=P.getX(i),y=P.getY(i),yb=-P.getZ(i),lado=x<0?-1:1,xr=(x-lado*AX)*-lado; // xr: hacia la palma (la izquierda cierra hacia +x, la derecha hacia -x)
    if(lado>0&&yb>0.036&&yb<0.08&&y>0.55&&y<0.634&&xr>-0.018&&xr<0.032){ // índice derecho: un hueso en el nudillo
      const wr=H.indexOf("wrR");let es=0;for(let k=0;k<4;k++)if(si.array[i*4+k]===wr&&sw.array[i*4+k]>uno*0.5)es=1;
      if(es){const t=ss(0.634,0.62,y);si.array[i*4]=wr;si.array[i*4+1]=n0+4;si.array[i*4+2]=si.array[i*4+3]=0;sw.array[i*4+1]=Math.round(t*uno);sw.array[i*4]=uno-sw.array[i*4+1];sw.array[i*4+2]=sw.array[i*4+3]=0;}
      continue;}
    if(y<0.595||y>0.662||xr<0.012||xr>0.095||yb<-0.04||yb>(lado>0?0.034:0.062))continue;
    const wr=H.indexOf(lado<0?"wrL":"wrR");let esMano=0;for(let k=0;k<4;k++)if(si.array[i*4+k]===wr&&sw.array[i*4+k]>uno*0.5)esMano=1;
    if(!esMano)continue;
    const j1=lado<0?0.012:0.01,j2=lado<0?0.05:0.037,t1=ss(j1,j1+0.007,xr)*ss(0.662,0.655,y),t2=ss(j2-0.003,j2+0.004,xr),b=n0+(lado<0?0:2);
    si.array[i*4]=wr;si.array[i*4+1]=b;si.array[i*4+2]=b+1;si.array[i*4+3]=0;
    sw.array[i*4]=Math.round((1-t1)*uno);sw.array[i*4+2]=Math.round(t1*t2*uno);sw.array[i*4+1]=uno-sw.array[i*4]-sw.array[i*4+2];sw.array[i*4+3]=0;
  }
  si.needsUpdate=sw.needsUpdate=true;
  return g;
}
// cierra o abre los dedos de las dos manos según el arma (peso 0: la mano como viene modelada)
function _dedos(K,A,wR,wL,gat){
  if(K.mano){MANOS.arma(K,wL,gat||0);return;}
  const D=K.ded;if(!D)return;
  const i=A&&A.dedI||[0,0],d=A&&A.dedD||[0,0];
  D.dL1.rotation.z=i[0]*wL;D.dL2.rotation.z=i[1]*wL;D.dR1.rotation.z=-d[0]*wR;D.dR2.rotation.z=-d[1]*wR;
  if(D.dRi)D.dRi.rotation.z=-((A&&A.dedG||0)*wR+(gat||0)); // índice: rodea lo que no tiene gatillo; al apuntar entra al guardamonte
}
