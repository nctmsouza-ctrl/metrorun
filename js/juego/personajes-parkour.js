/* Metrorunners · js/juego/personajes-parkour.js — la carrera propia del juego: lo que el peso del cuerpo hace al arrancar, doblar, frenar y caer corriendo.
   Se suma al paso de personajes-anim.js. Los números van por vocación en CONFIG.parkour; la que no tiene queda con la carrera de siempre.
   La cadera baja con R.baja, que el paso ya descuenta al apoyar: por eso el pie no patina ni se hunde aunque el cuerpo se agache.
   Solo dibujo: no cambia velocidad, salto ni red. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const PKC_=CONFIG.acciones.cae.corriendo;
// K.pk · E: números de su vocación · w: cuánto manda · arr: arranque 0 a 1 · dobla: -1 a 1 · tr: resorte del tronco (rad) · cae: resorte de la caída (m) · aire, vy: cómo venía
function parkourAnda(s,hv,dt,K){
  const E=CONFIG.parkour[K.voc];if(!E){K.pk=null;return;}
  const p=K.pk&&K.pk.E===E?K.pk:(K.pk={E,w:0,arr:0,dobla:0,tr:muelle(E.resorte,0.45),cae:muelle(15,0.62),aire:false,vy:0,entra:0,baja:0,corre:0,freno:0});
  const libre=!s.sliding&&!(s.flipT>0)&&!(s.dashT>0)&&s.trepa==null&&!s.inmovil&&!(K.caeW>0||K.reW>0),piso=s.onGround&&libre&&!(s.skidT>0),at=K.rumbo?K.rumbo.atW:0;
  const va=(n,a,v)=>{p[n]+=(a-p[n])*(1-Math.exp(-v*dt));};
  va("w",libre&&!(s.skidT>0)&&!s.sigilo&&!s.camina&&!s.pasea?1:0,14);va("corre",piso?clamp((hv-2.2)/2,0,1):0,14);
  va("arr",piso&&hv>0.8&&s.acc>3?clamp(s.acc/14,0,1)*Math.exp(-(s.runT||0)/E.arranque):0,s.acc>3?18:7);
  va("entra",hv>0.8?1:0,hv>0.8?16:30); // de quieto a inclinado en una décima, no de un cuadro a otro
  va("dobla",piso?clamp(s.turnV*hv*0.03,-0.5,0.5)*2:0,10);
  if(p.aire&&s.onGround&&libre){ // cae corriendo: recibe la pierna que venía adelante y el paso sigue desde ahí
    const g=clamp(-p.vy/11,0,1);muelleGolpe(p.cae,E.caida*g*(K.sinRueda?PKC_.sinRodar[0]:PKC_.caida));
    if(hv>3){const f=PASO0+(s.lead>0?0:Math.PI);s.phase+=vuelta(f-s.phase);s.pasoN=Math.floor((s.phase+1e-6-PASO0)/Math.PI);p.corre=1;}
  }
  p.aire=!s.onGround;if(!s.onGround)p.vy=s.vy;
  // el tronco va atrasado respecto de los pies: se echa adelante al acelerar, atrás al frenar, y se pasa un poco antes de asentarse
  const meta=piso?clamp(s.acc*0.011,-E.frena,0.2)*(1-1.6*at):0;p.tr.x-=meta;muelleAnda(p.tr,dt);p.tr.x+=meta;muelleAnda(p.cae,dt);
  const freno=piso?clamp(-s.acc/20,0,1)*clamp(hv/3,0,1):0;va("freno",freno,freno>p.freno?22:9);
  p.baja=p.w*clamp(E.bajaArranque*p.arr+E.bajaGiro*Math.abs(p.dobla)+E.bajaFreno*freno+Math.max(-0.02,p.cae.x),-0.02,K.sinRueda?PKC_.sinRodar[1]:PKC_.hondo);
}
// pasos por segundo: más cortos y seguidos al arrancar, más largos y con más vuelo en sprint
function parkourRitmo(om,hv,K){const p=K.pk;if(!p)return om;
  const m=suave((hv-P.runSpeed)/Math.max(0.5,P.sprintSpeed-P.runSpeed));return om*(1+p.w*(p.E.pasosArranque*p.arr-p.E.zancada*m));}
function parkourPose(s,hv,K){
  const p=K.pk,R=K.paso,TJ=K.TJ;if(!p||p.w<0.01)return;
  const E=p.E,g=p.corre*p.w,m=(R.on?R.m:0)*p.w,in_=E.inclina*g*(1-(K.rumbo?K.rumbo.atW:0))+0.3*p.arr*p.w+p.tr.x*p.w+PKC_.dobla*Math.max(0,p.cae.x)*p.w;
  const ya=-TJ.spRX-TJ.chRX,q=(ya+in_)*p.entra*(1-0.55*(R.lado||0)),mas=p.w*((q>0?E.tronco*Math.tanh(q/E.tronco):q)*g+ya*p.entra*(1-g)-ya); // p.w: agachándose o caminando no quita la inclinación de esa postura (el tronco quedaba tieso 0,3 s y saltaba) · con tope suave: ni el arranque más fuerte lo dobla en dos. De lado, más erguido: apunta
  TJ.hipsRX+=E.frena*0.9*p.freno*p.w*(1-(K.rumbo?K.rumbo.atW:0));TJ.spRX-=mas*0.5;TJ.chRX-=mas*0.5;TJ.hdRX+=mas*0.85; // la vista queda en el horizonte
  const k=1+(E.brazos*(0.6+0.4*m)+0.35*p.arr)*g;for(const n of ["shLX","shRX"])TJ[n]=-0.1+(TJ[n]+0.1)*k; // los brazos impulsan
  TJ.chRY*=1+E.hombros*g;TJ.hdRY-=TJ.chRY*E.hombros*0.4*g;
  const d=p.dobla*p.w;TJ.hipsRZ+=d*E.ladea+s.bank*0.45*((ACTITUD[K.voc]?.cad??1)-1)*p.w;TJ.chRY+=d*0.22;TJ.hdRY+=d*0.2; // dobla con todo el cuerpo: los pies quedan por fuera y el hombro entra primero
  const c=Math.max(0,p.cae.x)*p.w*6;TJ.shLZ-=0.35*c;TJ.shRZ+=0.35*c;
}
// entre la carrera y quedarse quieto no hay pie clavado: si la punta queda bajo el suelo, el tobillo la levanta, y lo que falte lo sube el cuerpo
const _pkV=new THREE.Vector3();
function parkourSuelo(s,K){
  const p=K.pk,R=K.paso;if(!p||p.w<0.01||!s.onGround||K.sigW>0.5||K.repOk&&K.rep)return;
  if(K.des&&!K.des.on&&K.des.sale>0)return deslizaPisa(K); // recién se para de una barrida: personajes-desliza.js
  const w=p.w*(1-(R.on?suave((R.g-0.5)*2):0)),piso=K.player.position.y+3*V;
  K.player.updateMatrixWorld(true);let falta=0;
  for(const [n,l] of [["L",K.legL],["R",K.legR]]){
    const f=piso-l.to.getWorldPosition(_pkV).y,aire=R.on&&R["f"+n]>R.dur?p.w:w;if(f<=0)continue; // corriendo, el pie apoyado ya lo clava footIK; el que va por el aire con la cadera baja, no
    const alza=Math.min(0.9,f/(5*V));l.an.rotation.x+=alza*aire;falta=Math.max(falta,f-5*V*Math.sin(alza));}
  K.hips.position.y+=falta*w;
}
