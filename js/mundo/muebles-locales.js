/* Cyber-Vet · mundo/muebles-locales.js — piezas de oficinas, locales, clínicas y cerramientos.
   Script clásico: ámbito global compartido; el orden de carga de index.html importa. */
"use strict";
function fShelf(w,R){const W=C3(pk2(R,APAL.wood)),Hs=1.82;
pb("wood",0,0,0,0.022,Hs,0.33,W);
pb("wood",w-0.022,0,0,w,Hs,0.33,W);
pb("wood",0,0,0,w,0.012,0.33,cmul(W,0.9));
pb("wood",0.02,0.0,0.0,w-0.02,0.06,0.32,cmul(W,0.85));
pb("wood",0.02,0.0,0.0,w-0.02,Hs,0.012,cmul(W,0.75));
  const ys=[0.06,0.48,0.9,1.32,Hs-0.025];
  for(const y of ys)pb("wood",0.022,y,0.012,w-0.022,y+0.022,0.33,W);
  for(let s=0;s<4;s++){const y=ys[s]+0.022;let x=0.04;
    if(R()<0.25){
      fVase(R,w*0.3,y,0.15);
      pb("lac",w*0.55,y,0.06,Math.min(w-0.04,w*0.55+0.2),y+0.14,0.26,C3(pk2(R,[0x2a3a4a,0xe8e0d0,0xa86a3a])));
      continue;
    }
    while(x<w-0.12){const free=w-0.04-x;if(free<0.1)break;const r=R();
      if(r<0.55){x=fBooks(x,y,0.03,8,R,false,Math.min(free,0.2+R()*0.25))+0.04;}
      else if(r<0.75&&free>0.24){fBooks(x+0.01,y,0.06,2+((R()*2)|0),R,true);x+=0.26;}
      else if(r<0.88&&free>0.16){fVase(R,x+0.07,y,0.17,0.7);x+=0.18;}
      else x+=0.16;}}
  pcol(0,0,w,0.33,Hs);}
function fDesk(w,d,lit,R){const T=C3(pk2(R,[0xe8e4dc,0xb08860,0x8a6a4a,0xf2f2f0])),M=C3(0x3a3a3c);
pb("wood",0,0.72,0,w,0.75,d,T);
  for(const x of [0.04,w-0.04]){
    pb("met",x-0.016,0,0.034,x+0.016,0.72,0.066,M);
    pb("met",x-0.016,0,d-0.066,x+0.016,0.72,d-0.034,M);
    pb("met",x-0.014,0.016,0.05,x+0.014,0.044,d-0.05,M);
  }
  pb("met",0.04,0.66,0.04,w-0.04,0.7,0.06,M);
  pb("lac",w-0.46,0.06,0.04,w-0.06,0.7,d-0.06,cmul(T,0.95));
  for(const y of [0.5,0.28])pb("lac",w-0.455,y,d-0.065,w-0.065,y+0.18,d-0.055,T);
  const mx=w/2-0.05;
  pb("dark",mx-0.11,0.75,0.08,mx+0.11,0.76,0.22,C3(0x1a1a1c));
  pb("met",mx-0.015,0.76,0.105,mx+0.015,1.0,0.135,C3(0x2a2a2c));
  pb("porc",mx-0.3,0.95,0.1,mx+0.3,1.3,0.125,C3(0x121214));
  SH(lit?"lamp":"porc",2,2,(u,v)=>[mx-0.285+u*0.57,0.965+v*0.32,0.1265],lit?C3(0x48c4ff):C3(0x08090c),
  {cols:lit?(V=>V.map(p=>[0.26+(p[1]-0.95)*0.9,0.58+(p[1]-0.95)*0.8,0.88+(p[1]-0.95)*0.4])):null});
  if(lit)pb("lamp",mx+0.24,0.955,0.127,mx+0.27,0.966,0.131,C3(0x38ff80));
  pb("plas",mx-0.22,0.75,0.3,mx+0.22,0.768,0.44,C3(0x2a2a2c));
  pb("plas",mx+0.3,0.75,0.33,mx+0.36,0.775,0.43,C3(0x2a2a2c));
  if(R&&R()<0.5)CY("porc",0.18,0.75,0.25,0.04,0.1,C3(pk2(R,[0xe8e0d0,0x2a4a6a,0xd83a2a])),6);
  if(R&&R()<0.45)pb("lino",0.1,0.75,0.4,0.31,0.756,0.69,C3(0xf4f4f0));
  pcol(0,0,w,d,0.75);
  }
