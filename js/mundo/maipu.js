/* Cyber-Vet · js/mundo/maipu.js — mapa de Maipú: calles, Plaza de Maipú, barrio cívico, Templo Votivo y ensamblado del mundo.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= MAIPÚ · mapa a escala (1 px de la referencia = 1,4 m; origen = cruce Pajaritos × 5 de Abril) ================= */
const CAMPS=[];
function addCamp(q,x,z,type,name,tint,count,scale,lvl,radius){CAMPS.push({id:CAMPS.length,q,x,z,radius:radius||9,type,name,tint,count,scale,lvl,active:false,slots:[]});}
function dimc(c,f){const m=v=>Math.min(255,v*f|0);return (m(c>>16&255)<<16)|(m(c>>8&255)<<8)|m(c&255);}
const CONC=[0x262c3a,0x2e2622,0x2c2620,0x2a2428,0x2c3038,0x1c2a20,0x2e2420,0x28243a];
const MAPLOTS=[];
function accOf(q){return parseInt(DIS[q].col.replace("#","0x"));}
function slab(x0,x1,z0,z1,col,h,tag){h=h||0.15;const cx=(x0+x1)/2,cz=(z0+z1)/2,k="p|"+hx(dimc(col,2.6));box(cx,0,cz,x1-x0,h,z1-z0,k,k,false);addBox(cx,0,cz,x1-x0,h,z1-z0,tag||"f");}
function stack(x,y,z,w,h,d,side,roof,cell){box(x,y,z,w,h,d,side,roof||side,false,cell);addBox(x,y,z,w,h,d,"b");}
function curbLine(x0,x1,z0,z1,col,y){const ek="r|"+hx(0x8a8c94),w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2;y=y||0.16;topq(cx,y,z0+0.15,w,0.28,ek);topq(cx,y,z1-0.15,w,0.28,ek);topq(x0+0.15,y,cz,0.28,d,ek);topq(x1-0.15,y,cz,0.28,d,ek);}
function lotSlab(x0,x1,z0,z1,q,col){MAPLOTS.push([x0,x1,z0,z1,q]);slab(x0,x1,z0,z1,col||CONC[q]);curbLine(x0,x1,z0,z1,dimc(accOf(q),0.45));}
// caja rotada (eje Y) — para escombros, anillos y diagonales
function rbox(x,y,z,w,h,d,a,side,roof,coll){const c=Math.cos(a),s=Math.sin(a),hw=w/2,hd=d/2,y1=y+h;
  const P=(lx,yy,lz)=>[x+c*lx+s*lz,yy,z-s*lx+c*lz],N=(nx,nz)=>[c*nx+s*nz,-s*nx+c*nz];
  let n=N(0,1);quad(side,P(-hw,y,hd),P(hw,y,hd),P(hw,y1,hd),P(-hw,y1,hd),n[0],0,n[1],w/6,h/6);
  n=N(0,-1);quad(side,P(hw,y,-hd),P(-hw,y,-hd),P(-hw,y1,-hd),P(hw,y1,-hd),n[0],0,n[1],w/6,h/6);
  n=N(1,0);quad(side,P(hw,y,hd),P(hw,y,-hd),P(hw,y1,-hd),P(hw,y1,hd),n[0],0,n[1],d/6,h/6);
  n=N(-1,0);quad(side,P(-hw,y,-hd),P(-hw,y,hd),P(-hw,y1,hd),P(-hw,y1,-hd),n[0],0,n[1],d/6,h/6);
  quad(roof||side,P(-hw,y1,hd),P(hw,y1,hd),P(hw,y1,-hd),P(-hw,y1,-hd),0,1,0,1,1);
  if(coll){const ex=Math.abs(c)*hw+Math.abs(s)*hd,ez=Math.abs(s)*hw+Math.abs(c)*hd;addBox(x,y,z,ex*2,h,ez*2,"b");}}
// techo a dos aguas
function gable(x,y,z,w,d,h,key,alongX){key=key.replace(/^r\|/,"q|");const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,yt=y+h;
  if(alongX){const L=Math.hypot(d/2,h),ny=(d/2)/L,nz=h/L;
    quad(key,[x0,y,z1],[x1,y,z1],[x1,yt,z],[x0,yt,z],0,ny,nz,1,1);quad(key,[x1,y,z0],[x0,y,z0],[x0,yt,z],[x1,yt,z],0,ny,-nz,1,1);
    quad(key,[x1,y,z1],[x1,y,z0],[x1,yt,z],[x1,yt,z],1,0,0,1,1);quad(key,[x0,y,z0],[x0,y,z1],[x0,yt,z],[x0,yt,z],-1,0,0,1,1);}
  else{const L=Math.hypot(w/2,h),ny=(w/2)/L,nx=h/L;
    quad(key,[x1,y,z1],[x1,y,z0],[x,yt,z0],[x,yt,z1],nx,ny,0,1,1);quad(key,[x0,y,z0],[x0,y,z1],[x,yt,z1],[x,yt,z0],-nx,ny,0,1,1);
    quad(key,[x0,y,z1],[x1,y,z1],[x,yt,z1],[x,yt,z1],0,0,1,1,1);quad(key,[x1,y,z0],[x0,y,z0],[x,yt,z0],[x,yt,z0],0,0,-1,1,1);}}
/* ---- texto en letreros (sin marcas) ---- */
const TXT={};function txtTex(t,col){const k=t+col;if(TXT[k])return TXT[k];const c=mkCanvas(256,64),x=c.getContext("2d");
  x.fillStyle="#0a0618";x.fillRect(0,0,256,64);x.strokeStyle=col;x.lineWidth=4;x.strokeRect(4,4,248,56);
  x.fillStyle=col;x.textAlign="center";x.textBaseline="middle";let fs=40;x.font="bold "+fs+"px monospace";while(x.measureText(t).width>228&&fs>12){fs-=2;x.font="bold "+fs+"px monospace";}
  x.shadowColor=col;x.shadowBlur=6;x.fillText(t,128,34);return TXT[k]=nearest(new THREE.CanvasTexture(c));}
function tsign(t,col,x,y,z,face,w,h){const key="t|"+t+"|"+col,hw=w/2;
  if(face==="n")quad(key,[x-hw,y-h/2,z],[x+hw,y-h/2,z],[x+hw,y+h/2,z],[x-hw,y+h/2,z],0,0,1,1,1);
  else if(face==="s")quad(key,[x+hw,y-h/2,z],[x-hw,y-h/2,z],[x-hw,y+h/2,z],[x+hw,y+h/2,z],0,0,-1,1,1);
  else if(face==="e")quad(key,[x,y-h/2,z+hw],[x,y-h/2,z-hw],[x,y+h/2,z-hw],[x,y+h/2,z+hw],1,0,0,1,1);
  else quad(key,[x,y-h/2,z-hw],[x,y-h/2,z+hw],[x,y+h/2,z+hw],[x,y+h/2,z-hw],-1,0,0,1,1);
  const ci=parseInt(col.replace("#","0x")),gx=face==="e"?0.6:face==="w"?-0.6:0,gz=face==="n"?0.6:face==="s"?-0.6:0;glowAt(ci,x+gx,y,z+gz,w*1.4,h*2.4,0.3);lightAt(ci,x+gx*4,y,z+gz*4,0.6);}
/* ---- fortificaciones y escombros ---- */
const SANDK=roofKey(0x6a5a3e),SANDK2=roofKey(0x7a6a48),JERK=roofKey(0x7a7c84),DIRTK="g|"+hx(0x4a3424),CHARK=roofKey(0x221c1a);
function sandbags(x0,z0,x1,z1,rows){rows=rows||2;const L=Math.hypot(x1-x0,z1-z0),ax=Math.abs(x1-x0)>=Math.abs(z1-z0),n=Math.max(1,Math.round(L/1.1));
  for(let r=0;r<rows;r++)for(let i=0;i<n;i++){const t=(i+0.5+(r%2)*0.5)/n;if(t>1)continue;const x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;box(x,r*0.38,z,ax?1.0:0.62,0.38,ax?0.62:1.0,r%2?SANDK:SANDK2,r%2?SANDK:SANDK2,false);}
  const cx=(x0+x1)/2,cz=(z0+z1)/2;addBox(cx,0,cz,ax?L:0.8,rows*0.38,ax?0.8:L,"b");}
function jersey(x0,z0,x1,z1){const L=Math.hypot(x1-x0,z1-z0),ax=Math.abs(x1-x0)>=Math.abs(z1-z0),n=Math.max(1,Math.round(L/3.1));
  for(let i=0;i<n;i++){const t=(i+0.5)/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t,a=rn(-0.12,0.12);rbox(x,0,z,2.9,0.95,0.6,ax?a:Math.PI/2+a,JERK,JERK,false);
    if(i%2)flat(x,0.55,z,ax?2.0:0.64,0.14,ax?0.64:2.0,"e|"+hx(0xc8a020));}
  addBox((x0+x1)/2,0,(z0+z1)/2,ax?L:0.8,0.95,ax?0.8:L,"b");}
function wire(x0,z0,x1,z1){const L=Math.hypot(x1-x0,z1-z0),ax=Math.abs(x1-x0)>=Math.abs(z1-z0),n=Math.max(1,Math.round(L/2.6)),cx=(x0+x1)/2,cz=(z0+z1)/2,wk="r|"+hx(0x5a5a66);
  for(let i=0;i<=n;i++){const t=i/n;strip(x0+(x1-x0)*t,0,z0+(z1-z0)*t,0.12,1.3,0.12,0x3a3440);}
  for(const y of [0.45,0.85,1.2]){box(cx,y,cz,ax?L:0.05,0.05,ax?0.05:L,wk,wk,false);}
  for(let i=0;i<n*2;i++){const t=(i+0.5)/(n*2);box(x0+(x1-x0)*t,0.5+((i*7)%5)*0.15,z0+(z1-z0)*t,0.35,0.05,0.35,wk,wk,false);}
  addBox(cx,0,cz,ax?L:0.4,1.3,ax?0.4:L,"b");}
function rubble(x,z,r,n,y0){y0=y0||0;for(let i=0;i<n;i++){const a=rng()*6.283,d=Math.sqrt(rng())*r,s=rn(0.5,2.2)*(1-d/r*0.5),col=pk([0x4a4a52,0x3a3634,0x5a5048,0x2a2828,0x6a6058]);
    rbox(x+Math.cos(a)*d,y0,z+Math.sin(a)*d,s*rn(0.8,1.6),s*rn(0.3,0.8),s,rng()*3.14,roofKey(col),roofKey(dimc(col,1.15)),s>1.6);}
  if(rng()<0.5)for(let i=0;i<3;i++){const a=rng()*6.283;strip(x+Math.cos(a)*r*0.5,y0+rn(0.3,1.2),z+Math.sin(a)*r*0.5,0.12,rn(1.5,3.5),0.12,0x6a3a2a);}}
