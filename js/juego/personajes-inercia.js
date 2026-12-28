/* Metrorunners · js/juego/personajes-inercia.js — el cuerpo no aparece en otra postura: si de un cuadro a otro un hueso o la cadera saltan más de lo que
   puede moverse alguien (se cortó una acción a medias, cayó con la voltereta sin terminar), parte de donde se veía y llega a la postura nueva en unas décimas.
   Solo dibujo. Va al final de animarCuerpo, antes de lo que cuelga. No mira a quien yace suelto (personajes-ragdoll.js) ni al cuerpo propio en primera persona.
   Script clásico: comparte el ámbito global; va después de personajes-ragdoll.js (ragGrupos). */
"use strict";
const INE_=CONFIG.acciones.inercia,_inQ=Array.from({length:5},()=>new THREE.Quaternion()),_inV=Array.from({length:4},()=>new THREE.Vector3()),_inM=new THREE.Matrix4(),_inN=new THREE.Quaternion(),_inX=new THREE.Vector3(1,0,0),_inZ=new THREE.Vector3(0,0,1);
// dónde quedan manos y pies desde el lugar del jugador, sin tocar las matrices. P, h: la cadera, en ese mismo marco
const _INE_CADENA=[["armL","sh","el","wr"],["armR","sh","el","wr"],["legL","th","kn","an"],["legR","th","kn","an"]],_inA=new THREE.Vector3(),_inB=new THREE.Quaternion();
function inerciaPunta(K,k,P,h,out){
  const [m,a,b,c]=_INE_CADENA[k],M=K[m],e=K.alto||1;out.copy(P);_inB.copy(h);
  const baja=g=>{out.add(_inA.copy(g.position).multiplyScalar(e).applyQuaternion(_inB));_inB.multiply(g.quaternion);};
  if(k<2){baja(K.spine);baja(K.chest);}baja(M[a]);baja(M[b]);baja(M[c]);return out;
}
/* K.iner: {on, t: s desde el último salto, dura · crudo, sale: cómo venía cada hueso y cómo se dibujó · falta: lo que le queda por recorrer · v: rad que giró en el cuadro anterior · p, ps, pf: lo mismo para el lugar de la cadera · veces} */
function inerciaPone(s,K,dt,pos,suelto){ // suelto: yace, cae con física propia o vuelve de ella (ragVuelve ya mezcla: las dos juntas enterraban las piernas); solo anota cómo se ve, para partir de ahí al salir
  const L=ragGrupos(K),n=L.length,I=K.iner||(K.iner={on:false,t:9,dura:0.1,veces:0,crudo:L.map(()=>new THREE.Quaternion()),sale:L.map(()=>new THREE.Quaternion()),falta:L.map(()=>new THREE.Quaternion()),v:new Float64Array(n),loc:L.map(()=>new THREE.Quaternion()),lp:new THREE.Vector3(),mod:false,x:[0,1,2,3].map(()=>new THREE.Vector3()),xv:new Float64Array(4),p:new THREE.Vector3(),ps:new THREE.Vector3(),pf:new THREE.Vector3(),pv:0});
  if(K===CUERPO&&FPC.on||dt<=0){I.on=false;return;}
  // la cadera se mide en el mundo, desde el lugar y el giro con que se dibuja (qb.off: personajes-quiebre.js): ahí se juntan la voltereta, el tendido y la altura
  const H=K.hips,yaw=_inQ[0].setFromAxisAngle(TIR_Y,s.face+(K.qb?.off||0)),noYaw=_inQ[1].copy(yaw).invert(),P=_inV[0],h=_inQ[2];
  H.updateWorldMatrix(true,false);H.matrixWorld.decompose(P,h,_inV[1]);P.sub(pos).applyQuaternion(noYaw);h.premultiply(noYaw);
  // iz: recargando, el brazo izquierdo va y viene rápido a propósito y lleva la bala o el cargador: si se atrasa, se le despegan hasta 16 cm · pi: al despegar las piernas y la cadera se recogen de golpe a propósito · br: recogiendo el arma del suelo la mano va pegada a ella. Cambiando de arma los brazos no cuentan: la trae la mano (personajes-acciones.js) · lleva: con algo en las manos (personajes-carga.js) tampoco se atrasan, o lo que lleva se despega · ap: apuntando se suaviza el cuerpo y no los brazos, que la izquierda soltaba el rifle una décima
  const c=Math.min(dt,0.05)*60,pi=K.imp?.w>0?3:1,lleva=K.bulto||K.bultoW>0,ap=lleva||K.apuntaW>0.5&&K.ikW>0.9,br=lleva||K.cambio||K.guardo?99:K.para?.rec?4:1,q=i=>i?L[i].quaternion:h,iz=K.recargando>0&&K.rv?suave((K.rv.mano-0.5)/0.4):0;let salta=false,mayor=0;
  if(suelto){I.t=9;I.v.fill(0);I.pv=0;I.xv.fill(0);}
  else if(I.on){
    for(let i=0;i<n;i++){const d=I.crudo[i].angleTo(q(i)),m=INE_.gira*c*(i===13||i===17?1.6:1)*(i>10||!i?pi:i>4?br:1)+I.v[i]*INE_.sigue;if(d>m&&!(i===7||i===10)&&!(iz&&i>4&&i<8))salta=true; // las muñecas giran rápido de verdad al pegar
      mayor=Math.max(mayor,d);I.v[i]=d;}
    const d=I.p.distanceTo(P);if(d>INE_.corre*c*pi+I.pv*INE_.sigue)salta=true;mayor=Math.max(mayor,d*2);I.pv=d;
  }else{I.t=9;I.v.fill(0);I.pv=0;I.xv.fill(0);}
  for(let k=0;k<4;k++){const e=inerciaPunta(K,k,P,h,_inV[3]),d=I.x[k].distanceTo(e);if(I.on&&!suelto){if(!(iz&&!k)&&d>INE_.punta[k>>1]*c*(k>1?pi:br)+I.xv[k]*INE_.sigue)salta=true;mayor=Math.max(mayor,d*2);I.xv[k]=d;}I.x[k].copy(e);}
  for(let i=0;i<n;i++)I.crudo[i].copy(q(i));I.p.copy(P);
  if(K.recibe){K.recibe=false;salta=true;} // cayó fuerte apuntando (caeApuntando)
  if(salta&&I.on){I.t=0;I.dura=lerp(INE_.dura[0],INE_.dura[1],Math.min(1,mayor/2));I.veces++;for(let i=0;i<n;i++)I.falta[i].copy(I.sale[i]).multiply(_inQ[3].copy(q(i)).invert());I.pf.copy(I.ps).sub(P);
    const V=I.vol;I.gira=0;if(V&&!(s.flipT>0)&&V.k>0.2&&V.k<0.97){ // tocó el suelo a media voltereta: la termina para el mismo lado, no se devuelve
      I.gira=V.d*6.28319*(1-V.k);I.lado=V.z;I.falta[0].multiply(_inQ[3].setFromAxisAngle(I.lado?_inZ:_inX,I.gira).invert());I.dura=clamp(Math.abs(I.gira)/INE_.rueda,INE_.dura[0],0.32);}}
  else I.t+=dt;
  I.vol=s.flipT>0?{k:_volK(s),z:s.flipAxis===1,d:s.flipAxis===1?s.jside||1:s.flipDir}:null;
  I.on=true;const x=I.t/I.dura;
  if(x<1){
    const w=(1-x)*(1-x)*(1+2*x);
    for(let i=0;i<n;i++)I.loc[i].copy(L[i].quaternion);I.lp.copy(H.position);I.mod=true;
    for(let i=1;i<n;i++)if(!ap||i<5||i>10)L[i].quaternion.premultiply(_inQ[3].copy(_inN).slerp(I.falta[i],i>4&&i<8?w*(1-iz):w));
    P.addScaledVector(I.pf,w);if(I.gira)h.premultiply(_inQ[3].setFromAxisAngle(I.lado?_inZ:_inX,I.gira*Math.pow(1-x,1.3)));h.premultiply(_inQ[3].copy(_inN).slerp(I.falta[0],w));
    _inQ[4].copy(yaw).multiply(h);_inV[2].copy(P).applyQuaternion(yaw).add(pos);
    H.position.copy(_inV[2].applyMatrix4(_inM.copy(H.parent.matrixWorld).invert()));H.quaternion.copy(H.parent.getWorldQuaternion(_inQ[3]).invert().multiply(_inQ[4]));
    H.updateMatrixWorld(true);const y=K.player.position.y+0.02-cuerpoBajo(K);{const va=s.onGround?(I.gira?y:Math.max(0,y))*suave(Math.min(1,w*3)):0,de=I.t>0?I.alza||0:0,m=INE_.saca*dt*(I.gira?2:1);I.alza=I.gira?clamp(va,de-m,de+m):Math.min(va,de+m);}if(I.alza){H.position.y+=I.alza/(K.alto||1);H.updateMatrixWorld(true);} // y sin meterse en el suelo
    {const b=s.onGround?quiebreBaja(K,cuerpoBajo(K)-K.player.position.y):0;if(b){H.position.y-=b/(K.alto||1);H.updateMatrixWorld(true);}} // doblando en seco la pierna viene llegando: la cadera baja hasta que la bota pisa (personajes-quiebre.js)
  }
  for(let i=0;i<n;i++)I.sale[i].copy(i?L[i].quaternion:h);I.ps.copy(P);
}
// al empezar el cuadro: la postura no mueve todos los ejes de cada hueso, así que lo que agregó la inercia se quita antes
function inerciaQuita(K){const I=K.iner;if(!I||!I.mod)return;I.mod=false;const L=ragGrupos(K);for(let i=0;i<L.length;i++)L[i].quaternion.copy(I.loc[i]);K.hips.position.copy(I.lp);}
// el lugar desde donde se mide se corrió dx, dz (m en el mundo) sin que el cuerpo se mueva: que no lo tome por un salto
function inerciaCorre(K,dx,dz,face){const I=K.iner;if(!I||!I.on)return;const d=_inA.set(-dx,0,-dz).applyAxisAngle(TIR_Y,-face);I.p.add(d);I.ps.add(d);for(const x of I.x)x.add(d);}