function fOChair(F){const K=C3(0x1e1e20);
  pb("plas",0.02,0.03,0.2,0.42,0.07,0.24,K);
  pb("plas",0.2,0.03,0.02,0.24,0.07,0.42,K);
  pb("cromo",0.195,0.07,0.195,0.245,0.43,0.245,C3(0x6a6a6e));
  pb("fab",0.01,0.43,0.01,0.45,0.52,0.45,F);
  pb("plas",0.21,0.46,0.42,0.25,0.62,0.46,K);
  pb("fab",0.02,0.58,0.42,0.44,1.04,0.5,F);
  for(const x of [-0.01,0.47]){
    pb("plas",x-0.012,0.5,0.238,x+0.012,0.68,0.262,K);
    pb("plas",x-0.025,0.68,0.12,x+0.025,0.705,0.36,K);
  }
  }
function fRug(w,d,F,R){
  const v=((R?R():Math.random())*4)|0,u0=(v&1)*0.5,v0=(v>>1)*0.5;
  SH("alfombra",2,2,(u,vv)=>[u*w,0.006,vv*d],AWHT,{uv:(u,vv)=>[u0+u*0.5,1-(v0+0.5)+vv*0.5],
  flip:true});
}
function fPicture(w,h,y,R){const k=((R?R():Math.random())*8)|0,u0=(k%4)/4,v0=(k>>2)/2,FR=C3(pk2(R||Math.random,
[0x2a2420,0xd8c8a0,0x1a1a1a,0xe8e4dc,0x8a6a4a]));
  for(const [x0,y0,x1,y1] of [[0,y,w,y+0.04],[0,y+h-0.04,w,y+h],[0,y,0.04,y+h],[w-0.04,y,w,
  y+h]])RB("wood",x0,y0,0,x1,y1,0.035,0.008,FR);
  RB("lino",0.035,y+0.035,0.004,w-0.035,y+h-0.035,0.012,0.002,C3(0xf4f2ec));
  SH("arte",2,2,(u,v)=>[0.09+u*(w-0.18),y+0.09+v*(h-0.18),0.0135],AWHT,{uv:(u,v)=>[u0+0.01+u*0.23,1-v0-0.49+v*0.48]});}
function fHospBed(iv){const F=C3(0xe8eaec),M=C3(0xd8e4ee),P=C3(0xc8d0d6);
pb("met",0.03,0.18,0.05,0.92,0.26,2.0,F);
for(const x of [0.08,0.87])for(const z of [0.12,1.93]){
  pb("cromo",x-0.018,0.06,z-0.018,x+0.018,0.2,z+0.018,C3(0xa0a4a8));
  pb("goma",x-0.035,0,z-0.035,x+0.035,0.07,z+0.035,C3(0x2a2a2c));
}
  pb("met",0.04,0.4,0.06,0.91,0.46,2.0,F);
  RB("fab",0.06,0.46,0.75,0.89,0.6,1.98,0.045,M,{n:1});
  RB("fab",0.06,0.46,0.07,0.89,0.6,0.78,0.045,M,{n:1,rx:-0.38});
  RB("lino",0.12,0.62,0.12,0.82,0.74,0.48,0.04,C3(0xf6f6f4),{n:1,rx:-0.38});
  RB("lino",0.04,0.52,0.95,0.91,0.64,2.02,0.04,C3(0xe8f0f4),{n:1});
  pb("plas",0.0,0.4,0.0,0.95,1.08,0.06,P);
  pb("plas",0.0,0.4,2.0,0.95,0.9,2.06,P);
  for(const x of [-0.02,0.97]){
    pb("cromo",x-0.012,0.5,0.4,x+0.012,0.82,0.43,C3(0xb8bcc0));
    pb("cromo",x-0.012,0.5,1.37,x+0.012,0.82,1.4,C3(0xb8bcc0));
    pb("cromo",x-0.012,0.79,0.4,x+0.012,0.82,1.4,C3(0xb8bcc0));
  }
  if(iv){
    pb("cromo",1.068,0.05,0.138,1.092,1.95,0.162,C3(0xb8bcc0));
    pb("plas",0.9,0.02,0.135,1.26,0.055,0.165,C3(0x6a6a6e));
    pb("plas",1.065,0.02,-0.03,1.095,0.055,0.33,C3(0x6a6a6e));
    pb("cromo",0.96,1.89,0.142,1.2,1.91,0.158,C3(0xb8bcc0));
    pb("glass",1.12,1.62,0.1,1.2,1.85,0.2,AWHT);
  }
  pcol(0,0,0.95,2.06,0.74);
  }
