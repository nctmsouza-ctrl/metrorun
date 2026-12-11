/* Cyber-Vet · mundo/muebles-interiores.js — continuación de muebles.js. Script clásico: ámbito global compartido; el orden de carga de index.html importa. */
"use strict";
/* ---- interiores ---- */
const APAL={ext:[0xeadfc8,0xdccaa6,0xc9d6c2,0xe6cdb8,0xd2dade,0xeee0b0,0xcdb9a6,0xe8e4dc,0xbccdb2,0xdcbca2,0xc4d0d8,0xe8c8a8],
  pint:[0xf2eee6,0xe9e2d2,0xdfe5e0,0xe8dccb,0xd9e0e8,0xf0e2d4,0xe4e9da,0xf4f0e8],
  fab:[0x5a6470,0x7a5a48,0x4a5a4a,0x8a7a68,0x3a4458,0x6a3a3a,0xa89a80,0x405060,0x705868],
  wood:[0xc8a27a,0xa87a52,0x7a5236,0xdcc4a0,0x5a3a26]};
const RFL={
  liv:"parq",bed:"parq",kit:"cerb",bat:"cerb",hall:"shopfl",esc:"conc",ofi:"shopfl",aula:"cer",hosp:"shopfl",
  shop:"shopfl",lobby:"shopfl",merc:"conc",teatro:"parq",nave:"conc",res:"parq"
};
function inr(b,r){
  const t=b.tk,e=0.05;
  return {
    u0:r.u0<0.01?t:r.u0+e,u1:r.u1>b.W-0.01?b.W-t:r.u1-e,v0:r.v0<0.01?t:r.v0+e,v1:r.v1>b.D-0.01?b.D-t:r.v1-e
  };
}
// tramos de muro de un borde del recinto (0=v0,1=v1,2=u0,3=u1) y sus vanos
function edgeSegs(b,li,r,I,e){const lv=b.lv[li],ext=e===0?r.v0<0.01:e===1?r.v1>b.D-0.01:e===2?r.u0<0.01:r.u1>b.W-0.01,
A0=e<2?I.u0:I.v0,A1=e<2?I.u1:I.v1;
  if(ext){
    const s="fblr"[e];
    return {
      segs:[[A0,A1]],H:b.op.filter(o=>o.s===s&&o.Y1>lv.y&&o.Y0<lv.y+lv.fh).map(o=>({a0:o.a0,
      a1:o.a1,y0:o.Y0,y1:o.Y1,o})),ext:s
    };
  }
  const at=[r.v0,r.v1,r.u0,r.u1][e],ori=e<2?"u":"v",segs=[],H=[];
  for(const p of lv.parts){if(p.o!==ori||Math.abs(p.at-at)>0.06)continue;
  const s0=Math.max(A0,p.a0),s1=Math.min(A1,p.a1);
  if(s1-s0>0.02)segs.push([s0,s1]);
    for(const d of p.doors||[])H.push({a0:d.c-d.w/2,a1:d.c+d.w/2,y0:lv.y,y1:lv.y+(d.h||2.25)});}
  return {segs,H,ext:null};}
// molduras: tira entre (ya, offset da) y (yb, offset db) a lo largo de un borde del recinto, respetando vanos
function trimP(e,c,a,y,d){return e===0?[a,y,c+d]:e===1?[a,y,c-d]:e===2?[c+d,y,a]:[c-d,y,a];}
function trimRun(e,c,a0,a1,ya,yb,da,db,H,k,col,cap){for(const q of rectMinus(a0,a1,ya,yb,H)){const t0=(q[2]-ya)/(yb-ya),
t1=(q[3]-ya)/(yb-ya),d0=da+(db-da)*t0,d1=da+(db-da)*t1;
  lq(k,trimP(e,c,q[0],q[2],d0),trimP(e,c,q[1],q[2],d0),trimP(e,c,q[1],q[3],d1),trimP(e,c,q[0],q[3],d1),col);
  if(cap){if(q[3]>yb-1e-4)lq(k,trimP(e,c,q[0],q[3],0),trimP(e,c,q[1],q[3],0),trimP(e,c,q[1],q[3],d1),trimP(e,c,q[0],q[3],d1),col);
    for(const a of [q[0],q[1]])lq(k,trimP(e,c,a,q[2],0),trimP(e,c,a,q[2],d0),trimP(e,c,a,q[3],d1),trimP(e,c,a,q[3],0),col);}}}
