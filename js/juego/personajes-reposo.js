/* Metrorunners · js/juego/personajes-reposo.js — de pie: un cuerpo quieto sigue vivo y sus pies no resbalan.
   reposoVive lleva la vida de cada cuerpo (en quién carga el peso, a dónde mira, qué gesto hace) y reposoMira la suma a la postura.
   pieReposo planta los dos pies en el mundo: la cadera se mueve sobre ellos y, si el cuerpo gira, frena o cambia de pierna, se acomodan dando pasos.
   Solo dibujo: usa Math.random, no cambia la física ni la red. Números en CONFIG.reposo.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const REP_=CONFIG.reposo,repEntre=r=>r[0]+Math.random()*(r[1]-r[0]);
// postura base sin moverse: brazos sueltos, rodillas casi rectas y respiración
function reposoPose(s,TJ,t){
  const b=Math.sin(t*1.9),b2=Math.sin(t*1.9-0.5); // el pecho se llena primero y los hombros lo siguen
  TJ.spRX=0.012*b;TJ.chRX=REP_.respira*b;TJ.hdRX=-0.6*REP_.respira*b;
  TJ.thLX=0.04;TJ.thRX=-0.03;TJ.knL=0.05;TJ.knR=0.08;
  TJ.shLX=0.06+0.04*b2;TJ.shRX=0.06-0.02*b2;TJ.elL=TJ.elR=0.3;TJ.shLZ=-0.1-0.5*REP_.respira*b2;TJ.shRZ=0.1+0.5*REP_.respira*b2;
  TJ.hair=-0.1;TJ.hairZ=0.05*Math.sin(t*1.3);
}
/* ---- gestos: u va de 0 a 1; e: cuánto manda (entra y sale suave). Con arma larga, los brazos los lleva el arma: solo cuentan tronco y cabeza ---- */
const REP_GESTO={
  atras(T,u,e,l){T.chRY+=0.38*l*e;T.hdRY+=0.62*l*e;T.spRZ-=0.03*l*e;},                                              // mira por sobre el hombro
  arma(T,u,e){T.hdRX-=0.4*e;T.hdRY-=0.2*e;T.chRX-=0.05*e;T.chRZ+=0.05*Math.sin(u*9)*e;},                             // le da una mirada a lo que lleva en las manos
  cuello(T,u,e,l){const w=Math.sin(u*Math.PI*2);T.hdRZ+=0.3*w*l*e;T.hdRX-=0.18*e;T.shLZ-=0.1*e;T.shRZ+=0.1*e;T.chRX+=0.05*e;}, // suelta el cuello y los hombros
  suelo(T,u,e,l){T.hdRX-=0.42*e;T.hdRY+=0.25*l*e;T.spRX-=0.04*e;},                                                   // baja la vista un momento
  suspira(T,u,e){const w=Math.sin(u*Math.PI);T.chRX+=0.09*w-0.05*e*u;T.hdRX+=0.05*w-0.12*e*u;T.shLZ-=0.09*w;T.shRZ+=0.09*w;}, // respira hondo y suelta
  cara(T,u,e){T.shLX=lerp(T.shLX,1.05,e);T.elL=lerp(T.elL,2.2,e);T.shLZ=lerp(T.shLZ,1.25,e);T.hdRX-=(0.22+0.03*Math.sin(u*40))*e;}, // se pasa la mano por la cara o se acomoda la máscara
  mano(T,u,e){T.shLX=lerp(T.shLX,0.62,e);T.elL=lerp(T.elL,1.5,e);T.shLZ=lerp(T.shLZ,0.55,e);T.hdRX-=0.42*e;T.hdRY+=0.12*e;}, // se mira la mano o el reloj
  saluda(T,u,e){const w=Math.sin(Math.max(0,u-0.24)*22)*(u<0.72?1:0);T.shRX=lerp(T.shRX,0.75,e);T.shRZ=lerp(T.shRZ,0.42+0.1*w,e);T.elR=lerp(T.elR,2.05,e);T.hdRX-=0.16*Math.sin(clamp((u-0.1)/0.35,0,1)*Math.PI)*e;T.chRX+=0.03*e;}, // la mano en alto y un gesto con la cabeza: lo pide quien te recibe (recibe-vista.js), no sale solo
  celebra(T,u,e){const v=clamp((u-0.16)/0.6,0,1),w=Math.sin(v*Math.PI*6-Math.PI/2)*0.5+0.5,a=e*(0.7+0.3*w),b=e*(1-w)*(v>0&&v<1?1:0.4); // el puño arriba, tres sacudidas con todo el cuerpo: el tronco se recoge y se estira, y el otro brazo acompaña suelto. El otro que te recibe cuando subes de nivel
    T.shLX=lerp(T.shLX,2.3+0.45*w,a);T.elL=lerp(T.elL,1.35-0.95*w,a);T.shLZ=lerp(T.shLZ,-0.2,a);T.shRX=lerp(T.shRX,0.12+0.1*w,e);T.elR=lerp(T.elR,0.5+0.45*w,e);T.shRZ=lerp(T.shRZ,0.06,e);
    T.spRX-=0.1*b;T.chRX+=0.1*a-0.12*b;T.hdRX+=0.08*a;T.chRY-=0.2*a;T.hdRY+=0.14*a;T.spRZ+=0.07*a;T.knL+=0.32*b;T.knR+=0.32*b;T.thLX+=0.16*b;T.thRX+=0.16*b;},
  asiente(T,u,e){const w=Math.sin(clamp(u/0.75,0,1)*Math.PI*4);T.hdRX-=(0.1+0.13*w)*e;T.chRX-=0.03*w*e;T.hdRY*=1-0.2*e;} // dos cabezadas: bien hecho
};
// al saludar, el antebrazo gira para mostrar la palma y los dedos se estiran
const REP_PALMA=[-0.6,-1]; // rad que giran el codo y la muñeca
function reposoPalma(K){
  const L=K.vivo;if(L&&L.g==="celebra"&&!K.arma)MANOS.pide(K,0,"puno",suave(Math.min(1,L.u/0.15))*suave(Math.min(1,(1-L.u)/0.2)));
  const w=L&&L.g==="saluda"&&!K.arma?suave(Math.min(1,L.u/0.22))*suave(Math.min(1,(1-L.u)/0.3)):0;if(!w&&!K.palma)return;
  K.palma=w;K.armR.el.rotation.y=REP_PALMA[0]*w;K.armR.wr.rotation.y=REP_PALMA[1]*w;if(w)MANOS.pide(K,1,"palma",w);
}
const REP_CON=["atras","arma","cuello","suelo","suspira"],REP_SIN=["atras","cuello","suelo","suspira","cara","mano"];
// K.vivo · a: pierna que carga (1 derecha, -1 izquierda) · lado: lo mismo, alisado · mx, my: a dónde mira la cabeza · tx, ty: a dónde quiere mirar · tP, tM, tG: s hasta el próximo cambio
function reposoVive(s,hv,K,A){
  const L=K.vivo||(K.vivo={a:A.peso<0?-1:1,lado:A.peso<0?-1:1,mx:A.mira||0,my:0,cx:0,tx:A.mira||0,ty:0,tP:repEntre(REP_.peso),tM:Math.random()*2,tG:repEntre(REP_.gesto),g:null,u:0,d:1,l:1,t:K.animT});
  const dt=clamp(K.animT-L.t,0,0.1);L.t=K.animT;if(!dt)return L;
  const cine=typeof introCine==="function"&&introCine(),ocupa=cine||s.aimT>0||K.gesto||K.rea||K.libre||K.bulto||K.recargando>0||K.golpeK>0||s.sigilo||hv>0.3||s.inmovil;
  // cambia de pierna cada tanto (en primera persona no: los pies se ven)
  if(!ocupa&&!(K===CUERPO&&FPC.on)&&(L.tP-=dt)<0){L.a=-L.a;L.tP=repEntre(REP_.peso);}
  L.lado+=(L.a-L.lado)*(1-Math.exp(-REP_.pasa*dt));
  // la vista salta y se queda, no va y viene como péndulo; la gente mira a quien tiene cerca
  if((L.tM-=dt)<0){
    L.tM=repEntre(REP_.mira);L.tx=(A.mira||0)*0.5+(Math.random()*2-1)*REP_.gira;L.ty=(Math.random()-0.6)*0.16;L.ve=K!==CUERPO&&Math.random()<REP_.atiende;
    if(cine){L.tx=(A.mira||0)+0.35*Math.sin(K.animT*0.45);L.ty=0;L.ve=false;L.tM=0.1;}
  }
  const al=CARAL.de===K&&CARAL.k>0.3&&!cine;if(al)L.ve=true; // a quien se le para al frente no le quita la vista (caraLuz, piel-ojos.js)
  let tx=L.tx,ty=L.ty;if(s.aimT>0&&!cine){tx=ty=0;L.ve=false;} // apuntando no pasea la vista
  if(L.ve&&K.player.parent===CUERPO.player.parent){const p=K.player.position,dx=st.x-p.x,dz=st.z-p.z,d=Math.hypot(dx,dz);
    if(d<REP_.cerca&&d>0.4&&Math.abs(st.y-p.y)<1.5){const g=giroCorto(Math.atan2(-dx,-dz)-s.face);if(Math.abs(g)<1.5){tx=clamp(g,-1.05,1.05);ty=0.02;}}}
  const k=1-Math.exp(-REP_.cabeza*dt);L.mx+=(tx-L.mx)*k;L.my+=(ty-L.my)*k;L.cx+=(L.mx-L.cx)*(1-Math.exp(-3*dt)); // el pecho sigue a la cabeza, más lento
  if(ocupa){if(L.g&&(L.u+=dt/0.25)>1)L.g=null;L.sale=!!L.g;}
  else if(L.g){L.sale=false;if((L.u+=dt/L.d)>=1)L.g=null;}
  else if((L.tG-=dt)<0){const G=K.arma?REP_CON:REP_SIN;L.g=G[Math.random()*G.length|0];L.u=0;L.d=repEntre(REP_.dura);L.l=Math.random()<0.5?-1:1;L.tG=repEntre(REP_.gesto);}
  return L;
}
function reposoMira(L,A,TJ,q,K){
  TJ.hdRY+=L.mx*0.72*q;TJ.chRY+=(L.cx*0.28-(A.mira||0)*0.15)*q;TJ.hdRX+=L.my*q;
  if(K.asi){const x=K.asi.x*q;TJ.spRX+=0.9*x;TJ.chRX+=1.4*x;TJ.hdRX-=1.3*x;}
  if(L.g){const e=suave(Math.min(1,L.u/0.22))*suave(Math.min(1,(1-L.u)/0.3))*q;REP_GESTO[L.g](TJ,L.u,e,L.l);}
}