function fStall(w,d,R){const T=C3(0x7a5a3a),A=C3(pk2(R,[0x2a5aa8,0xa83a2a,0xc87a1a,0x2a8a6a,0x6a3ab8])),W2=C3(0xf0ece4);
  RB("wood",0,0.84,0,w,0.88,d,0.01,T);
  for(const x of [0.05,w-0.05])for(const z of [0.05,d-0.05])TB("wood",[[x,0,z],[x,0.84,z]],
  0.025,cmul(T,0.8),{seg:6});
  RB("wood",0.04,0.25,0.04,w-0.04,0.27,d-0.04,0.005,cmul(T,0.9));
  for(let x=0.06;x<w-0.4;x+=0.48)for(const z of [0.06,0.5]){if(z+0.4>d)continue;
  const c=C3(pk2(R,[0xd83a2a,0xe8b020,0x5a9a3a,0xe86a1a,0x8a2a5a,0x6aa83a]));
    RB("caj",x,0.88,z,x+0.42,1.03,z+0.38,0.006,C3(0xd8c09a),{nb:1,n:1});
    const sd=R()*6;
    SH("plas",7,7,(u,v)=>[x+0.02+u*0.38,1.03+0.065*Math.abs(Math.sin(u*Math.PI*4+sd)*Math.sin(v*Math.PI*3.5+sd))+0.03*Math.sin(u*Math.PI)*Math.sin(v*Math.PI),
    z+0.02+v*0.34],c,{flip:true,cols:V=>V.map(p=>cmul(c,0.62+(p[1]-1.03)*5.5))});
    }
  for(const x of [0.02,w-0.02])for(const z of [0.02,d+0.6])TB("met",[[x,0,z],[x,2.35,z]],0.02,
  C3(0x5a5a5a),{seg:6});
  TB("met",[[0.02,2.35,-0.15],[0.02,2.35,d+0.6]],0.016,C3(0x5a5a5a),{seg:6});
  TB("met",[[w-0.02,2.35,-0.15],[w-0.02,2.35,d+0.6]],0.016,C3(0x5a5a5a),{seg:6});
  SH("fab",22,6,(u,v)=>{
    const x=-0.1+u*(w+0.2),z=-0.2+v*(d+0.98),y=2.38+Math.sin(v*Math.PI)*0.12-v*0.15;
    return [x,y,z];
  },A,{cols:V=>V.map(p=>(((p[0]+0.1)/0.3)|0)%2?W2:A)});
  SH("fab",22,2,(u,v)=>{
    const x=-0.1+u*(w+0.2),z=d+0.78,y=2.23-v*0.2+(v>0.5?Math.abs(Math.sin(u*Math.PI*(w+0.2)/0.3))*0.06:0);
    return [x,y,z];
  },A,{cols:V=>V.map(p=>(((p[0]+0.1)/0.3)|0)%2?W2:A)});
  pcol(0,0,w,d,0.92);
  }
