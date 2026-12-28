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
  }
};
