/* Metrorunners · js/juego/vecinos-poses.js — cómo hace cada cosa la gente de PM-01: sentarse con los pies quietos en el piso, acostarse, comer, jugar a las cartas, coser, revolver la olla,
   revisar las conservas, girar la rueda y saltar el luche. Solo dibujo; quién hace qué lo dice vecinos.js y dónde está cada uno, vecinos-vista.js.
   o = {id, K, s, al: alto, q: su sitio, A: vecAsiento, u: cuánto está sentado, a: acostado, m: cuánto tiene las cosas en la mano (0 a 1 las tres), t: s que lleva ahí, sem: semilla, mira: punto o null}
   Script clásico: va después de vecinos-objetos.js. */
"use strict";
const _vpv=Array.from({length:12},()=>new THREE.Vector3()),_vpQ=Array.from({length:6},()=>new THREE.Quaternion()),_vpM=new THREE.Matrix4(),VPO_Y=new THREE.Vector3(0,1,0);
const _vpS=(a,b,x)=>suave(clamp((x-a)/(b-a),0,1)); // 0 antes de a, 1 después de b
// un punto respecto de su cadera sentada: fw adelante, r a la derecha, y sobre el piso (m)
const vpoP=(o,v,fw,r,y)=>{const g=o.A.giro,s=Math.sin(g),c=Math.cos(g);return v.set(o.A.x-s*fw+c*r,VEV_.piso+y,o.A.z-c*fw-s*r);};
const vpoD=(o,v,fw,r,y)=>{const g=o.A.giro,s=Math.sin(g),c=Math.cos(g);return v.set(-s*fw+c*r,y,-c*fw-s*r).normalize();};
// giro de una mano con los dedos hacia f y la palma mirando hacia n
const vpoGiro=(q,f,n,s)=>{const d=_vpv[10].copy(n).addScaledVector(f,-n.dot(f)).normalize().multiplyScalar(-s);return ragMarco(q,_vpv[11].copy(f).negate(),d);};
// la mano s con los dedos en P (no la muñeca)
function vpoMano(o,s,P,f,n,como,w,cierra=1,codo=[0.42,-0.88,0.2]){
  if(w<=0.001)return;const q=vpoGiro(_vpQ[0],f,n,s),W=_vpv[9].copy(P).addScaledVector(f,-0.095*o.al);
  tirAlcanza(o.K,s,W,q,codo,w);MANOS.pide(o.K,s,como,cierra*w);(s>0?o.K.armR:o.K.armL).sh.updateWorldMatrix(false,true);
}
// dónde quedaron de verdad los dedos: si el brazo no alcanza, lo que lleva se queda con la mano
const vpoDedos=(o,s,v)=>{const A=s>0?o.K.armR:o.K.armL;return A.wr.localToWorld(v.set(0,-0.095,0));};
// una herramienta con mango: la punta en T, el mango hacia g, y la mano a L de la punta. w: cuánto va en la mano (0: donde estaba)
function vpoHerramienta(o,s,H,T,g,L,f,n,como,w,wm=w){
  const P=_vpv[7].copy(T).addScaledVector(g,L),q=_vpQ[1].setFromUnitVectors(VPO_Y,g);vpoMano(o,s,P,f,n,como,wm);
  if(w<=0.001)return;const d=vpoDedos(o,s,_vpv[8]).sub(P);if(d.length()>0.25*o.al)d.setLength(0.25*o.al);
  P.addScaledVector(g,H.userData.l-L).add(d);if(H.parent!==VOB.palo.parent)VOB.palo.parent.attach(H);H.position.lerp(P,w);H.quaternion.slerp(q,w);
}