function fGondola(w,R,single){const M=C3(0xe2e2de),G=C3(0x7a7a7a),D=single?0.42:0.6;
  if(single)pb("met",0,0,0,w,1.62,0.02,M);
  else pb("met",0,0,0.27,w,1.62,0.33,M);
  for(const x of [0,w-0.04])pb("met",x,0,0,x+0.04,1.65,D,G);
  pb("dark",0.02,0,0.02,w-0.02,0.1,D-0.02,C3(0x2a2a2a));
  for(const y of [0.1,0.5,0.9,1.3]){
    pb("met",0.04,y,0,w-0.04,y+0.025,D,M);
    pb("plas",0.04,y-0.024,D-0.006,w-0.04,y+0.024,D+0.002,C3(0xf0e8a0));
  }
  for(const y of [0.125,0.525,0.925,1.325])for(const zs of (single?[0]:[0,1])){let x=0.08;
  const typ=R(),zb=single?0.05:zs?0.35:0.04;
  while(x<w-0.22){
    if(R()<0.28){x+=0.24+R()*0.28;continue;} // huecos saqueados post-colapso
    if(typ<0.5){
      const bw=0.2+R()*0.14,bh=0.16+R()*0.14,v=(R()*8)|0,z0=single?0.12:zs?0.37:0.03;
      TBX("lac","caja",x,y,z0,x+bw,y+bh,z0+0.2,C3(0xe8e4dc),[(v%4)/4+0.01,1-((v>>2)+1)/2+0.01,
      (v%4+1)/4-0.01,1-(v>>2)/2-0.01],AWHT,(!single&&!zs)?{t:[2*x+bw,0,0.26],ry:Math.PI}:{});
      x+=bw+0.08;
    }
    else if(typ<0.82){
      const c=C3(pk2(R,[0xd83a2a,0x2a6ab8,0x3a9a4a,0xf0f0e8,0xe8c020]));
      pb("plas",x,y,zb+0.03,x+0.18,y+0.21,zb+0.15,c);
      pb("plas",x+0.03,y+0.21,zb+0.05,x+0.15,y+0.26,zb+0.13,cmul(c,0.9));
      x+=0.28;
    }
    else{
      const c=C3(pk2(R,[0xc8c8cc,0xd83a2a,0x2a5ab8,0xe8b020]));
      pb("cromo",x,y,zb+0.03,x+0.22,y+0.16,zb+0.17,c);
      x+=0.28;
    }
    }}
  pcol(0,0,w,D,1.62);}
function fSeatRow(n,F){const W=C3(0x5a3a26);
for(let i=0;i<n;i++){const x=i*0.55;
pb("fab",x+0.04,0.4,0.06,x+0.51,0.5,0.5,F);
pb("fab",x+0.04,0.42,0.0,x+0.51,0.98,0.1,F);
  pb("wood",x-0.01,0.0,0.04,x+0.04,0.66,0.52,W);
  }pb("wood",n*0.55-0.01,0,0.04,n*0.55+0.04,0.66,0.52,W);
  pcol(0,0,n*0.55,0.55,0.5);
  }
function fCounter(w,d,T){pb("lac",0,0.08,0,w,1.05,d,T);
pb("dark",0.03,0,0.06,w-0.03,0.08,d-0.03,C3(0x1a1a1a));
pb("marmol",-0.03,1.05,-0.04,w+0.03,1.1,d+0.05,C3(0xf0eeea));
  for(let x=0.18;x<w-0.08;x+=0.24)pb("lac",x-0.015,0.12,d-0.002,x+0.015,1.0,d+0.014,cmul(T,1.1));pcol(0,0,w,d,1.1);}
