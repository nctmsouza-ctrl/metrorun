/* Metrorunners · js/juego/retroceso.js — el retroceso: cuánto patea cada arma, cómo sube y vuelve la mira, cómo se abre el tiro y cómo se mueve el arma en las manos.
   Nada se elige arma por arma: sale de CONFIG.retroceso (cartucho, peso y mecanismo). Con la bala y la pólvora se calcula el impulso, y con el peso, la energía con que el arma golpea.
   - La mira (cam.pitch, cam.yaw) sube de verdad y vuelve sola. RT.sube y RT.lado llevan la cuenta de lo que el arma movió y aún no vuelve: lo que el jugador corrige con
     la mano se descuenta de ahí, así la vuelta nunca pelea con él, y cuando la cuenta llega a cero no queda deriva.
   - Lo demás (arma, hombro, cabeceo, respiración) son resortes que solo se dibujan. Se resuelven con la fórmula exacta, no por pasos: dan lo mismo a 30, 60 o 144 cuadros por segundo.
   Es local: no viaja por la red ni cambia lo que revisa el servidor. Los movimientos de corredera, bombeo y cerrojo están en armas-piezas.js; los de la recarga, en armas-recarga.js.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa (va después de armas.js). */
"use strict";
const RCFG=CONFIG.retroceso;
/* datos de cada arma que dispara, calculados una vez. E: energía de retroceso (J) · mira: lo que sube la mira (rad) · atras, alza: retroceso y levante del arma en las manos (m, rad) ·
   w: rapidez del resorte (las pesadas vuelven más lento) · vuelve: rapidez con que baja la mira (1/s) · flor: lo que abre el tiro cada disparo (rad) */
const RDATO={};
for(const id in ARMAS){
  const a=ARMAS[id],c=RCFG.cartuchos[a.mun];if(!c)continue;
  const s=RCFG.mecanismos[RCFG.armas[id]]||RCFG.mecanismos.gas,I=(c[0]*c[1]+c[2]*RCFG.gases)/1000,E=I*I/(2*a.peso),r=Math.sqrt(E),mano=a.ranura==="secundaria"?RCFG.sinCulata:1;
  RDATO[id]={I,E,mira:RCFG.mira*Math.pow(E,RCFG.curva)*s.pega,atras:Math.min(RCFG.arma.atras*r*s.pega,0.14),alza:Math.min(RCFG.arma.alza*r*s.pega*mano,0.3),cuerpo:Math.min(RCFG.arma.cuerpo*r*s.pega*(mano>1?0.6:1),0.16),
    w:28/Math.pow(a.peso,0.35),vuelve:RCFG.vuelve/(1+0.16*r),flor:RCFG.abre.tiro*r,cuerda:!!s.cuerda,espera:Math.max(0.07,Math.min(a.cad,0.16)+0.02)};
  a.retro=RDATO[id].mira; // lo usan la llamarada y el humo para su tamaño
}
/* resorte amortiguado: solución exacta, dos pasos de 8 ms dan lo mismo que uno de 16 */
const muelle=(w,z)=>({x:0,v:0,w,z});
function muelleAnda(m,dt){
  const a=m.z*m.w,wd=m.w*Math.sqrt(1-m.z*m.z),e=Math.exp(-a*dt),c=Math.cos(wd*dt),n=Math.sin(wd*dt)/wd,x=m.x,v=m.v;
  m.x=e*(x*(c+a*n)+v*n);m.v=e*(v*(c-a*n)-x*m.w*m.w*n);
  if(Math.abs(m.x)<1e-6&&Math.abs(m.v)<1e-5)m.x=m.v=0;
}
// golpe que, desde quieto, lleva el resorte justo hasta "alto"
const muelleGolpe=(m,alto)=>{m.v+=alto*m.w*Math.exp(m.z/Math.sqrt(1-m.z*m.z)*Math.acos(m.z));};

