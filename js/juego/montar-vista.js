/* Metrorunners · js/juego/montar-vista.js — cómo se ve ir montado en El Ahogado: el cuerpo entero, la cámara, las teclas y el sonido. Las reglas están en montar.js.
   Manos y botas van pegadas a los huesos de la criatura (montaCuero), así la siguen cuando se tuerce; la cadera cuelga entre ellas con un resorte y llega tarde a cada tirón.
   Solo navegador. Script clásico: va después de jefe-ahogado-anim.js, personajes-escala.js y armas.js. */
"use strict";
const MOV_={
  piel:[[1.4,3.73],[1.7,3.5],[2,2.75],[2.3,2.55],[2.6,2.48],[2.9,2.42],[3.2,2.37],[3.5,2.4],[3.8,2.42],[4.1,2.34],[4.7,2.4]], // m: hasta dónde llega el lomo (z) a cada altura (y)
  cano:[[0.4,4.74,2.43],[0.62,4.6,2.63],[0.84,4.45,2.7]],grueso:0.085, // el caño por donde se cuelga: por dónde pasa su centro, del lado de afuera de la bomba
  izq:{"-1":[-0.74,4.52,2.67],"1":[0.44,4.71,2.47]},der:{"-1":[-0.42,4.73,2.45],"1":[0.8,4.48,2.69]}, // de dónde toma cada mano según el lado en que va
  asiento:{"-1":[-0.42,3.62,2.8],"1":[0.6,3.62,2.82]},bomba:{"-1":[-0.02,4.86,2.36],"1":[0.2,4.86,2.38]}, // la cadera, y dónde pega
  pie:[3.3,3.12],abre:0.2,suela:0.1,planta:0.75,       // altura de cada bota, cuánto se separan, del lomo al tobillo y cuánto se para la planta contra el lomo (rad)
  cuelga:{w:8.5,z:0.3,tope:0.3},              // resorte de la cadera
  entra:0.16,sale:0.3,sigue:0.8,lejos:5,mira:[1.25,0.3],alto:6.5,vuelta:7.6,echa:[0.3,0.45,0.6]       // s en que se funde con la postura normal · cuánto gira la cámara con la criatura, y a cuántos m va · cuando lo lanzan: desde qué costado y altura se ve (rad), a cuántos m, y cuánto gira el cuerpo en el aire · echa: s que queda de boca, s en que lo suelta y m que baja la cadera
};
const VOX_=V; // el tamaño de un cubo del cuerpo: adentro de montaPone, V son los vectores
const _mvV=Array.from({length:12},()=>new THREE.Vector3()),_mvQ=Array.from({length:7},()=>new THREE.Quaternion()),_mvE=new THREE.Euler(),_mvW=new THREE.Vector3(),_mvH=new THREE.Vector3();
const MONV=new Map();let monFp=false,monVe=null,monVuelve=null,monLanza=null; // MONV: por cuerpo, cómo va · monFp: jugaba en primera persona · monVe: yo, si voy montado · monLanza: yo, mientras la mano me lleva y hasta que caigo
const montaPiel=y=>{const L=MOV_.piel;let i=0;while(i<L.length-2&&y>L[i+1][0])i++;const [a,b]=L[i],[c,d]=L[i+1];return lerp(b,d,clamp((y-a)/(c-a),0,1));};
// un punto del lomo (m, con la criatura quieta y mirando a -z) llevado al mundo por los huesos de verdad
function montaCuero(e,x,y,z,o){
  const h=e.zm.K.h,s=e.sc,en=(b,v)=>{const c=AHO_ORI[b];return h[b].localToWorld(v.set(x/s-c[0],y/s-c[1],z/s-AHO_ATRAS-c[2]));};
  const a=suave((y-1.7)/1),b=suave((y-2.7)/0.9);en("hips",o);if(a>0)o.lerp(en("spine",_mvW),a);if(b>0)o.lerp(en("chest",_mvW),b);return o;
}
// algo que depende del lado, mientras se cambia: de a a b (0 a 1 del cruce) va del otro lado a este, por afuera
function montaLado(T,m,a=0,b=1,fuera=0.16){
  const u=clamp((m.c/MON_.mano.cruza-a)/(b-a),0,1);if(!(u<1))return T[m.l];const A=T[-m.l],B=T[m.l],f=suave(u);return[lerp(A[0],B[0],f),lerp(A[1],B[1],f),lerp(A[2],B[2],f)+fuera*Math.sin(Math.PI*f)];
}
/* ---- cada cuadro, antes de dibujar los cuerpos ---- */
function montaCuadro(dt){
  let mio=null;
  for(const [,Q] of MONV)Q.va=false;
  for(const e of enemies){
    const L=e.aho&&e.aho.mon;if(!L||!L.length||!e.zm.K)continue;montaManoOye(e,L);e.zm.K.player.updateWorldMatrix(true,true);
    for(const m of L){
      const yo=m.j?m.j===players[0]:m.id===red.id,K=yo?CUERPO:otros.get(m.id)?.K;if(enRed){m.t+=dt;m.pg+=dt;m.c+=dt;if(m.f===2)m.g+=dt;}
      if(!K)continue;let Q=MONV.get(K);if(!Q||Q.sale>=0)MONV.set(K,Q={w:0,sale:-1,x:new THREE.Vector3(),v:new THREE.Vector3(),p:null,u:new THREE.Vector3(),f:0,pa:9});
      Object.assign(Q,{e,m,va:true});if(yo)mio=Q;
      if(Q.pa<MON_.pega.cae&&m.pg>=MON_.pega.cae&&m.pg<0.5){if(enRed){e.aho.parte="bomba";ahoOye(e,ahogadoImpacto(e,2),1.2);}else ahoOye(e,"clang",0.7);montaChispa(e,m.l);if(yo)st.shake=Math.max(st.shake||0,0.22);}
      Q.pa=m.pg;
    }
  }
  for(const [K,Q] of MONV)if(!Q.va&&Q.sale<0){Q.sale=0;Q.S=Q.dibujado&&K.player.visible?cuerpoFoto(K):null;Q.vuela=Q.m.f===2||Q.e.aho.acc==="sacude"||Q.e.aho.acc==="revienta"||Q.e.aho.acc==="hunde";}
  if(!!mio!==!!monVe){
    if(mio){sfx("arrastra",{v:0.7});if(FP){monFp=true;FP=false;cam.curDist=0.5;}montaArma();}
    else if(monFp){monFp=false;FP=true;}
    if(!mio)monVuelve=monVe.arma;else monVuelve=null;
    if(mio)mio.arma=monArma;
  }
  monLanza=mio?mio.m.f===2&&mio:monLanza&&!st.onGround&&!st.inmovil&&monLanza.sale<2.5?monLanza:null;
  if(monLanza&&!FP){const f=1-Math.exp(-5*dt);cam.yaw+=giroCorto(monLanza.e.g.rotation.y+monLanza.m.l*MOV_.mira[0]-cam.yaw)*f;cam.pitch+=(MOV_.mira[1]-cam.pitch)*f;} // lo lleva por encima: la vista sale por ese costado, para no pasar por dentro de la criatura
  monVe=mio;if(monVuelve&&!mio&&(st.onGround||st.inmovil)){if(AR.id!==monVuelve&&!st.inmovil)empunar(monVuelve);monVuelve=null;} // recién al pisar vuelve a lo que llevaba
  if(!mio)return;
  // mi lugar es el del dibujo: la cámara va con el cuerpo y no con lo que llega de la red
  const e=mio.e,g=e.g.rotation.y,p=montaCadera(e,mio.m,_mvH);
  st.x=PS.x=IP.x=p.x;st.y=PS.y=IP.y=p.y-0.78;st.z=PS.z=IP.z=p.z;st.face=st.pface=g;if(enRed)red.err.x=red.err.y=red.err.z=0;
  if(mio.g!==undefined)cam.yaw+=giroCorto(g-mio.g)*MOV_.sigue;mio.g=g;
  if(mio.m.t<1.4)cam.yaw+=giroCorto(g+mio.m.l*0.35-cam.yaw)*(1-Math.exp(-3.5*dt)); // al subir la vista se pone detrás, un poco de lado: se ve la bomba
  const a=e.aho;if(a.acc==="sacude"&&a.t>MON_.tensa&&a.t<MON_.tensa+MON_.sacude)st.shake=Math.max(st.shake||0,0.3);
}
// el golpe se nota en la criatura: chispas, un chorro de vapor de la bomba y el lomo que se encoge
function montaChispa(e,l){
  const p=montaCuero(e,...MOV_.bomba[l],_mvV[11]);puff(p.x,p.y,p.z,9,0xffb060,5,3,14,0.16);puff(p.x,p.y+0.1,p.z,12,0xe4e8e4,3.5,5,10,0.5);
  ariEmpuje(e.zm,"pec",3);ariEmpuje(e.zm,"cab",2.5);ariEmpuje(e.zm,"peso",1.5);
}
// la cadera: primero sigue el camino de las reglas, y ya en el lomo va con los huesos
function montaCadera(e,m,o){
  montaPunto(e,m,o);if(m.f===2){o.y+=0.78;return o;}
  const u=clamp(m.t/MON_.sube,0,1),A=montaLado(MOV_.asiento,m,0.12,0.8,0.34),c=clamp(m.c/MON_.mano.cruza,0,1);
  const k=suave((u-0.2)/0.2);if(k<=0){o.y+=0.78;return o;}
  const [x,z]=montaLocal(e,o.x,o.z),q=suave((u-0.7)/0.3),y=o.y-e.y;
  montaCuero(e,lerp(x,A[0],q),lerp(y+0.62,A[1]-0.22*Math.sin(Math.PI*c),q),lerp(Math.max(z-0.2,montaPiel(y+0.62)+0.3),A[2],q),_mvV[11]);o.y+=0.78;return o.lerp(_mvV[11],k);
}
/* ---- el cuerpo: lo llama cuerpoAnima al final ---- */
function montaPone(s,K,dt){
  const Q=MONV.get(K);if(!Q)return;
  if(!K.player.visible&&K!==CUERPO){MONV.delete(K);return;}
  if(Q.sale>=0){montaCae(s,K,Q,dt);return;}
  const {e,m}=Q,l=m.l,a=e.aho,u=clamp(m.t/MON_.sube,0,1),V=_mvV,d=Math.min(dt,1/30),C=MOV_.cuelga;
  Q.w=Math.min(1,Q.w+dt/MOV_.entra);const cz=m.c<MON_.mano.cruza?Math.sin(Math.PI*m.c/MON_.mano.cruza):0;Q.f+=((m.f===1?1:0)-Q.f)*(1-Math.exp(-14*dt));const S=Q.w<1?cuerpoFoto(K):null;Q.dibujado=true;
  const sac=a.acc==="sacude",ten=sac?suave(a.t/0.35):0,mov=sac&&a.t>MON_.tensa?1:0,sube=1-suave((u-0.78)/0.22),af=Math.max(ten*0.75,Q.f,Math.min(1,cz*1.8))*(1-sube); // af: aferrado con las dos manos · cz: cambiándose de lado
  if(m.f===2){montaEnMano(s,K,Q,dt);return;}
  if(m.c<MON_.mano.cruza)Q.cz=true;else if(Q.cz){Q.cz=false;Q.v.addScaledVector(V[0].set(l*Math.cos(e.g.rotation.y),-0.5,-l*Math.sin(e.g.rotation.y)),1.6);ahoOye(e,"clang",0.35);ariEmpuje(e.zm,"pec",1);if(K===CUERPO)st.shake=Math.max(st.shake||0,0.12);} // llega al otro lado con todo el peso
  // resorte: la cadera se queda atrás cuando el lomo da el tirón
  const H=montaCadera(e,m,V[0]);
  if(Q.p&&dt>0){const vx=V[1].copy(H).sub(Q.p).divideScalar(dt);if(vx.length()<30){Q.v.addScaledVector(V[2].copy(vx).sub(Q.u),-0.55*(1-0.55*Q.f)*(1-sube));Q.u.copy(vx);}Q.v.addScaledVector(Q.x,-C.w*C.w*d).multiplyScalar(Math.exp(-2*C.z*C.w*d));Q.x.addScaledVector(Q.v,d).clampLength(0,C.tope);}
  (Q.p||(Q.p=new THREE.Vector3())).copy(H);H.add(Q.x);
  // hacia dónde mira: el lomo manda. Trepando se inclina hacia adelante; colgado se echa un poco atrás
  const h=e.zm.K.h,F=h.chest.getWorldQuaternion(_mvQ[0]),t=performance.now()/1000,yaw=e.g.rotation.y;
  F.slerp(_mvQ[1].setFromAxisAngle(TIR_Y,yaw),lerp(0.35,1,sube*0.6));
  const at=q=>V[9].set(...q).applyQuaternion(F),pega=montaPega(m.pg)*(1-af)*(1-sube),car=montaCarga(m.pg)*(1-af)*(1-sube);
  const P=K.player;P.position.set(H.x,H.y-0.78,H.z);P.rotation.set(0,yaw,0);P.updateMatrixWorld(true);
  const lean=lerp(0.16-0.42*af,-0.55*suave(u/0.3)+0.2*suave((u-0.5)/0.3),sube),resp=Math.sin(t*2.6)*0.018*(1-sube);
  K.flipG.rotation.set(0,0,0);K.flipG.updateWorldMatrix(true,false);
  const cad=_mvQ[2].copy(F).multiply(_mvQ[3].setFromEuler(_mvE.set(lean-0.1*pega,-0.16*car+0.2*pega,-Q.x.dot(at([1,0,0]))*0.9-l*montaMece(m.c)+(sube>0?Math.sin(u*14)*0.12*sube:0))));
  K.hips.quaternion.copy(K.hips.parent.getWorldQuaternion(_mvQ[3]).invert().multiply(cad));K.hips.position.copy(K.hips.parent.worldToLocal(V[3].copy(H)));
  K.spine.rotation.set(-0.12-0.12*af+0.10*car-0.14*pega+resp,-0.2*car+0.2*pega,-0.06*car);
  K.chest.rotation.set(-0.06-0.16*af+0.14*car-0.16*pega+resp,-0.42*car+0.38*pega,-0.1*car+0.08*pega);
  K.head.rotation.set(lerp(0.3,-0.35,af)+0.1*car+0.1*pega,0.45*car-0.42*pega-l*0.12*(1-af)*(1-sube),l*0.1*af);
  K.hips.updateWorldMatrix(false,true);
  // la izquierda no suelta el caño: si el tirón aleja el hombro más de lo que da el brazo, el cuerpo entero va con él
  if(sube<1){const G=montaToma(e,montaLado(MOV_.izq,m,...(l<0?[0,0.55]:[0.4,1])),l,-1,F,V[10],_mvQ[5]),D=K.armL.sh.getWorldPosition(V[4]).sub(G),n=D.length(),tope=18.5*VOX_*(K.alto||1);if(n>tope){H.addScaledVector(D,(tope/n-1)*(1-sube));K.hips.position.copy(K.hips.parent.worldToLocal(V[3].copy(H)));K.hips.updateWorldMatrix(false,true);}}
  // botas: trepando, de a una; arriba, afirmadas en las vértebras. Con el tirón se le van
  const mano=suave((u-0.12)/0.14),pies=suave((u-0.24)/0.12),raiz=montaRaiz(e,m),paso=MOV_paso,sac2=mov*(0.5+0.5*Math.sin(a.t*19));
  {const w=suave(u/0.07)*(1-pies),q=_mvQ[1];if(w>0)for(const [L,a,b] of [[K.legL,1.25,-1.5],[K.legR,0.45,-1.1]]){L.th.quaternion.slerp(q.setFromAxisAngle(_esX,a),w);L.kn.quaternion.slerp(q.setFromAxisAngle(_esX,b),w);}} // el salto: recoge las piernas, una delante
  for(const i of [-1,1]){
    const L=i<0?K.legL:K.legR,A=montaLado(MOV_.asiento,m,...(i===l?[0,0.6]:[0.4,1])),E=escalaPaso(raiz[1],0.08,i<0?0:1,paso,99),q=1-sube,y=lerp(E.y,MOV_.pie[i<0?0:1],q);
    const W=montaCuero(e,lerp(raiz[0]+i*0.13,A[0]+i*MOV_.abre,q),y,montaPiel(y)+MOV_.suela+0.14*E.aire*sube+(A[2]-MOV_.asiento[l][2])*cz,V[4]);
    W.addScaledVector(Q.x,1.5).add(at([0,0.02,0.16*sac2*(1-0.6*Q.f)+0.05*car*(i>0?1:0)]));
    escalaPierna(K,L,i,W,yaw+i*-0.28,pies);L.an.rotateX(MOV_.planta*pies*(1-0.4*sube));
  }
  // manos
  for(const i of [-1,1]){
    const E=escalaPaso(raiz[1],1.12,i<0?0:1,paso,99),yT=Math.min(E.y,4.3),T=montaCuero(e,raiz[0]+i*0.19,yT-0.07,montaPiel(yT)+0.02+0.16*E.aire,V[5]);
    const fd=V[6].copy(at([0,0.95,-0.3])),pa=V[7].copy(at([0,-0.1,-1])),qm=ragMarco(_mvQ[4],V[8].copy(fd).negate(),pa.multiplyScalar(-i));
    if(sube<1){const G=montaToma(e,montaLado(i<0?MOV_.izq:MOV_.der,m,...(i===l?[0,0.55]:[0.4,1])),l,i,F,V[10],_mvQ[5]);T.lerp(G,1-sube);qm.slerp(_mvQ[5],1-sube);}
    if(i<0||sube>=1){tirAlcanza(K,i,T,qm,i<0?[0.75,-0.65,0.25]:[0.8,-0.55,0.3],mano);MANOS.pide(K,i,E.aire*sube>0.3?"abierta":"rollo",mano);if(i>0)montaFierro(K,mano);}
    else montaBrazo(e,K,m,l,F,H,T,qm,af,sube,car,pega,mano);
  }
  if(S)cuerpoDesde(K,S,suave(Q.w));
  P.updateMatrixWorld(true);
  // la mano que baja va hacia él, si todavía está de ese lado
  const w=MON_MANO[a.acc]===l&&m.c>=MON_.mano.cruza?suave((a.t-MON_.mano.aviso+0.13)/0.13)*(a.t<MON_.mano.aviso+0.12?1:0):0;if(w>0)montaPuno(e,K,l,w,dt);
}
// la manota sobre él: la palma en la espalda, desde afuera, y los dedos que se cierran por delante
function montaPuno(e,K,l,w,dt){const g=e.g.rotation.y;MANOJ.agarra(e,K,{s:l,w,reves:true,alto:0.5,r:0.27,rd:0.15,desde:_mvV[7].set(-l*Math.cos(g),0,l*Math.sin(g))});MANOJ.dedos(e,l,dt);}
// en la mano de la criatura: lo saca del lomo, lo pasa por encima y lo tira. Empuja los dedos y patalea
function montaEnMano(s,K,Q,dt){
  const {e,m}=Q,k=suave(m.g/0.16),P=K.player,H=montaCadera(e,m,_mvV[0]),yaw=e.g.rotation.y;if(!Q.M){Q.M=cuerpoFoto(K,Q.q);if(Q.p)Q.M.p.copy(Q.p).sub(P.position);}
  P.position.set(H.x,H.y-0.78,H.z);P.rotation.set(0,yaw,0);K.flipG.rotation.set(0,0,0);P.updateMatrixWorld(true);
  K.hips.position.copy(K.hips.parent.worldToLocal(_mvV[3].copy(H)));K.hips.quaternion.identity();for(const h of [K.spine,K.chest,K.head])h.rotation.set(0,0,0);
  montaPatalea(K,1,m.g*13);K.hips.rotateZ(m.l*0.35*Math.sin(Math.PI*clamp(m.g/MON_.mano.lleva,0,1)));K.hips.rotateX(-0.5*suave(m.g/MON_.mano.lleva));
  if(k<1)cuerpoDesde(K,Q.M,k);(Q.p||(Q.p=new THREE.Vector3())).copy(H);P.updateMatrixWorld(true);
  const w=1-suave((m.g-MON_.mano.lleva+0.06)/0.06);if(w>0)montaPuno(e,K,m.l,w,dt);
}
// cambiarse de lado: el cuerpo se queda atrás, se pasa de largo y se columpia hasta quedar quieto (rad)
const montaMece=c=>{const T=MON_.mano.cruza,t=c-T;return t<0?0.55*Math.sin(2*Math.PI*c/T):t<1.2?0.4*Math.sin(13*t)*Math.exp(-4.5*t):0;};
const MOV_paso={paso:0.4,y0:1.5};
// dónde van los pies en el marco de la criatura
function montaRaiz(e,m){const o=montaPunto(e,m,_mvV[11]),[x,z]=montaLocal(e,o.x,o.z);return[x,o.y-e.y,z];}
// golpe: se carga sobre el hombro, cae de golpe y rebota
const montaCarga=t=>t>=MON_.pega.cada?0.12:t<0.17?lerp(0.12,1,suave(t/0.15)):t<MON_.pega.cae?1-Math.pow((t-0.17)/(MON_.pega.cae-0.17),2):0.12*suave((t-0.42)/0.2);
const montaPega=t=>t<0.17||t>=MON_.pega.cada?0:t<MON_.pega.cae?Math.pow((t-0.17)/(MON_.pega.cae-0.17),2):t<0.33?1-0.12*Math.sin((t-MON_.pega.cae)/0.06*Math.PI):1-suave((t-0.33)/0.27);
// la mano que toma el caño: lo envuelve por arriba
function montaToma(e,p,l,i,F,o,q){
  const D=_mvV[9].set(l*0.8,-0.5,0.3).normalize(),pa=_mvV[8].set(0,-0.45,-0.9).addScaledVector(D,0);pa.addScaledVector(D,-pa.dot(D)).normalize();const f=_mvV[7].crossVectors(D,pa);if(f.y<0)f.negate();
  montaCuero(e,...p,o);D.copy(f).applyQuaternion(F);const w=_mvV[6].copy(pa).applyQuaternion(F);o.addScaledVector(w,-MOV_.grueso-0.025).addScaledVector(D,-0.085);
  ragMarco(q,_mvV[8].copy(D).negate(),_mvV[7].copy(w).multiplyScalar(-i));return o;
}
// el brazo del fierro. T, qm: donde se toma trepando · sube: cuánto trepa · af: aferrado, engancha el caño con el puño y el fierro apunta hacia arriba
function montaBrazo(e,K,m,l,F,H,T,qm,af,sube,car,pega,w){
  const V=_mvV,A=ARMAS3D.agarre(K.arma),R=K.armR,B=montaCuero(e,...MOV_.bomba[l],V[6]),O=R.sh.getWorldPosition(V[7]),X=(o,x,y,z)=>o.set(x,y,z).applyQuaternion(F);
  const espera=X(V[8],0.24,-0.06,-0.16).add(O),carga=X(V[9],0.27,0.3,0.24).add(O),W=espera.lerp(carga,car);
  // al caer, la punta del fierro llega a la bomba
  const largo=0.5,dir=X(V[1],lerp(0.1,0.35,car),lerp(0.92,0.62,car),lerp(-0.1,0.75,car)).normalize(),go=V[2].copy(O).add(X(V[3],0.1,0.13,-0.1)),dp=V[3].copy(B).sub(go).normalize();go.copy(B).addScaledVector(dp,-largo);
  W.lerp(go,pega);dir.lerp(dp,pega);if(af>0){W.lerp(montaCuero(e,...montaLado(MOV_.der,m,...(l>0?[0,0.55]:[0.4,1])),V[3]).add(X(V[2],0.03,-0.07,0.07)),af);dir.lerp(X(V[2],0.3,0.9,-0.15),af);}dir.normalize();
  const z=V[4].copy(dir).negate(),x=V[5].crossVectors(X(V[9],0,0,1),z);if(x.lengthSq()<1e-4)X(x,1,0,0);x.normalize();const y=V[9].crossVectors(z,x),qG=_mvQ[6].setFromRotationMatrix(_esM.makeBasis(x,y,z));
  const qh=AGARRE.mano(qG,A);W.lerp(T,sube);qh.slerp(qm,sube);
  tirAlcanza(K,1,W,qh,[0.85,-0.45,0.35],w);MANOS.pide(K,1,"rollo",w);montaFierro(K,w);
}
// el arma va siempre en el puño derecho
function montaFierro(K,w){const g=K.gunM;if(!g||!K.arma||!K.gunB)return;g.position.lerp(K.gunB,w);g.quaternion.slerp(AGARRE.mano(_mvQ[3].identity(),ARMAS3D.agarre(K.arma)).invert(),w);}
// se soltó: del lomo a la postura de ir por el aire. Si lo botaron, bracea y patalea hasta tocar el suelo
function montaCae(s,K,Q,dt){
  Q.sale+=dt;const k=suave(Q.sale/MOV_.sale);Q.fv=clamp((Q.fv??1)-(s.onGround?dt/0.16:0),0,1);
  const tira=Q.m.f===2&&!s.inmovil;if(tira&&(s.onGround||Q.pisa))Q.pisa=(Q.pisa||0)+dt; // lanzado: pisa, s desde que tocó el suelo
  if(Q.pisa)Q.fv=clamp(1-Q.pisa/0.3,0,1);
  if(Q.Y){Q.yt+=dt;const w=suave(Q.yt/0.16);if(w<1)cuerpoDesde(K,Q.Y,w);else MONV.delete(K);return;}
  if(Q.vuela&&!s.inmovil&&Q.fv>0)montaPatalea(K,(tira?1:suave(Q.sale/0.2))*suave(Q.fv),Q.sale*11);
  const echa=tira?1-suave(((Q.pisa||0)-MOV_.echa[0])/MOV_.echa[1]):0; // da una vuelta entera, llega de boca y se queda ahí hasta que lo toma la caída de personajes-preso.js
  if(echa>0){K.hips.quaternion.premultiply(_mvQ[1].setFromAxisAngle(_esX,-((MOV_.vuelta*suave(Q.sale/0.72)+0.5*(1-suave(Q.sale/0.72)))%(Math.PI*2))*echa));if(Q.pisa)K.hips.position.y-=MOV_.echa[2]*suave(Q.pisa/0.12)*echa;}
  if(tira&&Q.pisa&&K.preso&&K.preso.bt>=0){K.player.updateMatrixWorld(true);Q.Y=cuerpoFoto(K);Q.yt=0;K.preso.de=1;K.preso.bt=0.6;} // ya está de boca: sigue desde ahí la caída de personajes-preso.js, sin volver a caerse
  if(Q.S&&k<1)cuerpoDesde(K,Q.S,k);
  if(k>=1&&echa<=0&&(!Q.vuela||Q.fv<=0||Q.sale>2.5)||Q.sale>4)MONV.delete(K);
}
// braceo y pataleo de cuerpo entero. w: cuánto manda · t: fase
function montaPatalea(K,w,t){
    const q=_mvQ[1],g=(o,x,y,z)=>o.quaternion.slerp(q.setFromEuler(_mvE.set(x,y,z)),w);
    K.hips.quaternion.multiply(q.setFromAxisAngle(_esX,(0.55+0.1*Math.sin(t*0.6))*w));K.spine.rotation.x-=0.3*w;K.chest.rotation.x-=0.15*w;K.head.rotation.x-=0.3*w;
    g(K.armL.sh,1.3+0.9*Math.sin(t),0,-1.15-0.25*Math.cos(t));g(K.armL.el,0.75+0.3*Math.cos(t),0,0);g(K.armR.sh,1.1+0.8*Math.sin(t+2.4),0,1.1+0.25*Math.cos(t));g(K.armR.el,0.8,0,0);montaFierro(K,w);
    g(K.legL.th,0.95+0.5*Math.sin(t*0.8),0,-0.12);g(K.legL.kn,-0.9-0.4*Math.cos(t*0.8),0,0);g(K.legR.th,0.6-0.5*Math.sin(t*0.8),0,0.12);g(K.legR.kn,-0.8+0.4*Math.cos(t*0.8),0,0);
    MANOS.pide(K,-1,"abierta",w);
}
// la mano que cae: aire al bajar, y golpe contra el lomo o contra quien agarró
function montaManoOye(e,L){
  const a=e.aho,l=MON_MANO[a.acc],t=l?a.t:0,z=e.zm.monO||0,T=MON_.mano.aviso;e.zm.monO=t;if(!l)return;
  if(z<T-0.13&&t>=T-0.13)ahoOye(e,"latigo",0.8);
  if(z<T&&t>=T){const p=montaCuero(e,...MOV_.asiento[l],_mvV[11]);ahoOye(e,"martillazo",1);ahoOye(e,"chapoteo",1.2);puff(p.x,p.y,p.z,7,0xb8c8be,4,2);ariEmpuje(e.zm,"pec",2);if(L.some(m=>m.j===players[0]||m.id===red.id))st.shake=Math.max(st.shake||0,0.35);}
}
/* ---- teclas ---- */
let monArma=null;
// sube con las manos: saca lo que lleve para pegar de cerca, y al bajar vuelve a lo que tenía
function montaArma(){monArma=AR.id;const b=enMano(),c=b&&b.ranura("cuerpo");if(c&&c!==AR.id)empunar(c);AR.apunta=AR.apretado=AR.prep=false;AR.pide=AR.carga=0;AR.rec=null;}
const montaEn=K=>MONV.has(K)&&MONV.get(K).va;
const montaVoy=()=>!!monVe&&monVe.va;
function montaManda(k){if(enRed){if(!red.usar)red.usar=k;}else players[0][k===MONTA_SUBE?"monPide":"monPega"]=true;}
// lo llama armasEntrada: arriba no se dispara. true si va montado
function montaEntrada(inp){
  if(!montaVoy())return false;const m=monVe.m;AR.apunta=AR.apretado=false;AR.pide=0;
  if(inp.s1&&m.t>=MON_.sube&&!m.f&&m.c>=MON_.mano.cruza&&monVe.e.aho.acc!=="sacude"&&m.pg>=MON_.pega.cada+(enRed?0.04:0)){montaManda(MONTA_PEGA);if(enRed){m.pg=0;m.pre=true;}}
  return true;
}
const MONTA_USO={x:0,z:0,txt:"SUBIRTE",monta:true,mudo:true,fn:()=>montaManda(MONTA_SUBE)};
const montaUso=best=>!best&&!monVe&&montaDonde(players[0])?MONTA_USO:best;
// lo que se puede hacer arriba. Cuando se tensa, solo importa aferrarse
function montaPista(){
  if(!montaVoy()||!started||paused)return;const a=monVe.e.aho,T=(k,b)=>gpId!==null?b:teclaVe(k);hintEl.style.display="block";
  const m=monVe.m,va=MON_MANO[a.acc]===m.l&&a.t<MON_.mano.aviso;
  hintEl.textContent=va?(a.mon.length>1?`${T("Space","SALTO")} · SUÉLTATE, VIENE LA MANO`:`${m.l<0?T("KeyD","DERECHA"):T("KeyA","IZQUIERDA")} · CÁMBIATE DE LADO`):a.acc==="sacude"&&a.t<MON_.tensa+MON_.sacude?`MANTÉN ${T("ShiftLeft","CORRER")} · AFÉRRATE`:`${gpId!==null?"ATAQUE":"CLIC"} · GOLPEA LA BOMBA   ${T("Space","SALTO")} · SUÉLTATE`;
}
