/* Metrorunners · js/juego/golpes-motor.js — cómo acusan un golpe las cinco de City Point (Pliegue, Tabique, Ovillo, Cortina y Abrazo).
   A ellas el cuerpo se lo pone el motor de las bestias (bestia-marcha.js), que escribe cada hueso después de golpes-vista.js y borraba lo que ese archivo había doblado: con un fierrazo no se movía nada.
   Aquí el golpe entra como un corrimiento de la postura que el motor ya sabe seguir: el tronco se va con el golpe, se hunde, la cabeza llega después y los pies siguen clavados donde estaban.
   Solo dibujo. Números en CONFIG.golpes.motor. Script clásico: va después de golpes-vista.js. */
"use strict";
const GOLMOT={
  tiene:m=>!!(m.cue&&typeof m.cue==="object"&&m.cue.empuja),
  // lx, lz: hacia dónde iba el golpe, visto desde ella (lz>0: le dio de frente) · F: fuerza · fierro: id del arma si fue cuerpo a cuerpo
  da(e,m,g,lx,lz,F,fierro){
    const C=CONFIG.golpes.motor,k=e.pes.k,at=e.pes.acc==="anda"?1:C.enAtaque;
    if(fierro)F=Math.max(F,C.fierro*(CONFIG.golpes.pesaFierro[fierro]??1)); // aunque los brazos paren el daño, el peso del fierro le llega igual
    const f=Math.min(C.tope,F)*(C.pesa[k]??1)*at,o=g.mo,q=o?o.a:0,s=Math.abs(lx)>0.2?Math.sign(lx):Math.random()<0.5?-1:1;
    const x=[lz*f,(lx*0.7+s*0.5)*f,f];if(q>0.05)for(let i=0;i<3;i++)x[i]=clamp(x[i]+o.x[i]*q*0.5,-C.tope,C.tope); // si venía doblada de otro golpe, se suma
    g.mo={t:0,a:q,x,s,dura:C.dura*(fierro?1:C.bala)};
  },
  // cada cuadro, antes de que el motor ponga los huesos
  paso(k,m,g,dt){
    const o=g.mo,B=m.cue;if(!o)return;const C=CONFIG.golpes.motor;o.t+=dt;
    const v=clamp((o.t-o.dura)/C.vuelve,0,1);o.a=o.t<o.dura?Math.min(1,o.a+dt/C.entra):1-v*v*(3-2*v);
    const [ad,la,f]=o.x,a=o.a,P=C.pose,cz=C.cabeza[k]??1,ca=clamp((o.t-C.cabezaTarde)/0.05,0,1)*a;
    m.golMo=B.base={pit:P.pit*ad*a,rol:-P.rol*la*a,lado:P.lado*la*a,lar:P.lar*ad*a,agacha:P.agacha*(C.hunde[k]??1)*f*a,tuerce:P.tuerce*o.s*f*a,pecho:P.pecho*ad*a,cuello:P.cuello*cz*ad*ca,cabR:-P.cabR*cz*la*ca};
    if(o.t>=o.dura+C.vuelve){g.mo=null;m.golMo=B.base=null;}
  },
  /* ---- lo que no es carne ---- barandas, muletas, mangueras y fichas de La Camilla, el pasamanos de los Apretados y la cadena de la Jauría: a un golpe ahí le salía sangre del metal */
  duro(k,nom){
    if(k==="camilla")return(i,x,y,z)=>{const h=nom[i];return /^([ft]\d|por|s[abc]\d)/.test(h)||h==="cuerpo"&&!(Math.abs(x)<0.47&&y>1.5&&Math.abs(z)<2.7);}; // del catre solo es blando el colchón, que está empapado
    if(k==="apretados")return i=>nom[i]==="barra"||nom[i]==="xba";
    if(k==="jauria")return i=>nom[i]==="cad";
    return null;
  },
  // si el golpe cayó en algo duro, saltan chispas y suena a metal. Deja e.zm.enDuro para que no sangre
  suena(e,R,fierro){
    e.zm.enDuro=R.duro;if(!R.duro)return false;
    FXT.chispa(R.w.x,R.w.y,R.w.z,!fierro);sfxPegaBala("metal",R.w.x,R.w.y,R.w.z,fierro?1:0.7);return true;
  },
  /* ---- La Camilla ---- el catre no se dobla: lo que acusa son los tres que lleva encima, y se menea lo que cuelga. El golpeado se arquea entero y los otros dos, menos y después */
  catre(m,hueso,F){const d=/[FVM]$/.exec(hueso),o=m.catre;m.catre={t:0,k:Math.min(1.4,Math.max(F,0.8)+(o?o.k*Math.exp(-o.t*3)*0.4:0)),d:d?d[0]:""};},
  catrePaso(m,h,dt){
    const o=m.catre,C=CONFIG.golpes.catre;o.t+=dt;if(o.t>C.dura){m.catre=null;return;}
    for(const l of "FVM"){
      const mio=l===o.d,t=o.t-(mio?0:C.tarde);if(t<=0)continue;const u=t<C.entra?t/C.entra:Math.exp(-(t-C.entra)*C.vuelve),a=o.k*u*(mio?1:o.d?C.otros:C.todos),ti=Math.sin(t*47+l.charCodeAt(0))*C.tirita*a,pe=h["pe"+l],pc=h["pc"+l],ca=h["ca"+l],s=l==="V"?-1:1; // con el signo de cada uno al levantarse: el del otro extremo está acostado al revés
      if(pe)pe.rotation.x+=C.arquea*a*s;if(pc){pc.rotation.x+=C.arquea*a;pc.rotation.z+=ti;}
      if(ca){ca.rotation.x+=C.cabeza*a*s;ca.rotation.z+=ti*2;}
    }
    const v=o.k*Math.exp(-o.t*2.2),q=Math.sin(o.t*C.cuelga);h.por.rotation.z+=0.09*v*q;h.por.rotation.x+=0.05*v*Math.cos(o.t*C.cuelga*0.8)-0.05*v;
    for(const [b,s] of [["bo0",1],["bo1",-1]]){h[b].rotation.z+=0.4*v*Math.sin(o.t*C.cuelga*0.75+s*0.12);h[b].rotation.x+=0.35*v*q;}
    for(let i=0;i<4;i++)h["sa"+i].rotation.x+=0.3*v*Math.sin(o.t*C.cuelga*0.9+i);
  }
};
