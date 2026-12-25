/* Metrorunners · js/juego/pesadillas-ovillo-vista.js — el cuerpo de El Ovillo. Abierto lo mueve el motor de las bestias a escala chica, igual que a El Pliegue y El Tabique; camina en dos piernas y las manos no le sueltan la nuca.
   Lo propio: el espinazo se enrolla de verdad. Cada vértebra gira lo suyo hasta cerrar una rueda de placas, con brazos y piernas guardados adentro, y esa rueda gira lo que avanza. Panza arriba es la misma
   rueda a medio abrir y dada vuelta. Las placas cuelgan, se cierran o se separan solas, según lo que pida cada acción.
   Las reglas (pesadillas-ovillo.js) dicen qué hace; acá se decide cómo se ve. Modelo: tools/blender/pesadillas/citypoint (OB, OE, OH, ov y hace_o). Solo navegador.
   Script clásico: va después de pesadillas-tabique-vista.js. */
"use strict";
{
const{PLI,TabCuerpo,arma,piel,avisa,sacude,tieso}=PLI_,E=PLI.E,T=PLI.T,{sat,sua,su2,lerp,Resorte}=BESTIA_M,V3=THREE.Vector3,Qt=THREE.Quaternion,G=Math.PI/180;
// lo calculan ov.py y pliega_o.py: cuánto gira cada vértebra respecto de la anterior para cerrar la rueda (grados), dónde queda su centro visto desde la cadera, su radio, y cómo se guardan los miembros derechos
const REL={cola4:88.61,cola3:38.69,cola2:21.89,cola1:10.73,cola0:14.41,lomo:-43.74,pecho:-17.66,cuello0:-25.66,cuello1:8.74,cuello2:9.28,cabeza:-99.89},CENTRO=new V3(0,-5.58,-15.32),RADIO=23.9;
const PLIEGA=/*datos*/{RT0:[0.48,0.128,0.094,0.863],RT1:[-0.379,-0.053,-0.117,0.916],RTm:[-0.017,-0.092,-0.001,0.996],RD0:[-0.198,-0.158,-0.12,0.96],RD1:[0.552,0.348,-0.345,0.674],RDm:[0.128,-0.47,-0.87,-0.07],RDd21:[-0.277,0.0,0.201,0.94],RDd22:[-0.2,0.0,0.327,0.924],RDd23:[-0.135,0.0,0.221,0.966],RDd31:[-0.341,0.0,0.027,0.94],RDd32:[-0.373,0.0,0.083,0.924],RDd33:[-0.253,0.0,0.056,0.966],RDd41:[-0.321,0.0,-0.119,0.94],RDd42:[-0.341,0.0,-0.174,0.924],RDd43:[-0.23,0.0,-0.118,0.966],RDd51:[-0.239,0.0,-0.244,0.94],RDd52:[0.234,0.0,-0.303,0.924],RDd53:[0.158,0.0,-0.205,0.966],RTd21:[-0.168,0.0,0.044,0.985],RTd22:[-0.182,0.0,0.069,0.981],RTd23:[-0.122,0.0,0.046,0.991],RTd31:[-0.173,0.0,-0.018,0.985],RTd32:[-0.195,0.0,-0.013,0.981],RTd33:[-0.13,0.0,-0.009,0.991],RTd41:[-0.16,0.0,-0.068,0.985],RTd42:[-0.176,0.0,-0.084,0.981],RTd43:[-0.118,0.0,-0.056,0.991],RTd51:[-0.132,0.0,-0.113,0.985],RTd52:[-0.126,0.0,-0.149,0.981],RTd53:[-0.084,0.0,-0.1,0.991],RDd11:[-0.08,-0.06,0.377,0.921],RDd12:[-0.2,0.0,0.327,0.924],RDd13:[-0.135,0.0,0.221,0.966]};
const CARA=/*datos*/{h:"cabeza",x:0,z:-23,y:50.5,a:15,max:9,m:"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"};{const s=atob(CARA.m);CARA.m=Uint8Array.from(s,q=>q.charCodeAt(0));}
const pelos=Array.from({length:6},(_,i)=>Array.from({length:4},(_,k)=>"pelo"+i+"_"+k));
const cuerpo=H=>({nombre:"El Ovillo",H,centro:[0,40,0],largo:40,mano:9,lejos:0.8,baja:9,
  patas:[{k:"RT",f:0,abre:0.3,alza:0.8,tam:0.75,r0:6},{k:"RD",f:0.56,del:true,corre:0,fuera:0.5,r0:4},{k:"LT",f:0.5,abre:0.3,alza:0.8,tam:0.75,r0:6},{k:"LD",f:0.06,del:true,corre:0,fuera:0.5,r0:4}],
  paso:{v:15,w:0.9,ac:1e4,fr:1e4,aw:1e4,radio:12,T0:5.4,T1:3.9,corre:{k:3,T:0.55},pisa:0.58,max:1,min:0.9,tol:3,alza:6,salida:0.04,llega:0.08,curva:0.5,cae:2.2,suelta:2.2,cuelga:42,toca:8,dedos:20,abanico:16,apoya:0.08,talon:0.62,sale:34,sigue:0.42,carga:0.42,gira:0.4,rola:7,inclina:0.1,bote:1.5,boteF:0.7,agacha:2,estira:0.965,sube:9,terreno:0.5,golpe:2.2,golpeRol:0.05},
  res:{lado:[2.2,0.8],lar:[2.5,0.75],suelo:[3,1],yaD:[3.4,0.85],yaT:[3.4,0.85],roD:[2.6,0.65],roT:[2.6,0.65],pit:[2.5,0.66],rol:[2.3,0.62],y:[2.8,0.58],cabY:[1.9,0.85],cabP:[2.2,0.8],cabX:[3.2,0.35],cue:[2.4,0.7],cabR:[1.6,0.75],boca:[3.6,0.6]},
  quieta:{lado:1.2,aire:5.2,sube:0.6,pecho:2.4},omo:[{h:"omoR",pata:"RD",k:0.3,sube:14},{h:"omoL",pata:"LD",k:0.3,sube:14}],
  cuello:["cuello0","cuello1","cuello2"],cabeza:{nuca:0.7,maxY:0.6,maxP:0.35,base:-30,vaga:9,antes:0.25,anda:-3,bote:2,fase:1.8,ladea:6,nivel:0.35,golpe:0.7,golpeAbierta:0.3,boca:0,bocaR:0,w:[0.28,0.33,0.39],c:[1,0.9,0.8]},
  cara:[CARA],cadenas:pelos,golpe:{y:3,lado:0.08,pit:0.07,cab:1.6},gestos:{},extra:(b,dt)=>b.tr&&b.enrolla(dt)});

const EX=new V3(1,0,0),EY=new V3(0,1,0),ID=new Qt(),_a=new V3(),_b=new V3(),_c=new V3(),_p=new Qt(),_q=new Qt(),_r=new Qt(),_s=new Qt();
const COLA=["cola0","cola1","cola2","cola3","cola4"];
// ci: cuánto se cierra (0 a 1) · ru: cuánto manda la rueda sobre las piernas · pa: brazos y piernas afuera, pataleando · ab: cuánto se separan las placas · gi: hacia qué giro va la rueda (null: sigue rodando) · te: tiembla
const O0={ci:0,ru:0,pa:0,ab:0,gi:0,te:0,rk:1};
class OviCuerpo extends TabCuerpo{
  constructor(huesos,H,o){
    super(huesos,H,o,cuerpo(H));const PU=o.PU;this.ov={...O0};this.R2={ci:new Resorte(2.1,0.8),ru:new Resorte(2.6,1),pa:new Resorte(1.8,0.8),ab:new Resorte(2.6,0.5)};this.fi=0;this.vfi=0;
    const tipo=h=>{const n=h.n;if(REL[n]!==undefined)return{r:REL[n]*G,c:n==="cabeza"?-0.22:/^cu/.test(n)?-0.06:null};const l=n[0],k="R"+n.slice(1);if((l==="R"||l==="L")&&/^[RL][DT]/.test(n)){if(n[2]==="h"||n[2]==="c")return{m:n.slice(0,2)+(n[2]==="h"?"0":"1")};const q=PLIEGA[k]||[0,0,0,1],s=l==="R"?1:-1;return{q:new Qt(q[0],q[1]*s,q[2]*s,q[3]),l:s,j:n.slice(1)};}
      if(n[0]==="x")return{x:1};if(n.startsWith("pelo"))return{p:1};return{};};
    this.tr=this.H.map((h,i)=>{const t=tipo(h);t.h=h;t.e=new Qt();t.w=new Qt();if(t.x){const y=new V3().fromArray(PU[h.n]).multiplyScalar(E).sub(h.r),n=new V3().fromArray(PU["n"+h.n]).multiplyScalar(E).sub(h.r);t.eje=new V3().crossVectors(y,n).normalize();t.tip=y.multiplyScalar(1.75);const m=/^xe(\d+)(.)/.exec(h.n);t.f=+m[1];t.z=Math.sin(i*12.9898)*0.5+0.5;t.v=new Resorte(3+t.z*1.6,0.42);if(t.f===10){t.baja=new V3(0,-10,0.7);h.suelto=true;}}return t;});
    this.co=COLA.map((n,i)=>({h:this._r(n),k:i,a:new Resorte(2.4-i*0.22,0.5),b:new Resorte(2.1-i*0.2,0.5)}));this.xs=this.tr.filter(t=>t.x);this.raices=this.tr.filter(t=>t.p&&t.h.n.endsWith("_0"));
    this._patas0=this.tr.filter(t=>t.m);for(const t of this._patas0)t.de=this.tr[this.N[t.m]];
  }
  // el faldón de placas cuelga derecho aunque el cuerpo se incline, se atrasa al andar y nunca cruza el piso
  _faldon(dt){
    const r=this.rumbo,pi=this.suelo(this.x,this.z);_r.setFromAxisAngle(EY,r);let pa=this.H[this.N.cadera];
    for(const c of this.co){const h=c.h,k=(c.k+1)/5,a=c.a.a(-this.v*0.010*k+0.05*Math.sin(this.fase*4*Math.PI-c.k*0.6)*k*sat(Math.abs(this.v)/15)+0.018*Math.sin(this.t*0.8-c.k*0.5),dt),b=c.b.a(-this.w*0.5*k+0.06*Math.sin(this.fase*2*Math.PI-c.k*0.7)*k*sat(Math.abs(this.v)/15),dt);
      _q.copy(_r).multiply(_p.setFromAxisAngle(EX,a)).multiply(_p.setFromAxisAngle(EY,b));_q.slerp(pa.Q,0.45*(1-k)); // arriba acompaña a la cadera
      h.P.copy(h.o).applyQuaternion(pa.Q).add(pa.P);const nx=c.k<4?this.co[c.k+1].h.o:_c.set(0,-6,3);_a.copy(nx).applyQuaternion(_q);const falta=pi+(c.k<4?5-c.k:0.6)-(h.P.y+_a.y);
      if(falta>0){const l=nx.length(),y0=_a.y/l,y1=Math.min(0.2,(_a.y+falta)/l),an=Math.asin(Math.max(-1,y1))-Math.asin(Math.max(-1,Math.min(1,y0)));_q.premultiply(_p.setFromAxisAngle(_b.set(1,0,0).applyQuaternion(_r),-an));} // se arrastra hacia atrás
      h.Q.copy(_q);pa=h;}
  }
  enrolla(dt){
    const O=this.ov,R=this.R2,H=this.H;this._faldon(dt);
    const w=O.rk,ci=(R.ci.w=2.1*w,R.ci.a(O.ci,dt)),ru=(R.ru.w=2.6*w,R.ru.a(O.ru,dt)),pa=R.pa.a(O.pa,dt),ab=(R.ab.w=O.ab>0.8?7:2.6,R.ab.a(O.ab,dt));this.ci=ci;this.ru=ru;
    // giro de la rueda: rodando avanza lo que avanza el suelo; si no, busca la vuelta más cercana a la postura que se le pide, siempre hacia adelante
    if(O.gi===null){const v=-(this.vr||0)*E/T/RADIO;this.vfi+=(v-this.vfi)*(1-Math.exp(-dt*6));this.fi+=this.vfi*dt;this.gi=null;}
    else if(ru<0.02){this.fi=O.gi;this.vfi=0;this.gi=O.gi;}
    else{if(this.gi===null||Math.abs(Math.sin((this.gi-O.gi)/2))>0.01){let g=O.gi+2*Math.PI*Math.round((this.fi-O.gi)/2/Math.PI);if(this.vfi<-0.35&&g>this.fi+0.2)g-=2*Math.PI;this.gi=g;}const k=1.5*w,d=this.fi-this.gi;this.vfi+=(-k*k*d-1.15*k*this.vfi)*dt;this.fi+=this.vfi*dt;}
    // placas: tiemblan al pisar y cuando se eriza; de la cadera hacia los lados, una tras otra
    for(const t of this.xs)t.an=(t.baja?0.87*(1-sat(ru)):0)+t.v.a(ab*(0.75+0.45*t.z)*(t.f===10?0.45:1)+(O.te?0.05*O.te*Math.sin(this.t*(26+9*t.z)+t.z*40):0)+0.028*(1-ru)*Math.sin(this.t*1.2+t.f*0.7+t.z*2)+Math.abs(this.v)*0.0012*(1-ru)*Math.sin(this.fase*4*Math.PI-t.f*0.5),dt);
    if(ru<0.004){for(const t of this.xs){const p=H[t.h.pa];this._placa(t,p,0);}return;}
    for(const t of this.tr)t.e.copy(t.h.Q);const u=sat(ru),cad=this.N.cadera,wob=O.te?0.02*O.te*Math.sin(this.t*31):0;
    _r.setFromAxisAngle(EY,this.rumbo+wob);_s.copy(_r).multiply(_p.setFromAxisAngle(EX,this.fi));
    for(let i=1;i<this.tr.length;i++){const t=this.tr[i],h=t.h,p=H[h.pa];
      if(i===cad){_a.set(this.x,this.suelo(this.x,this.z)+RADIO+1,this.z).sub(_b.copy(CENTRO).applyQuaternion(_s));h.P.lerp(_a,u);h.Q.slerp(_s,u);continue;}
      if(t.x){this._placa(t,p,u);continue;}
      const q=_q.copy(this.tr[h.pa].e).conjugate().multiply(t.e);
      if(t.r!==undefined)q.slerp(_p.setFromAxisAngle(EX,t.c===null?t.r*ci:lerp(t.r*ci,t.c,sat(pa))),u); // panza arriba la cabeza queda estirada, con la cara a la vista
      else if(t.q){_p.copy(t.q);if(pa>0.01)_p.slerp(this._patalea(t,i),sat(pa));q.slerp(_p,u);}
      else if(t.m){continue;}else if(!t.p)q.slerp(ID,u);
      t.w.copy(q);h.Q.copy(p.Q).multiply(q);h.P.copy(h.o).applyQuaternion(p.Q).add(p.P);}
    for(const t of this._patas0){const h=t.h,p=H[h.pa];h.Q.copy(p.Q).multiply(_q.copy(ID).slerp(t.de.w,0.5));h.P.copy(h.o).applyQuaternion(p.Q).add(p.P);} // la carne de hombros, codos y rodillas gira la mitad
    // que se apoye justo en el piso con lo que tenga más abajo
    let y=1e9;for(const t of this.xs){_a.copy(t.tip).applyQuaternion(t.h.Q);y=Math.min(y,t.h.P.y+_a.y,t.h.P.y);}const su=(this.suelo(this.x,this.z)+0.6-y)*u;for(let i=1;i<this.tr.length;i++)H[i].P.y+=su;
  }
  // las de la coronilla, con la cabeza estirada hacia adelante, se meten bajo la visera
  _placa(t,p,u){const h=t.h;h.Q.copy(p.Q).multiply(_q.setFromAxisAngle(t.eje,t.an));h.P.copy(h.o);if(t.baja)h.P.addScaledVector(t.baja,1-u);h.P.applyQuaternion(p.Q).add(p.P);}
  // panza arriba: brazos y piernas buscan de dónde agarrarse
  _patalea(t,i){const s=t.l,j=t.j,w=this.t*1.25+(s>0?0:1.9),b=this.brinco||1;
    if(j==="T0")return _s2.setFromEuler(_e.set(0.35+0.42*Math.sin(w*1.3)*b,0,s*0.16));if(j==="T1")return _s2.setFromEuler(_e.set(-0.35+0.45*Math.sin(w*1.3+1.2)*b,0,0));
    if(j==="D0")return _s2.setFromEuler(_e.set(0.25+0.32*Math.sin(w+0.6)*b,s*-0.2,s*(0.42+0.2*Math.sin(w*0.8))));if(j==="D1")return _s2.setFromEuler(_e.set(0.2+0.4*Math.sin(w+1.7)*b,0,0));
    if(j[1]==="d")return _s2.setFromAxisAngle(EX,-0.12-0.16*Math.sin(w*1.6+i));return _s2.setFromEuler(_e.set(0.25*Math.sin(w*1.4+2),0,0));}
}
const _s2=new Qt(),_e=new THREE.Euler();
// posturas de mano: [afuera, arriba, atrás] en largos del brazo · inclinación, giro y cuánto se cierra
const CUBRE=[-0.08,0.32,-0.42,0.2,1.2,0.25],ABRE=[0.72,0.16,-0.36,-0.7,0.2,-0.1],ABRAZA=[-0.12,-0.16,-0.80,-1.2,1.1,0.35],REZA=[0.30,-0.62,-0.42,1.9,0.2,-0.05];
const PANZA=108*G;
/* ---- qué pide cada acción ---- */
function oviPide(e,a,m,B){
  const C=PES_T.ovillo,u=a.t,O=B.o,V=B.ov;Object.assign(O,PLI_.TAB_A0);Object.assign(V,O0);O.mano=[CUBRE,CUBRE];O.rap=4;const cerrada=(ci=1)=>{V.ci=ci;V.ru=1;};
  switch(a.acc){
    case"brazada":{const Tm=a.dura||C.brazada,q=sua(u/(Tm*0.62)),c=u>Tm-0.15,z=1-sat((u-Tm-0.25)/0.35);if(!c){O.par=0.42*q;O.ade=-5*q;O.baja=-2*q;O.cue=9*q;O.mano=[ABRE,ABRE];O.rap=4.4;O.tie=q*0.5;V.ab=0.16*q;}else{O.par=-0.12*z;O.ade=13*z;O.baja=6*z;O.cue=2*z;O.mano=z>0.05?[ABRAZA,ABRAZA]:[CUBRE,CUBRE];O.rap=z>0.05?9:4;}break;}
    case"enrolla":{const Tm=a.dura||C.enrolla;if(u<Tm*0.38){const q=sua(u/(Tm*0.3));O.baja=11*q;O.par=-0.30*q;O.cue=-10*q;O.tie=q;V.ab=0.10*q;}else{cerrada();V.te=1.2;V.gi=u<Tm-0.18?0.22:0;}break;}
    case"cierra":cerrada();V.rk=1.35;break;
    case"rueda":cerrada();V.gi=null;break;
    case"bota":{const D=oviCompas(a),q=u/D;cerrada(q<C.suelta?1-0.10*sua(q/C.suelta*1.2):1);V.te=q<C.suelta?q*1.6:0;V.gi=q>C.suelta&&q<1?null:Math.PI*2*Math.round(B.fi/2/Math.PI);V.ab=q<C.suelta?0.10*q/C.suelta:0;V.rk=1.6;break;}
    case"eriza":{cerrada(u<C.eriza?1:0.96);const q=sat((u-C.abren*0.4)/(C.abren*0.8));V.ab=u<C.eriza?0.62*q+0.10*sat((u-C.abren)/0.8):u<C.eriza+0.16?1.45:0.2;V.te=u<C.eriza?0.6+2*sat(u/C.eriza-0.3):0;break;}
    case"aturdido":case"dolida":{const f=1-sat(u/2.2);cerrada(0.36+0.05*Math.sin(u*2.1));V.gi=PANZA+0.10*Math.sin(u*2.7)*(0.4+f);V.pa=1;V.rk=0.9;B.brinco=a.acc==="dolida"?1.3:0.85;V.ab=0.10;break;}
    case"levanta":{const q=u/C.levanta;if(q<0.5){cerrada(0.7);V.gi=0;V.pa=0.4*(1-q*2);V.rk=1.5;}break;}
    case"calma":{const q=sua((u-0.2)/0.9),f=sua((C.calma-u)/0.5),k=Math.min(q,f);O.par=0.30*k;O.baja=9*k;O.cue=10*k;O.mano=k>0.15?[REZA,REZA]:[CUBRE,CUBRE];O.rap=2.4;V.ab=0.2*k+0.05*k*Math.sin(u*1.6);break;}
    default:if(a.x[0]){cerrada();V.gi=null;}else if(e.prov>0)O.tie=0.18;
  }
  if(e.stun>0.2&&a.acc==="anda"){O.baja=6;O.cue=-10;}
}
Object.assign(PES_POSE,{ovillo(e,a,m){m.rap=10;m.e_=e;}});
Object.assign(PES_FORMA,{ovillo(a,m,h,c,e){
  const dt=-Math.log(1-Math.min(0.9,c))/10;let B=m.cue;if(!B||m.cueR!==m.R){const PU=m.K.V.PU;B=m.cue=arma(e,m,class extends OviCuerpo{constructor(q,H,o){super(q,H,{...o,PU});}});m.cueR=m.R;B.pesa=5;
    const pi=B.pinta;B.pinta=()=>{pi();const s=Math.max(0.02,1-sat(B.ru*1.6)*(1-sat(B.R2.pa.x*1.3)));for(const t of B.raices)t.h.b.scale.setScalar(s);};} // cerrado, el pelo queda adentro
  oviPide(e,a,m,B);B.extremos();const s=Math.sin(e.g.rotation.y),co=Math.cos(e.g.rotation.y),va=-(m.vx*s+m.vz*co),de=clamp(giroCorto(e.g.rotation.y-B.rumbo),-0.6,0.6),rue=B.ru>0.5;B.quieto=Math.abs(va)<0.15?(B.quieto||0)+dt*T:0;
  if(m.gp>(m.gpA||0)+0.12)B.empuja({y:1.8*m.gp,lado:0.05*(m.gl||0),pit:0.04,cab:1});m.gpA=m.gp;
  const mi=rue?null:pesMiraA(e,e.prov>0?26:7),mm={avance:0,giro:0,mira:mi?{x:mi.x*E,y:(mi.y+0.6)*E,z:mi.z*E}:null};
  if(dt>0){const D=B.D.paso;B.vr=va;mm.avance=rue?0:va*E/T/D.v;mm.giro=rue?0:de/Math.max(0.03,dt)*0.22/T/D.w;let q=Math.min(dt,0.1)*T;while(q>1e-5){const z=Math.min(q,0.1);B.mueve(z,mm);q-=z;}
    const k=1-Math.exp(-(rue?40:14)*dt);B.x+=(e.x*E-B.x)*k;B.z+=(e.z*E-B.z)*k;B.rumbo+=giroCorto(e.g.rotation.y-B.rumbo)*k;}
}});
Object.assign(PESP,{ovillo:{mancha:1.1,largoM:1.2,raiz:"raiz",pecho:"pecho",zanc:1,apoya:0.6,sube:0.1,peso:0,L:[],radio:1.5,debil:[[1,"ca",[0,0.02,-0.08],0.17],[3,"pecho",[0,-0.02,-0.22],0.21],[2,"lomo",[0,0.12,0.16],0.24],[2,"cola0",[0,0,0.14],0.26],[2,"cola2",[0,0,0.12],0.26],[2,"cuello0",[0,0.14,0],0.24]],
  grosor:{cadera:0.2,lomo:0.24,pecho:0.27,cu:0.13,ca:0.13,om:0.16,cola:0.14,RD:0.09,LD:0.09,RT:0.09,LT:0.09,p:0.03,raiz:0.05},piel:PESP.pliegue.piel}});

/* ---- lo que avisa el lugar ---- nada pintado: salta polvo donde va a pegar */
function oviAvisos(e,a,m){
  const C=PES_T.ovillo;if(SIN_DIBUJO)return;
  if(a.acc==="rueda"){if(m.cho!==undefined&&m.cho!==a.x[1]){for(let i=0;i<4;i++)puff(e.x,e.y+0.3+i*0.25,e.z,8,0x9a9284,3,1.2,2.4,0.8);pesOye(e,"topon",1.4);sacude(e,10,0.4);}m.cho=a.x[1];
    if((m.polT=(m.polT||0)-e.zm.dt_)<=0){m.polT=0.05;puff(e.x-m.vx*0.05,e.y+0.06,e.z-m.vz*0.05,3,0x8c8478,1.6,0.7,1.2,0.6);}if((m.rodT=(m.rodT||0)-e.zm.dt_)<=0){m.rodT=0.26;pesOye(e,"rodar",0.9);}}else m.cho=undefined;
  if(a.x[0]&&a.acc==="anda"&&Math.hypot(m.vx,m.vz)>0.8&&(m.rodT=(m.rodT||0)-e.zm.dt_)<=0){m.rodT=0.4;pesOye(e,"rodar",0.5);}
  if(m.botN&&m.botN!==a.n&&m.botA){m.botA=0;for(let i=0;i<14;i++){const g=i*0.449;puff(e.x+Math.cos(g)*0.7,e.y+0.06,e.z+Math.sin(g)*0.7,2,0x9a9284,3.4,0.6,2,0.55);}pesOye(e,"derrumbe",0.8);sacude(e,12,0.75);}
  if(a.acc==="bota"){m.botN=a.n;m.botA=1;}
  if(a.acc==="eriza"&&a.t>=C.eriza&&m.puaN!==a.n){m.puaN=a.n;for(let i=0;i<10;i++){const g=i*0.628;puff(e.x+Math.cos(g)*0.9,e.y+0.2+(i%3)*0.3,e.z+Math.sin(g)*0.9,1,0xb0a692,4.5,0.5,2,0.32);}pesOye(e,"topon",1.6);sacude(e,9,0.6);}
  if(m.avN===a.n)return;const an=t=>[-Math.min(t,pliLibre(e,-1,t)),Math.min(t,pliLibre(e,1,t))];
  if(a.acc==="brazada"&&a.t>0.3){const[i,d]=an(1.05),Tm=a.dura||C.brazada;avisa(e,m,a,Tm-a.t,0.25,C.llega,i,d,"brazada",Tm);}
  else if(a.acc==="enrolla"&&a.t>=(a.dura||C.enrolla)*0.72){const Tm=a.dura||C.enrolla,g=CP_FRENTE(e),L=Math.min(12,rayoMuro(e.x,e.y+0.8,e.z,Math.cos(g),0,Math.sin(g),12));if(L>1)avisa(e,m,a,Math.max(0.2,Tm-a.t),0.5,L,-0.55,0.55,"rueda",0.2);}
  else if(a.acc==="bota"||a.acc==="eriza"&&a.t>0.2){const Tm=a.acc==="bota"?oviCompas(a):C.eriza,n=a.n,S=avpCirculo({x:e.x,z:e.z,y:e.y,r:a.acc==="bota"?C.sacude:C.pua,grieta:0,luz:0});let k=0;m.avN=n;
    ZA._.add({step(dt){const p=e.pes;if(e.dead||!enemies.includes(e))return false;if(p.n!==n){if(a.acc==="bota"||p.acc==="aturdido")S.pega();return false;}k=Math.min(1,k+dt/Math.max(0.1,Tm-0.02));S.paso(k);if(p.acc==="eriza"&&p.t>=Tm){S.pega();return false;}return true;},end(){S.fin();}});}
}
PES_SON.ovillo={brazada:[["grunido",0.9],["cruje",0.8]],enrolla:[["cierra",1.6],["grunido",0.6]],rueda:[["rodar",1.2]],bota:[["cierra",0.9]],eriza:[["cruje2",1.5],["estirada",0.8]],cierra:[["cierra",1.8]],aturdido:[["topon",1.1],["grunido",0.5]],dolida:[["derrumbe",0.9],["grunido",1.2]],levanta:[["cierra",0.8]],calma:[["inhalan",0.7]]};

const anima=(e,dt)=>{e.zm.dt_=dt;if(enRed)oviMide(e,PES_T.ovillo);pesAnima(e,dt);if(e.zm.K)oviAvisos(e,e.pes,e.zm);};
const delante=(e,x,z)=>pesRel(e,x,z)[0]>0;
Object.assign(JEFX.ovillo,{anima,impacto(e,z){const a=e.pes;e.zm.gp=Math.min(1.1,(e.zm.gp||0)+(z?0.45:0.12));e.zm.gl=Math.random()*2-1;return z?"hit":a.x[0]||!oviPanza(a)&&!delante(e,st.x,st.z)?"clang":"hit";},
  // cerrado, solo la luz entre las placas separadas; abierto, la cara y el pecho, de frente o panza arriba
  apunta:(e,...r)=>{const a=e.pes,z=pesApunta(e,...r);if(a.x[0])return oviLuz(a)&&z===2?2:0;return z===2?0:z&&(oviPanza(a)||delante(e,r[0],r[2]))?z:0;},
  // muerto se abre: nadie queda tirado como pelota
  cae:e=>{const m=e.zm,B=m.cue;if(B&&B.ru>0.05){Object.assign(B.ov,O0,{ci:0.42,ru:1,pa:0.7,gi:B.fi});for(const k of["ci","ru","pa"]){B.R2[k].x=B.ov[k];B.R2[k].v=0;}B.mueve(0.02,{});e.g.updateMatrixWorld(true);}tieso(m.K?.V);pesCae(e,0.5);},caidos(){},probar:pesProbar});
Object.assign(PLI_,{OviCuerpo});
}
