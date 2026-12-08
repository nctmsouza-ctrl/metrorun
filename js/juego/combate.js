/* Cyber-Vet · js/juego/combate.js — habilidades, enemigos, campamentos, luces dinámicas y ambiente por barrio.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= Combate ================= */
const enemies=[];
const HAB=CONFIG.habilidades;
const SK=[{n:"DARDO",k:"1",lvl:HAB.dardo.nivel,cost:HAB.dardo.energia,cd:HAB.dardo.recarga},{n:"PULSO",k:"2",lvl:HAB.pulso.nivel,cost:HAB.pulso.energia,cd:HAB.pulso.recarga},{n:"PERRO",k:"3",lvl:HAB.perro.nivel,cost:HAB.perro.energia,cd:HAB.perro.recarga},{n:"VÍNCULO",k:"4",lvl:HAB.vinculo.nivel,prof:"vet",cost:HAB.vinculo.energia,cd:HAB.vinculo.recarga}];
const skUnlocked=i=>prog.lvl>=SK[i].lvl&&(!SK[i].prof||prog.prof===SK[i].prof);
// proyectiles propios y enemigos
const shots=[],ebolts=[];
for(let i=0;i<36;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.12,0.7),new THREE.MeshBasicMaterial({color:0x7fe9ff}));m.visible=false;scene.add(m);const g=glow(0x22e8ff,1.4,1.4,0.9);m.add(g);shots.push({m,a:false,vx:0,vy:0,vz:0,life:0,dmg:0});}
for(let i=0;i<20;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(0.2,0.2,0.2),new THREE.MeshBasicMaterial({color:0xff3050}));m.visible=false;scene.add(m);const g=glow(0xff2040,1.6,1.6,0.9);m.add(g);ebolts.push({m,a:false,vx:0,vy:0,vz:0,life:0});}
const nova=new THREE.Mesh(new THREE.RingGeometry(0.9,1,40),new THREE.MeshBasicMaterial({color:0x22e8ff,transparent:true,opacity:0.9,side:THREE.DoubleSide,depthWrite:false,fog:false}));nova.rotation.x=-Math.PI/2;nova.visible=false;scene.add(nova);let novaT=0;
const _d=new THREE.Vector3();
function pointInBox(x,y,z,pad){for(const b of qBoxes(x-pad-0.01,x+pad+0.01,z-pad-0.01,z+pad+0.01)){if(x>b.x0-pad&&x<b.x1+pad&&y>b.y0-pad&&y<b.y1+pad&&z>b.z0-pad&&z<b.z1+pad)return b;}return null;}
// rayo cámara→mira contra las cajas de la zona: una sola consulta a la grilla y prueba exacta por planos (antes: 95 pointInBox)
function rayHit(L,px,py,pz,dx,dy,dz,t0,t1){let best=t1;
  for(const b of L){let a=t0,c=best;
    if(Math.abs(dx)<1e-9){if(px<=b.x0||px>=b.x1)continue;}else{let p=(b.x0-px)/dx,q=(b.x1-px)/dx;if(p>q){const w=p;p=q;q=w;}if(p>a)a=p;if(q<c)c=q;if(a>c)continue;}
    if(Math.abs(dy)<1e-9){if(py<=b.y0||py>=b.y1)continue;}else{let p=(b.y0-py)/dy,q=(b.y1-py)/dy;if(p>q){const w=p;p=q;q=w;}if(p>a)a=p;if(q<c)c=q;if(a>c)continue;}
    if(Math.abs(dz)<1e-9){if(pz<=b.z0||pz>=b.z1)continue;}else{let p=(b.z0-pz)/dz,q=(b.z1-pz)/dz;if(p>q){const w=p;p=q;q=w;}if(p>a)a=p;if(q<c)c=q;if(a>c)continue;}
    if(a<best)best=a;}
  return best;}
