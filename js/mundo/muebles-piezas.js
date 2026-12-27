/* Metrorunners · mundo/muebles-piezas.js — ubicación en muros y piezas residenciales.
   Script clásico: ámbito global compartido; el orden de carga de index.html importa. */
"use strict";
/* ---- muebles: cada pieza en su propio sistema (x a lo ancho, z hacia el recinto, y arriba) ---- */
let RMI=null,PF={ou:0,ov:0,k:0},PY=0;
function pmap(x,z){
  const f=PF;
  if(f.a!=null){
    const c=Math.cos(f.a),s=Math.sin(f.a);
    return [f.ou+c*x-s*z,f.ov+s*x+c*z];
  }
  return f.k===0?[f.ou+x,f.ov+z]:f.k===1?[f.ou-z,f.ov+x]:f.k===2?[f.ou-x,f.ov-z]:[f.ou+z,f.ov-x];
}
function pb(k,x0,y0,z0,x1,y1,z1,col,skip){
  const a=pmap(x0,z0),c=pmap(x1,z1);
  alb(k,Math.min(a[0],c[0]),PY+y0,Math.min(a[1],c[1]),Math.max(a[0],c[0]),PY+y1,Math.max(a[1],
  c[1]),col,skip);
}
function pcol(x0,z0,x1,z1,h){
  const a=pmap(x0,z0),c=pmap(x1,z1);
  acol(Math.min(a[0],c[0]),PY,Math.min(a[1],c[1]),Math.max(a[0],c[0]),PY+h,Math.max(a[1],c[1]));
}
function wallPF(I,s,at){
  return s===0?{ou:I.u0+at,ov:I.v0,k:0}:s===1?{ou:I.u1-at,ov:I.v1,k:2}:s===2?{ou:I.u0,ov:I.v1-at,
  k:3}:{ou:I.u1,ov:I.v0+at,k:1};
}
function pfoot(pf,w,d){
  const o=PF;
  PF=pf;
  const a=pmap(0,0),c=pmap(w,d);
  PF=o;
  return [Math.min(a[0],c[0]),Math.min(a[1],c[1]),Math.max(a[0],c[0]),Math.max(a[1],c[1])];
}
function rFree(f){
  const I=RMI.I;
  if(f[0]<I.u0-0.01||f[2]>I.u1+0.01||f[1]<I.v0-0.01||f[3]>I.v1+0.01)return false;
  for(const k of RMI.blk)if(f[2]>k[0]+0.01&&f[0]<k[2]-0.01&&f[3]>k[1]+0.01&&f[1]<k[3]-0.01)return false;
  return true;
}
function edgeLen(s){const I=RMI.I;return s<2?I.u1-I.u0:I.v1-I.v0;}
function sidesByLen(R){return [0,1,2,3].map(s=>[s,edgeLen(s)+R()*0.3]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);}
// coloca una pieza contra el muro s; h = altura (evita ventanas si es más alta que el alféizar)
function onWall(s,w,d,h,pref,fn){const L=edgeLen(s);
if(w>L+1e-6)return null;
const C=[];
if(pref==="c")C.push((L-w)/2);
else if(pref!=null)C.push(pref);
  for(let t=0;t<=L-w+1e-6;t+=0.1)C.push(t);C.push(L-w);
  for(let at of C){if(at<-1e-6||at>L-w+1e-6)continue;
  at=Math.max(0,Math.min(L-w,at));
  const pf=wallPF(RMI.I,s,at),f=pfoot(pf,w,d);
  if(!rFree(f))continue;
    if(RMI.wins[s].some(q=>q[1]>at&&q[0]<at+w&&h>q[2]-0.03))continue;RMI.blk.push(f);PF=pf;fn(w,d);return {f,s,at};}
  return null;}