function roomWalls(b,li,r,I,pc){const lv=b.lv[li],top=li===b.lv.length-1,y0=lv.y,y1=lv.y+((r.t==="esc"&&!top)?lv.fh:lv.ch),
hs=Math.abs((r.u0*7.3+r.v0*13.1+li*5)|0);
  const acc=(r.t==="liv"||r.t==="bed"||r.t==="res"||r.t==="shop")&&hs%3!==0?hs%4:-1,PC=C3([0xd8c8a8,0x9aa8a0,
  0xc8b4a8,0x8a9aa8,0xe0d4bc,0xa89888][hs%6]),BB=C3(0xeeebe4),CONC=C3(0xd4d2cc),WLAT=C3([0xd4b696,0xc4a282,0xdec8a8][hs%3]);
  const dry=r.t!=="bat"&&r.t!=="kit"&&r.t!=="esc"&&r.t!=="merc"&&r.t!=="nave";
  const crown=dry&&(r.t==="liv"||r.t==="bed"||r.t==="res"||r.t==="ofi"||r.t==="lobby")&&lv.ch<3.6;
  const rawConc=r.t==="esc"||r.t==="merc"||r.t==="nave";
  const dadoConc=r.t==="lobby"||r.t==="ofi"||r.t==="hosp";
  const woodDado=r.t==="teatro"||((r.t==="liv"||r.t==="res")&&(hs%2===0));
  for(let e=0;e<4;e++){const g=edgeSegs(b,li,r,I,e),c=[I.v0,I.v1,I.u0,I.u1][e],ori=["+v","-v","+u","-u"][e];
    let BL;
    if(r.t==="bat")BL=[[0,2.15,"azu",C3(0xf2f6f6)],[2.15,9,"pint",pc]];
    else if(r.t==="kit")BL=[[0,1.55,"azu",C3(0xf0f2ec)],[1.55,9,"pint",pc]];
    else if(rawConc)BL=[[0,9,"conc",CONC]];
    else if(r.t==="shop")BL=e===acc?[[0,9,hs&1?"brick":"conc",hs&1?C3(0xe2d8d0):CONC]]:[[0,0.95,"conc",CONC],[0.95,9,"stuc",pc]];
    else if(dadoConc)BL=[[0,1.1,"conc",CONC],[1.1,1.16,"met",C3(0xb2b8be)],[1.16,9,"pint",pc]];
    else if(e===acc)BL=[[0,9,hs&1?"wlat":"papel",hs&1?WLAT:PC]];
    else if(woodDado)BL=[[0,1.02,"wlat",WLAT],[1.02,9,"pint",pc]];
    else BL=[[0,9,"pint",pc]];
    for(const [a0,a1] of g.segs){for(const [b0,b1,k,col] of BL){
      const ya=y0+b0,yb=Math.min(y1,y0+b1);
      if(yb>ya)wallF(k,ori,c,a0,a1,ya,yb,g.H,col);
    }
      if(dry)trimRun(e,c,a0,a1,y0,y0+0.09,0.014,0.014,g.H.filter(h=>h.y0<y0+0.1),"lac",BB,true);
      if(crown)trimRun(e,c,a0,a1,y1-0.07,y1,0,0.06,g.H.filter(h=>h.y1>y1-0.08),"pint",C3(0xf6f4ee),false);}}}
// alféizares, cortinas y enchufes (en el sistema del muro: x a lo largo, z hacia el recinto)
function roomDress(b,li,r,I,R){const lv=b.lv[li],cur=r.t==="liv"||r.t==="bed"||r.t==="res",
plug=["liv","bed","res","kit","ofi","aula"].includes(r.t);
PY=lv.y;
  for(let e=0;e<4;e++){const g=edgeSegs(b,li,r,I,e),L0=e<2?I.u0:I.v0,L1=e<2?I.u1:I.v1,rel=(a0,
  a1)=>e===0?a0-I.u0:e===1?I.u1-a1:e===2?I.v1-a1:a0-I.v0;
    if(g.ext)for(const h of g.H){if(h.o.t!=="w"||h.o.l!==li)continue;
    const a0=Math.max(h.a0,L0),a1=Math.min(h.a1,L1),w=a1-a0;
    if(w<0.3)continue;
      const ys=h.y0-lv.y,yt=h.y1-lv.y;PF=wallPF(I,e,rel(a0,a1));
      if(ys>0.3)
        pb(r.t==="bat"||r.t==="kit"||r.t==="hosp"?"porc":"marmol",-0.05,ys-0.03,-0.03,w+0.05,
      ys,0.045,r.t==="bat"||r.t==="kit"?C3(0xf2f2f0):C3(0xe8e4dc));
      if(cur)fCurtains(w,ys,yt,lv.ch,R);}
    if(plug)for(const [a0,a1] of g.segs){
      if(a1-a0<1.4)continue;
      const a=a0+0.35;
      if(g.H.some(h=>h.a1>a-0.05&&h.a0<a+0.15&&h.y0<lv.y+0.5))continue;
      PF=wallPF(I,e,rel(a,a+0.085));
      fSocket(0.3,false);
    }
    }}
