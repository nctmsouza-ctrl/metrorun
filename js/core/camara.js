/* Cyber-Vet · js/core/camara.js — animación del jugador, cámara y efectos de ambiente.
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
  if(!charge&&dg.grounded&&sp>7&&Math.random()<0.1)puff(dog.position.x,dog.position.y+0.03,dog.position.z,1,0x6a5aa8,0.6,0.7);
}
function animate(dt,inp){
  const s=st,hv=Math.hypot(s.vx,s.vz);animT+=dt;
  s.sqv+=(1-s.sq)*180*dt;s.sqv*=Math.max(0,1-14*dt);s.sq+=s.sqv*dt;
  if(hv>0.8&&!s.sliding){let om=6.2832*lerp(0.5+0.4*hv,1.15+0.16*hv,clamp((hv-1.5)/2,0,1));
    if(hv>2.6&&s.onGround&&s.flipT<=0&&s.skidT<=0){ // pie de apoyo anclado: la fase avanza según la velocidad real
      const e=0.05,Lt=16*V,Ls2=15*V,fx=ff=>{const q=runLeg(ff,hv,0);return[Lt*Math.sin(q.th)+Ls2*Math.sin(q.th-q.kn),-(Lt*Math.cos(q.th)+Ls2*Math.cos(q.th-q.kn))];};
      const f=s.phase,a0=fx(f),a1=fx(f+e),b0=fx(f+Math.PI),b1=fx(f+Math.PI+e),useA=a0[1]<=b0[1],d=-(useA?(a1[0]-a0[0]):(b1[0]-b0[0]))/e;
      if(d>0.08)om=clamp(hv/d,om*0.8,om*1.35);
      if(s.lastA!==undefined&&useA!==s.lastA&&hv>3){const vv=clamp(hv/9,0.3,1);tone(105+Math.random()*45,50,0.07,"triangle",0.028*vv);puff(s.x,s.y+0.03,s.z,Math.round(1+2*vv)+(Math.abs(s.acc)>12?3:0),Math.abs(s.acc)>12?0xb9a6ff:0x6fd0ff,1.1+vv,0.5);}
      s.lastA=useA;}
    s.omS=(s.omS||om)+(om-(s.omS||om))*Math.min(1,16*dt);s.phase+=dt*s.omS;}
  if(s.wallTouch&&!s.onGround){const tf=Math.atan2(s.wallNx,s.wallNz);let d=tf-s.face;while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;s.face+=d*Math.min(1,12*dt);}
  {let df=s.face-s.pface;while(df>Math.PI)df-=6.283;while(df<-Math.PI)df+=6.283;s.pface=s.face;s.turnV+=(df/Math.max(dt,0.001)-s.turnV)*Math.min(1,10*dt);
  s.acc+=((hv-s.phv)/Math.max(dt,0.001)-s.acc)*Math.min(1,9*dt);s.phv=hv;
  const tb=s.onGround?clamp(-s.turnV*hv*0.03,-0.5,0.5):0;s.bank+=(tb-s.bank)*Math.min(1,12*dt);}
  player.position.set(IP.x,IP.y,IP.z);player.rotation.y=s.face;player.scale.set(1,1,1);
  {const hasIn=Math.hypot(inp.ix,inp.iz)>0.1;if(hv>3.2&&s.onGround&&hasIn)s.runT=(s.runT||0)+dt;else if(hv<2.5)s.runT=0;else if(!hasIn)s.runT=Math.max(0,(s.runT||0)-dt*1.5);
   if(Math.abs(s.cutS||0)>1.1)s.runT=Math.max(0,(s.runT||0)-dt*0.9);} // frenar o cortar fuerte reinicia la fase de arranque
  poseCharacter(s,hv,dt,inp);footIK(dt,hv);
  if(FP||(st.invuln>0&&Math.floor(st.invuln*20)%2===0))player.visible=false;else player.visible=true;
  // perro
  if(charge&&!(campaign?.active()&&paused)){const e=charge.e;const tx=charge.ph===0?e.x:st.x,tz=charge.ph===0?e.z:st.z;let dx=tx-dog.position.x,dz=tz-dog.position.z;const d=Math.hypot(dx,dz)||1;const spd=charge.ph===0?34:20;
    dog.position.x+=dx/d*Math.min(d,spd*dt);dog.position.z+=dz/d*Math.min(d,spd*dt);dog.position.y+=((charge.ph===0?e.y:st.y)-dog.position.y)*Math.min(1,12*dt);dog.rotation.y=Math.atan2(-dx,-dz);
    if(charge.ph===0&&d<1.3){hitEnemy(e,45*dmgMul(),dx,dz,10,1.3);puff(dog.position.x,dog.position.y+0.5,dog.position.z,16,0xffe14a,5,3);tone(120,60,0.2,"sawtooth",0.06);charge.ph=1;}
    else if(charge.ph===1&&d<1.8)charge=null;
    charge&&(charge.t+=dt);if(charge&&charge.t>4)charge=null;
  }else{const fw=Math.sin(s.face),fz=Math.cos(s.face);const tx=s.x+fw*1.7+Math.cos(s.face)*0.9,tz=s.z+fz*1.7-Math.sin(s.face)*0.9;
    dg.vx+=((tx-dog.position.x)*220-dg.vx*26)*dt;dg.vz+=((tz-dog.position.z)*220-dg.vz*26)*dt;
    const dsp0=Math.hypot(dg.vx,dg.vz),mx=Math.max(8,hv*1.3+6);if(dsp0>mx){dg.vx*=mx/dsp0;dg.vz*=mx/dsp0;}
    dog.position.x+=dg.vx*dt;dog.position.z+=dg.vz*dt;
    if(s.onGround)dg.gY=s.y;const pa=!s.onGround;if(pa&&!dg.pAir&&s.vy>6)dg.hop=0.1;dg.pAir=pa;
    if(dg.hop>0){dg.hop-=dt;if(dg.hop<=0&&dg.grounded){dg.vy=5.4;dg.grounded=false;}}
    if(dg.grounded){const dy=dg.gY-dog.position.y;dog.position.y+=dy*(1-Math.exp(-12*dt));if(dy<-0.15){dg.grounded=false;dg.vy=0;}}
    else{dg.vy-=28*dt;dog.position.y+=dg.vy*dt;if(dog.position.y<=dg.gY&&dg.vy<=0){dog.position.y=dg.gY;dg.vy=0;dg.grounded=true;puff(dog.position.x,dog.position.y+0.05,dog.position.z,3,0x8f7ad8,1.2,0.6);}}
  }
  dogPose(dt,hv);
  if(s.onGround&&!s.sliding&&hv>7&&Math.random()<0.12)puff(s.x,s.y+0.03,s.z,1,0x6a5aa8,0.8,0.8);
}
let FP=false,fpG=true,fpVy=0,fpDip=0,fpEye=1.62,fpRoll=0;const PMIN=()=>FP?-1.45:-0.3,PMAX=()=>FP?1.45:1.25;
const fpGun=voxO(GUN,V*0.9,0,0,0);fpGun.position.set(0.2,-0.2,-0.5);fpGun.rotation.set(0.02,0.07,0);fpGun.visible=false;camera.add(fpGun);scene.add(camera);
function setFP(v){FP=v;fpGun.visible=v;cam.pitch=clamp(cam.pitch,PMIN(),PMAX());try{localStorage.setItem("cv_fp",v?"1":"0");}catch(e){}}
try{if(localStorage.getItem("cv_fp")==="1")setTimeout(()=>setFP(true),0);}catch(e){}
function updCamera(dt,inp){
  const s=st,hv=Math.hypot(s.vx,s.vz);cam.yaw+=inp.cx*2.2*P.sens*dt;cam.pitch=clamp(cam.pitch+inp.cy*1.4*P.sens*dt,PMIN(),PMAX());
  const kx=1-Math.exp(-14*dt),ky=1-Math.exp(-7*dt);cam.fx+=(s.x-cam.fx)*kx;cam.fz+=(s.z-cam.fz)*kx;cam.fy+=((s.y+1.3)-cam.fy)*ky;
  const targetDist=P.camDist+clamp(hv-P.runSpeed,0,12)*0.1;cam.dist+=(targetDist-cam.dist)*Math.min(1,4*dt);
  const cp=Math.cos(cam.pitch),dx=Math.sin(cam.yaw)*cp,dy=Math.sin(cam.pitch),dz=Math.cos(cam.yaw)*cp;let dist=cam.dist;
  // una sola consulta a la grilla para todo el tramo jugador→cámara (antes: 24 pointInBox por cuadro); mismos 24 puntos de muestra
  {const ex=cam.fx+dx*cam.dist,ez=cam.fz+dz*cam.dist,L=qBoxes(Math.min(cam.fx,ex)-0.26,Math.max(cam.fx,ex)+0.26,Math.min(cam.fz,ez)-0.26,Math.max(cam.fz,ez)+0.26);
   if(L.length)for(let t=0.08;t<=1.0001;t+=0.04){const px=cam.fx+dx*cam.dist*t,py=cam.fy+dy*cam.dist*t+0.2,pz=cam.fz+dz*cam.dist*t;let hit=false;
     for(const b of L)if(px>b.x0-0.25&&px<b.x1+0.25&&py>b.y0-0.25&&py<b.y1+0.25&&pz>b.z0-0.25&&pz<b.z1+0.25){hit=true;break;}
     if(hit){dist=Math.max(1.2,cam.dist*(t-0.06));break;}}}
  s.shake*=Math.max(0,1-9*dt);const sh=s.shake;
  camera.position.set(cam.fx+dx*dist+(Math.random()-0.5)*sh,cam.fy+dy*dist+0.2+(Math.random()-0.5)*sh,cam.fz+dz*dist+(Math.random()-0.5)*sh);
  if(FP){const bob=s.onGround?Math.sin(performance.now()*0.0125)*Math.min(hv,10)*0.0045:0;
    if(s.onGround&&!fpG&&fpVy<-4)fpDip=Math.min(0.28,-fpVy*0.014);fpG=s.onGround;fpVy=s.vy;fpDip*=Math.exp(-9*dt);
    fpEye+=((s.sliding?0.9:1.62)-fpEye)*Math.min(1,14*dt);
    camera.position.set(IP.x,IP.y+fpEye+bob-fpDip+(Math.random()-0.5)*sh,IP.z);
    camera.lookAt(IP.x-dx,camera.position.y-dy,IP.z-dz);
    {const fl=Math.hypot(dx,dz)||1,fx=-dx/fl,fz=-dz/fl,str=(s.vx*(-fz)+s.vz*fx)/P.sprintSpeed;fpRoll+=(clamp(str,-1,1)*0.035-fpRoll)*Math.min(1,8*dt);camera.rotateZ(-fpRoll);}}
  else camera.lookAt(cam.fx,cam.fy+0.35,cam.fz);
  const tf=(FP?78:CONFIG.mundo.campoVision)+clamp(hv-P.runSpeed,0,16)*1.2+(s.dashT>0?6:0);cam.fov+=(tf-cam.fov)*Math.min(1,6*dt);
  if(Math.abs(camera.fov-cam.fov)>0.02){camera.fov=cam.fov;camera.updateProjectionMatrix();}
}
/* ---- ambiente ---- */
let tAmb=0,ventT=0;
let introT=0;
function updUse(){if(started&&!introT&&!campaign?.active()){introT=1;toast("ENTRA POR LAS PUERTAS CON NEÓN (PUNTOS AMARILLOS)","#ffd23f");}let best=null,bd=1e9;const targets=campaign?.active()?campaign.points.filter(point=>!point.used):[];if(!campaign?.arena())targets.push(...USE);for(const u of targets){const d=Math.hypot(st.x-u.x,st.z-u.z);if(d<u.r&&Math.abs(st.y-u.y)<(u.height||3)&&d<bd){bd=d;best=u;}}useCur=best;
  hintEl.style.display=(best&&started&&!paused)?"block":"none";if(best)hintEl.textContent=(TOUCHDEV?"TOCA · ":"E · ")+best.txt;if(TOUCHDEV){const u=$("tbU");if(u)u.style.display=best&&started&&!paused?"flex":"none";}
  let ins=false;for(const r of INTR){if(st.x>r.x0&&st.x<r.x1&&st.z>r.z0&&st.z<r.z1&&st.y>=r.y0&&st.y<r.y1){ins=true;break;}}rain.visible=!ins;}
