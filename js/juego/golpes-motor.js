/* Metrorunners · js/juego/golpes-motor.js — cómo acusan un golpe las cinco de City Point (Pliegue, Tabique, Ovillo, Cortina y Abrazo).
   A ellas el cuerpo se lo pone el motor de las bestias (bestia-marcha.js), que escribe cada hueso después de golpes-vista.js y borraba lo que ese archivo había doblado: con un fierrazo no se movía nada.
   Aquí el golpe entra como un corrimiento de la postura que el motor ya sabe seguir: el tronco se va con el golpe, se hunde, la cabeza llega después y los pies siguen clavados donde estaban.
   Solo dibujo. Números en CONFIG.golpes.motor. Script clásico: va después de golpes-vista.js. */
"use strict";
const GOLMOT={
  tiene:m=>!!(m.cue&&typeof m.cue==="object"&&m.cue.empuja),
  // lx, lz: hacia dónde iba el golpe, visto desde ella (lz>0: le dio de frente) · F: fuerza · fierro: id del arma si fue cuerpo a cuerpo
  da(e,m,g,lx,lz,F,fierro,lado=0){
    const C=CONFIG.golpes.motor,k=e.pes.k,at=e.pes.acc==="anda"?1:C.enAtaque;
    if(!fierro){this.tira(k,g,lx,lz,F,lado,at);if(at===1&&!(m.tec>0.4||m.trepc>0.4))this.resbala(k,m,g,lx,lz);}
    if(fierro)F=Math.max(F,C.fierro*(CONFIG.golpes.pesaFierro[fierro]??1)); // aunque los brazos paren el daño, el peso del fierro le llega igual
    const f=Math.min(C.tope,F)*(C.pesa[k]??1)*at,o=g.mo,q=o?o.a:0,s=Math.abs(lx)>0.2?Math.sign(lx):Math.random()<0.5?-1:1;
    const x=[lz*f,(lx*0.7+s*0.5)*f,f];if(q>0.05)for(let i=0;i<3;i++)x[i]=clamp(x[i]+o.x[i]*q*0.5,-C.tope,C.tope); // si venía doblada de otro golpe, se suma
    g.mo={t:0,a:q,x,s,cu:fierro?1:C.cuelloBala[k]??1,dura:C.dura*(fierro?1:C.bala)};
  },
  // el tirón de cada bala: el hombro del lado que recibió se va atrás en dos cuadros y vuelve solo. Cada tiro de una ráfaga parte de donde iba el anterior y se nota por separado
  tira(k,g,lx,lz,F,lado,at){
    const C=CONFIG.golpes.motor.tiro,f=clamp(F,C.fuerza[0],C.hasta[k]??C.fuerza[1])*(C.pesa[k]??1)*(at<1?C.enAtaque:1),o=g.ti,s=Math.abs(lado)>0.15?Math.sign(lado):o?-o.s:Math.random()<0.5?-1:1;
    const x=[lz*f,lx*f,s*f,f],gr=C.hasta[k]?0:clamp((F-C.grueso[0])/(C.grueso[1]-C.grueso[0]),0,1);if(o)for(let i=0;i<4;i++)x[i]=clamp(x[i]+o.v[i]*C.junta,-C.tope,C.tope);
    g.ti={t:0,x,s,c0:o?o.ce:0,gr:Math.max(gr,o?o.gr*Math.exp(-o.t*3):0),de:o?o.v:[0,0,0,0],v:o?o.v:[0,0,0,0]};
  },
  // el pie que carga ese lado patina para atrás con el tiro. El motor de la marcha ve que quedó lejos de su lugar y da solo el paso para recuperarlo: así las piernas también acusan
  resbala(k,m,g,lx,lz){
    const B=m.cue,C=CONFIG.golpes.motor.tiro.pie,o=g.ti,c=Math.cos(B.rumbo||0),s=Math.sin(B.rumbo||0),d=C.largo*Math.min(o.x[3],C.tope),x=(lx*c+lz*s)*d,z=(-lx*s+lz*c)*d;
    if(!B.pat){if(B.he)for(const H of B.he)for(let i=1;i<4;i++){H.q[i].x-=x*C.falda*i/3;H.q[i].z-=z*C.falda*i/3;}return;} // La Cortina no tiene pies: se le corre la falda
    if(g.pieT>0&&o.gr<0.5)return;g.pieT=C.cada; // en una ráfaga no patina con cada bala: la pierna iba y venía a tirones
    const L=B.pat.filter(P=>!P.man&&!(C.solo[k]&&P.k[1]!==C.solo[k])),su=L.filter(P=>P.s===o.s).sort((a,b)=>b.car-a.car);if(!su.length)return;
    g.pies=(g.pies||[]).filter(p=>p.t<C.dura);const E=40;
    for(const [P,q] of [[su[0],1],...(o.gr>0.5?L.filter(P=>P!==su[0]).map(P=>[P,C.otros]):[])]){const a=C.abre*d*P.s*q;g.pies.push({P,t:0,x:(x*q+a*c)*E,z:(z*q-a*s)*E});} // y se abre hacia afuera: de frente, patinar solo para atrás no se veía
  },
  piesPaso(m,g,dt){
    const B=m.cue,C=CONFIG.golpes.motor.tiro.pie;
    for(const p of g.pies){const a=Math.min(1,p.t/C.dura);p.t+=dt;const b=Math.min(1,p.t/C.dura),u=(1-(1-b)**2)-(1-(1-a)**2),P=p.P;if(P.man)continue;const v=P.aire?P.a_:P.pos;v.x+=p.x*u;v.z+=p.z*u;if(!P.aire)B._asienta(P);}
    if(g.pies.every(p=>p.t>=C.dura))g.pies=null;
  },
  tiraPaso(k,m,g,dt){
    const o=g.ti,C=CONFIG.golpes.motor.tiro;g.pieT-=dt;o.t+=m.frena>0&&o.t<C.entra?dt/0.06:dt; // un golpe fuerte la congela un instante (pegaTiempo): que se quede pegada ya echada atrás, no en la pose de antes
    const P=C.pose,r=Math.min(1,o.t/C.entra),b=Math.exp(-Math.max(0,o.t-C.entra)*C.vuelve/(1+C.pesado*o.gr)); // el tiro grueso la deja echada más rato
    if(b<0.01){g.ti=null;m.golTi=m.cue.tiro=null;return;}
    const [ad,la,tu,f]=o.v=o.x.map((x,i)=>r<1?lerp(o.de[i],x,r):x*b),cz=C.cabeza[k]??1,ho=C.hombro[k]??1,D=C.pie,ba=Math.min(1,o.t/D.baja),ro=o.ce=(D.cede[k]??D.cede.otra)*o.x[3]*(1+o.gr*0.5)*ba*ba*(3-2*ba)*Math.exp(-Math.max(0,o.t-D.baja)*D.sube)+(o.c0||0)*Math.exp(-o.t*14); // se le doblan las rodillas, un poco después que el hombro
    m.golTi=m.cue.tiro={pit:P.pit*ad,rol:-P.rol*(la+tu*0.5*ho)-o.s*ro*D.ladea,lado:P.lado*(la-(ho-1)*tu*0.6),lar:P.lar*ad,agacha:P.agacha*f*ho+ro*40,tuerce:-P.tuerce*tu,cuello:P.cuello*cz*ad,cabR:-P.cabR*cz*tu,s:o.s,gr:o.gr,suelta:r*o.x[3]*Math.exp(-Math.max(0,o.t-C.velo.queda)*C.velo.vuelve)};
  },
  // cada cuadro, antes de que el motor ponga los huesos
  paso(k,m,g,dt){
    if(g.ti)this.tiraPaso(k,m,g,dt);if(g.pies)this.piesPaso(m,g,dt);const o=g.mo,B=m.cue;if(!o)return;const C=CONFIG.golpes.motor;o.t+=dt;
    const v=clamp((o.t-o.dura)/C.vuelve,0,1);o.a=o.t<o.dura?Math.min(1,o.a+dt/C.entra):1-v*v*(3-2*v);
    const [ad,la,f]=o.x,a=o.a,P=C.pose,cz=C.cabeza[k]??1,ca=clamp((o.t-C.cabezaTarde)/0.05,0,1)*a;
    m.golMo=B.base={pit:P.pit*ad*a,rol:-P.rol*la*a,lado:P.lado*la*a,lar:P.lar*ad*a,agacha:P.agacha*(C.hunde[k]??1)*f*a,tuerce:P.tuerce*o.s*f*a,pecho:P.pecho*ad*a,cuello:P.cuello*cz*ad*ca*o.cu,cabR:-P.cabR*cz*la*ca};
    if(o.t>=o.dura+C.vuelve){g.mo=null;m.golMo=B.base=null;}
  },
  /* ---- lo que no es carne ---- barandas, muletas, mangueras y fichas de La Camilla, el pasamanos de los Apretados y la cadena de la Jauría: a un golpe ahí le salía sangre del metal */
  duro(k,nom){
    if(k==="camilla")return(i,x,y,z)=>{const h=nom[i];return /^([ft]\d|por|s[abc]\d)/.test(h)||h==="cuerpo"&&!(Math.abs(x)<0.47&&y>1.5&&Math.abs(z)<2.7);}; // del catre solo es blando el colchón, que está empapado
    if(k==="apretados")return i=>nom[i]==="barra"||nom[i]==="xba";
    if(k==="jauria")return i=>nom[i]==="cad";
    if(k==="horapunta")return Object.assign(i=>/^(pu|cab$|hal)/.test(nom[i]),{macizo:true}); // la cabina de tren del pecho, sus puertas y el halo. macizo: lo de atrás no se alcanza
    return null;
  },
  // si el golpe cayó en algo duro, saltan chispas y suena a metal. Deja e.zm.enDuro para que no sangre
  suena(e,R,fierro){
    e.zm.enDuro=R.duro;if(!R.duro)return false;
    if(e.pes.k==="horapunta"&&!fierro){const c=camera.position,k=0.45/(c.distanceTo(R.w)||1),x=R.w.x+(c.x-R.w.x)*k,y=R.w.y+(c.y-R.w.y)*k,z=R.w.z+(c.z-R.w.z)*k;puff(x,y,z,24,0xffb45e,6,4.5,12,0.36,CHISPA);FXT.relampago(x,y,z,0xffa04a,1.1,0.12);} // en una mole se mira de lejos: con una sola chispa no se veía
    else FXT.chispa(R.w.x,R.w.y,R.w.z,!fierro);
    sfxPegaBala("metal",R.w.x,R.w.y,R.w.z,fierro?1:0.7);return true;
  },
  /* ---- La Camilla ---- el catre no se dobla: lo que acusa son los tres que lleva encima, y se menea lo que cuelga. El golpeado se arquea entero y los otros dos, menos y después */
  catre(m,hueso,F){const d=/[FVM]$/.exec(hueso),o=m.catre;m.catre={t:0,k:Math.min(1.4,Math.max(F,0.8)+(o?o.k*Math.exp(-o.t*3)*0.4:0)),d:d?d[0]:"",p:o?o.p:{F:0,V:0,M:0}};}, // p: cuánto está arqueado cada uno ahora; en una ráfaga sigue desde ahí y no vuelve a acostarse con cada bala
  catrePaso(m,h,dt){
    const o=m.catre,C=CONFIG.golpes.catre;o.t+=dt;if(o.t>C.dura){m.catre=null;return;}
    for(const l of "FVM"){
      const mio=l===o.d,t=o.t-(mio?0:C.tarde),va=t<=0?o.p[l]:o.k*(mio?1:o.d?C.otros:C.todos)*(t<C.entra?1:Math.exp(-(t-C.entra)*C.vuelve)),a=o.p[l]+=(va-o.p[l])*(1-Math.exp(-dt*C.rapido)),ti=Math.sin(t*47+l.charCodeAt(0))*C.tirita*a,pe=h["pe"+l],pc=h["pc"+l],ca=h["ca"+l],s=l==="V"?-1:1; // con el signo de cada uno al levantarse: el del otro extremo está acostado al revés
      if(pe)pe.rotation.x+=C.arquea*a*s;if(pc){pc.rotation.x+=C.arquea*a;pc.rotation.z+=ti;}
      if(ca){ca.rotation.x+=C.cabeza*a*s;ca.rotation.z+=ti*2;}
    }
    const v=o.k*Math.exp(-o.t*2.2),q=Math.sin(o.t*C.cuelga);h.por.rotation.z+=0.09*v*q;h.por.rotation.x+=0.05*v*Math.cos(o.t*C.cuelga*0.8)-0.05*v;
    for(const [b,s] of [["bo0",1],["bo1",-1]]){h[b].rotation.z+=0.4*v*Math.sin(o.t*C.cuelga*0.75+s*0.12);h[b].rotation.x+=0.35*v*q;}
    for(let i=0;i<4;i++)h["sa"+i].rotation.x+=0.3*v*Math.sin(o.t*C.cuelga*0.9+i);
  },
  /* ---- las dos moles ---- el balazo entra como un empujón a dos resortes pesados: uno las echa atrás y el otro las tuerce hacia el lado herido. En una ráfaga los empujones se suman.
     La Hora Punta: el golpe sube por el tronco vagón a vagón, la cabeza llega última y las puertas del pecho traquetean. La Camilla: el catre entero recula y se ladea sobre sus patas clavadas */
  mole(e,m,d,w,F,arma){ // d: hacia dónde iba el golpe · w: dónde pegó · arma: si fue con un fierro
    const C=CONFIG.golpes.mole[e.pes.k];if(!C)return;const c=Math.cos(e.g.rotation.y),n=Math.sin(e.g.rotation.y),lx=d.x*c-d.z*n,lz=d.x*n+d.z*c,lado=(w.x-e.x)*c-(w.z-e.z)*n,o=m.mole||(m.mole={x:[0,0,0],v:[0,0,0],L:[]}),f=Math.pow(clamp(F,...C.fuerza),C.calibre)*(arma?C.fierro*(CONFIG.golpes.pesaFierro[arma]??1):1)*(e.pes.acc==="anda"?1:C.enAtaque),s=Math.abs(lado)>0.12?Math.sign(lado):Math.random()<0.5?-1:1;
    o.t=0;o.v[0]+=lz*f*C.w;o.v[1]+=lx*f*C.w;o.v[2]+=s*f*C.w;
  },
  molePaso(k,m,h,dt){
    const o=m.mole,C=CONFIG.golpes.mole[k];o.t+=dt;if(o.t>C.dura){m.mole=null;return;}
    for(let q=Math.min(dt,0.1);q>1e-5;q-=1/120){const z=Math.min(q,1/120);for(let i=0;i<3;i++){o.v[i]+=(-C.w*C.w*o.x[i]-2*C.z*C.w*o.v[i])*z;o.x[i]=clamp(o.x[i]+o.v[i]*z,-C.tope,C.tope);}}
    const [ad,la,tu]=o.x;
    if(k==="camilla"){const b=h.cuerpo;b.position.z+=C.recula*ad;b.position.x+=C.recula*la;b.position.y-=C.baja*Math.abs(ad);b.rotation.x+=C.pit*ad;b.rotation.z-=C.rol*tu;b.rotation.y-=C.giro*tu;return;}
    let a=ad,b=la,c=tu;C.sube.forEach(([n,p,g],i)=>{const L=o.L[i]||(o.L[i]=[0,0,0]),r=1-Math.exp(-dt*C.lag);L[0]+=(a-L[0])*r;L[1]+=(b-L[1])*r;L[2]+=(c-L[2])*r;[a,b,c]=L;h[n].rotation.x+=p*a;h[n].rotation.z-=p*b+g*0.5*c;h[n].rotation.y-=g*c;});
    const v=Math.exp(-o.t*5)*C.tiembla,w=Math.sin(o.t*61);h.puL.rotation.y+=v*(0.5+0.5*w);h.puR.rotation.y-=v*(0.5-0.5*w);h.hal.rotation.z+=v*0.5*w;
    for(const l of "LR"){const q=(l==="R"?1:-1)*tu;h["sh"+l].rotation.x+=C.brazo*(ad+0.8*q);} // el hombro herido se va más atrás
  },
  /* ---- La Hora Punta ---- 13 m no se echan atrás por un tubazo, pero algo tiene que sentirlo: se recogen las raíces de ese lado y tiemblan */
  raices(m,p,F){m.encoge={t:0,F:Math.min(1.4,Math.max(0.7,F)),p:m.K.raiz.worldToLocal(p.clone())};},
  raicesPaso(m,h,dt){
    const o=m.encoge,C=CONFIG.golpes.raices;o.t+=dt;if(o.t>C.dura){m.encoge=null;for(let i=0;i<6;i++){const f=h["fa"+i];if(!f)continue;f.scale.setScalar(1);if(f.userData.pie)f.position.copy(f.userData.pie);}return;}
    const u=(o.t<C.entra?o.t/C.entra:Math.exp(-(o.t-C.entra)*C.vuelve))*o.F;
    for(let i=0;i<6;i++){const b=h["fa"+i];if(!b)continue;const w=b.getWorldPosition(this._p||(this._p=new THREE.Vector3()));m.K.raiz.worldToLocal(w);const k=Math.max(0,1-Math.hypot(w.x-o.p.x,w.z-o.p.z)/C.radio)*u;if(k<=0)continue;
      b.rotation.x-=C.gira*k;b.rotation.z+=Math.sin(o.t*41+i*2)*C.tirita*k;b.scale.setScalar(1-C.recoge*k);}
    // la falda entera se corre hacia atrás unos centímetros y tirita; las puntas quedan clavadas donde estaban
    const b=h.base,l=Math.hypot(o.p.x,o.p.z)||1,E=C.empuja*u,T=C.tiembla*u*Math.sin(o.t*43),x=-o.p.x/l*E-o.p.z/l*T,z=-o.p.z/l*E+o.p.x/l*T;
    b.position.x+=x;b.position.z+=z;for(let i=0;i<6;i++){const f=h["fa"+i];if(f&&f.parent===b){if(!f.userData.pie)f.userData.pie=f.position.clone();f.position.set(f.userData.pie.x-x,f.userData.pie.y,f.userData.pie.z-z);}}
  }
};
