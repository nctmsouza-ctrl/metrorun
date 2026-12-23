/* Metrorunners · js/juego/personajes-anim.js — animación procedural del jugador e IK de piernas.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
// ---- pose del esqueleto (ángulos suavizados) ----
const JN=["bob","hipsX","hipsRX","hipsRZ","hipsRY","spRX","spRZ","chRX","chRY","chRZ","nkRX",
"hdRX","hdRY","hdRZ","thLX","thLZ","thRX","thRZ","knL","knR","anL","anR","toL","toR","shLX",
"shLZ","shRX","shRZ","elL","elR","wrL","wrR","hair","hairZ","packX","packZ","kitX","kitZ","coatX","coatZ","antX","antZ"];
const PIERNA=new Set(["hipsRX","hipsRY","hipsRZ","bob","thLX","thLZ","thRX","thRZ","knL","knR","anL","anR","toL","toR"]),BRAZO=new Set(["shLX","shRX","elL","elR"]);
function iniciarPose(K){for(const k of JN)K.CJ[k]=K.TJ[k]=0;return K;}
iniciarPose(CUERPO);
function cr(a,u){
  const n=12,x=((u%1)+1)%1*n,i=Math.floor(x),t=x-i,p0=a[(i+n-1)%n],p1=a[i],p2=a[(i+1)%n],p3=a[(i+2)%n];
  return 0.5*(2*p1+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t);
}
function runLeg(f,hv,w){const u=f/6.2832,sc=clamp(0.6+0.13*hv,0.6,1.55),kK=clamp(0.72+0.1*hv,0.8,1.3);
  let th=0.19+(cr(MC.th,u)-0.19)*sc,kn=cr(MC.kn,u)*kK,fp=cr(MC.fp,u),to=cr(MC.to,u);
  if(w>0){
    const s=Math.sin(f),c=Math.cos(f);
    const wth=0.36*s,wkn=0.12+0.75*Math.max(0,-c*(s<0?1:0.35));
    th=lerp(th,wth,w);
    kn=lerp(kn,wkn,w);
    fp=lerp(fp,0,w*0.8);
    to=lerp(to,0.2*Math.max(0,-s),w);
  }
  return {th,kn,an:fp-(th-kn),to};}
/* ===== Carrera =====
   Cada pierna tiene dos tramos. APOYO: la punta del pie está quieta en el suelo y la cadera le pasa por encima a la velocidad real; los ángulos
   salen de ahí, así el pie no puede patinar. RECOBRO: la curva medida (MC al trotar, MC_SPRINT al correr) llevada desde el despegue hasta el apoyo.
   La cadencia sube poco con la velocidad; la diferencia la pone el vuelo entre un paso y otro. Distancias en metros, hacia adelante positivo. */
const PASO0=Math.PI/6; // fase en que apoya el pie izquierdo (muestra 1 de las curvas); el derecho, media vuelta después
const suave=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
const vuelta=f=>((f%6.28318531)+6.28318531)%6.28318531;
// radianes de fase por segundo según la velocidad. acc: aceleración (al arrancar, pasos más cortos y seguidos)
function ritmoPaso(hv,acc=0){
  const C=CONFIG.carrera,camina=6.2832*lerp(0.5+0.4*hv,1.15+0.16*hv,clamp((hv-1.5)/2,0,1));
  const cad=hv<P.runSpeed?lerp(3.1,C.cadenciaTrote,clamp((hv-2.6)/Math.max(0.5,P.runSpeed-2.6),0,1))*(1+0.1*clamp(acc/18,0,1))
    :lerp(C.cadenciaTrote,C.cadenciaSprint,clamp((hv-P.runSpeed)/Math.max(0.5,P.sprintSpeed*1.09-P.runSpeed),0,1));
  return lerp(camina,Math.PI*cad,clamp((hv-2.2)/0.8,0,1));
}
// medidas del paso a esta velocidad. g: cuánto manda la carrera sobre la caminata · m: trote 0, sprint 1 · dur: fase que dura el apoyo
function medidaPaso(s,hv,R){
  const om=s.omS||ritmoPaso(hv),x=clamp((hv-2.2)/4.3,0,1);
  R.g=clamp((hv-2.2)/0.8,0,1);R.m=suave((hv-P.runSpeed)/Math.max(0.5,P.sprintSpeed-P.runSpeed))*(1-0.85*R.at)*(1-0.4*R.lado); // de lado y hacia atrás, menos zancada de sprint
  R.del=lerp(lerp(0.28,0.36,x),0.27,R.m);R.largo=lerp(lerp(0.5,0.73,x),0.6,R.m); // dónde cae la punta del pie delante de la cadera, y cuánto avanza la cadera en el apoyo. En sprint pisa más debajo del cuerpo: así la cadera va alta y la rodilla casi recta
  R.dur=clamp(R.largo*om/Math.max(hv,0.5),0.5,2.9);R.largo=R.dur*hv/om;
  const vuelo=(Math.PI-R.dur)/om;
  R.alto=lerp(lerp(0.75,0.73,x),CONFIG.carrera.cadera,R.m);R.hunde=lerp(0.03,0.012,R.m)*CONFIG.carrera.peso*R.g;R.arco=Math.min(R.pk?0.075:0.05,9.8*vuelo*vuelo/8);R.punta=0;
  if(R.pk){R.alto-=R.pk.baja;R.punta=R.pk.E.punta*R.pk.corre;}
  R.fL=vuelta(s.phase-PASO0);R.fR=vuelta(s.phase-PASO0+Math.PI);
  return R;
}
// altura de la cadera sobre el suelo: se hunde en el apoyo y vuela entre pasos
function altoPaso(f,R){const u=f%Math.PI;
  if(u<R.dur)return R.alto-R.hunde*Math.sin(Math.PI*u/R.dur);
  const v=(u-R.dur)/(Math.PI-R.dur);return R.alto+R.arco*4*v*(1-v);}
