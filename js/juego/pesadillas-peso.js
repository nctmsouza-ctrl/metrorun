/* Metrorunners · js/juego/pesadillas-peso.js — el peso y la atención de las Pesadillas: la cabeza sigue a quien persiguen, el cuerpo se inclina hacia adentro al doblar,
   se echa adelante al partir y atrás al frenar, y el pecho entra a la curva antes que la cadera. Se suma a la postura de cada acción (pesadillas-poses.js), que sigue mandando.
   Solo dibujo: no cambia rumbo, velocidad ni mente. Números en CONFIG.pesadillaPeso. Solo navegador. Script clásico. */
"use strict";
// cabezas [cuello, cabeza] de cada una · pecho: hueso que se tuerce al doblar · ojo: altura de la vista (m) · inc: cuánto se inclina
const PES_PESO={
  apretados:{cab:[["cuL","caL"],["cuC","caC"],["cuR","caR"]],pecho:["abL","abC","abR"],ojo:1.6,inc:0.7},
  atrasado:{cab:[["cu","ca"]],pecho:["pe"],ojo:1.2,inc:1},
  balon:{cab:[["pe","ca"]],pecho:["pan"],ojo:1.8,inc:0.5},
  sirena:{cab:[["cu","em"]],pecho:["pe"],ojo:2.2,inc:0.6},
  dearriba:{cab:[["cu","ca"]],pecho:["pe"],ojo:0.9,inc:0.6},
  jauria:{cab:[["cu","ca"]],pecho:["pe"],ojo:0.75,inc:1.1},
  manoteo:{cab:[["cu","ca"]],pecho:["pe"],ojo:0.9,inc:1}
};
// a quién mira: el jugador más cercano que esté en el mismo lugar
function pesMiraA(e,r){let b=null,d=r;for(const j of players){const s=j.st;if(s.inmovil||s.pm||Math.abs(s.y-e.y)>7)continue;const q=Math.hypot(s.x-e.x,s.z-e.z);if(q<d){d=q;b=s;}}
  if(enRed)for(const o of otros.values()){const s=o.s;if(s.inmovil||s.pm)continue;const q=Math.hypot(s.x-e.x,s.z-e.z);if(q<d){d=q;b=s;}}return b;}
function pesPeso(e,m,P,dt){
  const Q=PES_PESO[e.pes.k],C=CONFIG.pesadillaPeso;if(!Q||!(dt>0))return;
  const a=e.pes.acc,T=m.T,g=e.g.rotation.y,s=Math.sin(g),c=Math.cos(g),w=m.pw||(m.pw={g,v:0,a:0,w:0,my:0,mx:0,q:0}),v=-(m.vx*s+m.vz*c),k=1-Math.exp(-9*dt);
  w.w+=(clamp(giroCorto(g-w.g)/dt,-5,5)-w.w)*k;w.g=g;w.a+=(clamp((v-w.v)/dt,-25,25)-w.a)*k;w.v=v;
  if(m.tec>0.3||m.trepc>0.3||m.lib)return;
  const suelta=a==="anda"||a==="carga"||a==="huye",n=(suelta?1:C.enAtaque)*Q.inc,R=T[P.raiz],dob=clamp(w.w*Math.max(0,v)*C.dobla,-C.tope,C.tope)*n,ac=clamp(w.a*C.arranca,-C.tope,C.tope)*n;
  R[2]+=dob;R[0]-=ac;m.o[2]-=ac*0.12;m.o[1]-=Math.abs(dob)*0.12+Math.max(0,-ac)*0.15;
  const tu=clamp(w.w*C.tuerce,-0.35,0.35)*n;for(const b of Q.pecho)if(T[b])T[b][1]+=tu;
  // la mirada
  const o=a==="huye"||a==="aturdido"||e.stun>0.2?null:pesMiraA(e,C.ve);let y=0,x=0,q=0;
  if(o){const dx=o.x-e.x,dz=o.z-e.z,d=Math.hypot(dx,dz);y=giroCorto(Math.atan2(-dx,-dz)-g);if(Math.abs(y)<C.gira+0.7){q=e.prov>0||d<C.nota?1:0;y=clamp(y,-C.gira,C.gira);x=clamp(Math.atan2(o.y+1.5-e.y-Q.ojo*(e.sc||1),Math.max(1,d)),-0.5,0.6);}else y=0;}
  const u=1-Math.exp(-C.rapida*dt);w.q+=(q*(suelta?1:C.enAtaque)-w.q)*(1-Math.exp(-5*dt));w.my+=(y-tu*q-w.my)*u;w.mx+=(x-w.mx)*u;
  if(w.q<0.01)return;
  Q.cab.forEach(([cu,ca],i)=>{if(!T[ca]||e.pes.k==="apretados"&&!(e.pes.x[1]&1<<i))return;
    const A=T[ca],B=T[cu],f=1-0.7*w.q;A[1]=A[1]*f+w.my*0.6*w.q;A[0]+=w.mx*0.6*w.q;if(B&&cu!=="pe"){B[1]=B[1]*f+w.my*0.4*w.q;B[0]+=w.mx*0.4*w.q;}});
}
