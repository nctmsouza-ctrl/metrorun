/* Metrorunners · js/juego/personajes-pelea.js — pelear con todo el cuerpo: de pie, quien apunta o pega se planta (un pie adelante, rodillas sueltas, cadera de lado) y
   cada golpe cuerpo a cuerpo parte en la cadera: carga atrás, se va el peso adelante con un paso y recién entonces llega el brazo.
   peleaAnda decide cuánto manda; peleaPone suma cadera y tronco después de la postura; pieReposo planta los pies donde diga peleaPie, así nada resbala.
   Solo dibujo: no cambia puntería, alcance, velocidad ni red. En primera persona no hace nada. Números en CONFIG.pelea.planta y en "cp" de cada golpe.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const PLA_=CONFIG.pelea.planta;
// K.fir · w: cuánto está plantado · q: qué tan quieto está · ap: apuntando · t: s desde que apuntó o pegó · al: resorte que sigue al arma (1 en la mira, 0 abajo) · c: [giro de la cadera, adelante, baja] de este golpe, alisado
const firDe=K=>K.fir||(K.fir={w:0,q:1,ap:0,t:9,c:[0,0,0],al:muelle(...PLA_.acompana.resorte),puso:false});
// dónde va la cadera en este punto del golpe (u de 0 a 1; pega en 0,3): se adelanta al brazo
// k: qué tan pesada es el arma (0 a 1). Con una pesada carga más atrás, después de pegar el cuerpo se sigue hundiendo tras el arma, y se para tarde: primero la cadera y al final los brazos
const peleaPesa=K=>clamp((ARMAS[K.arma]?.peso||0)/2.7,0,1);
const peleaCae=(u,k)=>k*suave(clamp((u-0.3)/PLA_.arrastra.dura,0,1)); // cuánto se ha ido el cuerpo tras el arma
function peleaGolpe(Q,u,k=0){
  const C=Q.cp,up=suave(Math.min(1,u/0.13)),t=PLA_.arrastra,ba=suave(clamp((u-0.15)/0.13,0,1)),d=0.55+t.tarda*k,va=1-0.75*suave(clamp((u-d)/(1-d),0,1)),x=peleaCae(u,Q===PEG.reves?Math.max(k,PLA_.remata.cadera):k);
  return [0,1,2].map(i=>lerp(C.alza[i]*up*(1+t.carga*k),C.pega[i]*(1+x*t.cadera[i]),ba)*va);
}
function peleaAnda(s,hv,dt,K){
  const F=firDe(K),I=K.arma&&ARMAS3D.INFO[K.arma],pega=!!I&&I.tipo==="golpe"&&K.golpeK>0,apunta=(s.aimT>0||K.carga)&&!!I&&I.tipo!=="golpe"||K.recargando>0&&hv<2;
  const libre=s.onGround&&!s.sliding&&!s.inmovil&&!K.libre&&!K.bulto&&!K.gesto&&s.trepa==null&&!(s.flipT>0)&&!(s.dashT>0)&&!(s.skidT>0)&&!(K.caeW>0&&!alzaFirme(s,K)||K.reW>0);
  F.t=pega||apunta?0:F.t+dt;lanzaCarga(K,dt);
  const on=libre&&F.t<PLA_.queda?1:0,va=(n,a,v)=>{F[n]+=(a-F[n])*(1-Math.exp(-v*dt));};
  va("w",on,on?PLA_.entra:libre?PLA_.sale:16);va("q",1-suave(clamp((hv-0.3)/1.7,0,1)),16);if(F.t<PLA_.queda)va("ap",I&&I.tipo!=="golpe"?1:0,14);
  const meta=apunta?1:0;if(!(F.w>0.02))F.al.x=meta*0.3,F.al.v=0;F.al.x-=meta;muelleAnda(F.al,dt);F.al.x+=meta;
  {const R=PLA_.respira;F.can=clamp((F.can||0)+(pega||hv>6?dt*1.5:-dt/R.baja),0,1);F.re=((F.re||0)+R.ritmo*(1+0.5*F.can)*dt)%(Math.PI*40);} // recién peleado o corrido respira más hondo y más rápido
  const c=pega&&libre?I.lanzable?lanzaCadera(K):peleaGolpe(K.golpeQ||PEG.derecha,K.golpeK,peleaPesa(K)):[0,0,0],k=1-Math.exp(-(pega?42:9)*dt);
  for(let i=0;i<3;i++)F.c[i]+=(c[i]-F.c[i])*k;
  {const u=K.golpeK,a=pega&&libre&&K.golpeQ===PEG.reves?suave(clamp((u-0.16)/0.34,0,1))*(1-suave(clamp((u-0.62)/0.38,0,1)))-0.35*suave(clamp(u/0.12,0,1))*(1-suave(clamp((u-0.14)/0.12,0,1))):0;F.lat=(F.lat||0)+(a*PLA_.remata.pasa-(F.lat||0))*(1-Math.exp(-(pega?30:9)*dt));} // en el revés el peso carga a la izquierda y se va a la derecha con el fierro
  F.piv=I?.lanzable||dosManosDe(K)?0:clamp(F.c[1]/PLA_.pivota.lleno,0,1); // el peso se fue adelante: el talón de atrás se levanta y gira, como empujando. A dos manos no: se planta entero
}
function peleaPone(s,K){
  const F=K.fir;if(!F)return;const {hips,spine,chest,neck,head}=K;
  const w=K===CUERPO&&FPC.on||s.inmovil?0:F.w*(1-(K.agaW||0)),q=w*F.q,G=F.c;
  if(w<0.004){if(F.puso){hips.position.z=0;F.puso=false;}return;}
  if(!(K.golpe&&K.golpe.z0))hips.position.z=0; // golpePone ya la dejó en su lugar
  F.puso=true;
  // plantado: la cadera de lado y más abajo; el pecho y la cabeza siguen al frente
  // con el arma en la mira el peso va adelante, sobre las rodillas; al bajarla se endereza y descansa en la pierna derecha. Llega un poco después que el arma y se asienta
  const N=PLA_.acompana,e=F.ap,al=F.al.x,va=i=>lerp(1,lerp(N.abajo[i],1,al),e);
  const lado=PLA_.lado*q*lerp(0.6,va(0),e),giro=G[0]*w,cad=giro*lerp(0.25,1,F.q);
  hips.rotation.y+=cad-lado;chest.rotation.y+=lado+(giro-cad)*0.8;head.rotation.y-=giro*0.8;
  hips.position.y-=(PLA_.baja*va(1)+G[2])*q;hips.position.z-=(G[1]+N.adelante*al*e)*q;
  if(F.lat){const l=F.lat*q;hips.position.x+=l;hips.rotation.z-=l*1.3;spine.rotation.z+=l*0.8;}
  const ca=N.descansa*(1-al)*e*q;hips.position.x+=ca;hips.rotation.z-=ca*1.6;spine.rotation.z+=ca*1.6;
  { // nadie aguanta una guardia como estatua: el pecho se llena, el peso pasa de un pie al otro. El arma apunta igual (poseArma la lleva a la mira)
    const R=PLA_.respira,k=q*(1-Math.min(1,(K.golpeK||0)*8))*(1+R.cansa*F.can),b=Math.sin(F.re),l=Math.sin(F.re*0.45+1)+0.4*Math.sin(F.re*0.8);
    chest.rotation.x+=R.pecho*b*k;spine.rotation.x-=R.pecho*0.4*b*k;neck.rotation.x-=R.pecho*0.6*b*k;hips.position.y+=R.sube*b*k;
    hips.position.x+=R.mece*l*q;hips.rotation.z-=R.mece*1.5*l*q;spine.rotation.z+=R.mece*1.5*l*q;hips.rotation.y+=R.gira*l*q;chest.rotation.y-=R.gira*l*q;}
  const inc=(PLA_.inclina*va(2)+0.7*G[1])*w;spine.rotation.x-=inc*0.5;chest.rotation.x-=inc*0.5;neck.rotation.x+=inc*0.4;head.rotation.x+=inc*0.5;
  // la cara baja a la mira: con arma larga se apoya en la culata; con pistola, el cuello solo se adelanta
  if(F.ap>0.01&&K.apuntaW>0.01&&K.arma&&ARMAS3D.INFO[K.arma].tipo!=="golpe"){const M=PLA_.mira,dos=ARMAS3D.INFO[K.arma].tipo==="dos",a=K.apuntaW*w*(dos?1:M[2]);neck.rotation.x-=M[0]*a;head.rotation.x+=M[0]*0.8*a;if(dos)head.rotation.z-=M[1]*a;}
}
// lugar de un pie plantado (i: 0 izquierdo, 1 derecho; respecto del cuerpo). Devuelve cuánto manda
function peleaPie(K,i,p){
  const F=K.fir;if(!F||F.w<0.01)return 0;const w=F.w*(1-(K.agaW||0))*lerp(1,lerp(PLA_.acompana.pies,1,clamp(F.al.x,0,1)),F.ap),P=PLA_.pies[i];
  p.x=lerp(p.x,P[0],w);p.z=lerp(p.z,P[1]-(i?0.15:1.1)*Math.max(0,F.c[1]),w);return w;
}

// el pie de atrás empuja el golpe: gira sobre la punta (yaw: su giro; p: lugar del tobillo, que se corre porque la punta no se mueve). Devuelve [rad que gira, rad que levanta el talón]
const _pePi=[0,0];
function peleaPivota(K,i,p,yaw,fi){
  const F=K.fir,o=_pePi,a=i&&F?suave(F.piv||0)*fi:0,P=PLA_.pivota,d=5*V;o[0]=P.gira*a;o[1]=P.talon*a;if(a<0.001)return o;
  const y1=yaw+o[0],c=Math.cos(o[1]);p.x+=d*(c*Math.sin(y1)-Math.sin(yaw));p.z+=d*(c*Math.cos(y1)-Math.cos(yaw));p.y+=d*Math.sin(o[1])-V*(1-c);return o;
}
