/* Metrorunners · js/juego/intro-cuerpos.js — los cuerpos de la cinemática de «El filtro»: el mío tirado en la arena y Elisa de rodillas encima, hueso por hueso.
   cinePosa(K,P,w) pone el cuerpo entero donde diga P, sin la animación de siempre (w: cuánto manda; menos de 1, se mezcla con ella):
     h, q         dónde está la cadera (en el mundo) y cómo está girada        sp ch nk hd   giros de espalda, pecho, cuello y cabeza [x, y, z]
     mira         punto que busca con la cabeza, hasta donde da el cuello      R, L          cada mano: {c: dónde queda el centro de la palma, d: hacia dónde van los dedos,
     pR, pL       cada pie: {p: el tobillo, d: la punta, y: el empeine, r: la rodilla, tob: giro del tobillo suelto (manda tobW)}         n: hacia dónde mira la palma, codo, dedos: postura de MANOS, corre: del centro al objeto}
   Manos, pies y rodillas tocan de verdad el suelo, el pecho o lo que tomen: las cosas (filtro, jeringa, radio) van pegadas a la mano que las lleva (cineLleva), nunca al revés.
   El lugar se da en "el escenario" (cineS): m hacia donde se huye, m al costado (del lado de Elisa) y m sobre el suelo, desde donde despierta cada uno.
   Tiempos en segundos de INT.t. Solo navegador. Script clásico: va después de intro-cuadrilla.js y antes de intro-cine.js. */
"use strict";
const CP_={cad:35*V,L1:16*V,L2:15*V,palma:[0.012,0.1,0.004],puno:[0.0178,0.094,0.035],tobillo:1.15}; // palma y puño: de la muñeca al centro, [hacia la palma, hacia los dedos, hacia el pulgar] en m · tobillo: lo más que dobla, en radianes
const _cpV=Array.from({length:12},()=>new THREE.Vector3()),_cpQ=Array.from({length:7},()=>new THREE.Quaternion()),_cpE=new THREE.Euler(0,0,0,"YXZ");
Object.assign(MANOS.P,{
  jeringa:[0,-30,-6,8,12, -8,38,58,34, 0,46,64,36, 7,48,64,36, 12,48,62,34], // empuñada, con el pulgar libre para el émbolo
  empuja:[0,-6,34,40,34, -8,42,60,36, 0,48,66,38, 7,50,66,38, 12,50,64,36],  // el pulgar baja
  tapa:[0,-36,-16,4,10, -16,2,21,22, -4,4,26,26, 8,6,26,26, 20,0,14,16], // tomando el filtro por el borde: las yemas pasan el canto (medidas con MANOJ.cierra sobre su forma)
  pinza:[0,-8,34,26,20, -4,44,46,26, 3,50,50,28, 9,56,54,30, 14,60,54,30],   // pulgar e índice
  sosten:[0,-26,10,14,12, -9,14,22,16, -1,14,24,16, 8,16,24,16, 17,20,24,16], // ahuecada: una nuca, una mejilla
  aparato:[0,-20,26,22,16, -4,30,44,28, 1,34,48,30, 6,36,48,30, 11,36,46,28]}); // alrededor de la radio