// humo de los incendios: un solo THREE.Points (antes: 1 Sprite + 1 SpriteMaterial por bocanada, hasta 150)
let SMK=null;
function mkSmoke(){const n=SMOKE.length*5,g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(n*3),3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute("aSize",new THREE.BufferAttribute(new Float32Array(n),1).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute("aAlpha",new THREE.BufferAttribute(new Float32Array(n),1).setUsage(THREE.DynamicDrawUsage));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:true,
    uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{map:{value:null},color:{value:new THREE.Color(0x18161c)},uScale:{value:600}}]),
    vertexShader:"attribute float aSize;attribute float aAlpha;varying float vA;uniform float uScale;\n#include <fog_pars_vertex>\nvoid main(){vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_PointSize=aSize*uScale/-mvPosition.z;gl_Position=projectionMatrix*mvPosition;vA=aAlpha;\n#include <fog_vertex>\n}",
    fragmentShader:"uniform sampler2D map;uniform vec3 color;varying float vA;\n#include <fog_pars_fragment>\nvoid main(){if(vA<0.002)discard;gl_FragColor=vec4(color,texture2D(map,gl_PointCoord).a*vA);\n#include <fog_fragment>\n}"});
  m.uniforms.map.value=smokeTex;SMK=new THREE.Points(g,m);SMK.frustumCulled=false;scene.add(SMK);}