// pierna de apoyo, q: 0 al tocar, 1 al despegar. El talón se levanta girando sobre la punta
function piernaApoyo(q,R){
  const p=(R.punta?0:0.06*(1-R.m))*(1-suave(q/0.2))-R.punta*(1-suave(q/0.4))-1.1*suave((q-0.4)/0.6)*lerp(0.7,1,R.g),cp=Math.cos(p),sp=Math.sin(p);
  const ad=R.del-R.largo*q-V*(sp+5*cp),dy=3*V+V*cp-5*V*sp-altoPaso(q*R.dur*0.9999,R),al=31*V*0.998,d=Math.min(al,Math.hypot(ad,dy));
  const {X,kn}=piernaIK(0,dy,-ad,d,0);
  return {th:X,kn,fp:p,to:clamp(-p,0,0.95)};
}
function curvaPaso(v,R){ // recobro según las curvas, v: 0 al despegar, 1 al apoyar
  const A=MC,B=MC_SPRINT,a=(A.ap[1]+(12+A.ap[0]-A.ap[1])*v)/12,b=(B.ap[1]+(12+B.ap[0]-B.ap[1])*v)/12,m=R.m,sc=R.sc,kK=R.kK;
  return {th:lerp(0.19+(cr(A.th,a)-0.19)*sc,cr(B.th,b),m),kn:lerp(cr(A.kn,a)*kK,cr(B.kn,b),m),fp:lerp(cr(A.fp,a),cr(B.fp,b),m),to:lerp(cr(A.to,a),cr(B.to,b),m)};
}
function piernaCarrera(f,hv,R){
  let l;
  if(f<R.dur)l=piernaApoyo(f/R.dur,R);
  else{
    R.sc=clamp(0.6+0.1*hv,0.6,1.25);R.kK=clamp(0.72+0.06*hv,0.8,1.1);
    const v=(f-R.dur)/(6.28318531-R.dur),a=1-suave(v/0.3),b=suave((v-0.7)/0.3);l=curvaPaso(v,R);
    if(a>0){const e=piernaApoyo(1,R),c=curvaPaso(0,R);for(const k in l)l[k]+=(e[k]-c[k])*a;} // empalma con el despegue…
    if(b>0){const e=piernaApoyo(0,R),c=curvaPaso(1,R);for(const k in l)l[k]+=(e[k]-c[k])*b;} // …y con el próximo apoyo
    l.kn=Math.max(0.05,l.kn);
  }
  l.an=l.fp-(l.th-l.kn);return l;
}
// s: estado del jugador · K: cuerpo que se mueve (crearCuerpo); por defecto, los del jugador de este PC
function poseCharacter(s,hv,dt,inp,K=CUERPO){
  const {CJ,TJ,flipG,rig,hips,kitM,legL,legR,spine,coatG,chest,packG,antG,neck,head,hairG,armL,armR}=K;
  const a=clamp(hv/9,0,1.4),t=K.animT,dashing=s.dashT>0,air=!s.onGround,lead=s.lead>0;
  for(const k of JN)TJ[k]=0;
  const R=K.paso||(K.paso={}),ru=K.rumbo||{atW:0,e:0,w:0},at=ru.atW;R.at=at;R.pk=K.pk;R.lado=Math.abs(Math.sin(ru.e))*ru.w;R.on=false; // el paso de carrera de este cuadro (medidaPaso); on: manda sobre la cadera y los pies
  const crouch=clamp((1-s.sq)*2.6,0,1)*(1-(K.pk?0.85*K.pk.corre:0)); // corriendo, la caída la recibe parkourAnda
  if(s.trepa!=null){ // trepando: mano de un lado y pierna del otro suben juntas
    const i=0.5+0.5*Math.sin(s.trepa),d=1-i;
    TJ.shLX=lerp(1.9,2.8,i);TJ.elL=lerp(1.5,0.2,i);TJ.shRX=lerp(1.9,2.8,d);TJ.elR=lerp(1.5,0.2,d);TJ.shLZ=-0.12;TJ.shRZ=0.12;
    TJ.thLX=lerp(0.25,1.25,d);TJ.knL=lerp(0.35,1.8,d);TJ.thRX=lerp(0.25,1.25,i);TJ.knR=lerp(0.35,1.8,i);TJ.anL=TJ.knL-TJ.thLX;TJ.anR=TJ.knR-TJ.thRX;
    TJ.hipsRZ=0.07*(i-d);TJ.chRY=0.12*(i-d);TJ.chRX=-0.05;TJ.hdRX=0.3;TJ.hair=-0.1;
  }else if(s.flipT>0){
    TJ.thLX=TJ.thRX=1.75;
    TJ.knL=TJ.knR=2.3;
    TJ.anL=TJ.anR=0.3;
    TJ.shLX=TJ.shRX=1.2;
    TJ.elL=TJ.elR=2.1;
    TJ.spRX=-0.5;
    TJ.chRX=-0.55;
    TJ.hdRX=-0.2;
    TJ.shLZ=-0.15;
    TJ.shRZ=0.15;
    TJ.hair=0.6;
  }else if(s.sliding){
    TJ.chRX=0.4;
    TJ.spRX=0.3;
    TJ.hdRX=-0.45;
    TJ.hipsRX=0.1;
    TJ.thLX=1.45;
    TJ.knL=0.12;
    TJ.anL=0.5;
    TJ.toL=0.2;
    TJ.thRX=0.5;
    TJ.knR=2.15;
    TJ.anR=-0.3;
    TJ.thRZ=0.25;
    TJ.shLX=-0.9;TJ.elL=0.35;TJ.shLZ=-0.55;TJ.shRX=0.8;TJ.elR=0.5;TJ.shRZ=0.5;TJ.hair=-0.9;
  }else if(dashing){
    TJ.spRX=-0.5;
    TJ.chRX=-0.5;
    TJ.hipsRX=-0.15;
    TJ.hdRX=0.75;
    TJ.thLX=1.15;
    TJ.knL=1.0;
    TJ.anL=-0.2;
    TJ.thRX=-0.95;
    TJ.knR=0.5;
    TJ.anR=-0.6;
    TJ.toR=0.7;
    TJ.shLX=-1.35;TJ.shRX=-1.35;TJ.elL=TJ.elR=0.5;TJ.shLZ=-0.2;TJ.shRZ=0.2;TJ.hair=-1.1;
  }else if(s.wallTouch&&air){
    TJ.chRX=0.1;TJ.hdRX=0.35;TJ.shLX=TJ.shRX=2.55;TJ.elL=TJ.elR=0.35;TJ.shLZ=-0.3;TJ.shRZ=0.3;
    TJ.thLX=0.7;TJ.knL=1.2;TJ.anL=0.6;TJ.thRX=1.0;TJ.knR=1.4;TJ.anR=0.7;TJ.hair=-0.1;
  }else if(air&&s.jt>=1){
    const rise=clamp((s.vy+1)/6,0,1),fall=1-rise,sd=s.jside,jt=s.jt;
    const lead2=jt===3||jt===2?(sd>0?1:-1):(lead?1:-1); // +1: pierna izquierda guía, -1: derecha
    const setLeg=(isL,th,kn,an,z)=>{if(isL){TJ.thLX=th;TJ.knL=kn;TJ.anL=an;TJ.thLZ=z;}else{TJ.thRX=th;TJ.knR=kn;TJ.anR=an;TJ.thRZ=z;}};
    if(jt===1){ // salto largo: zancada estirada, brazos arriba y adelante
      const l=lead?1:-1;
      setLeg(lead,1.15*rise+0.95*fall,0.35+0.3*fall,0.2,0);
      setLeg(!lead,-0.6*rise+0.35*fall,1.1-0.3*fall,-0.4*rise,0);
      TJ.shLX=(lead?-0.5:2.5)*rise+(lead?0.6:1.7)*fall;
      TJ.shRX=(lead?2.5:-0.5)*rise+(lead?1.7:0.6)*fall;
      TJ.elL=TJ.elR=0.4+0.4*fall;
      TJ.shLZ=-0.25;
      TJ.shRZ=0.25;
      TJ.spRX=-0.2;TJ.chRX=-0.3+0.15*fall;TJ.hipsRX=-0.1;TJ.hdRX=0.35;TJ.hair=-0.9;
    }else if(jt===2||jt===3){ // diagonal / lateral
      const w3=jt===3?1:0.55,ls=sd>0?false:true; // ls: la pierna guía es la izquierda (se mueve a la izquierda)
      setLeg(ls,(0.5+0.4*w3)*rise+0.35*fall,0.9*rise+0.5*fall,-0.2,sd*0.6*w3);
      setLeg(!ls,(0.1+0.1*w3)*rise,1.5*rise+0.6*fall,-0.3,sd*0.15*w3);
      TJ.shLX=TJ.shRX=0.5;TJ.elL=TJ.elR=0.6;
      TJ.shLZ=-0.3+sd*0.9*w3*(sd>0?0.6:1.2);TJ.shRZ=0.3+sd*0.9*w3*(sd>0?1.2:0.6);
      TJ.spRZ=-sd*0.28*w3;TJ.chRZ=-sd*0.14*w3;TJ.hipsRZ=-sd*0.1*w3;TJ.hdRZ=sd*0.3*w3;
      TJ.chRY=sd*(jt===2?0.45:0.15);TJ.hipsRY=-sd*(jt===2?0.25:0.08);TJ.spRX=-0.08;TJ.chRX=-0.1;TJ.hdRX=0.1;TJ.hair=-0.3;
    }else{ // atrás
      setLeg(true,0.9*rise+0.4*fall,1.5*rise+0.8*fall,-0.2,-0.05);setLeg(false,0.9*rise+0.3*fall,1.5*rise+0.8*fall,-0.2,0.05);
      TJ.shLX=TJ.shRX=1.7*rise+0.7*fall;
      TJ.elL=TJ.elR=0.5;
      TJ.shLZ=-0.35;
      TJ.shRZ=0.35;
      TJ.chRX=0.3;
      TJ.spRX=0.12;
      TJ.hdRX=-0.15;
      TJ.hair=0.5;
    }
  }else if(air){
    const rise=clamp((s.vy+1)/6,0,1),fall=1-rise,L=lead?1:-1;
    // subida: pierna guía flexionada, brazos en oposición
    const ltx=1.25,ltk=1.7,ttx=-0.35,ttk=0.95;
    TJ.thLX=(lead?ltx:ttx)*rise+(lead?0.55:-0.2)*fall;TJ.thRX=(lead?ttx:ltx)*rise+(lead?-0.2:0.55)*fall;
    TJ.knL=(lead?ltk:ttk)*rise+0.4*fall;TJ.knR=(lead?ttk:ltk)*rise+0.4*fall;TJ.anL=TJ.anR=-0.3*rise+0.2*fall;
    TJ.shLX=(lead?-0.8:1.2)*rise+0.35*fall;TJ.shRX=(lead?1.2:-0.8)*rise+0.35*fall;
    TJ.elL=TJ.elR=1.0*rise+0.45*fall;TJ.shLZ=-1.0*fall-0.15*rise;TJ.shRZ=1.0*fall+0.15*rise;
    TJ.spRX=-0.12*rise;TJ.chRX=-0.12*rise+0.05*fall;TJ.hdRX=0.1;TJ.hair=-0.2+clamp(-s.vy*0.06,0,1.1);
  }else if(hv<0.8){
    const b=Math.sin(t*1.9);
    TJ.spRX=0.015*b;
    TJ.chRX=0.02*b;
    TJ.hdRY=0.35*Math.sin(t*0.45);
    TJ.hdRX=0.06*Math.sin(t*0.8);
    TJ.thLX=0.04;
    TJ.thRX=-0.03;
    TJ.knL=0.05;
    TJ.knR=0.08;
    TJ.shLX=0.06+0.04*b;
    TJ.shRX=0.06-0.04*b;
    TJ.elL=TJ.elR=0.3;
    TJ.shLZ=-0.1;
    TJ.shRZ=0.1;
    TJ.hair=-0.1;
    TJ.hairZ=0.05*Math.sin(t*1.3);
  }else{
    const fL=s.phase,fR=s.phase+Math.PI,w=clamp((2.4-hv)/1.4,0,1),u=fL/6.2832,aa=Math.min(a,1.3),sc=clamp(0.6+0.12*hv,0.6,1.4);
    medidaPaso(s,hv,R);const anda=f=>runLeg(f+PASO0,hv,w),trota=f=>piernaCarrera(f,hv,R),l=pasoIdaVuelta(anda,R.fL,R.dur,at),r=pasoIdaVuelta(anda,R.fR,R.dur,at),g=R.g,m=R.m,cm=k=>lerp(cr(MC[k],u),cr(MC_SPRINT[k],u),m);
    if(g>0){R.on=true;R.L=pasoIdaVuelta(trota,R.fL,R.dur,at);R.R=pasoIdaVuelta(trota,R.fR,R.dur,at);
      for(const k of ["th","kn","an","to"]){l[k]=lerp(l[k],R.L[k],g);r[k]=lerp(r[k],R.R[k],g);}}
    const D=Math.max(Math.exp(-(s.runT||0)/(s.sprinting?4.4:3.2)),clamp(s.acc/18,0,1)*0.9)*clamp(1+s.acc/10,0,1);s.driveD=D; // al frenar no hay empuje: sin esto, el tronco se iba adelante de golpe justo antes de parar
    const Ls=(lerp(0.14,0.12,m)+0.62*lerp(D,D*D*D*D,m)+0.03*aa)*(1-0.55*w)*(1-0.85*at)+CONFIG.carrera.inclina*m; /* en sprint, la inclinación del arranque se va en un segundo */TJ.hipsRX=-0.3*Ls+0.09*aa*(1-0.5*w)*Math.sin(2*fL+0.6)*(1-0.5*g);TJ.spRX=-0.35*Ls;TJ.chRX=-0.35*Ls;TJ.hdRX=(Ls-0.1)/0.7;
    TJ.thLX=l.th-TJ.hipsRX;TJ.knL=l.kn;TJ.anL=l.an;TJ.toL=l.to;TJ.thRX=r.th-TJ.hipsRX;TJ.knR=r.kn;TJ.anR=r.an;TJ.toR=r.to;
    TJ.thLZ=lerp(-0.02,0.04,g);TJ.thRZ=-TJ.thLZ; // corriendo, los pies caen casi en una línea
    const am=(x)=>(-0.35+(x+0.35)*sc*1.3*(1-0.6*w))+Ls;
    const braceo=q=>lerp(am(cr(MC.arm,q)),cr(MC_SPRINT.arm,q)+0.6*Ls,m),ek=1-0.16*aa,codo=q=>lerp(lerp(cr(MC.elb,q)*ek,0.5,w),cr(MC_SPRINT.elb,q),m);
    TJ.shLX=braceo(u);TJ.shRX=braceo(u+0.5);TJ.elL=codo(u);TJ.elR=codo(u+0.5);TJ.shLZ=-0.1-0.06*m;TJ.shRZ=-TJ.shLZ;
    const ys=1-0.5*w,pw=0.9+0.7*aa;
    TJ.hipsRZ=cm("roll")*ys*pw;
    TJ.hipsRY=cm("yaw")*ys*pw;
    TJ.chRY=cm("syaw")*ys*(1+0.6*aa)-TJ.hipsRY;
    TJ.hdRY=-0.5*cm("syaw")*ys;
    TJ.spRX+=0.05*aa*ys*Math.sin(2*fL-0.4);
    TJ.bob=cr(MC.lift,u)*(1+2.2*aa)*(1-w)+0.035*aa*(1-w)*Math.max(0,Math.sin(2*fL+0.9));
    TJ.bob=lerp(TJ.bob-0.035*D,0,g);
    {const q=(R.fL%Math.PI)/0.4,golpe=q*Math.exp(1-q)*g*CONFIG.carrera.peso*clamp(hv/9,0.3,1.1); // al pisar, el tronco cede un instante y la cabeza lo compensa
     TJ.chRX-=0.045*golpe;TJ.spRX-=0.03*golpe;TJ.hdRX+=0.05*golpe;TJ.shLZ-=0.03*golpe;TJ.shRZ+=0.03*golpe;}
    TJ.thLX+=0.08*D*(1-g);
    TJ.thRX+=0.08*D*(1-g);
    TJ.hair=-(0.1+0.6*a)+0.12*Math.sin(2*fL)*a;TJ.hairZ=0.08*Math.sin(t*5)*(0.3+a);
  }
  // FRENADA: al soltar la tecla corriendo, las piernas se adelantan para frenar y el torso cae hacia atrás
  {const br=(!air&&!s.sliding&&s.flipT<=0&&s.skidT<=0&&Math.hypot(inp.ix,inp.iz)<0.1)?clamp((hv-2)/6,
  0,1)*clamp(-s.acc/22,0,1):0;
  s.brS=(s.brS||0)+(br-(s.brS||0))*Math.min(1,12*dt);
  const k=s.brS;
   if(k>0.02){
     TJ.thLX+=0.45*k;
     TJ.thRX+=0.3*k;
     TJ.knL+=0.35*k;
     TJ.knR+=0.5*k;
     TJ.chRX+=0.22*k;
     TJ.spRX+=0.1*k;
     TJ.hdRX-=0.12*k;
     TJ.shLX+=0.7*k;
     TJ.shRX+=0.7*k;
     TJ.shLZ-=0.3*k;
     TJ.shRZ+=0.3*k;
     TJ.bob-=0.03*k;
   }
   }
  // CORTE / carga lateral
  {const on=!air&&!s.sliding&&s.flipT<=0&&s.skidT<=0&&hv>3.5&&s.dashT<=0;
  const tgt=on?clamp(s.cutA||0,-1.9,1.9):0;
  s.cutS=(s.cutS||0)+(tgt-(s.cutS||0))*Math.min(1,9*dt);
   const cs=s.cutS,k=clamp(Math.abs(cs)/1.1,0,1)*clamp(hv/7,0.4,1.2),sg=cs>=0?1:-1;
   if(k>0.01){const out=sg>0;
     TJ.thLX+=0.2*k;TJ.thRX+=0.2*k;TJ.knL+=0.32*k;TJ.knR+=0.32*k;TJ.anL+=0.1*k;TJ.anR+=0.1*k;
     TJ.chRX-=0.16*k;TJ.spRX-=0.08*k;TJ.hdRX+=0.1*k;
     if(out){TJ.thRZ+=0.42*k;TJ.knR+=0.12*k;TJ.thLZ+=0.12*k;}else{TJ.thLZ-=0.42*k;TJ.knL+=0.12*k;TJ.thRZ-=0.12*k;}
     TJ.chRY+=sg*0.3*k;TJ.hdRY+=sg*0.45*k;TJ.hipsRY-=sg*0.12*k;
     if(out){
       TJ.shRZ+=0.7*k;
       TJ.shRX-=0.3*k;
       TJ.shLX+=0.5*k;
       TJ.shLZ+=0.15*k;
     }else{
       TJ.shLZ-=0.7*k;
       TJ.shLX-=0.3*k;
       TJ.shRX+=0.5*k;
       TJ.shRZ-=0.15*k;
     }
     TJ.bob-=0.05*k;}
   TJ.hipsRZ+=-s.bank*0.45;}
  // PASO LATERAL de corte
  if(s.plantT>0&&!air&&!s.sliding&&s.flipT<=0){const kp=Math.sin(Math.PI*(1-s.plantT/0.26)),sg=s.plantDir||1,out=sg>0;
    if(out){
      TJ.thRZ+=0.62*kp;
      TJ.thRX+=0.15*kp;
      TJ.knR+=0.8*kp;
      TJ.thLX-=0.45*kp;
      TJ.knL+=1.1*kp;
      TJ.thLZ+=0.1*kp;
      TJ.shRZ+=0.5*kp;
      TJ.shLX+=0.4*kp;
      TJ.shRX-=0.3*kp;
    }
    else{
      TJ.thLZ-=0.62*kp;
      TJ.thLX+=0.15*kp;
      TJ.knL+=0.8*kp;
      TJ.thRX-=0.45*kp;
      TJ.knR+=1.1*kp;
      TJ.thRZ-=0.1*kp;
      TJ.shLZ-=0.5*kp;
      TJ.shRX+=0.4*kp;
      TJ.shLX-=0.3*kp;
    }
    TJ.bob-=0.1*kp;TJ.hipsRZ+=sg*0.25*kp;TJ.spRZ+=sg*0.2*kp;TJ.chRY+=sg*0.55*kp;TJ.hdRY+=sg*0.5*kp;TJ.chRX-=0.1*kp;}
  if(!air&&!s.sliding&&s.flipT<=0){
    const ac=clamp(s.acc*0.011,-0.22,0.34)*(1-1.5*at);
    TJ.chRX-=ac*0.55;
    TJ.spRX-=ac*0.45;
    TJ.hdRX+=ac*0.6;
    TJ.hdRY+=clamp(s.turnV*0.1,-0.5,0.5);
    TJ.chRY+=clamp(s.turnV*0.06,-0.4,0.4);
  }
  if(s.skidT>0&&!air&&!s.sliding){
    R.on=false;
    TJ.chRX=0.17;
    TJ.spRX=0.07;
    TJ.hdRX=-0.05;
    TJ.hipsRX=0.06;
    TJ.thLX=1.0;
    TJ.knL=0.35;
    TJ.anL=0.5;
    TJ.toL=0.2;
    TJ.thRX=0.15;
    TJ.knR=1.5;
    TJ.anR=-0.2;
    TJ.thLZ=-0.12;
    TJ.thRZ=0.2;
    TJ.shLX=0.5;
    TJ.shRX=0.6;
    TJ.shLZ=-1.15;
    TJ.shRZ=1.15;
    TJ.elL=TJ.elR=0.5;
    TJ.hair=0.5;
  }
  if(!air&&!s.sliding&&crouch>0){
    TJ.thLX+=0.95*crouch;
    TJ.thRX+=0.95*crouch;
    TJ.knL+=1.8*crouch;
    TJ.knR+=1.8*crouch;
    TJ.anL+=0.2*crouch;
    TJ.anR+=0.2*crouch;
    TJ.chRX-=0.35*crouch;
    TJ.spRX-=0.2*crouch;
    TJ.shLX+=0.6*crouch;
    TJ.shRX+=0.6*crouch;
    TJ.hdRX+=0.3*crouch;
  }
  poseSigilo(s,hv,dt,K,air);
  actitud(s,hv,K);parkourPose(s,hv,K);
  brazosArma(s,hv,K);
  TJ.spRZ+=-s.bank*0.8-TJ.hipsRZ*0.6;TJ.chRZ+=-s.bank*0.4-TJ.hipsRZ*0.3;TJ.hdRZ=s.bank*0.5;
  TJ.wrL=-0.2*TJ.elL;TJ.wrR=TJ.wrR||-0.2*TJ.elR;TJ.nkRX=-TJ.hdRX*0.3;
  // balanceo secundario (mochila, botiquín de cadera, abrigo/falda y antena con inercia de zancada, giro y salto)
  {const spW=clamp(hv/8.5,0,1.35),ph2=s.phase*2,vyLag=air?clamp(-s.vy*0.032,-0.28,0.34):0;
   const accLag=clamp((s.acc||0)*0.008,-0.16,0.22),turnLag=clamp((s.turnV||0)*0.055,-0.28,0.28);
   const breath=Math.sin(t*1.9)*0.02;
   TJ.packX=0.055*spW*Math.sin(ph2-0.75)+vyLag*0.45+accLag*0.45+breath;
   TJ.packZ=-s.bank*0.32+turnLag*0.45+0.045*spW*Math.sin(s.phase-0.5);
   TJ.kitX=0.14*spW*Math.sin(s.phase-0.6)+vyLag*0.65+accLag*0.6;
   TJ.kitZ=0.12*spW*Math.cos(s.phase-0.4)-s.bank*0.45+turnLag*0.55;
   TJ.coatX=-(0.16*spW+0.12*spW*Math.sin(ph2-0.9))+vyLag*0.9-accLag*0.7+breath*1.3;
   TJ.coatZ=-s.bank*0.5+turnLag*0.7+0.07*spW*Math.sin(s.phase-0.65)+0.03*Math.sin(t*2.4);
   TJ.antX=-(0.18*spW+0.16*spW*Math.sin(ph2-1.15))+vyLag*1.1-accLag*0.9+0.04*Math.sin(t*3.1);
   TJ.antZ=-s.bank*0.75+turnLag*0.95+0.12*spW*Math.cos(s.phase-0.85)+0.05*Math.cos(t*2.7);}
  poseCaido(s,hv,dt,K);
  TJ.knL=Math.min(TJ.knL,2.6);TJ.knR=Math.min(TJ.knR,2.6); // lo que suma un corte no dobla la rodilla más allá del talón contra el muslo
  const k=1-Math.exp(-(air?16:(hv>0.8&&!s.sliding&&s.skidT<=0?48:24))*dt);
  const ks=1-Math.exp(-10*dt);
  // corriendo, las piernas casi no se suavizan (el golpe del pie y el empuje se redondeaban); al entrar en carrera, de a poco para no saltar
  K.seco=R.on?Math.min(1,(K.seco||0)+dt/0.18):0;
  const sg=K.sigW||0,kl=R.on||!sg?1-Math.exp(-lerp(48,400,K.seco*K.seco*(R.g||0))*dt):1-Math.exp(-160*sg*dt-24*dt),kb=1-Math.exp(-lerp(48,90,K.seco)*dt);
  for(const n of JN){
    const kk=(R.on||sg>0.5)&&PIERNA.has(n)?kl:R.on&&BRAZO.has(n)?kb:(n==="packX"||n==="packZ"||n==="kitX"||n==="kitZ"||n==="coatX"||n==="coatZ"||n==="antX"||n==="antZ")?ks:k;
    CJ[n]+=(TJ[n]-CJ[n])*kk;
  }
  const C=CJ;
  legL.th.rotation.set(C.thLX,0,C.thLZ);legR.th.rotation.set(C.thRX,0,C.thRZ);legL.kn.rotation.x=-C.knL;legR.kn.rotation.x=-C.knR;
  legL.an.rotation.x=C.anL;legR.an.rotation.x=C.anR;legL.to.rotation.x=C.toL;legR.to.rotation.x=C.toR;
  armL.sh.rotation.set(C.shLX,0,C.shLZ);
  armR.sh.rotation.set(C.shRX,0,C.shRZ);
  armL.el.rotation.x=C.elL;
  armR.el.rotation.x=C.elR;
  armL.wr.rotation.x=C.wrL;
  armR.wr.rotation.x=C.wrR;
  hips.rotation.set(C.hipsRX,C.hipsRY,C.hipsRZ);
  hips.position.x=C.hipsX;
  spine.rotation.set(C.spRX,0,C.spRZ);
  chest.rotation.set(C.chRX,C.chRY,C.chRZ);
  neck.rotation.x=C.nkRX;head.rotation.set(C.hdRX,C.hdRY,C.hdRZ);hairG.rotation.set(C.hair,0,C.hairZ);
  packG.rotation.set(C.packX,0,C.packZ);
  kitM.rotation.set(C.kitX,0,C.kitZ);
  coatG.rotation.set(C.coatX,0,C.coatZ);
  antG.rotation.set(C.antX,0,C.antZ);
  const lh=(th,kn)=>16*V*Math.cos(th)+15*V*Math.cos(th-kn)+4*V;
  let target=(!air)?Math.max(lh(C.thLX+C.hipsRX,C.knL),lh(C.thRX+C.hipsRX,C.knR))+C.bob-(1-Math.cos(C.hipsRZ))*35*V*1.1:H0;
  if(R.on){ // corriendo: la altura del paso, menos lo que bajen a la pierna de apoyo las demás posturas (agacharse, cortar, frenar)
    const q=R.fL<R.dur?lh(C.thLX+C.hipsRX,C.knL)-lh(R.L.th,R.L.kn):R.fR<R.dur?lh(C.thRX+C.hipsRX,C.knR)-lh(R.R.th,R.R.kn):K.baja||0;
    K.baja=(K.baja||0)+(clamp(q,-0.2,0)-(K.baja||0))*(1-Math.exp(-25*dt));
    target=lerp(target,altoPaso(R.fL,R)+K.baja+C.bob,R.g);
  }else K.baja=0;
  if(sg>0)target=lerp(target,K.sigPaso.y-0.15*crouch,sg);
  if(K.reW>0)target=lerp(target,20.1*V,K.reW);
  K.hipY+=(target-K.hipY)*(1-Math.exp(-(R.on?lerp(30,120,K.seco):lerp(30,90,sg))*dt));hips.position.y=K.hipY;
  const piv=(s.onGround&&s.flipT>0)?0.55:1.0;flipG.position.y=piv;rig.position.y=-piv;
  if(s.flipT>0){
    if(!enRed)s.flipT-=dt; // en red lo descuenta redPaso
    const pr=1-Math.max(0,s.flipT)/(s.flipDur||0.55);
    if(s.flipAxis===1){
      flipG.rotation.x=0;
      flipG.rotation.z=-s.jside*pr*Math.PI*2;
    }else{
      flipG.rotation.z=0;
      flipG.rotation.x=-s.flipDir*pr*Math.PI*2;
    }
  }else{flipG.rotation.x=0;
  flipG.rotation.z=0;
  }
}