// el escenario: O: {x, z, y, f: [x,z] hacia donde se huye, l: [x,z] al costado}
const cineEsc=(x,z,face)=>({x,z,y:groundYAt(x,z,2),f:[-Math.sin(face),-Math.cos(face)],l:[Math.cos(face),-Math.sin(face)]});
function cineS(O,f,l,y,v=new THREE.Vector3()){const x=O.x+O.f[0]*f+O.l[0]*l,z=O.z+O.f[1]*f+O.l[1]*l;return v.set(x,groundYAt(x,z,O.y+0.6)+y,z);}
const cineD=(O,f,l,y,v=new THREE.Vector3())=>v.set(O.f[0]*f+O.l[0]*l,y,O.f[1]*f+O.l[1]*l).normalize();
// valores a la hora t: [[s, a, b...], ...], suaves entre uno y otro
function cineK(t,L){
  let i=0;while(i<L.length-1&&t>=L[i+1][0])i++;const p=L[i],q=L[i+1];if(!q||t<=p[0])return p.slice(1);
  const k=suave((t-p[0])/(q[0]-p[0]));return p.slice(1).map((v,n)=>lerp(v,q[n+1],k));
}
const cineEn=(t,a,b,m=0.35)=>suave((t-a)/m)*(1-suave((t-b+m)/m)); // 1 entre a y b, con entrada y salida de m s
// giro de un cuerpo con la cabeza hacia "arriba" y la cara hacia "frente"
const cineGiro=(arriba,frente,q=new THREE.Quaternion())=>ragMarco(q,arriba,_cpV[10].crossVectors(frente,arriba));
// giro de una mano: dedos hacia d, palma mirando a n. s: 1 derecha, -1 izquierda
const cineMano=(s,d,n,q=new THREE.Quaternion())=>ragMarco(q,_cpV[8].copy(d).negate(),_cpV[9].copy(n).multiplyScalar(-s));
const cineHuesos=K=>K.cineH||(K.cineH=[K.hips,K.spine,K.chest,K.neck,K.head,...[K.armL,K.armR].flatMap(A=>[A.sh,A.el,A.wr]),...[K.legL,K.legR].flatMap(L=>[L.th,L.kn,L.an,L.to])]);
function cinePierna(K,s,P){
  const L=s>0?K.legR:K.legL,S=L.th.position,d=_cpV[0].copy(P.p);K.hips.worldToLocal(d).sub(S);
  const qh=K.hips.getWorldQuaternion(_cpQ[0]),r=_cpV[1].copy(P.r).applyQuaternion(_cpQ[1].copy(qh).invert()),len=d.length(),a=CP_.L1,b=CP_.L2,D=clamp(len,0.12,(a+b)*0.997);d.multiplyScalar(1/Math.max(len,1e-6));
  r.addScaledVector(d,-r.dot(d)).normalize();const co=(a*a+D*D-b*b)/(2*a*D),si=Math.sqrt(Math.max(0,1-co*co)),u=_cpV[2].copy(d).multiplyScalar(co).addScaledVector(r,si),k=_cpV[3].copy(d).multiplyScalar(D).addScaledVector(u,-a).multiplyScalar(1/b);
  tirMiembro(L.th,L.kn,u.x,u.y,u.z,k.x,k.y,k.z,-1,1);
  L.kn.updateWorldMatrix(true,false);L.an.quaternion.copy(L.kn.getWorldQuaternion(_cpQ[2]).invert().multiply(cineGiro(P.y,P.d,_cpQ[3])));if(P.tob&&P.tobW>0)L.an.quaternion.slerp(_cpQ[3].setFromEuler(_cpE.set(...P.tob)),P.tobW);{const g=2*Math.acos(Math.min(1,Math.abs(L.an.quaternion.w))),m=P.tope||CP_.tobillo;if(g>m)L.an.quaternion.slerp(_cpQ[3].identity(),1-m/g);}L.to.quaternion.identity();if(P.punta)L.to.rotation.x=P.punta;
}
// el codo queda afuera y el brazo no cruza el tronco; si la mano no alcanza el giro pedido, cede la muñeca y el punto de la palma llega igual (por eso las tres pasadas)
function cineBrazo(K,s,M){
  const q=cineMano(s,M.d,M.n,_cpQ[4]),c=M.corre||CP_.palma,A=s>0?K.armR:K.armL,W=_cpV[7],F=(K.cineF||(K.cineF={1:{e:new THREE.Vector3(),va:new THREE.Vector3()},[-1]:{e:new THREE.Vector3(),va:new THREE.Vector3()}}))[s],real=_cpQ[6].copy(q);
  if(F.t!==INT.t){F.t=INT.t;F.e.copy(F.va);F.max=CP_.giro;}
  for(let i=0;i<3;i++){
    W.set(-s*c[0],-c[1],-c[2]).multiplyScalar(K.player.scale.x).applyQuaternion(real);W.subVectors(M.c,W);
    tirAlcanza(K,s,W,q,M.codo||[0.7,-0.6,0.35],1,K.torso,0.12,F);A.wr.getWorldQuaternion(real);
  }
  if(M.dedos)MANOS.pide(K,s,M.dedos,1);
}
const _cpA=[];
function cinePosa(K,P,w=1){
  if(w<=0)return;const H=cineHuesos(K),p=K.player,e=K.player.scale.y;
  if(w<1){for(let i=0;i<H.length;i++)(_cpA[i]||(_cpA[i]=new THREE.Quaternion())).copy(H[i].quaternion);_cpV[5].copy(p.position);_cpQ[5].copy(p.quaternion);_cpV[6].copy(K.hips.position);}
  K.flipG.rotation.set(0,0,0);K.rig.rotation.set(0,0,0);K.hips.position.set(0,CP_.cad,0);K.hips.rotation.set(0,0,0);
  p.quaternion.copy(P.q);p.position.set(0,-CP_.cad*e,0).applyQuaternion(P.q).add(P.h);
  const g=(o,a)=>a?o.quaternion.setFromEuler(_cpE.set(a[0],a[1]||0,a[2]||0)):o.quaternion.identity();
  g(K.spine,P.sp);g(K.chest,P.ch);g(K.neck,P.nk);g(K.head,P.hd);
  p.updateWorldMatrix(true,false);K.chest.updateWorldMatrix(true,true);
  if(P.mira){ // busca el punto con el cuello y la cabeza
    const d=_cpV[0].copy(P.mira);K.neck.getWorldPosition(_cpV[1]);_cpV[1].y+=0.12;d.sub(_cpV[1]).applyQuaternion(K.chest.getWorldQuaternion(_cpQ[0]).invert());
    const m=P.miraW??1,y=clamp(Math.atan2(-d.x,-d.z),-1.15,1.15)*m,x=clamp(Math.atan2(d.y,Math.hypot(d.x,d.z)),-0.8,0.7)*m;
    K.neck.quaternion.setFromEuler(_cpE.set(x*0.4+(P.nk?.[0]||0),y*0.4,0));K.head.quaternion.setFromEuler(_cpE.set(x*0.6+(P.hd?.[0]||0),y*0.6+(P.hd?.[1]||0),P.hd?.[2]||0));
  }
  if(P.pR)cinePierna(K,1,P.pR);if(P.pL)cinePierna(K,-1,P.pL);
  p.updateWorldMatrix(true,true);
  if(P.R)cineBrazo(K,1,P.R);if(P.L)cineBrazo(K,-1,P.L);
  if(w<1){for(let i=0;i<H.length;i++)H[i].quaternion.copy(_cpA[i].slerp(H[i].quaternion,w));p.position.lerpVectors(_cpV[5],p.position,w);p.quaternion.copy(_cpQ[5].slerp(p.quaternion,w));K.hips.position.lerpVectors(_cpV[6],K.hips.position,w);}
  p.updateWorldMatrix(true,true);
}
// pega un objeto a una mano. corre: del centro de la muñeca al objeto · gira: giro del objeto respecto de la mano
function cineLleva(o,K,s,corre,gira){
  const A=s>0?K.armR:K.armL;A.wr.updateWorldMatrix(true,false);o.quaternion.copy(A.wr.getWorldQuaternion(_cpQ[0]));
  o.position.set(-s*corre[0],-corre[1],-corre[2]).multiplyScalar(K.player.scale.x).applyQuaternion(o.quaternion).add(_cpV[0].setFromMatrixPosition(A.wr.matrixWorld));if(gira)o.quaternion.multiply(gira);
}
// un punto de un hueso, en el mundo
const cineDe=(o,x,y,z,v=new THREE.Vector3())=>{o.updateWorldMatrix(true,false);return o.localToWorld(v.set(x,y,z));};

