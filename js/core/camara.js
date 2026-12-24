/* Metrorunners · js/core/camara.js — animación del jugador, cámara y efectos de ambiente.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= Animación y cámara ================= */
function dogPose(dt,hv){
  const s=st,dx=dog.position.x-dg.px,dz=dog.position.z-dg.pz;dg.px=dog.position.x;dg.pz=dog.position.z;
  const raw=Math.min(Math.hypot(dx,dz)/Math.max(dt,0.001),40);dg.sp+=(raw-dg.sp)*Math.min(1,12*dt);const sp=dg.sp;dg.t+=dt;
  const wr=a=>{while(a>Math.PI)a-=6.283;while(a<-Math.PI)a+=6.283;return a;};
  if(!charge){let ty=dog.rotation.y;if(sp>0.7)ty=Math.atan2(-dx,-dz);else ty=Math.atan2(-(s.x-dog.position.x),-(s.z-dog.position.z));
    const d=wr(ty-dog.rotation.y);dog.rotation.y+=d*Math.min(1,(sp>0.7?12:3)*dt);}
  dg.yr+=(wr(dog.rotation.y-dg.pyaw)/Math.max(dt,0.001)-dg.yr)*Math.min(1,10*dt);dg.pyaw=dog.rotation.y;
  if(sp<0.5&&hv<0.8)dg.idle+=dt;else dg.idle=0;dg.sit+=((dg.idle>2.5?1:0)-dg.sit)*Math.min(1,4*dt);
  const a=clamp(sp/9,0,1.4),g=clamp((sp-5)/3,0,1),mv=sp>0.6?1:0;
  if(mv)dg.ph+=dt*(6+sp*2);
  const air=!dg.grounded&&!charge,sit=dg.sit,ph=dg.ph;
  const P4=[ph,ph+lerp(Math.PI,0.3,g),ph+lerp(Math.PI,2.83,g),ph+lerp(0,3.13,g)];
  const k=Math.min(1,16*dt);
  dL.forEach((l,i)=>{const front=i<2,p=P4[i];let up,lo;
    if(air){up=front?0.7:-0.5;lo=front?-0.5:-1.0;}
    else if(mv){const amp=0.3+0.55*a;up=(front?-0.05:0.25)+amp*Math.sin(p);lo=-((front?0.15:0.5)+(0.2+0.9*a)*Math.max(0,Math.cos(p)));}
    else{up=front?0:0.18;lo=front?0:-0.4;}
    if(sit>0&&!front){up=lerp(up,1.15,sit);lo=lerp(lo,-1.8,sit);}else if(sit>0){up=lerp(up,-0.3,sit);}
    l.up.rotation.x+=(up-l.up.rotation.x)*k;l.lo.rotation.x+=(lo-l.lo.rotation.x)*k;});
  const bob=mv&&!air?0.035*a*Math.abs(Math.sin(ph*(g>0.5?1:2)+0.4)):0;
  dB.position.y+=(bob-0.07*sit+(Math.sin(dg.t*2.2)*0.004)-dB.position.y)*Math.min(1,18*dt);
  const pitch=(mv&&!air?0.07*g*Math.sin(ph+0.6):0)+(air?clamp(-dg.vy*0.05,-0.3,0.3):0)+0.38*sit-0.05*a;
  dB.rotation.x+=(pitch-dB.rotation.x)*Math.min(1,14*dt);
  dB.rotation.z+=(clamp(-dg.yr*sp*0.012,-0.35,0.35)-dB.rotation.z)*Math.min(1,10*dt);
  dHeadG.rotation.x+=((-pitch*0.6)+(mv?0.05*Math.sin(ph*2):0)-0.1*a-dHeadG.rotation.x)*Math.min(1,12*dt);
  dHeadG.rotation.y+=((sp<0.6?0.45*Math.sin(dg.t*0.7):0)-dHeadG.rotation.y)*Math.min(1,5*dt);
  dTailG.rotation.x+=((-0.7+0.45*a-0.2*sit)-dTailG.rotation.x)*Math.min(1,8*dt);
  dTailG.rotation.y=Math.sin(dg.t*(sp<0.6?8:5+sp*0.4))*(sp<0.6?0.6:0.25);
  if(!charge&&dg.grounded&&sp>7&&Math.random()<0.1)puff(dog.position.x,dog.position.y+0.03,dog.position.z,1,0xa39b8c,0.6,0.7);
}
// pegado a un muro, el cuerpo gira hacia él. En red lo hace redPaso
function miraMuro(s,dt){if(s.wallTouch&&!s.onGround&&!enRed)s.face+=giroCorto(Math.atan2(s.wallNx,s.wallNz)-s.face)*Math.min(1,12*dt);}
// mueve un cuerpo según el estado "s" de su jugador, en la posición ya suavizada "pos". propio: el de este PC (suena y respeta la 1.ª persona)
function animarCuerpo(s,K,dt,inp,pos,propio){
  const hv=Math.hypot(s.vx,s.vz),player=K.player;K.animT+=dt;
  if(propio){s.sqv+=(1-s.sq)*180*dt;s.sqv*=Math.max(0,1-14*dt);s.sq+=s.sqv*dt;} // el de los demás llega desde el servidor
  s.lentoT=hv>0.3&&hv<(s.pasea?2.7:2.4)&&Math.abs(s.acc)<4&&!s.sliding?(s.lentoT||0)+dt:0;s.pasea=s.lentoT>0.1; // sostiene un paso lento sin haberlo pedido (la gente, alguien muy cargado): camina, no trota despacio
  const lento=(s.sigilo||s.camina||s.pasea)&&hv<3.4;
  if(hv>(lento?0.25:0.8)&&!s.sliding){
    const om=lento?ritmoSigilo(hv,K):parkourRitmo(ritmoPaso(hv,s.acc),hv,K);s.omS=(s.omS||om)+(om-(s.omS||om))*Math.min(1,16*dt);s.phase+=dt*s.omS;
    const paso=Math.floor((s.phase-PASO0)/Math.PI); // cada media vuelta apoya un pie
    const agua=paso!==s.pasoN&&s.pasoN!==undefined&&s.onGround&&hv>0.5&&charcoPisa(s,hv,paso);
    if(paso!==s.pasoN&&s.pasoN!==undefined&&!lento&&hv>3&&s.onGround&&s.flipT<=0&&s.skidT<=0){
      const vv=clamp(hv/9,0.3,1);
      if(propio){CARR.pisa=vv;CARR.lado=paso&1?1:-1;}
      if(propio)sfx("step",{v:vv,sprint:suave((hv-P.runSpeed)/Math.max(0.5,P.sprintSpeed-P.runSpeed)),indoor:inInt,metal:typeof escenas!=="undefined"&&escenas?.current==="metro-pm01"});
      if(!agua)puff(s.x,s.y+0.03,s.z,Math.round(1+2*vv)+(Math.abs(s.acc)>12?3:0),Math.abs(s.acc)>12?0xa39b8c:0xa39b8c,
      1.1+vv,0.5);
    }
    else if(propio&&lento&&s.onGround&&paso!==s.pasoN&&s.pasoN!==undefined&&hv>0.8)sfx("step",{v:0.3,suave:(s.sigilo?CONFIG.sigilo:CONFIG.sigilo.camina).sonido,indoor:inInt}); // sin polvo
    s.pasoN=paso;}
  if(!(propio&&FPC.on))miraMuro(s,dt);
  {let df=s.face-s.pface;
  while(df>Math.PI)df-=6.283;
  while(df<-Math.PI)df+=6.283;
  s.pface=s.face;
  s.turnV+=(df/Math.max(dt,0.001)-s.turnV)*Math.min(1,10*dt);
  s.acc+=((hv-s.phv)/Math.max(dt,0.001)-s.acc)*Math.min(1,9*dt);s.phv=hv;
  const tb=s.onGround?clamp(-s.turnV*hv*0.03,-0.5,0.5):0;s.bank+=(tb-s.bank)*Math.min(1,12*dt);}
  player.position.set(pos.x,pos.y,pos.z);player.rotation.y=s.face;player.scale.setScalar(K.alto||1);
  {const hasIn=Math.hypot(inp.ix,inp.iz)>0.1;
  if(hv>3.2&&s.onGround&&hasIn)s.runT=(s.runT||0)+dt;
  else if(hv<2.5)s.runT=0;
  else if(!hasIn)s.runT=Math.max(0,(s.runT||0)-dt*1.5);
   if(Math.abs(s.cutS||0)>1.1)s.runT=Math.max(0,(s.runT||0)-dt*0.9);} // frenar o cortar fuerte reinicia la fase de arranque
  if(ragCuerpo(s,hv,dt,K,pos)){trajeFisica(K,dt);return;}
  caidoCuerpo(s,hv,dt,K);rumboPies(s,hv,dt,K);parkourAnda(s,hv,dt,K);reposoAntes(dt,hv,s,K,reposoFrena(s,hv,inp,propio));golpeAnda(s,dt,K,propio);poseCharacter(s,hv,dt,inp,K);golpePone(s,K);pasoRumbo(K);pieReposo(dt,s,K);if(propio){retroCuerpo(K);conBombeo(()=>poseArma(s,hv,dt,K));gestoManos(K,false);}else poseArma(s,hv,dt,K);footIK(dt,hv,s,K);parkourSuelo(s,K);ragVuelve(K,dt);trajeFisica(K,dt);
}
function animate(dt,inp){
  const s=st,hv=Math.hypot(s.vx,s.vz);
  CUERPO.rea=reanimaA(red.id);CUERPO.ayuda=auxilioDe(red.id);
  // en primera persona el tronco va con la vista, no con la marcha: se le presta el giro a s.face y s.pface (así el ladeo de la cámara sigue siendo el de la marcha) y se devuelve
  {const y=fpAntes(dt),mio=y!==null;if(FPC.on)miraMuro(s,dt);const f2=s.face;if(mio){s.pface+=y-f2;s.face=y;}
  animarCuerpo(s,CUERPO,dt,inp,IP,true);if(mio)s.face=s.pface=f2;}
  ARMAS3D.tensar(CUERPO.armaG,AR.tens,armaCargada()>0);
  player.visible=true;fpDespues(dt);lucesSiguen();
  // perro
  dog.visible=prog.voc==="veterinario"; // el perro es solo suyo
  if(charge&&!paused){const e=charge.e;
  const tx=charge.ph===0?e.x:st.x,tz=charge.ph===0?e.z:st.z;
  let dx=tx-dog.position.x,dz=tz-dog.position.z;
  const d=Math.hypot(dx,dz)||1;
  const spd=charge.ph===0?34:20;
    dog.position.x+=dx/d*Math.min(d,spd*dt);
    dog.position.z+=dz/d*Math.min(d,spd*dt);
    dog.position.y+=((charge.ph===0?e.y:st.y)-dog.position.y)*Math.min(1,12*dt);
    dog.rotation.y=Math.atan2(-dx,-dz);
    if(charge.ph===0&&d<1.3){
      hitEnemy(e,HAB.veterinario.tactica.dano*dmgMul(),dx,dz,10,1.3);
      puff(dog.position.x,dog.position.y+0.5,dog.position.z,16,0xffe14a,5,3);
      sfx("hit",{boss:e.isBoss});
      charge.ph=1;
    }
    else if(charge.ph===1&&d<1.8)charge=null;
    charge&&(charge.t+=dt);if(charge&&charge.t>4)charge=null;
  }else{const fw=Math.sin(s.face),fz=Math.cos(s.face);const G=perroGuia(),tx=G?G[0]:s.x+fw*1.7+Math.cos(s.face)*0.9,tz=G?G[1]:s.z+fz*1.7-Math.sin(s.face)*0.9;
    dg.vx+=((tx-dog.position.x)*220-dg.vx*26)*dt;dg.vz+=((tz-dog.position.z)*220-dg.vz*26)*dt;
    const dsp0=Math.hypot(dg.vx,dg.vz),mx=Math.max(8,hv*1.3+6);if(dsp0>mx){dg.vx*=mx/dsp0;dg.vz*=mx/dsp0;}
    dog.position.x+=dg.vx*dt;dog.position.z+=dg.vz*dt;
    if(s.onGround)dg.gY=s.y;const pa=!s.onGround;if(pa&&!dg.pAir&&s.vy>6)dg.hop=0.1;dg.pAir=pa;
    if(dg.hop>0){dg.hop-=dt;if(dg.hop<=0&&dg.grounded){dg.vy=5.4;dg.grounded=false;}}
    if(dg.grounded){const dy=dg.gY-dog.position.y;dog.position.y+=dy*(1-Math.exp(-12*dt));if(dy<-0.15){dg.grounded=false;dg.vy=0;}}
    else{
      dg.vy-=28*dt;
      dog.position.y+=dg.vy*dt;
      if(dog.position.y<=dg.gY&&dg.vy<=0){
        dog.position.y=dg.gY;
        dg.vy=0;
        dg.grounded=true;
        puff(dog.position.x,dog.position.y+0.05,dog.position.z,3,0xa39b8c,1.2,0.6);
      }
    }
  }
  dogPose(dt,hv);
  if(s.onGround&&!s.sliding&&hv>7&&Math.random()<0.12)puff(s.x,s.y+0.03,s.z,1,0xa39b8c,0.8,0.8);
}
let FP=false,fpG=true,fpVy=0,fpDip=0,fpEye=1.48,fpRoll=0;const PMIN=()=>FP?-1.45:-0.3,PMAX=()=>FP?1.45:1.25;
// arma en primera persona: el mismo modelo que lleva el cuerpo (personajes-armas.js), pegado a la cámara
const fpArma={g:null,id:""};
function updFpArma(dt,hv){
  const cine=introCine(),ver=FP&&!AR.mira&&!CUERPO.bulto&&!cine; // en la cinemática se ve el cuerpo entero: los brazos de la vista sobran
  if(fpArma.id!==AR.id+prog.voc){
    if(fpArma.g)camera.remove(fpArma.g);
    fpArma.id=AR.id+prog.voc;fpArma.g=ARMAS3D.malla(AR.id);fpArma.manos=ARMAS3D.manos(AR.id,prog.voc);fpArma.g.add(fpArma.manos);fpArma.g.children.forEach(m=>{m.castShadow=false;});camera.add(fpArma.g);
  }
  const g=fpArma.g,I=ARMAS3D.INFO[AR.id],F=ARMAS3D.agarre(AR.id).fp;
  g.visible=ver;if(!ver){agarreFP(g,AR.id,prog.voc,false,dt,0,0,0);poseBultoFP(AVZ.enManos?.fp,FP&&!!CUERPO.bulto&&!cine,hv,dt);return;}
  const a=AR.ap,r=RV.v,mi=I.mira||F,E=RV.est||REC_.voc.otra; // E: cada vocación recarga a su manera
  g.position.set(lerp(F[0],mi[0],a),lerp(F[1],mi[1],a)-r*(0.015-E.alza),F[2]-0.04*a);
  g.rotation.set(r*0.3+RV.sale*0.3,(1-a)*F[3]+r*0.28,F[4]*(1-a)+(I.tipo==="arco"?0:-r*0.5*E.ladeo)-RV.sale); // al recargar el arma se levanta y se ladea para mostrar por dónde carga
  if(I.tipo==="golpe")golpeFP(g,dt); // el fierro en alto, y cada golpe cruza la pantalla a su manera (cuerpo-cuerpo.js)
  {const u=(1-a)*suave((cam.pitch-0.7)/0.6);g.position.y+=CONFIG.primera.cuerpo.alzaArma*u;g.rotation.x+=CONFIG.primera.cuerpo.ladeaArma*(1-a)*suave((cam.pitch-0.95)/0.4);if(I.tipo==="arco")g.rotation.z-=0.95*u;} // mirando a los pies, el arma se levanta para no meterse en la guata, y el arco se acuesta
  gestoArma(g); // curándose, el arma se aparta (js/juego/gestos.js)
  retroVista(g,a,hv,I.tipo==="dos"); // retroceso, respiración, pasos y giros (js/juego/retroceso.js)
  ARMAS3D.tensar(g,AR.tens,armaCargada()>0);
  // los brazos del personaje con las manos puestas en el arma (personajes-agarre.js); sin modelo de agarre quedan las manos sueltas de antes
  g.updateMatrix();fpArma.manos.visible=!conBombeo(()=>agarreFP(g,AR.id,prog.voc,true,dt,AR.tens,AR.rec?clamp(AR.rec.t/AR.rec.dur,0.001,1):0,Math.max(AR.golpeT,AR.carga),a));manoCerrojo(g);gestoManos(fpBrazos.K,true);
}
scene.add(camera);
function setFP(v){
  FP=v;
  cam.pitch=clamp(cam.pitch,PMIN(),PMAX());
  try{localStorage.setItem("cv_fp",v?"1":"0");
  }catch(e){}
}
try{if(localStorage.getItem("cv_fp")==="1")setTimeout(()=>setFP(true),0);}catch(e){}
// inInt: bajo techo dentro de un recinto · camInt: lo mismo suavizado rápido (cámara) · luzInt: suavizado lento (luz, exposición y brillo: sin saltos al entrar o salir)
let inInt=false,camInt=0,luzInt=0;
const _QT=[];
// ¿hay losa o techo del recinto sobre la cabeza? Los recintos (INTR) llegan hasta el borde del pretil, más arriba que la azotea:
// sin esta revisión, pararse en un techo plano, una terraza o una ruina sin techo contaba como estar adentro y todo se oscurecía.
function bajoTecho(x,y,z,tope){
  const B=qBoxesSurface(x-0.05,x+0.05,z-0.05,z+0.05,_QT),c=y+1;
  for(let i=0;i<B.length;i++){const b=B[i];if(b.y0>=c&&b.y0<=tope&&b.x0<x&&b.x1>x&&b.z0<z&&b.z1>z)return true;}
  return false;
}
function inInterior(){
  if(typeof escenas!=="undefined"&&escenas?.active?.indoor)return true;
  for(const r of INTR)if(st.x>r.x0&&st.x<r.x1&&st.z>r.z0&&st.z<r.z1&&st.y>=r.y0&&st.y<r.y1&&bajoTecho(st.x,st.y,st.z,r.y1+1.5))return true;
  return false;
}
/* Lo que la carrera le hace a la cámara, siempre al compás de los pies (s.phase). pisa: pisada pendiente (la deja animarCuerpo) · cae, gira: resortes de
   la pisada (m, rad) · w: cuánto se corre · y, x, rz: lo que se suma a la vista este cuadro · fov: grados de más · ladeo: inclinación al girar
   golpe: resorte de la caída (0 a 1,6) · aire, vy: cómo venía cayendo */