/* ===== Postura propia de cada vocación (solo dibujo: no toca la física ni la red) =====
   inc / incC: inclinación del tronco quieto / corriendo (negativo = hacia adelante) · cab: cabeza (negativo = gacha) · ancho: piernas abiertas ·
   rod: rodillas flexionadas · bote: cuánto rebota al andar · cad: cuánto mece la cadera al andar · peso: cadera cargada a un lado en reposo (la otra pierna queda suelta) · mira: cabeza girada en reposo ·
   ritmo: cambio de peso en reposo [amplitud, velocidad], lento y con los pies quietos (pieReposo). Atleta inclinada y ligera, ingeniero pesado y ancho. */
const ACTITUD={
  atleta:{inc:-0.05,incC:-0.11,cab:0.03,ancho:-0.01,rod:0.05,bote:1.3,cad:0.85,peso:0.02,mira:0.12,ritmo:[0.8,0.75]},
  ingeniero:{inc:0.03,incC:0.05,cab:-0.03,ancho:0.09,rod:0.03,bote:0.65,cad:1.5,peso:-0.022,mira:-0.1,ritmo:[0.6,0.42]},
  medica:{inc:-0.03,incC:-0.05,cab:0.02,ancho:0,rod:0.07,bote:0.8,cad:0.75,peso:0.022,mira:0.16,ritmo:[0.6,0.55]},
  veterinario:{inc:0.03,incC:0,cab:0,ancho:0.035,rod:0,bote:1,cad:1.15,peso:0.03,mira:-0.1,ritmo:[0.7,0.48]},
  grafitera:{inc:-0.1,incC:-0.08,cab:-0.08,ancho:0.02,rod:0.04,bote:1.1,cad:1.25,peso:-0.03,mira:0.2,ritmo:[0.8,0.62]},
  cantante:{inc:0.03,incC:0.02,cab:0.04,ancho:0,rod:0.02,bote:1.2,cad:1.7,peso:0.026,mira:-0.16,ritmo:[1,0.7]},
  vecina:{inc:-0.04,incC:-0.06,cab:-0.04,ancho:0,rod:0.05,bote:1,cad:1.1,peso:0.024,mira:0.18,ritmo:[0.8,0.6]},
  trabajador:{inc:0.01,incC:0,cab:-0.03,ancho:0.04,rod:0.02,bote:0.9,cad:1.2,peso:-0.026,mira:-0.12,ritmo:[0.6,0.45]},
  // gente de PM-01: Catalina derecha y firme, Nacho suelto, don Washington algo encorvado y de paso corto
  catalina:{inc:-0.02,incC:-0.03,cab:0.02,ancho:0,rod:0.03,bote:0.8,cad:1,peso:0.024,mira:0.14,ritmo:[0.6,0.5]},
  nacho:{inc:-0.03,incC:-0.04,cab:-0.05,ancho:0.02,rod:0.04,bote:1.15,cad:1.1,peso:-0.028,mira:0.2,ritmo:[0.9,0.7]},
  washington:{inc:-0.06,incC:-0.04,cab:0.04,ancho:0.03,rod:0.05,bote:0.6,cad:1.1,peso:-0.018,mira:-0.1,ritmo:[0.45,0.35]}
};
// la gente del lore: la postura de una vocación, y cada uno la suya encima (hacia dónde mira, qué cadera carga, cuánto abre las piernas); de 55 para arriba, algo encorvado y de paso corto
{const V=["atleta","ingeniero","medica","veterinario","cantante","trabajador","vecina"];let n=0;
for(const G of Object.values(CONFIG.gente))for(const [id,[,edad]] of Object.entries(G)){
  const A=ACTITUD[V[n%V.length]],l=n%2?1:-1,v=edad>=55,C=CONFIG.contextura[id];n++;
  ACTITUD[id]={...A,inc:A.inc-(v?0.03:0)-C.encorva,cab:A.cab+(v?0.03:0)+C.encorva*0.5,ancho:A.ancho+0.012*(n%3)+Math.max(0,C.pier-1)*0.15,bote:A.bote*(v?0.65:1),peso:l*(0.018+0.004*(n%4)),mira:-l*(0.08+0.04*(n%4)),ritmo:[v?0.45:A.ritmo[0],A.ritmo[1]*(0.85+0.1*(n%4))]};
}}
function actitud(s,hv,K){
  const A=ACTITUD[K.voc];
  if(!A||!s.onGround||s.sliding||s.flipT>0||s.dashT>0||s.skidT>0)return;
  const TJ=K.TJ,t=K.animT,m=clamp((hv-0.5)/2.5,0,1),q=(1-m)*(1-(K.sigW||0))*clamp(s.sq===undefined?1:s.sq*2-1,0,1),sprint=suave((hv-P.runSpeed)/Math.max(0.5,P.sprintSpeed-P.runSpeed)),sg=K.sigW||0,rod=A.rod*(1-0.8*sprint)*(1-sg),inc=(A.inc+(A.incC-A.inc)*clamp(hv/8,0,1))*(1-0.5*sprint);
  TJ.spRX+=inc*0.45;TJ.chRX+=inc*0.55;TJ.hdRX+=A.cab-inc*0.4;
  TJ.thLZ-=A.ancho;TJ.thRZ+=A.ancho;
  TJ.thLX+=rod;TJ.thRX+=rod;TJ.knL+=rod*1.9;TJ.knR+=rod*1.9;TJ.anL+=rod*0.2;TJ.anR+=rod*0.2;
  TJ.bob*=A.bote;TJ.hipsRZ*=A.cad;TJ.hipsRY*=A.cad;
  if(q>0.01){ // en reposo: peso sobre una pierna, que pasa despacio de un lado al otro
    const w=Math.sin(t*A.ritmo[1]),am=A.ritmo[0]*q,pe=A.peso*q;
    TJ.hipsX+=pe+0.02*am*w;TJ.hipsRZ+=pe*2.2+0.03*am*w;TJ.spRZ-=0.02*am*w;TJ.chRZ-=0.02*am*w;
    // contrapposto: hombros contrarios a la cadera, cabeza nivelada y algo girada, pierna libre adelantada y abierta
    TJ.spRZ-=pe*1.2;TJ.chRZ-=pe*2.4;TJ.hdRZ+=pe*1.2;TJ.hdRY+=(A.mira||0)*q;TJ.chRY-=(A.mira||0)*0.3*q;
    if(pe>0){TJ.knL+=pe*9;TJ.thLX+=pe*5;TJ.thLZ-=pe*2;TJ.anL+=pe*3;}else if(pe<0){TJ.knR-=pe*9;TJ.thRX-=pe*5;TJ.thRZ-=pe*2;TJ.anR-=pe*3;}
  }
}

