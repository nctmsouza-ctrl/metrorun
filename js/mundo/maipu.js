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
/* árbol de vereda del modelo del sector: pone el choque y anota el dibujo (arboles.js). El azar del mapa se sigue gastando en la misma cantidad que cuando las ramas
   se armaban aquí: si cambia, se mueve todo lo que se pone después */
function tree(x,z,kind,y0){
  y0=y0||0;const gasta=n=>{while(n-->0)rng();};
  if(typeof arbolCabe==="function"&&!arbolCabe(x,z,y0))return; // ni en la calzada, ni dentro de algo, ni pegado a un muro (veredas.js)
  const tw=rn(1.6,2.2),td=rn(1.6,2.2);topq(x,y0+0.032,z,tw,td,"g|"+hx(kind==="dead"?0x5a5042:0x5e523f));// tierra al pie del tronco, con su solera
  if(!SIN_DIBUJO&&typeof pzCaja==="function")for(const [a,b,w,d] of [[0,-td/2,tw+0.12,0.12],[0,td/2,tw+0.12,0.12],[-tw/2,0,0.12,td-0.12],[tw/2,0,0.12,td-0.12]])pzCaja("PZ_HOR",x+a,y0,z+b,w,0.06,d,0,0x85817a,{sinBase:1});
  const sem=Math.abs(x*31+z*17)|0;
  if(kind==="dead"){const h=rn(5.0,7.6);gasta(5);addBox(x,y0,z,0.58,h*0.82,0.58,"b");arbolPone("seco",x,y0,z,h,sem);for(let n=4+(rng()*2|0);n>0;n--){gasta(4);if(rng()<0.75)gasta(3);}return;}
  const q=rng(),t=q<0.48?0:q<0.8?1:2,h=t===0?rn(6.8,9.2):t===1?rn(5.5,7.4):rn(5.8,8.0);gasta(3);const b=t===0?rn(0.42,0.52):rn(0.32,0.42);
  addBox(x,y0,z,b*1.45,h*0.72,b*1.45,"b");arbolPone(["platano","quillay","otono"][t],x,y0,z,h,sem);gasta([101,97,81][t]);
}
function segDist(px,pz,x0,z0,x1,z1){
  const dx=x1-x0,dz=z1-z0,t=Math.max(0,Math.min(1,((px-x0)*dx+(pz-z0)*dz)/(dx*dx+dz*dz)));
  return Math.hypot(px-(x0+t*dx),pz-(z0+t*dz));
}