function dirt(x,z,w,d){topq(x,0.035,z,w,d,DIRTK);}
/* ---- fuego, humo, focos y parpadeos (se animan en updFX) ---- */
const FIRES=[],SMOKE=[],BEAMS=[],BLINK=[];let nSmoke=0;
const smokeTex=(function(){const c=mkCanvas(64,64),x=c.getContext("2d"),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,"rgba(255,255,255,.9)");g.addColorStop(.5,"rgba(255,255,255,.45)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
function fire(x,y,z,s,smoke){s=s||1;for(let i=0;i<3;i++)strip(x+rn(-0.6,0.6)*s,y,z+rn(-0.6,0.6)*s,rn(0.4,0.8)*s,rn(0.6,1.5)*s,rn(0.4,0.8)*s,pk([0xff5a10,0xff9a20,0xffd040]));
  glowAt(0xff6a10,x,y+1.2*s,z,5*s,5*s,0.55);lightAt(0xff6a20,x,y+1.6*s,z,0.9);LS[LS.length-1].fire=true;
  if(smoke!==false&&nSmoke<30){nSmoke++;const f={x,y:y+1.5*s,z,s,sp:[]};
    for(let i=0;i<5;i++)f.sp.push({ph:i/5,dx:rn(-1,1)});
    SMOKE.push(f);}
  FIRES.push({x,y,z});}
function beam(x,y,z,yaw,tilt,sweep,speed,col){const L=150,g=new THREE.CylinderGeometry(10,0.35,L,14,1,true);g.translate(0,L/2,0);
  const cols=[],p=g.attributes.position;for(let i=0;i<p.count;i++){const k=Math.pow(1-p.getY(i)/L,1.6);cols.push(k,k,k);}g.setAttribute("color",new THREE.Float32BufferAttribute(cols,3));
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:col||0xcfe6ff,vertexColors:true,transparent:true,opacity:0.1,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));
  const pv=new THREE.Object3D();pv.position.set(x,y,z);pv.rotation.order="YXZ";pv.add(m);scene.add(pv);m.frustumCulled=false;
  strip(x,y-0.4,z,1.0,0.8,1.0,0xeaf6ff);glowAt(0xeaf6ff,x,y,z,5,5,0.7);lightAt(0xdfefff,x,y-2,z,0.8);
  BEAMS.push({pv,yaw,tilt,sweep,speed:speed||0.3,ph:rng()*6.28});}
function blinker(x,y,z,col,per){const m=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.5,0.5),new THREE.MeshBasicMaterial({color:col}));m.position.set(x,y,z);scene.add(m);
  const g=glow(col,4,4,0.8);g.position.set(x,y,z);scene.add(g);BLINK.push({m,g,per:per||1.2,ph:rng()});}
/* ---- vehículos y estructuras militares ---- */
function truck(x,z,ax,col,burnt){return;const k=roofKey(burnt?0x1a1816:(col||0x3a4a2a)),L=7.2,W=2.6,lx=ax==="x"?L:W,lz=ax==="x"?W:L;
  box(x,0,z,lx,2.6,lz,k,roofKey(burnt?0x141210:dimc(col||0x3a4a2a,1.2)),false);addBox(x,0,z,lx,2.6,lz,"b");
  const cx=ax==="x"?x+L/2+0.9:x,cz=ax==="x"?z:z+L/2+0.9;box(cx,0,cz,ax==="x"?1.8:W,2.0,ax==="x"?W:1.8,k,k,false);addBox(cx,0,cz,ax==="x"?1.8:W,2.0,ax==="x"?W:1.8,"b");
  if(burnt&&rng()<0.6)fire(x,2.6,z,0.9,rng()<0.5);else if(!burnt)strip(cx+(ax==="x"?0.92:0),0.9,cz+(ax==="z"?0.92:0),ax==="x"?0.06:1.6,0.3,ax==="x"?1.6:0.06,0xfff0c0);}
function tank(x,z,a){return;const k=roofKey(0x3a4430),k2=roofKey(0x2e3626);rbox(x,0.4,z,7.4,1.5,3.6,a,k,k2,true);rbox(x,0,z,7.8,0.8,3.8,a,roofKey(0x1a1c18),roofKey(0x1a1c18),false);
  rbox(x,1.9,z,3.6,1.1,2.8,a,k,k2,false);const c=Math.cos(a),s=Math.sin(a);rbox(x+c*3.6,2.35,z-s*3.6,4.6,0.3,0.3,a,k2,k2,false);}
function watchtower(x,z,h,beamYaw){const pk_=roofKey(0x3a2c22);for(const [dx,dz] of [[-1.6,-1.6],[1.6,-1.6],[-1.6,1.6],[1.6,1.6]]){box(x+dx,0,z+dz,0.3,h,0.3,pk_,pk_,false);}addBox(x,0,z,3.6,h,3.6,"b");
  box(x,h,z,4.4,0.3,4.4,pk_,pk_,false);sandbagsRing(x,z,h);box(x,h+2.2,z,4.8,0.25,4.8,roofKey(0x2a2420),roofKey(0x2a2420),false);
  for(const [dx,dz] of [[-2,-2],[2,-2],[-2,2],[2,2]])box(x+dx,h,z+dz,0.15,2.2,0.15,pk_,pk_,false);
  if(beamYaw!=null)beam(x,h+1.6,z,beamYaw,0.95,1.1,0.25);}
function sandbagsRing(x,z,y){for(const [dx,dz,w,d] of [[0,-2.05,4.4,0.5],[0,2.05,4.4,0.5],[-2.05,0,0.5,3.6],[2.05,0,0.5,3.6]])box(x+dx,y+0.3,z+dz,w,0.75,d,SANDK,SANDK,false);}
function tent(x,z,w,d,col,ax){const k=roofKey(col);box(x,0,z,w,1.2,d,k,k,false);addBox(x,0,z,w,1.6,d,"b");gable(x,1.2,z,w,d,1.5,k,ax!=="z");}
/* ---- casas y blocks residenciales ---- */
const HSTY=["s0","s1","s2","s3","s4","p0","p1","s0","s2"],ROOFC=[0x6a2a1a,0x7a3622,0x3a3a44,0x5a6068,0x4a3a2a,0x2a2a34,0x7a4a2a];
let nFire=0;
function house(x,z,w,d,face,hot){const dest=rng()<0.24;
  if(dest){const h=rn(1.2,3.2);box(x,0,z,w,h,d,CHARK,roofKey(0x1a1614),false);addBox(x,0,z,w,h,d,"b");mmAdd(x,z,w,d);
    if(rng()<0.5)rbox(x,h,z,w*1.05,0.3,d*0.7,rn(-0.4,0.4),roofKey(pk(ROOFC)),roofKey(pk(ROOFC)),false);
    rubble(x+rn(-2,2),z+rn(-2,2),Math.min(w,d)*0.6,6);
    if(hot&&nFire<70&&rng()<0.18){nFire++;fire(x,h,z,rn(0.9,1.4),true);}return;}
  const fl=rng()<0.65?1:2,h=fl*3+0.15;box(x,0,z,w,h,d,"w|"+pk(HSTY),roofKey(0x1a1824),true,[3.4,3.1]);mmAdd(x,z,w,d);
  {const ns=face==="n"||face==="s",sg=(face==="n"||face==="e")?1:-1,off=rn(-0.25,0.25)*(ns?w:d),dx=ns?x+off:x+sg*(w/2+0.04),dz=ns?z+sg*(d/2+0.04):z+off,dc=pk([0x3a2418,0x1e2a3a,0x4a1a1a,0x2a2a2a]);
    flat(dx,0.15,dz,ns?1.3:0.08,2.35,ns?0.08:1.3,"r|"+hx(0x6a6670));flat(dx+(ns?0:sg*0.03),0.15,dz+(ns?sg*0.03:0),ns?1.0:0.08,2.15,ns?0.08:1.0,"r|"+hx(dc));
    if(rng()<0.5){strip(dx+(ns?0:sg*0.25),2.65,dz+(ns?sg*0.25:0),0.25,0.12,0.25,0xffd8a0);glowAt(0xffc880,dx+(ns?0:sg*0.5),2.6,dz+(ns?sg*0.5:0),2.2,2.2,0.35);}}
  if(rng()<0.72)gable(x,h,z,w+0.6,d+0.6,rn(1.2,2.2),roofKey(pk(ROOFC)),w>=d);
  else if(rng()<0.5)box(x+rn(-w/4,w/4),h,z+rn(-d/4,d/4),1.4,1.2,1.4,roofKey(0x5a6068),roofKey(0x6a7078),false);
  if(rng()<0.25){const c=pk([0xff2bd6,0x22e8ff,0xffd23f,0xff5a4a]);const fx=face==="n"?0:face==="s"?0:(face==="e"?w/2:-w/2),fz=face==="n"?d/2:face==="s"?-d/2:0;strip(x+fx,h-0.6,z+fz,face==="n"||face==="s"?w*0.6:0.1,0.18,face==="e"||face==="w"?d*0.6:0.1,c);}}
function slabBlock(x,z,w,d,h,hot){const dest=rng()<0.22,sty=pk(["p0","p1","g1","s1","p0","h0"]);
  if(dest){const h1=h*rn(0.45,0.75);stack(x,0,z,w,h1,d,"w|"+sty,CHARK,[4,3]);for(let i=0;i<4;i++){const ww=w*rn(0.15,0.4);box(x+rn(-w/2+ww/2,w/2-ww/2),h1,z,ww,rn(1,5),d*rn(0.6,1),"w|"+sty,CHARK,false,[4,3]);}
    rubble(x,z+(rng()<0.5?-1:1)*(d/2+3),6,10);if(hot&&nFire<70&&rng()<0.4){nFire++;fire(x+rn(-w/3,w/3),h1,z,1.6,true);}}
  else{h=Math.round(h/3)*3+0.15;stack(x,0,z,w,h,d,"w|"+sty,roofKey(0x16141e),[4,3]);
    for(const sg of [-1,1]){const ax=w>=d;const ex=ax?x:x+sg*(w/2+0.05),ez=ax?z+sg*(d/2+0.05):z;flat(ex,0.15,ez,ax?2.6:0.1,2.6,ax?0.1:2.6,"e|"+hx(0x3a2c1a));
      rbox(ax?x:x+sg*(w/2+0.9),2.9,ax?z+sg*(d/2+0.9):z,ax?3.6:1.8,0.25,ax?1.8:3.6,0,roofKey(0x3a3c44),roofKey(0x4a4c54),false);glowAt(0xffc880,ax?x:x+sg*(w/2+0.6),2.4,ax?z+sg*(d/2+0.6):z,3,2,0.35);}if(rng()<0.6)box(x+rn(-w/3,w/3),h,z,2.4,2,2.4,roofKey(0x4a4c58),roofKey(0x5a5c68),false);
    if(rng()<0.5)strip(x+rn(-w/3,w/3),h,z,0.15,rn(4,8),0.15,0x777788);if(rng()<0.3)blinker(x,h+2,z,0xff2030,1.4);}
  mmAdd(x,z,w,d);}
/* ---- recinto simple con puerta (búnker, base) ---- */
function room(cx,cz,W,D,H,face,wallK,o){o=o||{};const tk=0.5,DW=o.dw||3.6,DH=o.dh||3.2,k=wallK||roofKey(0x3a3c44);
  const seg=(x,z,w,d,y,h)=>{box(x,y,z,w,h,d,k,k,false);addBox(x,y,z,w,h,d,"b");};
  box(cx,0,cz,W,0.12,D,roofKey(o.floor||0x14161c),roofKey(o.floor||0x14161c),false);
  const sides={n:[0,1],s:[0,-1],e:[1,0],w:[-1,0]};
  for(const f of ["n","s","e","w"]){const [nx,nz]=sides[f],along=nz?W:D,fx=cx+nx*(W/2-tk/2),fz=cz+nz*(D/2-tk/2);
    if(f!==face){if(nz)seg(cx,fz,W,tk,0,H);else seg(fx,cz,tk,D-2*tk,0,H);continue;}
    const sw=(along-DW)/2;if(nz){seg(cx-DW/2-sw/2,fz,sw,tk,0,H);seg(cx+DW/2+sw/2,fz,sw,tk,0,H);seg(cx,fz,DW,tk,DH,H-DH);}
    else{seg(fx,cz-DW/2-sw/2,tk,sw,0,H);seg(fx,cz+DW/2+sw/2,tk,sw,0,H);seg(fx,cz,tk,DW,DH,H-DH);}}
  stack(cx,H,cz,W,0.4,D,roofKey(o.roof||0x2a2c34));botq(cx,H,cz,W,D,roofKey(0x16181e));
  INTR.push({x0:cx-W/2,x1:cx+W/2,z0:cz-D/2,z1:cz+D/2,y0:-1,y1:H});mmAdd(cx,cz,W,D);
  const [nx,nz]=sides[face];return {dx:cx+nx*W/2,dz:cz+nz*D/2,nx,nz};}

