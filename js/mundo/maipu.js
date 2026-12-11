/* Cyber-Vet · js/mundo/maipu.js — mapa de Maipú: calles, Plaza de Maipú, barrio cívico, Templo Votivo y ensamblado del mundo.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= MAIPÚ · mapa a escala (1 px de la referencia = 1,4 m; origen = cruce Pajaritos × 5 de Abril) ================= */
const CAMPS=[];
function addCamp(q,x,z,cfg){
  const o=typeof cfg==="object"&&cfg!==null?cfg:{};
  CAMPS.push({
    id:CAMPS.length,q,x,z,
    radius:o.radius||11,
    name:o.name||"Foco infectado",
    lvl:o.lvl||1,
    count:o.count||6,
    baseCount:o.count||6,
    targetCount:o.count||6,
    pool:o.pool||["walker","runner"],
    boss:o.boss||null,
    bossName:o.bossName||null,
    bossScale:o.bossScale||null,
    temple:!!o.temple,
    patrol:[0,1,2,3].map(i=>{const a=i*Math.PI*.5+.35;const r=(o.radius||11)*.68;return{x:x+Math.cos(a)*r,z:z+Math.sin(a)*r};}),
    patrolIndex:0,patrolWait:0,alertT:0,lastX:x,lastZ:z,
    active:false,
    slots:[]
  });
}
function dimc(c,f){const m=v=>Math.min(255,v*f|0);return (m(c>>16&255)<<16)|(m(c>>8&255)<<8)|m(c&255);}
const CONC=[0x262c3a,0x2e2622,0x2c2620,0x2a2428,0x2c3038,0x1c2a20,0x2e2420,0x28243a];
const MAPLOTS=[];
function accOf(q){return parseInt(DIS[q].col.replace("#","0x"));}
function slab(x0,x1,z0,z1,col,h,tag){
  h=h||0.15;
  const cx=(x0+x1)/2,cz=(z0+z1)/2,k="p|"+hx(dimc(col,2.6));
  box(cx,0,cz,x1-x0,h,z1-z0,k,k,false);
  addBox(cx,0,cz,x1-x0,h,z1-z0,tag||"f");
}
function stack(x,y,z,w,h,d,side,roof,cell){box(x,y,z,w,h,d,side,roof||side,false,cell);addBox(x,y,z,w,h,d,"b");}
function curbLine(x0,x1,z0,z1,col,y){
  const ek="r|"+hx(0x8a8c94),w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2;
  y=y||0.16;
  topq(cx,y,z0+0.15,w,0.28,ek);
  topq(cx,y,z1-0.15,w,0.28,ek);
  topq(x0+0.15,y,cz,0.28,d,ek);
  topq(x1-0.15,y,cz,0.28,d,ek);
}
function lotSlab(x0,x1,z0,z1,q,col){
  MAPLOTS.push([x0,x1,z0,z1,q]);
  slab(x0,x1,z0,z1,col||CONC[q]);
  curbLine(x0,x1,z0,z1,dimc(accOf(q),0.45));
}
// caja rotada (eje Y) — para escombros, anillos, techos inclinados y diagonales
function rbox(x,y,z,w,h,d,a,side,roof,coll){const c=Math.cos(a),s=Math.sin(a),hw=w/2,hd=d/2,y1=y+h;
  const P=(lx,yy,lz)=>[x+c*lx+s*lz,yy,z-s*lx+c*lz],N=(nx,nz)=>[c*nx+s*nz,-s*nx+c*nz];
  let n=N(0,1);quad(side,P(-hw,y,hd),P(hw,y,hd),P(hw,y1,hd),P(-hw,y1,hd),n[0],0,n[1],w/6,h/6);
  n=N(0,-1);quad(side,P(hw,y,-hd),P(-hw,y,-hd),P(-hw,y1,-hd),P(hw,y1,-hd),n[0],0,n[1],w/6,h/6);
  n=N(1,0);quad(side,P(hw,y,hd),P(hw,y,-hd),P(hw,y1,-hd),P(hw,y1,hd),n[0],0,n[1],d/6,h/6);
  n=N(-1,0);quad(side,P(-hw,y,-hd),P(-hw,y,hd),P(-hw,y1,hd),P(-hw,y1,-hd),n[0],0,n[1],d/6,h/6);
  quad(roof||side,P(-hw,y1,hd),P(hw,y1,hd),P(hw,y1,-hd),P(-hw,y1,-hd),0,1,0,1,1);
  if(y>0.18)quad(roof||side,P(-hw,y,-hd),P(hw,y,-hd),P(hw,y,hd),P(-hw,y,hd),0,-1,0,1,1);
  if(coll){const ex=Math.abs(c)*hw+Math.abs(s)*hd,ez=Math.abs(s)*hw+Math.abs(c)*hd;addBox(x,y,z,ex*2,h,ez*2,"b");}}