function freeAt(u,v,k,w,d,fn){const pf={ou:u,ov:v,k},f=pfoot(pf,w,d);if(!rFree(f))return null;RMI.blk.push(f);PF=pf;fn(w,d);return f;}
function rmInfo(b,li,r,I){const lv=b.lv[li],blk=[],wins=[[],[],[],[]];
  for(let e=0;e<4;e++){const g=edgeSegs(b,li,r,I,e),L0=e<2?I.u0:I.v0,L1=e<2?I.u1:I.v1;
    for(const h of g.H){const a0=Math.max(h.a0,L0),a1=Math.min(h.a1,L1);if(a1<=a0)continue;
      if(h.y0<lv.y+0.35){
        const m=0.15,dd=1.0;
        blk.push(e===0?[a0-m,I.v0,a1+m,I.v0+dd]:e===1?[a0-m,I.v1-dd,a1+m,I.v1]:e===2?[I.u0,
        a0-m,I.u0+dd,a1+m]:[I.u1-dd,a0-m,I.u1,a1+m]);
      }
      else if(h.y0<lv.y+lv.ch){
        const rel=e===0?[a0-I.u0,a1-I.u0]:e===1?[I.u1-a1,I.u1-a0]:e===2?[I.v1-a1,I.v1-a0]:[a0-I.v0,
        a1-I.v0];
        wins[e].push([rel[0]-0.12,rel[1]+0.12,h.y0-lv.y]);
      }
      }}
  for(const f of b.flights){
    if(f.y>=lv.y-0.01&&f.y<lv.y+lv.fh-0.01){
      const ve=f.v0+f.dir*(f.n-1)*f.run;
      blk.push([f.u0-0.15,Math.min(f.v0,ve)-1.0,f.u1+0.15,Math.max(f.v0,ve)+1.0]);
    }
  }
  for(const p of b.plates)if(Math.abs(p.y-lv.y)<0.02||p.y>lv.y&&p.y<lv.y+lv.ch)blk.push([p.u0,p.v0,p.u1,p.v1]);
  if(b.colsG)for(const [u,v] of b.colsG)blk.push([u-0.4,v-0.4,u+0.4,v+0.4]);
  if(b.libres&&b.libres[li])blk.push(...b.libres[li]); // lugares que deben quedar sin muebles (torre-plano.js)
  return {I,blk,wins,r,lv};}
/* piezas (v2): x a lo ancho, z hacia el recinto (frente en z=d), y arriba */
const FACC=[0xc8643a,0xd8b040,0x3a6a8a,0x8a3a4a,0x5a7a5a,0xe8e0d0,0x2a3a4a,0xb87a5a];
function fPlant(h,R,big,px,py,pz){px=px||0;
py=py||0;
pz=pz||0;
const pot=C3(pk2(R,[0xb8643a,0xe8e4dc,0x3a3a3c,0x8a7a6a,0x5a6a7a])),pr=big?0.2:0.11,ph=big?0.38:0.17;
  CY("dark",px,py+ph*0.86,pz,pr*0.93,0.01,C3(0x3a2a1e),12);
  LT("porc",px,py,pz,[[0,0],[pr*0.75,0],[pr*0.75,0],[pr,ph*0.92],[pr*1.06,ph],[pr*0.96,ph],[pr*0.96,ph*0.9],[0,ph*0.9]],pot,{seg:16});
  const lh=h-ph,n=big?9:5,LC=C3(0xd8e8c8);
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2+R()*0.5,t=0.25+R()*0.35,s=(big?0.75:0.38)*(0.75+R()*0.4),
  q=(R()*4)|0,u0=(q&1)*0.5,v0=(q>>1)*0.5,hgt=lh*(0.65+R()*0.35);
    SH("hoja",2,2,(u,v)=>[(u-0.5)*s,v*hgt,0],LC,{uv:(u,v)=>[u0+u*0.5,1-(v0+0.5)+v*0.5],xf:{t:[px,py+ph*0.88,pz],ry:a,rx:-t}});}}