// agachado y quieto: respira, pasea la vista y, si está atendiendo a alguien en el suelo (K.faena), las manos trabajan y cada tanto levanta la cara
function reposoAgachado(s,hv,K,T,q){
  const A=ACTITUD[K.voc]||ACTITUD.veterinario,L=reposoVive(s,hv,K,A),t=K.animT,b=Math.sin(t*1.7),F=K.faena?q:0,mira=L.ve?1:0.45;
  T.chRX+=0.02*b*q;T.shLX+=0.02*b*q;T.shRX+=0.02*b*q;T.hdRY+=L.mx*(F?0.8*mira:0.75)*q;T.chRY+=L.cx*0.2*q;T.hdRX+=L.my*q;
  if(F){
    K.faW=(K.faW||0)+((L.ve?0:1)-(K.faW||0))*0.06;const w=F*K.faW,p=Math.max(0,Math.sin(t*0.5)),m=Math.sin(t*3.1)*p; // manos: ajusta, se detiene, vuelve
    T.hdRX-=0.34*w;T.chRX-=0.12*w;T.hdRY*=1-0.7*w;
    T.shLX+=(0.18+0.09*m)*w;T.shRX+=(0.1-0.11*Math.sin(t*3.1+1.1)*p)*w;T.elL+=(-0.35+0.16*m)*w;T.elR+=(-0.2-0.2*m)*w;T.shLZ+=0.42*w;T.shRZ-=0.42*w;
  }
}