/* ---- el cuerpo ---- */
// los ángulos que pide a animarCuerpo; los brazos y las piernas que tocan algo van después (vpoDespues)
function vpoGesto(o){
  const K=o.K,q=o.q,t=o.t+o.sem,u=suave(o.u),como=q?q[3]:"",br=0.018*Math.sin(t*1.5),viejo=o.edad==="mayor"?0.08:0;
  if(!q||o.u<=0&&o.m<=0&&o.luc==null){K.gesto=null;return;}
  const baja=Math.sin(Math.PI*clamp(o.u,0,1)),P={spRX:-0.08*u-viejo*u-0.42*baja+br,chRX:-0.06*u-viejo*u-0.2*baja+br,hdRX:0.05*u+0.25*baja,hdRY:0,hdRZ:0,chRY:0,spRZ:0,chRZ:0,shLX:0.35*u,shRX:0.35*u,shLZ:-0.12,shRZ:0.12,elL:0.25+0.7*u,elR:0.25+0.7*u,hipsRX:0,hipsRY:0,hipsRZ:0,bob:0};
  if(!o.A.sienta)Object.assign(P,{thLX:0.05,thRX:-0.02,knL:0.07,knR:0.05,thLZ:-0.07,thRZ:0.07,anL:0.02,anR:0.04});
  const m=o.m;
  if(como==="come"){const r=Math.sin(Math.PI*clamp(m*1.15,0,1)),c=o.cuch||0;const h=o.ham||0,b=suave(o.brinda||0),g=0.06+0.1*h;P.spRX-=0.24*r+g*m*(1-c*(1-0.6*h))-0.1*b;P.chRX-=0.2*r+g*0.8*m*(1-c*(1-0.6*h))-0.1*b;P.hdRX+=0.12*r-(0.12+(o.falda?-0.2:0.14)*h)*m*(1-c)*(1-b);}
  else if(como==="cose"){P.spRX-=0.06*m+0.2*Math.sin(Math.PI*m);P.chRX-=0.12*m+0.15*Math.sin(Math.PI*m);P.hdRX-=0.18*m;}
  else if(como==="naipes"){P.spRX-=0.05*m+0.26*Math.sin(Math.PI*m)+0.2*(o.tira||0);P.chRX-=0.06*m+0.18*Math.sin(Math.PI*m)+0.14*(o.tira||0);}
  else if(como==="revuelve"){P.spRX=-0.1*m;P.chRX=-0.08*m;P.hdRX=-0.26*m;P.chRZ=0.03*Math.sin(o.vuelta||0)*m;P.shLX=0.35*m;P.elL=0.25+0.95*m;P.shLZ=-0.35*m-0.1;}
  else if(como==="cuenta"){const b=o.dobla||0;P.spRX=-0.62*b-0.03;P.chRX=-0.42*b-0.05;P.hdRX=0.2*b-0.12*m;P.thLX=0.5*b+0.05;P.thRX=0.35*b-0.02;P.knL=0.75*b+0.07;P.knR=0.7*b+0.05;P.anL=0.25*b+0.02;P.anR=0.35*b+0.04;}
  else if(como==="vela"){const y=0.03*Math.sin(t*0.45);P.spRX=-0.05*m+br*0.8;P.chRX=-0.12*m+br;P.nkRX=-0.16*m;P.hdRX=-0.3*m+y*m;P.hdRZ=0.05*Math.sin(o.sem*2)*m;P.shLX=P.shRX=0.2*m;P.elL=P.elR=0.25+0.55*m;}
  else if(como==="gira"){const v=o.vuelta||0;P.spRX=(-0.1-0.05*Math.cos(v))*m;P.chRX=(-0.22-0.1*Math.cos(v))*m;P.chRY=0.1*Math.sin(v)*m;P.spRZ=0.04*Math.sin(v)*m;P.hdRX=0.12*m;P.thLX=0.24*m;P.knL=0.22*m;P.thRX=-0.16*m;P.knR=0.14*m;P.anR=0.2*m;}
  if(o.a>0){const a=suave(o.a);for(const n in P)P[n]*=1-a;P.spRX+=0.5*Math.sin(Math.PI*a)*-1+br*0.6;P.chRX+=br*0.8-0.25*Math.sin(Math.PI*a);P.hdRX+=0.12*a;P.nkRX=0.12*a;P.shLZ=-0.12;P.shRZ=0.12;}
  const G=K.gesto&&K.gesto.vec?K.gesto:(K.gesto={vec:true,para:true,w:0});G.P=P;G.w=clamp(Math.max(o.u*5,o.m*4,o.a,o.luc!=null?1:0),0,1);
}
// las piernas, con los dos pies plantados mientras la cadera baja. Deja la cadera en su lugar
function vpoPiernas(o){
  const K=o.K,A=o.A,al=o.al,e=suave(o.u),w=Math.min(1,o.u*6),{muslo:a,canilla:b,tobillo:h,cadera:C}=VPIE;
  const hip=lerp(C*al,A.hip,e),atras=lerp(A.f,0,e),pie=lerp(h*al,Math.max(h*al,A.hip-(a*0.32+b)*al),e*e),dx=(A.f-atras)/al,dy=(hip-pie)/al,D=clamp(Math.hypot(dx,dy),0.12,a+b-0.002);
  const th=Math.atan2(dx,dy)+Math.acos(clamp((a*a+D*D-b*b)/(2*a*D),-1,1)),kn=Math.PI-Math.acos(clamp((a*a+b*b-D*D)/(2*a*b),-1,1)),ab=0.05+0.07*e;
  for(const [L,s] of[[K.legL,-1],[K.legR,1]]){L.th.rotation.set(lerp(L.th.rotation.x,th,w),0,lerp(L.th.rotation.z,s*ab,w));L.kn.rotation.set(lerp(L.kn.rotation.x,-kn,w),0,0);L.an.rotation.set(lerp(L.an.rotation.x,kn-th,w),0,lerp(L.an.rotation.z,-s*ab,w));L.to.rotation.x*=1-w;}
  vpoCadera(o,vpoP(o,_vpv[0],atras,0,hip),w);
}
function vpoCadera(o,P,w){const K=o.K;K.player.updateMatrixWorld(true);const c=K.hips.getWorldPosition(_vpv[1]);K.player.position.addScaledVector(_vpv[2].copy(P).sub(c),w);K.player.updateMatrixWorld(true);}
// del borde de la cama a tendido: gira entero hacia la cabecera, sube las piernas dobladas y las estira
function vpoAcuesta(o){
  const K=o.K,A=o.A,al=o.al,q=o.q,a=suave(o.a),d=q[5]||-1,sale=_vpQ[2].setFromAxisAngle(VPO_Y,A.giro);
  _vpM.makeBasis(_vpv[3].set(d,0,0),_vpv[4].set(0,0,d),_vpv[5].set(0,-1,0));const fin=_vpQ[3].setFromRotationMatrix(_vpM);
  const ga=suave(clamp(o.a/0.8,0,1));K.player.quaternion.copy(sale).slerp(fin,ga);
  const est=_vpS(0.55,1,o.a),dob=_vpS(0,0.4,o.a),v=0.1*Math.sin(o.sem*3);
  for(const [L,s] of[[K.legL,-1],[K.legR,1]]){const x0=L.th.rotation.x,k0=L.kn.rotation.x;
    L.th.rotation.set(lerp(lerp(x0,1.75,dob),0.03+(s>0?0.1+v*0.5:0),est),0,lerp(L.th.rotation.z,s*0.09,est));L.kn.rotation.set(lerp(lerp(k0,-1.75,dob),-(s>0?0.22+v:0.05),est),0,0);L.an.rotation.set(lerp(L.an.rotation.x,-0.35,a),0,0);}
  const P=_vpv[0].set(lerp(A.x,q[0],ga),VEV_.piso+lerp(A.hip,q[4]+0.115*al,ga)+0.05*Math.sin(Math.PI*a),lerp(A.z,q[1]+(q[5]||-1)*vobSube(al),ga));vpoCadera(o,P,1);
  K.neck.rotation.x=lerp(K.neck.rotation.x,VEV_.almohada,_vpS(0.6,1,o.a)); // la almohada le levanta la cabeza
  // una mano en la guata y la otra al lado
  const w=_vpS(0.45,0.95,o.a);if(w>0){tirMiembro(K.armR.sh,K.armR.el,0.45,-0.9,0.12,-0.88,-0.3,-0.36,1,w);tirMiembro(K.armL.sh,K.armL.el,-0.3,-0.94,0.1,-0.12,-0.98,-0.05,1,w);MANOS.pide(K,0,"floja",w);}
}
// la vista: hacia un punto, de a poco, sin pasarse de lo que da el cuello
function vpoMira(o,dt){
  const K=o.K,H=K.head;H.rotation.order="YXZ";let x=H.rotation.x,y=H.rotation.y,w=0;
  if(o.mira&&o.a<0.05){const h=H.getWorldPosition(_vpv[0]),d=_vpv[1].copy(o.mira).sub(h).applyQuaternion(K.neck.getWorldQuaternion(_vpQ[4]).invert()),Y=Math.atan2(-d.x,-d.z),X=Math.atan2(d.y,Math.hypot(d.x,d.z));
    if(Math.abs(Y)<1.75){w=1;o.vy+=(clamp(Y,-1.05,1.05)-o.vy)*(1-Math.exp(-dt*4.5));o.vx+=(clamp(X,-0.6,0.45)-o.vx)*(1-Math.exp(-dt*4.5));}}
  o.vw+=clamp(w-o.vw,-dt*2,dt*2);if(o.vw<=0){o.vy=y;o.vx=x;return;}const e=suave(o.vw);H.rotation.x=lerp(x,o.vx,e);H.rotation.y=lerp(y,o.vy,e);H.updateMatrixWorld(true);
}