function fVase(R,x,y,z,s){
  s=s||1;
  const c=C3(pk2(R,[0x2a4a6a,0xe8e0d0,0xb8643a,0x3a3a3a,0x6a8a7a]));
  LT("porc",x,y,z,[[0,0],[0.04*s,0],[0.04*s,0],[0.06*s,0.06*s],[0.035*s,0.16*s],[0.03*s,0.2*s],
  [0.038*s,0.22*s],[0.028*s,0.22*s],[0.022*s,0.05*s]],c,{seg:14});
}
// las tapas: tela y cuero viejos, desteñidos. En los lomos va el color; los filetes y el título los pone el dibujo "lomo"
const LIBRO_C=[0x4c1f1a,0x1c2a3a,0x22332a,0x92876a,0x3c291b,0x19191b,0x62472a,0xa39a82,0x39404a].map(C3);
// un libro parado de z a z + d, con el lomo hacia +z. c: color de LIBRO_C · v: cuál de los ocho lomos (0 a 7)
function libroParado(x,y,z,w,h,d,c,v){
  alb("cuero",x,y,z,x+w,y+h,z+d-0.002,cmul(c,0.75),56);
  lq("papel",[x+0.0025,y+h+0.0008,z+d-0.006],[x+w-0.0025,y+h+0.0008,z+d-0.006],[x+w-0.0025,y+h+0.0008,z],[x+0.0025,y+h+0.0008,z],C3(0x9d9072));
  lq("lomo",[x,y,z+d],[x+w,y,z+d],[x+w,y+h,z+d],[x,y+h,z+d],c,null,[v/8+0.004,0,(v+1)/8-0.004,1]);}
function fBooks(x,y,z,n,R,lie,mw){mw=mw||0.6;
let cx=x,cy=y;
for(let i=0;i<n;i++){const c=pk2(R,LIBRO_C),v=(R()*8)|0;
  if(lie){
    const t=0.025+R()*0.02,w=0.15+R()*0.05,d=0.2+R()*0.04,o=R()*0.02;
    RB("lac",x+o,cy,z+o,x+o+w,cy+t,z+o+d,0.003,c,{n:1});
    RB("lino",x+o+0.004,cy+0.003,z+o+0.006,x+o+w-0.004,cy+t-0.003,z+o+d+0.002,0.001,C3(0xf0ead8),
    {n:1});
    cy+=t;
  }
  else{
    const t=0.022+R()*0.026,h=0.19+R()*0.09;
    if(cx+t>x+mw)break;
    TBX("lac","lomo",cx,y,z,cx+t,y+h,z+0.18+R()*0.04,cmul(c,0.8),[v/8+0.005,0,(v+1)/8-0.005,
    1],c);
    cx+=t+0.002;
  }
  }return lie?cy:cx;
  }
function fSofa(w,d,F,R){const L=C3(0x2a1e16),F2=cmul(F,1.06),k=R&&R()<0.25?"cuero":"fab";
  RB(k,0.04,0.14,0.06,w-0.04,0.44,d-0.02,0.05,cmul(F,0.92));RB(k,0,0.14,0,w,0.88,0.24,0.08,F);
  for(const x0 of [0,w-0.2])RB(k,x0,0.14,0.02,x0+0.2,0.64,d,0.08,F);
  const n=w>1.6?3:w>1.1?2:1,sw=(w-0.4)/n;
  for(let i=0;i<n;i++){
    const a=0.2+i*sw;
    RB(k,a+0.006,0.42,0.2,a+sw-0.006,0.56,d-0.01,0.06,F2,{n:3});
    RB(k,a+0.01,0.5,0.18,a+sw-0.01,0.88,0.36,0.07,F2,{n:3,rx:-0.14});
  }
  if(R){
    const P=C3(pk2(R,FACC));
    RB("fab",0.22,0.52,0.3,0.62,0.9,0.44,0.07,P,{n:3,rx:-0.45,ry:0.35});
    RB("fab",w-0.62,0.52,0.3,w-0.22,0.9,0.44,0.07,P,{n:3,rx:-0.45,ry:-0.35});
  }
  for(const x of [0.08,w-0.08])
    for(const z of [0.08,d-0.08])LT("wood",x,0,z,[[0,0],[0.018,0],[0.018,0],[0.026,0.14],[0.026,
  0.14],[0,0.14]],L,{seg:8});
  pcol(0,0,w,d,0.5);
  }
