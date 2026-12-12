/* Cyber-Vet · mundo/maipu-calles.js — continuación de maipu.js. Script clásico: ámbito global compartido; el orden de carga de index.html importa. */
"use strict";
/* ---- vías principales (nombres reales de calles; sin marcas comerciales) ---- */
const MR=[
 {n:"AV. LOS PAJARITOS",ax:"z",c:0,w:32,s0:WZ0,s1:WZ1},{n:"AV. 5 DE ABRIL",ax:"x",c:0,w:40,s0:-602,s1:WX1},
 {n:"MONUMENTO",ax:"z",c:-147,w:15,s0:WZ0,s1:WZ1},{n:"HNOS. CARRENZ",ax:"z",c:-469,w:13,s0:WZ0,s1:WZ1},
 {n:"GRAL. ORDÓÑEZ",ax:"x",c:-388,w:13,s0:WX0,s1:-16},{n:"HNOS. CARRERA",ax:"x",c:-220,w:13,s0:WX0,s1:-147},
 {n:"EL CARMEN",ax:"x",c:137,w:13,s0:-620,s1:200},{n:"ALBERTO LLONA",ax:"z",c:200,w:14,s0:20,s1:WZ1},
 {n:"CHACABUCO",ax:"z",c:438,w:14,s0:-362,s1:-20},{n:"",ax:"x",c:-236,w:12,s0:16,s1:438}];