function fBoard(w){pb("cromo",0,0.86,0,w,2.1,0.03,C3(0xb8bcc0));
pb("porc",0.025,0.885,0.02,w-0.025,2.075,0.034,C3(0xf6f8f8));
pb("cromo",0.05,0.84,0,w-0.05,0.87,0.1,C3(0xb8bcc0));}
function fLocker(w){const n=Math.max(1,Math.round(w/0.4)),dw=w/n,C=C3(0x6a7a8a);
pb("met",0,0.06,0,w,1.85,0.48,cmul(C,0.85));
pb("dark",0.02,0,0.03,w-0.02,0.06,0.45,C3(0x222222));
  for(let i=0;i<n;i++){const a=i*dw;
  pb("met",a+0.004,0.08,0.478,a+dw-0.004,1.83,0.492,C);
  pb("dark",a+0.08,1.56,0.49,a+dw-0.08,1.66,0.495,C3(0x2a3038));
    pb("cromo",a+dw-0.07,0.95,0.49,a+dw-0.05,1.1,0.505,C3(0x9aa0a6));
    }pcol(0,0,w,0.5,1.85);
    }
function fArmchair(F,R){const k=R&&R()<0.4?"cuero":"fab";
RB(k,0.04,0.14,0.06,0.76,0.44,0.78,0.05,cmul(F,0.92));
RB(k,0,0.14,0,0.8,0.9,0.22,0.08,F);
for(const x0 of [0,0.62])RB(k,x0,0.14,0.02,x0+0.18,0.62,0.8,0.08,F);
  RB(k,0.18,0.42,0.2,0.62,0.56,0.79,0.06,cmul(F,1.06),{n:2});
  RB(k,0.19,0.5,0.17,0.61,0.86,0.33,0.07,cmul(F,1.06),{n:2,rx:-0.15});
  for(const x of [0.08,0.72])
    for(const z of [0.08,0.72])pb("wood",x-0.022,0,z-0.022,x+0.022,0.14,z+0.022,C3(0x2a1e16));
  pcol(0,0,0.8,0.8,0.5);
  }
function fFloorLamp(lit,R){LT("cromo",0,0,0,[[0,0],[0.14,0],[0.14,0.015],[0.1,0.03],[0,0.03]],
C3(0x2a2a2c),{seg:12});
pb("cromo",-0.012,0.02,-0.012,0.012,1.45,0.012,C3(0x2a2a2c));
  LT(lit?"lamp":"fab",0,1.38,0,[[0.2,0],[0.15,0.26],[0.15,0.26],[0.2,0]],lit?C3(0xffdcaa):C3(0xece4d2),{seg:12});}
function fBench(w,d){
  const T=C3(0x8a6a4a),M=C3(0x2a2a2c);
  for(let i=0;i<3;i++)pb("wood",0,0.42,i*d/3+0.01,w,0.46,(i+1)*d/3-0.01,T);
  for(const x of [0.12,w-0.12]){
    pb("met",x-0.018,0,0.05,x+0.018,0.42,0.09,M);
    pb("met",x-0.018,0,d-0.09,x+0.018,0.42,d-0.05,M);
  }
  pcol(0,0,w,d,0.46);
}
function fSocket(y,sw){
  pb("plas",0,y,0,0.085,y+(sw?0.12:0.085),0.012,C3(0xf2f2ee));
  if(sw)pb("plas",0.022,y+0.03,0.01,0.063,y+0.09,0.018,C3(0xe6e6e2));
  else pb("dark",0.024,y+0.033,0.011,0.061,y+0.052,0.0135,C3(0x3a3a3a));
}
function fDoor(lw,hh,dc,ent){const k=ent?"wood":"lac",pc=cmul(dc,ent?0.9:1.03),HC=C3(0xc8c4bc);
pb(k,0,0.01,-0.02,lw,hh,0.02,dc);
  for(const sz of [-1,1]){for(const [y0,y1] of [[0.14,hh*0.45],[hh*0.45+0.12,hh-0.14]])
    pb(k,0.1,y0,sz>0?0.018:-0.026,lw-0.1,y1,sz>0?0.026:-0.018,pc);
    const z=sz*0.02;
    pb("cromo",lw-0.1,0.94,sz>0?z:z-0.008,lw-0.04,1.06,sz>0?z+0.008:z,HC);
    pb("cromo",lw-0.2,0.985,sz>0?z+0.045:z-0.06,lw-0.06,1.01,sz>0?z+0.06:z-0.045,HC);
    }
  for(const y of [0.25,hh-0.3])pb("cromo",-0.012,y,-0.015,0.01,y+0.1,0.015,C3(0xa8a49a));}