/* ---- lo que hace con las manos ---- cada una, con m de 0 (no toca nada) a 1 */
// la derecha suelta la cuchara y te agradece: al pecho o en alto, moviéndola
function vpoGracias(o,w){
  const al=o.al;
  if(o.gracias==="pecho")vpoMano(o,1,o.K.chest.localToWorld(_vpv[6].set(-0.03,0.05,-0.16)),vpoD(o,_vpv[3],0.12,-0.9,0.4),vpoD(o,_vpv[4],-1,-0.1,0),"palma",w,0.8,[0.55,-0.8,0]);
  else{ // la palma hacia donde estás, con el brazo estirado y lejos de la cabeza
    const v=Math.sin((o.br||0)*7),g=o.A.giro,x=st.x-o.A.x,z=st.z-o.A.z,d=Math.hypot(x,z)||1,fw=Math.max(0.35,-(x*Math.sin(g)+z*Math.cos(g))/d),r=Math.max(0.1,(x*Math.cos(g)-z*Math.sin(g))/d),l=Math.hypot(fw,r),a=fw/l,b=r/l;
    vpoMano(o,1,vpoP(o,_vpv[6],0.42*a*al,(0.18+0.42*b+0.04*v)*al,o.A.hip+0.68*al),vpoD(o,_vpv[3],0.12*a-0.28*v*b,0.12*b+0.28*v*a,1),vpoD(o,_vpv[4],a,b,0.1),"abierta",w,1,[0.3,-1,0.2]);
  }
}
const VPO_HACE={
  sentado(o){ // las manos en los muslos o una sobre otra
    const w=_vpS(0.55,1,o.u)*(1-_vpS(0,0.4,o.a)),al=o.al,h=o.A.hip+0.085*al,junta=o.sem%2>1;if(w<=0)return;
    for(const s of[1,-1])vpoMano(o,s,vpoP(o,_vpv[6],junta?0.2*al+(s>0?0.02:0):0.3*al,s*(junta?0.015:0.115)*al,h+(junta&&s>0?0.035:0.0)),vpoD(o,_vpv[5],junta?0.45:1,junta?-s*0.8:0.1*s,-0.12),_vpv[4].set(0,-1,0),"palma",w,0.7);
  },
  cama(o){VPO_HACE.sentado(o);},
  come(o){ // con hambre, dos de cada tres veces la cuchara no llega a subir. o.brinda: levanta el tazón hacia ti (recibe-comida.js)
    const i=o.k,T=VOB.tazon[i],C=VOB.cuchara[i],al=o.al,m=o.m,al1=_vpS(0,0.42,m),de=T.userData.de,h=(o.falda=Math.hypot(de.x-o.x,de.z-o.z)>0.55*al)?(o.ham||0)*(1-suave(o.brinda||0)):0,sube=_vpS(0.42,0.85,m),w3=_vpS(0.7,1,m); // falda: a los niños la mesa les queda lejos; con hambre el tazón va en las piernas, que en alto les tapaba la cara y les doblaba el brazo hacia atrás
    if(m<=0){VPO_HACE.sentado(o);if(o.usa){vobSuelta(T);vobCucharaEn(i);o.usa=false;}return;}o.usa=true;
    const c=((o.t+o.sem)%5.4),b=suave(o.brinda||0),s=_vpS(0.7,1.4,c)*(1-_vpS(1.85,2.6,c))*(Math.floor((o.t+o.sem)/5.4)%3?1-(o.ham||0):1)*(1-(o.vac||0)),gr=o.gracias?b:0;o.cuch=s*w3;
    const B=T.position.copy(T.userData.de).lerp(vpoP(o,_vpv[6],(0.27+0.15*b+0.09*h)*al,-0.05*al*(1-h),o.A.hip+(0.27+0.09*b-0.13*h)*al),sube);B.y+=0.05*Math.sin(Math.PI*sube);T.rotation.y=2.2*(1-sube);
    if(m<0.5)VPO_HACE.sentado({...o,u:o.u*(1-al1)});
    // la izquierda lo abraza por el lado y después por abajo
    const f=vpoD(o,_vpv[3],0.8,0.45,0.05),n=vpoD(o,_vpv[4],0,0.8,0.25+0.5*sube);vpoMano(o,-1,_vpv[5].copy(B).addScaledVector(n,-0.062).setY(B.y+lerp(0.035,0.012,sube)),f,n,"rollo",al1);
    // la derecha: del tazón a la boca
    const boca=o.K.head.localToWorld(_vpv[6].set(0,0.052,-0.112)),hondo=_vpv[2].copy(B);hondo.y+=0.03+0.05*_vpS(2.6,3.2,c)*(1-_vpS(4.8,5.4,c));const P=hondo.lerp(boca,s);P.y+=0.03*Math.sin(Math.PI*s);
    const g=vpoD(o,_vpv[1],lerp(-0.25,0.5,s),lerp(0.6,0.85,s),lerp(0.75,-0.05,s)),fd=vpoD(o,_vpv[3],lerp(0.6,-0.05,s),lerp(-0.6,-0.5,s),lerp(-0.4,0.72,s)),nn=vpoD(o,_vpv[4],lerp(-0.4,-0.9,s),-0.35,lerp(-0.8,0.1,s));
    vpoHerramienta(o,1,C,P,g,0.12,fd,nn,"pinza",gr>0.35?0:w3,_vpS(0.5,0.75,m)*(1-gr));if(gr>0){if(gr>0.35)vobCucharaEn(i);vpoGracias(o,gr);}if(w3<=0&&C.parent!==T)vobCucharaEn(i);
  },
  naipes(o){
    const i=o.k,N=VOB.naipes[i],D=N.userData,al=o.al,m=o.m,w=_vpS(0,0.4,m),sube=_vpS(0.45,1,m),ch=N.children;
    if(m<0.5)VPO_HACE.sentado({...o,u:o.u*(1-w)});
    const arr=_vpv[1].copy(vpoD(o,_vpv[1],0.35,0,0.94)),ad=vpoD(o,_vpv[2],1,0,0); // en la mesa, boca abajo; en la mano, paradas y con la cara hacia él
    _vpM.makeBasis(_vpv[3].crossVectors(_vpv[4].set(0,-1,0),_vpv[5].copy(ad).negate()),_vpv[4],_vpv[5]);const q0=_vpQ[2].setFromRotationMatrix(_vpM);
    const y=vpoD(o,_vpv[4],-0.94,0,0.35),z=_vpv[5].copy(arr).negate();_vpM.makeBasis(_vpv[3].crossVectors(y,z),y,z);const q1=_vpQ[3].setFromRotationMatrix(_vpM);
    N.quaternion.copy(q0).slerp(q1,sube);const H=N.position.copy(D.de).lerp(vpoP(o,_vpv[6],0.29*al,-0.05*al,o.A.hip+0.3*al),sube);ch.forEach((c,k)=>{if(k<3||!(o.tira>0))c.rotation.y=(1.5-k)*0.21*sube;});
    vpoMano(o,-1,_vpv[0].copy(H).addScaledVector(arr,0.012*sube),vpoD(o,_vpv[3],0.75,0.5,0.35*sube),vpoD(o,_vpv[2],-0.1-0.4*sube,0.55*sube,lerp(-1,0.35,sube)),"pinza",w,0.9);
    // cada tanto baja una, la mira un rato y la vuelve a tomar
    const T=11,c=(o.t+o.sem*2.3)%T,vale=m>=1&&o.t>1.5,ida=vale?_vpS(1,1.6,c):0,baja=vale?_vpS(1.7,2.5,c)*(1-_vpS(7.2,8,c)):0,suelta=vale?_vpS(2.5,2.9,c)*(1-_vpS(6.5,7.1,c)):0,junto=vale?ida*(1-_vpS(8.1,8.7,c)):0;o.tira=baja*(1-suelta);
    const X=ch[3];N.updateMatrixWorld(true);const a=N.localToWorld(_vpv[2].set(-0.03,0,-0.06)),b=_vpv[3].copy(D.de).setY(D.de.y+0.004).addScaledVector(vpoD(o,_vpv[4],1,0,0),0.1);
    const P=a.lerp(b,baja);P.y+=0.05*Math.sin(Math.PI*baja);
    if(baja>0){N.worldToLocal(X.position.copy(P));X.quaternion.copy(N.quaternion).invert().multiply(_vpQ[4].copy(q1).slerp(q0,baja));X.position.add(_vpv[5].set(0,0,0.05).applyQuaternion(X.quaternion));}else X.position.set(0,0.0027,0);
    vpoMano(o,1,P,vpoD(o,_vpv[4],0.8,-0.35,lerp(0.3,-0.4,baja)),vpoD(o,_vpv[5],lerp(0.1,0,baja),lerp(-0.9,0,baja),lerp(-0.2,-1,baja)),"pinza",junto*(1-suelta)*w,0.8);
    if(junto*(1-suelta)<0.99&&m>=0.5){const o2=junto*(1-suelta);vpoMano(o,1,vpoP(o,_vpv[6],0.29*al,0.12*al,o.A.hip+0.095*al),vpoD(o,_vpv[5],1,0.05,-0.1),_vpv[4].set(0,-1,0),"palma",(1-o2)*1,0.7);if(o2>0.001)vpoMano(o,1,P,vpoD(o,_vpv[4],0.8,-0.35,lerp(0.3,-0.4,baja)),vpoD(o,_vpv[5],0,lerp(-0.9,0,baja),lerp(-0.2,-1,baja)),"pinza",o2,0.8);}
  },
  cose(o){
    const i=o.k,al=o.al,m=o.m,w=_vpS(0,0.35,m),k=_vpS(0.35,1,m),R=VOB.ropa[i],{n,h}=VOB.aguja[i];
    if(m<0.4)VPO_HACE.sentado({...o,u:o.u*(1-w)});
    const L=vpoP(o,_vpv[6],0.25*al,0,o.A.hip+0.075*al);vobRopa(i,clamp((m-0.35)/0.65,0,1),[L.x,L.y,L.z,o.A.giro]);n.visible=h.visible=k>=1;if(m<=0)return;
    const izq=_vpv[0].copy(R.position).add(vpoD(o,_vpv[1],0,-1,0).multiplyScalar(0.1*al));izq.y+=0.04;vpoMano(o,-1,izq,vpoD(o,_vpv[2],0.75,0.6,-0.15),_vpv[4].set(0,-1,0),"garra",w,0.5);
    const c=((o.t+o.sem)%3.4)/3.4,tira=_vpS(0.12,0.5,c)*(1-_vpS(0.66,0.98,c)),N=_vpv[3].copy(R.position).add(vpoD(o,_vpv[1],0.35,0.2,0).multiplyScalar(0.07));N.y+=0.055;
    const P=_vpv[5].copy(N).add(vpoD(o,_vpv[1],-0.25,0.75,0.75).multiplyScalar((0.02+0.26*tira)*al));const der=_vpv[2].copy(R.position).add(vpoD(o,_vpv[1],0,1,0).multiplyScalar(0.1*al));der.y+=0.04;P.lerp(der,1-k);
    const fd=vpoD(o,_vpv[4],0.45,-0.75,lerp(-0.45,0.1,tira));vpoMano(o,1,P,fd,vpoD(o,_vpv[1],-0.4,-0.25,-0.85),"pinza",w);
    if(n.visible){const D=vpoDedos(o,1,_vpv[2]);n.position.copy(D).addScaledVector(fd,0.018);n.quaternion.setFromUnitVectors(VPO_Y,_vpv[1].copy(fd).negate());
      const a=h.geometry.attributes.position;for(let j=0;j<6;j++){const t=j/5;a.setXYZ(j,lerp(N.x,D.x,t),lerp(N.y-0.012,D.y,t)-0.03*Math.sin(Math.PI*t)*(1-0.7*tira),lerp(N.z,D.z,t));}a.needsUpdate=true;}
  },
  revuelve(o,dt){
    const w=_vpS(0,1,o.m);if(w<=0){if(o.usa){vobPalo();o.usa=false;}return;}o.usa=true;o.vuelta=(o.vuelta||0)+dt*2.5*w*(0.75+0.25*Math.sin(o.t*0.37));
    const [x,y,z]=VEV_.olla,v=o.vuelta,T=_vpv[6].set(x+Math.cos(v)*0.058,y+0.05,z+Math.sin(v)*0.058);
    vpoHerramienta(o,1,VOB.palo,T,vpoD(o,_vpv[1],-0.62+0.1*Math.sin(v),0.25+0.12*Math.cos(v),0.72),0.2,vpoD(o,_vpv[3],0.85,-0.3,-0.2),vpoD(o,_vpv[4],0.1,-0.75,-0.6),"rollo",w);
    vpoMano(o,-1,vpoP(o,_vpv[5],0.27*o.al,-0.2,0.838),vpoD(o,_vpv[3],0.85,-0.35,-0.05),_vpv[4].set(0,-1,0),"palma",w); // la otra, apoyada en la mesa
  },
  cuenta(o,dt){
    const m=o.m,L=VOB.lata,D=L.userData.de,al=o.al,T=9.5;if(m<=0){o.dobla=0;o.ocupa=false;if(o.usa){vobSuelta(L);o.usa=false;}return;}o.usa=true;
    if(m<1){o.ciclo=0;}else o.ciclo=(o.ciclo||0)+dt;const c=o.ciclo%T;if(o.sale&&c<0.1){o.ocupa=false;o.ciclo=0;}else o.ocupa=c>0.05;
    const va=_vpS(0.2,1.5,c)*(1-_vpS(7.8,9,c)),alza=_vpS(1.7,3,c)*(1-_vpS(6.1,7.4,c));o.dobla=va*(1-alza);
    const P=_vpv[6].copy(D).lerp(vpoP(o,_vpv[5],0.29*al,0.07*al,1.12*al),alza),w=va;P.y+=0.05+0.22*(1-va)*(1-alza)+0.08*Math.sin(Math.PI*alza);
    const f=vpoD(o,_vpv[3],0.75,-0.5,lerp(-0.5,0.25,alza)),n=vpoD(o,_vpv[4],0.15,-0.8,lerp(-0.5,0.1,alza)),B=_vpv[2].copy(P).addScaledVector(n,-0.042);vpoMano(o,1,B,f,n,"rollo",w);
    if(alza>0){const d=vpoDedos(o,1,_vpv[1]);L.position.copy(d).addScaledVector(n,0.042);L.position.y-=0.05;L.rotation.set(0.5*alza*Math.sin(o.t*1.3),1.4*Math.sin(o.t*0.9)*alza,0.25*alza);}else vobSuelta(L);
    const iz=_vpS(3,3.7,c)*(1-_vpS(5.6,6.2,c));if(iz>0)vpoMano(o,-1,_vpv[2].copy(L.position).setY(L.position.y+0.03).add(vpoD(o,_vpv[1],0,-1,0).multiplyScalar(0.045)),vpoD(o,_vpv[3],0.8,0.45,0.2),vpoD(o,_vpv[4],0,0.85,0.3),"rollo",iz);
  },
  vela(o){ // las manos juntas adelante, una sobre la otra
    const w=_vpS(0,1,o.m),al=o.al;if(w<=0)return;const y=0.84*al+0.004*Math.sin(o.t*1.5);
    for(const s of[-1,1])vpoMano(o,s,vpoP(o,_vpv[6],(s>0?0.2:0.165)*al,-s*0.035*al,y-0.02*al),vpoD(o,_vpv[5],0.25,-s*0.72,-0.62),vpoD(o,_vpv[4],-0.9,0,-0.35),"palma",w,0.6);
  },
  gira(o,dt){
    const w=_vpS(0,1,o.m),R=VOB.rueda;if(w<=0){o.fuerza=0;return;}o.vuelta=(o.vuelta||0)+dt*2.5*_vpS(0.7,1,o.m)*(1+0.16*Math.sin(R.rotation.z));R.rotation.z=o.vuelta;o.fuerza=_vpS(0.9,1,o.m);
    R.updateMatrixWorld(true);const M=R.localToWorld(_vpv[6].set(0.24,0,0.17));vpoMano(o,1,M.setY(M.y+0.012),vpoD(o,_vpv[3],0.92,-0.3,-0.1),vpoD(o,_vpv[4],0,-0.15,-1),"rollo",w);
    const N=_vpv[5].set(VEV_.rueda[0]-0.03,VEV_.piso+0.92,VEV_.rueda[2]-0.06);vpoMano(o,-1,N.add(vpoD(o,_vpv[2],-0.12,-0.2,0).multiplyScalar(0.9)),vpoD(o,_vpv[3],0.9,0.2,-0.2),_vpv[4].set(0,-1,0),"palma",0*w);
  }
};