// techo a dos aguas con cielo interior / cara inferior (no desaparece visto desde abajo)
function gable(x,y,z,w,d,h,key,alongX){key=key.replace(/^r\|/,"q|");const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,yt=y+h,uk=roofKey(0x282b32);
  if(alongX){const L=Math.hypot(d/2,h),ny=(d/2)/L,nz=h/L;
    quad(key,[x0,y,z1],[x1,y,z1],[x1,yt,z],[x0,yt,z],0,ny,nz,1,1);quad(key,[x1,y,z0],[x0,y,z0],[x0,yt,z],[x1,yt,z],0,ny,-nz,1,1);
    quad(key,[x1,y,z1],[x1,y,z0],[x1,yt,z],[x1,yt,z],1,0,0,1,1);quad(key,[x0,y,z0],[x0,y,z1],[x0,yt,z],[x0,yt,z],-1,0,0,1,1);
    quad(uk,[x0,y-0.04,z1],[x0,yt-0.04,z],[x1,yt-0.04,z],[x1,y-0.04,z1],0,-ny,-nz,1,1);
    quad(uk,[x1,y-0.04,z0],[x1,yt-0.04,z],[x0,yt-0.04,z],[x0,y-0.04,z0],0,-ny,nz,1,1);
    quad(uk,[x1-0.02,y,z0],[x1-0.02,y,z1],[x1-0.02,yt,z],[x1-0.02,yt,z],-1,0,0,1,1);
    quad(uk,[x0+0.02,y,z1],[x0+0.02,y,z0],[x0+0.02,yt,z],[x0+0.02,yt,z],1,0,0,1,1);}
  else{const L=Math.hypot(w/2,h),ny=(w/2)/L,nx=h/L;
    quad(key,[x1,y,z1],[x1,y,z0],[x,yt,z0],[x,yt,z1],nx,ny,0,1,1);quad(key,[x0,y,z0],[x0,y,z1],[x,yt,z1],[x,yt,z0],-nx,ny,0,1,1);
    quad(key,[x0,y,z1],[x1,y,z1],[x,yt,z1],[x,yt,z1],0,0,1,1,1);quad(key,[x1,y,z0],[x0,y,z0],[x,yt,z0],[x,yt,z0],0,0,-1,1,1);
    quad(uk,[x1,y-0.04,z1],[x,yt-0.04,z1],[x,yt-0.04,z0],[x1,y-0.04,z0],-nx,-ny,0,1,1);
    quad(uk,[x0,y-0.04,z0],[x,yt-0.04,z0],[x,yt-0.04,z1],[x0,y-0.04,z1],nx,-ny,0,1,1);
    quad(uk,[x1,y,z1-0.02],[x0,y,z1-0.02],[x,yt,z1-0.02],[x,yt,z1-0.02],0,0,-1,1,1);
    quad(uk,[x0,y,z0+0.02],[x1,y,z0+0.02],[x,yt,z0+0.02],[x,yt,z0+0.02],0,0,1,1,1);}}