function carAt(x,z,ax,col,burnt){return;if(ANX.some(a=>Math.hypot(a.dx-x,a.dz-z)<6))return;const L=4.2,Wd=1.9,lx=ax==="x"?L:Wd,lz=ax==="x"?Wd:L,k=roofKey(burnt?0x15141a:col);
  box(x,0,z,lx,1.0,lz,k,k,false);addBox(x,0,z,lx,1.0,lz,"b");
  box(x,1.0,z,ax==="x"?2.2:Wd*0.9,0.62,ax==="z"?2.2:Wd*0.9,roofKey(0x0a0e18),k,false);
  if(burnt){if(rng()<0.5){strip(x,1.0,z,0.5,0.5,0.5,0xff4a10);glowAt(0xff4a10,x,1.5,z,3.4,3.4,0.5);lightAt(0xff4a10,x,1.6,z,0.5);}return;}
  const s=L/2+0.03,hl=0xfff0c0,tl=0xff2030;
  if(ax==="x"){for(const e of [-0.6,0.6]){strip(x+s,0.55,z+e,0.06,0.2,0.4,hl);strip(x-s,0.55,z+e,0.06,0.2,0.4,tl);}glowAt(tl,x-s-0.2,0.6,z,2.4,1.1,0.4);}
  else{for(const e of [-0.6,0.6]){strip(x+e,0.55,z+s,0.4,0.2,0.06,hl);strip(x+e,0.55,z-s,0.4,0.2,0.06,tl);}glowAt(tl,x,0.6,z-s-0.2,2.4,1.1,0.4);}
  if(rng()<0.35)flat(x,1.64,z,0.9,0.1,0.5,"e|"+hx(pk([0xffd23f,0x22e8ff,0xff2bd6])));}
const CARC=[0x7a1a28,0x1a3a6a,0x2a2a38,0x6a6a78,0x1a5a48,0x8a5a1a,0x3a2a6a,0xb8b8c8];

/* ---- vegetación ---- */
function tree(x,z,kind,y0){y0=y0||0;const hgt=rn(3.5,6);
  if(kind==="dead"){const k=roofKey(0x1c1a20);box(x,y0,z,0.5,hgt,0.5,k,k,false);addBox(x,y0,z,0.5,hgt,0.5,"b");
    for(let i=0;i<4;i++){const a=i*1.57+rn(0,0.5),l=rn(1.2,2.2),yy=y0+hgt*rn(0.5,0.95);box(x+Math.cos(a)*l/2,yy,z+Math.sin(a)*l/2,Math.abs(Math.cos(a))*l+0.2,0.2,Math.abs(Math.sin(a))*l+0.2,k,k,false);}
    if(rng()<0.4)glowAt(0xff3050,x,y0+hgt,z,1.6,1.6,0.3);return;}
  const tk=roofKey(0x2a1c14),c1="g|"+hx(pk([0x2a7a48,0x2e8a50,0x24704a])),c2="g|"+hx(pk([0x3aa05a,0x3a9a62,0x46b870]));
  box(x,y0,z,0.55,hgt,0.55,tk,tk,false);addBox(x,y0,z,0.55,hgt,0.55,"b");
  box(x,y0+hgt-0.8,z,rn(3.8,5.2),2,rn(3.8,5.2),c1,c1,false);box(x,y0+hgt+1.0,z,rn(2.4,3.4),1.6,rn(2.4,3.4),c2,c2,false);
  for(let i=0;i<4;i++){const a=rng()*6.28,r=rn(1.2,2);strip(x+Math.cos(a)*r,y0+hgt+rn(-0.2,1.6),z+Math.sin(a)*r,0.25,0.25,0.25,pk([0x40ffa0,0xff2bd6,0x22e8ff]));}
  if(rng()<0.35)glowAt(0x40ffa0,x,y0+hgt+0.6,z,5,4,0.2);}
function shrub(x,z){const k="g|"+hx(pk([0x2a6a3a,0x328a4a,0x3a7a40])),s=rn(1.1,2.2);box(x,0,z,s,rn(0.6,1.1),s*rn(0.8,1.2),k,k,false);if(rng()<0.5)strip(x+rn(-0.4,0.4),0.9,z+rn(-0.4,0.4),0.2,0.2,0.2,pk([0xff2bd6,0x40ffa0,0xffd23f]));}
function grass(x,z,w,d){const k="g|"+hx(pk([0x24502c,0x2a6034,0x1c4426]));topq(x,0.04,z,w,d,k);}
function pathQuad(x0,z0,x1,z1,w,key,y){y=y||0.05;const dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz),nx=-dz/l*w/2,nz=dx/l*w/2;
  quad(key,[x0-nx,y,z0-nz],[x0+nx,y,z0+nz],[x1+nx,y,z1+nz],[x1-nx,y,z1-nz],0,1,0,1,1);}
function segDist(px,pz,x0,z0,x1,z1){const dx=x1-x0,dz=z1-z0,t=Math.max(0,Math.min(1,((px-x0)*dx+(pz-z0)*dz)/(dx*dx+dz*dz)));return Math.hypot(px-(x0+t*dx),pz-(z0+t*dz));}

/* ---- TORRE MAIPÚ: edificio completo, 7 pisos de departamentos (28), vestíbulo y azotea ---- */
const TW={x:-81.5,z:-229,W:44,D:26,FH:5.6,NF:8};
const APTI=["bowl","lantern","fish","dragon","coin","star","cup","bolt","sun","mount","flame","heart","palm","wave","glass","eye","gear","pepper","guitar","skull"];
const APTC=[0x22e8ff,0xff2bd6,0xffb030,0x5dff8a,0xff5a4a,0xa77dff,0xffd23f,0x40d0ff];
const DOOR={x:TW.x,z:TW.z+16};
function floorY(k){return k===0?0.17:k*TW.FH+0.5;}
function goFloor(k){const NF=TW.NF,F=floorY(k);
  if(k===0){tpTo(TW.x,F,TW.z-9.6,Math.PI);toast("PLANTA BAJA","#20ffd0");}
  else if(k===NF){tpTo(TW.x-14.4,F,TW.z,-Math.PI/2);toast("AZOTEA","#20ffd0");}
  else{tpTo(TW.x,F,TW.z+0.6,-Math.PI/2);toast("PISO "+k,"#20ffd0");}}