/* ===== El arma en las manos =====
   brazosArma elige los ángulos de los brazos (antes de suavizarlos) y poseArma, ya con el cuerpo puesto, gira el arma para que el
   cañón apunte de verdad a donde corresponde, aunque el tronco y los brazos se balanceen.
   K.alza: ángulo vertical de la mira · K.tens: arco tensado · K.golpeK: avance del golpe 0 a 1 · K.recargando 0 a 1 · K.patada: retroceso.
   Los demás jugadores en red solo muestran el arma en reposo. */
// cómo se sostiene el arma larga (solo dibujo): ángulos del brazo derecho y giro del arma en reposo (rx abajo, ry hacia la izquierda)
const SOSTEN={shRX:-0.2,elR:1.75,shRZ:-0.1,rx:-0.28,ry:1.2,aShRX:0.95,aElR:1.9,aShRZ:-0.35,aChRY:-0.5,aHdRY:0.45,atras:0.17};
// 0: las dos manos en el arma · 1: el arma cruzada al pecho en la derecha y la izquierda braceando
function correBrazos(hv){const b=CONFIG.carrera.brazos;return suave((hv-b[0])/Math.max(0.1,b[1]-b[0]));}
function brazosArma(s,hv,K){
  const TJ=K.TJ,I=K.arma&&ARMAS3D.INFO[K.arma];
  if(K.bulto){K.apuntaT=K.llevaT=0;TJ.chRY*=0.3;TJ.hipsRX*=0.35;TJ.spRX*=0.35;TJ.chRX=TJ.chRX*0.35+0.06;return;} // con un bulto en las manos: el tronco firme y algo hacia atrás (personajes-carga.js)
  if(!I||K.libre||s.trepa!=null||s.flipT>0||s.dashT>0||(s.wallTouch&&!s.onGround)){K.apuntaT=0;K.llevaT=0;return;}
  const alza=clamp(K.alza||0,-0.9,0.9),r=K.recargando||0;
  K.apuntaT=(s.aimT>0||K.carga)&&I.tipo!=="golpe"&&!r?1:0;
  K.llevaT=1;
  if(K.golpeK>0&&I.tipo==="golpe"){ // golpe: levanta, cruza y vuelve
    const u=K.golpeK,up=u<0.3?u/0.3:0,ba=u>=0.3?Math.min(1,(u-0.3)/0.3):0;
    TJ.shRX=u<0.3?lerp(0.6,2.5,up):lerp(2.5,0.5,ba);TJ.elR=u<0.3?1.1:lerp(1.0,0.15,ba);TJ.shRZ=u<0.3?0.45:lerp(0.35,-0.6,ba);
    TJ.chRY+=u<0.3?-0.5*up:lerp(-0.5,0.55,ba);TJ.hdRY-=u<0.3?-0.4*up:lerp(-0.4,0.4,ba);TJ.chRX-=0.2*ba;
    return;
  }
  if(K.apuntaT){
    if(!s.sliding){TJ.hdRX=alza*0.5;}
    if(I.tipo==="una"){
      TJ.shRX=1.38+alza;TJ.elR=0.14;TJ.shRZ=-0.22;TJ.shLX=1.3+alza;TJ.elL=0.42;TJ.shLZ=0.52;TJ.chRY+=-0.05;
    }else if(I.tipo==="arco"){
      const t=K.tens||0; // mano derecha: el arco; mano izquierda: la cuerda, hasta la mejilla
      TJ.shRX=1.5+alza;TJ.elR=0.06;TJ.shRZ=-0.1;TJ.chRY+=0.35+0.35*t;TJ.hdRY=-0.3-0.3*t;
      TJ.shLX=1.35+alza;TJ.elL=lerp(0.5,1.9,t);TJ.shLZ=lerp(0.6,0.15,t);
    }else{
      TJ.shRX=SOSTEN.aShRX+alza;TJ.elR=SOSTEN.aElR;TJ.shRZ=SOSTEN.aShRZ;TJ.shLX=1.32+alza;TJ.elL=0.3;TJ.shLZ=0.5;TJ.chRY+=SOSTEN.aChRY;TJ.hdRY=SOSTEN.aHdRY;
    }
    return;
  }
  if(s.sliding)return;
  const corre=s.onGround?correBrazos(hv):0;
  if(r>0){ // recarga: el arma al pecho y la mano izquierda va y viene
    const v=Math.sin(r*Math.PI*3);
    TJ.shRX=0.55;TJ.elR=1.35;TJ.shRZ=-0.1;TJ.shLX=0.6+0.2*v;TJ.elL=1.35+0.35*v;TJ.shLZ=0.5;TJ.hdRX-=0.18;
  }else if(I.tipo==="dos"){ // arma larga cruzada adelante; corriendo fuerte, la izquierda se suelta para bracear
    TJ.shRX=lerp(SOSTEN.shRX,0.28+0.3*TJ.shRX,corre);TJ.elR=lerp(SOSTEN.elR,1.2,corre);TJ.shRZ=lerp(SOSTEN.shRZ,0.1,corre);
    TJ.shLX=lerp(0.62,TJ.shLX,corre);TJ.elL=lerp(1.05,TJ.elL,corre);TJ.shLZ=lerp(0.5,TJ.shLZ,corre);
  }
}
// corriendo el arma va al pecho con el cañón arriba y a la izquierda, para que la izquierda pase braceando por fuera sin tocarlo
Object.assign(AGARRE.PORTE.largo.cor,{p:[0.1,0.03,-0.24],r:[1.2,0.8,0]});Object.assign(AGARRE.PORTE.corto.cor,{p:[0.1,0.03,-0.24],r:[1.2,0.8,0]});
const _izq=[new THREE.Quaternion(),new THREE.Quaternion(),new THREE.Quaternion()];
const _ejeZ=new THREE.Vector3(0,0,1);
const _qA=new THREE.Quaternion(),_qB=new THREE.Quaternion(),_qE=new THREE.Euler();
function poseArma(s,hv,dt,K){
  const I=K.arma&&ARMAS3D.INFO[K.arma],g=K.gunM;
  const k=1-Math.exp(-18*dt);
  if(s.trepa!=null||!K.bulto&&(K.caeW>0.2||K.reW>0.2)){if(K.gunM)K.gunM.visible=false;K.sinArma=true;if(s.trepa!=null)MANOS.pide(K,0,"puno",0.8);else tirMiembros(s,hv,dt,K);return;} // trepando, las manos van en la escala
  if(K.libre){if(K.gunM)K.gunM.visible=false;K.sinArma=true;return;} // las manos sueltas, sin arma: escenas
  if(K.sinArma){K.sinArma=false;if(K.gunM)K.gunM.visible=!K.bulto;}
  if(poseBulto(K,k)||!I)return;
  K.apuntaW=(K.apuntaW||0)+((K.apuntaT||0)-(K.apuntaW||0))*k;
  K.llevaW=(K.llevaW||0)+((K.llevaT||0)-(K.llevaW||0))*k;
  // giro que traen los huesos desde la cadera hasta la mano (sin la voltereta)
  _qA.copy(K.hips.quaternion).multiply(K.spine.quaternion).multiply(K.chest.quaternion).multiply(K.armR.sh.quaternion)
    .multiply(K.armR.el.quaternion).multiply(K.armR.wr.quaternion).conjugate();
  if(K.ag){ // poseArmaIK cruza el arma al pecho entre 7,5 y 9,5 m/s: se le pasa esa rapidez según correBrazos
    const c=s.onGround?correBrazos(hv):0,A=K.armL,q=_izq;q[0].copy(A.sh.quaternion);q[1].copy(A.el.quaternion);q[2].copy(A.wr.quaternion);
    poseArmaIK(s,7.5+2*c,dt,K,I,k);
    // arma larga corriendo (menos la ballesta, cuyas palas estorban): la izquierda suelta el guardamano y vuelve a su braceo; al apuntar o recargar, la toma de inmediato
    _izq[0].premultiply(_qB.setFromAxisAngle(_ejeZ,-0.16*c)); // el brazo que bracea, algo más abierto
    K.suelta=I.tipo==="dos"&&K.arma!=="ballesta"?(K.corW||0)*(1-K.apuntaW)*(1-(K.recW||0))*K.llevaW:0;
    if(K.suelta>0.005){const u=suave(K.suelta);A.sh.quaternion.slerp(q[0],u);A.el.quaternion.slerp(q[1],u);A.wr.quaternion.slerp(q[2],u);
      if(A.sh0)A.sh.position.lerp(A.sh0,u);_dedos(K,ARMAS3D.agarre(K.arma),K.ikW,K.ikW*(1-u),0);}
    return;
  } // modelos con manos en postura de agarre: las muñecas giran hacia el arma
  const w=K.apuntaW,r=K.recargando||0;
  // en reposo: larga, cruzada hacia abajo a la izquierda; arco y pistola siguen al brazo
  if(I.tipo==="dos"||w>0.01||r>0){
    const rx=r>0?0.35:I.tipo==="dos"?SOSTEN.rx:-1.2,ry=r>0?0.5:I.tipo==="dos"?SOSTEN.ry:0;
    _qE.set(lerp(rx,(K.alza||0)+(K.patada||0)*0.12,w),lerp(ry,0,w),0,"YXZ");
    _qB.setFromEuler(_qE);_qA.multiply(_qB);
  }else _qA.set(0,0,0,1);
  // reposo pegado al antebrazo: pistola y tubo apuntan hacia abajo siguiendo la mano
  _qE.set(I.tipo==="arco"?-0.1:I.tipo==="golpe"?(K.golpeK>0?-1.35:-0.75):-1.2,0,0,"XYZ");_qB.setFromEuler(_qE);
  const libre=I.tipo==="dos"?1-K.llevaW:r>0?0:1-w;
  g.quaternion.copy(_qA).slerp(_qB,clamp(libre,0,1));
  // la mano izquierda toma el guardamano (solo dibujo): suelta al correr fuerte, al recargar y en las acrobacias
  const quiere=I.tipo==="dos"&&!r?Math.max(w,K.llevaW*(1-correBrazos(hv))):0;
  K.ikW=(K.ikW||0)+(quiere-(K.ikW||0))*k;
  manoIzqIK(K,K.ikW);
}
/* Mano izquierda al guardamano. Busca los ángulos del hombro y el codo izquierdos que dejan la palma bajo el punto de agarre del arma
   (ARMAS3D.IZQ, el mismo de la primera persona). Si el brazo no alcanza, el arma se acerca al pecho lo que falte. No cambia el disparo:
   la puntería y la boca del cañón lógicas no pasan por aquí. */