/* ---- texto en letreros (placas metálicas/esmaltadas envejecidas sin cajas neón falsas) ---- */
const TXT={};
function txtTex(t,col,style){
  const st=style||"matte",k=t+"|"+col+"|"+st;if(TXT[k])return TXT[k];
  const W=512,H=128,c=mkCanvas(W,H),x=c.getContext("2d");
  const fontArch=fs=>"700 "+fs+"px 'Arial Narrow','Trebuchet MS',sans-serif";
  if(st==="hazard"){
    x.fillStyle="#9e8034";x.fillRect(0,0,W,H);
    x.fillStyle="#181816";
    for(let i=-128;i<W+64;i+=36){
      x.beginPath();x.moveTo(i,0);x.lineTo(i+18,0);x.lineTo(i+8,20);x.lineTo(i-10,20);x.fill();
      x.beginPath();x.moveTo(i,H-20);x.lineTo(i+18,H-20);x.lineTo(i+8,H);x.lineTo(i-10,H);x.fill();
    }
    x.fillStyle="rgba(26,20,14,0.26)";
    for(let i=0;i<42;i++)x.fillRect((i*67)%W,(i*31)%H,6+(i%14),3+(i%8));
    x.fillStyle="#141412";x.textAlign="center";x.textBaseline="middle";
    let fs=52;x.font=fontArch(fs);
    while(x.measureText(t).width>W-56&&fs>18){fs-=2;x.font=fontArch(fs);}
    x.fillText(t,W/2,H/2+2);
  }else if(st==="spray"){
    x.fillStyle="#282a2c";x.fillRect(0,0,W,H);
    x.fillStyle="rgba(12,14,16,0.42)";
    for(let i=0;i<30;i++)x.fillRect((i*83)%W,(i*29)%H,18+(i%24),6+(i%14));
    x.fillStyle=col||"#dad4c2";x.textAlign="center";x.textBaseline="middle";
    let fs=56;x.font=fontArch(fs);
    while(x.measureText(t).width>W-64&&fs>18){fs-=2;x.font=fontArch(fs);}
    x.shadowColor=col||"#dad4c2";x.shadowBlur=4;x.fillText(t,W/2,H/2);
    x.shadowBlur=0;x.globalAlpha=0.38;
    for(let i=0;i<9;i++)x.fillRect(52+i*48,H*0.68,3,12+(i*7)%24);
    x.globalAlpha=1;
  }else{
    // placa metálica/esmaltada desgastada con remaches y chorreos de lluvia (sin borde neón)
    const g=x.createLinearGradient(0,0,0,H);
    g.addColorStop(0,st==="lit"?"#26282a":"#1f2626");
    g.addColorStop(1,st==="lit"?"#17181a":"#151a1b");
    x.fillStyle=g;x.fillRect(0,0,W,H);
    // chorreos de óxido y agua desde el borde superior
    for(let i=0;i<16;i++){
      const rx=(i*37+19)%W,rw=3+(i%6),rh=18+(i*23)%78;
      x.fillStyle=i%3===0?"rgba(74,42,24,0.34)":"rgba(10,12,14,0.28)";
      x.fillRect(rx,0,rw,rh);
    }
    // si es caja luminosa envejecida, tubo quemado a un costado (luz desigual, nunca plana)
    if(st==="lit"){
      const lg=x.createRadialGradient(W*0.36,H*0.5,8,W*0.36,H*0.5,W*0.42);
      lg.addColorStop(0,"rgba(220,196,154,0.16)");lg.addColorStop(1,"rgba(12,14,16,0.32)");
      x.fillStyle=lg;x.fillRect(0,0,W,H);
    }
    // marco metálico oscuro hundido y 4 remaches oxidados
    x.strokeStyle="rgba(10,12,14,0.75)";x.lineWidth=8;x.strokeRect(4,4,W-8,H-8);
    x.fillStyle="#4a382a";
    for(const [rx,ry] of [[18,18],[W-18,18],[18,H-18],[W-18,H-18]]){
      x.beginPath();x.arc(rx,ry,4.5,0,6.283);x.fill();
    }
    // manchas de suciedad y pintura saltada
    x.fillStyle="rgba(16,14,12,0.28)";
    for(let i=0;i<36;i++)x.fillRect((i*71)%W,(i*41)%H,6+(i%14),4+(i%8));
    // tipografía sobria desgastada con sombra dura
    x.textAlign="center";x.textBaseline="middle";
    let fs=60;x.font=fontArch(fs);
    while(x.measureText(t).width>W-68&&fs>20){fs-=2;x.font=fontArch(fs);}
    x.fillStyle="rgba(8,10,10,0.65)";x.fillText(t,W/2+2,H/2+4);
    x.fillStyle=col||"#c8ccc6";x.globalAlpha=0.86;x.fillText(t,W/2,H/2+2);
    x.globalAlpha=1;
  }
  return TXT[k]=smoothT(new THREE.CanvasTexture(c));
}
function tsign(t,col,x,y,z,face,w,h,style){
  const st=style||"matte",key="t|"+t+"|"+col+"|"+st,hw=w/2;
  if(face==="n")quad(key,[x-hw,y-h/2,z],[x+hw,y-h/2,z],[x+hw,y+h/2,z],[x-hw,y+h/2,z],0,0,1,1,1);
  else if(face==="s")quad(key,[x+hw,y-h/2,z],[x-hw,y-h/2,z],[x-hw,y+h/2,z],[x+hw,y+h/2,z],0,0,-1,1,1);
  else if(face==="e")quad(key,[x,y-h/2,z+hw],[x,y-h/2,z-hw],[x,y+h/2,z-hw],[x,y+h/2,z+hw],1,0,0,1,1);
  else quad(key,[x,y-h/2,z-hw],[x,y-h/2,z+hw],[x,y+h/2,z+hw],[x,y+h/2,z-hw],-1,0,0,1,1);
}
// cartel rotado en ángulo arbitrario (yaw en radianes, opcional roll para letreros chuecos/caídos)
function rtsign(t,col,x,y,z,yaw,w,h,style,roll){
  const st=style||"hazard",key="t|"+t+"|"+col+"|"+st,hw=w/2,hh=h/2;
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cr=Math.cos(roll||0),sr=Math.sin(roll||0);
  const nx=sy,nz=cy;
  const P=(lx,ly)=>{const rx=lx*cr-ly*sr,ry=lx*sr+ly*cr;return [x+rx*cy,y+ry,z-rx*sy];};
  quad(key,P(-hw,-hh),P(hw,-hh),P(hw,hh),P(-hw,hh),nx,0,nz,1,1);
}
/* ---- señalética comercial orgánica en 3D (sin carteles planos de texto artificial) ---- */
// Cruz Verde física proyectada en escuadra metálica sobre la fachada (#38ff80, nunca roja)
function bladeCross(x,y,z,face,dim){
  const nx=face==="e"?1:face==="w"?-1:0,nz=face==="n"?1:face==="s"?-1:0,alongX=nz!==0;
  const kM=roofKey(0x20262a),kR=roofKey(0x3a2c24),kG="e|"+hx(dim?0x26884a:0x38ff80);
  const fb=(d,y0,wA,h,dO,k)=>{
    const px=x+nx*d,pz=z+nz*d;
    box(px,y0,pz,alongX?wA:dO,h,alongX?dO:wA,k,k,false);
  };
  // placa anclada al muro + dos brazos de fierro oxidado
  fb(0.05,y-0.55,0.22,1.1,0.1,kR);
  fb(0.32,y+0.34,0.1,0.09,0.52,kM);
  fb(0.32,y-0.42,0.1,0.09,0.52,kM);
  // carcasa metálica 3D en forma de cruz + caras verdes embutidas a ambos lados
  fb(0.82,y-0.56,0.16,1.12,0.38,kM);
  fb(0.82,y-0.19,0.16,0.38,1.12,kM);
  fb(0.82,y-0.5,0.2,1.0,0.28,kG);
  fb(0.82,y-0.14,0.2,0.28,1.0,kG);
  if(!dim){
    glowAt(0x38ff80,x+nx*0.84,y,z+nz*0.84,1.6,1.6,0.12);
    lightAt(0x38ff80,x+nx*1.6,y,z+nz*1.6,0.24);
  }
}
// Local comercial callejero orgánico: cortina metálica, toldo con tensores, vitrina saqueada y detalle temático
function storeBay(x,z,face,w,opts){
  const o=opts||{},nx=face==="e"?1:face==="w"?-1:0,nz=face==="n"?1:face==="s"?-1:0,alongX=nz!==0;
  const loc=(t,d)=>[x+(alongX?t:nx*d),z+(alongX?nz*d:t)];
  const fb=(t,y0,d,wA,h,dO,k1,k2,col)=>{
    const [px,pz]=loc(t,d);
    box(px,y0,pz,alongX?wA:dO,h,alongX?dO:wA,k1,k2||k1,!!col);
  };
  const kM=roofKey(0x20242a),kMD=roofKey(0x161a20),kR=roofKey(0x463428);
  const kAw=roofKey(o.awning||0x2e3c44),kAw2=roofKey(dimc(o.awning||0x2e3c44,0.72));
  const kSh=roofKey(o.shutter||0x484e56),kSh2=roofKey(dimc(o.shutter||0x484e56,0.74));
  const kWd=roofKey(0x5a4630),kWd2=roofKey(0x463624);
  const hw=w/2;
  // marco de vitrina y fondo oscuro del local
  fb(0,0.18,0.1,w,3.55,0.22,kM,kMD,false);
  fb(0,0.34,0.16,w-0.5,3.1,0.08,"e|"+hx(o.lit?0x26221c:0x101318),kMD,false);
  // cajón de cortina metálica + rieles laterales + láminas a distinta altura (saqueadas/trabadas)
  fb(0,3.62,0.22,w+0.12,0.44,0.38,kMD,kM,false);
  for(const sx of [-hw+0.12,hw-0.12])fb(sx,0.18,0.2,0.16,3.48,0.18,kMD,kM,false);
  const shut=o.shut==null?0.52:o.shut,yBot=3.62-3.32*shut;
  for(let yy=3.52,i=0;yy>yBot+0.06;yy-=0.24,i++){
    fb(0,Math.max(yBot,yy-0.21),0.21,w-0.36,0.2,0.08,i%2?kSh:kSh2,kSh2,false);
  }
  fb(0,yBot-0.04,0.24,w-0.32,0.1,0.14,kM,kMD,false);
  // toldo metálico/lona inclinado con soportes diagonales de fierro (si no está bajo marquesina del mall)
  if(o.noAwning!==true){
    fb(0,3.88,0.75,w+0.3,0.18,1.25,kAw,kAw2,false);
    fb(0,3.72,1.38,w+0.3,0.28,0.14,kAw2,kM,false);
    for(const sx of [-hw+0.35,hw-0.35]){
      const [p0x,p0z]=loc(sx,0.12),[p1x,p1z]=loc(sx,1.26);
      woodSeg(p0x,3.15,p0z,p1x,3.84,p1z,0.055,0.055,4,kR);
    }
  }
  // cenefa arquitectónica oxidada sobre la cortina (sin texto artificial)
  if(o.fascia!==false){
    fb(0,4.12,0.18,w-0.2,0.72,0.24,kMD,kM,false);
    fb(0,4.22,0.29,w-0.46,0.52,0.08,kAw,kAw2,false);
  }
  // tablas clavadas sobre vidrio roto en locales saqueados
  if(o.boarded){
    for(const by of [0.85,1.45,2.05])fb(o.boardX||0,by,0.25,Math.min(w*0.56,3.4),0.22,0.08,by===1.45?kWd2:kWd,kWd2,false);
  }
  // identidad orgánica por rubro: cruz verde física, café con sillas/mesa o caja de letrero apagado
  if(o.kind==="pharmacy"){
    const [cx,cz]=loc(hw-0.35,0.18);
    bladeCross(cx,o.crossY||4.75,cz,face,!!o.crossDim);
  }else if(o.kind==="cafe"){
    // mesa volcada y sillas metálicas apiladas junto a la vitrina
    fb(-hw+1.1,0.18,1.05,0.9,0.72,0.9,kR,kWd,true);
    fb(-hw+1.1,0.9,1.05,1.05,0.08,1.05,kWd,kWd2,false);
    fb(-hw+2.2,0.18,0.88,0.46,0.82,0.46,kM,kR,false);
    fb(-hw+2.2,0.52,0.92,0.48,0.42,0.46,kR,kM,false);
  }else if(o.kind==="blade"){
    // cajón perpendicular de letrero antiguo apagado / oxidado
    fb(hw-0.28,4.3,0.48,0.16,0.92,0.82,kM,kR,false);
    fb(hw-0.28,4.38,0.52,0.2,0.74,0.68,kAw2,kM,false);
  }
}
/* ---- fortificaciones y escombros ---- */
const SANDK=roofKey(0x6a5a3e),SANDK2=roofKey(0x7a6a48),JERK=roofKey(0x7a7c84),DIRTK="g|"+hx(0x4a3424),CHARK=roofKey(0x221c1a);
function sandbags(x0,z0,x1,z1,rows){rows=rows||2;
const L=Math.hypot(x1-x0,z1-z0),ax=Math.abs(x1-x0)>=Math.abs(z1-z0),n=Math.max(1,Math.round(L/1.1));
  for(let r=0;r<rows;r++)for(let i=0;i<n;i++){
    const t=(i+0.5+(r%2)*0.5)/n;
    if(t>1)continue;
    const x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;
    box(x,r*0.38,z,ax?1.0:0.62,0.38,ax?0.62:1.0,r%2?SANDK:SANDK2,r%2?SANDK:SANDK2,false);
  }
  const cx=(x0+x1)/2,cz=(z0+z1)/2;addBox(cx,0,cz,ax?L:0.8,rows*0.38,ax?0.8:L,"b");}