/* ---- los pies ---- */
const _rG=[0,0],_rP=[new THREE.Vector3(),new THREE.Vector3()],_rJ=new THREE.Vector3(),_rQ=new THREE.Quaternion(),_rQ2=new THREE.Quaternion(),_rE=new THREE.Euler(),_rW=new THREE.Vector3();
// ¿va a quedar parado? Los pies ya se plantan mientras frena. De los demás no se saben las teclas: el que baja de correr a agachado o a caminar no se detiene hasta que va más lento que ese paso, y el que deja la carrera a fondo puede estar pasando a trotar (se plantaba con el cuerpo andando y se abría hasta el suelo)
const reposoFrena=(s,hv,inp,propio,K)=>hv<(propio?K.qb?.sale>0?99:REP_.frena:Math.min(REP_.frena,P.runSpeed*0.95))&&(s.acc<-5||propio&&K.hvA>hv+0.05||K.qb?.sale>0&&!K.qb.on)&&(Math.abs(s.turnV)<4||propio&&(K.qb?.sale>0||hv>3))&&(propio?Math.hypot(inp.ix,inp.iz)<0.1:!(s.sigilo||s.camina)||hv<0.7*(s.sigilo?CONFIG.sigilo.vel:CONFIG.sigilo.camina.vel));
// antes de armar la postura de este cuadro: ¿le toca estar de pie? Si recién empieza, parte con cada pie donde venía (los huesos todavía tienen el cuadro anterior):
// el que está en el suelo se queda ahí y el que viene por el aire termina su paso
function reposoAntes(dt,hv,s,K,frena){
  if(hv>(K.hvA??hv)+0.01)frena=false;K.hvA=hv; // s.acc llega tarde: al devolverse todavía marca que frena cuando ya va para el otro lado
  const ok=K.repOk=s.onGround&&(hv<0.3&&!(s.aimT>0&&K.qb?.tras>0&&K.qb.carga>0)||frena&&!(deslizaSale(K)>0))&&!s.sliding&&!(s.flipT>0)&&!(s.skidT>0)&&!(s.dashT>0)&&!s.inmovil&&!(K.caeW>0&&!alzaFirme(s,K)||K.reW>0);
  if(!ok||K.rep||K===CUERPO&&FPC.on)return;
  if(frena){const a=K.asi||(K.asi=muelle(8.5,0.38));muelleGolpe(a,REP_.asienta*Math.min(1.2,hv/REP_.frena));} // el envión que traía se lo comen las rodillas y el tronco
  K.player.updateMatrixWorld(true);const y0=K.player.position.y,e=K.alto||1;K.fren=frena?frenaParte(s,hv,K):K.acc&&K.acc.aire?frenaCae(K.acc.vy,K.vivo&&K.vivo.lado<0?1:0):null;
  K.pie=[K.legL,K.legR].map(l=>{l.an.getWorldPosition(_rW);l.to.getWorldPosition(_rJ);const y=Math.atan2(_rW.x-_rJ.x,_rW.z-_rJ.z),x=_rW.x-s.vx*dt,z=_rW.z-s.vz*dt,h=Math.max(0,(_rW.y-y0)/e-4*V),aire=h>0.05;
    return {x,z,y,h,t:aire?0:1,dur:hv>1.5?REP_.paso.frena:REP_.paso.dura,x0:x,z0:z,y0:y,err:0,cae:aire?0:h};});
}
// al frenar corriendo no cae con los pies juntos: el que ya venía adelante se clava lejos y aguanta, el otro queda atrás, y recién después se juntan
function frenaParte(s,hv,K){
  const c=Math.cos(s.face),n=Math.sin(s.face),dx=(s.vx*c-s.vz*n)/hv,dz=(s.vx*n+s.vz*c)/hv,d=[K.legL,K.legR].map(l=>{const p=l.an.getWorldPosition(_rW);return p.x*s.vx+p.z*s.vz;});
  return {t:0,dx,dz,k:suave(clamp((hv-REP_.clava.desde[0])/(REP_.clava.desde[1]-REP_.clava.desde[0]),0,1)),i:Math.abs(dx)>0.6?(dx>0?1:0):d[1]>d[0]?1:0};
}
// al caer de un salto parado recibe con los pies abiertos y uno adelante; mientras más alto, más abre y más tarda en juntarlos
function frenaCae(vy,i){const C=REP_.clava.cae,k=suave(clamp((-vy-3)/9,0,1));return vy>-3?null:{t:-C.mas*k,dx:0,dz:-1,k:lerp(C.k[0],C.k[1],k),i,abre:C.abre};}
// cuánto manda (0 a 1) mientras se detiene y un momento después
function frenaVa(K,s,dt){
  const R=K.fren,C=REP_.clava;if(!R)return 0;if(golpeFrena(K)>0){K.fren=null;return 0;}if(!K.repOk)R.f=(R.f??1)-dt/0.1;if(R.f<=0){K.fren=null;return 0;} // si vuelve a correr, el pie se suelta de a poco
  if(Math.hypot(s.vx,s.vz)<0.8)R.t+=dt;if(R.t>C.queda+C.sale){K.fren=null;return 0;}
  return R.k*suave(R.f??1)*(1-suave(clamp((R.t-C.queda)/C.sale,0,1)));
}
function frenaPie(K,i,p,w){if(!w)return;const R=K.fren,C=REP_.clava,l=(i===R.i?C.largo:-C.atras)*w;p.x+=R.dx*l+(R.abre||0)*w*(i?1:-1);p.z+=R.dz*l;}
// un pie: dónde está, y si le toca dar un paso. p entra con el lugar que le corresponde (respecto del cuerpo) y sale con el lugar donde está. Devuelve cuánto va girado
function reposoPlanta(K,i,p,ab,dt,s){
  const F=K.pie[i],O=K.pie[1-i],G=REP_.paso,P=K.player.position,y=K.player.rotation.y,e=K.alto||1,c=Math.cos(y),n=Math.sin(y),fr=Math.hypot(s.vx,s.vz),av=fr>0.3?Math.min(0.3,G.max*0.9/fr,fr/(2*Math.max(6,-s.acc))):0; // av: frenando, pisa donde el cuerpo se va a detener
  const pr=K.fir&&K.fir.w>0.15&&K.fir.t<0.5||golpeFrena(K)>0; // peleando se acomoda ya, y rápido
  const nx=P.x+(p.x*c+p.z*n)*e+s.vx*av,nz=P.z+(p.z*c-p.x*n)*e+s.vz*av,ny=y+ab;
  if(Math.hypot(F.x-nx,F.z-nz)>1.2+av*fr)Object.assign(F,{x:nx,z:nz,y:ny,h:0,t:1}); // lo cambiaron de lugar
  if(F.t<1){F.t=Math.min(1,F.t+dt/(pr?PLA_.paso:F.dur||G.dura));const u=suave(F.t);F.x=lerp(F.x0,nx,u);F.z=lerp(F.z0,nz,u);F.y=F.y0+giroCorto(ny-F.y0)*u;p.y+=F.h*(1-u)+(G.alza*clamp(F.err0??1,0.4,1)+(K.fren&&K.fren.t>0.05?REP_.clava.alza:0))*Math.sin(Math.PI*F.t);}
  else{
    F.err=Math.max(Math.abs(giroCorto(F.y-ny))/G.giro,Math.hypot(F.x-nx,F.z-nz)/G.lejos);F.q=Math.abs(giroCorto(y-(F.ya??y)))<0.4*dt&&fr<0.3?(F.q||0)+dt:0;F.ya=y;
    if(F.err>(pr||F.q>G.espera?G.acomoda:1)&&!(fr>REP_.frena)&&(!(O.t<(pr?PLA_.sigue:1))&&F.err>=(O.err||0)||fr>2&&Math.hypot(F.x-P.x,F.z-P.z)>0.42)){F.err0=F.err;Object.assign(F,{t:0,dur:fr>1.5?G.frena:G.dura,x0:F.x,z0:F.z,y0:F.y,h:0,err:0});}
  }
  if(F.cae>0.0005){p.y+=F.cae;F.cae*=Math.exp(-14*dt);} // si al clavarse estaba unos centímetros sobre el suelo, baja; no salta
  F.y=ny+clamp(giroCorto(F.y-ny),-G.maxGiro,G.maxGiro); // giro de golpe: el pie no se queda atrás más de lo que da la pierna
  if(F.t>=1){const cx=nx-s.vx*av,cz=nz-s.vz*av,d=Math.hypot(F.x-cx,F.z-cz);if(d>G.max){const k=G.max/d;F.x=cx+(F.x-cx)*k;F.z=cz+(F.z-cz)*k;}}
  let dx=(F.x-P.x)/e,dz=(F.z-P.z)/e;
  {const v=clamp((fr-0.8)/2,0,1),d=Math.hypot(dx,dz),m=lerp(G.max,G.rapido,v);if(K.repOk&&v>0&&d>m){dx*=m/d;dz*=m/d;if(F.t>=1){F.x=P.x+dx*e;F.z=P.z+dz*e;}}} // frenando rápido, la bota resbala antes que abrir las piernas hasta sentarlo
  p.x=dx*c-dz*n;p.z=dx*n+dz*c;return giroCorto(F.y-ny);
}
// DE PIEM: una pierna carga el peso y la otra queda suelta, algo adelante y abierta. K.rep: cuánto manda esta postura, 0 a 1
const _rT=[0,0]; // rad que levanta cada talón al pegar
function pieReposo(dt,s,K){
  const {hips,legL,legR}=K,L=31*V,fp=K===CUERPO&&FPC.on;
  K.rep=clamp((K.rep||0)+(K.repOk?dt/0.14:-dt/0.1),0,1);
  if(!K.rep){K.repY=null;if(K===CUERPO)FPC.pie[0].ok=FPC.pie[1].ok=false;return;}
  const u=suave(K.rep),up=K.repOk&&!fp?1:u,A=ACTITUD[K.voc]||ACTITUD.veterinario,alc=L*(0.998-A.rod*0.12),ag=K.agaW||0,talon=-0.85*ag,cp=Math.cos(talon),sp=Math.sin(talon),lado=ag>0.05||!K.vivo?A.peso<0?-1:1:K.vivo.lado;
  if(fp)K.pie=null;else if(!K.pie)K.pie=[0,1].map(()=>({x:1e9,z:0,y:0,h:0,t:1,err:0})); // sale de la primera persona: derecho a su lugar
  hips.updateMatrix();_rQ.copy(hips.quaternion).invert();
  if(K.asi){muelleAnda(K.asi,dt);hips.position.y-=0.55*Math.max(0,K.asi.x)*u;}
  const fw=fp?0:frenaVa(K,s,dt);if(fw)hips.position.y-=REP_.clava.baja*fw*suave(Math.min(1,(K.fren.q=(K.fren.q||0)+dt)/0.12))*(1-0.8*suave(clamp(K.fren.t/REP_.clava.queda,0,1))); // se hunde y rebota
  let y=hips.position.y;const su=[0.5+0.5*lado,0.5-0.5*lado]; // cuánto está suelta cada pierna
  [legL,legR].forEach((l,i)=>{const g=i?1:-1,q=su[i];
    _rP[i].set(g*((K.lx||3.5*V)+0.02+A.ancho*0.6+0.02*q),4*V,lerp(lerp(0.03,-0.07,q),lerp(0.1,-0.24,q),ag)); // agachado, un pie bien adelante y el de atrás apoyado en la punta
    const fi=fp?0:peleaPie(K,i,_rP[i]);if(!fp){golpePie(K,i,_rP[i]);frenaPie(K,i,_rP[i],fw*(1-REP_.clava.pelea*fi*(1-(K.fir?.ap||0))));} // apuntando o pegando, plantado (personajes-pelea.js). Pegando ya tiene los pies separados: si además clava uno lejos, cae de rodillas
    if(ag){_rP[i].y+=V*(cp-1-5*sp)*(1-q);_rP[i].z-=V*(5-5*cp-sp)*(1-q);}
    const ab=lerp(-g*lerp(0.12,0.26,q),PLA_.pies[i][2],fi);_rG[i]=ab+(fp?fpPlanta(K,i,_rP[i],dt):reposoPlanta(K,i,_rP[i],ab,dt,s)); // el pie queda donde pisó aunque el cuerpo gire
    {const o=peleaPivota(K,i,_rP[i],_rG[i],fi);_rG[i]+=o[0];_rT[i]=o[1];}
    _rJ.copy(l.th.position).applyQuaternion(hips.quaternion); // cadera de esa pierna, medida desde el centro
    const dx=_rP[i].x-hips.position.x-_rJ.x,dz=_rP[i].z-hips.position.z-_rJ.z;
    y=Math.min(y,_rP[i].y+Math.sqrt(Math.max(0.01,alc*alc-dx*dx-dz*dz))-_rJ.y);});
  if(!K.repOk&&K.repY!=null&&s.onGround)y=Math.max(y,K.repY); // si sigue corriendo no se hunde para alcanzar el pie que quedó atrás: ese talón se levanta
  hips.position.y=lerp(hips.position.y,y,u);K.repY=K.repOk&&!fp?hips.position.y:K.repY; // que las dos piernas alcancen el suelo
  [legL,legR].forEach((l,i)=>{const q=su[i];
    _rJ.copy(_rP[i]).sub(hips.position).applyQuaternion(_rQ).sub(l.th.position);
    const {X,Z,kn}=piernaIK(_rJ.x,_rJ.y,_rJ.z,Math.min(_rJ.length(),L*0.9995),l.th.rotation.x);
    l.th.rotation.set(lerp(l.th.rotation.x,X,up),0,lerp(l.th.rotation.z,Z,up));l.kn.rotation.x=lerp(l.kn.rotation.x,-kn,up); // up: los pies ya parten donde venían, así que mandan de inmediato
    _rQ2.copy(hips.quaternion).multiply(l.th.quaternion).multiply(l.kn.quaternion).invert().multiply(_qB.setFromEuler(_rE.set(talon*(1-q)-_rT[i],_rG[i],0))); // planta en el suelo, punta algo afuera
    if(ag||_rT[i])l.to.rotation.x=lerp(l.to.rotation.x,-talon*(1-q)+_rT[i],u);
    l.an.quaternion.slerp(_rQ2,u);
    if(u<1){l.th.updateWorldMatrix(true,true);const f=K.player.position.y+3*V-l.to.getWorldPosition(_rJ).y;if(f>0)l.an.rotation.x+=Math.asin(Math.min(0.8,f/(5*V)));}}); // mientras el pie se aplana, la punta no atraviesa el suelo
}
