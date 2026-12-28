/* Metrorunners · js/juego/personajes-quiebre.js — doblar en seco corriendo y el quiebre de la atleta: el pie de afuera se clava y empuja, y el cuerpo se ladea sin irse al suelo.
   K.qb · t: s del quiebre (dashT), u: 0 a 1 · la: a la derecha, ad: hacia adelante (de -1 a 1) · w: cuánto manda su altura · c: cuánto está doblando · falta: fase que le queda por adelantar para pisar con el pie de afuera.
   Solo dibujo: no cambia velocidad ni red. Los números, en CONFIG.quiebre. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const QUI_=CONFIG.quiebre;
const quiNuevo=K=>K.qb||(K.qb={on:false,t:0,u:0,dura:0.3,la:0,ad:0,w:0,c:0,k:0,sg:1,pl:0,cool:0,duro:0,dura2:0.26,falta:0,der:0,vis:0,cara:0,lado:1,off:0,tras:0,carga:0,sal:false});
function quiebreAnda(s,hv,dt,K){
  const q=quiNuevo(K),dash=s.dashT>0&&!(s.viT>0.3)&&s.onGround&&!s.sliding&&!(s.flipT>0)&&!s.inmovil; // la carga de hombro (viT) tiene su propio gesto
  if(dash){
    if(!q.on||s.dashT>q.dash+0.05){q.t=0;q.dura=Math.max(0.12,s.dashT);}
    q.t+=dt;q.u=clamp(1-s.dashT/q.dura,0,1);const n=Math.max(hv,0.01),c=Math.cos(s.face),e=Math.sin(s.face);q.la=(s.vx*c-s.vz*e)/n;q.ad=(-s.vx*e-s.vz*c)/n;q.dash=s.dashT;
  }
  if(dash)q.sale=QUI_.salta.sale;else q.sale=Math.max(0,(q.sale||0)-dt); // recién cayó del quiebre: si no sigue caminando, resbala con los dos pies plantados (reposoFrena)
  if(q.fr>0&&(!s.onGround||s.sliding||s.inmovil||dash||s.skidT>0||s.aimT<=0||q.pl<=0))q.fr=0;
  q.on=dash;const pisa=dash||(s.skidT>0||q.fr>0.1)&&s.onGround;q.w+=((pisa?1:0)-q.w)*(1-Math.exp(-(pisa?40:14)*dt)); // derrapando tampoco se hunden los piesif(q.w<0.01)q.w=0;
  const piso=s.onGround&&!s.sliding&&!(s.flipT>0)&&!(s.skidT>0)&&!dash&&!s.inmovil,dA=piso?s.cutA||0:0,D=QUI_.dobla;if(!(q.falta>0)||q.duro>0.5)q.pl=Math.max(0,q.pl-dt);q.cool=Math.max(0,q.cool-dt);
  if(piso&&hv>4&&Math.abs(dA)>0.85&&!q.cool){ // dobla: el pie de afuera es el que tiene que pisar ahora. Lo que le falte al paso se adelanta en unos cuadros. Devolverse pide más: aguanta más y se hunde más
    q.sg=dA>0?1:-1;q.duro=suave(clamp((Math.abs(dA)-1.7)/0.9,0,1));q.dura2=q.pl=lerp(D.dura[0],D.dura[1],q.duro);q.cool=0.45;
    if(s.aimT>0&&q.duro>0.5&&K.rumbo){q.va=-K.rumbo.d;q.lado=quiebreLado(q.va,s);q.sg=q.lado;q.fr=0.001;}else q.fr=0; // apuntando se devuelve sin dar la vuelta: frena con la pierna de ese lado
    q.falta=vuelta(PASO0+(q.sg>0?Math.PI:0)-s.phase);if(q.falta>Math.PI*2-QUI_.yaPisa)q.falta=0;
  }
  if(!piso)q.falta=q.pl=0;
  q.toca=clamp((q.toca||0)+(q.falta>0||q.pl>q.dura2*0.55?dt/D.toca[0]:-dt/D.toca[1]),0,1); // el pie de afuera va derecho al suelo
  if(q.falta>0){const d=Math.min(q.falta,lerp(QUI_.apura[0],QUI_.apura[1],q.duro)*dt);s.phase+=d;q.falta-=d;}
  else if(q.pl>0.05)s.phase-=dt*(s.omS||0)*D.aguanta*q.duro; // clavado: el paso espera al cuerpo
  q.k=q.pl?Math.sin(Math.PI*Math.pow(clamp(1-q.pl/q.dura2,0,1),0.7)):0;
  if(q.fr>0)q.fr=Math.max(0.001,q.k);
  const giro=piso&&hv>3.5?Math.max(clamp(Math.abs(s.cutS||0)/1.1,0,1)*clamp(hv/7,0.4,1.2),clamp(Math.abs(s.bank)/0.45,0,1)):0;q.c+=(Math.max(giro,q.k)-q.c)*(1-Math.exp(-(giro>q.c?20:7)*dt));
}
// con qué pierna frena apuntando. va: hacia dónde iba respecto de donde mira (rad, + derecha)
const quiebreLado=(va,s)=>Math.abs(Math.sin(va))>0.4?(va>0?1:-1):vuelta(s.phase-PASO0)<Math.PI?1:-1;
// cuánto manda ahora la frenada con que se devuelve apuntando, 0 a 1
const quiebreFrena=K=>K.qb&&K.qb.fr>0?suave(Math.min(1,K.qb.fr*1.6)):0;
// cuánto manda el resbalón con que se detiene al caer del quiebre (1 recién caído, 0 ya parado)
const quiebreResbala=K=>{const q=K.qb;return q&&!q.on&&q.sale>0&&K.repOk?suave(Math.min(1,q.sale/QUI_.salta.sale*1.4)):0;};
// doblando: la pierna de afuera queda larga y empuja hacia el lado; la de adentro recoge
function quiebreDobla(s,K,TJ){
  {const f=quiebreResbala(K)*QUI_.salta.resbala[1],q=K.qb;if(f){TJ.hipsRZ+=q.la*f;TJ.spRZ+=q.la*f*0.6;TJ.spRX+=q.ad*f*0.6;TJ.chRX+=q.ad*f*0.4;TJ.hdRX-=q.ad*f*0.8;}} // se echa contra el envión
  if(s.aimT>0&&K.qb.tras>0&&K.qb.carga>0){const M=QUI_.media,w=1-suave(clamp((Math.hypot(s.vx,s.vz)-0.6)/2.4,0,1)),F=K.qb.lado>0?"R":"L",D=F==="R"?"L":"R",c=Math.cos(K.qb.va||0),e=Math.sin(K.qb.va||0); // apuntando, ya se detuvo y va a retroceder: sigue con las rodillas dobladas y un pie adelante, no se para derecho
    if(w>0)for(const [l,p0,z] of [[F,M.retro[0],0.45*e],[D,M.retro[1],-0.15*e]]){const p=l===F?[0.45+(p0[0]-0.45)*c,p0[1]]:p0;TJ["th"+l+"Z"]=lerp(TJ["th"+l+"Z"],z,w*Math.abs(e));TJ["th"+l+"X"]=lerp(TJ["th"+l+"X"],p[0],w);TJ["kn"+l]=lerp(TJ["kn"+l],p[1],w);TJ["an"+l]=lerp(TJ["an"+l],p[1]-p[0],w);}}
  if(K.qb.fr>0){const f=quiebreFrena(K),de={...TJ};quiebreDerrapa(s,K,TJ);for(const n in de)if(typeof de[n]==="number")TJ[n]=lerp(de[n],TJ[n],f);return;}
  const q=K.qb,C=QUI_.dobla,cs=s.cutS||0,k=clamp(Math.abs(cs)/1.1,0,1)*Math.min(1,q.c),sg=cs>=0?1:-1,p=q.k;
  if(k>0.01){const F=sg>0?"R":"L",D=sg>0?"L":"R";
    TJ["th"+F+"Z"]+=sg*C.abre*k;TJ["th"+D+"Z"]+=sg*C.cruza*k;TJ["kn"+D]+=C.recoge*k;TJ["an"+D]+=0.1*k;
    TJ.chRX-=C.tronco*k;TJ.hdRX+=C.tronco*0.8*k;TJ.chRY+=sg*C.mira*k;TJ.hdRY+=sg*C.mira*1.4*k;TJ.hipsRY-=sg*0.1*k;
    TJ["sh"+F+"Z"]+=sg*0.5*k;TJ["sh"+F+"X"]-=0.25*k;TJ["sh"+D+"X"]+=0.4*k;TJ.bob-=C.baja*k;}
  if(p>0.01){const g=q.sg,F=g>0?"R":"L",D=g>0?"L":"R";
    TJ["th"+F+"Z"]+=g*C.clava*p*(1+1.3*q.duro);TJ["kn"+F]*=1-0.75*q.duro*p;TJ["th"+F+"X"]*=1-0.6*q.duro*p; // devolviéndose, estirada y lejos: frena con ellaTJ["th"+D+"X"]+=C.rodilla*p;TJ["kn"+D]+=C.recoge*p;
    TJ["sh"+F+"Z"]+=g*0.3*p;TJ.chRY+=g*C.mira*0.8*p;TJ.hdRY+=g*C.mira*p;TJ.hipsRZ+=g*C.ladea*p;TJ.bob-=C.baja*p*(1+2*q.duro);}
  if(q.toca>0){const w=suave(q.toca)*C.toca[2]*(1-q.duro),F=q.sg>0?"R":"L",z="th"+F+"Z";TJ[z]=lerp(TJ[z],clamp(TJ[z],-C.pisa[2],C.pisa[2]),w);TJ["th"+F+"X"]=lerp(TJ["th"+F+"X"],C.pisa[0],w);TJ["kn"+F]=lerp(TJ["kn"+F],C.pisa[1],w);TJ["an"+F]=lerp(TJ["an"+F],C.pisa[1]-C.pisa[0],w);}
}
// el ladeo entero tiene un tope suave: se sumaban cuatro y el cuerpo quedaba acostado
function quiebreTope(s,K,TJ){const q=K.qb;if(!q||q.c<0.01)return;const T=QUI_.dobla.tope,z=T*Math.tanh(TJ.hipsRZ/T);TJ.hipsRZ=lerp(TJ.hipsRZ,z,Math.min(1,q.c*1.5));}
function quiebreAlto(K,y){const q=K.qb;{const f=quiebreResbala(K);if(f)y=Math.min(y,H0-QUI_.salta.resbala[0]*(0.5+0.5*f));}
  if(q?.tras>0)y-=q.carga*suave(q.tras/QUI_.media.asienta); // sale agachado de la media vuelta, y se levanta corriendo
  return q&&q.c>0.01?lerp(y,Math.max(y,H0-QUI_.dobla.hondo-QUI_.dobla.frena*q.duro*q.k),Math.min(1,q.c*2)):y;} // cuánto puede bajar la cadera, a lo más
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
// doblando: cuánto baja la cadera si el pie va a f metros del suelo. Al devolverse ya se hunde bastante
const quiebreBaja=(K,f)=>K.qb&&K.qb.toca>0&&!K.qb.on?clamp(f,0,QUI_.dobla.toca[3])*suave(K.qb.toca)*(1-K.qb.duro):0;
// la altura sale del punto más bajo del cuerpo: los pies tocan al empujar y al recibir, y entremedio van por el aire
function quiebreSuelo(s,K){
  const q=K.qb,sale=K.rep>0&&!K.repOk&&s.onGround&&!s.sliding&&!K.libre&&K.repY!=null;if(!q||!(q.w>0.01||q.toca>0||sale)||!s.onGround||K.libre)return;K.player.updateMatrixWorld(true);
  if(sale){const f=cuerpoBajo(K)-K.player.position.y;if(f<0)K.hips.position.y-=f/(K.alto||1);if(!(q.w>0.01||q.toca>0))return;K.player.updateMatrixWorld(true);} // soltó correr y volvió a correr: la bota que se despega no se entierra
  if(q.toca>0&&!q.on&&!(s.skidT>0)){const f=cuerpoBajo(K)-K.player.position.y;K.hips.position.y-=(f<0?f*suave(q.toca):quiebreBaja(K,f))/(K.alto||1);if(q.w<=0.01)return;K.player.updateMatrixWorld(true);} // doblando no va por el aire: la cadera baja lo que le falte al pie para pisar
  const f=cuerpoBajo(K)-K.player.position.y,alto=q.on?_quC(q.u,QUI_.salta.alto):0;if(!q.on&&!(s.skidT>0)&&!(q.fr>0)&&f>=0)return;K.hips.position.y+=(alto-f)*(f<0&&q.tras>0&&q.carga>0?1:q.w)/(K.alto||1);
}
// media vuelta a toda carrera: mientras derrapa, el cuerpo ya va girando y termina de costado; después sigue por el mismo lado hasta quedar de frente. s.face da la vuelta en dos cuadros: aquí se le suma lo que falta por girar
// q.der: s derrapando · vis: hacia dónde se ve el cuerpo · cara: hacia dónde miraba al empezar · lado: 1 gira a la izquierda
function quiebreGira(s,hv,dt,K){
  const q=quiNuevo(K),M=QUI_.media,der=s.skidT>0&&s.onGround&&!s.sliding&&!s.inmovil;
  if(K===CUERPO&&FPC.on){q.off=q.der=q.tras=0;q.sal=false;return 0;}
  const mu=muroGira(s,dt,K,q);if(mu!==null)return mu; // personajes-muro.js
  if(!s.onGround&&(s.jt===2||s.jt===3)&&!(s.flipT>0)&&s.trepa==null&&!s.sliding&&!s.inmovil&&!s.wallTouch&&hv>2){ // saltando de lado: antes de caer ya se va dando vuelta hacia donde va a seguir corriendo
    const L=QUI_.lado;if(s.aimT>0){q.off*=Math.exp(-12*dt);q.sal=false;return q.off;}
    const d=giroCorto(Math.atan2(-s.vx,-s.vz)-s.face)*L.gira*suave(clamp((saltaU(s)-L.desde)/(1-L.desde),0,1)),m=M.rapido*dt;q.off+=clamp(d-q.off,-m,m);q.vis=s.face+q.off;q.sal=true;return q.off;
  }
  if(q.sal){q.sal=false;if(s.onGround&&!s.sliding){q.tras=0.2;q.cara=s.face;q.lado=q.off<0?-1:1;q.carga=0;}}
  const ap=s.aimT>0||K.golpeK>0;{const g=giroCorto(s.face-(q.antes??s.face));q.antes=s.face;if(ap&&!s.inmovil&&Math.abs(g)>M.vuelve[0]&&!q.off&&!der){q.off=giroCorto(-g);q.vis=s.face+q.off;q.gira=true;}} // apunta o pega hacia otro lado: gira rápido, pero gira (aparecía dado vuelta en un cuadro)
  if(q.gira){if(!q.off||!ap||der||s.inmovil)q.gira=false;else{q.off=giroCorto(q.vis-s.face);const m=Math.max(M.vuelve[2]*dt,Math.abs(q.off)*(1-Math.exp(-M.vuelve[1]*dt)));q.off-=clamp(q.off,-m,m);q.vis=s.face+q.off;q.cara=q.vis;s.turnV=0;s.bank*=Math.exp(-20*dt);return q.off;}}
  if(s.aimT>0&&(der||q.off||q.der||q.tras>0)){ // apuntando no le da la espalda a lo que apunta: frena y retrocede de frente
    if(der){if(!q.der){q.va=giroCorto(s.face-Math.atan2(-s.vx,-s.vz));q.lado=quiebreLado(q.va,s);}q.der+=dt;}else if(q.der){q.der=0;s.phase=PASO0+(q.lado>0?Math.PI:0)+M.sale;s.pasoN=Math.floor((s.phase-PASO0)/Math.PI);q.carga=M.carga;}
    q.tras=der?M.asienta:Math.max(0,q.tras-dt);if(q.off){q.off=giroCorto(q.vis-s.face);const m=M.rapido*dt;q.off-=clamp(q.off,-m,m);}q.vis=q.cara=s.face+q.off;s.turnV=0;return q.off;
  }
  if(der){
    if(!q.der){q.cara=q.vis=s.face+q.off;q.lado=giroCorto(s.skidDir-s.face)>=0?1:-1;if(Math.abs(giroCorto(s.skidDir-s.face))>3)q.lado=vuelta(s.phase-PASO0)<Math.PI?1:-1;} // justo para atrás: gira sobre el pie que tiene en el suelo
    q.der+=dt;q.vis=q.cara+q.lado*M.gira*suave(clamp(q.der/M.dura,0,1));q.off=giroCorto(q.vis-s.face);
  }else{
    if(q.der){q.der=0;q.tras=M.asienta;q.carga=M.carga;s.phase=PASO0+(q.lado>0?Math.PI:0)+M.sale;s.pasoN=Math.floor((s.phase-PASO0)/Math.PI);} // la pierna que frenó queda atrás y es la que empuja
    if(q.off){if(!s.onGround||s.sliding||s.inmovil||s.flipT>0||s.dashT>0)q.off=0;
      else{q.tras=Math.max(0,q.tras-dt);const va=Math.atan2(-s.vx,-s.vz);let d=giroCorto((q.tras>0?hv>0.3&&Math.abs(giroCorto(va-q.cara))>1.5?va:q.cara+q.lado*Math.PI:s.face)-q.vis);if(q.tras>0&&d*q.lado<-2)d+=q.lado*Math.PI*2;const m=M.rapido*dt; // detenido un instante, s.face todavía mira hacia atrás
        q.vis+=clamp(d,-m,m);q.off=Math.abs(d)<=m&&!q.tras?0:giroCorto(q.vis-s.face);}}
  }
  if(q.off||der){s.turnV=0;s.bank*=Math.exp(-20*dt);} // el giro lo lleva el cuerpo, no el ladeo de una curva
  return q.off;
}
// la pierna de afuera frena estirada hacia donde venía, la otra se dobla debajo y el tronco se echa contra el envión
function quiebreDerrapa(s,K,TJ){
  const q=K.qb,M=QUI_.media,ap=s.aimT>0,u=q.fr>0?0.5:clamp(q.der/M.dura,0,1),a=ap?q.va||0:q.off,c=Math.cos(a),e=Math.sin(a),F=q.lado>0?"R":"L",D=F==="R"?"L":"R",h=suave(u/0.45),L=M.echa*h;
  TJ["th"+F+"X"]=M.estira*c;TJ["th"+F+"Z"]=M.estira*e;TJ["kn"+F]=lerp(0.5,0.32,h);TJ["an"+F]=lerp(0.1,0.35*c,h);
  TJ["th"+D+"X"]=lerp(0.3,M.dobla[0],h);TJ["th"+D+"Z"]=-e*0.25;TJ["kn"+D]=lerp(1,M.dobla[1],h);TJ["an"+D]=TJ["kn"+D]-TJ["th"+D+"X"]-L*c;
  TJ.hipsRX=L*c*0.6;TJ.hipsRZ=L*e;TJ.spRZ=L*e*0.8;TJ.chRZ=L*e*0.4;TJ.spRX=L*c*0.4-0.14*h;TJ.chRX=L*c*0.3-0.16*h;TJ.hdRX=-0.1*h;
  TJ.chRY=ap?0:q.lado*M.mira*u;TJ.hdRY=ap?0:q.lado*M.mira*1.4*u;TJ.hipsRY=0;
  TJ.shLX=0.5;TJ.shRX=0.6;TJ.shLZ=-1.05;TJ.shRZ=1.05;TJ.elL=TJ.elR=0.5;TJ.hair=0.5*c;TJ.hairZ=-0.5*e;
}
// saltar de lado o en diagonal: empuja la pierna de afuera, recoge las dos, y la que va adelante se estira para recibir. Los momentos, en CONFIG.quiebre.lado.pose
const saltaU=s=>clamp((ACC_.salto.v-s.vy)/(2*ACC_.salto.v),0,1.4);
function saltaLado(s,hv,K,TJ){
  const L=QUI_.lado,sd=s.jside>=0?1:-1,k=s.jt===3?1:L.diagonal,g=sd>0?"R":"L",e=sd>0?"L":"R",u=saltaU(s),off=K.qb?.off||0,c=Math.cos(off),n=Math.abs(Math.sin(off)),v=i=>_aireEn(L.pose,u,i);
  airePose(s,hv,K,TJ,sd<0);const m=(a,b)=>{TJ[a]=lerp(TJ[a]||0,b,k);};
  const pone=(l,i)=>{const z=v(i+3);m("th"+l+"X",v(i)+z*n*0.8);m("kn"+l,v(i+1));m("an"+l,v(i+2));m("th"+l+"Z",sd*z*c+(l==="R"?0.05:-0.05));}; // z: hacia donde salta. Lo que ya giró el cuerpo pasa de costado a adelante
  pone(g,1);pone(e,5);
  const l=v(9);m("hipsRZ",-sd*l*c);m("spRZ",-sd*l*0.42*c);m("chRZ",-sd*l*0.42*c);m("spRX",v(10)*0.45);m("chRX",v(10)*0.55);m("hdRX",-v(10)*0.6);
  m("chRY",sd*0.22);m("hdRY",sd*0.3);m("hipsRY",-sd*0.1);m("shLX",0.5);m("shRX",0.5);m("elL",0.7);m("elR",0.7);m("shLZ",sd>0?-0.9:-1.3);m("shRZ",sd>0?1.3:0.9);TJ.hair=-0.3;
}