function railSeg(r){const C=C3(r.c||0x2a2c30),P=[r.u,r.ya+0.9,r.va],Q=[r.u,r.yb+0.9,r.vb];
  aseg("met",P,Q,0.045,C);aseg("met",[r.u,r.ya,r.va],P,0.04,C);aseg("met",[r.u,r.yb,r.vb],Q,0.04,C);
  lq("reja",[r.u,r.ya+0.05,r.va],[r.u,r.yb+0.05,r.vb],[r.u,r.yb+0.86,r.vb],[r.u,r.ya+0.86,r.va],C);}
function flight(b,f){const col=C3(f.col||0xb4b0a8),TC=C3(0x8a6444);
  for(let k=0;k<f.n-1;k++){const top=f.y+(k+1)*f.rise,va=f.v0+f.dir*k*f.run,vb=va+f.dir*f.run,
  v0=Math.min(va,vb),v1=Math.max(va,vb),yb=f.thin?Math.max(f.y,top-0.2):f.y;
    alb(f.mat,f.u0,yb,v0,f.u1,top-(f.cap?0.03:0),v1,col);
    if(f.cap)alb("wood",f.u0,top-0.03,v0-(f.dir<0?0.025:0),f.u1,top,v1+(f.dir>0?0.025:0),TC);
    acol(f.u0,yb,v0,f.u1,top,v1);
    }
  if(f.thin){
    const vE=f.v0+f.dir*(f.n-1)*f.run;
    lq(f.mat,[f.u0,f.y+f.rise-0.2,f.v0],[f.u1,f.y+f.rise-0.2,f.v0],[f.u1,f.y+(f.n-1)*f.rise-0.2,
    vE],[f.u0,f.y+(f.n-1)*f.rise-0.2,vE],cmul(col,0.9));
  }
  }