function buildTorre(){
  const TX=TW.x,TZ=TW.z,FH=TW.FH,NF=TW.NF,E=21.7,Zc=12.7,th=0.5,H=210,T=NF*FH+0.5,tl=0x20ffd0;
  const wc=roofKey(0x1b2438),sl=roofKey(0x10162a),cl=roofKey(0x1c2038);
  function wall(ax,fix,a0,a1,y0,y1,thk,ops,key){key=key||wc;ops=(ops||[]).slice().sort((p,q)=>p[0]-q[0]);
    const P=(a,b,ya,yb)=>{if(b-a<0.02||yb-ya<0.02)return;const c=(a+b)/2;
      if(ax==="x"){box(TX+c,ya,TZ+fix,b-a,yb-ya,thk,key,key,false);addBox(TX+c,ya,TZ+fix,b-a,yb-ya,thk,"b");}
      else{box(TX+fix,ya,TZ+c,thk,yb-ya,b-a,key,key,false);addBox(TX+fix,ya,TZ+c,thk,yb-ya,b-a,"b");}};
    let cur=a0;for(const o of ops){P(cur,o[0],y0,y1);P(o[0],o[1],y0,o[2]);P(o[0],o[1],o[3],y1);cur=o[1];}P(cur,a1,y0,y1);}
  const ec="e|"+hx(dimc(tl,0.45));
  function glass(ax,fix,a,b,ya,yb){const c=(a+b)/2;
    if(ax==="x"){addBox(TX+c,ya,TZ+fix,b-a,yb-ya,0.2,"b");for(const e of [a,b])flat(TX+e,ya,TZ+fix,0.12,yb-ya,0.18,ec);flat(TX+c,yb-0.06,TZ+fix,b-a,0.12,0.18,ec);flat(TX+c,ya,TZ+fix,b-a,0.12,0.18,ec);}
    else{addBox(TX+fix,ya,TZ+c,0.2,yb-ya,b-a,"b");for(const e of [a,b])flat(TX+fix,ya,TZ+e,0.18,yb-ya,0.12,ec);flat(TX+fix,yb-0.06,TZ+c,0.18,0.12,b-a,ec);flat(TX+fix,ya,TZ+c,0.18,0.12,b-a,ec);}}
  // losas
  for(let k=1;k<=NF;k++){const y=k*FH;box(TX,y,TZ,TW.W,0.5,TW.D,sl,k===NF?roofKey(0x1a2028):sl,false);addBox(TX,y,TZ,TW.W,0.5,TW.D,"b");botq(TX,y,TZ,TW.W,TW.D,cl);}
  box(TX,0,TZ,TW.W-0.8,0.17,TW.D-0.8,roofKey(0x0e1424),roofKey(0x0e1424),false);
  mmAdd(TX,TZ,TW.W,TW.D);INTR.push({x0:TX-22,x1:TX+22,z0:TZ-13,z1:TZ+13,y0:-1,y1:NF*FH});
  // ---- planta baja: vestíbulo ----
  wall("x",-Zc,-21.95,21.95,0,FH,th,[]);wall("x",Zc,-21.95,21.95,0,FH,th,[[-4.5,4.5,0,4.6]]);wall("z",-E,-12.45,12.45,0,FH,th);wall("z",E,-12.45,12.45,0,FH,th);
  for(const [x,z] of [[-12,-4],[12,-4],[-12,5],[12,5]]){box(TX+x,0,TZ+z,1.2,FH,1.2,wc,wc,false);addBox(TX+x,0,TZ+z,1.2,FH,1.2,"b");flat(TX+x,0.3,TZ+z+0.62,0.3,FH-0.6,0.05,"e|"+hx(dimc(tl,0.6)));}
  {const k1=roofKey(0x12303a);box(TX,0,TZ+3,9,1.1,1.2,k1,k1,false);addBox(TX,0,TZ+3,9,1.1,1.2,"b");flat(TX,1.1,TZ+3,9.1,0.08,1.3,"e|"+hx(tl));
   for(const x of [-16,16]){const k2=roofKey(0x1a2a40);box(TX+x,0,TZ+7,4,0.5,1.4,k2,k2,false);addBox(TX+x,0,TZ+7,4,0.5,1.4,"b");}
   flat(TX,0.2,TZ-12.35,3.2,3.2,0.08,"e|"+hx(dimc(tl,0.7)));flat(TX-1.8,0.2,TZ-12.3,0.2,3.4,0.1,"e|"+hx(0xffffff));flat(TX+1.8,0.2,TZ-12.3,0.2,3.4,0.1,"e|"+hx(0xffffff));
   glowAt(tl,TX,1.8,TZ-11.8,6,5,0.45);lightAt(tl,TX,3,TZ-9,0.4);lightAt(0xffd8a8,TX,4.2,TZ+2,0.45);lightAt(0xff2bd6,TX-14,3,TZ+4,0.3);lightAt(0x22e8ff,TX+14,3,TZ+4,0.3);
   for(const x of [-8,8])flat(TX+x,FH-0.12,TZ,0.3,0.06,18,"e|"+hx(0xe8f4ff));
   for(const x of [-17,17])palmIn(TX+x,TZ-9,3.0);}
  USE.push({x:TX,z:TZ-10.6,y:0.17,r:2.8,txt:"ASCENSOR · E SUBIR · PLANTA BAJA",fn:()=>goFloor(1)});
  glowAt(tl,TX,4.2,TZ+13.2,9,5,0.4);sign("key","#20ffd0",TX,7.4,TZ+13.1,"n",5,5);
  flat(TX-5.1,0,TZ+13.1,0.3,4.8,0.2,"e|"+hx(tl));flat(TX+5.1,0,TZ+13.1,0.3,4.8,0.2,"e|"+hx(tl));flat(TX,4.7,TZ+13.1,10.5,0.3,0.2,"e|"+hx(tl));
  // ---- pisos 1..7: corredor + 4 departamentos ----
  const units=[{x0:-21.45,x1:-2.55,dw:-1.9,sg:-1,dx:-12.0},{x0:2.55,x1:21.45,dw:-1.9,sg:-1,dx:12.0},{x0:-21.45,x1:-0.15,dw:1.9,sg:1,dx:-10.8},{x0:0.15,x1:21.45,dw:1.9,sg:1,dx:10.8}];
  for(let k=1;k<NF;k++){const F=floorY(k),Yt=(k+1)*FH,ya=F+0.9,yb=F+4.0;
    wall("x",-Zc,-21.95,21.95,F,Yt,th,[[-17.5,-6.5,ya,yb],[6.5,17.5,ya,yb]]);glass("x",-Zc,-17.5,-6.5,ya,yb);glass("x",-Zc,6.5,17.5,ya,yb);
    wall("x",Zc,-21.95,21.95,F,Yt,th,[[-16.3,-5.3,ya,yb],[5.3,16.3,ya,yb]]);glass("x",Zc,-16.3,-5.3,ya,yb);glass("x",Zc,5.3,16.3,ya,yb);
    for(const sx of [-1,1]){const fx=sx*E;wall("z",fx,-12.45,12.45,F,Yt,th,[[-10,-3.5,ya,yb],[-1.2,1.2,ya,yb],[3.5,10,ya,yb]]);glass("z",fx,-10,-3.5,ya,yb);glass("z",fx,-1.2,1.2,ya,yb);glass("z",fx,3.5,10,ya,yb);}
    wall("x",-1.75,-21.45,21.45,F,Yt,0.3,[[-13.2,-10.8,F,F+3.0],[10.8,13.2,F,F+3.0]]);wall("x",1.75,-21.45,21.45,F,Yt,0.3,[[-12,-9.6,F,F+3.0],[9.6,12,F,F+3.0]]);
    wall("z",-2.4,-12.45,-1.9,F,Yt,0.3);wall("z",2.4,-12.45,-1.9,F,Yt,0.3);wall("z",0,1.9,12.45,F,Yt,0.3);
    // ascensor y luces del corredor
    flat(TX,F,TZ-1.55,3.2,3.1,0.06,"e|"+hx(dimc(tl,0.55)));flat(TX-1.7,F,TZ-1.55,0.18,3.3,0.08,"e|"+hx(0xffffff));flat(TX+1.7,F,TZ-1.55,0.18,3.3,0.08,"e|"+hx(0xffffff));
    for(const x of [-16,-8,0,8,16])flat(TX+x,Yt-0.08,TZ,0.4,0.06,2.4,"e|"+hx(0xe8f4ff));
    lightAt(0xbfe8ff,TX-12,F+3.9,TZ,0.3);lightAt(0xbfe8ff,TX+12,F+3.9,TZ,0.3);glowAt(tl,TX,F+1.6,TZ-1.2,5,4,0.3);
    USE.push({x:TX,z:TZ-0.2,y:F,r:2.6,txt:"ASCENSOR · E SUBIR · Q BAJAR · PISO "+k,fn:()=>goFloor(k+1),alt:()=>goFloor(k-1)});
    units.forEach((u,idx)=>{const own=(k===3&&idx===0),acc=own?tl:APTC[(k*3+idx*5+((rng()*8)|0))%APTC.length],wf=u.sg<0?-1.6:1.6,sz=wf-u.sg*0.05,face=u.sg<0?"n":"s";
      const mir=idx%2?-1:1;
      // marco y señal de la puerta
      flat(TX+u.dx-1.3,F,TZ+sz,0.14,3.1,0.1,"e|"+hx(acc));flat(TX+u.dx+1.3,F,TZ+sz,0.14,3.1,0.1,"e|"+hx(acc));flat(TX+u.dx,F+3.0,TZ+sz,2.74,0.14,0.1,"e|"+hx(acc));
      sign(own?"key":APTI[(k*4+idx*3+((rng()*20)|0))%APTI.length],"#"+acc.toString(16).padStart(6,"0"),TX+u.dx,F+3.7,TZ+sz,face,0.9,0.9,false);
      furnish(u,F,Yt,acc,mir,TX,TZ);});
  }
  // ---- azotea ----
  const A=T;beacon(TX,A+6,TZ,tl);
  for(const sx of [-1,1])for(const sz of [-1,1])strip(TX+sx*22.1,0,TZ+sz*13.1,0.6,A+0.2,0.6,tl);
  for(let k=1;k<=NF;k++){const y=k*FH;for(const sz of [-1,1])flat(TX,y,TZ+sz*13.02,44,0.14,0.08,ec);for(const sx of [-1,1])flat(TX+sx*22.02,y,TZ,0.08,0.14,26,ec);}
  for(const sz of [-1,1]){const b=roofKey(0x1a2434);box(TX,A,TZ+sz*12.8,44,1.1,0.25,b,b,false);addBox(TX,A,TZ+sz*12.8,44,1.1,0.25,"b");flat(TX,A+1.1,TZ+sz*12.8,44,0.08,0.3,"e|"+hx(dimc(tl,0.7)));}
  for(const sx of [-1,1]){const b=roofKey(0x1a2434);box(TX+sx*21.8,A,TZ,0.25,1.1,26,b,b,false);addBox(TX+sx*21.8,A,TZ,0.25,1.1,26,"b");flat(TX+sx*21.8,A+1.1,TZ,0.3,0.08,26,"e|"+hx(dimc(tl,0.7)));}
  {const kk=roofKey(0x1a2434);box(TX-18.4,A,TZ,3,3.4,3,kk,kk,false);addBox(TX-18.4,A,TZ,3,3.4,3,"b");flat(TX-16.85,A,TZ,0.1,3.0,2.2,"e|"+hx(tl));glowAt(tl,TX-16.5,A+1.6,TZ,4,4,0.4);}
  USE.push({x:TX-15.2,z:TZ,y:A,r:2.6,txt:"ASCENSOR · Q BAJAR · AZOTEA",fn:()=>toast("YA ESTÁS EN LA AZOTEA","#20ffd0"),alt:()=>goFloor(NF-1)});
  lightAt(tl,TX-18,A+4,TZ,0.4);lightAt(0xff2bd6,TX+18,A+3,TZ-8,0.4);
  for(const [x,z,k] of [[18.5,-9,0],[18.5,9,1],[-18.5,-9,1],[-18.5,9,0],[18.5,0,0]])tree(TX+x,TZ+z,k?"lush":"dead",A);
  for(const [x,z] of [[0,-10.6],[8,10.6],[-8,10.6]]){const c=roofKey(0x2a3040);box(TX+x,A,TZ+z,3,1.4,1.6,c,c,false);addBox(TX+x,A,TZ+z,3,1.4,1.6,"b");}
}
// mobiliario del departamento
function furnish(u,F,Yt,acc,mir,TX,TZ){const hw=(u.x1-u.x0)/2,ucx=TX+(u.x0+u.x1)/2,dz=TZ+u.dw,sg=u.sg;
  const W=(uu,v)=>[ucx+uu,dz+sg*v];
  const FB=(uu,v,a,b,y,h,col,coll)=>{const [x,z]=W(uu,v),k=roofKey(col);box(x,F+y,z,a,h,b,k,k,false);if(coll!==false)addBox(x,F+y,z,a,h,b,"b");};
  const FE=(uu,v,a,b,y,h,col)=>{const [x,z]=W(uu,v);flat(x,F+y,z,a,h,b,"e|"+hx(col));};
  const dk=dimc(acc,0.5),tint=dimc(acc,0.25);
  FB(-mir*(hw-2.0),2.4,3.6,4.2,0,3.2,0x20283a);FE(-mir*(hw-2.0),4.55,3.0,0.06,2.4,0.1,acc);
  FB(mir*(hw-0.75),4.8,1.3,5.2,0,1.05,0x2a3a50);FE(mir*(hw-0.75),4.8,1.35,5.3,1.05,0.06,acc);
  FB(-mir*2.2,5.3,5.2,1.5,0,0.5,0x24385a);FB(-mir*2.2,4.4,5.2,0.4,0.5,0.7,0x1c2c48);FB(-mir*2.2,7.4,2.2,1.2,0,0.45,0x1a1a2a);FE(-mir*2.2,7.4,2.0,1.0,0.45,0.05,acc);
  {const [x,z]=W(-mir*2.2,6.9);topq(x,F+0.02,z,7,5,roofKey(tint));}
  FB(mir*(hw-2.6),9.0,4.2,3.6,0,0.55,0x1a1a2a);FB(mir*(hw-2.6),10.3,4.2,0.3,0.55,1.4,0x2a2030);FB(mir*(hw-2.6),8.8,3.8,3.0,0.55,0.25,dk);FE(mir*(hw-5.1),10.2,0.4,0.4,0.6,0.5,acc);
  FE(-mir*(hw-0.05),6.2,0.08,4.2,1.0,1.8,acc);
  {const [x,z]=W(-mir*(hw-1.3),9.4);box(x,F,z,0.9,0.5,0.9,roofKey(0x2a2030),roofKey(0x2a2030),false);palmIn(x,z,2.4,F+0.5);}
  const [lx,lz]=W(0,5.2);lightAt(acc,lx,F+3.9,lz,0.28);glowAt(acc,lx,F+2.6,lz,6,4,0.16);flat(lx,Yt-0.08,lz,6,0.06,0.3,"e|"+hx(0xe8f4ff));}
function palmIn(x,z,h,y0){y0=y0||0.17;strip(x,y0,z,0.2,h,0.2,0x4a3a2a);for(let i=0;i<5;i++){const a=i*1.26;strip(x+Math.cos(a)*0.8,y0+h-0.2,z+Math.sin(a)*0.8,1.6,0.1,0.4,0x22e8a0);}glowAt(0x22e8a0,x,y0+h,z,2.6,2,0.25);}

/* ---- vías principales (nombres reales de calles; sin marcas comerciales) ---- */
const MR=[
 {n:"AV. LOS PAJARITOS",ax:"z",c:0,w:32,s0:WZ0,s1:WZ1},{n:"AV. 5 DE ABRIL",ax:"x",c:0,w:40,s0:-602,s1:WX1},
 {n:"MONUMENTO",ax:"z",c:-147,w:15,s0:WZ0,s1:WZ1},{n:"HNOS. CARRENZ",ax:"z",c:-469,w:13,s0:WZ0,s1:WZ1},
 {n:"GRAL. ORDÓÑEZ",ax:"x",c:-388,w:13,s0:WX0,s1:-16},{n:"HNOS. CARRERA",ax:"x",c:-220,w:13,s0:WX0,s1:-147},
 {n:"EL CARMEN",ax:"x",c:137,w:13,s0:-620,s1:200},{n:"ALBERTO LLONA",ax:"z",c:200,w:14,s0:20,s1:WZ1},
 {n:"CHACABUCO",ax:"z",c:438,w:14,s0:-398,s1:-20},{n:"",ax:"x",c:-236,w:12,s0:16,s1:438}];