const CARR={golpe:muelle(12,0.55),aire:false,vy:0,pisa:0,lado:1,w:0,y:0,x:0,rz:0,fov:0,ladeo:0,tira:0,cae:muelle(17,0.6),gira:muelle(13,0.6)};
function carreraCamara(dt,hv){
  const s=st,C=CONFIG.carrera,corre=s.onGround&&!s.sliding&&s.flipT<=0&&s.skidT<=0&&s.trepa==null,m=suave((hv-P.runSpeed)/Math.max(0.5,P.sprintSpeed-P.runSpeed));
  CARR.w+=((corre?clamp(hv/9,0,1.15):0)-CARR.w)*(1-Math.exp(-9*dt));
  const primera=FP||!!AR.mira,k=(primera?C.camara1P:C.camara3P*(0.6+0.7*m))*(1-0.8*AR.ap),f=s.phase-PASO0-0.5; // f=0: a mitad del apoyo, lo más abajo
  if(CARR.pisa){muelleGolpe(CARR.cae,-0.026*CARR.pisa*(0.5+0.5*m));muelleGolpe(CARR.gira,0.0035*CARR.pisa*CARR.lado);CARR.pisa=0;}
  muelleAnda(CARR.cae,dt);muelleAnda(CARR.gira,dt);
  if(CARR.aire&&s.onGround&&CARR.vy<-5&&s.trepa==null)muelleGolpe(CARR.golpe,clamp(-CARR.vy/14,0,1.6)*(s.flipT>0?0.6:1)); // rodar amortigua
  CARR.aire=!s.onGround;CARR.vy=s.vy;muelleAnda(CARR.golpe,dt);
  const pk=CUERPO.pk;CARR.y=(-Math.cos(2*f)*0.024*CARR.w+CARR.cae.x)*k-(pk&&!primera?pk.cae.x*C.camaraCaida*(1-AR.ap):0);
  CARR.tira+=((pk&&corre?clamp(s.acc/14,-0.5,1)*C.camaraTira:0)-CARR.tira)*(1-Math.exp(-5*dt));CARR.x=Math.sin(f)*0.014*CARR.w*k;CARR.rz=(Math.sin(f)*0.0035*CARR.w+CARR.gira.x)*k;
  const tf=suave((hv-P.runSpeed)/Math.max(0.5,P.sprintSpeed*1.09-P.runSpeed))*(FP?C.fov1P:C.fov3P)+(s.sprinting&&hv>P.runSpeed*0.8?clamp(s.acc/7,0,1)*C.fovImpulso:0);
  CARR.fov=tf;
  CARR.ladeo+=((corre?clamp(-s.bank,-0.5,0.5)*clamp((hv-4)/4,0,1)*(primera?C.ladeo1P:C.ladeo):0)-CARR.ladeo)*(1-Math.exp(-6*dt));
}
// temblor: suma de ondas, sin saltos de un cuadro a otro (antes era un azar nuevo en cada cuadro). De -0,5 a 0,5
let tTiembla=0;
const tiembla=i=>(Math.sin(tTiembla*41+i*1.9)+0.6*Math.sin(tTiembla*67+i*4.3)+0.4*Math.sin(tTiembla*97+i*2.7))/4;
function updCamera(dt,inp){
  const s=st,hv=Math.hypot(s.vx,s.vz);carreraCamara(dt,hv);tTiembla+=dt;cam.yaw+=inp.cx*2.2*P.sens*dt;cam.pitch=clamp(cam.pitch+inp.cy*1.4*P.sens*dt,PMIN(),PMAX());
  inInt=inInterior();
  camInt+=((inInt?1:0)-camInt)*Math.min(1,7*dt);
  luzInt+=((inInt?1:0)-luzInt)*Math.min(1,2.4*dt);
  const kx=1-Math.exp(-14*dt),ky=1-Math.exp(-(7+7*clamp(CARR.golpe.x*CONFIG.carrera.camaraGolpe,0,1))*dt);cam.fx+=(s.x-cam.fx)*kx;cam.fz+=(s.z-cam.fz)*kx;
  cam.fy+=((s.y+lerp(1.18,1.08,camInt)-(s.sigilo?CONFIG.sigilo.camara:0))-cam.fy)*ky;
  const intDist=Math.min(P.camDist,CONFIG.mundo.camDistInterior||3.1);
  const targetDist=lerp(P.camDist,intDist,camInt)+clamp(hv-P.runSpeed,0,12)*lerp(0.1,0.03,camInt)+CARR.tira*(1-camInt);
  cam.dist+=(lerp(targetDist,Math.min(targetDist,2.3),AR.ap)-cam.dist)*Math.min(1,(AR.ap>0?12:5.5)*dt);
  if(typeof pglow!=="undefined"){pglow.intensity=player.visible&&!FPC.on?lerp(0.12,0.26,luzInt):0;pglow.distance=lerp(8,8.5,luzInt);}
  if(typeof pfill!=="undefined"){pfill.intensity=player.visible&&!FPC.on?lerp(0.16,CONFIG.mundo.rellenoCuerpo,luzInt):0;}
  const cp=Math.cos(cam.pitch),dx=Math.sin(cam.yaw)*cp,dy=Math.sin(cam.pitch),dz=Math.cos(cam.yaw)*cp;let dist=cam.dist;
  // una sola consulta a la grilla para todo el tramo jugador→cámara (antes: 24 pointInBox por cuadro); mismos 24 puntos de muestra
  {const ex=cam.fx+dx*cam.dist,ez=cam.fz+dz*cam.dist,L=qBoxes(Math.min(cam.fx,ex)-0.26,Math.max(cam.fx,
  ex)+0.26,Math.min(cam.fz,ez)-0.26,Math.max(cam.fz,ez)+0.26);
   if(L.length)for(let t=0.08;t<=1.0001;t+=0.04){const px=cam.fx+dx*cam.dist*t,py=cam.fy+dy*cam.dist*t+0.2,
   pz=cam.fz+dz*cam.dist*t;
   let hit=false;
     for(const b of L)if(px>b.x0-0.25&&px<b.x1+0.25&&py>b.y0-0.25&&py<b.y1+0.25&&pz>b.z0-0.25&&pz<b.z1+0.25){hit=true;break;}
     if(hit){dist=Math.max(CONFIG.mundo.camPegada.min,cam.dist*(t-0.06));break;}}}
  // evita que la cámara se meta dentro de jefes o abominaciones grandes
  if(!FP&&typeof enemies!=="undefined"){const vx=dx*dist,vz=dz*dist,a=vx*vx+vz*vz;
    if(a>1e-6)for(const e of enemies){if(!(e.hp>0)||!e.isBoss)continue;
      const ex=e.x??e.g?.position.x,ez=e.z??e.g?.position.z;if(ex==null)continue;
      const R=(e.r||0.5)+0.35,ox=cam.fx-ex,oz=cam.fz-ez,b=2*(ox*vx+oz*vz),c=ox*ox+oz*oz-R*R,disc=b*b-4*a*c;
      if(disc<0)continue;const sd=Math.sqrt(disc),t1=(-b-sd)/(2*a),t2=(-b+sd)/(2*a);
      if(t2>0.05&&t1<1){const t=Math.max(0.05,t1),py=cam.fy+0.2+dy*dist*t;
        if(py>=-0.2&&py<=(e.h||2.5)+0.35)dist=Math.min(dist,Math.max(0.8,dist*t-0.15));}}}
  if(cam.curDist==null||!Number.isFinite(cam.curDist))cam.curDist=dist;
  const cdRate=dist<cam.curDist?26:6.5;
  cam.curDist+=(dist-cam.curDist)*(1-Math.exp(-cdRate*dt));
  const useD=cam.curDist,pega=CONFIG.mundo.camPegada;
  // de espaldas a un muro la cámara se acerca en vez de cruzarlo; tan cerca, el cuerpo propio taparía todo y no se dibuja
  cam.pegada=useD<(cam.pegada?pega.muestra:pega.esconde);if(cam.pegada&&!FP&&!AR.mira&&!FPC.on&&!introCine())player.visible=false;
  s.shake*=Math.max(0,1-9*dt);const junto=Math.min(1,useD),sh=s.shake*(FP||AR.mira?1:junto); // junto: con la cámara pegada, un corrimiento chico gira mucho la vista; se achica igual
  const camY=Math.max(s.y+0.28,cam.fy+dy*useD+0.2);
  camera.position.set(cam.fx+dx*useD+tiembla(0)*sh,camY+tiembla(1)*sh,
  cam.fz+dz*useD+tiembla(2)*sh);
  const golpe=CARR.golpe.x*CONFIG.carrera.camaraGolpe*(1-0.7*AR.ap);
  if(FP||AR.mira){
    if(s.onGround&&!fpG&&fpVy<-4)fpDip=Math.min(0.28,-fpVy*0.014);fpG=s.onGround;fpVy=s.vy;fpDip*=Math.exp(-9*dt);
    fpEye+=((s.inmovil?0.4:s.sliding?0.82:s.sigilo?CONFIG.sigilo.ojos:1.48)-fpEye)*Math.min(1,(s.sliding?14:10)*dt);
    const ox=Math.cos(cam.yaw)*CARR.x,oz=-Math.sin(cam.yaw)*CARR.x;
    camera.position.set(IP.x+ox,IP.y+fpEye+CARR.y-fpDip+tiembla(1)*sh,IP.z+oz);
    camera.lookAt(IP.x+ox-dx,camera.position.y-dy,IP.z+oz-dz);
    {
      const fl=Math.hypot(dx,dz)||1,fx=-dx/fl,fz=-dz/fl,str=(s.vx*(-fz)+s.vz*fx)/P.sprintSpeed;
      fpRoll+=(clamp(str,-1,1)*0.035-fpRoll)*Math.min(1,8*dt);
      camera.rotateX(-0.035*golpe);camera.rotateZ(-fpRoll+CARR.rz-CARR.ladeo*(1-AR.ap));
    }
    }
  else{
    // apuntando, la cámara se corre sobre el hombro derecho para que el cuerpo no tape la mira
    let h=0.55*AR.ap;const rx=Math.cos(cam.yaw),rz=-Math.sin(cam.yaw),c=camera.position;
    while(h>0.05&&pointInBox(c.x+rx*h,c.y,c.z+rz*h,0.12))h-=0.1;
    h=Math.max(0,h);
    // al caer, la cámara baja más que el punto que mira: se hunde y cabecea. En los pasos se mece hacia el pie que apoya
    const vx=rx*(h+CARR.x),vz=rz*(h+CARR.x);
    c.x+=vx;c.z+=vz;c.y=Math.max(Math.min(c.y,s.y+0.28),c.y+CARR.y-0.42*golpe);
    camera.lookAt(cam.fx+vx,cam.fy+0.2+CARR.y-0.42*golpe+(0.1+0.12*golpe)*junto,cam.fz+vz);
    camera.rotateZ((CARR.rz-CARR.ladeo)*(1-AR.ap));
  }
  const baseFov=FP?78:lerp(CONFIG.mundo.campoVision,CONFIG.mundo.campoVisionInterior||70,camInt);
  const tf=AR.mira?armaInfo().mira:lerp(baseFov,baseFov*0.74,AR.ap)+(1-AR.ap)*(CARR.fov+(s.dashT>0?6:0));cam.fov+=(tf-cam.fov)*Math.min(1,(AR.ap>0?14:6)*dt);
  if(Math.abs(camera.fov-cam.fov)>0.02){camera.fov=cam.fov;camera.updateProjectionMatrix();}
  retroCamara();danoCamara();updFpArma(dt,hv);trajeMira(AR.ap,FP||!!AR.mira||introCine());
}
/* ---- ambiente ---- */
let tAmb=0,ventT=0;
function updUse(){
let best=null,bd=1e9,bk=1e9;
const targets=(typeof escenas!=="undefined"&&escenas)?escenas.getInteractables():USE;
for(const u of targets){
  if(u.si&&!u.si())continue; // si: solo aparece cuando se puede usar
  const d=Math.hypot(st.x-u.x,st.z-u.z);
  if(d<u.r&&Math.abs(st.y-u.y)<(u.height||3)&&d-(u.mision?9:0)<bk){bd=d;bk=d-(u.mision?9:0); // mision: lo que pide una misión va antes que el saqueo de al lado
  best=u;
  }
}
if(typeof escenas==="undefined"||!escenas||escenas.current==="superficie")best=puertaCerca(best,bd);
if(st.inmovil)best=null;
useCur=best;
  hintEl.style.display=(best&&started&&!paused)?"block":"none";
  if(best)hintEl.textContent=conTeclas((best.aviso?"":"E · ")+best.txt);
  const caido=cicloCerca();if(CIC.cerca)useCur=null;if(caido&&started&&!paused){hintEl.style.display="block";hintEl.textContent=conTeclas(caido);}
  // El De Arriba lo tiene tomado: nadie adivina solo que hay que saltar
  if(st.agT>0&&started&&!paused&&enemies.some(e=>e.jx==="dearriba"&&e.pes.acc==="arrastra"&&Math.hypot(e.x-st.x,e.z-st.z)<1.8)){hintEl.style.display="block";hintEl.textContent=(gpId!==null?"SALTA":teclaVe("Space"))+" VARIAS VECES · SUÉLTATE";}
  const hasWeather=typeof escenas==="undefined"||!escenas?.active?true:!!escenas.active.weather;
  rain.visible=hasWeather&&!inInt&&!(typeof TORMENTA!=="undefined"&&TORMENTA.k>0.6); // en la tormenta de arena del Templo no llueve
  }