function fTable(w,d,h,T,L,R){const low=h<0.55;RB("wood",0,h-0.04,0,w,h,d,0.012,T);
  if(!low){
    for(const [x0,x1,z0,z1] of [[0.06,w-0.06,0.05,0.075],[0.06,w-0.06,d-0.075,d-0.05],[0.05,
    0.075,0.06,d-0.06],[w-0.075,w-0.05,0.06,d-0.06]])RB("wood",x0,h-0.13,z0,x1,h-0.04,z1,0.006,
    cmul(T,0.92));
  }
  else RB("wood",0.07,0.1,0.07,w-0.07,0.125,d-0.07,0.008,cmul(T,0.9));
  for(const x of [0.06,w-0.06])
    for(const z of [0.06,d-0.06])LT("wood",x,0,z,[[0,0],[0.018,0],[0.018,0],[0.028,h-0.04],
  [0.028,h-0.04],[0,h-0.04]],L||T,{seg:8});
  if(R&&low){fBooks(0.15,h,0.1,3,R,true);fVase(R,w-0.25,h,d/2,0.8);}
  if(R&&!low&&R()<0.6){const bw=C3(pk2(R,[0xe8e4dc,0x3a5a6a,0xb8643a]));
  LT("porc",w/2,h,d/2,[[0,0],[0.07,0],[0.07,0],[0.14,0.07],[0.13,0.075],[0.06,0.02],[0,0.02]],
  bw,{seg:18});
    for(let i=0;i<4;i++)
      SPH("plas",w/2+Math.cos(i*1.7)*0.05,h+0.06,d/2+Math.sin(i*1.7)*0.05,0.035,C3(pk2(R,[0xd83a2a,
    0xe8c020,0x8ac040,0xe86a1a])),2);
    }
  pcol(0,0,w,d,h);}
function fChair(T,F){RB("wood",0,0.42,0,0.44,0.46,0.44,0.012,T);if(F)RB("fab",0.02,0.46,0.04,0.42,0.5,0.43,0.02,F);
  for(const x of [0.04,0.4]){
    LT("wood",x,0,0.4,[[0,0],[0.014,0],[0.014,0],[0.019,0.42],[0.019,0.42],[0,0.42]],T,{seg:8});
    TB("wood",[[x,0,0.035],[x,0.45,0.03],[x,0.92,-0.02]],0.017,T,{seg:8});
  }
  for(let i=0;i<2;i++)RB("wood",0.04,0.62+i*0.16,0.0,0.4,0.7+i*0.16,0.03,0.012,T,{rx:-0.06});
  RB("wood",0.03,0.86,-0.02,0.41,0.93,0.02,0.015,T,{rx:-0.08});
  TB("wood",[[0.04,0.16,0.04],[0.04,0.16,0.4]],0.009,T,{seg:6});TB("wood",[[0.4,0.16,0.04],[0.4,0.16,0.4]],0.009,T,{seg:6});}
function fTV(w,lit,R){const B=C3(pk2(R||Math.random,[0xf0eee8,0x3a2e26,0x8a6a4a,0x2a2a2c])),K=C3(0x0e0e10);
  RB("lac",0,0.1,0,w,0.5,0.42,0.012,B);RB("dark",0.05,0,0.05,w-0.05,0.1,0.36,0.01,K);const nd=Math.max(2,Math.round(w/0.6));
  for(let i=0;i<nd;i++){
    const a=i*w/nd;
    RB("lac",a+0.006,0.115,0.415,a+w/nd-0.006,0.485,0.428,0.004,cmul(B,0.97));
    TB("cromo",[[a+w/nd/2-0.07,0.44,0.44],[a+w/nd/2+0.07,0.44,0.44]],0.006,C3(0xb8bcc0),{seg:6});
  }
  const tw=Math.min(1.25,w-0.2),x0=(w-tw)/2,th=tw*0.57;
  RB("dark",x0+tw/2-0.2,0.5,0.12,x0+tw/2+0.2,0.512,0.3,0.004,K);
  RB("dark",x0+tw/2-0.03,0.51,0.17,x0+tw/2+0.03,0.62,0.21,0.008,K);
  RB("porc",x0,0.6,0.15,x0+tw,0.6+th,0.19,0.008,C3(0x141416));
  SH(lit?"lamp":"porc",2,2,(u,v)=>[x0+0.012+u*(tw-0.024),0.612+v*(th-0.024),0.1915],lit?C3(0x50b8ff):C3(0x07080a),
  {
    cols:lit?(V=>V.map(p=>{
      const t=(p[1]-0.6)/th;
      return [0.24+0.32*t,0.52+0.34*t,0.78+0.22*t];
    })):null
  });
  if(lit)RB("lamp",x0+tw-0.06,0.605,0.192,x0+tw-0.03,0.618,0.196,0.002,C3(0x38ff80),{n:1});
  RB("dark",x0+tw/2-0.36,0.5,0.31,x0+tw/2+0.36,0.565,0.39,0.025,K,{n:2});
  if(R&&x0>0.25){fVase(R,x0/2,0.5,0.22,0.9);
  }pcol(0,0,w,0.42,0.5);
  }