for(const r of MR){r.a0=r.c-r.w/2;r.a1=r.c+r.w/2;}
const DG=[{n:"CAMINO A RINCONADA",w:22,pts:[[-1045,-166],[-612,-52],[-598,-16]]},{n:"AV. ESQUINA BLANCA",w:18,pts:[[430,20],[494,305],[550,475]]}];
const ROADS=MR;
function onMR(x,z,skip){for(const r of MR){if(r===skip)continue;if(r.ax==="x"?(Math.abs(z-r.c)<r.w/2&&x>r.s0&&x<r.s1):(Math.abs(x-r.c)<r.w/2&&z>r.s0&&z<r.s1))return true;}return false;}
function onDG(x,z,pad){for(const d of DG)for(let i=0;i<d.pts.length-1;i++){const a=d.pts[i],b=d.pts[i+1];if(segDist(x,z,a[0],a[1],b[0],b[1])<d.w/2+(pad||0))return true;}return false;}
function inRoad(x,z,skip){return onMR(x,z,skip)||onDG(x,z,0);}
const zR=x=>-166+(x+1045)*(114/433);
function xD(z){const p=DG[1].pts;if(z<=p[1][1])return p[0][0]+(z-p[0][1])/(p[1][1]-p[0][1])*(p[1][0]-p[0][0]);return p[1][0]+(z-p[1][1])/(p[2][1]-p[1][1])*(p[2][0]-p[1][0]);}
const YEL="e|"+hx(0xb89018),WHT="e|"+hx(0xa8b0bc);
function paintRoads(){
  for(const r of MR){const hz=r.ax==="x";
    for(let t=r.s0+3;t<r.s1-3;t+=6){const px=hz?t:r.c,pz=hz?r.c:t;if(onMR(px,pz,r)||onDG(px,pz,3))continue;
      if(r.w>=30){for(const f of [-0.25,0.25]){const o=r.c+r.w*f;if(hz)topq(t,0.03,o,3,0.22,WHT);else topq(o,0.03,t,0.22,3,WHT);}if(hz)topq(t,0.03,r.c,3,0.3,YEL);else topq(r.c,0.03,t,0.3,3,YEL);}
      else if(((t-r.s0)/6|0)%2===0){if(hz)topq(t,0.03,r.c,3,0.22,YEL);else topq(r.c,0.03,t,0.22,3,YEL);}}
    for(let t=r.s0+2;t<r.s1-2;t+=4){const e1=r.a0+0.6,e2=r.a1-0.6;if(onMR(hz?t:e1,hz?e1:t,r)||onMR(hz?t:e2,hz?e2:t,r))continue;
      if(hz){topq(t,0.03,e1,2,0.16,WHT);topq(t,0.03,e2,2,0.16,WHT);}else{topq(e1,0.03,t,0.16,2,WHT);topq(e2,0.03,t,0.16,2,WHT);}}}
  // pasos peatonales en cada cruce de avenidas
  for(const h of MR.filter(r=>r.ax==="x"))for(const v of MR.filter(r=>r.ax==="z")){if(v.c<h.s0||v.c>h.s1||h.c<v.s0||h.c>v.s1)continue;
    for(const sd of [0,1]){const xx=sd?v.a1+2.2:v.a0-2.2,zz=sd?h.a1+2.2:h.a0-2.2;
      if(xx>h.s0&&xx<h.s1)for(let z=h.a0+0.9;z<h.a1-0.4;z+=1.6)topq(xx,0.035,z,3.2,0.8,WHT);
      if(zz>v.s0&&zz<v.s1)for(let x=v.a0+0.9;x<v.a1-0.4;x+=1.6)topq(x,0.035,zz,0.8,3.2,WHT);}}
  for(const d of DG)for(let i=0;i<d.pts.length-1;i++){const a=d.pts[i],b=d.pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
    for(let t=0;t<L;t+=8){const x0=a[0]+(b[0]-a[0])*t/L,z0=a[1]+(b[1]-a[1])*t/L,x1=a[0]+(b[0]-a[0])*Math.min(L,t+3.5)/L,z1=a[1]+(b[1]-a[1])*Math.min(L,t+3.5)/L;if(onMR(x0,z0))continue;pathQuad(x0,z0,x1,z1,0.3,YEL,0.03);}}
  // grietas y baches
  for(let i=0;i<700;i++){const r=pk(MR.slice(0,5)),t=rn(r.s0,r.s1),o=rn(r.a0+1,r.a1-1),x=r.ax==="x"?t:o,z=r.ax==="x"?o:t;if(Math.hypot(x,z)>700)continue;
    const a=rng()*6.28,l=rn(1.5,6);if(rng()<0.3)topq(x,0.033,z,rn(0.8,2),rn(0.8,1.8),"r|"+hx(0x1c1e22));else pathQuad(x,z,x+Math.cos(a)*l,z+Math.sin(a)*l,rn(0.12,0.3),roofKey(0x07080a),0.033);}}
function parkCars(){for(const r of MR){const hz=r.ax==="x";
  for(let t=r.s0+8;t<r.s1-8;t+=rn(14,28)){for(const e of [r.a0+2.4,r.a1-2.4]){if(rng()<0.5)continue;const px=hz?t:e,pz=hz?e:t;if(onMR(px,pz,r)||onDG(px,pz,4))continue;
      if(rng()<0.07)truck(px,pz,hz?"x":"z",0x3a4a2a,rng()<0.5);else carAt(px,pz,hz?"x":"z",pk(CARC),rng()<0.35);}}
  for(let t=r.s0+20;t<r.s1-20;t+=rn(60,140)){const o=rn(r.a0+4,r.a1-4),px=hz?t:o,pz=hz?o:t;if(onMR(px,pz,r)||Math.hypot(px,pz)<40)continue;rubble(px,pz,rn(2,4),rng()*6+4|0);}}}
// faroles cada 40 m, alternados entre veredas; el brazo los deja sobre la calzada (ver streetLamp en calles.js)
function roadLamps(){for(const r of MR){const hz=r.ax==="x";for(const [e,dir,o] of [[r.a0-1.2,1,0],[r.a1+1.2,-1,20]])for(let t=r.s0+15+o;t<r.s1-10;t+=40){const px=hz?t:e,pz=hz?e:t;if(onMR(px,pz)||onDG(px,pz,2))continue;
  if(rng()<0.16){strip(px,0,pz,0.25,rn(1,3),0.25,0x1c1438);continue;}streetLamp(px,pz,pk([0xffb35a,0xffb35a,0x22e8ff,0xff2bd6,0xffd23f,0x5dff8a,0xe8f0ff]),hz,dir);}}}
/* ---- zonas especiales (las manzanas genéricas no se generan encima) ---- */
const ZRECT=[[-1045,-620,150,290],[-147,-16,-154,-20],[-147,-16,-304,-154],[-147,-16,20,137],[16,438,-236,-20],[16,438,-398,-236],[16,306,-480,-398],[306,WX1,WZ0,-398],[438,WX1,-398,-318],[522,774,-171,-20],[470,650,20,137],[650,WX1,20,137],[560,WX1,137,WZ1]];
const ZCIRC=[[-845,20,140]];
function zoneHit(x0,x1,z0,z1){for(const r of ZRECT)if(x1>r[0]&&x0<r[1]&&z1>r[2]&&z0<r[3])return true;
  for(const c of ZCIRC){const nx=Math.max(x0,Math.min(c[0],x1)),nz=Math.max(z0,Math.min(c[1],z1));if(Math.hypot(nx-c[0],nz-c[1])<c[2])return true;}return false;}
function placeCell(x0,x1,z0,z1,q,kind,style){if(x1-x0<20||z1-z0<20)return;if(zoneHit(x0,x1,z0,z1))return;
  const cx=(x0+x1)/2,cz=(z0+z1)/2;if(onDG(cx,cz,4)||onDG(x0,z0,2)||onDG(x1,z0,2)||onDG(x0,z1,2)||onDG(x1,z1,2))return;fillBlock(x0,x1,z0,z1,q,kind,style);}
function cellSplit(x0,x1,z0,z1,q,kind,style){
  if(x1<=-596){const za=zR(x0),zb=zR(x1),lo=Math.min(za,zb)-13,hi=Math.max(za,zb)+13;
    if(z1<=lo||z0>=hi)return placeCell(x0,x1,z0,z1,q,kind,style);if(lo-z0>=22)placeCell(x0,x1,z0,lo,q,kind,style);if(z1-hi>=22)placeCell(x0,x1,hi,z1,q,kind,style);return;}
  if(x1>380&&z0>=15){const xa=xD(z0),xb=xD(z1),lo=Math.min(xa,xb)-11,hi=Math.max(xa,xb)+11;
    if(x1<=lo||x0>=hi)return placeCell(x0,x1,z0,z1,q,kind,style);if(lo-x0>=22)placeCell(x0,lo,z0,z1,q,kind,style);if(x1-hi>=22)placeCell(hi,x1,z0,z1,q,kind,style);return;}
  placeCell(x0,x1,z0,z1,q,kind,style);}
function gridFill(XL,ZL,WD,pick){const wv=v=>WD[v]!=null?WD[v]:10;
  for(let i=0;i<XL.length-1;i++)for(let j=0;j<ZL.length-1;j++){const x0=XL[i]+wv(XL[i])/2,x1=XL[i+1]-wv(XL[i+1])/2,z0=ZL[j]+wv(ZL[j])/2,z1=ZL[j+1]-wv(ZL[j+1])/2;
    if(z0>=-20&&z1<=20)continue;const p=pick((x0+x1)/2,(z0+z1)/2);if(p)cellSplit(x0,x1,z0,z1,p[0],p[1],p[2]);}}