const _ikT=new THREE.Vector3(),_ikD=new THREE.Vector3(),_ikQ=new THREE.Quaternion(),_ikP=[0,0,0],_ikP2=[0,0,0];
function _ikFK(S,L,h,w,a,b,e,o){ // dónde queda la palma izquierda (espacio del pecho) con hombro (a, b), codo e y muñeca w
  const cw=Math.cos(w),sw=Math.sin(w),ce=Math.cos(e),se=Math.sin(e),y=h[1]*cw-L,z=h[1]*sw,y2=y*ce-z*se-L,z2=y*se+z*ce;
  const cb=Math.cos(b),sb=Math.sin(b),x3=h[0]*cb-y2*sb,y3=h[0]*sb+y2*cb,ca=Math.cos(a),sa=Math.sin(a);
  o[0]=S.x+x3;o[1]=S.y+y3*ca-z2*sa;o[2]=S.z+y3*sa+z2*ca;return o;
}
function manoIzqIK(K,peso){
  const g=K.gunM,z=K.arma&&ARMAS3D.IZQ[K.arma],A=K.armL;
  if(K.gunBv!==K.voc||!K.gunB){K.gunBv=K.voc;K.gunB=g.position.clone();} // lugar del arma en la mano, sin corrección
  g.position.copy(K.gunB);
  if(!z||peso<0.01||!K.armaG){K.ik=null;return;}
  K.chest.updateWorldMatrix(true,true);
  const S=A.sh.position,L=11*V,h=[-K.gunB.x,K.gunB.y,0],w=A.wr.rotation.x,R=(L+Math.hypot(h[0],L-h[1]))*0.965;
  // si el brazo no alcanza el punto de agarre, la mano toma el guardamano más atrás (hasta SOSTEN.atras de la empuñadura)
  let d=0;const zm=Math.max(z[2],-SOSTEN.atras);
  const pone=t=>{K.armaG.localToWorld(_ikT.set(z[0],z[1]-0.022,lerp(z[2],zm,t)));K.chest.worldToLocal(_ikT);return Math.hypot(_ikT.x-S.x,_ikT.y-S.y,_ikT.z-S.z);};
  d=pone(0);
  if(d>R&&zm!==z[2]){let t0=0,d0=d;for(let q=1;q<=4;q++){const t=q/4,dq=pone(t);if(dq<=R){d=pone(t0+(t-t0)*(d0-R)/Math.max(1e-6,d0-dq));break;}t0=t;d0=d=dq;}}
  K.ikFalta=Math.max(0,d-R); // cuánto le falta al brazo (para las pruebas)
  if(d>R){ // el brazo no alcanza: el arma se acerca al hombro izquierdo lo que falte
    const f=(1-R/d)*peso;_ikD.set((S.x-_ikT.x)*f,(S.y-_ikT.y)*f,(S.z-_ikT.z)*f);_ikT.add(_ikD);
    const len=_ikD.length();_ikD.transformDirection(K.chest.matrixWorld).multiplyScalar(len);
    K.armR.wr.getWorldQuaternion(_ikQ).conjugate();g.position.add(_ikD.applyQuaternion(_ikQ));
  }
  let a=K.ik?K.ik[0]:A.sh.rotation.x,b=K.ik?K.ik[1]:A.sh.rotation.z,e=K.ik?K.ik[2]:A.el.rotation.x;
  for(let it=0;it<6;it++){ // Gauss-Newton amortiguado sobre (hombro X, hombro Z, codo)
    const p=_ikFK(S,L,h,w,a,b,e,_ikP),rx=_ikT.x-p[0],ry=_ikT.y-p[1],rz=_ikT.z-p[2];
    if(rx*rx+ry*ry+rz*rz<1e-7)break;
    const J=[];for(const [da,db,de] of [[1e-3,0,0],[0,1e-3,0],[0,0,1e-3]]){const q=_ikFK(S,L,h,w,a+da,b+db,e+de,_ikP2);J.push([(q[0]-p[0])*1e3,(q[1]-p[1])*1e3,(q[2]-p[2])*1e3]);}
    const M=[[0,0,0],[0,0,0],[0,0,0]],v=[0,0,0];
    for(let i=0;i<3;i++){v[i]=J[i][0]*rx+J[i][1]*ry+J[i][2]*rz;for(let j=0;j<3;j++)M[i][j]=J[i][0]*J[j][0]+J[i][1]*J[j][1]+J[i][2]*J[j][2]+(i===j?2e-4:0);}
    const det=M[0][0]*(M[1][1]*M[2][2]-M[1][2]*M[2][1])-M[0][1]*(M[1][0]*M[2][2]-M[1][2]*M[2][0])+M[0][2]*(M[1][0]*M[2][1]-M[1][1]*M[2][0]);
    if(Math.abs(det)<1e-12)break;
    const sx=(v[0]*(M[1][1]*M[2][2]-M[1][2]*M[2][1])-M[0][1]*(v[1]*M[2][2]-M[1][2]*v[2])+M[0][2]*(v[1]*M[2][1]-M[1][1]*v[2]))/det;
    const sy=(M[0][0]*(v[1]*M[2][2]-M[1][2]*v[2])-v[0]*(M[1][0]*M[2][2]-M[1][2]*M[2][0])+M[0][2]*(M[1][0]*v[2]-v[1]*M[2][0]))/det;
    const sz=(M[0][0]*(M[1][1]*v[2]-v[1]*M[2][1])-M[0][1]*(M[1][0]*v[2]-v[1]*M[2][0])+v[0]*(M[1][0]*M[2][1]-M[1][1]*M[2][0]))/det;
    a+=clamp(sx,-0.6,0.6);b+=clamp(sy,-0.6,0.6);e=clamp(e+clamp(sz,-0.6,0.6),0.04,2.5);
  }
  if(!(a===a&&b===b&&e===e)){K.ik=null;return;}
  a=clamp(a,-1.2,2.9);b=clamp(b,-0.4,1.7);K.ik=[a,b,e];{const q=_ikFK(S,L,h,w,a,b,e,_ikP);K.ikErr=Math.hypot(_ikT.x-q[0],_ikT.y-q[1],_ikT.z-q[2]);} // qué tan lejos queda la palma del agarre (para las pruebas)
  A.sh.rotation.set(lerp(A.sh.rotation.x,a,peso),0,lerp(A.sh.rotation.z,b,peso));A.el.rotation.x=lerp(A.el.rotation.x,e,peso);
}