function jersey(x0,z0,x1,z1){const L=Math.hypot(x1-x0,z1-z0),ax=Math.abs(x1-x0)>=Math.abs(z1-z0),n=Math.max(1,Math.round(L/3.1));
  for(let i=0;i<n;i++){const t=(i+0.5)/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t,a=rn(-0.12,0.12);
  rbox(x,0,z,2.9,0.95,0.6,ax?a:Math.PI/2+a,JERK,JERK,false);
    if(i%2)flat(x,0.55,z,ax?2.0:0.64,0.14,ax?0.64:2.0,"e|"+hx(0xc8a020));}
  addBox((x0+x1)/2,0,(z0+z1)/2,ax?L:0.8,0.95,ax?0.8:L,"b");}
function wire(x0,z0,x1,z1){const L=Math.hypot(x1-x0,z1-z0),ax=Math.abs(x1-x0)>=Math.abs(z1-z0),
n=Math.max(1,Math.round(L/2.6)),cx=(x0+x1)/2,cz=(z0+z1)/2,wk="r|"+hx(0x5a5a66);
  for(let i=0;i<=n;i++){const t=i/n;strip(x0+(x1-x0)*t,0,z0+(z1-z0)*t,0.12,1.3,0.12,0x3a3440);}
  for(const y of [0.45,0.85,1.2]){box(cx,y,cz,ax?L:0.05,0.05,ax?0.05:L,wk,wk,false);}
  for(let i=0;i<n*2;i++){const t=(i+0.5)/(n*2);box(x0+(x1-x0)*t,0.5+((i*7)%5)*0.15,z0+(z1-z0)*t,0.35,0.05,0.35,wk,wk,false);}
  addBox(cx,0,cz,ax?L:0.4,1.3,ax?0.4:L,"b");}
function rubble(x,z,r,n,y0){y0=y0||0;
for(let i=0;i<n;i++){const a=rng()*6.283,d=Math.sqrt(rng())*r,s=rn(0.5,2.2)*(1-d/r*0.5),col=pk([0x4a4a52,
0x3a3634,0x5a5048,0x2a2828,0x6a6058]);
    rbox(x+Math.cos(a)*d,y0,z+Math.sin(a)*d,s*rn(0.8,1.6),s*rn(0.3,0.8),s,rng()*3.14,roofKey(col),roofKey(dimc(col,1.15)),s>1.6);}
  if(rng()<0.5)for(let i=0;i<3;i++){
    const a=rng()*6.283;
    strip(x+Math.cos(a)*r*0.5,y0+rn(0.3,1.2),z+Math.sin(a)*r*0.5,0.12,rn(1.5,3.5),0.12,0x6a3a2a);
  }
  }
