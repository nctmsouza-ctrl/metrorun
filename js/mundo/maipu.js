/* Metrorunners · js/mundo/maipu.js — piezas sueltas que usa el Maipú real: focos de Pesadillas, letreros chicos, fuego, humo y árboles.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const CAMPS=[];
function addCamp(q,x,z,cfg){
  const o=typeof cfg==="object"&&cfg!==null?cfg:{};
  CAMPS.push({
    id:CAMPS.length,q,x,z,
    radius:o.radius||11,
    name:o.name||"Foco",
    lvl:o.lvl||1,
    count:o.count||6,
    baseCount:o.count||6,
    targetCount:o.count||6,
    mult:o.mult||0, // reemplaza a CONFIG.combate.multiplicador en este campamento
    pool:o.pool||["apretados","atrasado"],
    temple:!!o.temple,
    patrol:[0,1,2,3].map(i=>{const a=i*Math.PI*.5+.35;const r=(o.radius||11)*.68;return{x:x+Math.cos(a)*r,z:z+Math.sin(a)*r};}),
    patrolIndex:0,patrolWait:0,alertT:0,lastX:x,lastZ:z,
    active:false,
    slots:[]
  });
}
function dimc(c,f){const m=v=>Math.min(255,v*f|0);return (m(c>>16&255)<<16)|(m(c>>8&255)<<8)|m(c&255);}
const CONC=[0x262c3a,0x2e2622,0x2c2620,0x2a2428,0x2c3038,0x1c2a20,0x2e2420,0x28243a];
function stack(x,y,z,w,h,d,side,roof,cell){box(x,y,z,w,h,d,side,roof||side,false,cell);addBox(x,y,z,w,h,d,"b");}
/* ---- letras chicas pintadas en chapa (solo donde una pista las necesita: piscinas A y B) ---- */
const TXT={};
function txtTex(t,col){
  const k=t+"|"+col;if(TXT[k])return TXT[k];
  const W=512,H=128,c=mkCanvas(W,H),x=c.getContext("2d");
  // chapa gastada: chorreos de óxido y agua, marco hundido, pintura saltada
  x.fillStyle="#1b2020";x.fillRect(0,0,W,H);
  for(let i=0;i<16;i++){
    const rx=(i*37+19)%W,rw=3+(i%6),rh=18+(i*23)%78;
    x.fillStyle=i%3===0?"rgba(74,42,24,0.34)":"rgba(10,12,14,0.28)";
    x.fillRect(rx,0,rw,rh);
  }
  x.strokeStyle="rgba(10,12,14,0.75)";x.lineWidth=8;x.strokeRect(4,4,W-8,H-8);
  x.fillStyle="rgba(16,14,12,0.28)";
  for(let i=0;i<36;i++)x.fillRect((i*71)%W,(i*41)%H,6+(i%14),4+(i%8));
  x.textAlign="center";x.textBaseline="middle";x.font="700 72px 'Arial Narrow','Trebuchet MS',sans-serif";
  x.fillStyle=col||"#c8ccc6";x.globalAlpha=0.86;x.fillText(t,W/2,H/2+2);
  x.globalAlpha=1;
  return TXT[k]=smoothT(new THREE.CanvasTexture(c));
}
function tsign(t,col,x,y,z,face,w,h){
  const key="t|"+t+"|"+col,hw=w/2;
  if(face==="n")quad(key,[x-hw,y-h/2,z],[x+hw,y-h/2,z],[x+hw,y+h/2,z],[x-hw,y+h/2,z],0,0,1,1,1);
  else if(face==="s")quad(key,[x+hw,y-h/2,z],[x-hw,y-h/2,z],[x-hw,y+h/2,z],[x+hw,y+h/2,z],0,0,-1,1,1);
  else if(face==="e")quad(key,[x,y-h/2,z+hw],[x,y-h/2,z-hw],[x,y+h/2,z-hw],[x,y+h/2,z+hw],1,0,0,1,1);
  else quad(key,[x,y-h/2,z-hw],[x,y-h/2,z+hw],[x,y+h/2,z+hw],[x,y+h/2,z-hw],-1,0,0,1,1);
}
/* ---- fuego y humo (se animan en updFX) ---- */
const FIRES=[],SMOKE=[];let nSmoke=0;
const smokeTex=TX_HUMO;
function fire(x,y,z,s,smoke){s=s||1;
for(let i=0;i<3;i++)
  {rn(0,1);rn(0,1);rn(0,1);rn(0,1);rn(0,1);pk([0,1,2]);} // el azar que gastaban las llamas de antes: sin él cambia el mapa. Las de ahora, en fuego.js
  glowAt(0xff6a10,x,y+1.2*s,z,5*s,5*s,0.55);lightAt(0xff6a20,x,y+1.6*s,z,0.9);LS[LS.length-1].fire=true;
  if(smoke!==false&&nSmoke<30){nSmoke++;const f={x,y:y+1.5*s,z,s,sp:[]};
    for(let i=0;i<5;i++)f.sp.push({ph:i/5,dx:rn(-1,1)});
    SMOKE.push(f);}
  FIRES.push({x,y,z,s});}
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
  if(typeof arbolCabe==="function"&&!arbolCabe(x,z,y0))return; // ni en la calzada, ni dentro de algo, ni pegado a un muro (veredas.js)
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
function segDist(px,pz,x0,z0,x1,z1){
  const dx=x1-x0,dz=z1-z0,t=Math.max(0,Math.min(1,((px-x0)*dx+(pz-z0)*dz)/(dx*dx+dz*dz)));
  return Math.hypot(px-(x0+t*dx),pz-(z0+t*dz));
}
