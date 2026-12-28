/* Metrorunners · js/core/fisica.js — movimiento y colisiones del jugador.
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
function redirect(s,wx,wz,wm,keep){const sp1=Math.max(Math.hypot(s.vx,s.vz)*keep,P.runSpeed*0.85*habVel(s,efectoPeso(s.peso)).vel);s.vx=wx/wm*sp1;s.vz=wz/wm*sp1;}
function land(imp,j=players[0]){
  const st=j.st;
  if(imp>4){
    st.sq=1-Math.min(0.38,imp*0.028);
    st.sqv=0;
    st.shake=Math.max(st.shake,Math.min(0.3,imp*0.014));
    puff(st.x,st.y+0.05,st.z,Math.min(14,Math.round(imp)),0xa39b8c,Math.min(5,imp*0.35),2);
    sfx("land",{imp,indoor:typeof inInt!=="undefined"&&inInt});
  }
}
// Del ciclo de aire solo lee tres datos del estado (los calcula otro, aquí o en el servidor; sin ellos todo es normal):
// s.peso carga de la mochila 0 a 1 · s.regen multiplica la recuperación de stamina · s.inmovil desmayado, caído o muerto
const INP_NADA={ix:0,iz:0};
// j: jugador de la lista players[] (por defecto el de este PC). Solo usa su estado, su cámara y su vista.
function physics(dt,inp,j=players[0]){
  const s=j.st,cam=j.cam,FP=j.fp;s.wallTouch=false;
  if(s.agT>0){s.agT-=dt;if(inp.jumpPressed||inp.slidePressed)s.zafa=true;s.aferra=!!inp.sprintHeld;s.monX=inp.ix>0.4?1:inp.ix<-0.4?-1:0;s.vx=s.vz=s.dashT=s.flipT=0;s.sliding=s.onGround=false;
    if(s.agT>0.13){const p=Math.min(s.y,groundYAt(s.x,s.z,s.y)),v=Math.min(0,s.vy)-P.gravity*dt;s.y=Math.max(p,s.y+v*dt);s.vy=s.y>p?v:0;}else s.vy=0; // nadie lo sostiene (pesBota): cae al suelo en vez de quedar colgado en el aire
    return;} // en el puño del Ariete: lo mueve él (jefe-ariete-ataques.js)
  if(inp.reset)respawn(j);
  const xAntes=s.x,zAntes=s.z;
  if(s.besT>0)besMueve(s,dt); // las manos y el aliento de las bestias del Templo (bestias.js)
  if(s.inmovil)inp=s.arrastra&&s.onGround?{ix:inp.ix,iz:inp.iz}:INP_NADA; // caído: solo arrastrarse
  if(s.marT>0)s.marT-=dt;const c0=habVel(s,efectoPeso(s.peso)),pz=pzLleva(j),c1=pz?{...c0,vel:c0.vel*pz.vel,doble:false}:c0,carga=s.marT>0?{...c1,vel:c1.vel*0.6}:c1,trote=P.runSpeed*carga.vel;
  const jumpVelocity=P.jumpVel;
  const sp0=Math.hypot(s.vx,s.vz);
  const fx=-Math.sin(cam.yaw),fz=-Math.cos(cam.yaw),rx=Math.cos(cam.yaw),rz=-Math.sin(cam.yaw);
  let wx=rx*inp.ix+fx*inp.iz,wz=rz*inp.ix+fz*inp.iz;let wm=Math.hypot(wx,wz);if(wm>1){wx/=wm;wz/=wm;wm=1;}
  if(s.onGround){s.coyote=P.coyote;s.airJumps=carga.doble?1:0;s.dashes=1;}else s.coyote-=dt;
  s.buffer=inp.jumpPressed?P.buffer:s.buffer-dt;s.dashCd-=dt;s.wallT-=dt;s.dashT-=dt;s.slideT-=dt;
  if(inp.slidePressed&&s.onGround&&sp0>4&&!s.sliding&&!pz){
    s.sliding=true;
    s.slideT=1.0;
    const sp=Math.min(sp0*P.slideBoost,trote*1.8),k=sp/sp0;
    s.vx*=k;
    s.vz*=k;
    puff(s.x,s.y+0.05,s.z,8,0xa39b8c,2.5,1.2);
    sfx("slide");
  }
  if(s.sliding&&(!inp.slideHeld||!s.onGround||Math.hypot(s.vx,s.vz)<2.5||s.slideT<=0))s.sliding=false;
  // caminar y agachado mandan sobre el sprint. Agachado el cuerpo es más bajo, y no se para mientras algo encima lo impida
  const SG=CONFIG.sigilo,libre=!s.sliding&&s.dashT<=0&&s.flipT<=0;
  const techo=s.sigilo&&!inp.sigilo&&qBoxes(s.x-R,s.x+R,s.z-R,s.z+R).some(b=>overlaps(b,s.x,s.y,s.z)&&!overlaps(b,s.x,s.y,s.z,SG.alto));
  s.sigilo=libre&&(!!inp.sigilo||techo);s.camina=libre&&!s.sigilo&&!!inp.camina;
  const alto=s.sigilo?SG.alto:H,lento=s.inmovil?CAIDA_.arrastre:s.sigilo?SG.vel:s.camina?SG.camina.vel:0;
  // stamina y sprint continuo (mantener Shift)
  const spr=inp.sprintHeld&&!lento&&!pz&&wm>0.2&&!s.exh&&!s.sliding&&(s.onGround||sp0>trote*0.9);s.sprinting=spr;
  if(s.inT>0){s.inT=Math.max(0,s.inT-dt);s.sta=100;s.exh=false;} // en la huida y en «Señal»: correr sin cansarse
  if(s.adT>0||s.maT>0){s.sta=100;s.exh=false;} // urgencia y marcha: tampoco cansan
  if(spr){if(!(s.inT>0||s.adT>0||s.maT>0))s.sta-=P.staDrain*carga.sta*dt;
  s.staDelay=0.6;
  }else{
    s.staDelay-=dt;
    if(s.staDelay<=0)s.sta=Math.min(100,s.sta+P.staRegen*(s.onGround?1:0.4)*(s.regen??1)*dt);
  }
  if(s.sta<=0){s.sta=0;s.exh=true;}if(s.exh&&s.sta>=25)s.exh=false;
  const dashing=s.dashT>0;
  let didJump=false;
  if(s.buffer>0&&!dashing&&!techo){
    if(s.onGround||s.coyote>0){const K=jumpKind(s,wx,wz,wm,sp0);s.jt=K.t;s.jside=K.side;s.jlock=K.t>=3;s.vy=jumpVelocity;
      if(K.t===1){s.vy*=0.92;const k2=Math.min(1.06,P.sprintSpeed*carga.vel*1.15/Math.max(sp0,1));s.vx*=k2;s.vz*=k2;}
      else if(K.t>=2){
        redirect(s,wx,wz,wm,K.t===4?0.7:0.88);
        if(K.t===4){
          s.vy*=1.07;
          s.flipT=s.flipDur=0.62;
          s.flipAxis=0;
          s.flipDir=-1;
        }else if(K.t===3)s.vy*=0.97;
      }
      s.lead*=-1;
      s.onGround=false;
      s.coyote=0;
      s.buffer=0;
      s.rising=true;
      if(K.t===0&&wm>0.3){const n0=Math.hypot(s.vx,s.vz),nx=s.vx+wx*P.jumpPush,nz=s.vz+wz*P.jumpPush,k=Math.min(1,Math.max(n0,trote+P.jumpPush)/Math.max(0.01,Math.hypot(nx,nz)));s.vx=nx*k;s.vz=nz*k;} // el salto sale hacia donde se pide
      s.sq=1.22;
      s.sqv=0;
      s.sliding=false;
      didJump=true;
      sfx("jump");
      puff(s.x,s.y+0.05,s.z,5,0xa39b8c,2,1);
      }
    else if(s.wallT>0){
      const k=trote*1.4;
      s.vx=s.wallNx*k+wx*2;
      s.vz=s.wallNz*k+wz*2;
      s.vy=jumpVelocity*0.95;
      s.wallT=0;
      s.jt=0;
      s.jlock=false;
      s.buffer=0;
      s.rising=true;
      s.airJumps=carga.doble?1:0;
      s.dashes=Math.max(s.dashes,1);
      s.face=Math.atan2(-s.wallNx,-s.wallNz);
      s.sq=1.2;
      didJump=true;
      sfx("wallJump");
      puff(s.x,s.y+1,s.z,8,0xa39b8c,2.5,1.5);
    }
    else if(s.airJumps>0){const K=jumpKind(s,wx,wz,wm,sp0);s.vy=jumpVelocity*0.88;s.flipT=s.flipDur=0.55;s.flipDir=1;s.flipAxis=0;
      if(K.t===4){
        s.flipDir=-1;
        s.flipDur=s.flipT=0.6;
        redirect(s,wx,wz,wm,0.8);
        s.jt=4;
        s.jlock=true;
      }else if(K.t===2||K.t===3){
        s.flipAxis=1;
        s.jside=K.side;
        s.jt=K.t;
        s.jlock=true;
        redirect(s,wx,wz,wm,0.9);
      }
      s.airJumps--;s.buffer=0;s.rising=true;s.sq=1.18;didJump=true;sfx("doubleJump");puff(s.x,s.y+0.1,s.z,10,0xa39b8c,3,0.4);}}
  const sp=Math.hypot(s.vx,s.vz);
  if(dashing){}
  else if(s.sliding){
    const n=Math.max(0.0001,sp);
    const nv=Math.max(0,sp-P.slideFric*dt);
    s.vx=s.vx/n*nv;
    s.vz=s.vz/n*nv;
    s.vx+=wx*6*dt;
    s.vz+=wz*6*dt;
    if(Math.random()<0.4)puff(s.x,s.y+0.05,s.z,1,0xa39b8c,1,1);
  }
  else if(s.onGround){
    const top=(lento?lento:s.sprinting?P.sprintSpeed*(1+P.sprint*0.3*s.mom):P.runSpeed)*carga.vel,meta=wm*top;
    // del trote al tope se llega de a poco: mucho empuje al arrancar y cada vez menos. Bajo el trote, la aceleración de siempre
    const bajoTope=s.sprinting&&sp<top,tope=bajoTope?Math.min(top,Math.max(trote,sp)+P.accelSprint*lerp(1,0.25,clamp((sp-trote)/Math.max(0.1,top-trote),0,1))*dt):top,tgt=Math.min(meta,tope);
    let hd=Math.atan2(-wx,-wz),h=Math.atan2(-s.vx,-s.vz),dA=hd-h;while(dA>Math.PI)dA-=6.283;while(dA<-Math.PI)dA+=6.283;
    s.skidT-=dt;s.cutA=0;s.plantT=(s.plantT||0)-dt;s.cutCool=(s.cutCool||0)-dt;
    if(!FP&&wm>0.3&&sp>4.5&&Math.abs(dA)>0.85&&Math.abs(dA)<=2.1&&s.cutCool<=0&&s.skidT<=0){
      s.plantT=0.26;
      s.plantDir=dA>0?1:-1;
      s.cutCool=0.42;
      s.vx*=0.9;
      s.vz*=0.9;
      puff(s.x,s.y+0.05,s.z,7,0xa39b8c,3.2,1.2);
      sfx("cut");
      s.shake=Math.max(s.shake,0.07);
    }
    if(!FP&&wm>0.3&&sp>P.skidMin&&Math.abs(dA)>2.1&&s.skidT<=-0.15){
      s.skidT=0.3;
      s.skidDir=hd;
      puff(s.x,s.y+0.05,s.z,12,0xa39b8c,4,1.5);
      sfx("skid");
      s.shake=Math.max(s.shake,0.05);
    }
    if(s.skidT>0){
      const nv=Math.max(0,sp-P.skidDecel*dt),n=Math.max(0.0001,sp);
      s.vx=s.vx/n*nv;
      s.vz=s.vz/n*nv;
      s.mom=0;
      if(Math.random()<0.6)puff(s.x,s.y+0.05,s.z,1,0xa39b8c,1.5,0.8);
      if(nv<1.5)s.skidT=0;
    }
    else if(FP&&!(s.sprinting&&sp>trote&&Math.abs(dA)<1.9)||sp<2.2||wm<0.05){
      const rate=wm>0.05?P.accel*(FP?1.5:0.85+0.4*clamp(sp/2.2,0,1)):(sp>trote?P.frenoSprint:P.friction*(FP?1:0.72));
      const t=toward(s.vx,s.vz,wx*tope,wz*tope,rate*dt);
      s.vx=t[0];
      s.vz=t[1];
      if(FP){
        if(s.sprinting&&wm>0.3)s.mom=Math.min(1,s.mom+dt/1.6);
        else s.mom=Math.max(0,s.mom-dt*0.8);
      }
    }
    else{
      const cutB=(1+1.5*clamp((Math.abs(dA)-0.7)/0.8,0,1))*(s.plantT>0?1.7:1),tr=FP?P.turnFP:lerp(P.turnSlow,
      P.turnFast,clamp((sp-2)/(P.sprintSpeed-2),0,1))*cutB;
      s.cutA=dA;
      const dt2=clamp(dA,-tr*dt,tr*dt);let nh=h+dt2;
      let ns=sp*(1-P.turnLoss*Math.abs(dt2)*(0.6+0.4*clamp(sp/P.sprintSpeed,0,1.5)));
      ns=ns<tgt?Math.min(tgt,ns+P.accel*lerp(0.6,1,clamp(sp/6.5,0,1))*((s.plantT<=0&&s.plantT>-0.2)?1.6:1)*dt):Math.max(tgt,
      ns-(sp>trote?P.frenoSprint:P.friction)*dt);
      s.vx=-Math.sin(nh)*ns;s.vz=-Math.cos(nh)*ns;
      if(s.sprinting&&Math.abs(dA)<0.35&&sp>trote)s.mom=Math.min(1,s.mom+dt/1.6);
      else s.mom=Math.max(0,s.mom-dt*(0.2+Math.abs(dt2)/Math.max(dt,0.001)*0.35));
      }
  }
  else{if(sp<=trote*1.02){const va=lento?lento*carga.vel:trote,t=toward(s.vx,s.vz,wx*va,wz*va,(wm>0.05?P.airAccel:P.airStop)*dt);s.vx=t[0];s.vz=t[1];}
    else{
      const nx=s.vx+wx*P.airAccel*0.6*dt,nz=s.vz+wz*P.airAccel*0.6*dt;
      const nl=Math.hypot(nx,nz)||1,contra=Math.max(0,-(s.vx*wx+s.vz*wz)/sp),keep=Math.max(trote,sp-(wm>0.05?P.airDrag+P.airBrake*contra:P.airStop)*dt); // hacia atrás o suelto, frena
      s.vx=nx/nl*keep;
      s.vz=nz/nl*keep;
    }
    }
  if(dashing)s.vy=0;else s.vy-=P.gravity*(s.vy<0?P.fallGravity:1)*dt;
  if(s.rising&&!inp.jumpHeld&&s.vy>0){s.vy*=P.jumpCut;s.rising=false;}if(s.vy<=0)s.rising=false;
  const hv=Math.hypot(s.vx,s.vz);if(hv<3)s.mom=0;
  const botado=s.invuln>0&&(wm<=0.05||s.vx*wx+s.vz*wz<0.7*hv); // recién le pegaron y va para donde lo tiraron, no para donde quiere: retrocede sin darle la espalda a quien le pegó
  if(hv>0.8&&!dashing&&s.aimT<=0&&!botado){
    const tf=Math.atan2(-s.vx,-s.vz);
    let d=tf-s.face;
    while(d>Math.PI)d-=6.283;
    while(d<-Math.PI)d+=6.283;
    s.face+=d*Math.min(1,(s.skidT>0?2:(s.jlock&&!s.onGround?0:(s.jt===2&&!s.onGround?4:16)))*dt);
  }
  const mx=s.vx*dt,my=s.vy*dt,mz=s.vz*dt;
  const maxD=Math.max(Math.abs(mx),Math.abs(my),Math.abs(mz),0);
  const pad=Math.min(4,2.5+maxD);
  const NB=qBoxes(s.x-pad,s.x+pad,s.z-pad,s.z+pad).slice();
  const sub=Math.max(1,Math.min(8,Math.ceil(maxD/0.16)));
  const dtSub=dt/sub;
  const canStand=(px,py,pz)=>{for(const o of NB)if(overlaps(o,px,py,pz,alto))return false;return true;};
  // hasta dónde sube el pie: lo más alto que quede al alcance del paso. Dos losas montadas (la explanada del Templo) no son un muro
  const pisa=()=>{let y=-1e9;for(const o of NB)if(o.y1-s.y<=STEP&&o.y1>y&&overlaps(o,s.x,s.y,s.z,alto))y=o.y1;return y;};
  // desatasco suave si una geometría recién cargada o una esquina deja al jugador solapado
  for(let pass=0;pass<2;pass++){
    let fixed=false;
    for(const b of NB){
      if(!overlaps(b,s.x,s.y,s.z,alto))continue;
      if(b.y1-s.y<=STEP&&b.y1-s.y>EPS){const y=pisa();if(canStand(s.x,y,s.z)){s.y=y;fixed=true;continue;}}
      const dx0=(s.x+R)-b.x0,dx1=b.x1-(s.x-R),dz0=(s.z+R)-b.z0,dz1=b.z1-(s.z-R);
      const m=Math.min(dx0,dx1,dz0,dz1);
      if(m>0&&m<=0.48){
        if(m===dx0)s.x=b.x0-R-EPS*2;
        else if(m===dx1)s.x=b.x1+R+EPS*2;
        else if(m===dz0)s.z=b.z0-R-EPS*2;
        else s.z=b.z1+R+EPS*2;
        fixed=true;
      }
    }
    if(!fixed)break;
  }
  const NUDGES=[0.06,-0.06,0.12,-0.12,0.18,-0.18,0.24,-0.24,0.28,-0.28]; // hasta 28 cm: los muros en curva o en diagonal van en dientes de 25
  const moveAxis=(axis,delta)=>{
    if(!delta)return;
    const other=axis==="x"?"z":"x";
    s[axis]+=delta;
    for(const b of NB){
      if(!overlaps(b,s.x,s.y,s.z,alto))continue;
      if(s.onGround&&b.y1-s.y<=STEP&&b.y1-s.y>EPS){const y=pisa();if(canStand(s.x,y,s.z)){s.y=y;continue;}}
      // deslizamiento suave alrededor de marcos de puerta y esquinas angostas
      if(s.onGround&&b.y1>s.y+STEP){
        let nudged=false;
        for(const n of NUDGES){
          const tx=axis==="x"?s.x:s.x+n,tz=axis==="z"?s.z:s.z+n;
          if(!overlaps(b,tx,s.y,tz,alto)&&canStand(tx,s.y,tz)){
            const step=Math.sign(n)*Math.min(Math.abs(n),Math.max(Math.abs(delta)*1.25,0.035));
            if(Math.abs(step)>=Math.abs(n)-1e-4){
              s[other]+=n;
              nudged=true;
            }else{
              const ix=axis==="x"?s.x-delta:s.x+step,iz=axis==="z"?s.z-delta:s.z+step;
              if(canStand(ix,s.y,iz)){
                s[axis]-=delta;
                s[other]+=step;
                nudged=true;
              }
            }
            break;
          }
        }
        if(nudged)continue;
      }
      if(axis==="x"){
        if(delta>0){s.x=b.x0-R-EPS*2;s.wallNx=-1;}else{s.x=b.x1+R+EPS*2;s.wallNx=1;}
        s.wallNz=0;s.vx=0;
      }else{
        if(delta>0){s.z=b.z0-R-EPS*2;s.wallNz=-1;}else{s.z=b.z1+R+EPS*2;s.wallNz=1;}
        s.wallNx=0;s.vz=0;
      }
      if(!s.onGround&&b.y1>s.y+0.6){s.wallT=0.14;s.wallTouch=true;}
    }
  };
  const wasGround=s.onGround,vyb=s.vy;
  let landedGround=false;
  for(let i=0;i<sub;i++){
    moveAxis("x",s.vx*dtSub);
    moveAxis("z",s.vz*dtSub);
    const prevY=s.y,stepY=s.vy*dtSub,yTol=Math.max(STEP,Math.abs(stepY)+0.05);
    s.y+=stepY;
    let gSub=false;
    for(const b of NB){
      if(!overlaps(b,s.x,s.y,s.z,alto))continue;
      if(stepY<=0&&prevY>=b.y1-yTol){s.y=b.y1;s.vy=0;gSub=true;}
      else if(stepY>0&&prevY+alto<=b.y0+yTol){s.y=b.y0-alto;s.vy=0;s.rising=false;}
      else{
        const dx0=(s.x+R)-b.x0,dx1=b.x1-(s.x-R),dz0=(s.z+R)-b.z0,dz1=b.z1-(s.z-R);
        const m=Math.min(dx0,dx1,dz0,dz1);
        if(m===dx0){s.x=b.x0-R-EPS*2;s.vx=0;}
        else if(m===dx1){s.x=b.x1+R+EPS*2;s.vx=0;}
        else if(m===dz0){s.z=b.z0-R-EPS*2;s.vz=0;}
        else{s.z=b.z1+R+EPS*2;s.vz=0;}
      }
    }
    if(!gSub&&s.vy<=0){
      for(const b of NB)if(s.x+R>b.x0&&s.x-R<b.x1&&s.z+R>b.z0&&s.z-R<b.z1&&Math.abs(s.y-b.y1)<=EPS*4&&b.y0<s.y){gSub=true;
      s.y=b.y1;
      s.vy=0;
      break;
      }
    }
    s.onGround=gSub;
    if(gSub)landedGround=true;
  }
  // bajada suave de escaleras, soleras y rampas sin "rebotar" en el aire
  if(wasGround&&!landedGround&&!didJump&&s.vy<=0&&!dashing){
    let bestY=-1e9;
    for(const b of NB){
      if(s.x+R>b.x0&&s.x-R<b.x1&&s.z+R>b.z0&&s.z-R<b.z1&&b.y1<s.y+EPS&&b.y1>=s.y-0.38&&b.y1>bestY){
        if(canStand(s.x,b.y1,s.z))bestY=b.y1;
      }
    }
    if(bestY>-1e8){s.y=bestY;s.vy=0;landedGround=true;}
  }
  s.onGround=landedGround;
  if(s.wallTouch&&!s.onGround&&s.vy<-P.wallSlide){s.vy=-P.wallSlide;if(Math.random()<0.3)puff(s.x,s.y+0.9,s.z,1,0xa39b8c,0.6,0.5);}
  if(!wasGround&&s.onGround){const hvL=Math.hypot(s.vx,s.vz);s.jlock=false;
    if(s.flipT<=0&&hvL>4.5&&(-vyb>11.5*Math.sqrt(P.fallGravity)||(s.jt===1&&-vyb>7))){
      s.flipT=s.flipDur=0.5;
      s.flipAxis=0;
      s.flipDir=1;
      land(-vyb*0.35,j);
      puff(s.x,s.y+0.1,s.z,10,0xa39b8c,3,1.2);
    }
    else{if(s.flipT>0&&s.flipAxis===0&&s.flipDur>0.5)s.flipT=0;land(-vyb,j);}
    s.jt=0;}
  solAparta(j,xAntes,zAntes,wx,wz,dt); // las criaturas grandes ocupan lugar (cuerpos-solidos.js)
  if(s.y<-45)respawn(j);
}