function fBed(w,l,WD,DU,R){const S=C3(0xf0eee8),HB=R&&R()<0.5?cmul(DU,0.55):cmul(WD,1);
  if(R&&R()<0.5)RB("fab",0,0.2,0,w,1.12,0.09,0.045,HB,{n:3});
  else{
    RB("wood",0,0.05,0,w,1.05,0.05,0.012,WD);
    RB("wood",0.03,0.6,0.045,w-0.03,1.0,0.06,0.01,cmul(WD,0.9));
  }
  RB("wood",0,0.12,0.06,w,0.32,l,0.025,WD);
  for(const x of [0.05,w-0.05])
    for(const z of [0.12,l-0.05])LT("wood",x,0,z,[[0,0],[0.022,0],[0.022,0],[0.026,0.12],[0,
  0.12]],cmul(WD,0.7),{seg:8});
  RB("lino",0.025,0.3,0.08,w-0.025,0.54,l-0.015,0.07,S,{n:3});
  RB("lino",0.0,0.4,0.7,w,0.6,l+0.035,0.09,DU,{n:3});RB("lino",0.015,0.555,0.6,w-0.015,0.625,0.86,0.035,S,{n:3});
  const np=w>1.2?2:1,pw=(w-0.16)/np;
  for(let i=0;i<np;i++)RB("lino",0.08+i*pw+0.02,0.53,0.1,0.08+(i+1)*pw-0.02,0.65,0.5,0.045,
  S,{n:3,rx:-0.3});
  if(R&&R()<0.7){const T=C3(pk2(R,FACC));RB("fab",-0.02,0.585,l-0.6,w+0.02,0.625,l-0.12,0.02,T,{n:2});}pcol(0,0,w,l,0.6);}
function fLamp(x,y,z,lit,R){const base=C3(pk2(R||Math.random,[0xe8e0d0,0x3a3a3a,0xb8643a,0x6a7a8a]));
LT("porc",x,y,z,[[0,0],[0.06,0],[0.065,0.02],[0.07,0.08],[0.045,0.17],[0.012,0.2],[0.012,0.28],
[0,0.28]],base,{seg:14});
  LT(lit?"lamp":"fab",x,y+0.26,z,[[0.13,0],[0.085,0.18],[0.085,0.18],[0.13,0]],lit?C3(0xffdcaa):C3(0xece4d2),{seg:16});}
function fNight(lit,WD,R){RB("wood",0,0.04,0,0.46,0.56,0.4,0.012,WD);RB("dark",0.03,0,0.03,0.43,0.05,0.37,0.008,C3(0x1a1410));
  RB("wood",0.02,0.33,0.395,0.44,0.53,0.41,0.008,cmul(WD,0.95));
  RB("wood",0.02,0.07,0.395,0.44,0.31,0.41,0.008,cmul(WD,0.95));
  for(const y of [0.43,0.19])SPH("cromo",0.23,y,0.425,0.013,C3(0xc8c0a8),1);
  fLamp(0.17,0.56,0.2,lit,R);if(R&&R()<0.5)RB("lac",0.33,0.56,0.12,0.43,0.59,0.3,0.004,C3(pk2(R,[0x8a2a22,0x2a4a6a,0xe0dcd0])),{n:1});}