/* ---- el luche ---- salto n (0 a 14) y cuánto lleva de él; un pie en los cuadros solos, los dos en los dobles y media vuelta en el cielo */
const VPO_LUCHE=(()=>{const L=VEV_.luche.cuadros,i=[...VEV_.luche.inicio,2];return[i,...L,...L.slice(0,-1).reverse(),i];})();
function vpoLuche(o,dt){
  const K=o.K,al=o.al,C=VEV_.luche,n=Math.min(Math.floor(o.luc),VPO_LUCHE.length-2),f=o.luc-n,A=VPO_LUCHE[n],B=VPO_LUCHE[n+1],medio=C.cuadros.length;
  const v=_vpS(0.32,0.88,f),aire=clamp((f-0.32)/0.56,0,1),sube=4*aire*(1-aire)*C.alto*(0.75+0.25*al),ag=0.75*Math.sin(Math.PI*clamp(f/0.32,0,1))+0.6*Math.sin(Math.PI*clamp((f-0.88)/0.12,0,1))*0.5+(f>0.88?0.35:0.35*(1-clamp(f/0.12,0,1)));
  const dos=lerp(A[2]-1,B[2]-1,_vpS(0.4,0.8,f)),g0=n<medio?Math.PI/2:-Math.PI/2,g1=n+1<medio+0?Math.PI/2:-Math.PI/2,giro=n===medio-1||n===VPO_LUCHE.length-2?_vpS(0.3,0.9,f):0;
  const s=o.s,G=n===medio-1?lerp(Math.PI/2,Math.PI*1.5,giro):n===VPO_LUCHE.length-2?lerp(-Math.PI/2,Math.PI/2,giro):n<medio?Math.PI/2:-Math.PI/2;
  s.x=lerp(A[0],B[0],v);s.z=lerp(A[1],B[1],v);s.face=s.pface=G;K.player.position.set(s.x,VEV_.piso,s.z);K.player.rotation.set(0,G,0);
  const est=Math.sin(Math.PI*aire)*0.35,kn=0.3+0.85*ag-est*0.4,th=0.16+0.5*ag;
  K.legR.th.rotation.set(th,0,lerp(0.02,0.17,dos));K.legR.kn.rotation.set(-kn,0,0);K.legR.an.rotation.set(kn-th-0.55*Math.sin(Math.PI*aire),0,0);
  K.legL.th.rotation.set(lerp(0.5+0.3*ag,th,dos),0,lerp(-0.04,-0.17,dos));K.legL.kn.rotation.set(-lerp(1.95,kn,dos),0,0);K.legL.an.rotation.set(lerp(-0.4,kn-th-0.55*Math.sin(Math.PI*aire),dos),0,0);
  const b=lerp(0.85,0.55,dos)+0.35*Math.sin(Math.PI*aire);for(const [R,q] of[[K.armL,-1],[K.armR,1]]){R.sh.rotation.set(0.25+0.25*ag,0,q*(b+0.12*Math.sin(o.luc*7+q)));R.el.rotation.set(0.45+0.3*ag,0,0);}
  K.player.updateMatrixWorld(true);const h=K.legR.an.getWorldPosition(_vpv[0]);K.player.position.y+=VEV_.piso+VPIE.tobillo*al+sube-h.y;
  const lado=(1-dos)*-0.075*al;K.player.position.x+=Math.cos(G)*lado;K.player.position.z-=Math.sin(G)*lado;K.player.updateMatrixWorld(true); // en un pie, el pie queda bajo el cuerpo
}

// después de animarCuerpo: cadera, piernas, vista y manos
function vpoDespues(o,dt){
  const K=o.K,q=o.q;K.player.updateMatrixWorld(true);
  if(o.luc!=null){vpoLuche(o,dt);return;}
  if(q&&o.u>0&&o.A.sienta)vpoPiernas(o);
  if(q&&o.a>0)vpoAcuesta(o);
  vpoMira(o,dt);
  if(q&&(o.u>0||o.m>0||o.usa)&&o.a<0.95)VPO_HACE[q[3]]?.(o,dt);
  if(q&&q[3]==="cama")vobFrazada(o.k,_vpS(0.72,1,o.a),_vpS(0.5,0.9,o.a),o.al);
}