const RT={
  sube:0,lado:0,       // cuánto tiene corrida la mira por el arma y todavía no vuelve (rad)
  faltaP:0,faltaY:0,   // parte del último golpe que aún no llega a la mira: sube en unos 40 ms, no de un salto
  espera:0,vuelve:8,ultP:NaN,ultY:NaN,
  flor:0,              // cuánto se ha abierto el tiro por disparar seguido (rad)
  racha:0,desde:9,id:"",// disparos seguidos · s desde el último
  fase:0,fatiga:0,corre:0,rodar:0,caida:0,enAire:false, // respiración, cansancio, arma baja al correr, vaivén de los pasos
  lagX:0,lagY:0,
  z:muelle(18,0.58),rx:muelle(18,0.55),ry:muelle(16,0.5),rz:muelle(15,0.5),y:muelle(13,0.5), // el arma en las manos
  zumba:muelle(88,0.07),                                   // cuerda de la ballesta
  cx:muelle(17,0.62),cr:muelle(14,0.5),cz:muelle(15,0.7),  // cabeceo, ladeo y empujón de la cámara (solo dibujo)
  cuerpo:muelle(14,0.6),tp:muelle(18,0.58)                 // hombro y tronco; arma en tercera persona
};
const RT_MUELLES=["z","rx","ry","rz","y","zumba","cx","cr","cz","cuerpo","tp"].map(k=>RT[k]);
function retroLimpia(){
  for(const m of RT_MUELLES)m.x=m.v=0;
  Object.assign(RT,{sube:0,lado:0,faltaP:0,faltaY:0,espera:0,ultP:NaN,ultY:NaN,flor:0,racha:0,desde:9,fatiga:0,corre:0,lagX:0,lagY:0,caida:0,enAire:false});
}
// menos retroceso para quien conoce el arma: la Médica con el fusil
const retroMano=(id,a)=>{const k=RCFG.afin[id];return(k&&esAfin(a)?k:1)*(a.patea||1);}; // patea: la culata forrada (taller.js)

/* ---- un disparo ---- */
const _SINP=[0];
function retroTiro(id,a,fuerza=1){
  if(SIN_DIBUJO)return;
  const d=RDATO[id];if(!d)return;
  const mano=retroMano(id,a),firme=(1-RCFG.alApuntar*AR.ap)*(st.sigilo?1-RCFG.agachado:1),azar=()=>Math.random()-0.5;
  RT.racha=RT.desde<a.cad+0.22?RT.racha+1:0;RT.desde=0;RT.id=id;
  RT.espera=d.espera;RT.vuelve=d.vuelve*(AR.mira?0.75:1);
  // la mira: en ráfaga larga sube menos por disparo; hacia los lados sigue el patrón del arma (CONFIG.retroceso.patron), con un poco de azar
  const n=RT.racha,golpe=d.mira*mano*firme*RCFG.camara*(d.cuerda?fuerza:1),Q=RCFG.patron[id]||_SINP,m=Q.length>>1,va=Q[n<Q.length?n:m+(n-m)%(Q.length-m)];
  RT.faltaP+=golpe/(1+n*RCFG.rafaga);
  RT.faltaY+=golpe*RCFG.lado*(va+0.35*azar());
  RT.flor=Math.min(RCFG.abre.tope,RT.flor+d.flor*mano);
  // el arma: golpe seco contra el hombro, la boca sube y todo vuelve con el resorte de su peso
  const M=RCFG.modelo,k=mano*lerp(RCFG.vista[id]||1,1,0.7*AR.ap)*(1-0.35*AR.ap)*(st.sigilo?1-RCFG.agachado:1);
  for(const q of [RT.z,RT.rx,RT.tp])q.w=d.w;RT.ry.w=d.w*0.9;RT.rz.w=d.w*0.8;
  if(d.cuerda){ // sin pólvora: el arma se va un poco hacia adelante y la cuerda la deja vibrando
    const q=fuerza*M*k;muelleGolpe(RT.z,-0.016*q);muelleGolpe(RT.rx,-0.03*q);RT.z.x-=0.016*q*RCFG.arma.seco;RT.rx.x-=0.03*q*RCFG.arma.seco;muelleGolpe(RT.zumba,0.005*fuerza*M);muelleGolpe(RT.tp,0.22*fuerza*M);muelleGolpe(RT.cx,0.0022*fuerza*RCFG.camara);return;
  }
  const alza=d.alza*k*M*lerp(1,RCFG.arma.apuntando,AR.ap);
  muelleGolpe(RT.z,d.atras*k*M);muelleGolpe(RT.rx,alza);
  RT.z.x+=d.atras*k*M*RCFG.arma.seco;RT.rx.x+=alza*RCFG.arma.seco;
  const agacha=d.atras*k*M*RCFG.arma.agacha*AR.ap*Math.min(1,a.cad/0.3);muelleGolpe(RT.y,-agacha);RT.y.x-=agacha*RCFG.arma.seco; // en ráfaga baja menos: si no, se iba sumando y la mira quedaba corrida // el golpe se ve en el mismo cuadro que la llamarada
  muelleGolpe(RT.ry,d.alza*k*M*0.45*azar());muelleGolpe(RT.rz,d.alza*k*M*(0.3*azar()-0.14));
  muelleGolpe(RT.tp,Math.min(2.3,d.atras*34)*mano*M);muelleGolpe(RT.cuerpo,d.cuerpo*mano*M);
  // la cabeza acusa el golpe: cabeceo, ladeo y un paso atrás de la vista, todo suave
  const C=RCFG.camara*mano*firme;
  muelleGolpe(RT.cx,d.mira*0.3*C*(RCFG.vista[id]||1));muelleGolpe(RT.cr,d.mira*0.42*C*(azar()>0?1:-1));muelleGolpe(RT.cz,Math.min(0.05,d.atras*0.4)*C);
}
// cuerpo a cuerpo: el brazo arrastra la vista al cruzar, y al pegar el golpe rebota en la mano según lo que pesa el arma
function retroGolpe(a){
  const q=AR.tipo,G=RCFG.golpe,k=Math.sqrt(a.peso)*RCFG.camara*(q?.pesa||1)*(FP?1:G.tercera),l=q?q.lado:-1; // se ladea hacia donde va el brazo; el remate y la punta cabecean
  muelleGolpe(RT.cr,-l*G.ladea*k);muelleGolpe(RT.cx,-(l?G.cabecea*0.4:G.cabecea)*k);
}
function retroPega(a,seco){
  const k=Math.sqrt(a.peso)*(seco?0.6:1);
  muelleGolpe(RT.z,0.022*k*RCFG.modelo);muelleGolpe(RT.rx,0.07*k*RCFG.modelo);muelleGolpe(RT.cx,0.0075*k*RCFG.camara);muelleGolpe(RT.cr,-0.005*k*RCFG.camara);muelleGolpe(RT.cuerpo,0.018*k*RCFG.modelo);
}
const retroLanza=()=>{muelleGolpe(RT.cx,-0.006*RCFG.camara);muelleGolpe(RT.cr,0.005*RCFG.camara);}; // el cuerpo acompaña el lanzamiento

