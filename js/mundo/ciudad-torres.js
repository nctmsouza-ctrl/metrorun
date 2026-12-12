/* Metrorunners · js/mundo/ciudad-torres.js — ayudas de construcción e interiores de locales.
   Script clásico: ámbito global compartido; el orden de carga de index.html importa. */
"use strict";
/* ---- ayudas para construir torres y calles ---- */
const rn=(a,b)=>a+rng()*(b-a),rni=(a,b)=>Math.floor(rn(a,b+1)),pk=a=>a[(rng()*a.length)|0];
const hx=c=>"0x"+c.toString(16).padStart(6,"0");
function strip(x,y,z,w,h,d,col){flat(x,y,z,w,h,d,"e|"+hx(col));}
function roofKey(c){return "r|"+hx(c);}
function beacon(x,y,z,col){strip(x,y,z,0.7,0.7,0.7,col);glowAt(col,x,y,z,9,9,0.6);lightAt(col,x,y-2,z);}
function mmAdd(x,z,w,d){mmShapes.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2});}
// ---- MALECÓN CORAL (caribe/centroamérica): arcadas pastel, balcones y palmeras
function palm(x,z,h){
  box(x,0,z,0.34,h,0.34,"B|0","B|0",false);
  for(let i=0;i<6;i++){
    const a=i*1.047;
    if(typeof leafCard3D==="function")leafCard3D(x+Math.cos(a)*1.3,h-0.1,z+Math.sin(a)*1.3,2.5,1.5,a,0.92,0,0x6e8868,0xb8ccaa);
    else box(x+Math.cos(a)*1.2,h-0.2,z+Math.sin(a)*1.2,2.2,0.14,0.45,"g|"+hx(0x284830),"g|"+hx(0x365c3e),false);
  }
}
function lamp(x,z,col,h){
  h=h||5.4;
  strip(x,0,z,0.22,h,0.22,0x242830);
  strip(x,h,z,0.75,0.26,0.75,col);
  glowAt(col,x,h,z,4.2,4.2,0.34);
  if(typeof coneAt==="function"){coneAt(col,x,h-0.05,z,0.25,2.4,0.14);coneAt(col,x,h-0.05,z,0.45,3.5,0.06);}
  if(typeof poolAt==="function")poolAt(col,x,0.19,z,4.6,4.6,0.22);
  if(typeof puddleAt==="function")puddleAt(x+0.8,0.185,z-0.6,1.6,1.2,0.5,0x182636);
  lightAt(col,x,h-0.5,z,0.72);
  addBox(x,0,z,0.4,h,0.4,"l");
}
function crate(x,z,s,col){box(x,0,z,s,s,s,"r|"+hx(col||0x3a3040),"r|"+hx(col||0x3a3040),true);}
/* ---- interiores: locales recorribles pegados a cada torre ---- */
function topq(x,y,z,w,d,key){const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2;quad(key,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],0,1,0,1,1);}
function botq(x,y,z,w,d,key){const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2;quad(key,[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],0,-1,0,1,1);}
const INTR=[],USE=[],ANX=[];let useCur=null;
const hintEl=document.createElement("div");
hintEl.style.cssText="position:fixed;left:50%;bottom:24%;transform:translateX(-50%);padding:7px 16px;background:rgba(8,5,22,.78);border:1px solid #20ffd0;color:#20ffd0;font:700 15px monospace;letter-spacing:.18em;display:none;z-index:5;pointer-events:none;text-shadow:0 0 8px #20ffd0";
document.body.appendChild(hintEl);
const tpFl=document.createElement("div");
tpFl.style.cssText="position:fixed;inset:0;background:#bffcf0;opacity:0;pointer-events:none;z-index:4";
document.body.appendChild(tpFl);
// lleva a un personaje (su estado "s") a otro punto y lo deja quieto
function ponerEn(s,x,y,z,yaw){
  s.x=x;
  s.y=y;
  s.z=z;
  s.vx=s.vz=s.vy=0;
  s.sliding=false;
  s.dashT=0;
  s.jt=0;
  s.jlock=false;
  s.flipT=0;
  if(yaw!=null)s.face=yaw;
}
// destello y cámara al llegar a otro punto
function tpVista(x,y,z,yaw){tpFl.style.transition="none";
tpFl.style.opacity=0.95;
requestAnimationFrame(()=>{
  tpFl.style.transition="opacity .6s";
  tpFl.style.opacity=0;
});
  if(yaw!=null)cam.yaw=yaw;
  cam.fx=x;
  cam.fy=y+1.3;
  cam.fz=z;
}
let tpCaptura=null; // en red: si es una lista, tpTo solo anota el destino (lo aplica redPaso, en js/core/red-comun.js)
function tpTo(x,y,z,yaw){
if(tpCaptura){tpCaptura.push([x,y,z,yaw]);return;}
  tpVista(x,y,z,yaw);
  ponerEn(st,x,y,z,yaw);
}
function annex(tx,tz,tw,td,q,nx,nz,o){o=o||{};
  const S=SHOP[q],W=o.W||11.6,Dp=o.D||7.6,Hs=o.H||4.8,tk=0.4,DW=3.4,DH=3.4,v0=(nx?tw:td)/2,tX=nz,tZ=-nx,wk=roofKey(S.wall);
  const wx=(u,v)=>tx+tX*u+nx*v,wz=(u,v)=>tz+tZ*u+nz*v;
  function LB(u,v,du,dv,y,h,key,col){
    key=key||wk;
    const sx=nx?dv:du,sz=nx?du:dv;
    box(wx(u,v),y,wz(u,v),sx,h,sz,key,key,false);
    if(col!==false)addBox(wx(u,v),y,wz(u,v),sx,h,sz,"b");
  }
  function LE(u,v,du,dv,y,h,col){const sx=nx?dv:du,sz=nx?du:dv;flat(wx(u,v),y,wz(u,v),sx,h,sz,"e|"+hx(col));}
  function P(u,vb,du,dv,y,h,col,coll){LB(u,v0+vb,du,dv,y,h,roofKey(col),coll!==false);}
  function PE(u,vb,du,dv,y,h,col){LE(u,v0+vb,du,dv,y,h,col);}
  const face=nz>0?"n":nz<0?"s":nx>0?"e":"w",vm=v0+Dp/2,vF=v0+Dp-tk/2,sw=(W-DW)/2;
  // piso, muros, techo
  LB(0,vm,W,Dp,0,0.17,roofKey(S.floor),false);
  LB(-W/2+tk/2,vm,tk,Dp,0,Hs);LB(W/2-tk/2,vm,tk,Dp,0,Hs);LB(0,v0+0.1,W-2*tk,0.2,0,Hs,null,false);
  LB(-(DW/2+sw/2),vF,sw,tk,0,Hs);LB(DW/2+sw/2,vF,sw,tk,0,Hs);LB(0,vF,DW,tk,DH,Hs-DH);
  LB(0,vm,W,Dp,Hs,0.4,roofKey(0x0e0c1a));
  { // cara inferior del techo (visible desde dentro)
    const cx=wx(0,vm),cz=wz(0,vm);botq(cx,Hs,cz,nx?Dp:W,nx?W:Dp,roofKey(0x1a1830)); }
  // marco de puerta y letrero
  LE(-(DW/2+0.12),v0+Dp+0.03,0.2,0.1,0,DH,S.acc);LE(DW/2+0.12,v0+Dp+0.03,0.2,0.1,0,DH,S.acc);LE(0,v0+Dp+0.03,DW+0.44,0.1,DH,0.2,S.acc);
  LE(0,v0+Dp+0.05,W,0.12,Hs-0.1,0.12,S.acc2);
  sign(S.ic,S.col,wx(0,v0+Dp+0.14),Hs+1.5,wz(0,v0+Dp+0.14),face,2.8,2.8);
  glowAt(S.acc,wx(0,v0+Dp+1.2),2,wz(0,v0+Dp+1.2),6,5,0.3);
  // luz del interior + tiras de techo
  lightAt(S.acc,wx(0,vm),3.7,wz(0,vm),0.3);
  for(const k of [0.3,0.7])LE(0,v0+Dp*k,W-1.6,0.35,Hs-0.05,0.05,S.acc);
  glowAt(S.acc,wx(0,vm),Hs-0.4,wz(0,vm),7,2.2,0.2);
  // regiones: lluvia off dentro
  const xs=[wx(-W/2,v0),wx(W/2,v0+Dp)],zs=[wz(-W/2,v0),wz(W/2,v0+Dp)];
  {const rec={x0:Math.min(xs[0],xs[1]),x1:Math.max(xs[0],xs[1]),z0:Math.min(zs[0],zs[1]),z1:Math.max(zs[0],zs[1]),y0:-1,y1:Hs,kind:o.lobby?"tower":"shop"};if(typeof MAIPU_MAP!=="undefined")MAIPU_MAP.registerInterior(rec);else INTR.push(rec);}
  mmAdd(wx(0,vm),wz(0,vm),nx?Dp:W,nx?W:Dp);
  ANX.push({dx:wx(0,v0+Dp),dz:wz(0,v0+Dp),nx,nz,cx:wx(0,vm),cz:wz(0,vm),q});
  glowAt(S.acc,wx(0,v0+Dp+0.6),7,wz(0,v0+Dp+0.6),2.4,14,0.4);
  const ih=W/2-tk;
  if(o.lobby){ // vestíbulo de la Torre: recepción + ascensor
    P(0,3.4,5.2,0.9,0,1.1,0x12303a);
    PE(0,3.4,5.3,1.0,1.1,0.08,S.acc);
    P(-5.6,5.5,1.2,1.2,0,1.0,0x1a2a40);
    P(5.6,5.5,1.2,1.2,0,1.0,0x1a2a40);
    LE(0,v0+0.28,3.4,0.1,0,3.1,0x20ffd0);
    LE(-1.9,v0+0.28,0.25,0.12,0,3.3,0xffffff);
    LE(1.9,v0+0.28,0.25,0.12,0,3.3,0xffffff);
    LE(0,v0+0.28,4.0,0.12,3.3,0.2,0xffffff);
    glowAt(0x20ffd0,wx(0,v0+0.6),1.6,wz(0,v0+0.6),6,5,0.5);
    USE.push({x:wx(0,v0+1.6),z:wz(0,v0+1.6),y:0,r:2.8,txt:"ASCENSOR · TU DEPARTAMENTO",fn:o.lobbyFn});
    return;}
  if(q===0){P(0,1.5,7.2,0.9,0,1.1,0x24385a);PE(0,1.5,7.3,1.0,1.1,0.07,S.acc);
    for(let k=-3;k<=3;k+=1.5)P(k,2.7,0.5,0.5,0,0.75,0xff2bd6,false);
    for(const sd of [-1,1])for(const vb of [3.6,5.6])P(sd*(ih-0.7),vb,1.4,1.7,0,0.9,0x40204a);
    P(ih-0.5,0.9,0.9,0.8,0,1.9,0x2a1a4a);PE(ih-0.5,1.35,0.5,0.06,0.6,1.1,S.acc2);PE(0,0.26,5,0.06,2.6,0.12,S.acc2);}
  else if(q===1){P(0,2.1,6,1.0,0,1.05,0x5a2a20);PE(0,2.1,6.1,1.1,1.05,0.07,S.acc2);
    for(let k=-2.4;k<=2.4;k+=1.2)P(k,3.2,0.5,0.5,0,0.65,0x802a20,false);
    for(const [u,vb] of [[-3.4,5],[0,5.4],[3.4,5]]){
      P(u,vb,1.7,1.5,0,0.72,0x6a3a22);
      P(u-1.3,vb,0.5,0.5,0,0.5,0x802a20,false);
      P(u+1.3,vb,0.5,0.5,0,0.5,0x802a20,false);
    }
    for(const [u,vb] of [[-4,2.4],[-1.6,4],[1.8,3.8],[4,2.2],[0,6]]){
      LE(u,v0+vb,0.55,0.55,3.0,0.9,0xff3040);
      glowAt(0xff3040,wx(u,v0+vb),3.4,wz(u,v0+vb),3.0,3.0,0.25);
    }
    PE(0,0.26,4,0.06,2.4,1.1,S.acc2);}
  else if(q===2){P(0,0.6,W-2.4,0.7,0,2.4,0x5a3a22);
    for(let r=0;r<3;r++)for(let u=-4.6;u<=4.6;u+=0.8)
      LB(u,v0+0.98,0.55,0.18,0.35+r*0.75,0.5,roofKey(pk([0xe04040,0xe0c040,0x40a0d0,0x40d090,
    0xd070c0,0xffffff])),false);
    P(-3.6,4.4,1.5,1.5,0,1.5,0x6a4a2c);
    P(-3.6,4.4,1.0,1.0,1.5,1.0,0x4a3220);
    P(3.8,5.4,1.7,1.4,0,1.2,0x6a4a2c);
    P(2.3,3.0,3.4,0.9,0,1.05,0x7a4a2a);
    PE(2.3,3.0,3.5,1.0,1.05,0.07,S.acc2);
    for(let k=0;k<6;k++){
      const u=-4.4+k*1.8;
      LB(u,v0+rn(2,6),0.12,0.12,2.6,2.2,roofKey(pk([0xd04040,0x40a0d0,0xe0c040,0x40d090])),
      false);
    }
    }
  else{P(-2.6,2.0,6.2,0.9,0,1.1,0x2a6a70);P(1.6,3.0,0.9,3.0,0,1.1,0x2a6a70);PE(-2.6,2.0,6.3,1.0,1.1,0.07,S.acc);
    for(const [u,vb] of [[-4.6,3.0],[-3,3.0],[-1.4,3.0],[0.2,3.6]])P(u,vb,0.5,0.5,0,0.75,0xff90c0,false);
    palm(wx(-ih+0.9,v0+5.6),wz(-ih+0.9,v0+5.6),3.3);palm(wx(ih-0.9,v0+5.6),wz(ih-0.9,v0+5.6),3.0);
    P(ih-0.8,1.2,1.2,1.0,0,1.6,0x20202a);P(-ih+0.8,1.2,1.2,1.0,0,1.6,0x20202a);
    for(let a=-3;a<=3;a+=2)for(let b=0;b<2;b++)
      topq(wx(a+(b?1:0),v0+4.8+b*1.0),0.18,wz(a+(b?1:0),v0+4.8+b*1.0),1.8,1.8,"e|"+hx((a+b)%2?0x40205a:0x1a5058));
    }
}