function fWard(w,WD){RB("wood",0,0.08,0,w,2.0,0.58,0.008,WD);
RB("dark",0.03,0,0.03,w-0.03,0.08,0.55,0.005,C3(0x1a1410));
RB("wood",-0.015,2.0,-0.01,w+0.015,2.05,0.6,0.01,cmul(WD,0.92));
  const n=w>1.05?2:1,dw=w/n;for(let i=0;i<n;i++){const a=i*dw;RB("wood",a+0.004,0.1,0.58,a+dw-0.004,1.98,0.6,0.005,WD);
    for(const [y0,y1] of [[0.2,1.0],[1.1,1.88]]){
      for(const [x0,x1,yy0,yy1] of [[a+0.07,a+dw-0.07,y0,y0+0.03],[a+0.07,a+dw-0.07,y1-0.03,
      y1],[a+0.07,a+0.1,y0,y1],[a+dw-0.1,a+dw-0.07,y0,y1]])RB("wood",x0,yy0,0.598,x1,yy1,0.612,
      0.006,cmul(WD,1.04));
    }
    const hx=n>1?(i?a+0.06:a+dw-0.06):a+dw-0.07;
    TB("cromo",[[hx,0.92,0.6],[hx,0.92,0.63],[hx,1.18,0.63],[hx,1.18,0.6]],0.007,C3(0xb8b8b4),
    {seg:6});
    }pcol(0,0,w,0.6,2.0);
    }