function aimDir(ox,oy,oz){
  camera.getWorldDirection(_d);const cx=camera.position.x,cy=camera.position.y,cz=camera.position.z;
  const ax=cx+_d.x*3,az=cz+_d.z*3,bx=cx+_d.x*60,bz=cz+_d.z*60;
  const T=rayHit(qBoxes(Math.min(ax,bx)-0.01,Math.max(ax,bx)+0.01,Math.min(az,bz)-0.01,Math.max(az,bz)+0.01),cx,cy,cz,_d.x,_d.y,_d.z,3,60);
  let tx=camera.position.x+_d.x*T-ox,ty=camera.position.y+_d.y*T-oy,tz=camera.position.z+_d.z*T-oz;let l=Math.hypot(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;
  let best=null,ba=0.2;for(const e of enemies){const ex=e.x-ox,ey=e.y+e.h*0.5-oy,ez=e.z-oz,el=Math.hypot(ex,ey,ez);if(el>42||el<1)continue;const dot=(ex*tx+ey*ty+ez*tz)/el;const ang=Math.acos(clamp(dot,-1,1));if(ang<ba){ba=ang;best=[ex/el,ey/el,ez/el];}}
  return best||[tx,ty,tz];}
function castDart(){
  const s=shots.find(q=>!q.a);
  if(!s)return false;
  const armed=campaign?.active();
  const weapon=armed?backpack.shot():null;
  if(armed&&!weapon){st.cd[0]=0.4;return false;}
  const ox=st.x,oy=st.y+1.35,oz=st.z,d=aimDir(ox,oy,oz);
  const speed=weapon?.powered?52:42,offset=armed?0.25:0.7;
  s.a=true;s.life=1.3;s.dmg=(weapon?.damage||HAB.dardo.dano)*dmgMul();
  s.vx=d[0]*speed;s.vy=d[1]*speed;s.vz=d[2]*speed;
  s.m.position.set(ox+d[0]*offset,oy+d[1]*offset,oz+d[2]*offset);
  s.m.lookAt(s.m.position.x+d[0],s.m.position.y+d[1],s.m.position.z+d[2]);s.m.visible=true;
  if(weapon){
    st.cd[0]=weapon.rate;
    s.m.material.color.setHex(weapon.powered?0xffc76f:0x7fe9ff);
  }
  st.aimT=0.35;st.face=Math.atan2(-d[0],-d[2]);tone(900,420,0.07,"square",0.025);return true;
}
function castPulse(){
  novaT=0.32;nova.visible=true;nova.position.set(st.x,st.y+0.15,st.z);puff(st.x,st.y+0.3,st.z,18,0x22e8ff,7,2);tone(160,60,0.3,"sawtooth",0.06);st.shake=Math.max(st.shake,0.15);
  for(const e of enemies.slice()){if(Math.hypot(e.x-st.x,e.z-st.z)<HAB.pulso.radio&&Math.abs(e.y-st.y)<4){hitEnemy(e,HAB.pulso.dano*dmgMul(),e.x-st.x,e.z-st.z,10,0.7);}}
  return true;}
let charge=null;
function castDog(){let best=null,bd=HAB.perro.alcance;for(const e of enemies){const d=Math.hypot(e.x-st.x,e.z-st.z);if(d<bd){bd=d;best=e;}}
  if(!best){toast("SIN OBJETIVO","#ff8a1f");return false;}charge={e:best,ph:0,t:0};tone(220,500,0.2,"triangle",0.05);return true;}
function castLink(){
  camera.getWorldDirection(_d);let dx=_d.x,dz=_d.z;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
  st.vx=dx*26;st.vz=dz*26;st.vy=7.5;st.onGround=false;st.sliding=false;st.dashT=0.1;st.airJumps=1;st.dashes=1;st.face=Math.atan2(-dx,-dz);
  dog.position.set(st.x-dx,st.y,st.z-dz);puff(st.x,st.y+0.2,st.z,14,0xffe14a,4,2);tone(300,1100,0.25,"sawtooth",0.05);st.shake=Math.max(st.shake,0.12);return true;}
function trySkill(i){if(!skUnlocked(i)||st.cd[i]>0)return;const S=SK[i];if(st.en<S.cost){if(i>0)toast("SIN ENERGÍA","#ff8a1f");return;}
  const ok=[castDart,castPulse,castDog,castLink][i]();if(ok){st.en-=S.cost;if(i!==0||!campaign?.active())st.cd[i]=S.cd;}}
function hurt(n){if(st.invuln>0||st.hp<=0)return;st.hp-=n;st.invuln=0.55;st.shake=Math.max(st.shake,0.25);flashK=1;tone(120,50,0.2,"sawtooth",0.06);popup("-"+Math.round(n),st.x,st.y+2,st.z,"#ff5060");
  if(st.hp<=0){toast("FUERA DE COMBATE","#ff5060");if(campaign?.active())campaign.recordDeath();respawn();st.hp=hpMax();st.en=enMax();st.invuln=1.5;}}
function addXP(n){prog.xp+=n;let up=false;while(prog.xp>=need(prog.lvl)){prog.xp-=need(prog.lvl);prog.lvl++;up=true;}
  if(up){st.hp=hpMax();st.en=enMax();toast("¡NIVEL "+prog.lvl+"!");tone(400,1200,0.4,"triangle",0.06);puff(st.x,st.y+0.5,st.z,24,0xffd23f,5,5);
    if(prog.lvl===2)setTimeout(()=>toast("NUEVA HABILIDAD: PULSO (2)"),2300);if(prog.lvl===3)setTimeout(()=>toast("NUEVA HABILIDAD: PERRO (3)"),2300);
    if(prog.lvl>=8&&!prog.prof&&!campaign?.active())openProf();}
  saveProg();}
/* ---- enemigos ---- */
const RBODY={w:6,h:4,d:10,f:(x,y,z)=>{if(y===0&&(x===2||x===3)&&z%3!==1)return"c";return y===3?"T":"t";}};
const RHEAD={w:5,h:4,d:4,f:(x,y,z)=>{if(y===0)return(x===0||x===4)?"T":null;if(z===0&&y===1&&(x===1||x===3))return"R";if(z===0&&y===3&&x===2)return"r";return"t";}};
const RLEG={w:2,h:3,d:2,f:()=>"T"},RTAIL={w:1,h:1,d:7,f:(x,y,z)=>z>4?"T":"T"};
const DRB={w:8,h:3,d:8,f:(x,y,z)=>{if(z===0&&y===1&&x>=2&&x<=5)return"R";if(y===0)return"D";return"d";}};
const DRR={w:7,h:1,d:1,f:()=>"g"};
const ratGeo={body:voxGeo(RBODY,0.05,0,0.15,0),head:voxGeo(RHEAD,0.05,0,0.15,0),leg:voxGeo(RLEG,0.05,0,-0.15,0),tail:voxGeo(RTAIL,0.05,0,0,0)};
const droneGeo={body:voxGeo(DRB,0.06,0,0,0),rot:voxGeo(DRR,0.06,0,0,0)};
function makeRat(){const g=new THREE.Group();g.add(new THREE.Mesh(ratGeo.body,voxMat));const h=new THREE.Mesh(ratGeo.head,voxMat);h.position.set(0,0.02,-0.4);g.add(h);
  for(const [x,z] of [[-0.12,-0.3],[0.12,-0.3],[-0.12,0.3],[0.12,0.3]]){const l=new THREE.Mesh(ratGeo.leg,voxMat);l.position.set(x,0.18,z);g.add(l);}
  const t=new THREE.Mesh(ratGeo.tail,voxMat);t.position.set(0,0.28,0.65);t.rotation.x=0.5;g.add(t);
  const gl=glow(0xff2040,0.7,0.7,0.8);gl.position.set(0,0.4,-0.62);g.add(gl);return g;}
function makeDrone(){const g=new THREE.Group();g.add(new THREE.Mesh(droneGeo.body,voxMat));g.rotors=[];
  for(const [x,z] of [[-0.34,-0.34],[0.34,-0.34],[-0.34,0.34],[0.34,0.34]]){const r=new THREE.Mesh(droneGeo.rot,voxMat);r.position.set(x,0.16,z);g.add(r);g.rotors.push(r);}
  const gl=glow(0xff2040,1.5,1.5,0.8);gl.position.set(0,0,-0.3);g.add(gl);return g;}
function spawnEnemy(){}
function eOverlap(e,x,z){for(const b of qBoxes(x-e.r-0.1,x+e.r+0.1,z-e.r-0.1,z+e.r+0.1)){if(b.tag==="f")continue;if(x+e.r>b.x0&&x-e.r<b.x1&&z+e.r>b.z0&&z-e.r<b.z1&&e.y+e.h>b.y0&&e.y<b.y1)return b;}return null;}
function moveEnemy(e,dt){let nx=e.x+e.vx*dt;if(eOverlap(e,nx,e.z)){if(e.type==="rat")e.dir*=-1;}else e.x=nx;let nz=e.z+e.vz*dt;if(!eOverlap(e,e.x,nz))e.z=nz;e.x=clamp(e.x,WX0+3,WX1-3);e.z=clamp(e.z,WZ0+3,WZ1-3);}
function hitEnemy(e,dmg,kx,kz,kb,stun){e.hp-=dmg;e.flash=0.12;e.prov=8;for(const o of enemies)if(o.camp===e.camp)o.prov=Math.max(o.prov,6);const l=Math.hypot(kx,kz)||1;e.kx=kx/l*kb;e.kz=kz/l*kb;e.stun=Math.max(e.stun,stun||0.15);popup(String(Math.round(dmg)),e.x,e.y+e.h+0.6,e.z,"#ffe14a");tone(260,120,0.06,"square",0.03);
  if(e.hp<=0)killEnemy(e);}
function killEnemy(e){const i=enemies.indexOf(e);if(i<0)return;removeEnemy(e);if(e.zm)zCorpse(e);if(e.type==="zombie")campaign?.onZombieDeath?.(e);if(e.camp&&e.camp.slots[e.slot]===e)e.camp.slots[e.slot]={t:28+Math.random()*14};
  puff(e.x,e.y+0.4,e.z,16,e.type==="rat"?0xff2040:0xffa030,5,4);const base=(e.type==="rat"?12:22)*(1+0.32*(e.lvl-1)),xp=Math.max(1,Math.round(base*clamp(1+0.12*(e.lvl-prog.lvl),0.25,1.6)));
  prog.kills++;popup("+"+xp+" XP",e.x,e.y+1.4,e.z,"#22e8ff");addXP(xp);if(charge&&charge.e===e)charge.ph=1;}
// paseo dentro del campamento; deja la velocidad en _wm (antes era una función creada por enemigo en cada cuadro)
const _wm=[0,0];
function wander(e,sp){_wm[0]=_wm[1]=0;if(e.wt<=0){e.wt=rr(2,5);const a=rr(0,6.283),r=rr(0,e.camp.radius);e.tx=e.home.x+Math.cos(a)*r;e.tz=e.home.z+Math.sin(a)*r;}
  const tx=e.tx-e.x,tz=e.tz-e.z,td=Math.hypot(tx,tz);if(td>0.8){_wm[0]=tx/td*sp;_wm[1]=tz/td*sp;}}
function updEnemy(e,dt){
  if(e.type==="zombie"){campaign.updateZombie(e,dt);return;}
  const dx=st.x-e.x,dz=st.z-e.z,d=Math.max(0.001,Math.hypot(dx,dz));e.cool-=dt;e.flash-=dt;e.ph+=dt;e.prov-=dt;e.wt-=dt;
  const hx0=e.home.x-e.x,hz0=e.home.z-e.z,hd=Math.max(0.001,Math.hypot(hx0,hz0)),safe=inSafe(st.x,st.z)||st.hp<=0;
  if(hd>e.leash)e.ret=true;else if(e.ret&&hd<5){e.ret=false;e.hp=Math.min(e.max,e.hp+e.max*0.5);}
  const agg=!e.ret&&!safe&&(d<e.aggro||e.prov>0);let mx=0,mz=0;
  if(e.stun>0)e.stun-=dt;
  else if(e.type==="rat"){
    if(agg){mx=dx/d*e.speed;mz=dz/d*e.speed;if(d<1.15*e.sc&&st.y<1.3&&e.cool<=0){hurt(4+e.lvl*1.3);e.cool=0.9;e.kx=-dx/d*4;e.kz=-dz/d*4;}}
    else if(e.ret){mx=hx0/hd*e.speed*1.1;mz=hz0/hd*e.speed*1.1;}else{wander(e,e.speed*0.4);mx=_wm[0];mz=_wm[1];}}
  else{
    if(agg){const rad=d>13?1:d<8?-1:0;mx=(dx/d*rad+(-dz/d)*e.dir*0.7)*e.speed;mz=(dz/d*rad+(dx/d)*e.dir*0.7)*e.speed;
      if(d<e.aggro+8&&e.cool<=0){e.cool=rr(1.8,2.6);const b=ebolts.find(q=>!q.a);if(b){b.a=true;b.dmg=4+e.lvl*1.2;b.life=3.5;const tx=st.x-e.x,ty=st.y+1-e.y,tz=st.z-e.z,l=Math.hypot(tx,ty,tz);b.vx=tx/l*15;b.vy=ty/l*15;b.vz=tz/l*15;b.m.position.set(e.x,e.y,e.z);b.m.visible=true;tone(300,150,0.1,"sawtooth",0.02);}}}
    else if(e.ret){mx=hx0/hd*e.speed*1.2;mz=hz0/hd*e.speed*1.2;}else{wander(e,e.speed*0.45);mx=_wm[0];mz=_wm[1];}
    e.y=2.6+Math.sin(e.ph*2)*0.3;}
  e.vx=mx+e.kx;e.vz=mz+e.kz;e.kx*=Math.max(0,1-7*dt);e.kz*=Math.max(0,1-7*dt);moveEnemy(e,dt);
  e.g.position.set(e.x,e.y,e.z);
  const mv=Math.hypot(mx,mz),fx=agg||mv<0.2?Math.atan2(-dx,-dz):Math.atan2(-mx,-mz);
  if(e.type==="rat"){e.g.rotation.y=fx;e.g.position.y=mv>0.3?Math.abs(Math.sin(e.ph*14))*0.06:0;}else{e.g.rotation.y=fx;for(const r of e.g.rotors)r.rotation.y+=dt*40;}
  e.g.scale.setScalar((e.flash>0?1.2:1)*e.sc);
  const y=e.y+e.h+0.5;e.lb.visible=d<34;if(e.lb.visible)e.lb.position.set(e.x,y+0.55,e.z);
  if(e.hp<e.max){e.hb.visible=e.hf.visible=true;e.hb.position.set(e.x,y,e.z);e.hf.position.set(e.x,y,e.z);e.hb.scale.set(1.1,0.14,1);e.hf.scale.set(1.0*Math.max(0.02,e.hp/e.max),0.1,1);}else e.hb.visible=e.hf.visible=false;
}
/* ---- luces dinámicas: las 6 fuentes más cercanas ---- */
const LP=[];for(let i=0;i<6;i++){const l=new THREE.PointLight(0xffffff,0,36,1.2);scene.add(l);LP.push({l,src:null,k:0});}
let lpT=0;
function updLights(dt){lpT-=dt;
  if(lpT<=0){lpT=0.25;const best=[];for(const s of LS){const dx=s.x-camera.position.x,dz=s.z-camera.position.z,dy=s.y-camera.position.y,d2=dx*dx+dz*dz+dy*dy*(s.in?5:0.3);if(d2>2600)continue;
      if(best.length<6||d2<best[best.length-1].d2){best.push({s,d2});best.sort((a,b)=>a.d2-b.d2);if(best.length>6)best.pop();}}
    const want=best.map(b=>b.s);for(const p of LP)p.keep=p.src&&want.includes(p.src);
    const free=want.filter(s=>!LP.some(p=>p.src===s));let fi=0;
    for(const p of LP){if(!p.keep){p.pend=null;if(p.k<=0.04&&fi<free.length){p.src=free[fi++];p.l.position.set(p.src.x,p.src.y,p.src.z);p.l.color.setHex(p.src.col);p.l.distance=p.src.in?16:36;p.l.decay=p.src.in?1.5:1.2;p.keep=true;}}}}
  for(const p of LP){const tgt=p.keep?1:0;p.k+=(tgt-p.k)*Math.min(1,5*dt);p.l.intensity=1.5*p.k*(p.src?p.src.k*(p.src.in?1.15:1):1)*(p.src&&p.src.fire?0.7+0.45*Math.sin(tAmb*13+p.src.x)*Math.sin(tAmb*7.3+p.src.z):1);}}
/* ---- ambiente por barrio ---- */
const _zc=new THREE.Color(),_z2=new THREE.Color();
function ss(a,b,x){x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);}
function mixField(f,w,pf,hubF){_zc.setRGB(0,0,0);for(let q=0;q<4;q++){_z2.setHex(DIS[q][f]);_zc.r+=_z2.r*w[q];_zc.g+=_z2.g*w[q];_zc.b+=_z2.b*w[q];}
  _z2.setHex(DIS[4][f]);_zc.lerp(_z2,pf);_z2.setHex(DIS[5][f]);_zc.lerp(_z2,hubF);return _zc;}