/* Las dos manos en el arma (modelos con manos en postura de agarre): poseArmaIK, en js/juego/personajes-agarre.js */

/* ===== Agarre al suelo: IK de piernas con pie de apoyo anclado en el mundo ===== */
const _fv=new THREE.Vector3(),_fT=new THREE.Vector3(),_fM=new THREE.Vector3();
// ángulos de muslo (X, Z) y rodilla para que el tobillo llegue a (dx,dy,dz) desde la cadera; dist ya viene dentro del alcance
function piernaIK(dx,dy,dz,dist,x0){const L1=16*V,L2=15*V;
  const kn=Math.acos(clamp((dist*dist-L1*L1-L2*L2)/(2*L1*L2),-1,1)),cy=-(L1+L2*Math.cos(kn)),cz=L2*Math.sin(kn);
  // con la rodilla muy doblada el pie queda casi bajo la cadera y un centímetro hacia el lado abría el muslo 60° de un cuadro a otro: ahí se deja de buscar el lado exacto
  const u=clamp((-cy/V-2)/7,0,1),Z=Math.asin(clamp(-dx/cy,-0.9,0.9))*u*u*(3-2*u);let X=Math.atan2(dz,dy)-Math.atan2(cz,cy*Math.cos(Z));
  while(X-x0>Math.PI)X-=6.2832;while(X-x0<-Math.PI)X+=6.2832;
  return {X,Z,kn};}