function fKitchen(L,hasWin,R){const B=C3(pk2(R,[0xf2f0ea,0x8a6a4a,0xd8d0c0,0x5a6a74,0x2e3a2e,
0xe8dcc8])),Tk=R()<0.6?"marmol":"conc",T=Tk==="marmol"?C3(pk2(R,[0xf0f0ee,0x3a3a3c,0xd8d0c4])):C3(0x8a8680),
Wh=C3(0xf2f2f0),fw=0.7,ST=C3(0xc8ccd0);
  // refrigerador
  RB("porc",0.02,0.04,0.02,fw-0.02,1.8,0.68,0.035,Wh,{n:3});
  RB("dark",0.03,1.17,0.675,fw-0.03,1.185,0.69,0.004,C3(0x9a9a9a));
  for(const [y0,y1] of [[0.7,1.1],[1.25,1.62]])
    TB("cromo",[[fw-0.1,y0,0.68],[fw-0.1,y0,0.72],[fw-0.1,y1,0.72],[fw-0.1,y1,0.68]],0.011,
  ST,{seg:6});
  pcol(0,0,fw,0.7,1.8);
  const x=fw+0.01,cl=L-fw-0.01;if(cl<1.1)return;
  RB("lac",x,0.1,0,x+cl,0.86,0.56,0.004,cmul(B,0.85));RB("dark",x+0.01,0,0.04,x+cl-0.01,0.1,0.5,0.004,C3(0x1c1c1c));
  const cx=x+cl-0.62,hasOven=cx>x+0.7,sx=x+Math.min(cl-0.66,0.25+cl*0.3);
  for(let t=x;t<x+cl-0.05;t+=0.6){const t1=Math.min(x+cl,t+0.6);
  if(hasOven&&t>=cx-0.01)continue;
  RB("lac",t+0.003,0.12,0.558,t1-0.003,0.66,0.578,0.006,B);
  RB("lac",t+0.003,0.672,0.558,t1-0.003,0.84,0.578,0.006,B);
    TB("cromo",[[t+0.16,0.77,0.58],[t+0.16,0.77,0.605],[t1-0.16,0.77,0.605],[t1-0.16,0.77,
    0.58]],0.007,ST,{seg:6});
    TB("cromo",[[t+0.16,0.58,0.58],[t+0.16,0.58,0.605],[t1-0.16,0.58,0.605],[t1-0.16,0.58,
    0.58]],0.007,ST,{seg:6});
    }
  // cubierta con hueco de lavaplatos
  const sw0=sx,sw1=sx+0.6;
  RB(Tk,x,0.86,0,sw0,0.9,0.62,0.008,T);
  RB(Tk,sw1,0.86,0,x+cl,0.9,0.62,0.008,T);
  RB(Tk,sw0,0.86,0,sw1,0.9,0.1,0.004,T);
  RB(Tk,sw0,0.86,0.52,sw1,0.9,0.62,0.006,T);
  RB("cromo",sw0,0.7,0.1,sw1,0.72,0.52,0.02,cmul(ST,0.8),{n:1});
  for(const [a,b2,c,d2] of [[sw0,sw0+0.02,0.1,0.52],[sw1-0.02,sw1,0.1,0.52],[sw0,sw1,0.1,0.12],
  [sw0,sw1,0.5,0.52]])RB("cromo",a,0.7,c,b2,0.9,d2,0.006,ST,{n:1});
  CY("dark",sw0+0.3,0.72,0.31,0.03,0.004,C3(0x303438),12);
  CY("cromo",sw0+0.3,0.9,0.06,0.026,0.05,ST,12);
  TB("cromo",[[sw0+0.3,0.95,0.06],[sw0+0.3,1.22,0.06],[sw0+0.3,1.3,0.12],[sw0+0.3,1.26,0.25],
  [sw0+0.3,1.18,0.28]],0.013,ST,{seg:8});
  TB("cromo",[[sw0+0.33,1.0,0.06],[sw0+0.4,1.0,0.07]],0.007,ST,{seg:6});
  if(hasOven){RB("porc",cx,0.1,0,cx+0.6,0.86,0.6,0.01,C3(0xe8e8e6));
  RB("dark",cx+0.03,0.2,0.598,cx+0.57,0.62,0.606,0.01,C3(0x15171a));
  RB("glass",cx+0.07,0.26,0.606,cx+0.53,0.56,0.608,0.004,AWHT);
    TB("cromo",[[cx+0.08,0.66,0.6],[cx+0.08,0.66,0.63],[cx+0.52,0.66,0.63],[cx+0.52,0.66,0.6]],
    0.009,ST,{seg:6});
    for(let i=0;i<4;i++)
      LT("plas",cx+0.1+i*0.13,0.78,0.6,[[0,0],[0.018,0],[0.018,0],[0.018,0.025],[0.016,0.03],
    [0,0.03]],C3(0x2a2a2a),{seg:10,rx:Math.PI/2});
    RB("porc",cx,0.86,0,cx+0.6,0.9,0.6,0.008,C3(0x101012));
    for(const [a,c,rr] of [[0.16,0.16,0.07],[0.44,0.16,0.055],[0.16,0.43,0.055],[0.44,0.43,
    0.07]]){
      LT("cromo",cx+a,0.9,c,[[0,0],[rr,0],[rr,0.012],[rr*0.7,0.02],[0,0.02]],C3(0x3a3a3c),
      {seg:14});
    }
    LT("cromo",cx+0.44,0.92,0.43,[[0,0],[0.09,0],[0.1,0.02],[0.1,0.1],[0.085,0.13],[0.04,0.16],
    [0.04,0.17],[0,0.17]],C3(pk2(R,[0xc8ccd0,0xd83a2a,0x2a3a4a])),{seg:16});
    }
  if(!hasWin){RB("lac",x,1.42,0,x+cl,2.12,0.34,0.006,cmul(B,0.85));
  for(let t=x;t<x+cl-0.05;t+=0.6){
    const t1=Math.min(x+cl,t+0.6);
    RB("lac",t+0.003,1.425,0.338,t1-0.003,2.115,0.355,0.006,B);
    TB("cromo",[[t+0.3,1.45,0.355],[t+0.3,1.45,0.375],[t+0.3,1.6,0.375],[t+0.3,1.6,0.355]],
    0.006,ST,{seg:6});
  }
    if(hasOven){
      RB("cromo",cx+0.02,1.7,0,cx+0.58,1.78,0.48,0.02,ST);
      LT("cromo",cx+0.3,1.78,0.2,[[0.12,0],[0.1,0.28],[0.1,0.28],[0,0.28]],ST,{seg:4,a0:Math.PI/4,
      s:[1.4,1,1.2]});
    }
    }
  RB("wood",sw1+0.08,0.9,0.12,sw1+0.48,0.915,0.4,0.006,C3(0xb08a5a));if(sw0-0.3>x+0.1&&R()<0.7)fPlant(0.32,R,false,sw0-0.2,0.9,0.22);
  else if(sw0-0.3>x+0.1){
    LT("porc",sw0-0.2,0.9,0.25,[[0,0],[0.07,0],[0.07,0],[0.14,0.07],[0.13,0.075],[0.06,0.02],
    [0,0.02]],C3(0xe8e4dc),{seg:18});
    for(let i=0;i<4;i++)
      SPH("plas",sw0-0.2+Math.cos(i*1.7)*0.05,0.96,0.25+Math.sin(i*1.7)*0.05,0.035,C3(pk2(R,
    [0xd83a2a,0xe8c020,0x8ac040,0xe86a1a])),2);
  }
  pcol(0,0,L,0.62,0.9);}
