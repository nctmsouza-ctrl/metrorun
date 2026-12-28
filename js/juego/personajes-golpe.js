/* Metrorunners · js/juego/personajes-golpe.js — el cuerpo del jugador acusa los golpes: el pecho cede hacia donde lo empujan, la cabeza llega tarde, las rodillas aflojan
   y vuelve a cuadrarse. Si el golpe lo levanta del suelo, va por el aire sin control (no parece un salto) y al caer se hunde antes de reponerse.
   golpeCuerpo(K,dx,dz,k) lo llama dano-vista.js con hacia dónde lo botaron. De los demás jugadores la red no dice cuándo les pegan: se nota en el tirón de su velocidad.
   Solo dibujo: no cambia velocidad, puntería ni red. Números en CONFIG.pelea.cuerpo. Script clásico: va después de retroceso.js, que le da muelle(). */
"use strict";
const GOLC=CONFIG.pelea.cuerpo;
// K.golpe · x, z: tronco adelante/atrás y a los lados · g: torcido · cx, cz: la cabeza, más lenta · y: cuánto se hunde · t: s desde el golpe · va: cuánto vuela sin control (0 a 1) · fx, fz: hacia dónde
const golpeDe=K=>K.golpe||(K.golpe={x:muelle(13,0.5),z:muelle(13,0.5),g:muelle(11,0.55),cx:muelle(9,0.42),cz:muelle(9,0.42),y:muelle(10,0.75),t:9,va:0,vuela:false,fx:0,fz:0,vx:0,vz:0,hay:false});
const GOL_W={x:13,z:13,g:11,cx:9,cz:9,y:10};
// cuánto tambalea, 0 a 1: con un golpe fuerte la mano izquierda se le va del arma y bracea para no caerse, y después la vuelve a tomar
function golpeTambalea(K){
  const G=K.golpe;if(!G||!G.hay||K.apuntaW>0.5||presoVa(K))return 0;const T=GOLC.tambalea,k=clamp((G.k-T.desde)/(1-T.desde),0,1);
  return Math.max(G.va,Math.min(1,k*1.6)*suave(clamp(G.t/T.entra,0,1))*(1-suave(clamp((G.t-T.queda)/T.sale,0,1))));
}
// lo empujaron hacia (dx,dz), en el mundo, con fuerza k de 0 a 1
function golpeCuerpo(K,dx,dz,k){
  const G=golpeDe(K),l=Math.hypot(dx,dz)||1,a=K.player.rotation.y,s=Math.sin(a),c=Math.cos(a),f=-(dx*s+dz*c)/l,r=(dx*c-dz*s)/l;
  G.t=0;G.hay=true;G.k=k;const le=1-GOLC.lento*k;for(const n in GOL_W)G[n].w=GOL_W[n]*le; // el golpe grande demora más en volver
  G.fx=f;G.fz=r;
  const q=GOLC.dobla*(0.25+0.75*k);muelleGolpe(G.x,-f*q);muelleGolpe(G.z,-r*q);muelleGolpe(G.g,(Math.abs(r)>0.3?-r:Math.random()<0.5?-0.6:0.6)*q*0.7);
  muelleGolpe(G.cx,f*q*GOLC.nuca);muelleGolpe(G.cz,r*q*GOLC.nuca);muelleGolpe(G.y,GOLC.hunde*k);
}
function golpeAnda(s,dt,K,propio){
  const G=golpeDe(K);
  // los demás: un tirón de velocidad que no viene de su carrera, su salto (tampoco el que sale de una pared) ni su impulso
  if(!propio&&!s.inmovil&&dt>0){
    const dx=s.vx-G.vx,dz=s.vz-G.vz,d=Math.hypot(dx,dz),q=1-Math.exp(-14*dt);
    if(K.animT>1&&G.t>0.5&&d>GOLC.tiron&&Math.hypot(s.vx,s.vz)>Math.hypot(G.vx,G.vz)+2&&!(s.dashT>0)&&!s.sliding&&!(s.flipT>0)&&!(s.jt>0)&&!s.wallTouch&&!(K.mur&&(K.mur.sale||K.mur.t>0))&&s.trepa==null)golpeCuerpo(K,dx,dz,clamp(d/14,0.3,1));
    G.vx+=dx*q;G.vz+=dz*q;
  }
  if(!G.hay)return;
  G.t+=dt;const libre=!s.inmovil&&!(s.dashT>0)&&!(s.flipT>0)&&!s.sliding&&!(s.jt>0)&&s.trepa==null&&!s.wallTouch;
  if(!s.onGround&&G.t<0.15&&s.vy>GOLC.levanta)G.vuela=true;
  if(!libre)G.vuela=false;
  else if(G.vuela&&s.onGround&&G.t>0.1){G.vuela=false;G.cae=0;G.t=GOLC.tambalea.entra;muelleGolpe(G.y,GOLC.cae);muelleGolpe(G.x,(G.fx<0?0.5:-0.8)*GOLC.dobla);} // tocó el suelo: se hunde y el tronco sigue de largo
  if(G.cae!==undefined&&(G.cae+=dt)>1||!libre)G.cae=undefined;
  G.va+=((G.vuela?1:0)-G.va)*(1-Math.exp(-(G.vuela?13:9)*dt));
  for(const k of ["x","z","g","cx","cz","y"])muelleAnda(G[k],dt);
  if(G.t>2.5&&!G.vuela&&G.va<0.005)G.hay=false;
}
// al caer después de volar no queda clavado: da un paso largo hacia donde se iba y después junta los pies. Mueve el lugar que le toca al pie i (pieReposo) y devuelve cuánto manda
const golpeFrena=K=>{const G=K.golpe,F=GOLC.paso;return G&&G.hay&&G.cae!==undefined?suave(clamp(G.cae/F.entra,0,1))*(1-suave(clamp((G.cae-F.queda)/F.sale,0,1))):0;};
function golpePie(K,i,p){
  const w=golpeFrena(K);if(w<=0)return 0;const G=K.golpe,F=GOLC.paso,g=i?1:-1,l=Math.abs(G.fz)>0.5?(g*G.fz>0?1:0):i; // i: 1, la derecha; de lado pisa la de ese lado
  p.z-=G.fx*(l?F.largo:-F.queda2)*w;p.x+=G.fz*(l?F.largo*0.8:0)*w+g*F.abre*w;return w;
}
// después de la postura y antes de plantar los pies y poner el arma
function golpePone(s,K){
  const G=K.golpe;if(!G)return;const {hips,spine,chest,neck,head,legL,legR,armL,armR}=K;
  if(!G.hay||s.inmovil||K===CUERPO&&FPC.on){if(G.z0){hips.position.z=0;G.z0=false;}return;} // en primera persona ya lo siente la vista
  const k=s.aimT>0?GOLC.apuntando:1,x=G.x.x*k*(G.fx<0?GOLC.atras:1),z=G.z.x*k*GOLC.lado,g=G.g.x*k;
  spine.rotation.x+=x*0.45;chest.rotation.x+=x*0.55;spine.rotation.z+=z*0.45;chest.rotation.z+=z*0.55;chest.rotation.y+=g;
  neck.rotation.x+=G.cx.x*0.5;head.rotation.x+=G.cx.x*0.5;head.rotation.z+=G.cz.x*0.7;head.rotation.y-=g*0.6;
  hips.position.x-=z*GOLC.corre;hips.position.z=x*GOLC.corre;G.z0=true;hips.position.y-=Math.max(-0.02,G.y.x)*(1-GOLC.paso.firme*golpeFrena(K));
  {const w=golpeFrena(K);if(w>0){hips.position.z-=G.fx*GOLC.paso.cadera*w;hips.position.x+=G.fz*GOLC.paso.cadera*w;spine.rotation.x+=G.fx*GOLC.paso.tronco*w;}} // el peso sobre la pierna que frena y el tronco contra el envión
  const tb=golpeTambalea(K)*(1-G.va);
  if(tb>0.01){ // bracea hacia donde se va, con las rodillas abiertas
    const B=GOLC.tambalea,q=(o,e,a,m=tb)=>{o.rotation[e]=lerp(o.rotation[e],a,m);},va=Math.sin(G.t*B.mece),p=[Math.max(0,G.fx),Math.max(0,-G.fx),Math.max(0,G.fz),Math.max(0,-G.fz)],n=p[0]+p[1]+p[2]+p[3]||1;
    const br=c=>(p[0]*B.adelante[c]+p[1]*B.atras[c]+p[2]*B.derecha[c]+p[3]*B.izquierda[c])/n;
    q(armL.sh,"x",br(0)+0.2*va);q(armL.sh,"z",br(1)-0.2*va);q(armL.el,"x",br(2));
    const ab=(B.abre+B.abreLado*Math.abs(G.fz))*tb;legL.th.rotation.z-=ab;legR.th.rotation.z+=ab;chest.rotation.y+=B.gira*tb*(G.fz||0.4)*va;
    const e=tb*(1-suave(clamp((Math.hypot(s.vx,s.vz)-1)/3,0,1)))*(s.onGround?1:0); // cuando ya casi para, se afirma: una pierna atrás, la otra adelante y la cadera baja
    if(e>0.01){hips.position.y-=B.afirma[0]*e;q(legL.th,"x",B.afirma[1],e);q(legL.kn,"x",-B.afirma[2],e);q(legR.th,"x",B.afirma[3],e);q(legR.kn,"x",-B.afirma[4],e);}
  }
  if(G.va<0.01)return;
  // por el aire: el cuerpo entero se va con el golpe, las piernas quedan atrás y los brazos buscan de dónde agarrarse
  const v=G.va,t=K.animT*13,f=G.fx,r=G.fz,m=(o,a)=>{o.rotation.x=lerp(o.rotation.x,a,v);};
  hips.rotation.x+=-f*GOLC.vuela*v;hips.rotation.z+=-r*0.6*v;chest.rotation.x+=(f<0?-0.25:0.3)*v;head.rotation.x+=(f<0?-0.35:0.3)*v;
  m(legL.th,0.75+0.42*Math.sin(t*0.6));m(legL.kn,-0.9-0.25*Math.sin(t*0.7));m(legR.th,0.2-0.42*Math.sin(t*0.6));m(legR.kn,-1.25);
  m(armL.sh,0.9+0.5*Math.sin(t));m(armR.sh,0.7-0.5*Math.sin(t+0.8));m(armL.el,0.7);m(armR.el,0.8);armL.sh.rotation.z=lerp(armL.sh.rotation.z,-1.1,v);armR.sh.rotation.z=lerp(armR.sh.rotation.z,1.1,v);
}