function updFX(dt){const t=tAmb;
  for(const b of BEAMS){b.pv.rotation.y=b.yaw+Math.sin(t*b.speed+b.ph)*b.sweep;b.pv.rotation.x=b.tilt+Math.sin(t*0.37+b.ph)*0.07;}
  if(SMOKE.length){if(!SMK)mkSmoke();const P=SMK.geometry.attributes.position.array,Z=SMK.geometry.attributes.aSize.array,A=SMK.geometry.attributes.aAlpha.array;let j=0;
    for(const f of SMOKE){const near=Math.abs(f.x-st.x)<420&&Math.abs(f.z-st.z)<420;for(const p of f.sp){if(!near){A[j++]=0;continue;}const u=(t*0.05+p.ph)%1;
      P[j*3]=f.x+p.dx*u*6+u*u*14;P[j*3+1]=f.y+u*46*f.s;P[j*3+2]=f.z+p.dx*u*3;Z[j]=(3+u*17)*f.s;A[j]=0.55*(1-u)*Math.min(1,u*5);j++;}}
    SMK.material.uniforms.uScale.value=RH*0.5*camera.projectionMatrix.elements[5];
    for(const k of ["position","aSize","aAlpha"])SMK.geometry.attributes[k].needsUpdate=true;}
  for(const b of BLINK){const on=((t/b.per+b.ph)%1)<0.5;b.m.visible=on;b.g.visible=on;}
  if(CROSS.mats.length){const off=(Math.sin(t*21)>0.6&&Math.sin(t*1.3)>0.55)||((t*0.37)%1<0.04);const k=off?0.12:0.92+0.08*Math.sin(t*40);CROSS.mats[0].opacity=k;CROSS.mats[1].opacity=0.55*k;}}