for(const r of MR){r.a0=r.c-r.w/2;r.a1=r.c+r.w/2;}
const DG=[{n:"CAMINO A RINCONADA",w:22,pts:[[-1045,-166],[-612,-52],[-598,-16]]},{n:"AV. ESQUINA BLANCA",
w:18,pts:[[430,20],[494,305],[550,475]]}];
const ROADS=MR;
function onMR(x,z,skip){
  for(const r of MR){
    if(r===skip)continue;
    if(r.ax==="x"?(Math.abs(z-r.c)<r.w/2&&x>r.s0&&x<r.s1):(Math.abs(x-r.c)<r.w/2&&z>r.s0&&z<r.s1))return true;
  }
  return false;
}
function onDG(x,z,pad){
  for(const d of DG)for(let i=0;i<d.pts.length-1;i++){
    const a=d.pts[i],b=d.pts[i+1];
    if(segDist(x,z,a[0],a[1],b[0],b[1])<d.w/2+(pad||0))return true;
  }
  return false;
}
function inRoad(x,z,skip){return onMR(x,z,skip)||onDG(x,z,0);}
const zR=x=>-166+(x+1045)*(114/433);
function xD(z){
  const p=DG[1].pts;
  if(z<=p[1][1])return p[0][0]+(z-p[0][1])/(p[1][1]-p[0][1])*(p[1][0]-p[0][0]);
  return p[1][0]+(z-p[1][1])/(p[2][1]-p[1][1])*(p[2][0]-p[1][0]);
}
const YEL="e|"+hx(0xb89018),WHT="e|"+hx(0xa8b0bc);
function paintRoads(){
  for(const r of MR){const hz=r.ax==="x";
    for(let t=r.s0+3;t<r.s1-3;t+=6){const px=hz?t:r.c,pz=hz?r.c:t;if(onMR(px,pz,r)||onDG(px,pz,3))continue;
      if(r.w>=30){
        for(const f of [-0.25,0.25]){
          const o=r.c+r.w*f;
          if(hz)topq(t,0.03,o,3,0.22,WHT);
          else topq(o,0.03,t,0.22,3,WHT);
        }
        if(hz)topq(t,0.03,r.c,3,0.3,YEL);
        else topq(r.c,0.03,t,0.3,3,YEL);
      }
      else if(((t-r.s0)/6|0)%2===0){if(hz)topq(t,0.03,r.c,3,0.22,YEL);else topq(r.c,0.03,t,0.22,3,YEL);}}
    for(let t=r.s0+2;t<r.s1-2;t+=4){const e1=r.a0+0.6,e2=r.a1-0.6;if(onMR(hz?t:e1,hz?e1:t,r)||onMR(hz?t:e2,hz?e2:t,r))continue;
      if(hz){topq(t,0.03,e1,2,0.16,WHT);topq(t,0.03,e2,2,0.16,WHT);}else{topq(e1,0.03,t,0.16,2,WHT);topq(e2,0.03,t,0.16,2,WHT);}}}
  // pasos peatonales en cada cruce de avenidas
  for(const h of MR.filter(r=>r.ax==="x"))for(const v of MR.filter(r=>r.ax==="z")){if(v.c<h.s0||v.c>h.s1||h.c<v.s0||h.c>v.s1)continue;
    for(const sd of [0,1]){const xx=sd?v.a1+2.2:v.a0-2.2,zz=sd?h.a1+2.2:h.a0-2.2;
      if(xx>h.s0&&xx<h.s1)for(let z=h.a0+0.9;z<h.a1-0.4;z+=1.6)topq(xx,0.035,z,3.2,0.8,WHT);
      if(zz>v.s0&&zz<v.s1)for(let x=v.a0+0.9;x<v.a1-0.4;x+=1.6)topq(x,0.035,zz,0.8,3.2,WHT);}}
  for(const d of DG)for(let i=0;i<d.pts.length-1;i++){const a=d.pts[i],b=d.pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
    for(let t=0;t<L;t+=8){
      const x0=a[0]+(b[0]-a[0])*t/L,z0=a[1]+(b[1]-a[1])*t/L,x1=a[0]+(b[0]-a[0])*Math.min(L,
      t+3.5)/L,z1=a[1]+(b[1]-a[1])*Math.min(L,t+3.5)/L;
      if(onMR(x0,z0))continue;
      pathQuad(x0,z0,x1,z1,0.3,YEL,0.03);
    }
    }
  // grietas y baches
  for(let i=0;i<700;i++){const r=pk(MR.slice(0,5)),t=rn(r.s0,r.s1),o=rn(r.a0+1,r.a1-1),x=r.ax==="x"?t:o,
  z=r.ax==="x"?o:t;
  if(Math.hypot(x,z)>700)continue;
    const a=rng()*6.28,l=rn(1.5,6);
    if(rng()<0.3)topq(x,0.033,z,rn(0.8,2),rn(0.8,1.8),"r|"+hx(0x1c1e22));
    else pathQuad(x,z,x+Math.cos(a)*l,z+Math.sin(a)*l,rn(0.12,0.3),roofKey(0x07080a),0.033);
    }}
function roadRubble(){for(const r of MR){const hz=r.ax==="x";
  for(let t=r.s0+20;t<r.s1-20;t+=rn(60,140)){
    const o=rn(r.a0+4,r.a1-4),px=hz?t:o,pz=hz?o:t;
    if(onMR(px,pz,r)||Math.hypot(px,pz)<40)continue;
    rubble(px,pz,rn(2,4),rng()*6+4|0);
  }
  }}
// faroles cada 40 m, alternados entre veredas; el brazo los deja sobre la calzada (ver streetLamp en calles.js)
function roadLamps(){for(const r of MR){const hz=r.ax==="x";
for(const [c,dir,o] of [[r.a0,1,0],[r.a1,-1,20]])for(let t0=r.s0+15+o;t0<r.s1-10;t0+=40){
// solo sobre vereda y sin meterse en una fachada: si el sitio cae en una bocacalle se corre unos metros, y en veredas
// angostas (edificios a 1 m de la solera) el poste se acerca a la solera (enVereda y ocupado están en veredas.js)
let t=null,e=0;
for(const off of [1.2,0.62]){e=c-dir*off;
  for(const dt of [0,5,-5,9,-9,13,-13]){const qx=hz?t0+dt:e,qz=hz?e:t0+dt;
    if(!onMR(qx,qz)&&!onDG(qx,qz,2)&&enVereda(qx-0.25,qx+0.25,qz-0.25,qz+0.25)&&!ocupado(qx-0.4,qx+0.4,qz-0.4,qz+0.4,0.5)){t=t0+dt;break;}}
  if(t!=null)break;}
if(t==null)continue;
const px=hz?t:e,pz=hz?e:t;
  if(rng()<0.28){strip(px,0,pz,0.24,rn(1.2,5.6),0.24,0x242830);
  continue;
  }streetLamp(px,pz,pk([0xe4a254,0xd89848,0xe6b468,0xc4d0d8,0xdca052]),hz,
  dir);
  }}}