const zF=new THREE.Color(0x07160f),zA=new THREE.Color(0x4a8a6a),zH=new THREE.Color(0x5aaa80),zG=new THREE.Color(0x0a160e);let zInit=false;
function updZone(dt){const dz=districtAt(st.x,st.z),D=DIS[dz],k=zInit?Math.min(1,1.4*dt):1;zInit=true;
  zF.lerp(_z2.setHex(D.fog),k);zA.lerp(_z2.setHex(D.amb),k);zH.lerp(_z2.setHex(D.hs),k);zG.lerp(_z2.setHex(D.hg),k);
  scene.fog.color.copy(zF);scene.background.copy(zF);ambL.color.copy(zA);hemiL.color.copy(zH);hemiL.groundColor.copy(zG);
  if(dz!==st.zone){if(st.zone!==undefined)toast(DIS[dz].n,DIS[dz].col);st.zone=dz;}}
/* ---- campamentos de mobs ---- */
const lvCache={};
const lvMat={};
function lvSprite(text,col){const k=text+col;if(!lvCache[k]){const c=mkCanvas(128,32),x=c.getContext("2d");x.font="bold 22px monospace";x.textAlign="center";x.textBaseline="middle";x.lineWidth=5;x.strokeStyle="#000";x.strokeText(text,64,17);x.fillStyle=col;x.fillText(text,64,17);lvCache[k]=new THREE.CanvasTexture(c);}
  const s=new THREE.Sprite(lvMat[k]||(lvMat[k]=new THREE.SpriteMaterial({map:lvCache[k],fog:false,depthTest:false,transparent:true})));s.scale.set(2.2,0.55,1);s.renderOrder=11;return s;}