// humo de los incendios: un solo THREE.Points (antes: 1 Sprite + 1 SpriteMaterial por bocanada, hasta 150)
let SMK=null;
function mkSmoke(){const n=SMOKE.length*5,g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(n*3),3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute("aSize",new THREE.BufferAttribute(new Float32Array(n),1).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute("aAlpha",new THREE.BufferAttribute(new Float32Array(n),1).setUsage(THREE.DynamicDrawUsage));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:true,
    uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{map:{value:null},color:{value:new THREE.Color(0x18161c)},
    uScale:{value:600}}]),
    vertexShader:"attribute float aSize;attribute float aAlpha;varying float vA;uniform float uScale;\n#include <fog_pars_vertex>\nvoid main(){vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_PointSize=aSize*uScale/-mvPosition.z;gl_Position=projectionMatrix*mvPosition;vA=aAlpha;\n#include <fog_vertex>\n}",
    fragmentShader:THREE.LUZ_GLSL+"uniform sampler2D map;uniform vec3 color;varying float vA;\n#include <fog_pars_fragment>\nvoid main(){if(vA<0.002)discard;gl_FragColor=vec4(cvLin(color),cvAlfa(texture2D(map,gl_PointCoord).a*vA,color));\n#include <fog_fragment>\n}"});
  m.uniforms.map.value=smokeTex;SMK=new THREE.Points(g,m);SMK.frustumCulled=false;scene.add(SMK);}