/* ---- PLAZA DE MAIPÚ (sin memorial: barricadas, escombros y trincheras) ---- */
const PLZ={x0:16,x1:431,z0:-230,z1:-20};
const PN=[298,-164];
const PATHS=[[PN[0],PN[1],22,-226,7],[PN[0],PN[1],425,-226,5],[PN[0],PN[1],405,-112,5],[PN[0],PN[1],300,-26,6],[PN[0],PN[1],24,-26,8],[22,-130,160,-26,4],[200,-226,PN[0],PN[1],4]];
const PLZX=[[312,-66,22],[405,-112,28],[PN[0],PN[1],20],[44,-40,16]];
function buildPlaza(){const P=PLZ;MAPLOTS.push([P.x0,P.x1,P.z0,P.z1,5]);
  topq((P.x0+P.x1)/2,0.03,(P.z0+P.z1)/2,P.x1-P.x0,P.z1-P.z0,"g|"+hx(0x2a5a30));
  for(let i=0;i<40;i++)topq(rn(P.x0+10,P.x1-10),0.034,rn(P.z0+10,P.z1-10),rn(8,26),rn(8,22),"g|"+hx(pk([0x30603a,0x24402a,0x3a6a30])));
  const ck=roofKey(0x3a3c48);for(const [x,z,w,d] of [[(P.x0+P.x1)/2,P.z1-0.5,P.x1-P.x0,1],[(P.x0+P.x1)/2,P.z0+0.5,P.x1-P.x0,1],[P.x0+0.5,(P.z0+P.z1)/2,1,P.z1-P.z0],[P.x1-0.5,(P.z0+P.z1)/2,1,P.z1-P.z0]]){box(x,0,z,w,0.25,d,ck,ck,false);addBox(x,0,z,w,0.25,d,"f");}
  for(const p of PATHS)pathQuad(p[0],p[1],p[2],p[3],p[4],roofKey(0x343846),0.05);
  // nodo central: anillo de piedra y pileta seca
  for(let i=0;i<20;i++){const a=i/20*6.283;rbox(PN[0]+Math.cos(a)*16,0,PN[1]+Math.sin(a)*16,5,0.5,1,-a+Math.PI/2,roofKey(0x4a4c58),roofKey(0x5a5c68),false);}
  stack(PN[0],0,PN[1],9,0.9,9,roofKey(0x3a3e4c));flat(PN[0],0.9,PN[1],7.6,0.04,7.6,"e|"+hx(0x0a3a2a));rubble(PN[0]+3,PN[1]-2,3,6,0.9);
  // trincheras, barricadas y escombros donde antes estaba el memorial
  dirt(130,-80,150,84);const TK=roofKey(0x07060a);
  for(const [z,o] of [[-52,0],[-80,6],[-108,-4]]){for(let x=70,k=0;x<190;x+=20,k++){const zz=z+(k%2?3:-3)+o*0;topq(x+10,0.04,zz,20,2.6,TK);sandbags(x,zz-1.9,x+20,zz-1.9,2);sandbags(x,zz+1.9,x+20,zz+1.9,2);
      if(k%2===0)topq(x+20,0.04,z,2.6,8,TK);}}
  for(const [x,z] of [[80,-66],[120,-94],[160,-62],[176,-118],[96,-118],[150,-40]])rubble(x,z,rn(3.5,6),14);
  for(const [x,z,ax] of [[100,-44,"x"],[188,-90,"z"],[64,-92,"z"],[140,-122,"x"]])carAt(x,z,ax,0,true);
  jersey(60,-30,120,-30);jersey(140,-30,200,-30);wire(58,-124,200,-124);wire(56,-40,56,-120);
  for(const [x,z] of [[112,-70],[168,-100],[84,-104]])fire(x,0,z,1.1,true);
  for(let i=0;i<6;i++){const x=rn(66,196),z=rn(-118,-40);for(let k=0;k<4;k++)box(x+(k%2)*0.9,Math.floor(k/2)*0.5,z,0.8,0.5,0.8,roofKey(0x141214),roofKey(0x1a181a),false);}
  // acceso de metro del cruce (escaleras fortificadas)
  {const x=44,z=-40;topq(x,0.05,z,5,8,roofKey(0x030205));for(let s=0;s<6;s++)flat(x,0.06,z+3.6-s*1.3,4.6,0.04,0.12,"e|"+hx(dimc(0x22e8ff,0.25+s*0.05)));
   sandbags(x-4,z-5,x-4,z+4,3);sandbags(x+4,z-5,x+4,z+4,3);sandbags(x-4,z-5,x+4,z-5,3);
   strip(x-3.4,0,z+5,0.25,4.6,0.25,0x2a2440);tsign("METRO","#22e8ff",x-3.4,5.2,z+5.1,"n",4.4,1.1);
   jersey(28,-28,36,-28);jersey(54,-28,62,-28);wire(26,-50,26,-30);beam(30,6,-50,-0.6,0.9,0.9,0.22);
   strip(30,0,-50,0.3,5.6,0.3,0x3a3440);}
  // búnker del metro (subterráneo): entrada fortificada y recorrible
  {const r=room(312,-66,18,12,3.8,"s",roofKey(0x4a4c54),{roof:0x3a3c44});
   tsign("METRO","#22e8ff",312,5.2,-59.8,"n",8,2);
   flat(312,0.12,-71.6,8,3.4,0.1,"e|"+hx(0x061418));for(let s=0;s<7;s++)flat(312,0.2+s*0.45,-71.4,7.4,0.06,0.2,"e|"+hx(dimc(0x22e8ff,0.15+s*0.08)));
   glowAt(0x22e8ff,312,1.8,-70.8,8,4,0.3);lightAt(0x22e8ff,312,3,-68,0.5);lightAt(0xffe0b0,306,3.2,-64,0.4);
   USE.push({x:312,z:-68.4,y:0,r:3,txt:"BAJAR AL METRO · PRÓXIMAMENTE",fn:()=>toast("ANDENES · PRÓXIMAMENTE","#22e8ff")});
   for(const [x0,z0,x1,z1] of [[300,-54,309,-54],[315,-54,324,-54],[300,-78,324,-78],[298,-78,298,-54],[326,-78,326,-54]])sandbags(x0,z0,x1,z1,3);
   wire(292,-84,332,-84);wire(292,-84,292,-48);wire(332,-84,332,-48);jersey(296,-44,306,-44);jersey(318,-44,328,-44);
   watchtower(296,-88,5.5,2.4);beam(328,6,-50,0.4,0.95,0.8,0.18);beam(296,6,-50,-0.5,0.95,0.8,0.21);}
  // glorieta octogonal: base de mando de sobrevivientes
  {const gx=405,gz=-112,R=9;slab(gx-11,gx+11,gz-11,gz+11,0x2a2c38,0.3);
   for(let i=0;i<8;i++){const a=(i+0.5)/8*6.283;strip(gx+Math.cos(a)*R,0.3,gz+Math.sin(a)*R,0.5,4.2,0.5,0x20ffd0);addBox(gx+Math.cos(a)*R,0.3,gz+Math.sin(a)*R,0.6,4.2,0.6,"b");
     const b=i/8*6.283;rbox(gx+Math.cos(b)*R*0.93,4.5,gz+Math.sin(b)*R*0.93,7.6,0.5,3.2,-b+Math.PI/2,roofKey(0x2a2c38),roofKey(0x3a3c48),false);}
   box(gx,4.6,gz,11,0.6,11,roofKey(0x2a2c38),roofKey(0x3a3c48),false);flat(gx,4.5,gz,12,0.1,12,"e|"+hx(0x20ffd0));
   for(const [x,z,h] of [[gx-3,gz-3,20],[gx+3,gz+2,15],[gx+1,gz-4,24]]){strip(x,5.2,z,0.2,h,0.2,0x8a8a9a);blinker(x,5.2+h,z,0xff2030,1.1+rng());}
   box(gx-4,4.6+0.6,gz+3,3,0.4,3,roofKey(0xd0d0d8),roofKey(0xe0e0e8),false);
   for(const [x,z] of [[gx-3.5,gz],[gx+3.5,gz]]){box(x,0.3,z,3,0.9,1.4,roofKey(0x3a3440),roofKey(0x4a4450),true);flat(x,1.2,z-0.3,2.4,1.2,0.1,"e|"+hx(pk([0x22e8ff,0x5dff8a,0xffb030])));}
   glowAt(0x20ffd0,gx,3,gz,14,8,0.25);lightAt(0x20ffd0,gx,3.5,gz,0.9);lightAt(0xffd8a8,gx,2.5,gz+3,0.5);
   for(const [x0,z0,x1,z1] of [[gx-16,gz-16,gx-4,gz-16],[gx+4,gz-16,gx+16,gz-16],[gx-16,gz+16,gx-4,gz+16],[gx+4,gz+16,gx+16,gz+16],[gx-16,gz-16,gx-16,gz+16],[gx+16,gz-16,gx+16,gz-4],[gx+16,gz+4,gx+16,gz+16]])sandbags(x0,z0,x1,z1,3);
   for(const [x,z,c] of [[372,-140,0x3a5a7a],[384,-150,0x6a3a2a],[372,-86,0x4a6a3a],[386,-78,0x6a5a2a],[360,-112,0x5a3a6a],[420,-150,0x3a4a5a]])tent(x,z,4,5,c);
   for(const [x,z] of [[378,-112],[395,-142]])fire(x,0,z,0.5,false);
   watchtower(425,-80,6,3.6);beam(gx,9,gz,1.2,0.85,1.4,0.15);tsign("BASE","#20ffd0",gx,7,gz+11.2,"n",4,1);
   USE.push({x:gx,z:gz+6,y:0.3,r:3,txt:"BASE DE MANDO · MISIONES PRÓXIMAMENTE",fn:()=>toast("RADIO: SIN SEÑAL · PRÓXIMAMENTE","#20ffd0")});}
  // vegetación
  for(let i=0;i<520;i++){const x=rn(P.x0+4,P.x1-4),z=rn(P.z0+4,P.z1-4);
    if(PATHS.some(p=>segDist(x,z,p[0],p[1],p[2],p[3])<p[4]/2+2.6))continue;if(PLZX.some(e=>Math.hypot(x-e[0],z-e[1])<e[2]))continue;
    const trench=x>54&&x<204&&z>-126&&z<-34;const r=rng();
    if(trench){if(r<0.15)tree(x,z,"dead");continue;}
    if(r<0.52)tree(x,z,rng()<0.3?"dead":"lush");else if(r<0.8)shrub(x,z);else if(r<0.9)dirt(x,z,rn(4,9),rn(4,9));else grass(x,z,rn(3,8),rn(3,8));}
  for(let t=0.08;t<0.95;t+=0.14){for(const p of [PATHS[0],PATHS[4]]){const x=p[0]+(p[2]-p[0])*t,z=p[1]+(p[3]-p[1])*t;lamp(x+3.6,z+3.6,pk([0x5dff8a,0xffd23f,0x22e8ff]),5.4);}}
  jersey(250,-22,290,-22);jersey(312,-22,420,-22);wire(18,-60,18,-222);wire(20,-228,200,-228);}
/* ---- barrio cívico: municipalidad, teatro, bomberos, mercado y piscina ---- */
function buildCivic(){
  lotSlab(22,166,-312,-242,1);edificio(94,-284,128,40,3,"n",{fh:4.2,kind:"ofi",g:"lobby",mat:"stuc",col:0xe6dcc8});
  tsign("MUNICIPALIDAD","#ffd23f",94,11.4,-263.7,"n",18,2.4);
  rubble(30,-252,5,12);fire(150,13.2,-300,1.2,true);
  sandbags(78,-250,88,-250,2);sandbags(100,-250,110,-250,2);
  lotSlab(176,300,-312,-242,1);edificio(238,-282,110,44,1,"n",{fh:8.5,kind:"teatro",mat:"stuc",col:0xd8c4a8});
  tsign("TEATRO","#ff2bd6",238,7.2,-259.7,"n",13,2.4);rubble(292,-250,4,10);
  lotSlab(312,431,-392,-242,1);edificio(372,-296,64,50,2,"e",{fh:4.5,kind:"ofi",g:"lobby",mat:"brick"});edificio(398,-328,12,12,6,"e",{fh:4.2,kind:"ofi",occ:0,mat:"brick"});
  tsign("BOMBEROS","#ff3040",404.2,7.6,-296,"e",16,3);strip(399.4,25.9,-328,1.4,0.6,1.4,0xff2bd6);glowAt(0xff2bd6,404,9,-296,20,5,0.3);
  truck(420,-306,"z",0x8a1a1a);truck(420,-280,"z",0x8a1a1a,true);
  for(const [x,z,c] of [[330,-360,0x4a5a3a],[345,-372,0x4a5a3a],[362,-360,0x5a4a3a],[378,-376,0x3a4a5a]])tent(x,z,5,6,c);
  sandbags(320,-346,420,-346,3);wire(316,-388,426,-388);truck(400,-366,"x",0x3a4a2a);tank(415,-375,1.57);watchtower(326,-384,6,0.8);
  lotSlab(22,300,-392,-324,1);edificio(160,-362,256,50,1,"n",{fh:7.6,kind:"merc",roof:"none",mat:"conc"});
  for(let x=38;x<290;x+=12.6)gable(x,7.75,-362,12.4,50,2.6,roofKey(pk([0x5a6068,0x4a3a2a,0x6a4a2a])),false);
  tsign("MERCADO","#ffb030",160,6,-336.8,"n",14,3);fire(60,7.6,-370,1.3,true);rubble(270,-330,4,10);
  lotSlab(22,306,-476,-404,1);for(const [x,w] of [[92,100],[236,90]]){stack(x,0.15,-440,w+4,0.45,44,roofKey(0xb8c0c8));flat(x,0.5,-440,w,0.06,40,"e|"+hx(0x0a3a32));rubble(x+rn(-20,20),-440,4,6,0.5);}
  edificio(164,-466,40,14,1,"n",{fh:5.5,kind:"hall",mat:"conc",col:0xd0d8dc});tsign("PISCINA","#22e8ff",164,7.6,-458.8,"n",11,2.5);
  wire(22,-410,300,-410);for(const [x,z] of [[40,-420],[290,-462]])tree(x,z,"dead");}