/* ---- horas de los gestos ---- */
const CT={llega:2.2,filtro:11,saca:12.1,suyo:12.7,suelta:13.6,pone:14.6,clic:15.1,jeringa:16.8,tapa:17.9,alza:18.45,pincha:19.2,fuera:21.2,radio:22.6,entrega:24.4,cierra:25,para:27.2,meParo:59.7,giro:61.8,suelto:63.2};
// me agarra del chaleco y me sacude: tres tirones disparejos, secos al subir y sueltos al caer. Después, dos palmadas en la mejilla. 0 quieto, 1 lo más arriba
const cineTiron=u=>u<0?0:u<0.11?suave(u/0.11):Math.exp(-(u-0.11)*5.5)*Math.cos((u-0.11)*8.5);
const cineRemece=t=>t>3.6&&t<6.4?cineTiron(t-3.7)+0.75*cineTiron(t-4.22)+1.1*cineTiron(t-4.62):0;
const cinePalmada=t=>[5.62,5.94].reduce((m,q)=>m+Math.sin(Math.PI*clamp((t-q)/0.24,0,1)),0);

/* ---- yo ---- O: mi escenario · n: 0 soy yo; los demás, tirados igual pero cada uno a su manera */
function cineYo(K,O,t,n=0){
  const s=suave,S=(f,l,y)=>cineS(O,f,l,y),D=(f,l,y)=>cineD(O,f,l,y),d=n*0.55,u=t-(n?d:0),r=n?0:cineRemece(t),pi=n?19.2+d:CT.pincha;
  const ag=u>pi?Math.exp(-(u-pi)*1.5)*s((u-pi)/0.09):0,tos=u>pi+1.3&&u<pi+3.4?Math.max(0,Math.sin((u-pi-1.3)*6.2))*(1-(u-pi-1.3)/2.1):0; // el golpe de la aguja y la tos de después
  const alza=n?0:cineEn(t,13.7,15.9,0.7),sube=s((u-(pi+2.4))/1.5),para=s((t-CT.meParo)/1),br=Math.sin(t*(u>pi?3.4:1.25)),aire=(u>pi?0.05:u>15.2?0.045:0.018)*br; // sube: se apoya en los codos
  const susto=INT_JEFE_DE.reduce((m,k)=>{const q=t-INT_.caen[k].t;return m+(q>0&&q<1.1?Math.exp(-q*4)*s(q/0.08):0);},0); // cada golpe se le mete en el cuerpo
  const atras=0.34*s((t-32)/1)+0.3*s((t-49)/1)+0.2*s((t-55.7)/0.8); // retrocede a tirones, sin quitarles la vista
  const lado=(n%2?-1:1);
  // la cadera al suelo y la espalda reclinada en la mochila; al despertar se apoya en los codos
  const F=0.72+atras,pel=0.1+0.1*sube,h=S(F,0.02*r,0.125+0.11*ag),q=cineGiro(D(Math.cos(pel),0.05*r,Math.sin(pel)),D(-Math.sin(pel),0.12*r,Math.cos(pel)));
  const P={h,q,sp:[-0.13-0.2*sube+0.42*ag+aire*0.6-0.16*tos-0.05*alza,0.04*r,0.02*lado],ch:[-0.15-0.22*sube+0.34*ag+aire-0.16*tos-0.08*alza-0.1*susto,0.06*r,0.07*r]};
  const cae=1-Math.max(alza,sube,ag*0.6); // la cabeza vencida: se va de lado y rueda cuando lo sacuden
  P.nk=[0.16*cae-0.18*alza+0.3*ag-0.2*tos,0.2*cae*lado+0.12*r,0.05*r];P.hd=[0.2*cae-0.2*alza+0.42*ag-0.25*tos+0.03*br*sube,0.42*cae*lado+0.2*r,0.14*cae*lado];
  if(!n&&t<7){ // cuelga de sus manos: el pecho sube con el tirón y la cabeza llega tarde
    const ta=cineRemece(t-0.1),pm=cinePalmada(t-0.2);P.sp[0]-=0.07*r;P.ch[0]-=0.17*r;P.nk[0]+=0.26*ta;P.hd[0]+=0.2*ta;P.hd[1]-=0.2*pm;P.nk[1]-=0.1*pm;
  }
  if(!n&&t>3&&t<pi&&!alza){P.mira=null;}
  if(sube>0){P.mira=n?S(-8,0,2):t<29.6?_cpV[11].copy(INT.g.cara||S(0.9,0.7,0.9)):cineMiraA(t);P.miraW=sube;}
  // piernas: una estirada y vencida hacia afuera, la otra recogida; con la aguja patean; despiertas, empujan la arena
  const e=k=>0.5+0.5*Math.sin(t*3.1+k),em=s((t-31.7)/0.3)*(1-s((t-58)/0.6)),pa=Math.sin(u*31)*ag,flojo=1-Math.max(sube,para); // flojo: el pie cuelga del tobillo; al apoyarse en los codos planta la suela
  const fR=0.72-0.66+atras*0.25+0.3*sube+0.1*em*e(0)+0.09*ag+0.05*pa,fL=0.72-0.55+atras*0.2+0.1*sube+0.12*em*e(2.6)+0.16*ag-0.05*pa;
  P.pR={p:S(fR,-0.2-0.02*r,0.075),d:D(-0.94,-0.24,0.05),y:D(0.05,0,1),tob:[-0.42-0.3*ag+0.1*pa,-0.1,0.16],tobW:flojo,tope:lerp(0.85,CP_.tobillo,para),r:D(-0.15,-0.5+0.3*sube,0.85)};
  P.pL={p:S(fL,0.17+0.02*r,0.075),d:D(-0.95,0.2,0.05),y:D(0.05,0,1),tob:[-0.3-0.3*ag-0.1*pa,0.08,-0.12],tobW:flojo,tope:lerp(0.85,CP_.tobillo,para),r:D(-0.1,0.55-0.35*sube,0.9)};
  // manos: caídas en la arena, distintas; se clavan con la aguja; después sostienen el cuerpo, y la derecha recibe la radio
  const cl=s((u-pi)/0.12)*(1-s((u-pi-2.2)/0.6)),apo=sube,xR=lerp(0.84,1.32,apo)+atras,xL=lerp(1.0,1.36,apo)+atras,y0=0.028;
  P.R={c:S(xR+0.02*r,lerp(-0.5,-0.4,apo)-0.05*ag,y0+0.05*Math.max(0,r)),d:D(-0.75+0.2*apo,-0.62,-0.05),n:apo>0.3?D(0,0,-1):D(0.1,0.25,lerp(1,-1,s(cl*3))),codo:[0.75,-0.1,0.65],dedos:cl>0.2?"garra":apo>0.3?"palma":"floja"};
  P.L={c:S(xL-0.03*r,lerp(0.5,0.42,apo)+0.04*ag,y0+0.06*Math.max(0,-r)),d:D(-0.6,0.76,-0.05),n:D(0,0,-1),codo:[0.75,-0.1,0.65],dedos:cl>0.2?"garra":apo>0.3?"palma":"floja"};
  if(!n&&t>CT.radio+0.6&&t<CT.meParo+0.6){ // alza la derecha a tomar la radio y después la aprieta contra el pecho
    const k=s((t-CT.radio-0.6)/0.9),g=s((t-CT.para+0.3)/0.9),pecho=cineS(O,1.02+atras,-0.05,0.5),R=cineRadioDonde(O,t);
    R.lerp(pecho,g);P.R.c.lerp(R,k);P.R.d=cineD(O,lerp(-0.75,-0.35,k),lerp(-0.62,0.9,k),lerp(-0.05,0.25,k));P.R.n=cineD(O,lerp(0,0.9,k),lerp(0,0.35,k),lerp(-1,-0.05,k));P.R.dedos=t>CT.entrega+0.25?"aparato":k>0.4?"abierta":"palma";P.R.corre=k>0.5?CP_.puno:CP_.palma;P.R.codo=[0.8,-0.7,0.2];
  }
  if(para>0)cineMeParo(K,O,t,P,F,para);
  return P;
}
// a quién miro mientras caen: al que le toca; si no, a Elisa
function cineMiraA(t){
  let i=-1;INT_JEFE_DE.forEach((k,n)=>{const q=INT_.caen[k].t;if(t>q-1.1&&t<q+2)i=n;});
  return i>=0?introCuaDonde(i,_cpV[11]):t>58.9?_cpV[11].set(INT.g.el.s.x,INT.g.el.s.y+0.6,INT.g.el.s.z):_cpV[11].copy(INT.g.cara||_cpV[11]);
}
// me paro: ruedo a una rodilla con la mano en la arena, me levanto mirándolos y doy la vuelta para correr
function cineMeParo(K,O,t,P,F,k){
  const s=suave,S=(f,l,y)=>cineS(O,f,l,y),D=(f,l,y)=>cineD(O,f,l,y),b=s((t-CT.meParo-0.75)/0.95),g=s((t-CT.giro)/1.15),a=Math.PI*(1-g),br=Math.sin(t*4.2);
  const X=lerp(F,lerp(0.85,0,s((t-CT.meParo-0.8)/2.2)),k),fr=D(Math.cos(a),Math.sin(a)*0.98,0),alto=lerp(0.125,lerp(0.46,0.735,b),k),inc=lerp(1,0.5-0.38*b+0.22*s((t-62.7)/0.5),k); // inclinado hacia adelante al empujar
  const h=S(X,0.02*Math.sin(t*2),alto),ar=new THREE.Vector3(fr.x*Math.sin(inc*0.55),Math.cos(inc*0.55),fr.z*Math.sin(inc*0.55)),q=cineGiro(ar,fr);
  P.h.copy(h);P.q.slerp(q,k);const m=(A,B)=>A.map((v,i)=>lerp(v,B[i]||0,k));
  P.sp=m(P.sp,[-inc*0.5+0.02*br,0,0]);P.ch=m(P.ch,[-inc*0.42+0.05*br,0.1*Math.sin(t*2.3),0]);P.nk=m(P.nk,[inc*0.3,0,0]);P.hd=m(P.hd,[inc*0.3,0,0]);
  P.miraW=(P.miraW??1)*(1-g);
  // un paso al girar: primero la izquierda, después la derecha
  const lt=D(Math.cos(a-1.57),Math.sin(a-1.57),0),pie=(l,ab,q)=>{const e=Math.sin(Math.PI*clamp((t-q)/0.55,0,1)),v=h.clone();v.addScaledVector(lt,l*0.11);v.addScaledVector(fr,ab);v.y=groundYAt(v.x,v.z,O.y+0.6)+0.09+0.09*e;return v;};
  const ro=1-b,R=pie(-1,lerp(0.02,0.24,ro),CT.giro+0.5),L=pie(1,lerp(-0.04,-0.3,ro),CT.giro);L.y+=0.02*ro;
  P.pR.p.lerp(R,k);P.pL.p.lerp(L,k);P.pR.d.lerp(fr,k);P.pL.d.lerp(_cpV[4].copy(fr).setY(-0.9*ro),k);for(const p of [P.pR,P.pL]){p.y.lerp(_cpV[4].copy(fr).multiplyScalar(p===P.pL?0.6*ro:0).setY(1),k);p.r.lerp(_cpV[4].copy(fr).setY(p===P.pL?-0.5*ro:0.4),k);}
  // la izquierda empuja la arena y se suelta; la derecha no suelta la radio
  const col=(l,ad,y)=>{const v=h.clone().addScaledVector(lt,l).addScaledVector(fr,ad);v.y=h.y+y;return v;},arena=S(X-0.32,0.34,0.03),cu=col(0.3,0.1,-0.02+0.02*br);
  const e1=k*(1-b);P.L.c.lerp(arena,k).lerp(cu,b);P.L.d.lerp(D(-0.9,0.3,-0.2),k).lerp(_cpV[4].copy(fr).multiplyScalar(0.25).setY(-1),b);P.L.n.lerp(_cpV[4].copy(lt).negate(),b);P.L.dedos=e1>0.4?"palma":"corre";
  P.R.c.lerp(col(-0.02,0.27,0.34),k);P.R.d.lerp(_cpV[4].copy(lt).addScaledVector(fr,0.5).setY(0.35),k);P.R.n.lerp(_cpV[4].copy(fr).negate(),k);P.R.dedos="aparato";P.R.corre=CP_.puno;P.R.codo=[0.8,-0.7,0.2];
}