function dirt(x,z,w,d){topq(x,0.035,z,w,d,DIRTK);}
/* ---- fuego, humo, focos y parpadeos (se animan en updFX) ---- */
const FIRES=[],SMOKE=[],BEAMS=[],BLINK=[];let nSmoke=0;
const smokeTex=(function(){
  const c=mkCanvas(64,64),x=c.getContext("2d"),g=x.createRadialGradient(32,32,2,32,32,31);
  g.addColorStop(0,"rgba(255,255,255,.9)");
  g.addColorStop(.5,"rgba(255,255,255,.45)");
  g.addColorStop(1,"rgba(255,255,255,0)");
  x.fillStyle=g;
  x.fillRect(0,0,64,64);
  return new THREE.CanvasTexture(c);
})();
function fire(x,y,z,s,smoke){s=s||1;
for(let i=0;i<3;i++)
  strip(x+rn(-0.6,0.6)*s,y,z+rn(-0.6,0.6)*s,rn(0.4,0.8)*s,rn(0.6,1.5)*s,rn(0.4,0.8)*s,pk([0xff5a10,
0xff9a20,0xffd040]));
  glowAt(0xff6a10,x,y+1.2*s,z,5*s,5*s,0.55);lightAt(0xff6a20,x,y+1.6*s,z,0.9);LS[LS.length-1].fire=true;
  if(smoke!==false&&nSmoke<30){nSmoke++;const f={x,y:y+1.5*s,z,s,sp:[]};
    for(let i=0;i<5;i++)f.sp.push({ph:i/5,dx:rn(-1,1)});
    SMOKE.push(f);}
  FIRES.push({x,y,z});}
function beam(x,y,z,yaw,tilt,sweep,speed,col){const L=150,g=new THREE.CylinderGeometry(10,0.35,L,14,1,true);g.translate(0,L/2,0);
  const cols=[],p=g.attributes.position;
  for(let i=0;i<p.count;i++){const k=Math.pow(1-p.getY(i)/L,1.6);
  cols.push(k,k,k);
  }g.setAttribute("color",new THREE.Float32BufferAttribute(cols,3));
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({
    color:col||0xcfe6ff,vertexColors:true,transparent:true,opacity:0.1,blending:THREE.AdditiveBlending,
    depthWrite:false,side:THREE.DoubleSide,fog:false
  }));
  const pv=new THREE.Object3D();pv.position.set(x,y,z);pv.rotation.order="YXZ";pv.add(m);scene.add(pv);m.frustumCulled=false;
  strip(x,y-0.4,z,1.0,0.8,1.0,0xeaf6ff);glowAt(0xeaf6ff,x,y,z,5,5,0.7);lightAt(0xdfefff,x,y-2,z,0.8);
  BEAMS.push({pv,yaw,tilt,sweep,speed:speed||0.3,ph:rng()*6.28});}
function blinker(x,y,z,col,per){const m=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.5,0.5),
new THREE.MeshBasicMaterial({color:col}));
m.position.set(x,y,z);
scene.add(m);
  const g=glow(col,4,4,0.8);g.position.set(x,y,z);scene.add(g);BLINK.push({m,g,per:per||1.2,ph:rng()});}
/* ---- estructuras y puestos de control ---- */
function watchtower(x,z,h,beamYaw){const pk_=roofKey(0x3a2c22);
for(const [dx,dz] of [[-1.6,-1.6],[1.6,-1.6],[-1.6,1.6],[1.6,1.6]]){box(x+dx,0,z+dz,0.3,h,
0.3,pk_,pk_,false);
}addBox(x,0,z,3.6,h,3.6,"b");
  box(x,h,z,4.4,0.3,4.4,pk_,pk_,false);sandbagsRing(x,z,h);box(x,h+2.2,z,4.8,0.25,4.8,roofKey(0x2a2420),roofKey(0x2a2420),false);
  for(const [dx,dz] of [[-2,-2],[2,-2],[-2,2],[2,2]])box(x+dx,h,z+dz,0.15,2.2,0.15,pk_,pk_,false);
  if(beamYaw!=null)beam(x,h+1.6,z,beamYaw,0.95,1.1,0.25);}
function sandbagsRing(x,z,y){
  for(const [dx,dz,w,d] of [[0,-2.05,4.4,0.5],[0,2.05,4.4,0.5],[-2.05,0,0.5,3.6],[2.05,0,0.5,
  3.6]])box(x+dx,y+0.3,z+dz,w,0.75,d,SANDK,SANDK,false);
}
function tent(x,z,w,d,col,ax){
  const k=roofKey(col);
  box(x,0,z,w,1.2,d,k,k,false);
  addBox(x,0,z,w,1.6,d,"b");
  gable(x,1.2,z,w,d,1.5,k,ax!=="z");
}
/* ---- casas y blocks residenciales ---- */
const HSTY=["s0","s1","s2","s3","s4","p0","p1","s0","s2"],ROOFC=[0x6a2a1a,0x7a3622,0x3a3a44,0x5a6068,0x4a3a2a,0x2a2a34,0x7a4a2a];
let nFire=0;
function house(x,z,w,d,face,hot){const dest=rng()<0.24;
  if(dest){const h=rn(1.2,3.2);box(x,0,z,w,h,d,CHARK,roofKey(0x1a1614),false);addBox(x,0,z,w,h,d,"b");mmAdd(x,z,w,d);
    if(rng()<0.5)rbox(x,h,z,w*1.05,0.3,d*0.7,rn(-0.4,0.4),roofKey(pk(ROOFC)),roofKey(pk(ROOFC)),false);
    rubble(x+rn(-2,2),z+rn(-2,2),Math.min(w,d)*0.6,6);
    if(hot&&nFire<70&&rng()<0.18){nFire++;fire(x,h,z,rn(0.9,1.4),true);}return;}
  const fl=rng()<0.65?1:2,h=fl*3+0.15;box(x,0,z,w,h,d,"w|"+pk(HSTY),roofKey(0x1a1824),true,[3.4,3.1]);mmAdd(x,z,w,d);
  {const ns=face==="n"||face==="s",sg=(face==="n"||face==="e")?1:-1,off=rn(-0.25,0.25)*(ns?w:d),
  dx=ns?x+off:x+sg*(w/2+0.04),dz=ns?z+sg*(d/2+0.04):z+off,dc=pk([0x3a2418,0x1e2a3a,0x4a1a1a,
  0x2a2a2a]);
    flat(dx,0.15,dz,ns?1.3:0.08,2.35,ns?0.08:1.3,"r|"+hx(0x6a6670));
    flat(dx+(ns?0:sg*0.03),0.15,dz+(ns?sg*0.03:0),ns?1.0:0.08,2.15,ns?0.08:1.0,"r|"+hx(dc));
    if(rng()<0.5){
      strip(dx+(ns?0:sg*0.25),2.65,dz+(ns?sg*0.25:0),0.25,0.12,0.25,0xffd8a0);
      glowAt(0xffc880,dx+(ns?0:sg*0.5),2.6,dz+(ns?sg*0.5:0),2.2,2.2,0.35);
    }
    }
  if(rng()<0.72)gable(x,h,z,w+0.6,d+0.6,rn(1.2,2.2),roofKey(pk(ROOFC)),w>=d);
  else if(rng()<0.5)box(x+rn(-w/4,w/4),h,z+rn(-d/4,d/4),1.4,1.2,1.4,roofKey(0x5a6068),roofKey(0x6a7078),false);
  if(rng()<0.25){
    const c=pk([0x4c4640,0x3c4044,0x5a4c3e,0x3a3432]);
    const fx=face==="n"?0:face==="s"?0:(face==="e"?w/2:-w/2),fz=face==="n"?d/2:face==="s"?-d/2:0;
    strip(x+fx,h-0.6,z+fz,face==="n"||face==="s"?w*0.6:0.1,0.18,face==="e"||face==="w"?d*0.6:0.1,c);
  }
  }