function lvColor(lv){const d=lv-prog.lvl;return d<=-3?"#9aa4b0":d<=1?"#7dff7a":d<=3?"#ffe14a":"#ff5a4a";}
// un material por tinte (antes: un clon de voxMat por submalla de cada enemigo, que nunca se liberaba)
const TINTM={};
function tintModel(g,col){const m=TINTM[col]||(TINTM[col]=voxMat.clone());if(m.color.getHex()!==col)m.color.setHex(col);g.traverse(o=>{if(o.isMesh&&o.material===voxMat)o.material=m;});}
const HBMAT=new THREE.SpriteMaterial({color:0x000000,fog:false,depthTest:false}),HFMAT=new THREE.SpriteMaterial({color:0xff3050,fog:false,depthTest:false});
function spawnMob(c,slot){const type=c.type;
  for(let k=0;k<14;k++){const a=rr(0,6.283),r=rr(1,c.radius),x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r;
    if(type==="rat"&&eOverlap({r:0.7,h:0.7,y:0},x,z))continue;if(type==="drone"&&eOverlap({r:0.8,h:0.6,y:2.6},x,z))continue;
    const m=type==="rat"?makeRat():makeDrone();tintModel(m,c.tint);m.scale.setScalar(c.scale);scene.add(m);
    const hb=new THREE.Sprite(HBMAT),hf=new THREE.Sprite(HFMAT);
    hb.visible=hf.visible=false;scene.add(hb);scene.add(hf);hb.renderOrder=hf.renderOrder=10;
    const lb=lvSprite("Lv "+c.lvl,lvColor(c.lvl));lb.visible=false;scene.add(lb);
    const hp=(type==="rat"?24:30)*(1+0.38*(c.lvl-1)),sc=c.scale;
    const e={type,camp:c,slot,lvl:c.lvl,sc,home:{x:c.x,z:c.z},aggro:type==="rat"?15:24,leash:c.radius+28,wt:rr(0,3),tx:x,tz:z,ret:false,prov:0,
      g:m,hb,hf,lb,x,y:type==="rat"?0:2.6,z,r:(type==="rat"?0.4:0.45)*sc,h:(type==="rat"?0.6:0.5)*sc,hp,max:hp,speed:type==="rat"?rr(5,6.4):3.2,cool:rr(0.5,2),kx:0,kz:0,stun:0,flash:0,dir:Math.random()<0.5?1:-1,ph:Math.random()*6,vx:0,vz:0};
    enemies.push(e);c.slots[slot]=e;return;}}
