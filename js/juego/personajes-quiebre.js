/* Metrorunners · js/juego/personajes-quiebre.js — doblar en seco corriendo y el quiebre de la atleta: el pie de afuera se clava y empuja, y el cuerpo se ladea sin irse al suelo.
   K.qb · t: s del quiebre (dashT), u: 0 a 1 · la: a la derecha, ad: hacia adelante (de -1 a 1) · w: cuánto manda su altura · c: cuánto está doblando · falta: fase que le queda por adelantar para pisar con el pie de afuera.
   Solo dibujo: no cambia velocidad ni red. Los números, en CONFIG.quiebre. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const QUI_=CONFIG.quiebre;
function quiebreAnda(s,hv,dt,K){
  const q=K.qb||(K.qb={on:false,t:0,u:0,dura:0.3,la:0,ad:0,w:0,c:0,k:0,sg:1,pl:0,cool:0,duro:0,dura2:0.26,falta:0}),dash=s.dashT>0&&!(s.viT>0.3)&&s.onGround&&!s.sliding&&!(s.flipT>0)&&!s.inmovil; // la carga de hombro (viT) tiene su propio gesto
  if(dash){
    if(!q.on||s.dashT>q.dash+0.05){q.t=0;q.dura=Math.max(0.12,s.dashT);}
    q.t+=dt;q.u=clamp(1-s.dashT/q.dura,0,1);const n=Math.max(hv,0.01),c=Math.cos(s.face),e=Math.sin(s.face);q.la=(s.vx*c-s.vz*e)/n;q.ad=(-s.vx*e-s.vz*c)/n;q.dash=s.dashT;
  }
  q.on=dash;const pisa=dash||s.skidT>0&&s.onGround;q.w+=((pisa?1:0)-q.w)*(1-Math.exp(-(pisa?40:14)*dt)); // derrapando tampoco se hunden los piesif(q.w<0.01)q.w=0;
  const piso=s.onGround&&!s.sliding&&!(s.flipT>0)&&!(s.skidT>0)&&!dash&&!s.inmovil,dA=piso?s.cutA||0:0,D=QUI_.dobla;q.pl=Math.max(0,q.pl-dt);q.cool=Math.max(0,q.cool-dt);
  if(piso&&hv>4&&Math.abs(dA)>0.85&&!q.cool){ // dobla: el pie de afuera es el que tiene que pisar ahora. Lo que le falte al paso se adelanta en unos cuadros. Devolverse pide más: aguanta más y se hunde más
    q.sg=dA>0?1:-1;q.duro=suave(clamp((Math.abs(dA)-1.7)/0.9,0,1));q.dura2=q.pl=lerp(D.dura[0],D.dura[1],q.duro);q.cool=0.45;
    q.falta=vuelta(PASO0+(q.sg>0?Math.PI:0)-s.phase);if(q.falta>Math.PI*2-QUI_.yaPisa)q.falta=0;
  }
  if(!piso)q.falta=q.pl=0;
  if(q.falta>0){const d=Math.min(q.falta,QUI_.apura*(1+1.5*q.duro)*dt);s.phase+=d;q.falta-=d;}
  else if(q.pl>0.05)s.phase-=dt*(s.omS||0)*D.aguanta*q.duro; // clavado: el paso espera al cuerpo
  q.k=q.pl?Math.sin(Math.PI*Math.pow(clamp(1-q.pl/q.dura2,0,1),0.7)):0;
  const giro=piso&&hv>3.5?Math.max(clamp(Math.abs(s.cutS||0)/1.1,0,1)*clamp(hv/7,0.4,1.2),clamp(Math.abs(s.bank)/0.45,0,1)):0;q.c+=(Math.max(giro,q.k)-q.c)*(1-Math.exp(-(giro>q.c?20:7)*dt));
}
// doblando: la pierna de afuera queda larga y empuja hacia el lado; la de adentro recoge
function quiebreDobla(s,K,TJ){
  const q=K.qb,C=QUI_.dobla,cs=s.cutS||0,k=clamp(Math.abs(cs)/1.1,0,1)*Math.min(1,q.c),sg=cs>=0?1:-1,p=q.k;
  if(k>0.01){const F=sg>0?"R":"L",D=sg>0?"L":"R";
    TJ["th"+F+"Z"]+=sg*C.abre*k;TJ["th"+D+"Z"]+=sg*C.cruza*k;TJ["kn"+D]+=C.recoge*k;TJ["an"+D]+=0.1*k;
    TJ.chRX-=C.tronco*k;TJ.hdRX+=C.tronco*0.8*k;TJ.chRY+=sg*C.mira*k;TJ.hdRY+=sg*C.mira*1.4*k;TJ.hipsRY-=sg*0.1*k;
    TJ["sh"+F+"Z"]+=sg*0.5*k;TJ["sh"+F+"X"]-=0.25*k;TJ["sh"+D+"X"]+=0.4*k;TJ.bob-=C.baja*k;}
  if(p>0.01){const g=q.sg,F=g>0?"R":"L",D=g>0?"L":"R";
    TJ["th"+F+"Z"]+=g*C.clava*p*(1+1.3*q.duro);TJ["kn"+F]*=1-0.75*q.duro*p;TJ["th"+F+"X"]*=1-0.6*q.duro*p; // devolviéndose, estirada y lejos: frena con ellaTJ["th"+D+"X"]+=C.rodilla*p;TJ["kn"+D]+=C.recoge*p;
    TJ["sh"+F+"Z"]+=g*0.3*p;TJ.chRY+=g*C.mira*0.8*p;TJ.hdRY+=g*C.mira*p;TJ.hipsRZ+=g*C.ladea*p;TJ.bob-=C.baja*p*(1+2*q.duro);}
}
// el ladeo entero tiene un tope suave: se sumaban cuatro y el cuerpo quedaba acostado
function quiebreTope(s,K,TJ){const q=K.qb;if(!q||q.c<0.01)return;const T=QUI_.dobla.tope,z=T*Math.tanh(TJ.hipsRZ/T);TJ.hipsRZ=lerp(TJ.hipsRZ,z,Math.min(1,q.c*1.5));}
function quiebreAlto(K,y){const q=K.qb;return q&&q.c>0.01?lerp(y,Math.max(y,H0-QUI_.dobla.hondo-QUI_.dobla.frena*q.duro*q.k),Math.min(1,q.c*2)):y;} // cuánto puede bajar la cadera, a lo más
// el quiebre: empuja con la pierna de atrás, va por el aire a ras de suelo, y recibe con la de adelante
const _quC=(u,L)=>{let i=0;while(i<L.length-2&&u>L[i+1][0])i++;const [a,x]=L[i],[b,y]=L[i+1];return lerp(x,y,suave(clamp((u-a)/(b-a),0,1)));};
function quiebrePose(s,K,TJ){
  const q=K.qb,G=QUI_.salta,u=q.u,g=q.la>=0?"R":"L",e=g==="R"?"L":"R",v=n=>_quC(u,G[n]),largo=1+0.35*Math.abs(q.ad);
  const pone=(l,a,kn,z)=>{TJ["th"+l+"X"]=G.agacha+q.ad*a*largo+z;TJ["th"+l+"Z"]=q.la*a+(l==="R"?0.06:-0.06);TJ["kn"+l]=kn;TJ["an"+l]=clamp(kn-TJ["th"+l+"X"],-0.6,0.5);};
  pone(g,v("va"),v("vaRod"),v("vaAlza"));pone(e,v("empuja"),v("empujaRod"),0);if(u<0.35)TJ["to"+e]=0.5;
  const l=v("ladea");TJ.hipsRZ=-q.la*l;TJ.spRZ=TJ.chRZ=-q.la*l*0.42;TJ.hdRZ=q.la*l*0.7; // lo que la columna devuelve de la cadera (poseCharacter) se le suma aquí: el cuerpo entero va hacia allá
  TJ.spRX=-G.tronco-q.ad*l*0.7;TJ.chRX=-G.tronco*0.7-q.ad*l*0.4;TJ.hdRX=G.tronco*1.5+q.ad*l*0.8;
  TJ.shLX=0.5;TJ.shRX=0.5;TJ.elL=TJ.elR=1.1;TJ.shLZ=-0.45;TJ.shRZ=0.45;TJ.hair=0.4;TJ.hairZ=q.la*0.4;
}
// la altura sale del punto más bajo del cuerpo: los pies tocan al empujar y al recibir, y entremedio van por el aire
function quiebreSuelo(s,K){
  const q=K.qb;if(!q||!q.w||!s.onGround||K.libre)return;K.player.updateMatrixWorld(true);
  const f=cuerpoBajo(K)-K.player.position.y,alto=q.on?_quC(q.u,QUI_.salta.alto):0;if(!q.on&&f>=0)return;K.hips.position.y+=(alto-f)*q.w/(K.alto||1);
}