let STM=null;
function mkSteam(){const n=STEAM.length*5,g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(n*3),3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute("aSize",new THREE.BufferAttribute(new Float32Array(n),1).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute("aAlpha",new THREE.BufferAttribute(new Float32Array(n),1).setUsage(THREE.DynamicDrawUsage));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:true,
    uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{map:{value:null},color:{value:new THREE.Color(0xc2d6e8)},
    uScale:{value:600}}]),
    vertexShader:"attribute float aSize;attribute float aAlpha;varying float vA;uniform float uScale;\n#include <fog_pars_vertex>\nvoid main(){vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_PointSize=aSize*uScale/-mvPosition.z;gl_Position=projectionMatrix*mvPosition;vA=aAlpha;\n#include <fog_vertex>\n}",
    fragmentShader:THREE.LUZ_GLSL+"uniform sampler2D map;uniform vec3 color;varying float vA;\n#include <fog_pars_fragment>\nvoid main(){if(vA<0.002)discard;gl_FragColor=vec4(cvLin(color),cvAlfa(texture2D(map,gl_PointCoord).a*vA,color));\n#include <fog_fragment>\n}"});
  m.uniforms.map.value=smokeTex;STM=new THREE.Points(g,m);STM.frustumCulled=false;scene.add(STM);}