/* ---- zonas especiales (las manzanas genéricas no se generan encima) ---- */
const ZRECT=[[-1045,-620,150,290],[-147,-16,-154,-20],[-147,-16,-304,-154],[-147,-16,20,137],
[16,438,-236,-20],[16,438,-398,-236],[16,306,-480,-398],[306,WX1,WZ0,-398],[438,WX1,-398,-318],
[522,774,-171,-20],[470,650,20,137],[650,WX1,20,137],[560,WX1,137,WZ1]];
const ZCIRC=[[-845,20,140]];
function zoneHit(x0,x1,z0,z1){for(const r of ZRECT)if(x1>r[0]&&x0<r[1]&&z1>r[2]&&z0<r[3])return true;
  for(const c of ZCIRC){
    const nx=Math.max(x0,Math.min(c[0],x1)),nz=Math.max(z0,Math.min(c[1],z1));
    if(Math.hypot(nx-c[0],nz-c[1])<c[2])return true;
  }
  return false;
  }
function placeCell(x0,x1,z0,z1,q,kind,style){if(x1-x0<20||z1-z0<20)return;if(zoneHit(x0,x1,z0,z1))return;
  const cx=(x0+x1)/2,cz=(z0+z1)/2;
  if(onDG(cx,cz,4)||onDG(x0,z0,2)||onDG(x1,z0,2)||onDG(x0,z1,2)||onDG(x1,z1,2))return;
  fillBlock(x0,x1,z0,z1,q,kind,style);
  }
function cellSplit(x0,x1,z0,z1,q,kind,style){
  if(x1<=-596){const za=zR(x0),zb=zR(x1),lo=Math.min(za,zb)-13,hi=Math.max(za,zb)+13;
    if(z1<=lo||z0>=hi)return placeCell(x0,x1,z0,z1,q,kind,style);
    if(lo-z0>=22)placeCell(x0,x1,z0,lo,q,kind,style);
    if(z1-hi>=22)placeCell(x0,x1,hi,z1,q,kind,style);
    return;
    }
  if(x1>380&&z0>=15){const xa=xD(z0),xb=xD(z1),lo=Math.min(xa,xb)-11,hi=Math.max(xa,xb)+11;
    if(x1<=lo||x0>=hi)return placeCell(x0,x1,z0,z1,q,kind,style);
    if(lo-x0>=22)placeCell(x0,lo,z0,z1,q,kind,style);
    if(x1-hi>=22)placeCell(hi,x1,z0,z1,q,kind,style);
    return;
    }
  placeCell(x0,x1,z0,z1,q,kind,style);}
function gridFill(XL,ZL,WD,pick){const wv=v=>WD[v]!=null?WD[v]:10;
  for(let i=0;i<XL.length-1;i++)for(let j=0;j<ZL.length-1;j++){const x0=XL[i]+wv(XL[i])/2,
  x1=XL[i+1]-wv(XL[i+1])/2,z0=ZL[j]+wv(ZL[j])/2,z1=ZL[j+1]-wv(ZL[j+1])/2;
    if(z0>=-20&&z1<=20)continue;const p=pick((x0+x1)/2,(z0+z1)/2);if(p)cellSplit(x0,x1,z0,z1,p[0],p[1],p[2]);}}