function slabBlock(x,z,w,d,h,hot){const dest=rng()<0.22,sty=pk(["p0","p1","g1","s1","p0","h0"]);
  if(dest){const h1=h*rn(0.45,0.75);
  stack(x,0,z,w,h1,d,"w|"+sty,CHARK,[4,3]);
  for(let i=0;i<4;i++){
    const ww=w*rn(0.15,0.4);
    box(x+rn(-w/2+ww/2,w/2-ww/2),h1,z,ww,rn(1,5),d*rn(0.6,1),"w|"+sty,CHARK,false,[4,3]);
  }
    rubble(x,z+(rng()<0.5?-1:1)*(d/2+3),6,10);if(hot&&nFire<70&&rng()<0.4){nFire++;fire(x+rn(-w/3,w/3),h1,z,1.6,true);}}
  else{h=Math.round(h/3)*3+0.15;stack(x,0,z,w,h,d,"w|"+sty,roofKey(0x16141e),[4,3]);
    for(const sg of [-1,1]){const ax=w>=d;
    const ex=ax?x:x+sg*(w/2+0.05),ez=ax?z+sg*(d/2+0.05):z;
    flat(ex,0.15,ez,ax?2.6:0.1,2.6,ax?0.1:2.6,"e|"+hx(0x3a2c1a));
      rbox(ax?x:x+sg*(w/2+0.9),2.9,ax?z+sg*(d/2+0.9):z,ax?3.6:1.8,0.25,ax?1.8:3.6,0,roofKey(0x3a3c44),
      roofKey(0x4a4c54),false);
      glowAt(0xffc880,ax?x:x+sg*(w/2+0.6),2.4,ax?z+sg*(d/2+0.6):z,3,2,0.35);
      }if(rng()<0.6)box(x+rn(-w/3,w/3),h,z,2.4,2,2.4,roofKey(0x4a4c58),roofKey(0x5a5c68),false);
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
  stack(cx,H,cz,W,0.4,D,roofKey(o.roof||0x2a2c34));botq(cx,H-0.015,cz,W,D,roofKey(0x16181e));
  {const rec={x0:cx-W/2,x1:cx+W/2,z0:cz-D/2,z1:cz+D/2,y0:-1,y1:H,kind:o.kind||"hall"};if(typeof MAIPU_MAP!=="undefined")MAIPU_MAP.registerInterior(rec);else INTR.push(rec);}mmAdd(cx,cz,W,D);
  const [nx,nz]=sides[face];return {dx:cx+nx*W/2,dz:cz+nz*D/2,nx,nz};}

/* ---- vegetación orgánica (troncos/ramas cónicas con corteza PBR + copas 3D de hojas con viento, sin cubos verdes) ---- */
function woodSeg(x0,y0,z0,x1,y1,z1,r0,r1,sides,key){
  const dx=x1-x0,dy=y1-y0,dz=z1-z0,len=Math.hypot(dx,dy,dz);
  if(len<1e-4)return;
  const ax=dx/len,ay=dy/len,az=dz/len;
  // base ortonormal (ux,uy,uz) y (vx,vy,vz) perpendicular al eje de la rama/tronco
  let tx=Math.abs(ay)<0.9?0:1,ty=Math.abs(ay)<0.9?1:0,tz=0;
  let ux=ay*tz-az*ty,uy=az*tx-ax*tz,uz=ax*ty-ay*tx;
  const ul=Math.hypot(ux,uy,uz)||1;ux/=ul;uy/=ul;uz/=ul;
  const vx=ay*uz-az*uy,vy=az*ux-ax*uz,vz=ax*uy-ay*ux;
  const vTile=Math.max(0.5,len/1.4);
  for(let i=0;i<sides;i++){
    const a0=i/sides*6.283185,a1=(i+1)/sides*6.283185,am=(a0+a1)*0.5;
    const c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1),cm=Math.cos(am),sm=Math.sin(am);
    const nx0=ux*c0+vx*s0,ny0=uy*c0+vy*s0,nz0=uz*c0+vz*s0;
    const nx1=ux*c1+vx*s1,ny1=uy*c1+vy*s1,nz1=uz*c1+vz*s1;
    const nmx=ux*cm+vx*sm,nmy=uy*cm+vy*sm,nmz=uz*cm+vz*sm;
    const p0=[x0+nx0*r0,y0+ny0*r0,z0+nz0*r0],p1=[x0+nx1*r0,y0+ny1*r0,z0+nz1*r0];
    const p2=[x1+nx1*r1,y1+ny1*r1,z1+nz1*r1],p3=[x1+nx0*r1,y1+ny0*r1,z1+nz0*r1];
    quad(key,p0,p1,p2,p3,nmx,nmy,nmz,1,vTile,[i/sides,0,(i+1)/sides,vTile]);
  }
}
function leafCard3D(cx,cy,cz,w,h,yaw,pitch,roll,cBot,cTop){
  const cyw=Math.cos(yaw),syw=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll||0),sr=Math.sin(roll||0);
  // eje derecha base (horizontal) y arriba inclinado por pitch (0 = vertical, ~1.1 = cúpula/paraguas)
  const r0x=cyw,r0y=0,r0z=-syw;
  const u0x=-syw*sp,u0y=cp,u0z=-cyw*sp;
  const rx=r0x*cr+u0x*sr,ry=r0y*cr+u0y*sr,rz=r0z*cr+u0z*sr;
  const ux=-r0x*sr+u0x*cr,uy=-r0y*sr+u0y*cr,uz=-r0z*sr+u0z*cr;
  // normal ligeramente sesgada hacia arriba para recibir luz de cielo y luna de forma natural
  let nx=ry*uz-rz*uy,ny=rz*ux-rx*uz+0.38,nz=rx*uy-ry*ux;
  const nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl;
  const hw=w*0.5,hh=h*0.5;
  const p0=[cx-rx*hw-ux*hh,cy-ry*hw-uy*hh,cz-rz*hw-uz*hh];
  const p1=[cx+rx*hw-ux*hh,cy+ry*hw-uy*hh,cz+rz*hw-uz*hh];
  const p2=[cx+rx*hw+ux*hh,cy+ry*hw+uy*hh,cz+rz*hw+uz*hh];
  const p3=[cx-rx*hw+ux*hh,cy-ry*hw+uy*hh,cz-rz*hw+uz*hh];
  leafQuad(p0,p1,p2,p3,nx,ny,nz,cBot,cTop);
}
function tree(x,z,kind,y0){
  y0=y0||0;
  // alcorque / tierra oscura y hojarasca al pie del tronco
  topq(x,y0+0.032,z,rn(1.6,2.2),rn(1.6,2.2),"g|"+hx(kind==="dead"?0x24201c:0x2a241c));
  if(kind==="dead"){
    const hgt=rn(5.0,7.6),bk="B|1";
    const leanA=rng()*6.283,lean=rn(0.18,0.55);
    const mx=x+Math.cos(leanA)*lean*0.45,mz=z+Math.sin(leanA)*lean*0.45,my=y0+hgt*0.44;
    const tx=x+Math.cos(leanA)*lean,tz=z+Math.sin(leanA)*lean,ty=y0+hgt*0.86;
    // raíces secas + tronco cónico en 2 tramos con inclinación orgánica
    for(let i=0;i<3;i++){
      const ra=i*2.09+rn(-0.35,0.35);
      woodSeg(x+Math.cos(ra)*0.62,y0-0.05,z+Math.sin(ra)*0.62,x+Math.cos(ra)*0.12,y0+0.52,z+Math.sin(ra)*0.12,0.14,0.1,4,bk);
    }
    woodSeg(x,y0-0.06,z,mx,my,mz,0.38,0.24,5,bk);
    woodSeg(mx,my-0.08,mz,tx,ty,tz,0.24,0.09,5,bk);
    addBox(x,y0,z,0.58,hgt*0.82,0.58,"b");
    // ramas principales quebradas + ramitas secundarias
    const nb=4+(rng()*2|0);
    for(let i=0;i<nb;i++){
      const a=i*(6.283/nb)+rn(-0.4,0.4),t=rn(0.48,0.92),L=rn(1.6,3.1),up=rn(0.55,1.65);
      const sx=lerp(x,tx,t),sy=y0+hgt*t*0.86,sz=lerp(z,tz,t);
      const ex=sx+Math.cos(a)*L,ey=sy+up,ez=sz+Math.sin(a)*L;
      woodSeg(sx,sy,sz,ex,ey,ez,0.13,0.045,4,bk);
      if(rng()<0.75){
        const a2=a+rn(-0.9,0.9),L2=rn(0.75,1.45);
        woodSeg(lerp(sx,ex,0.55),lerp(sy,ey,0.55),lerp(sz,ez,0.55),
          lerp(sx,ex,0.55)+Math.cos(a2)*L2,lerp(sy,ey,0.55)+rn(0.25,0.9),lerp(sz,ez,0.55)+Math.sin(a2)*L2,0.065,0.025,4,bk);
      }
    }
    return;
  }
  // 3 arquetipos urbanos de Santiago: 0 Plátano Oriental (copa ancha), 1 Quillay compacto, 2 Árbol otoñal/estresado
  const sr=rng(),sp=sr<0.48?0:(sr<0.80?1:2);
  const hgt=sp===0?rn(6.8,9.2):(sp===1?rn(5.5,7.4):rn(5.8,8.0));
  const spread=sp===0?rn(2.4,3.3):(sp===1?rn(1.85,2.45):rn(2.0,2.75));
  const bk="B|0";
  // multiplicadores botánicos sobre foliaje.png (núcleo sombreado, base de racimo, borde superior moonlit)
  const PAL=sp===0?[0x5c7260,0xa0ba9e,0xe4f0d8]:(sp===1?[0x50685e,0x8caa9a,0xd0e4d4]:[0x6e6242,0xb8a66a,0xe8d286]);
  const cCore=PAL[0],cBot=PAL[1],cTop=PAL[2];
  // inclinación orgánica suave del tronco
  const leanA=rng()*6.283,lean=rn(0.08,0.34);
  const midY=y0+hgt*0.29,forkY=y0+hgt*0.52;
  const mx=x+Math.cos(leanA)*lean*0.45,mz=z+Math.sin(leanA)*lean*0.45;
  const fx=x+Math.cos(leanA)*lean,fz=z+Math.sin(leanA)*lean;
  const rBase=sp===0?rn(0.42,0.52):rn(0.32,0.42);
  // raíces contrafuertes abrazando el suelo
  const nRoots=sp===0?4:3;
  for(let i=0;i<nRoots;i++){
    const ra=i*(6.283/nRoots)+rn(-0.35,0.35);
    woodSeg(x+Math.cos(ra)*(rBase+0.36),y0-0.06,z+Math.sin(ra)*(rBase+0.36),
      x+Math.cos(ra)*rBase*0.35,y0+0.62,z+Math.sin(ra)*rBase*0.35,0.16,0.12,4,bk);
  }
  // tronco cónico de corteza PBR en 2 segmentos + colisión central
  woodSeg(x,y0-0.06,z,mx,midY,mz,rBase,rBase*0.72,5,bk);
  woodSeg(mx,midY-0.06,mz,fx,forkY,fz,rBase*0.72,rBase*0.54,5,bk);
  addBox(x,y0,z,rBase*1.45,hgt*0.72,rBase*1.45,"b");

  // núcleo interno de la copa en paraguas (3 tarjetas inclinadas sombreadas que tapan huecos desde abajo SIN cubo verde)
  const baseYaw=rng()*6.283;
  for(let i=0;i<3;i++){
    const a=baseYaw+i*2.094+rn(-0.2,0.2);
    leafCard3D(fx+Math.cos(a)*0.55,forkY+0.95+rn(-0.15,0.2),fz+Math.sin(a)*0.55,
      spread*1.45,spread*1.35,a,rn(0.95,1.22),rn(-0.2,0.2),cCore,cBot);
  }

  // ramas maestras abriéndose en horquilla + racimos de hojas en 3 ángulos (cruzados + sombrilla superior)
  const nBough=sp===0?5:4;
  for(let i=0;i<nBough;i++){
    const a=baseYaw+i*(6.283/nBough)+rn(-0.26,0.26);
    const br=spread*rn(0.76,1.08),by=forkY+rn(0.85,1.85);
    const bx=fx+Math.cos(a)*br,bz=fz+Math.sin(a)*br;
    woodSeg(fx,forkY-0.12,fz,bx,by,bz,rBase*0.38,0.065,4,bk);
    // si es árbol otoñal, dejar una rama quebrada semi-desnuda para narrativa visual
    if(sp===2&&i===0){
      woodSeg(bx,by,bz,bx+Math.cos(a+0.3)*0.9,by+0.45,bz+Math.sin(a+0.3)*0.9,0.065,0.025,4,"B|1");
      continue;
    }
    const cw=spread*rn(1.22,1.55),ch=cw*rn(0.82,0.98);
    // 2 tarjetas cruzadas inclinadas hacia afuera + 1 tarjeta en cúpula por rama
    leafCard3D(bx,by+0.35,bz,cw,ch,a+0.35,rn(0.18,0.38),rn(-0.2,0.2),cBot,cTop);
    leafCard3D(bx,by+0.42,bz,cw*0.95,ch*0.92,a+1.82,rn(0.22,0.44),rn(-0.2,0.2),cBot,cTop);
    leafCard3D(bx*0.75+fx*0.25,by+0.88,bz*0.75+fz*0.25,cw*1.02,ch*0.96,a+0.9,rn(0.82,1.08),rn(-0.18,0.18),cCore,cTop);
  }

  // corona media y cúspide asimétrica (silueta orgánica contra el cielo nocturno)
  const midCrownY=forkY+hgt*0.24,nMid=sp===1?4:3;
  for(let i=0;i<nMid;i++){
    const a=baseYaw+0.55+i*(6.283/nMid)+rn(-0.3,0.3),r=spread*rn(0.32,0.58);
    const cx=fx+Math.cos(a)*r,cz=fz+Math.sin(a)*r,cw=spread*rn(1.18,1.46);
    leafCard3D(cx,midCrownY+rn(-0.2,0.35),cz,cw,cw*0.9,a,rn(0.26,0.52),rn(-0.22,0.22),cBot,cTop);
    leafCard3D(cx,midCrownY+0.25,cz,cw*0.94,cw*0.86,a+1.55,rn(0.45,0.78),rn(-0.2,0.2),cBot,cTop);
  }
  const topY=forkY+hgt*0.38,tw=spread*rn(1.15,1.42);
  leafCard3D(fx+rn(-0.35,0.35),topY,fz+rn(-0.35,0.35),tw,tw*0.88,baseYaw+0.4,0.32,0.1,cBot,cTop);
  leafCard3D(fx+rn(-0.35,0.35),topY+0.15,fz+rn(-0.35,0.35),tw*0.96,tw*0.84,baseYaw+1.95,0.42,-0.12,cBot,cTop);
  leafCard3D(fx,topY+0.45,fz,tw*0.95,tw*0.9,baseYaw+1.1,1.08,0,cBot,cTop);
}
function shrub(x,z,y0){
  y0=y0||0;
  const s=rn(1.15,1.95),h=rn(0.85,1.38),a0=rng()*6.283;
  const pal=pk([[0x728a74,0xc2d6b6],[0x828c68,0xcad09a],[0x8c8056,0xd6c486]]);
  // tallos cortos de madera + 5 tarjetas orgánicas de follaje inclinadas (sin cajas verdes ni luces neón)
  for(let i=0;i<2;i++){
    const a=a0+i*2.8+rn(-0.4,0.4);
    woodSeg(x,y0,z,x+Math.cos(a)*0.32,y0+h*0.58,z+Math.sin(a)*0.32,0.065,0.03,4,"B|0");
  }
  for(let i=0;i<4;i++){
    const a=a0+i*1.57+rn(-0.28,0.28),r=s*0.16;
    leafCard3D(x+Math.cos(a)*r,y0+h*0.48,z+Math.sin(a)*r,s,h,a,rn(0.28,0.58),rn(-0.2,0.2),pal[0],pal[1]);
  }
  leafCard3D(x,y0+h*0.64,z,s*0.95,s*0.88,a0+0.7,1.06,0,pal[0],pal[1]);
}
function weedClump(x,z,y0,sc){
  y0=y0||0;sc=sc||1;
  const a0=rng()*6.283,w=rn(0.65,1.05)*sc,h=rn(0.45,0.72)*sc;
  const pal=pk([[0x6e846c,0xb8caa6],[0x848258,0xc8c288]]);
  for(let i=0;i<3;i++){
    const a=a0+i*2.094+rn(-0.25,0.25);
    leafCard3D(x+Math.cos(a)*0.12*sc,y0+h*0.42,z+Math.sin(a)*0.12*sc,w,h,a,rn(0.24,0.52),rn(-0.18,0.18),pal[0],pal[1]);
  }
}
function grass(x,z,w,d){const k="g|"+hx(pk([0x1d3422,0x223a25,0x192d1f,0x283622]));topq(x,0.04,z,w,d,k);}
function pathQuad(x0,z0,x1,z1,w,key,y){y=y||0.05;const dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz),nx=-dz/l*w/2,nz=dx/l*w/2;
  quad(key,[x0-nx,y,z0-nz],[x0+nx,y,z0+nz],[x1+nx,y,z1+nz],[x1-nx,y,z1-nz],0,1,0,1,1);}
function segDist(px,pz,x0,z0,x1,z1){
  const dx=x1-x0,dz=z1-z0,t=Math.max(0,Math.min(1,((px-x0)*dx+(pz-z0)*dz)/(dx*dx+dz*dz)));
  return Math.hypot(px-(x0+t*dx),pz-(z0+t*dz));
}