function plate(p){alb("conc",p.u0,p.y-0.2,p.v0,p.u1,p.y,p.v1,C3(p.col||0xb0aca4));acol(p.u0,p.y-0.2,p.v0,p.u1,p.y,p.v1);}
function partitions(b,li,R){const lv=b.lv[li],y0=lv.y,y1=lv.y+lv.ch,h=0.05,TR=C3(0xf0ece4);ACM=[0.85,0.85,0.85];AIN=null;
  for(const p of lv.parts){const LL=p.o==="u"?b.W:b.D,a0=p.a0<0.01?b.tk:p.a0,a1=p.a1>LL-0.01?LL-b.tk:p.a1,
  PP=(a,y,x)=>p.o==="u"?[a,y,p.at+x]:[p.at+x,y,a];
    const PB=(c0,c1,ya,yb)=>{
      if(c1-c0<0.01||yb-ya<0.01)return;
      if(p.o==="u")acol(c0,ya,p.at-h,c1,yb,p.at+h);
      else acol(p.at-h,ya,c0,p.at+h,yb,c1);
    };
    const BX=(k,c0,c1,ya,yb,x0,x1,col)=>{
      const A=PP(c0,ya,x0),B=PP(c1,yb,x1);
      alb(k,Math.min(A[0],B[0]),ya,Math.min(A[2],B[2]),Math.max(A[0],B[0]),yb,Math.max(A[2],
      B[2]),col);
    };
    const D=(p.doors||[]).slice().sort((x,y)=>x.c-y.c);let cur=a0;
    for(const d of D){const d0=d.c-d.w/2,d1=d.c+d.w/2,dh=y0+(d.h||2.25);PB(cur,d0,y0,y1);PB(d0,d1,dh,y1);cur=d1;
      for(const a of [d0,d1])lq("pint",PP(a,y0,-h),PP(a,y0,h),PP(a,dh,h),PP(a,dh,-h),TR);
      lq("pint",PP(d0,dh,-h),PP(d1,dh,-h),PP(d1,dh,h),PP(d0,dh,h),TR);
      for(const sg of [-1,1]){
        const x0=sg*h,x1=sg*(h+0.016);
        BX("wood",d0-0.07,d0,y0,dh+0.07,x0,x1,TR);
        BX("wood",d1,d1+0.07,y0,dh+0.07,x0,x1,TR);
        BX("wood",d0-0.07,d1+0.07,dh,dh+0.07,x0,x1,TR);
      }
      if(!d.arch){const lw=d.w-0.06,ang=(d.ent?1.2:1.45)+R()*0.25,H=PP(d0+0.03,0,h+0.03),E=PP(d0+0.03+Math.cos(ang)*lw,
      0,h+0.03+Math.sin(ang)*lw);
        const an=Math.atan2(E[2]-H[2],E[0]-H[0]),dc=d.ent?C3(0x6a4630):C3(pk2(R,[0xf2eee6,
        0xe8e2d6,0xd8c0a0]));
        PF={ou:H[0],ov:H[2],k:-1,a:an};
        PY=y0;
        fDoor(lw,dh-y0-0.02,dc,d.ent);
        }
      if(d1+0.36<a1&&!D.some(q=>q!==d&&q.c-q.w/2<d1+0.4&&q.c+q.w/2>d1))for(const sg of [R()<0.5?-1:1]){
        const P=PP(d1+0.2,0,sg*h);
        PF={ou:P[0],ov:P[2],k:-1,a:p.o==="u"?(sg>0?0:Math.PI):(sg>0?-Math.PI/2:Math.PI/2)};
        PY=y0;
        fSocket(1.05,true);
      }
      }
    PB(cur,a1,y0,y1);
    for(const a of [a0,a1])lq("pint",PP(a,y0,-h),PP(a,y0,h),PP(a,y1,h),PP(a,y1,-h),TR);}
  ACM=[1,1,1];}
function levelSlab(b,li){if(li===0)return;
const lv=b.lv[li],pv=b.lv[li-1],H=lv.holes.slice();
for(const r of lv.rooms)if(r.nofl)H.push({u0:r.u0,v0:r.v0,u1:r.u1,v1:r.v1});
  for(const q of rectMinus(0,b.W,0,b.D,H.map(h=>({a0:h.u0,a1:h.u1,y0:h.v0,y1:h.v1}))))acol(q[0],lv.y-0.25,q[2],q[1],lv.y,q[3]);
  const ya=pv.y+pv.ch,C=C3(0xeeebe4);
  ACM=[0.7,0.7,0.72];
  for(const h of lv.holes){
    fq("pint","+v",h.v0,h.u0,h.u1,ya,lv.y,C);
    fq("pint","-v",h.v1,h.u0,h.u1,ya,lv.y,C);
    fq("pint","+u",h.u0,h.v0,h.v1,ya,lv.y,C);
    fq("pint","-u",h.u1,h.v0,h.v1,ya,lv.y,C);
  }
  ACM=[1,1,1];
  }
function* detB(b){setFr(b.cx,b.cz,b.W,b.D,b.face,0.15);const R=aRand(b.seed*13+5);ACM=[1,1,1];AIN=null;AGR=0;
  detShell(b,R);yield;if(b.noInt)return;
  for(let li=0;li<b.lv.length;li++){
    for(const r of b.lv[li].rooms){roomBuild(b,li,r,R);
    yield;
    }partitions(b,li,R);
    levelSlab(b,li);
    yield;
  }
  ACM=[0.85,0.85,0.85];for(const f of b.flights)flight(b,f);for(const p of b.plates)plate(p);for(const r of b.rails)railSeg(r);
  if(b.colsG)for(const [u,v] of b.colsG){
    alb("conc",u-0.22,0.15,v-0.22,u+0.22,b.top-0.3,v+0.22,C3(0xc8c4bc));
    acol(u-0.22,0.15,v-0.22,u+0.22,b.top-0.3,v+0.22);
  }
  ACM=[1,1,1];AIN=null;}