/* ---- la radio de Elisa ---- dónde está mientras me la entrega */
const cineRadioDonde=(O,t)=>{const k=cineK(t,[[CT.radio,1.13,0.26,0.86],[CT.radio+0.7,1.08,0.06,0.7],[CT.radio+1.3,1.04,0.08,0.67],[CT.entrega,1.0,0.16,0.66],[CT.cierra+1.4,1.0,0.14,0.64],[CT.para,1.0,0.12,0.6]]);return cineS(O,...k);};
/* ---- Elisa ---- de que llega corriendo hasta que se para. Devuelve la postura y lo que hacen los dedos */
function cineElisa(K,O,t){
  const s=suave,S=(f,l,y)=>cineS(O,f,l,y),D=(f,l,y)=>cineD(O,f,l,y),r=cineRemece(t),Y=CUERPO,b=Math.sin(t*2.3),lleg=s((t-CT.llega)/0.75);
  // la cadera: llega deslizándose de rodillas; se echa encima para el filtro y la aguja
  const enc=cineEn(t,3.3,6.6,0.5)*0.6+cineEn(t,12,13.1,0.35)*0.75+cineEn(t,14,15.7,0.5)+0.1*Math.abs(r),alza=cineEn(t,CT.alza,CT.pincha,0.4),cae=s((t-CT.pincha+0.13)/0.15)*(1-s((t-CT.fuera)/0.7)),da=s((t-CT.radio-0.3)/0.9);
  const l=lerp(2.9,0.66,lleg)-0.05*enc-0.1*cae-0.06*da,h=S(1.12+0.02*b-0.05*da,l,0.44+0.05*alza-0.03*cae+0.1*(1-lleg)+0.008*b);
  const inc=0.34+0.34*enc-0.3*alza+0.5*cae-(t<7?0.17*cineRemece(t+0.04):0)+0.16*da+0.012*b,dir=D(cineK(t,[[0,0.05],[7,0.12],[13,0.1],[CT.jeringa,-0.12],[CT.radio,-0.12],[CT.para,-0.1]])[0],-1,0);
  const q=cineGiro(new THREE.Vector3(dir.x*Math.sin(inc*0.35),Math.cos(inc*0.35),dir.z*Math.sin(inc*0.35)),dir);
  const cara=cineDe(Y.head,0,0.1,-0.1),pecho=cineDe(Y.chest,0,0.09,-0.13),P={h,q,sp:[-inc*0.6,0.05*b,0.03*r],ch:[-inc*0.65+0.02*b,0.04*r-0.1*cae,-0.04*r],mira:cara};
  // rodilla derecha en la arena, pie izquierdo plantado del lado de mi cadera
  P.pR={p:S(1.3,l+0.36,0.14),d:D(0.05,0.55,-0.85),y:D(0.02,-0.85,-0.55),r:D(0.12,-0.75,-0.6),punta:0.7};P.pL={p:S(0.88,l-0.24,0.09),d:D(-0.12,-1,0),y:D(0,0,1),r:D(-0.12,-0.85,0.6)};
  // hacia dónde mira mi cara, y la suya
  const mf=new THREE.Vector3(0,0,-1).applyQuaternion(Y.head.getWorldQuaternion(_cpQ[0])),mu=new THREE.Vector3(0,1,0).applyQuaternion(_cpQ[0]);
  // mirar atrás, a los suyos
  const atras=Math.max(cineEn(t,8.4,10.6,0.5),cineEn(t,26.1,CT.para+1,0.45));if(atras>0)P.mira.lerp(S(-6,1.4,2.2),atras);
  if(t>16.7&&t<18.4)P.mira.lerp(cineDe(K.chest,0.1,0.1,-0.35),0.75*cineEn(t,16.7,18.4,0.3)); // mira lo que hace con las manos
  if(t>CT.radio&&t<24.3)P.mira.lerp(cineRadioDonde(O,t),0.6*cineEn(t,CT.radio,24.3,0.4));
  const Me=C=>({codo:[0.75,-0.55,0.3],...C});
  // reposo: la izquierda en mi hombro, la derecha en mi mejilla
  const hom=cineDe(Y.armL.sh,0.03,0.05,-0.05),mej=cineDe(Y.head,-0.075,0.075,-0.06);
  const agarra=cineEn(t,3.2,6.4,0.35),chal=cineDe(Y.chest,0.075,0.13,-0.15);
  P.L=Me({c:hom.clone().lerp(chal,agarra),d:D(0.35,-0.9,-0.2),n:D(-0.1,-0.2,-1),dedos:agarra>0.5?"puno":"sosten"});
  P.R=Me({c:mej.clone(),d:cineD(O,-0.05,-0.85,-0.45),n:D(-0.35,-0.45,-0.75),dedos:"sosten"});
  if(t<7){const k=1-s((t-2.8)/0.6);P.R.c.lerp(S(1.35,l-0.35,0.7),k);P.L.c.lerp(S(1.0,l-0.35,0.62),k);const c=cineEn(t,3.1,5.4,0.35),c2=cineDe(Y.chest,-0.05,0.15,-0.15);P.R.c.lerp(c2,c);if(c>0.5)P.R.dedos="puno";
    // los codos se abren al tirar y caen al soltar; la muñeca se dobla con el peso; la palmada sale de la mano, no del hombro
    P.R.codo=[0.9,-0.55+0.4*r,0.25+0.2*r];P.L.codo=[0.85,-0.65+0.35*r,0.25+0.2*r];P.R.d.y+=0.3*r*c;P.R.d.normalize();P.L.d.y+=0.35*r*agarra;P.L.d.normalize();
    const pm=cinePalmada(t);P.R.c.addScaledVector(P.R.n,-0.1*pm);P.R.d.addScaledVector(P.R.n,-0.45*pm).normalize();}
  // el filtro: la derecha tuerce el muerto y lo bota; va por el suyo; la izquierda me levanta la nuca; lo calza y tuerce
  if(t>=10.6&&t<CT.jeringa){
    const Bo=cineDe(Y.head,0,0.075,-0.175),Bs=cineDe(K.head,0,0.075,-0.185),sf=new THREE.Vector3(0,0,-1).applyQuaternion(K.head.getWorldQuaternion(_cpQ[1])),lat=D(0.1,-1,0.05);
    const en=(C,n,d,g=0)=>{const x=d.clone().addScaledVector(n,-d.dot(n)).normalize().applyAxisAngle(n,g);return{c:C,n,d:x};},toma=(A,k)=>{P.R.c.lerp(A.c,k);P.R.d=P.R.d.clone().lerp(A.d,k).normalize();P.R.n=P.R.n.clone().lerp(A.n,k).normalize();P.R.corre=CT.disco;P.R.dedos="tapa";};
    const n1=mf.clone().negate(),n2=sf.clone().negate();
    toma(en(Bo.clone().addScaledVector(mf,0.03),n1,lat,-0.9*s((t-11.5)/0.5)),s((t-10.7)/0.5));
    if(t>CT.saca-0.1){const k=s((t-CT.saca+0.1)/0.5);P.R.c.lerp(S(1.75,-0.3,0.72),k);P.R.d.lerp(D(0.8,-0.5,0.3),k).normalize();P.R.n.lerp(D(0.5,-0.5,-0.4),k).normalize();if(t>CT.saca+0.32)P.R.dedos="abierta";}
    if(t>CT.suyo)toma(en(Bs.clone().addScaledVector(sf,0.03),n2,D(-0.75,-0.1,0.55),0.9*s((t-13.2)/0.4)),s((t-CT.suyo)/0.55));
    if(t>CT.suelta){const k=s((t-CT.suelta)/0.95),A=en(Bo.clone().addScaledVector(mf,0.03+0.16*(1-s((t-14.35)/0.35))),n1,lat,0.75-1.2*s((t-CT.pone-0.05)/0.45));A.c.y+=0.12*Math.sin(Math.PI*k);toma(A,k);}
    const nu=s((t-13.7)/0.6)*(1-s((t-15.7)/0.5));P.L.c.lerp(cineDe(Y.head,0.01,0.0,0.105),nu);P.L.d.lerp(D(-0.15,-0.96,-0.1),nu);P.L.n.lerp(mf,nu);if(nu>0.4)P.L.dedos="sosten"; // la nuca
    const ma=cineEn(t,12.8,13.6,0.3);P.L.c.lerp(cineDe(K.head,-0.07,0.05,-0.12),ma);if(ma>0.4){P.L.d.lerp(D(0.5,-0.4,0.75),ma);P.L.n.lerp(D(0.6,0.6,-0.1),ma);P.L.dedos="sosten";}
    if(t>15.7){const k=s((t-15.7)/0.6);P.R.c.lerp(cineDe(K.chest,-0.02,0.1,-0.26),k);P.R.corre=CP_.palma;P.R.dedos="abierta";}
  }
  // la adrenalina: la saca del chaleco, la izquierda bota la tapa, la alza frente a la cara y cae con todo el peso
  if(t>=CT.jeringa-0.4&&t<CT.radio){
    const baja=new THREE.Vector3().subVectors(pecho,cineDe(K.chest,0,0.1,-0.35)).normalize(),fr=dir,iz=D(-1,-0.1,0);
    const vest=cineDe(K.chest,-0.075,0.09,-0.2),mue=cineDe(K.chest,0.05,0.12,-0.42),arr=cineDe(K.chest,0.17,0.43,-0.4),cl=pecho.clone().addScaledVector(baja,-0.135);cl.y+=0.02;
    P.R.corre=CP_.puno;P.R.c=mue.clone();const a=s((t-CT.jeringa+0.4)/0.5),b1=s((t-CT.jeringa-0.15)/0.55);P.R.c.copy(cineDe(K.chest,-0.02,0.1,-0.26)).lerp(vest,a).lerp(mue,b1);
    let d=fr.clone().lerp(iz,0.55).setY(0.12).normalize(),n=iz.clone().lerp(fr,-0.55).normalize();
    const al=s((t-CT.alza+0.1)/0.45),go=clamp((t-CT.pincha+0.13)/0.13,0,1);P.R.c.lerp(arr,al).lerp(cl,go*go);
    if(al>0){ // la mano va siempre delante de su pecho y se mueve con él: el brazo no se dobla hacia la espalda ni cuando se deja caer encima
      const z=pecho.clone().sub(P.R.c).normalize().lerp(baja,go).normalize();d=fr.clone().multiplyScalar(0.45+0.55*go).setY(0.9*(1-go));d.addScaledVector(z,-d.dot(z)).normalize();n=new THREE.Vector3().crossVectors(d,z);} // z: hacia dónde apunta la aguja
    P.R.d=d;P.R.n=n;P.R.codo=al>0.3?[0.8,lerp(-0.5,-0.35,go),0.1]:[0.8,-0.5,0.2];P.R.dedos=t>CT.jeringa&&t<CT.pincha+0.15?"jeringa":t>=CT.pincha?"empuja":"abierta";
    if(t>CT.fuera){const k=s((t-CT.fuera)/0.55);P.R.c.lerp(S(1.6,0.45,0.75),k);if(t>CT.fuera+0.45)P.R.dedos="abierta";}
    const ta=cineEn(t,17.35,18.3,0.35),bo=s((t-CT.tapa)/0.35);P.L.c.lerp(cineAguja(K,0.13),ta);if(ta>0.05){P.L.c.lerp(cineDe(K.chest,-0.3,0.05,-0.35),bo*Math.min(1,ta*2));P.L.d.lerp(D(0.85,-0.35,0.2),ta).normalize();P.L.n.lerp(D(0.3,0.75,0.1),ta).normalize();P.L.dedos=bo>0.6?"abierta":"pinza";P.L.corre=ta>0.5?[0.03,0.13,0.04]:CP_.palma;}
    const af=s((t-18.5)/0.4);P.L.c.lerp(hom,af);if(af>0.4)P.L.dedos="sosten"; // me afirma el hombro
  }
  // su radio: se la saca de la correa, me la pone en la mano y me cierra los dedos con las dos
  if(t>=CT.radio-0.35){
    const R=cineRadioDonde(O,t),k=s((t-CT.radio+0.35)/0.6),corr=cineDe(K.chest,-0.12,0.16,-0.17),sale=s((t-CT.radio-0.25)/0.5),su=s((t-CT.cierra-0.1)/0.4);
    P.R.c.lerp(corr,k).lerp(R,sale);P.R.corre=k>0.6?CP_.puno:CP_.palma;P.R.d.lerp(D(-0.55,-0.75,0.15),k).normalize();P.R.n.lerp(D(-0.8,0.55,0),k).normalize();P.R.dedos=k>0.8?"aparato":"abierta";
    if(su>0){const m=cineDe(Y.armR.wr,0.02,-0.09,0.05);P.R.c.lerp(m,su);P.R.d.lerp(D(-0.35,-0.85,0.25),su).normalize();P.R.n.lerp(D(-0.9,0.3,-0.1),su).normalize();P.R.corre=su>0.5?[0.05,0.09,0]:CP_.puno;P.R.dedos=su>0.5?"sosten":"abierta";}
    const j=s((t-CT.entrega-0.1)/0.5);P.L.c.lerp(cineDe(Y.armR.wr,0.05,-0.07,-0.02),j);P.L.d.lerp(D(0.3,-0.92,0.1),j).normalize();P.L.n.lerp(D(0.85,-0.1,0.3),j).normalize();P.L.corre=j>0.5?[0.055,0.09,0]:CP_.palma;if(j>0.5)P.L.dedos="sosten";
  }
  return P;
}
CT.disco=[0.054,0.07,0.012]; // de la muñeca al centro del filtro
// la punta de la jeringa que lleva Elisa, a m del centro
const cineAguja=(K,m)=>cineDe(K.armR.wr,-CP_.puno[0],-CP_.puno[1],-CP_.puno[2]+m);