// DE PIE: los dos pies quedan plantados y planos, y es la cadera la que se mueve sobre ellos (antes el vaivén arrastraba los pies de lado a lado).
// Una pierna carga el peso y la otra queda suelta, algo adelante y abierta. K.rep: cuánto manda esta postura, 0 a 1
const _rG=[0,0],_rP=[new THREE.Vector3(),new THREE.Vector3()],_rJ=new THREE.Vector3(),_rQ=new THREE.Quaternion(),_rQ2=new THREE.Quaternion(),_rE=new THREE.Euler();
function pieReposo(dt,hv,s,K){
  const {hips,legL,legR}=K,L=31*V,ok=s.onGround&&hv<0.3&&!s.sliding&&!(s.flipT>0)&&!(s.skidT>0)&&!(s.dashT>0)&&!s.inmovil&&!(K.caeW>0||K.reW>0);
  K.rep=clamp((K.rep||0)+(ok?dt/0.25:-dt/0.1),0,1);
  for(const l of [legL,legR])l.an.rotation.set(l.an.rotation.x,0,0);
  if(!K.rep){if(K===CUERPO)FPC.pie[0].ok=FPC.pie[1].ok=false;return;}
  const u=K.rep*K.rep*(3-2*K.rep),A=ACTITUD[K.voc]||ACTITUD.veterinario,alc=L*(0.998-A.rod*0.12),ag=K.agaW||0,talon=-0.85*ag,cp=Math.cos(talon),sp=Math.sin(talon);
  hips.updateMatrix();_rQ.copy(hips.quaternion).invert();
  let y=hips.position.y;
  [legL,legR].forEach((l,i)=>{const g=i?1:-1,suelta=(A.peso>0)===(i===0);
    _rP[i].set(g*((K.lx||3.5*V)+0.02+A.ancho*0.6+(suelta?0.02:0)),4*V,lerp(suelta?-0.07:0.03,suelta?-0.24:0.1,ag)); // agachado, un pie bien adelante y el de atrás apoyado en la punta
    if(!suelta&&ag){_rP[i].y+=V*(cp-1-5*sp);_rP[i].z-=V*(5-5*cp-sp);}
    _rG[i]=fpPlanta(K,i,_rP[i],dt); // en primera persona el pie queda donde pisó aunque el cuerpo gire
    _rJ.copy(l.th.position).applyQuaternion(hips.quaternion); // cadera de esa pierna, medida desde el centro
    const dx=_rP[i].x-hips.position.x-_rJ.x,dz=_rP[i].z-hips.position.z-_rJ.z;
    y=Math.min(y,_rP[i].y+Math.sqrt(Math.max(0.01,alc*alc-dx*dx-dz*dz))-_rJ.y);});
  hips.position.y=lerp(hips.position.y,y,u); // que las dos piernas alcancen el suelo
  [legL,legR].forEach((l,i)=>{const g=i?1:-1,suelta=(A.peso>0)===(i===0);
    _rJ.copy(_rP[i]).sub(hips.position).applyQuaternion(_rQ).sub(l.th.position);
    const {X,Z,kn}=piernaIK(_rJ.x,_rJ.y,_rJ.z,Math.min(_rJ.length(),L*0.9995),l.th.rotation.x);
    l.th.rotation.set(lerp(l.th.rotation.x,X,u),0,lerp(l.th.rotation.z,Z,u));l.kn.rotation.x=lerp(l.kn.rotation.x,-kn,u);
    _rQ2.copy(hips.quaternion).multiply(l.th.quaternion).multiply(l.kn.quaternion).invert().multiply(_qB.setFromEuler(_rE.set(suelta?0:talon,-g*(suelta?0.26:0.12)+_rG[i],0))); // planta en el suelo, punta algo afuera
    if(!suelta&&ag)l.to.rotation.x=lerp(l.to.rotation.x,-talon,u);
    l.an.quaternion.slerp(_rQ2,u);});
}
// Corriendo, el apoyo lo dice la fase del paso (K.paso) y lo que queda quieto es la punta del pie; caminando, lo dice la altura del tobillo.
// F.lock: dónde quedó la punta en el mundo · F.o: cuánto hay que correr el pie para que siga ahí (al despegar se desvanece)
function footIK(dt,hv,s=st,K=CUERPO){const {FL,player,hips,legL,legR}=K,S=K.sigPaso,sig=!!S&&S.on,R=sig?S:K.paso,ok=s.onGround&&hv>(sig?0.3:2.2)&&!s.sliding&&s.flipT<=0&&s.skidT<=0&&s.dashT<=0&&!s.wallTouch;
  if(!ok){for(const k of["L","R"]){FL[k].lock=null;FL[k].w=0;if(FL[k].o)FL[k].o.set(0,0,0);}return;}
  player.updateMatrixWorld(true);
  const Lm=31*V*0.9985,corre=sig||R&&R.on&&R.g>0.5;
  for(const [k,leg] of [["L",legL],["R",legR]]){const F=FL[k],o=F.o||(F.o=new THREE.Vector3());
    leg.an.getWorldPosition(_fT);leg.to.getWorldPosition(_fv);
    const contact=corre?R["f"+k]<R.dur&&!(sig&&(R.at>0.5?R.dur-R["f"+k]:R["f"+k])<R.talon*R.dur):_fT.y-player.position.y<4*V+0.07;
    if(contact){
      if(!F.lock)F.lock=_fv.clone().addScaledVector(o,F.f??1);
      F.w=Math.min(1,F.w+dt/0.03);
      o.x=F.lock.x-_fv.x;o.z=F.lock.z-_fv.z;o.y=corre?(player.position.y+3*V-_fv.y)*F.w:0;
      if(o.x*o.x+o.z*o.z>0.12){F.lock=null;F.w=0;} // quedó demasiado lejos (golpe, giro brusco): suelta
    }else{F.lock=null;F.w=0;}
    if(!F.lock)o.multiplyScalar(Math.exp(-28*dt));
    if(o.lengthSq()<1e-8)continue;
    // en el aire, lo que falta por soltar no se le suma a la pierna recogida: con el talón junto a la cadera la rodilla daba saltos de medio metro
    let f=F.f=1;if(!F.lock){leg.th.getWorldPosition(_fM);f=F.f=suave(clamp((_fM.distanceTo(_fT)/(31*V)-0.35)/0.4,0,1));if(f<=0)continue;}
    _fM.copy(_fv).addScaledVector(o,f);_fT.addScaledVector(o,f);
    for(let n=0;n<(sig||K.rumbo&&Math.abs(K.rumbo.e)*K.rumbo.w>0.1?3:1);n++){ // agachado, abrir la pierna también gira el pie: se corrige lo que eso corre la punta
      if(n){leg.an.getWorldPosition(_fT);leg.to.getWorldPosition(_fv);_fT.add(_fM).sub(_fv);}
      hips.worldToLocal(_fT);let dx=_fT.x-leg.th.position.x,dy=_fT.y-leg.th.position.y,dz=_fT.z-leg.th.position.z,dist=Math.hypot(dx,dy,dz);
      const dc=clamp(dist,0.12,Lm);
      if(dist>0.0001){const r=dc/dist;dx*=r;dy*=r;dz*=r;dist=dc;}
      const {X,Z,kn}=piernaIK(dx,dy,dz,dist,leg.th.rotation.x);
      const pitch0=leg.th.rotation.x+leg.kn.rotation.x+leg.an.rotation.x;
      leg.th.rotation.set(X,0,Z);leg.kn.rotation.x=-kn;leg.an.rotation.x=pitch0-(X-kn);}}}
