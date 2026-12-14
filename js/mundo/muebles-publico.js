/* Metrorunners · mundo/muebles-publico.js — continuación de muebles.js. Script clásico: ámbito global compartido; el orden de carga de index.html importa. */
"use strict";
/* ---- constructores públicos ---- */
function lotParts(b,R){const L=b.lot;
if(!L)return;
const sb=L.sb,gl=L.gl,gr=L.gr,W=b.W,fv=-sb+0.12,door=b.op.find(o=>o.t==="d"&&o.s==="f"),g0=door?door.a0-0.15:W/2-0.6,
g1=door?door.a1+0.15:W/2+0.6;
  const WC=L.wc,PC=C3(0xd8d4cc),RC=C3(L.rc),u0=-gl+0.05,u1=W+gr-0.05;
  // antejardín (pasto) y camino
  {
    const a=WP(u0,0,-sb+0.2),c=WP(u1,0,-0.2);
    topq((a[0]+c[0])/2,0.172,(a[2]+c[2])/2,Math.abs(c[0]-a[0]),Math.abs(c[2]-a[2]),"g|"+hx(pk([0x2a4a24,
    0x3a5228,0x4a4a2a,0x2e3e26])));
  }
  alb("conc",g0+0.1,0,-sb+0.2,g1-0.1,0.035,-0.6,C3(0xa8a49c));
  // muro bajo + pilares + reja, con portón alineado a la puerta
  const seg_=(a0,a1)=>{if(a1-a0<0.2)return;
  alb("stuc",a0,0,fv-0.08,a1,0.6,fv+0.08,WC);
  alb("conc",a0-0.02,0.6,fv-0.1,a1+0.02,0.65,fv+0.1,PC);
    const n=Math.max(1,Math.round((a1-a0)/2.4));
    for(let i=0;i<=n;i++){
      const a=a0+(a1-a0)*i/n;
      alb("stuc",a-0.15,0,fv-0.15,a+0.15,1.78,fv+0.15,WC);
      alb("conc",a-0.18,1.78,fv-0.18,a+0.18,1.84,fv+0.18,PC);
    }
    lq("reja",[a0,0.65,fv],[a1,0.65,fv],[a1,1.72,fv],[a0,1.72,fv],RC);
    alb("met",a0,1.68,fv-0.02,a1,1.72,fv+0.02,RC);
    acol(a0,0,fv-0.15,a1,1.84,fv+0.15);
    };
  seg_(u0,g0);seg_(g1,u1);
  {
    const gw=g1-g0,ang=1.1,p=[g0,fv],e=[g0+Math.cos(ang)*gw,fv+Math.sin(ang)*gw];
    lq("reja",[p[0],0.08,p[1]],[e[0],0.08,e[1]],[e[0],1.72,e[1]],[p[0],1.72,p[1]],RC);
    aseg("met",[p[0],1.72,p[1]],[e[0],1.72,e[1]],0.04,RC);
    aseg("met",[e[0],0.08,e[1]],[e[0],1.72,e[1]],0.04,RC);
  }
  // deslinde lateral
  if(L.side){alb("stuc",u0-0.05,0,fv,u0+0.07,0.9,0,WC);acol(u0-0.05,0,fv,u0+0.07,0.9,0);}}
function casa(cx,cz,face,o){const two=!!o.two,W=o.W,D=two?8.6:8.2,R=aRand(o.seed),b=planCasa(W,
D,two,R,o.dmg);
Object.assign(b,{cx,cz,face,seed:o.seed,kind:"casa",dmg:o.dmg,lot:o.lot});
  const brick=R()<0.3;
  b.ext={
    mat:brick?"brick":"stuc",col:brick?C3(0xf4eee8):C3(pk2(R,APAL.ext)),pl:C3(pk2(R,[0x8a8680,
    0x6a6660,0x9a8a7a,0x5a5a5e]))
  };
  if(o.dmg)b.ext.col=cmul(b.ext.col,0.5);
  const zinc=R()<0.6;
  b.roof={
    t:"gable",mat:zinc?"zinc":"teja",col:zinc?C3(pk2(R,[0xd0d4d8,0xa84a3a,0x4a7a5a,0x8a3a2a,
    0xb8bcc0,0x3a5a7a])):C3(0xffffff),p:zinc?0.3:0.45
  };
  if(o.lot){
    o.lot.wc=brick?C3(0xe8e2da):b.ext.col;
    o.lot.rc=pk2(R,[0x1e2024,0x2a3a2a,0x3a2a22,0xe8e8e8]);
  }
  b.extra=lotParts;
  return regB(b);
  }
function bloque(cx,cz,face,o){const R=aRand(o.seed),b=planBloque(o.nf||4,R,o.dmg);
Object.assign(b,{cx,cz,face,seed:o.seed,kind:"bloque",dmg:o.dmg});
  b.ext={
    mat:"stuc",col:C3(pk2(R,[0xe8d8b8,0xd8c8a8,0xc8d4d0,0xe0c4b0,0xd4d8c4,0xeadcc8,0xbcc8d4])),
    pl:C3(0x7a7670)
  };
  if(o.dmg)b.ext.col=cmul(b.ext.col,0.5);
  b.bandc=cmul(b.ext.col,0.85);b.roof={t:"flat"};return regB(b);}
function edificio(cx,cz,w,d,nf,face,o){o=o||{};
const seed=o.seed||((Math.round(cx*31)*7919+Math.round(cz*17)*104729)|0),R=aRand(seed),ns=face==="n"||face==="s",
W=ns?w:d,D=ns?d:w,b=planEdif(W,D,nf,o,R);
  Object.assign(b,{cx,cz,face,seed,kind:o.kind,noDet:!!o.noDet,noInt:!!o.noInt,dmg:o.dmg});
  const mat=o.mat||pk2(R,["conc","stuc","brick","stuc"]);
  b.ext={
    mat,col:mat==="brick"?C3(0xf0e8e0):C3(o.col||pk2(R,[0xd8d4cc,0xe8dcc0,0xc8ccd0,0xe0d0b8,
    0xbfc4bc,0xd8c4a8])),pl:C3(0x6a6a6a)
  };
  if(o.dmg)b.ext.col=cmul(b.ext.col,0.5);
  b.roof={t:"flat"};if(o.ajuste)o.ajuste(b); // ajuste: retoca la planificación (vanos, piezas) antes de registrarlo
  return regB(b);}