/* ---- estadio (óvalo con campamento de refugiados) ---- */
function buildEstadio(){const cx=571,cz=-472,A=200,B=92,N=60;lotSlab(312,WX1,WZ0,-404,6,0x221c1a);
  topq(cx,0.17,cz,A*1.7,B*1.6,roofKey(0x163a1c));for(const [w,d,x] of [[A*1.5,0.3,0],[0.3,B*1.3,0]])topq(cx+x,0.18,cz,w,d,"e|"+hx(0x8a9a8a));
  for(let i=0;i<N;i++){const t0=i/N*6.283,t1=(i+1)/N*6.283,tm=(t0+t1)/2;if(i%15===0)continue;
    for(let k=0;k<4;k++){const a=A+8+k*7,b=B+8+k*7,x0=cx+a*Math.cos(t0),z0=cz+b*Math.sin(t0),x1=cx+a*Math.cos(t1),z1=cz+b*Math.sin(t1);
      const L=Math.hypot(x1-x0,z1-z0)+0.6,ang=Math.atan2(-(z1-z0),x1-x0),broken=(i*7+k)%11===0;
      const h=k<3?(2.6+k*3)*(broken?0.4:1):(broken?7:18);rbox((x0+x1)/2,0.15,(z0+z1)/2,L,h,k<3?7:3,ang,k<3?roofKey(pk([0x3a3e48,0x44485a,0x2a5a7a,0x7a2a2a])):"w|g2",roofKey(0x2a2c34),true);
      if(broken&&k===3){rubble((x0+x1)/2,(z0+z1)/2,6,10);if(nFire<70){nFire++;fire((x0+x1)/2,7,(z0+z1)/2,1.4,true);}}}}
  for(const t of [0.8,2.35,3.95,5.5]){const x=cx+(A+48)*Math.cos(t),z=cz+(B+48)*Math.sin(t);strip(x,0.15,z,0.8,38,0.8,0x3a3a44);addBox(x,0.15,z,1,38,1,"b");strip(x,38,z,6,2.4,1,0xf0f6ff);glowAt(0xf0f6ff,x,39,z,14,8,0.6);
    beam(x,38,z,Math.atan2(x-cx,z-cz)+Math.PI,1.15,0.5,0.12);}
  for(let i=0;i<34;i++){const a=rng()*6.283,r=Math.sqrt(rng())*0.8;tent(cx+Math.cos(a)*A*r,cz+Math.sin(a)*B*r,rn(3.5,5),rn(4,6),pk([0x3a5a7a,0x6a3a2a,0x4a6a3a,0x6a5a2a,0x5a3a6a,0x8a8a90]),rng()<0.5?"x":"z");}
  for(let i=0;i<5;i++)fire(cx+rn(-A*0.6,A*0.6),0.17,cz+rn(-B*0.6,B*0.6),0.6,i<2);truck(cx-40,cz+30,"x",0x3a4a2a);truck(cx+60,cz-20,"z",0x6a6a70);
  tsign("ESTADIO","#ff4a20",cx,24,cz+B+38.6,"n",22,5);
  for(const [x,z,a] of [[470,-340,0.2],[620,-336,1.4],[760,-350,0.4]])tank(x,z,a);sandbags(450,-330,520,-330,3);sandbags(600,-326,700,-326,3);truck(540,-334,"x",0x3a4a2a,true);}
/* ---- campus oriente ---- */
function court(x,z,w,d,col){topq(x,0.17,z,w,d,roofKey(col||0x2a3a5a));const L="e|"+hx(0x8a92a0);topq(x,0.18,z-d/2+0.2,w,0.2,L);topq(x,0.18,z+d/2-0.2,w,0.2,L);topq(x-w/2+0.2,0.18,z,0.2,d,L);topq(x+w/2-0.2,0.18,z,0.2,d,L);topq(x,0.18,z,0.2,d,L);}
function field(x,z,w,d){topq(x,0.17,z,w,d,roofKey(0x1a4a22));const L="e|"+hx(0x9aa89a);topq(x,0.18,z-d/2+0.6,w-2,0.3,L);topq(x,0.18,z+d/2-0.6,w-2,0.3,L);topq(x-w/2+1,0.18,z,0.3,d-2,L);topq(x+w/2-1,0.18,z,0.3,d-2,L);topq(x,0.18,z,0.3,d-2,L);
  for(const s of [-1,1]){strip(x+s*(w/2-1.5),0.17,z-3.6,0.2,2.4,0.2,0xe0e0e8);strip(x+s*(w/2-1.5),0.17,z+3.6,0.2,2.4,0.2,0xe0e0e8);strip(x+s*(w/2-1.5),2.5,z,0.2,0.2,7.4,0xe0e0e8);}}
function buildCampus(){
  lotSlab(527,769,-166,-25,7);edificio(600,-140,120,22,6,"n",{fh:3.8,kind:"aula",g:"lobby",mat:"conc"});edificio(735,-100,30,90,7,"w",{fh:3.8,kind:"ofi",mat:"conc"});
  edificio(585,-56,56,18,2,"n",{fh:3.8,kind:"aula",dmg:1,mat:"conc"});rubble(590,-40,8,16);fire(600,8,-56,1.6,true);
  mmAdd(600,-140,120,22);mmAdd(735,-100,30,90);mmAdd(585,-56,56,18);tsign("UNIVERSIDAD","#c070ff",600,20,-128.8,"n",22,4);
  court(660,-90,30,16);sandbags(640,-102,680,-102,3);sandbags(640,-78,680,-78,3);tank(560,-100,0.9);truck(700,-40,"x",0x3a4a2a);truck(690,-150,"z",0x3a4a2a,true);watchtower(540,-40,7,0.3);beam(720,27.2,-100,2.3,1.0,1.2,0.14);
  for(const [x,z] of [[640,-30],[620,-110],[700,-120]])tree(x,z,rng()<0.5?"dead":"lush");
  lotSlab(475,645,25,132,7);edificio(565,58,140,20,5,"s",{fh:3.8,kind:"aula",g:"lobby",mat:"brick"});edificio(500,100,24,44,7,"w",{fh:3.8,kind:"ofi",mat:"conc"});mmAdd(565,58,140,20);mmAdd(500,100,24,44);
  tsign("UNIVERSIDAD","#c070ff",565,15,47.8,"s",20,3.6);court(580,105,30,18,0x3a2a4a);sandbags(520,80,640,80,2);rubble(620,120,6,12);fire(500,26,100,1.4,true);
  lotSlab(655,895,25,132,7,0x1c2418);field(775,78,200,92);
  rubble(740,70,6,14);fire(740,0.2,70,1.3,true);
  lotSlab(565,895,142,470,7);edificio(640,175,130,24,4,"n",{fh:3.8,kind:"aula",g:"lobby",mat:"conc"});edificio(850,250,34,100,6,"w",{fh:3.6,kind:"ofi",mat:"stuc"});edificio(620,300,60,40,3,"n",{fh:3.4,kind:"aula",dmg:1,mat:"conc"});
  mmAdd(640,175,130,24);mmAdd(850,250,34,100);mmAdd(620,300,60,40);tsign("INSTITUTO","#22e8ff",640,13,187.2,"n",20,3.6);
  field(720,400,150,84);for(let i=0;i<10;i++)tent(rn(600,820),rn(330,350),4,5,pk([0x3a5a7a,0x6a3a2a,0x4a6a3a,0x8a8a90]));
  rubble(650,320,8,16);fire(620,10,300,1.5,true);fire(850,22,220,1.2,true);watchtower(580,460,6,-1.2);tank(800,320,0.2);truck(760,190,"x",0x3a4a2a);}
/* ---- Templo Votivo: megacatedral de hormigón semidestruida y fortificada ---- */
const CROSS={mats:[]};
function buildTemplo(){const C=[-845,20],cK=roofKey(0x5a5e68),cR=roofKey(0x4a4e58);
  lotSlab(-985,-705,-95,135,4,0x24282e);
  const tx=-890,tz=15;
  for(const [dx,h] of [[-45,32],[-15,30],[15,14],[45,33]]){stack(tx+dx,0.15,tz,30,h,58,cK,cR);}
  rubble(tx+15,tz,14,40,14);rubble(tx+15,tz+34,9,22);fire(tx+15,14,tz,2,true);
  stack(tx-15,30.15,tz,64,8,42,cK,cR);stack(tx-20,38.15,tz,40,7,24,cK,cR);stack(tx+45,33.15,tz,22,6,36,cK,cR);
  for(let z=-20;z<=20;z+=5){flat(tx+60.08,4,tz+z,0.12,24,1.3,"e|"+hx(0x1a6a7a));}
  flat(tx+60.1,0.15,tz,0.12,9,8,"e|"+hx(0x05090c));glowAt(0x22e8ff,tx+62,6,tz,14,14,0.25);lightAt(0x7ae8ff,tx+66,8,tz,0.8);
  annex(tx+45,tz,30,58,2,1,0);
  const bx=-935,bz=-28;stack(bx,0.15,bz,20,88,20,cK,cR);stack(bx,88.15,bz,14,8,14,cK,cR);for(let y=10;y<84;y+=8)flat(bx+10.06,y,bz,0.1,5,1.2,"e|"+hx(0x1a6a7a));
  rubble(bx+14,bz+10,6,14);
  {const g=new THREE.Group(),mat=new THREE.MeshBasicMaterial({color:0x22f0ff,transparent:true,opacity:1,fog:false});
   const v=new THREE.Mesh(new THREE.BoxGeometry(2.2,30,2.2),mat);v.position.y=15;const h=new THREE.Mesh(new THREE.BoxGeometry(18,2.4,2.2),mat);h.position.y=21;g.add(v,h);
   const gl=glow(0x22e8ff,40,46,0.55);gl.position.y=17;g.add(gl);g.position.set(bx,96.3,bz);scene.add(g);CROSS.mats.push(mat,gl.material);CROSS.gl=gl;
   lightAt(0x22e8ff,bx+14,90,bz,1.0);}
  // anillo de fortificación con dos puertas
  const R=118,N=44;for(let i=0;i<N;i++){const t0=i/N*6.283,t1=(i+1)/N*6.283,tm=(t0+t1)/2;if(i===0||i===N-1||i===22)continue;
    const x0=C[0]+R*Math.cos(t0),z0=C[1]+R*Math.sin(t0),x1=C[0]+R*Math.cos(t1),z1=C[1]+R*Math.sin(t1),L=Math.hypot(x1-x0,z1-z0)+0.8,ang=Math.atan2(-(z1-z0),x1-x0);
    const br=i%9===4;rbox((x0+x1)/2,0,(z0+z1)/2,L,br?2.2:6.5,2.6,ang,roofKey(0x4a4a50),roofKey(0x5a5a60),true);if(br)rubble((x0+x1)/2,(z0+z1)/2,4,8);
    if(i%7===3)watchtower(C[0]+(R-6)*Math.cos(tm),C[1]+(R-6)*Math.sin(tm),8,i%14===3?-tm+Math.PI/2:null);}
  const gx=C[0]+R,gz=C[1];jersey(gx+6,gz-12,gx+6,gz-3);jersey(gx+12,gz+3,gx+12,gz+12);sandbags(gx-8,gz-12,gx-8,gz-4,3);sandbags(gx-8,gz+4,gx-8,gz+12,3);wire(gx+18,gz-30,gx+18,gz-14);wire(gx+18,gz+14,gx+18,gz+30);
  tank(gx+26,gz-22,1.2);beam(gx+2,7,gz-14,1.4,0.95,0.9,0.2);beam(gx+2,7,gz+14,1.9,0.95,0.9,0.17);
  for(let i=0;i<16;i++){const a=rng()*6.283,r=rn(70,105);const x=C[0]+Math.cos(a)*r,z=C[1]+Math.sin(a)*r;if(Math.hypot(x-tx,z-tz)<60)continue;tent(x,z,rn(3.5,5),rn(4,6),pk([0x3a4a5a,0x5a4a3a,0x4a4a4a]),rng()<0.5?"x":"z");}
  for(const [x,z] of [[-800,80],[-790,-40],[-760,40]])fire(x,0,z,0.7,false);for(let i=0;i<12;i++)crate(C[0]+rn(-100,100),C[1]+rn(-60,90),rn(1.2,2.4),0x3a3040);
  tsign("TEMPLO VOTIVO","#7ae8ff",tx+60.2,27,tz,"e",22,3.6);}
