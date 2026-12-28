/* Metrorunners · js/juego/pesadillas-abrazo-vista.js — el cuerpo de El Abrazo. Las piernas y el tronco los mueve el motor de las bestias a escala chica, igual que a El Pliegue, El Tabique y El Ovillo.
   Lo propio son los brazos: van sueltos en el modelo y acá se cruzan de verdad. Cada mano da la vuelta por delante del pecho (en ángulo y distancia, no en línea recta, que lo atravesaría) hasta trabarse en su
   propia espalda, y el codo se acomoda solo. Los dedos amasan la espalda mientras camina.
   Las reglas (pesadillas-abrazo.js) dicen qué hace; acá se decide cómo se ve. Modelo: tools/blender/pesadillas/citypoint (AB, EH y hace_ab). Solo navegador.
   Script clásico: va después de pesadillas-cortina-vista.js. */
"use strict";
{
const{PLI,TabCuerpo,arma,piel,avisa,sacude,tieso,luzDe,apagaLuz}=PLI_,E=PLI.E,T=PLI.T,{sat,sua,su2,lerp,Resorte}=BESTIA_M,V3=THREE.Vector3,Qt=THREE.Quaternion,G=Math.PI/180;
const cuerpo=H=>({nombre:"El Abrazo",H,centro:[0,44,0],largo:44,mano:9,lejos:0.8,baja:9,
  patas:[{k:"RT",f:0,abre:0.4,alza:0.75,tam:0.75,r0:6},{k:"RD",f:0.56,del:true,corre:0,fuera:0.5,r0:4},{k:"LT",f:0.5,abre:0.4,alza:0.75,tam:0.75,r0:6},{k:"LD",f:0.06,del:true,corre:0,fuera:0.5,r0:4}],
  paso:{v:15,w:0.85,ac:1e4,fr:1e4,aw:1e4,radio:14,T0:6.2,T1:4.4,corre:{k:3,T:0.55},pisa:0.58,max:1,min:0.9,tol:3,alza:5.5,salida:0.04,llega:0.08,curva:0.5,cae:2.4,suelta:2.2,cuelga:36,toca:8,dedos:8,abanico:5,apoya:0.07,talon:0.62,hunde:8,sale:32,sigue:0.42,carga:0.5,gira:0.45,rola:8,inclina:0.1,bote:1.8,boteF:0.7,agacha:2,estira:0.965,sube:9,terreno:0.5,golpe:2.8,golpeRol:0.06},
  res:{lado:[2,0.8],lar:[2.4,0.75],suelo:[3,1],yaD:[3.2,0.85],yaT:[3.4,0.85],roD:[2.5,0.65],roT:[2.6,0.65],pit:[2.6,0.66],rol:[2.2,0.62],y:[2.6,0.58],cabY:[1.9,0.85],cabP:[2.2,0.8],cabX:[3.2,0.35],cue:[2.4,0.7],cabR:[1.6,0.75],boca:[3.6,0.6]},
  quieta:{lado:1.5,aire:6.5,sube:0.7,pecho:2.6},omo:[],cuello:["cuello0","cuello1","cuello2"],cabeza:{nuca:0.7,maxY:0.7,maxP:0.4,base:0,vaga:10,antes:0.25,anda:-3,bote:2,fase:1.8,ladea:9,nivel:0.4,golpe:0.7,golpeAbierta:0.3,boca:0,bocaR:0,w:[0.28,0.33,0.39],c:[1,0.9,0.8]},
  cara:[],cadenas:[],golpe:{y:3,lado:0.08,pit:0.07,cab:1.6},gestos:{},extra:(b,dt)=>b.bz&&b.brazos(dt)});
/* posturas de un brazo, en unidades del modelo parado (afuera, arriba, atrás), para el derecho; el izquierdo es su espejo
   m: muñeca · c: hacia dónde queda el codo · d: hacia dónde van los dedos · o: hacia dónde mira el dorso · k: cuánto cierra los dedos (grados) */
const P_=(m,c,d,o,k)=>({m:new V3(...m),c:new V3(...c),d:new V3(...d),o:new V3(...o),k});
const CRUZA=[P_([-18.6,52,-3],[21.5,60,-18.5],[0.1,0.14,0.97],[-0.98,0.1,0.1],12),P_([-18.6,56,-6],[21.5,58.5,-23.5],[0.1,-0.1,0.97],[-0.98,0.1,0.1],12)],
  ABRE=P_([44,80,-38],[35,64,-8],[-0.12,0.78,-0.6],[0.93,0.1,0.2],-14),CIERRA=[P_([-12,58,-38],[30,62,-26],[-0.85,0,0.5],[-0.5,0,-0.86],16),P_([-12,51,-42],[30,57,-28],[-0.85,0,0.5],[-0.5,0,-0.86],16)],
  APRIETA=[P_([-13,60,-31],[28,62,-24],[-0.8,0.05,0.6],[-0.6,0,-0.8],26),P_([-13,52,-34],[28,57,-26],[-0.8,0.05,0.6],[-0.6,0,-0.8],26)],
  ATRAS=P_([46,68,-28],[35,63,-3],[0.1,0.15,-0.98],[0.99,0,0.1],-16),PALMA=P_([4,60,-58],[27,57,-20],[-0.05,0.12,-0.99],[1,0,-0.05],-12),
  MURO=P_([45,78,-26],[34,64,-6],[0.05,0.95,-0.3],[0.1,0.3,0.95],-16),CUELGA=P_([25,17,-22],[27,53,-2],[-0.05,-0.97,-0.2],[0.93,0,-0.35],4),ACOGE=P_([33,58,-36],[27,54,-4],[0.25,0.1,-0.96],[0.3,-0.95,0],4);
const EY=new V3(0,1,0),[_a,_b,_c,_d,_e,_f,_g]=Array.from({length:7},()=>new V3()),_p=new Qt(),_q=new Qt(),_m=new THREE.Matrix4();
const marco=(o,d,n)=>{_e.copy(d).normalize();_d.copy(n).addScaledVector(_e,-_e.dot(n)).normalize();return o.setFromRotationMatrix(_m.makeBasis(_e,_d,_f.crossVectors(_e,_d)));};
const O_=()=>({br:CRUZA,rapB:5,amasa:1,tiembla:0});
class AbrCuerpo extends TabCuerpo{
  constructor(huesos,H,o){
    super(huesos,H,o,cuerpo(H));this.ob=O_();this.pe=this._r("pecho");
    this.bz=["R","L"].map((l,i)=>{const s=i?-1:1,k=l+"D",h0=this._r(k+"0"),h1=this._r(k+"1"),hm=this._r(k+"m"),u=h1.r.clone().sub(h0.r),w=hm.r.clone().sub(h1.r),ax=hm.r.clone().sub(h0.r).normalize(),po=u.clone().addScaledVector(ax,-u.dot(ax)).normalize(),no=ax.clone().cross(po).normalize(),
        ba=v=>{const x=v.clone().normalize();return new THREE.Matrix4().makeBasis(x,no.clone().cross(x).normalize(),no).transpose();},d3=this._r(k+"d31").r.clone().add(this._r(k+"d41").r).multiplyScalar(0.5).sub(hm.r).normalize(),
        an=this._r(k+"d21").r.clone().sub(this._r(k+"d51").r),or=d3.clone().cross(an).normalize();if(or.x*s<0)or.negate();
      const de=[];for(let q=1;q<=5;q++)for(let f=1;f<=3;f++){const h=this._r(k+"d"+q+f),sg=f<3?this._r(k+"d"+q+(f+1)).r.clone().sub(h.r):h.r.clone().sub(this._r(k+"d"+q+(f-1)).r);de.push({h,q,f,eje:sg.normalize().cross(or).negate().normalize()});}
      const B={s,h0,h1,hm,hh:this._r(k+"h"),hc:this._r(k+"c"),ht:this._r(k+"t"),om:this._r("omo"+l),de,a:u.length(),b:w.length(),m0:ba(u),m1:ba(w),u0:u.clone().normalize(),w0:w.clone().normalize(),fr:marco(new Qt(),d3,or).invert(),r:["an","ra","al","cx","cy","cz","k"].map(()=>new Resorte(5,0.72)),qm:new Qt(),nace:true};B.L=B.a+B.b;return B;});
  }
  brazos(dt){
    const O=this.ob,p=this.pe,t=this.t/T,an=Math.abs(this.v)>1;
    for(let i=0;i<2;i++){
      const B=this.bz[i],s=B.s,M=Array.isArray(O.br)?O.br[i]:O.br,tm=O.tiembla?Math.sin(this.t*7+i*2)*0.6*O.tiembla:0,ang=Math.atan2(M.m.x,-M.m.z),rad=Math.hypot(M.m.x,M.m.z),V=[ang,rad,M.m.y+tm,M.c.x,M.c.y,M.c.z,M.k];
      const v=B.r.map((r,n)=>{r.w=O.rapB/T*(n>2&&n<6?1.15:1);if(B.nace){r.x=V[n];r.v=0;}return r.a(V[n],dt);});
      // la muñeca, desde el pecho; el hombro acompaña
      const sh=sat((v[2]-62)/30);B.om.P.copy(B.om.o).applyQuaternion(p.Q).add(p.P);B.om.Q.setFromAxisAngle(_a.set(0,0,1),s*(0.05+0.26*sh+0.02*Math.sin(t*1.9)));_p.setFromAxisAngle(EY,s*0.30*sat(Math.cos(v[0]))*sat((v[1]-22)/25));B.om.Q.multiply(_p).premultiply(p.Q);
      _c.copy(B.h0.o).applyQuaternion(B.om.Q).add(B.om.P);const al=(x,y,z,o)=>o.set(s*x,y,z).sub(p.r).applyQuaternion(p.Q).add(p.P);
      al(v[1]*Math.sin(v[0]),v[2],-v[1]*Math.cos(v[0]),_a);const pi=this.suelo(_a.x,_a.z)+9;if(_a.y<pi)_a.y=pi;al(v[3],v[4],v[5],_g);
      const ax=_b.subVectors(_a,_c);let d=ax.length()||1;ax.divideScalar(d);d=Math.max(B.L*0.34,Math.min(d,B.L*0.995));const po=_g.sub(_c);po.addScaledVector(ax,-po.dot(ax)).normalize();
      const x=(B.a*B.a-B.b*B.b+d*d)/(2*d),h=Math.sqrt(Math.max(0,B.a*B.a-x*x)),no=_d.crossVectors(ax,po).normalize();B.h0.P.copy(_c);B.h1.P.copy(_c).addScaledVector(ax,x).addScaledVector(po,h);B.hm.P.copy(_c).addScaledVector(ax,d);
      const hu=(H,u,m0)=>{_e.copy(u).normalize();_f.crossVectors(no,_e);H.Q.setFromRotationMatrix(_m.makeBasis(_e,_f,no).multiply(m0));};
      hu(B.h0,_c.subVectors(B.h1.P,B.h0.P),B.m0);hu(B.h1,_c.subVectors(B.hm.P,B.h1.P),B.m1);
      // el brazo gira sobre sí mismo solo parte de lo que pide el codo: la carne del hombro no se retuerce
      _a.copy(B.u0).applyQuaternion(B.om.Q);_b.subVectors(B.h1.P,B.h0.P).normalize();_p.setFromUnitVectors(_a,_b).multiply(B.om.Q);B.h0.Q.slerp(_p,0.45);
      B.hh.P.copy(B.h0.P);B.hh.Q.copy(B.om.Q).slerp(B.h0.Q,0.5);B.hc.P.copy(B.h1.P);B.hc.Q.copy(B.h0.Q).slerp(B.h1.Q,0.5);
      // la mano llega girando
      _a.set(s*M.d.x,M.d.y,M.d.z);_b.set(s*M.o.x,M.o.y,M.o.z);marco(_q,_a,_b).multiply(B.fr);if(B.nace)B.qm.copy(_q);else B.qm.slerp(_q,1-Math.exp(-dt*O.rapB/T*1.1));B.hm.Q.copy(p.Q).multiply(B.qm);
      // y el antebrazo se tuerce repartido: el hueso del medio gira la mitad
      _a.copy(B.w0).applyQuaternion(B.h1.Q);_b.copy(B.w0).applyQuaternion(B.hm.Q);_p.setFromUnitVectors(_b,_a).multiply(B.hm.Q);B.ht.Q.copy(B.h1.Q).slerp(_p,0.5);B.ht.P.copy(B.ht.o).applyQuaternion(B.h1.Q).add(B.h1.P);
      const kn=O.amasa*(an?1:0.7);for(const f of B.de){const c=(v[6]*[1,0.7,0.4][f.f-1]*(f.q===1?0.5:1)+kn*7*Math.sin(t*2.1-f.q*0.75+i*2.4)*(f.f===1?1:0.6)+(f.f===1?tm*2:0))*G,q=this.H[f.h.pa];f.h.Q.setFromAxisAngle(f.eje,c).premultiply(q.Q);f.h.P.copy(f.h.o).applyQuaternion(q.Q).add(q.P);}
      B.nace=false;}
    this._pon("luz",p.Q);
  }
}
/* ---- qué pide cada acción ---- */
const QUIETAS=[0.42,-0.72,-0.44,-0.5,0.2,0];
function abrPide(e,a,m,B){
  const C=PES_T.abrazo,u=a.t,O=B.o,V=B.ob;Object.assign(O,PLI_.TAB_A0);Object.assign(V,O_());O.mano=[QUIETAS,QUIETAS];O.rap=4;
  switch(a.acc){
    case"abre":{const Tm=a.dura||C.abre,q=sua(u/(Tm*0.7));V.br=ABRE;V.rapB=a.x[1]>1?8:5.2;V.amasa=0;V.tiembla=sat(u/Tm-0.45)*1.6;O.par=0.16*q;O.ade=-6*q;O.baja=-3*q;O.cue=8*q;O.tie=q*0.4;break;}
    case"agarra":{const c=u>C.agarra*0.5;V.br=c?CIERRA:ABRE;V.rapB=c?17:9;V.amasa=0;O.par=-0.1;O.ade=12;O.baja=5;O.cue=-4;break;}
    case"aprieta":{const q=(u%C.pica)/C.pica,z=Math.exp(-q*5);V.br=APRIETA;V.rapB=11;V.amasa=0;V.tiembla=0.7+z;O.par=0.06-0.06*z;O.ade=-1+3*z;O.baja=2+3*z;O.cue=-7-3*z;O.rol=2.5*Math.sin(u*2.4);O.tie=0.5*z;break;}
    case"aplaude":{const Tm=a.dura||C.aplaude,c=u>Tm-0.13,q=sua(u/(Tm*0.6)),z=1-sat((u-Tm-0.05)/0.25);V.amasa=0;V.br=c?PALMA:ATRAS;V.rapB=c?21:a.x[1]>1?8:5.6;V.tiembla=c?z*2:sat(u/Tm-0.4);if(c){O.par=-0.05;O.ade=15*z+2;O.baja=4;O.cue=-3;}else{O.par=0.12*q;O.ade=-8*q;O.cue=6*q;O.tie=q*0.4;}break;}
    case"ocupa":{const q=sua(u/((a.dura||C.ocupa)*0.7));V.br=MURO;V.rapB=5.6;V.amasa=0.3;O.par=0.14*q;O.ade=-4*q;O.baja=-2*q;O.cue=5*q;O.tie=q*0.5;V.tiembla=q*0.6;break;}
    case"avanza":V.br=MURO;V.rapB=8;V.amasa=0.4;O.par=-0.02;O.ade=8;O.baja=3;O.cue=0;V.tiembla=0.4;break;
    case"expuesto":{const b=Math.sin(u*5.2);V.br=CUELGA;V.rapB=u<0.3?5:7;V.amasa=0.2;O.par=-0.1;O.ade=4;O.baja=5+0.8*b;O.cue=-6+1.5*b;O.rol=1.5*Math.sin(u*2.1);break;}
    case"dolida":{const f=Math.exp(-u*1.2),z=sat(u/0.25);V.br=CUELGA;V.rapB=8;V.amasa=0.2;O.par=u<0.22?0.2:-0.24*z;O.ade=u<0.22?-8:6;O.baja=u<0.22?0:15*z;O.cue=u<0.22?14:-8;O.rol=5*Math.sin(u*6)*f;O.tie=f;break;}
    case"acoge":{const q=sua(u/1.4);V.br=q>0.1?ACOGE:CRUZA;V.rapB=2.6;V.amasa=0.5;O.par=0.03;O.baja=9*q;O.ade=1;O.cue=-3*q;O.rol=1.6*Math.sin(u*1.1);break;}
    case"recupera":V.rapB=6.5;break;
    default:O.cue=-2;
  }
  if(e.stun>0.2&&a.acc==="anda"){V.br=CUELGA;O.baja=6;O.cue=-10;}
}
Object.assign(PES_POSE,{abrazo(e,a,m){m.rap=10;m.e_=e;}});
Object.assign(PES_FORMA,{abrazo(a,m,h,c,e){
  const dt=-Math.log(1-Math.min(0.9,c))/10;let B=m.cue;if(!B||m.cueR!==m.R){B=m.cue=arma(e,m,AbrCuerpo);m.cueR=m.R;B.pesa=5;}
  abrPide(e,a,m,B);B.extremos();const s=Math.sin(e.g.rotation.y),co=Math.cos(e.g.rotation.y),va=-(m.vx*s+m.vz*co),de=clamp(giroCorto(e.g.rotation.y-B.rumbo),-0.6,0.6);B.quieto=Math.abs(va)<0.15?(B.quieto||0)+dt*T:0;
  if(m.gp>(m.gpA||0)+0.12)B.empuja({y:1.6*m.gp,lado:0.05*(m.gl||0),pit:0.04,cab:1});m.gpA=m.gp;
  const mi=a.acc==="aprieta"?null:pesMiraA(e,e.prov>0?26:7),mm={avance:0,giro:0,mira:mi?{x:mi.x*E,y:(mi.y+1.4)*E,z:mi.z*E}:null};
  if(dt>0){const D=B.D.paso;mm.avance=va*E/T/D.v;mm.giro=de/Math.max(0.03,dt)*0.22/T/D.w;let q=Math.min(dt,0.1)*T;while(q>1e-5){const z=Math.min(q,0.1);B.mueve(z,mm);q-=z;}
    const k=1-Math.exp(-(a.acc==="agarra"?30:14)*dt);B.x+=(e.x*E-B.x)*k;B.z+=(e.z*E-B.z)*k;B.rumbo+=giroCorto(e.g.rotation.y-B.rumbo)*k;}
}});
Object.assign(PESP,{abrazo:{mancha:1.3,largoM:1.2,raiz:"raiz",pecho:"pecho",zanc:1.1,apoya:0.6,sube:0.1,peso:0,L:[],radio:2.1,debil:[[1,"luz",[0,0,-0.08],0.21],[2,"ca",[0,0.06,-0.08],0.17]],
  grosor:{cadera:0.24,lomo:0.27,pecho:0.32,cu:0.13,ca:0.12,om:0.18,luz:0.08,RD:0.09,LD:0.09,RT:0.11,LT:0.11,raiz:0.05},piel:PESP.pliegue.piel}});

/* ---- lo que avisa el lugar ---- nada pintado: salta polvo donde va a pegar */
function abrAvisos(e,a,m,dt){
  const C=PES_T.abrazo;if(SIN_DIBUJO)return;
  if(a.acc==="aplaude"&&a.t>=(a.dura||C.aplaude)&&m.paN!==a.n){m.paN=a.n;const g=CP_FRENTE(e),x=e.x+Math.cos(g)*1.75,z=e.z+Math.sin(g)*1.75;for(let i=0;i<8;i++){const q=i*0.785;puff(x-Math.sin(g)*Math.cos(q)*0.12,e.y+1.45+Math.sin(q)*0.2,z+Math.cos(g)*Math.cos(q)*0.12,1,0x9a9284,2.6,0.5,2,0.3);}pesOye(e,"palmada",1.5);sacude(e,8,0.45);}
  if(a.acc==="aprieta"&&(m.apT=(m.apT||0)-dt)<=0){m.apT=C.pica;pesOye(e,"cruje2",1.2);}
  if(a.acc==="avanza"&&(m.avT=(m.avT||0)-dt)<=0){m.avT=0.34;pesOye(e,"arrastre",0.8);}
  if(m.avN===a.n)return;const an=t=>[-Math.min(t,pliLibre(e,-1,t)),Math.min(t,pliLibre(e,1,t))];
  if(a.acc==="abre"&&a.t>(a.dura||C.abre)*0.45){const[i,d]=an(C.ancho),Tm=a.dura||C.abre;avisa(e,m,a,Tm-a.t+C.agarra*0.55,0.5,C.llega+1.3,i,d,"agarra",C.agarra*0.55);}
  else if(a.acc==="aplaude"&&a.t>(a.dura||C.aplaude)*0.4){const[i,d]=an(1.1),Tm=a.dura||C.aplaude;avisa(e,m,a,Tm-a.t,C.cerca+0.1,C.lejos,i,d,"aplaude",Tm);}
}
PES_SFX.palmada=v=>{_noiseBurst(0.16,900,"lowpass",0.9,0.5*v,180);tone(120,40,0.2,"sine",0.24*v);audLuego(()=>{if(!paused)_noiseBurst(0.4,360,"bandpass",1,0.12*v,180);},60);};
PES_SON.abrazo={abre:[["cruje2",1.2],["inhalan",1.3]],agarra:[["hoja",1.2],["grunido",0.9]],aprieta:[["cruje2",1.5]],aplaude:[["estirada",0.9],["cruje2",0.9]],ocupa:[["estirada",1.3],["inhalan",0.9]],avanza:[["grunido",1.1]],expuesto:[["topon",0.8],["inhalan",0.9]],dolida:[["derrumbe",0.7],["grunido",1.2]],acoge:[["inhalan",0.7]]};
const LATE={abre:1.35,agarra:1.4,aprieta:1.1,aplaude:1.25,ocupa:1.35,avanza:1.4,expuesto:1.2,acoge:1.15};
const anima=(e,dt)=>{const m=e.zm,a=e.pes;if(enRed)abrMide(e,PES_T.abrazo);pesAnima(e,dt);if(!m.K)return;abrAvisos(e,a,m,dt);
  m.rel=(m.rel||e.id)+dt;const ab=abrAbierto(a);luzDe(e,m,a.acc==="dolida"?0.7+0.7*Math.random()*Math.exp(-a.t):(LATE[a.acc]||0.8)+0.09*Math.sin(m.rel*(ab?6:2.4)),dt,0.5,ab?1.5:0.75);};
Object.assign(JEFX.abrazo,{anima,impacto(e,z){const m=e.zm;m.gp=Math.min(1.1,(m.gp||0)+(z===1?0.45:0.1));m.gl=Math.random()*2-1;return z||abrAbierto(e.pes)?"hit":"clang";},
  // la luz solo cuenta con los brazos abiertos y de frente
  apunta:(e,...r)=>{const z=pesApunta(e,...r);return z===1&&(!abrAbierto(e.pes)||pesRel(e,r[0],r[2])[0]<0)?0:z;},
  cae:e=>{apagaLuz(e.zm);const h=e.zm.K?.h;if(h){h.luz.scale.setScalar(0.001);e.g.updateMatrixWorld(true);}tieso(e.zm.K?.V);pesCae(e,0.5);},caidos(){},borra:e=>apagaLuz(e.zm),probar:pesProbar});
Object.assign(PLI_,{AbrCuerpo});
}