function fToilet(){const W=C3(0xf6f6f4);
LT("porc",0.2,0,0.4,[[0,0],[0.11,0],[0.11,0],[0.1,0.06],[0.09,0.2],[0.14,0.34],[0.17,0.39],
[0.17,0.39],[0.14,0.395],[0,0.33]],W,{seg:18,s:[1,1,1.3]});
  LT("porc",0.2,0.39,0.4,[[0.17,0],[0.18,0.012],[0.17,0.025],[0.11,0.028],[0.1,0.012],[0.11,0]],W,{seg:18,s:[1,1,1.3]});
  RB("porc",0.02,0.4,0.02,0.38,0.78,0.2,0.035,W,{n:3});
  RB("porc",0.01,0.77,0.01,0.39,0.8,0.21,0.015,W);
  CY("cromo",0.2,0.8,0.11,0.025,0.008,C3(0xc0c4c8),12);
  RB("porc",0.04,0.4,0.19,0.36,0.82,0.215,0.02,W,{rx:-0.12});pcol(0.02,0.02,0.38,0.62,0.45);}
function fBasin(){const W=C3(0xf6f6f4);
LT("porc",0.25,0,0.22,[[0,0],[0.1,0],[0.1,0],[0.07,0.05],[0.06,0.6],[0.09,0.7],[0,0.7]],W,
{seg:16});
  LT("porc",0.25,0.66,0.24,[[0,0.05],[0.16,0.1],[0.22,0.17],[0.25,0.2],[0.24,0.215],[0.2,0.205],
  [0.14,0.15],[0.04,0.115],[0,0.115]],W,{seg:20,s:[1,1,0.8]});
  CY("cromo",0.25,0.86,0.05,0.022,0.05,C3(0xd0d4d8),12);
  TB("cromo",[[0.25,0.9,0.05],[0.25,0.98,0.05],[0.25,0.99,0.12],[0.25,0.95,0.16]],0.011,C3(0xd0d4d8),
  {seg:8});
  RB("cromo",-0.03,1.1,0,0.53,1.8,0.025,0.008,C3(0xc8ccd0));const am=(ACM[0]+ACM[1]+ACM[2])/3;
  SH("lamp",2,4,(u,v)=>[0.0+u*0.5,1.13+v*0.64,0.0265],null,{cols:V=>V.map(p=>{
    const t=(p[1]-1.13)/0.64,q=am*(0.55+0.3*t);
    return [q*0.82,q*0.9,q];
  })});
  RB("porc",0.0,1.04,0,0.5,1.06,0.12,0.008,W);
  fVase(aRand(7),0.08,1.06,0.06,0.5);}
function fShower(w,d){RB("porc",0,0,0,w,0.06,d,0.02,C3(0xeeeeec));CY("cromo",w/2,0.06,d/2,0.04,0.003,C3(0x909498),12);
  RB("glass",0.03,0.07,d-0.015,w-0.3,1.95,d-0.005,0.003,AWHT);
  TB("cromo",[[0.02,0.07,d-0.01],[0.02,1.96,d-0.01],[w-0.29,1.96,d-0.01],[w-0.29,0.07,d-0.01]],
  0.012,C3(0xb8bcc0),{seg:6});
  TB("cromo",[[w/2,1.95,0.0],[w/2,2.08,0.0],[w/2,2.08,0.22]],0.012,C3(0xc8ccd0),{seg:8});
  LT("cromo",w/2,2.02,0.25,[[0,0.06],[0.08,0.06],[0.09,0.05],[0.09,0.04],[0,0.035]],C3(0xc8ccd0),
  {seg:16});
  CY("cromo",w/2,1.1,0.0,0.035,0.03,C3(0xc8ccd0),12);}
function fTowel(w,R){const c=C3(pk2(R||Math.random,[0xf4f0e8,0x8aa8c8,0xe8c8b0,0x6a8a6a]));
TB("cromo",[[0,1.25,0],[0,1.25,0.07],[w,1.25,0.07],[w,1.25,0]],0.01,C3(0xc0c4c8),{seg:6});
  SH("fab",6,8,(u,v)=>{const y=1.25-v*0.55,z=0.07+Math.sin(v*1.4)*0.012+Math.sin(u*18)*0.004;return [0.05+u*(w-0.1),y,z];},c,{});}