function updAmbient(dt){tAmb+=dt;if(campaign?.arena()){updUse();rain.visible=true;}else{updFX(dt);updLights(dt);updZone(dt);updUse();}
  for(let i=0;i<RAIN;i++){const r=rainSeed[i];r[1]-=30*dt;if(r[1]<0)r[1]+=30;
    const x=st.x+r[0],z=st.z+r[2],y=r[1];const o=i*6;rainPos[o]=x;rainPos[o+1]=y;rainPos[o+2]=z;rainPos[o+3]=x-0.08;rainPos[o+4]=y-0.9;rainPos[o+5]=z;}
  rainGeo.attributes.position.needsUpdate=true;
  if(campaign?.arena())return;
  for(const f of flyers){const a=tAmb*f.sp+f.ph;const x=f.cx+Math.cos(a)*f.R,z=f.cz+Math.sin(a)*f.R;f.g.position.set(x,f.y+Math.sin(tAmb+f.ph)*0.8,z);f.g.rotation.y=-a-(f.sp>0?0:Math.PI)+(f.sp>0?Math.PI/2:-Math.PI/2)*0;f.g.rotation.y=Math.atan2(-Math.cos(a)*Math.sign(f.sp),Math.sin(a)*Math.sign(f.sp));}
  ventT-=dt;if(ventT<=0){ventT=0.16;for(const [x,z] of vents)puff(x,0.1,z,1,0x8a8aa8,0.25,2.4,-0.6,0.9);}
}