function removeEnemy(e){const i=enemies.indexOf(e);if(i>=0)enemies.splice(i,1);scene.remove(e.g);if(e.hb)scene.remove(e.hb,e.hf,e.lb);}
function updCamps(dt){for(const c of CAMPS){const d=Math.hypot(c.x-st.x,c.z-st.z);
  if(!c.active&&d<110){c.active=true;c.slots=[];for(let i=0;i<c.count;i++){c.slots[i]=null;spawnMob(c,i);}}
  else if(c.active&&d>165){for(const s of c.slots)if(s&&s.g)removeEnemy(s);c.active=false;c.slots=[];}
  else if(c.active){for(let i=0;i<c.count;i++){const s=c.slots[i];if(!s||(s.t!==undefined&&(s.t-=dt)<=0&&d>22))spawnMob(c,i);}}}}
let spawnT=0,flashK=0;const flashEl=$("flash");
function updCombat(dt){updCorpses(dt);
  // enfriamientos y energía
  for(let i=0;i<4;i++)st.cd[i]=Math.max(0,st.cd[i]-dt);
  st.en=Math.min(enMax(),st.en+(10+prog.lvl*0.6)*dt);st.invuln-=dt;st.aimT-=dt;
  if(flashK>0){flashK=Math.max(0,flashK-dt*2.2);flashEl.style.opacity=flashK;}
  // aparición
  if(!campaign?.active())updCamps(dt);
  for(const e of enemies.slice())updEnemy(e,dt);
  // proyectiles propios
  for(const s of shots){if(!s.a)continue;s.life-=dt;const px=s.m.position.x+s.vx*dt,py=s.m.position.y+s.vy*dt,pz=s.m.position.z+s.vz*dt;
    let dead=s.life<=0;
    const steps=campaign?.active()?Math.max(1,Math.ceil(Math.hypot(s.vx,s.vy,s.vz)*dt/.32)):1;
    for(let step=1;!dead&&step<=steps;step++){
      const alpha=step/steps,x=lerp(s.m.position.x,px,alpha),y=lerp(s.m.position.y,py,alpha),z=lerp(s.m.position.z,pz,alpha);
      if(pointInBox(x,y,z,0)){dead=true;puff(x,y,z,6,0x7fe9ff,3,2);break;}
      for(const e of enemies){
        const ex=e.x-x,ey=e.y+e.h*0.5-y,ez=e.z-z;
        const hit=e.type==="zombie"
          ? ex*ex+ez*ez<(e.r+.18)**2&&y>=e.y&&y<e.y+e.h
          : ex*ex+ey*ey+ez*ez<(e.r+0.45)**2;
        if(!hit)continue;
        hitEnemy(e,s.dmg,s.vx,s.vz,5,0.2);puff(x,y,z,6,0x7fe9ff,3,2);dead=true;break;
      }
    }
    s.m.position.set(px,py,pz);if(dead){s.a=false;s.m.visible=false;}}
  // proyectiles enemigos
  for(const b of ebolts){if(!b.a)continue;b.life-=dt;const px=b.m.position.x+b.vx*dt,py=b.m.position.y+b.vy*dt,pz=b.m.position.z+b.vz*dt;let dead=b.life<=0;
    if(!dead&&pointInBox(px,py,pz,0))dead=true;
    if(!dead){const ex=st.x-px,ey=st.y+0.9-py,ez=st.z-pz;if(ex*ex+ey*ey+ez*ez<0.8*0.8){hurt(b.dmg||8);dead=true;}}
    b.m.position.set(px,py,pz);if(dead){b.a=false;b.m.visible=false;}}
  // pulso
  if(novaT>0){novaT-=dt;const k=1-novaT/0.32;nova.scale.setScalar(Math.max(0.1,k*6.8));nova.material.opacity=1-k;nova.position.set(st.x,st.y+0.15,st.z);if(novaT<=0)nova.visible=false;}
}