function roomRuins(I,lv,R){
  const Wd=I.u1-I.u0,Dd=I.v1-I.v0;if(Wd<2||Dd<2)return;
  const cu=(I.u0+I.u1)/2,cv=(I.v0+I.v1)/2,yc=lv.y+lv.ch,DK=C3(0x16181c),DS=C3(0x88847c),PA=C3(0xd6d0c2);
  // cables sueltos colgando desde la caja eléctrica rota del cielo
  alb("dark",cu-0.08,yc-0.05,cv-0.08,cu+0.08,yc,cv+0.08,DK);
  for(let k=0;k<2;k++){
    const ang=R()*6.28,len=0.55+R()*0.55,dx=Math.cos(ang)*0.22,dz=Math.sin(ang)*0.22;
    aseg("dark",[cu,yc-0.04,cv],[cu+dx*0.5,yc-len*0.55,cv+dz*0.5],0.014,DK);
    aseg("dark",[cu+dx*0.5,yc-len*0.55,cv+dz*0.5],[cu+dx,yc-len,cv+dz],0.012,DK);
  }
  // manchas de polvo, yeso caído y papeles dispersos en el suelo
  const np=3+((R()*3)|0);
  for(let i=0;i<np;i++){
    const u=I.u0+0.35+R()*(Wd-0.7),v=I.v0+0.35+R()*(Dd-0.7),rw=0.32+R()*0.55,rd=0.28+R()*0.5;
    lq("conc",[u-rw,lv.y+0.008,v-rd],[u+rw,lv.y+0.008,v-rd],[u+rw,lv.y+0.008,v+rd],[u-rw,lv.y+0.008,v+rd],DS);
    if(R()<0.7)alb("conc",u-0.07,lv.y,v-0.06,u+0.08,lv.y+0.05+R()*0.06,v+0.07,C3(0xa8a49c));
    if(R()<0.65)alb("lino",u+0.12,lv.y+0.006,v-0.08,u+0.33,lv.y+0.012,v+0.19,PA);
  }
  // cable suelto serpenteando en el suelo
  const su=I.u0+0.4+R()*(Wd-0.9),sv=I.v0+0.4+R()*(Dd-0.9);
  aseg("dark",[su,lv.y+0.015,sv],[su+0.35,lv.y+0.015,sv+0.18],0.014,DK);
  aseg("dark",[su+0.35,lv.y+0.015,sv+0.18],[su+0.62,lv.y+0.015,sv-0.12],0.014,DK);
  // mueble volcado (silla o cajón tumbado de costado en zona libre sin tapar puertas)
  for(let tr=0;tr<14;tr++){
    const u=I.u0+0.65+R()*(Wd-1.3),v=I.v0+0.65+R()*(Dd-1.3);
    if(!rFree([u-0.45,v-0.45,u+0.45,v+0.45]))continue;
    RMI.blk.push([u-0.38,v-0.38,u+0.38,v+0.38]);
    PF={ou:u,ov:v,k:-1,a:R()*6.28};PY=lv.y;
    const WD=C3(pk2(R,APAL.wood));
    if(R()<0.65){ // silla de madera volcada de lado
      lrb("wood",u,lv.y+0.03,v,0.42,0.42,0.06,PF.a,WD);
      lrb("wood",u+0.18,lv.y+0.03,v,0.06,0.42,0.42,PF.a,cmul(WD,0.88));
    }else{ // caja / mesita volcada en diagonal
      lrb("wood",u,lv.y+0.02,v,0.52,0.34,0.44,PF.a,cmul(WD,0.8));
    }
    break;
  }
}
function roomBuild(b,li,r,R){const lv=b.lv[li],I=inr(b,r),lit=!!r.lit,top=li===b.lv.length-1,pc=C3(r.pc||0xeeeae2);
  const aband=!lit&&(b.dmg||(((b.seed*7+li*13+((r.u0*3+r.v0*5)|0))&3)!==0));
  ACM=lit?[0.78,0.72,0.64]:(b.dmg?[0.34,0.37,0.43]:aband?[0.46,0.49,0.56]:[0.58,0.61,0.68]);
  AIN=[0.15+lv.y,0.15+lv.y+lv.ch,0.82,1.0];
  const holesBelow=lv.holes,holesAbove=(b.lv[li+1]||{holes:[]}).holes;
  if(!r.nofl)floorF(RFL[r.t]||"cer",I.u0,I.v0,I.u1,I.v1,lv.y,true,holesBelow,r.t==="merc"||r.t==="nave"?C3(0x9a9690):AWHT);
  if(r.t!=="esc"||top)floorF("pint",I.u0,I.v0,I.u1,I.v1,lv.y+lv.ch,false,holesAbove,C3(0xd8d4cc));
  roomWalls(b,li,r,I,pc);
  // iluminación: lámparas colgantes cálidas en habitaciones habitables vs tubos/plafones apagados en abandonadas
  const cu=(I.u0+I.u1)/2,cv=(I.v0+I.v1)/2,yc=lv.y+lv.ch;
  if(lv.ch<3.65&&r.t!=="shop"&&r.t!=="ofi"&&r.t!=="hosp"&&r.t!=="merc"&&r.t!=="nave"){
    if(r.t!=="esc"&&!aband){
      PF={ou:cu,ov:cv,k:0};PY=lv.y;
      const hh=lv.ch,drop=lit?0.42:0.22;
      // rosetón de techo + cable colgante + pantalla de lámpara + bombilla cálida
      LT("cromo",0,hh-0.02,0,[[0,0],[0.07,0],[0.07,0.02],[0,0.02]],C3(0x3a3c42),{seg:12});
      aseg("dark",[cu,yc,cv],[cu,yc-drop,cv],0.012,C3(0x18181c));
      LT(lit?"lamp":"fab",0,hh-drop-0.18,0,[[0.22,0],[0.11,0.18],[0.08,0.2],[0.2,0.02]],lit?C3(0xd8b478):C3(0x8a867e),{seg:18});
      if(lit){
        SPH("lamp",0,hh-drop-0.14,0,0.055,C3(0xffdfa8),1);
        alit(0xffcc88,cu,yc-drop-0.25,cv,0.65);
      }
    }
  }
  else{const rA=(I.u1-I.u0)*(I.v1-I.v0),sp_=(r.big||rA>120)?7.8:rA>50?5.4:3.6,nx=Math.max(1,Math.min(4,Math.round((I.u1-I.u0)/sp_))),nz=Math.max(1,Math.min(6,Math.round((I.v1-I.v0)/sp_)));
    const drop=lit?0.24:0.1;
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const u=I.u0+(i+0.5)*(I.u1-I.u0)/nx,v=I.v0+(j+0.5)*(I.v1-I.v0)/nz;
      alb(lit?"lamp":"porc",u-0.6,yc-drop-0.04,v-0.15,u+0.6,yc-drop,v+0.15,lit?C3(0xc4d8e8):C3(0x7a7e86));
      alb("met",u-0.63,yc-drop-0.05,v-0.18,u+0.63,yc-drop-0.03,v+0.18,C3(0x8a8e94),4);
    }
    if(lit)alit(0xd8ecff,cu,yc-0.65,cv,r.big?0.85:0.62);}
  roomDress(b,li,r,I,R);
  RMI=rmInfo(b,li,r,I);PY=lv.y;
  const lite=li>=2&&b.W*b.D*b.lv.length>10000;
  amueblar(b,li,r,I,R,lit,lite);
  if(aband&&!lite&&r.t!=="esc"&&r.t!=="bat")roomRuins(I,lv,R);
  ACM=[1,1,1];AIN=null;}
function curtain(b,o,R){const s=o.s,fc=C3(pk2(R,APAL.fab)),lc=cmul(fc,1.35).map(v=>Math.min(1,
v)),d=b.tk+0.05,yt=o.Y1+0.16,yb=Math.max(o.Y0-0.12,b.lv[o.l].y+0.02);
  sbx("met",b,s,o.a0-0.2,o.a1+0.2,yt,yt+0.025,d+0.03,d+0.055,C3(0x6a6a6a));
  const open=0.25+R()*0.2;
  for(const [p0,p1] of [[o.a0-0.18,o.a0-0.18+open+0.18],[o.a1+0.18-open-0.18,o.a1+0.18]]){
    const n=5,w=(p1-p0)/n;
    for(let i=0;i<n;i++)sbx("fab",b,s,p0+i*w,p0+(i+1)*w,yb,yt,d+(i%2?0.015:0.04),d+(i%2?0.035:0.06),
    i%2?lc:fc);
  }
  }