let SPL=null,SPL_S=[];
function mkSplash(){
  const n=160,g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(n*3),3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute("aSize",new THREE.BufferAttribute(new Float32Array(n),1).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute("aAlpha",new THREE.BufferAttribute(new Float32Array(n),1).setUsage(THREE.DynamicDrawUsage));
  SPL_S=[];
  for(let i=0;i<n;i++)SPL_S.push({dx:rr(-22,22),dz:rr(-22,22),ph:Math.random(),sp:rr(1.3,2.2)});
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:true,
    uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{map:{value:typeof TX_SPLASH!=="undefined"?TX_SPLASH:smokeTex},
      color:{value:new THREE.Color(0xc4d4e0)},uScale:{value:600}}]),
    vertexShader:"attribute float aSize;attribute float aAlpha;varying float vA;uniform float uScale;\n#include <fog_pars_vertex>\nvoid main(){vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_PointSize=aSize*uScale/-mvPosition.z;gl_Position=projectionMatrix*mvPosition;vA=aAlpha;\n#include <fog_vertex>\n}",
    fragmentShader:THREE.LUZ_GLSL+"uniform sampler2D map;uniform vec3 color;varying float vA;\n#include <fog_pars_fragment>\nvoid main(){if(vA<0.004)discard;vec4 t=texture2D(map,gl_PointCoord);gl_FragColor=vec4(cvLin(color),cvAlfa(t.a*vA,color));\n#include <fog_fragment>\n}"});
  SPL=new THREE.Points(g,m);SPL.frustumCulled=false;scene.add(SPL);
}
let MST=null,MST_S=[];
function mkMist(){
  const n=68,g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(n*3),3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute("aSize",new THREE.BufferAttribute(new Float32Array(n),1).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute("aAlpha",new THREE.BufferAttribute(new Float32Array(n),1).setUsage(THREE.DynamicDrawUsage));
  MST_S=[];
  for(let i=0;i<n;i++)MST_S.push({dx:rr(-36,36),dz:rr(-36,36),y:rr(0.7,4.8),sz:rr(6.5,14.5),ph:Math.random()*6.283,sp:rr(0.35,0.75)});
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:true,
    uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{map:{value:smokeTex},
      color:{value:new THREE.Color(0x8c9ca8)},uScale:{value:600}}]),
    vertexShader:"attribute float aSize;attribute float aAlpha;varying float vA;uniform float uScale;\n#include <fog_pars_vertex>\nvoid main(){vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_PointSize=aSize*uScale/-mvPosition.z;gl_Position=projectionMatrix*mvPosition;vA=aAlpha;\n#include <fog_vertex>\n}",
    fragmentShader:THREE.LUZ_GLSL+"uniform sampler2D map;uniform vec3 color;varying float vA;\n#include <fog_pars_fragment>\nvoid main(){if(vA<0.002)discard;gl_FragColor=vec4(cvLin(color),cvAlfa(texture2D(map,gl_PointCoord).a*vA,color));\n#include <fog_fragment>\n}"});
  MST=new THREE.Points(g,m);MST.frustumCulled=false;scene.add(MST);
}
function updFX(dt){const t=tAmb;updFuego(t);
  if(typeof WIND_U!=="undefined")WIND_U.uTime.value=t;
  for(const b of BEAMS){b.pv.rotation.y=b.yaw+Math.sin(t*b.speed+b.ph)*b.sweep;b.pv.rotation.x=b.tilt+Math.sin(t*0.37+b.ph)*0.07;}
  if(SMOKE.length){if(!SMK)mkSmoke();
  const P=SMK.geometry.attributes.position.array,Z=SMK.geometry.attributes.aSize.array,A=SMK.geometry.attributes.aAlpha.array;
  let j=0;
    for(const f of SMOKE){const near=Math.abs(f.x-st.x)<420&&Math.abs(f.z-st.z)<420;
    for(const p of f.sp){if(!near){A[j++]=0;
    continue;
    }const u=(t*0.05+p.ph)%1;
      P[j*3]=f.x+p.dx*u*6+u*u*14;P[j*3+1]=f.y+u*46*f.s;P[j*3+2]=f.z+p.dx*u*3;Z[j]=(3+u*17)*f.s;A[j]=0.55*(1-u)*Math.min(1,u*5);j++;}}
    SMK.material.uniforms.uScale.value=RH*0.5*camera.projectionMatrix.elements[5];
    for(const k of ["position","aSize","aAlpha"])SMK.geometry.attributes[k].needsUpdate=true;}
  if(typeof STEAM!=="undefined"&&STEAM.length){if(!STM)mkSteam();
    const hasWeather=typeof escenas==="undefined"||!escenas?.active?true:!!escenas.active.weather;
    STM.visible=hasWeather;
    if(hasWeather){
      const P=STM.geometry.attributes.position.array,Z=STM.geometry.attributes.aSize.array,A=STM.geometry.attributes.aAlpha.array;
      let j=0;
      for(const v of STEAM){
        const near=Math.abs(v.x-st.x)<150&&Math.abs(v.z-st.z)<150;
        for(let p=0;p<5;p++){
          if(!near){A[j++]=0;continue;}
          const u=(t*0.24+v.ph+p*0.2)%1;
          const sway=Math.sin(t*1.1+v.ph+p*1.7)*0.45*u;
          P[j*3]=v.x+sway+u*0.85;
          P[j*3+1]=v.y+u*3.9*v.s;
          P[j*3+2]=v.z+Math.cos(t*0.85+v.ph+p)*0.3*u+u*0.4;
          Z[j]=(0.75+u*2.6)*v.s;
          A[j]=0.26*(1-u)*Math.min(1,u*4.5);
          j++;
        }
      }
      STM.material.uniforms.uScale.value=RH*0.5*camera.projectionMatrix.elements[5];
      for(const k of ["position","aSize","aAlpha"])STM.geometry.attributes[k].needsUpdate=true;
    }
  }
  for(const b of BLINK){const on=((t/b.per+b.ph)%1)<0.5;b.m.visible=on;b.g.visible=on;}
  if(CROSS.mats.length){
    const off=(Math.sin(t*21)>0.6&&Math.sin(t*1.3)>0.55)||((t*0.37)%1<0.04);
    const k=off?0.12:0.92+0.08*Math.sin(t*40);
    CROSS.mats[0].opacity=k;
    CROSS.mats[1].opacity=0.55*k;
  }
  }