/* ---- lo que abre el tiro (lo suma dispersion, en armas.js) ---- */
const retroAbre=()=>RT.flor*RCFG.dispersion*(1-RCFG.abre.apuntando*AR.ap);

/* ---- cada cuadro ---- */
const _rAng=d=>{while(d>Math.PI)d-=6.2831853;while(d<-Math.PI)d+=6.2831853;return d;};
function retroAnda(dt){
  if(SIN_DIBUJO)return; // el servidor no tiene cámara ni mira propia
  // lo que movió el jugador desde el cuadro anterior: si fue en contra del arma, ya pagó esa parte y no hay que devolverla
  if(Number.isFinite(RT.ultP)){
    const dp=cam.pitch-RT.ultP,dy=_rAng(cam.yaw-RT.ultY);
    if(dp>0)RT.sube=Math.max(0,RT.sube-dp);
    if(dy*RT.lado<0)RT.lado=Math.sign(RT.lado)*Math.max(0,Math.abs(RT.lado)-Math.abs(dy));
  }
  const s0=RT.sube,l0=RT.lado;
  for(let t=dt;t>1e-9;){
    let h=Math.min(t,1/240);if(RT.espera>1e-9)h=Math.min(h,RT.espera);t-=h; // corta justo donde termina la espera
    const u=1-Math.exp(-h/RCFG.subida),p=RT.faltaP*u,y=RT.faltaY*u;
    RT.faltaP-=p;RT.faltaY-=y;
    if(RT.espera>1e-9)RT.espera-=h;else{const q=Math.exp(-RT.vuelve*h);RT.sube*=q;RT.lado*=q;}
    RT.sube+=p;RT.lado+=y;
  }
  if(RT.sube<1e-5&&RT.faltaP<1e-5&&RT.espera<=0){RT.sube=RT.faltaP=0;}
  if(Math.abs(RT.lado)<1e-5&&Math.abs(RT.faltaY)<1e-5&&RT.espera<=0){RT.lado=RT.faltaY=0;}
  const quiere=cam.pitch-(RT.sube-s0);cam.pitch=clamp(quiere,PMIN(),PMAX());
  if(cam.pitch>quiere)RT.sube=Math.max(0,RT.sube-(cam.pitch-quiere)); // ya miraba al cielo: lo que no subió tampoco baja
  cam.yaw+=RT.lado-l0;
  // mira cerrándose de nuevo
  RT.desde+=dt;if(RT.flor>0){RT.flor*=Math.exp(-RCFG.abre.cierra*dt);if(RT.flor<1e-5)RT.flor=0;}
  retroVaiven(dt);
  RT.ultP=cam.pitch;RT.ultY=cam.yaw;
}
// respiración, pasos, giros y caídas: todo se dibuja encima, nunca se acumula en la mira
function retroVaiven(dt){
  for(const m of RT_MUELLES)muelleAnda(m,dt);
  const hv=Math.hypot(st.vx,st.vz),B=RCFG.vaiven,k=v=>1-Math.exp(-v*dt);
  RT.fase+=dt*(1.35+1.1*RT.fatiga);
  if(st.onGround&&hv>2.6&&st.omS){const d=_rAng(st.phase-PASO0-0.5-RT.rodar);RT.rodar+=dt*st.omS+d*k(5);} // corriendo, el arma va al compás de los pies
  else RT.rodar+=dt*(st.onGround?(2.2+hv*0.95):1.2);
  RT.fatiga=clamp(RT.fatiga+(st.sprinting?dt/B.cansa:-dt/B.descansa),0,1);
  // corriendo fuerte el arma baja y se cruza; al disparar, apuntar o recargar vuelve al frente de inmediato
  const a=armaInfo(),baja=hv>P.runSpeed*0.95&&st.sprinting&&a.ranura!=="cuerpo"&&!a.lanza&&!AR.rec&&AR.ap<0.05&&RT.desde>0.6&&!AR.apretado&&st.aimT<=0?1:0;
  RT.corre+=(baja-RT.corre)*k(baja?7:20);
  // el arma llega un poco tarde a los giros de la vista
  if(dt>0&&Number.isFinite(RT.ultY)){
    const gy=clamp(_rAng(cam.yaw-RT.ultY)/dt,-6,6),gp=clamp((cam.pitch-RT.ultP)/dt,-5,5),f=B.giro*(1-0.75*AR.ap)*RCFG.balanceo;
    RT.lagX+=(gy*f-RT.lagX)*k(11);RT.lagY+=(gp*f-RT.lagY)*k(11);
  }
  // al caer, el arma se hunde y vuelve
  if(st.onGround&&RT.enAire&&RT.caida<-3)muelleGolpe(RT.y,-Math.min(0.075,-RT.caida*B.caer)*RCFG.balanceo);
  RT.enAire=!st.onGround;RT.caida=st.onGround?0:st.vy;
}
// respiración al apuntar (rad, vertical y horizontal): con mira telescópica se nota más; cansado o en movimiento, peor
const _resp=[0,0];
function retroRespira(){
  const R=RCFG.respira,hv=Math.hypot(st.vx,st.vz),f=RT.fase,A=AR.ap*(AR.mira?R.conMira:R.sinMira)*(1+R.cansado*RT.fatiga)*(1+Math.min(1,hv/P.runSpeed)*R.andando)*R.fuerza;
  _resp[0]=A*(Math.sin(f)+0.32*Math.sin(2.3*f+1));_resp[1]=A*0.62*(Math.sin(0.53*f+0.7)+0.3*Math.sin(1.7*f));
  return _resp;
}
// al final de updCamera: respiración y golpe de cabeza sobre la cámara ya puesta
function retroCamara(){
  const r=retroRespira(),mira=AR.mira?0.5:1;
  camera.rotateX(r[0]+RT.cx.x*mira);camera.rotateY(r[1]);camera.rotateZ(RT.cr.x*mira);
  if(FP||AR.mira)camera.translateZ(RT.cz.x*(AR.mira?0.3:1));
}
/* el arma en primera persona, encima del lugar que ya le dio updFpArma. a: cuánto se apunta · hv: rapidez */
function retroVista(g,a,hv,larga){
  const q=(1-0.82*a)*RCFG.balanceo,am=Math.min(hv,11)/11,f=RT.rodar,c=RT.corre,paso=st.onGround&&!st.sliding?am:am*0.25;
  // pasos: un ocho; quieto, apenas respira
  g.position.x+=(Math.sin(f)*0.0135*paso+Math.sin(RT.fase*0.6)*0.0016)*q+clamp(RT.lagX,-0.035,0.035);
  g.position.y+=(-Math.abs(Math.cos(f))*0.0145*paso+Math.sin(RT.fase)*0.0022)*q+clamp(RT.lagY,-0.03,0.03)+RT.y.x+RT.zumba.x*0.5;
  g.position.z+=RT.z.x;
  g.rotation.x+=RT.rx.x+RT.lagY*0.9+Math.sin(f*2)*0.011*paso*q+RT.zumba.x*1.6+RT.y.x*0.7;
  g.rotation.y+=RT.ry.x-RT.lagX*1.5+Math.sin(f)*0.012*paso*q;
  g.rotation.z+=RT.rz.x+RT.zumba.x*2+Math.sin(f)*0.02*paso*q-RT.lagX*0.8;
  cargaVista(g,q);
  if(c>0.001){g.position.x-=(larga?0.05:0.01)*c;g.position.y-=(larga?0.035:0.05)*c;g.rotation.x-=(larga?0.2:0.34)*c;g.rotation.y+=(larga?0.62:0.2)*c;}
}
// tercera persona: el hombro derecho se va atrás y el tronco cede; la cabeza se queda mirando al frente. Va entre la postura del cuerpo y la del arma
function retroCuerpo(K){
  const h=RT.cuerpo.x;if(Math.abs(h)<1e-4)return;
  K.chest.rotation.x+=h*0.55;K.chest.rotation.y-=h*0.9;K.spine.rotation.x+=h*0.3;
  if(K.head){K.head.rotation.x-=h*0.45;K.head.rotation.y+=h*0.8;}
}
