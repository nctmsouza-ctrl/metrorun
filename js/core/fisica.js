/* Cyber-Vet · js/core/fisica.js — movimiento y colisiones del jugador.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= Física (movimiento) ================= */
// Tipo de salto según la dirección pedida respecto a hacia dónde mira el personaje
// 0 normal · 1 salto largo (sprint) · 2 diagonal · 3 lateral · 4 voltereta atrás
function jumpKind(s,wx,wz,wm,sp0){
  if(wm<0.3||sp0<2.5)return {t:0,side:0};
  let d=Math.atan2(-wx,-wz)-s.face;while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;
  const ad=Math.abs(d),side=d>0?-1:1;
  if(ad<0.6)return {t:(s.sprinting&&sp0>P.runSpeed*1.1)?1:0,side:0};
  if(ad<1.25)return {t:2,side};if(ad<1.95)return {t:3,side};return {t:4,side:0};}
function redirect(s,wx,wz,wm,keep){const sp1=Math.max(Math.hypot(s.vx,s.vz)*keep,P.runSpeed*0.85);s.vx=wx/wm*sp1;s.vz=wz/wm*sp1;}
function land(imp){if(imp>4){st.sq=1-Math.min(0.38,imp*0.028);st.sqv=0;st.shake=Math.max(st.shake,Math.min(0.3,imp*0.014));puff(st.x,st.y+0.05,st.z,Math.min(14,Math.round(imp)),0x8f7ad8,Math.min(5,imp*0.35),2);tone(180,60,0.12,"triangle",0.06);}}
function physics(dt,inp){
  const s=st;s.wallTouch=false;if(inp.reset)respawn();
  const athlete=campaign?.athlete;
  const jumpVelocity=P.jumpVel*(athlete?1.6:1);
  const speedBoost=athlete?1.18:1;
  const sp0=Math.hypot(s.vx,s.vz);
  const fx=-Math.sin(cam.yaw),fz=-Math.cos(cam.yaw),rx=Math.cos(cam.yaw),rz=-Math.sin(cam.yaw);
  let wx=rx*inp.ix+fx*inp.iz,wz=rz*inp.ix+fz*inp.iz;let wm=Math.hypot(wx,wz);if(wm>1){wx/=wm;wz/=wm;wm=1;}
  if(s.onGround){s.coyote=P.coyote;s.airJumps=1;s.dashes=1;}else s.coyote-=dt;
  s.buffer=inp.jumpPressed?P.buffer:s.buffer-dt;s.dashCd-=dt;s.wallT-=dt;s.dashT-=dt;s.slideT-=dt;
  if(inp.slidePressed&&s.onGround&&sp0>4&&!s.sliding){s.sliding=true;s.slideT=1.0;const sp=Math.min(sp0*P.slideBoost,P.runSpeed*1.8),k=sp/sp0;s.vx*=k;s.vz*=k;puff(s.x,s.y+0.05,s.z,8,0x8f7ad8,2.5,1.2);tone(300,120,0.22,"sawtooth",0.03);}
  if(s.sliding&&(!inp.slideHeld||!s.onGround||Math.hypot(s.vx,s.vz)<2.5||s.slideT<=0))s.sliding=false;
  // stamina y sprint continuo (mantener Shift)
  const spr=inp.sprintHeld&&wm>0.2&&!s.exh&&!s.sliding&&(s.onGround||sp0>P.runSpeed*0.9);s.sprinting=spr;
  if(spr){s.sta-=P.staDrain*(athlete?0.67:1)*dt;s.staDelay=0.6;}else{s.staDelay-=dt;if(s.staDelay<=0)s.sta=Math.min(100,s.sta+P.staRegen*(s.onGround?1:0.4)*dt);}
  if(s.sta<=0){s.sta=0;s.exh=true;}if(s.exh&&s.sta>=25)s.exh=false;
  const dashing=s.dashT>0;
  if(s.buffer>0&&!dashing){
    if(s.onGround||s.coyote>0){const K=jumpKind(s,wx,wz,wm,sp0);s.jt=K.t;s.jside=K.side;s.jlock=K.t>=3;s.vy=jumpVelocity;
      if(K.t===1){s.vy*=0.92;const k2=Math.min(1.06,P.sprintSpeed*1.15/Math.max(sp0,1));s.vx*=k2;s.vz*=k2;}
      else if(K.t>=2){redirect(s,wx,wz,wm,K.t===4?0.7:0.88);if(K.t===4){s.vy*=1.07;s.flipT=s.flipDur=0.62;s.flipAxis=0;s.flipDir=-1;}else if(K.t===3)s.vy*=0.97;}
      s.lead*=-1;s.onGround=false;s.coyote=0;s.buffer=0;s.rising=true;s.sq=1.22;s.sqv=0;s.sliding=false;tone(320,640,0.12,"square",0.04);puff(s.x,s.y+0.05,s.z,5,0x8f7ad8,2,1);}
    else if(s.wallT>0){const k=P.runSpeed*1.4;s.vx=s.wallNx*k+wx*2;s.vz=s.wallNz*k+wz*2;s.vy=jumpVelocity*0.95;s.wallT=0;s.jt=0;s.jlock=false;s.buffer=0;s.rising=true;s.airJumps=1;s.dashes=Math.max(s.dashes,1);s.face=Math.atan2(-s.wallNx,-s.wallNz);s.sq=1.2;tone(420,820,0.13,"square",0.045);puff(s.x,s.y+1,s.z,8,0xff2bd6,2.5,1.5);}
    else if(s.airJumps>0){const K=jumpKind(s,wx,wz,wm,sp0);s.vy=jumpVelocity*0.88;s.flipT=s.flipDur=0.55;s.flipDir=1;s.flipAxis=0;
      if(K.t===4){s.flipDir=-1;s.flipDur=s.flipT=0.6;redirect(s,wx,wz,wm,0.8);s.jt=4;s.jlock=true;}else if(K.t===2||K.t===3){s.flipAxis=1;s.jside=K.side;s.jt=K.t;s.jlock=true;redirect(s,wx,wz,wm,0.9);}
      s.airJumps--;s.buffer=0;s.rising=true;s.sq=1.18;tone(480,960,0.12,"triangle",0.05);puff(s.x,s.y+0.1,s.z,10,0x22e8ff,3,0.4);}}
  const sp=Math.hypot(s.vx,s.vz);
  if(dashing){}
  else if(s.sliding){const n=Math.max(0.0001,sp);const nv=Math.max(0,sp-P.slideFric*dt);s.vx=s.vx/n*nv;s.vz=s.vz/n*nv;s.vx+=wx*6*dt;s.vz+=wz*6*dt;if(Math.random()<0.4)puff(s.x,s.y+0.05,s.z,1,0x8f7ad8,1,1);}
  else if(s.onGround){
    const top=s.sprinting?P.sprintSpeed*(1+P.sprint*0.3*s.mom):P.runSpeed,tgt=wm*top*speedBoost;
    let hd=Math.atan2(-wx,-wz),h=Math.atan2(-s.vx,-s.vz),dA=hd-h;while(dA>Math.PI)dA-=6.283;while(dA<-Math.PI)dA+=6.283;
    s.skidT-=dt;s.cutA=0;s.plantT=(s.plantT||0)-dt;s.cutCool=(s.cutCool||0)-dt;
    if(!FP&&wm>0.3&&sp>4.5&&Math.abs(dA)>0.85&&Math.abs(dA)<=2.1&&s.cutCool<=0&&s.skidT<=0){s.plantT=0.26;s.plantDir=dA>0?1:-1;s.cutCool=0.42;s.vx*=0.9;s.vz*=0.9;puff(s.x,s.y+0.05,s.z,7,0xb9a6ff,3.2,1.2);tone(190,75,0.1,"sawtooth",0.035);s.shake=Math.max(s.shake,0.07);}
    if(!FP&&wm>0.3&&sp>P.skidMin&&Math.abs(dA)>2.1&&s.skidT<=-0.15){s.skidT=0.3;s.skidDir=hd;puff(s.x,s.y+0.05,s.z,12,0xffb347,4,1.5);tone(220,90,0.25,"sawtooth",0.04);s.shake=Math.max(s.shake,0.05);}
    if(s.skidT>0){const nv=Math.max(0,sp-P.skidDecel*dt),n=Math.max(0.0001,sp);s.vx=s.vx/n*nv;s.vz=s.vz/n*nv;s.mom=0;if(Math.random()<0.6)puff(s.x,s.y+0.05,s.z,1,0xffb347,1.5,0.8);if(nv<1.5)s.skidT=0;}
    else if(FP||sp<2.2||wm<0.05){const rate=wm>0.05?P.accel*(FP?1.5:0.85+0.4*clamp(sp/2.2,0,1)):P.friction*(FP?1:0.72);const t=toward(s.vx,s.vz,wx*top,wz*top,rate*dt);s.vx=t[0];s.vz=t[1];if(FP){if(s.sprinting&&wm>0.3)s.mom=Math.min(1,s.mom+dt/1.6);else s.mom=Math.max(0,s.mom-dt*0.8);}}
    else{
      const cutB=(1+1.5*clamp((Math.abs(dA)-0.7)/0.8,0,1))*(s.plantT>0?1.7:1),tr=lerp(P.turnSlow,P.turnFast,clamp((sp-2)/(P.sprintSpeed-2),0,1))*cutB;s.cutA=dA;
      const dt2=clamp(dA,-tr*dt,tr*dt);let nh=h+dt2;
      let ns=sp*(1-P.turnLoss*Math.abs(dt2)*(0.6+0.4*clamp(sp/P.sprintSpeed,0,1.5)));
      ns=ns<tgt?Math.min(tgt,ns+P.accel*lerp(0.6,1,clamp(sp/6.5,0,1))*((s.plantT<=0&&s.plantT>-0.2)?1.6:1)*dt):Math.max(tgt,ns-(sp>top*1.02?20:P.friction)*dt);
      s.vx=-Math.sin(nh)*ns;s.vz=-Math.cos(nh)*ns;
      if(s.sprinting&&Math.abs(dA)<0.35&&sp>P.runSpeed)s.mom=Math.min(1,s.mom+dt/1.6);else s.mom=Math.max(0,s.mom-dt*(0.2+Math.abs(dt2)/Math.max(dt,0.001)*0.35));}
  }
  else{if(sp<=P.runSpeed*1.02){const t=toward(s.vx,s.vz,wx*P.runSpeed,wz*P.runSpeed,P.airAccel*dt);s.vx=t[0];s.vz=t[1];}
    else{const nx=s.vx+wx*P.airAccel*0.6*dt,nz=s.vz+wz*P.airAccel*0.6*dt;const nl=Math.hypot(nx,nz)||1,keep=Math.max(P.runSpeed,sp-2.5*dt);s.vx=nx/nl*keep;s.vz=nz/nl*keep;}}
  if(dashing)s.vy=0;else s.vy-=P.gravity*dt;
  if(s.rising&&!inp.jumpHeld&&s.vy>0){s.vy*=P.jumpCut;s.rising=false;}if(s.vy<=0)s.rising=false;
  const hv=Math.hypot(s.vx,s.vz);if(hv<3)s.mom=0;
  if(hv>0.8&&!dashing&&s.aimT<=0){const tf=Math.atan2(-s.vx,-s.vz);let d=tf-s.face;while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;s.face+=d*Math.min(1,(s.skidT>0?2:(s.jlock&&!s.onGround?0:(s.jt===2&&!s.onGround?4:16)))*dt);}
  const NB=qBoxes(s.x-2.5,s.x+2.5,s.z-2.5,s.z+2.5).slice();
  s.x+=s.vx*dt;
  for(const b of NB){if(!overlaps(b,s.x,s.y,s.z))continue;
    if(s.onGround&&b.y1-s.y<=STEP&&b.y1-s.y>EPS){s.y=b.y1;continue;}
    if(s.vx>0){s.x=b.x0-R-EPS*2;s.wallNx=-1;}else{s.x=b.x1+R+EPS*2;s.wallNx=1;}
    s.wallNz=0;if(!s.onGround&&b.y1>s.y+0.6){s.wallT=0.14;s.wallTouch=true;}s.vx=0;}
  s.z+=s.vz*dt;
  for(const b of NB){if(!overlaps(b,s.x,s.y,s.z))continue;
    if(s.onGround&&b.y1-s.y<=STEP&&b.y1-s.y>EPS){s.y=b.y1;continue;}
    if(s.vz>0){s.z=b.z0-R-EPS*2;s.wallNz=-1;}else{s.z=b.z1+R+EPS*2;s.wallNz=1;}
    s.wallNx=0;if(!s.onGround&&b.y1>s.y+0.6){s.wallT=0.14;s.wallTouch=true;}s.vz=0;}
  if(s.wallTouch&&!s.onGround&&s.vy<-P.wallSlide){s.vy=-P.wallSlide;if(Math.random()<0.3)puff(s.x,s.y+0.9,s.z,1,0xff2bd6,0.6,0.5);}
  const wasGround=s.onGround,vyb=s.vy;s.y+=s.vy*dt;s.onGround=false;
  for(const b of NB){if(!overlaps(b,s.x,s.y,s.z))continue;if(s.vy<=0){s.y=b.y1;s.vy=0;s.onGround=true;}else{s.y=b.y0-H;s.vy=0;s.rising=false;}}
  if(!wasGround&&s.onGround){const hvL=Math.hypot(s.vx,s.vz);s.jlock=false;
    if(s.flipT<=0&&hvL>4.5&&(-vyb>11.5||(s.jt===1&&-vyb>7))){s.flipT=s.flipDur=0.5;s.flipAxis=0;s.flipDir=1;land(-vyb*0.35);puff(s.x,s.y+0.1,s.z,10,0x8f7ad8,3,1.2);}
    else{if(s.flipT>0&&s.flipAxis===0&&s.flipDur>0.5)s.flipT=0;land(-vyb);}
    s.jt=0;}
  if(s.y<-30)respawn();
}