function updAmbient(dt){tAmb+=dt;updCharcos(dt);updCenizaPapeles(dt);
updUse();
  const gust=0.72+0.28*Math.sin(tAmb*0.42);
  const wx=0.22*gust,wz=0.11*gust;
  if(rain.visible){rain.material.opacity=0.26*clamp(RH/720,1,1.8); // la gota mide siempre 1 punto de ancho: en 2K es más fina y hay que aclararla
    const nRain=typeof activeRainCount==="function"?Math.min(RAIN,activeRainCount()):RAIN;
    for(let i=0;i<nRain;i++){const r=rainSeed[i],sp=r[3]||1;r[1]-=30*sp*dt;if(r[1]<0)r[1]+=30;
    const x=st.x+r[0],z=st.z+r[2],y=r[1];
    const o=i*6,len=0.75*sp;
    rainPos[o]=x;
    rainPos[o+1]=y;
    rainPos[o+2]=z;
    rainPos[o+3]=x-wx*len;
    rainPos[o+4]=y-len;
    rainPos[o+5]=z-wz*len;
    }
  rainGeo.setDrawRange(0,nRain*2);rainGeo.attributes.position.needsUpdate=true;}
  // salpicaduras de lluvia en el suelo mojado y neblina rasante en superficie
  if(!SPL)mkSplash();
  SPL.visible=rain.visible;
  if(SPL.visible){
    const P=SPL.geometry.attributes.position.array,Z=SPL.geometry.attributes.aSize.array,A=SPL.geometry.attributes.aAlpha.array;
    const sc=RH*0.5*camera.projectionMatrix.elements[5];
    for(let i=0;i<SPL_S.length;i++){
      const s=SPL_S[i];
      s.ph+=dt*s.sp;
      if(s.ph>=1){s.ph-=1;s.dx=rr(-22,22);s.dz=rr(-22,22);s.yh=enHondo(st.x+s.dx,st.z+s.dz)?pisoHondo(st.x+s.dx,st.z+s.dz,3)+0.03:0.12;}
      const u=s.ph;
      P[i*3]=st.x+s.dx;P[i*3+1]=(enHondo(st.x+s.dx,st.z+s.dz)?s.yh??0.12:0.12)+u*0.06;P[i*3+2]=st.z+s.dz;
      Z[i]=0.14+u*0.42;
      A[i]=0.34*(1-u)*Math.min(1,u*5);
    }
    SPL.material.uniforms.uScale.value=sc;
    for(const k of ["position","aSize","aAlpha"])SPL.geometry.attributes[k].needsUpdate=true;
  }
  if(!MST)mkMist();
  MST.visible=rain.visible;
  if(MST.visible){
    const P=MST.geometry.attributes.position.array,Z=MST.geometry.attributes.aSize.array,A=MST.geometry.attributes.aAlpha.array;
    const sc=RH*0.5*camera.projectionMatrix.elements[5];
    for(let i=0;i<MST_S.length;i++){
      const s=MST_S[i];
      s.dx+=wx*s.sp*5.5*dt;s.dz+=wz*s.sp*4.2*dt;
      if(s.dx>36)s.dx-=72;else if(s.dx<-36)s.dx+=72;
      if(s.dz>36)s.dz-=72;else if(s.dz<-36)s.dz+=72;
      const dist=Math.hypot(s.dx,s.dz);
      const fade=clamp(1-Math.abs(dist-18)/18,0,1);
      P[i*3]=st.x+s.dx;P[i*3+1]=s.y+Math.sin(tAmb*0.4+s.ph)*0.35;P[i*3+2]=st.z+s.dz;
      Z[i]=s.sz;
      A[i]=0.068*fade;
    }
    MST.material.uniforms.uScale.value=sc;
    for(const k of ["position","aSize","aAlpha"])MST.geometry.attributes[k].needsUpdate=true;
  }
  if(typeof escenas!=="undefined"&&escenas?.active&&!escenas.active.weather)return;
  for(const f of flyers){
    const a=tAmb*f.sp+f.ph;
    const x=f.cx+Math.cos(a)*f.R,z=f.cz+Math.sin(a)*f.R;
    f.g.position.set(x,f.y+Math.sin(tAmb+f.ph)*0.8,z);
    f.g.rotation.y=-a-(f.sp>0?0:Math.PI)+(f.sp>0?Math.PI/2:-Math.PI/2)*0;
    f.g.rotation.y=Math.atan2(-Math.cos(a)*Math.sign(f.sp),Math.sin(a)*Math.sign(f.sp));
  }
  ventT-=dt;if(ventT<=0){ventT=0.16;for(const [x,z] of vents)puff(x,0.1,z,1,0xa8a8a4,0.25,2.4,-0.6,0.9);}
}