function fDrape(w,h,col,y0){
  y0=y0||0;
  const nu=Math.max(8,Math.ceil(w*16));
  SH("fab",nu,3,(u,v)=>[u*w,y0+v*h,Math.sin(u*w*Math.PI*2/0.3)*0.06*(0.55+0.45*v)],col,{});
}
function fCurtains(w,ys,yt,top,R){const fc=C3(pk2(R,[0xe8e0d0,0xd8ccb4,0x8a9aa8,0x7a5a48,0x5a6470,
0xc8b8a0,0x6a7a6a])),yr=Math.min(top-0.06,yt+0.14),yb=Math.max(0.03,ys-0.14),RC=C3(0x3a3a3a);
  TB("cromo",[[-0.3,yr,0.1],[w+0.3,yr,0.1]],0.012,RC,{seg:8});
  for(const x of [-0.3,w+0.3])SPH("cromo",x,yr,0.1,0.025,RC,2);
  for(const x of [-0.18,w+0.18])TB("cromo",[[x,yr,0],[x,yr,0.1]],0.008,RC,{seg:6});
  const op=Math.min(0.55,0.28+R()*0.22,w*0.3+0.15);
  for(const [p0,p1] of [[-0.26,-0.26+op],[w+0.26-op,w+0.26]]){const pw=p1-p0,nu=Math.max(8,Math.ceil(pw/0.1*5));
    SH("fab",nu,4,(u,v)=>{
      const x=p0+u*pw,fl=1+0.25*(1-v);
      return [p0+pw/2+(x-p0-pw/2)*fl,yb+v*(yr-0.03-yb),0.1+Math.sin(u*pw*Math.PI*2/0.11)*0.028+0.01];
    },fc,{});
    }}
function fSchoolDesk(w,d,T,M){pb("wood",0,0.7,0,w,0.725,d,T);
for(const x of [0.04,w-0.04]){
  pb("met",x-0.012,0,0.048,x+0.012,0.7,0.072,M);
  pb("met",x-0.012,0,d-0.072,x+0.012,0.7,d-0.048,M);
  pb("met",x-0.01,0.02,0.04,x+0.01,0.04,d-0.04,M);
}
  pb("met",0.04,0.56,0.05,w-0.04,0.575,d-0.06,M);pcol(0,0,w,d,0.73);}
function fSchoolChair(P,M){pb("plas",0.02,0.42,0.02,0.42,0.45,0.4,P);
pb("plas",0.03,0.56,-0.02,0.41,0.82,0.015,P);
  for(const x of [0.04,0.38]){
    pb("met",x-0.01,0,0.36,x+0.01,0.42,0.38,M);
    pb("met",x-0.01,0,0.03,x+0.01,0.62,0.05,M);
  }
  }
function fCabinet(w,h,d,col){pb("lac",0,0.04,0,w,h,d,col);
pb("dark",0.02,0,0.02,w-0.02,0.04,d-0.02,C3(0x2a2a2a));
pb("lac",0.015,h*0.62,d-0.002,w-0.015,h-0.015,d+0.01,cmul(col,1.04));
pb("lac",0.015,0.06,d-0.002,w-0.015,h*0.6,d+0.01,cmul(col,1.04));
  for(const y of [h*0.8,h*0.45])pb("cromo",w/2-0.06,y-0.006,d+0.01,w/2+0.06,y+0.006,d+0.025,C3(0xb8bcc0));pcol(0,0,w,d,h);}