/* ---- patio ferroviario (sur-poniente) ---- */
function buildRail(){const x0=-1040,x1=-625;MAPLOTS.push([x0,x1,152,288,3]);topq((x0+x1)/2,0.03,220,x1-x0,136,roofKey(0x1c1610));
  const RK="r|"+hx(0x6a6a74);for(const z of [170,184,206,220,246,260])box((x0+x1)/2,0.03,z,x1-x0,0.12,0.18,RK,RK,false);
  for(const z of [177,213,253])for(let x=x0+5;x<x1;x+=3)topq(x,0.035,z,0.5,11,roofKey(0x2a1e16));
  for(let i=0;i<8;i++){const x=-1000+i*21.5;stack(x,0.15,177,20,3.6,3.4,"w|g2",roofKey(0x5a6070),[4,3.6]);}
  for(let i=0;i<6;i++){const x=-900+i*22,a=i>2?(i-2)*0.12:0;rbox(x,0.15,213+(i>2?(i-2)*2.5:0),20,3.6,3.4,a,"w|g0",roofKey(0x4a5060),true);if(i===4)fire(x,3.6,218,1.6,true);}
  for(let i=0;i<9;i++)stack(-1010+i*18,0.15,253,16,3.4,3.2,roofKey(pk([0x6a3a22,0x3a4a5a,0x5a4a2a])),roofKey(0x3a2a1e));
  for(const x of [-990,-930,-870]){edificio(x,282,40,10,1,"n",{fh:6.85,kind:"hall",roof:"none",mat:"brick"});gable(x,7,282,41,11,2.6,roofKey(0x7a3020),true);}
  for(const [x,z] of [[-700,230],[-760,190],[-830,265]])rubble(x,z,6,14);fire(-700,0,232,1.4,true);beam(-680,9,160,2.6,0.95,0.9,0.2);strip(-680,0,160,0.4,9,0.4,0x3a3440);}
/* ---- manzanas de Monumento con 5 de Abril: centro comercial, urgencias y la torre ---- */
function buildCentro(){
  lotSlab(-139,-24,-146,-28,0);edificio(-81.5,-90,100,90,3,"n",{fh:4.6,kind:"shop",mat:"conc"});
  flat(-81.5,13.4,-44.9,100,0.4,0.2,"e|"+hx(0x22e8ff));flat(-81.5,0.2,-44.9,100,0.3,0.2,"e|"+hx(0xff2bd6));tsign("CENTRO COMERCIAL","#ff2bd6",-81.5,10.5,-44.8,"n",24,3.4);
  sign("star","#22e8ff",-120,10,-44.8,"n",4,4);sign("bolt","#ffd23f",-43,10,-44.8,"n",4,4);
  rubble(-128,-50,7,18);fire(-128,14,-60,1.6,true);for(const x of [-110,-95,-60,-45])carAt(x,-34,"x",0,true);jersey(-139,-30,-100,-30);beam(-40,14.6,-60,2.4,1.0,1.0,0.15);
  lotSlab(-139,-24,28,130,0);edificio(-81.5,90,96,54,4,"s",{fh:4,kind:"hosp",mat:"stuc",col:0xe8ecec});
  tsign("URGENCIAS","#ff3050",-81.5,13.2,62.8,"s",16,3);sign("cross","#ff3050",-40,13,62.8,"s",5,5);sign("cross","#ff3050",-123,13,62.8,"s",5,5);
  for(const x of [-125,-108,-55,-38]){tent(x,42,7,8,0xd8dce0);strip(x,2.75,42,1.6,0.2,0.4,0xff2030);}
  truck(-92,38,"x",0xd8d8e0);sandbags(-139,32,-110,32,2);sandbags(-53,32,-24,32,2);
  lotSlab(-139,-24,-296,-162,0);buildTorre();
  for(const s of [-1,1])sign("cross","#ff3050",TW.x+s*22.1,30,TW.z,s<0?"w":"e",6,6);
  for(const [x,z] of [[-130,-290],[-34,-290],[-130,-170]])tree(x,z,"lush");}
/* ---- bordes del mundo: muros y horizonte ---- */
function buildRim(){arqRim();}
/* ---- ensamblado ---- */
{const XL=[-1045,-1008,-931,-854,-777,-700,-623,-546,-469,-378,-301,-224,-147,-16],ZL=[-610,-542,-465,-388,-304,-220,-154,-77,-20,20,70,137,214,291,375,475];
 const WD={[-1045]:0,[-16]:0,[-610]:0,[-20]:0,[20]:0,[475]:0,[-469]:13,[-147]:15,[-388]:13,[-220]:13,[137]:13};
 gridFill(XL,ZL,WD,(x,z)=>z<0?(x>-147?[0,"blocks",0]:[2,rng()<0.5?"blocks":"casas",2]):[3,rng()<0.78?"casas":"mix",2]);
 const XE=[16,102,200,300,438,522,606,690,774,WX1],ZE=[WZ0,-540,-480,-398,-318,-236,-171,-90,-20];
 gridFill(XE,ZE,{[16]:0,[WX1]:0,[WZ0]:0,[-20]:0,[438]:14,[-236]:12},(x,z)=>[x<438?1:7,rng()<0.45?"blocks":"mix",x<438?1:0]);
 const XS=[16,102,200,290,380,470,560,650,740,WX1],ZS=[20,70,137,214,291,375,WZ1];
 gridFill(XS,ZS,{[16]:0,[WX1]:0,[20]:0,[WZ1]:0,[200]:14,[137]:13},(x,z)=>[x>440?7:3,rng()<0.6?"casas":(rng()<0.6?"mix":"blocks"),3]);}
buildPlaza();buildCivic();buildEstadio();buildCampus();buildTemplo();buildRail();buildCentro();buildRim();
paintRoads();parkCars();roadLamps();streetDress();
for(let t=-560;t<440;t+=12){if(Math.abs(t)<24||onMR(0,t,MR[0]))continue;slab(-1.6,1.6,t-4.5,t+4.5,0x16301e,0.3);if(rng()<0.6)tree(0,t,rng()<0.3?"dead":"lush");}
for(let t=-590;t<880;t+=12){if(Math.abs(t)<20||onMR(t,0,MR[1]))continue;slab(t-4.5,t+4.5,-1.6,1.6,0x2a2c34,0.45);if(rng()<0.25)jersey(t-4,0,t+4,0);}
tank(28,24,0.1);tank(-36,-30,1.4);truck(-24,26,"x",0x3a4a2a);sandbags(18,26,30,26,2);
for(const [q,x,z,ty,nm,tn,cn,sc,lv,rd] of [
 [0,90,48,"rat","Ratas del paradero",0xb8c0d0,5,1,2,8],[2,-224,-77,"rat","Perros de la población",0xe0a050,6,1.05,4,8],[2,-378,-154,"rat","Jauría de Hnos. Carrera",0xc87a30,7,1.1,6,8],
 [2,-469,-388,"drone","Vigías de Ordóñez",0xffb040,4,1,7,9],[2,-546,-304,"rat","Ratas de pasaje",0xd05050,7,1.1,8,8],[2,-301,-542,"rat","Plaga del norte",0x8a6a50,8,1.15,9,9],
 [2,-700,-465,"drone","Centinelas oxidados",0xff6a30,4,1.2,10,9],[2,-854,-304,"rat","Jauría de Rinconada",0x8a6a50,8,1.25,12,9],[4,-990,-250,"drone","Ojos del camino",0x9ad8ff,4,1.2,13,9],
 [3,-224,137,"rat","Perros de El Carmen",0xff90c0,6,1.05,5,8],[3,-469,214,"rat","Ratas de La Colonia",0xd070c0,7,1.1,7,8],[3,-700,375,"drone","Zumbadores del sur",0xe8e060,4,1.1,10,9],
 [3,-931,375,"rat","Plaga de las vías",0x8a6a50,8,1.25,12,9],[3,-800,230,"drone","Guardias del patio",0xff6a30,4,1.2,11,10],
 [4,-810,70,"drone","Centinelas del templo",0x7ae8ff,4,1.3,15,10],[4,-880,95,"rat","Fieles hambrientos",0xb0e0ff,8,1.3,16,10],
 [3,200,214,"rat","Ratas de Llona",0xff90c0,6,1.05,5,8],[3,102,375,"rat","Jauría del pasaje",0xd070c0,7,1.1,6,8],[3,290,375,"drone","Faroles caídos",0xffb040,4,1.05,7,9],
 [7,606,-236,"rat","Perros del campus",0xc070ff,7,1.1,8,9],[7,775,78,"drone","Restos del helicóptero",0xc0e8ff,4,1.2,9,10],[7,720,300,"rat","Jauría del instituto",0xb080ff,8,1.15,10,10],
 [6,571,-472,"drone","Saqueadores del estadio",0xff6a30,5,1.25,12,14],[6,480,-360,"rat","Ratas de tribuna",0xff8a50,7,1.15,11,9],
 [1,102,-540,"rat","Ratas de la piscina",0x60d0b0,6,1.05,6,8],[1,200,-480,"drone","Gaviotas de cobre",0x70e0e0,4,1.05,7,9],[7,522,-90,"rat","Perros de Esquina Blanca",0xc87a30,7,1.1,7,8],[7,690,-236,"drone","Vigías del oriente",0xc0a0ff,4,1.1,9,9]])
  {addCamp(q,x,z,ty,nm,tn,cn,sc,lv,rd);crate(x+4,z+3,2,0x3a3040);strip(x,0,z,0.8,0.4,0.8,0xff3050);glowAt(0xff3050,x,1,z,4,3,0.35);}


flushBatches();ALODM.push(...aflush(ASTAT,true));
buildGrid();

// respiraderos de vapor
const vents=[[-8,-4],[10,-8],[-18,10],[20,2],[2,16]];
for(const [x,z] of vents){const m=new THREE.Mesh(new THREE.CylinderGeometry(0.7,0.7,0.06,10),lam(0x0c0818));m.position.set(x,0.03,z);scene.add(m);}
// vehículos flotantes
const flyers=[];
for(let i=0;i<0;i++){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(2.6,0.7,1.2),lam(0x2b2250));g.add(b);
  const l1=new THREE.Mesh(new THREE.BoxGeometry(0.2,0.2,0.2),new THREE.MeshBasicMaterial({color:i%2?0xff2bd6:0x22e8ff}));l1.position.set(1.3,0,0);g.add(l1);
  const gl=glow(i%2?0xff2bd6:0x22e8ff,4,4,0.7);gl.position.set(1.4,0,0);g.add(gl);scene.add(g);flyers.push({g,cx:rr(-700,600),cz:rr(-450,350),R:rr(60,200),sp:rr(0.04,0.09)*(i%2?1:-1),y:rr(40,110),ph:rr(0,6.28)});}
// lluvia
const RAIN=CONFIG.mundo.gotasLluvia,rainPos=new Float32Array(RAIN*6),rainSeed=[];
for(let i=0;i<RAIN;i++)rainSeed.push([rr(-26,26),rr(0,30),rr(-26,26)]);
const rainGeo=new THREE.BufferGeometry();rainGeo.setAttribute("position",new THREE.BufferAttribute(rainPos,3));
const rain=new THREE.LineSegments(rainGeo,new THREE.LineBasicMaterial({color:0x9ad8ff,transparent:true,opacity:0.32,fog:false}));rain.frustumCulled=false;scene.add(rain);

