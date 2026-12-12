/* Metrorunners · mundo/muebles-piezas-amueblar.js — continuación de muebles-piezas.js. Script clásico: ámbito global compartido; el orden de carga de index.html importa. */
"use strict";
/* amoblado por tipo de recinto */
function cornerOn(s,w,h,fn){const L=edgeLen(s);return onWall(s,w,w,h,0,fn)||onWall(s,w,w,h,L-w,fn);}
function amueblar(b,li,r,I,R,lit,lite){const t=r.t,WD=C3(pk2(R,APAL.wood)),F=C3(pk2(R,APAL.fab)),
Wd=I.u1-I.u0,Dd=I.v1-I.v0,area=Wd*Dd,SB=sidesByLen(R);
  const plantCorner=(n,h)=>{
    for(let i=0;i<n;i++)for(const s of sidesByLen(R))if(cornerOn(s,0.5,1.3,()=>fPlant(h||1.1,
    R,true,0.25,0,0.25)))break;
  };
  if(t==="liv"||t==="res"){let S=null;
  for(const s of SB){
    S=onWall(s,Math.min(2.1,edgeLen(s)-0.4),0.9,0.86,"c",(w,d)=>fSofa(w,d,F,R));
    if(S)break;
  }
    if(S){const ff=S.f,cu=(ff[0]+ff[2])/2,cv=(ff[1]+ff[3])/2,os=S.s^1,L=edgeLen(os),tw=1.6,
    at=os===0?cu-tw/2-I.u0:os===1?I.u1-cu-tw/2:os===2?I.v1-cv-tw/2:cv-tw/2-I.v0;
      const far=S.s<2?Dd:Wd;if(far>2.6)onWall(os,tw,0.42,0.5,Math.max(0,Math.min(L-tw,at)),(w,d)=>fTV(w,lit,R));
      const k=[0,2,3,1][S.s],T=C3(pk2(R,APAL.wood));
      const pos=S.s===0?[cu-0.5,ff[3]+0.42]:S.s===1?[cu+0.5,ff[1]-0.42]:S.s===2?[ff[2]+0.42,cv+0.5]:[ff[0]-0.42,cv-0.5];
      if(far>2.8){const rp=S.s===0?[cu-1.1,ff[3]+0.05]:S.s===1?[cu+1.1,ff[1]-0.05]:S.s===2?[ff[2]+0.05,
      cv+1.1]:[ff[0]-0.05,cv-1.1];
      PF={ou:rp[0],ov:rp[1],k};
      fRug(2.2,1.6,F,R);
        freeAt(pos[0],pos[1],k,1.0,0.55,(w,d)=>fTable(w,d,0.42,T,T,R));}
      const sw=S.s<2?ff[2]-ff[0]:ff[3]-ff[1],pa=S.at+(sw-1.0)/2;
      if(!RMI.wins[S.s].some(q=>q[1]>pa&&q[0]<pa+1.0)){PF=wallPF(I,S.s,pa);
      fPicture(1.0,0.7,1.3,R);
      }}
    if(area>13){const T=C3(pk2(R,APAL.wood));for(let tr=0;tr<40;tr++){const u=I.u0+0.9+R()*(Wd-1.8-1.4),v=I.v0+0.9+R()*(Dd-1.8-0.85);
      const f=[u-0.6,v-0.6,u+1.4+0.6,v+0.85+0.6];if(!rFree(f))continue;RMI.blk.push(f);PF={ou:u,ov:v,k:0};fTable(1.4,0.85,0.75,T,T,R);
      for(const [x,z,k] of [[0.25,-0.5,0],[0.72,-0.5,0],[1.15,1.35,2],[0.68,1.35,2]]){PF={ou:u+x,ov:v+z,k};fChair(T,F);}break;}}
    onWall(SB[1],Math.min(1.2,Math.max(0.8,edgeLen(SB[1])-1.6)),0.33,1.82,null,(w)=>fShelf(w,R));
    if(area>11)for(const s of sidesByLen(R))if(onWall(s,0.8,0.8,0.9,null,()=>fArmchair(F,R)))break;
    for(const s of sidesByLen(R))if(cornerOn(s,0.4,1.6,()=>{
      const p=pmap(0.2,0.2);
      PF={ou:p[0],ov:p[1],k:PF.k};
      fFloorLamp(lit,R);
    }))break;
    plantCorner(area>16?2:1);return;}
  if(t==="bed"){const dbl=Math.min(Wd,Dd)>=2.85&&!r.kids,bw=dbl?1.5:0.95,DU=C3(pk2(R,[0x8a3a3a,
  0x3a5a7a,0xd8c8a8,0x5a7a5a,0xe8e0d0,0x6a5a8a])),gw=bw+(dbl?0.95:0.5);
    let B=null;
    for(const s of SB){B=onWall(s,gw,2.05,1.0,"c",(w,d)=>{const pf=PF,at=x=>{
      PF=pf;
      const p=pmap(x,0);
      return {ou:p[0],ov:p[1],k:pf.k};
    };
      if(dbl){PF=at(0);
      fNight(lit,WD,R);
      }PF=at(dbl?0.475:0);
      fBed(bw,2.0,WD,DU,R);
      PF=at(dbl?0.475+bw+0.025:bw+0.05);
      fNight(lit,WD,R);
      });if(B)break;}
    if(B){const deep=(B.s<2?Dd:Wd)-0.15,rw=Math.min(gw+0.3,bw+1.2),ra=B.at+(gw-rw)/2,z0=0.9,z1=Math.min(deep,2.6);
      if(z1-z0>0.8){PF=wallPF(I,B.s,ra);const p=pmap(0,z0);PF={ou:p[0],ov:p[1],k:PF.k};fRug(rw,z1-z0,F,R);}
      const pa=B.at+(gw-0.9)/2;if(!RMI.wins[B.s].some(q=>q[1]>pa&&q[0]<pa+0.9)){PF=wallPF(I,B.s,pa);fPicture(0.9,0.6,1.35,R);}}
    const s2=SB[2];
    onWall(s2,Math.min(1.2,Math.max(0.9,edgeLen(s2)-1.2)),0.6,2.05,null,(w)=>fWard(w,WD))||onWall(SB[3],
    1.0,0.6,2.05,null,(w)=>fWard(w,WD));
    if(r.kids||R()<0.4)onWall(SB[1],1.1,0.55,0.75,null,(w,d)=>{
      fDesk(w,d,false,R);
      const pf=PF,p=pmap(0.77,0.95);
      PF={ou:p[0],ov:p[1],k:(pf.k+2)%4};
      fChair(WD,F);
    });
    if(area>10&&R()<0.6)plantCorner(1,0.9);return;}
  if(t==="kit"){let K=null;
  for(const s of SB){
    const L=edgeLen(s);
    for(let l=Math.min(L-0.05,3.4);l>=1.9;l-=0.3){
      const hw=RMI.wins[s].length>0;
      K=onWall(s,l,0.62,0.9,0,(w)=>fKitchen(w,hw,R));
      if(K)break;
    }
    if(K)break;
  }
    if(area>6.5){const T=C3(pk2(R,APAL.wood));
    for(let tr=0;tr<30;tr++){const u=I.u0+0.6+R()*(Wd-1.2-0.8),v=I.v0+0.6+R()*(Dd-1.2-0.7),
    f=[u-0.5,v-0.5,u+0.8+0.5,v+0.7+0.5];
    if(!rFree(f))continue;
    RMI.blk.push(f);
      PF={ou:u,ov:v,k:0};
      fTable(0.8,0.7,0.75,T,T,R);
      PF={ou:u+0.18,ov:v-0.45,k:0};
      fChair(T,null);
      PF={ou:u+0.62,ov:v+1.15,k:2};
      fChair(T,null);
      break;
      }}
    return;}
  if(t==="bat"){for(const s of SB){
    if(onWall(s,0.85,0.85,2.1,0,(w,d)=>fShower(w,d))||onWall(s,0.85,0.85,2.1,edgeLen(s)-0.85,
    (w,d)=>fShower(w,d)))break;
  }
    for(const s of SB)if(onWall(s,0.4,0.66,0.8,null,()=>fToilet()))break;
    for(const s of SB)if(onWall(s,0.5,0.45,1.8,null,()=>fBasin()))break;
    for(const s of sidesByLen(R))if(onWall(s,0.6,0.1,1.3,null,(w)=>fTowel(w,R)))break;
    for(let tr=0;tr<20;tr++){
      const u=I.u0+0.2+R()*(Wd-1.0),v=I.v0+0.2+R()*(Dd-0.8);
      if(rFree([u,v,u+0.7,v+0.45])){
        PF={ou:u,ov:v,k:0};
        RB("fab",0,0,0,0.7,0.012,0.45,0.006,C3(pk2(R,[0xe8e4dc,0x8aa8c8,0x6a8a7a,0xc8a890])),
        {n:1});
        break;
      }
    }
    return;}
  if(t==="ofi"){if(!lite&&area>40){const pod=(u,v)=>{const f=[u-0.3,v-1.15,u+3.1,v+2.55];if(!rFree(f))return false;RMI.blk.push(f);
      for(const [du,dv,k] of [[1.4,0.7,2],[2.8,0.7,2],[0,0.7,0],[1.4,0.7,0]]){
        PF={ou:u+du,ov:v+dv,k};
        fDesk(1.4,0.7,lit&&R()<0.6,R);
        const p=pmap(0.48,0.75);
        PF={ou:p[0],ov:p[1],k};
        fOChair(F);
      }
      return true;
      };
      let np=0;for(let u=I.u0+1.3;u+3.1<I.u1-1.1;u+=4.4)for(let v=I.v0+2.0;v+2.6<I.v1-1.0;v+=4.8)if(np<1&&pod(u,v))np++;}
    const maxD=lite?2:4;
    for(let n=0;n<maxD;n++){
      let ok=false;
      for(const s of SB){
        if(onWall(s,1.4,0.7,0.76,null,(w,d)=>{
          fDesk(w,d,lit&&R()<0.5,R);
          const pf=PF,p=pmap(0.48,0.75);
          PF={ou:p[0],ov:p[1],k:pf.k};
          fOChair(F);
        })){ok=true;
        break;
        }
      }
      if(!ok)break;
    }
    if(!lite)onWall(SB[0],0.9,0.33,1.82,null,(w)=>fShelf(w,R));onWall(SB[1],0.8,0.45,1.1,null,(w,d)=>fCabinet(w,1.1,d,C3(0xd8d8d4)));
    if(!lite&&area>30){const T=C3(0xd8d4cc);
    for(let tr=0;tr<30;tr++){const u=I.u0+1+R()*(Wd-2-2.4),v=I.v0+1+R()*(Dd-2-1.1),f=[u-0.7,
    v-0.7,u+2.4+0.7,v+1.1+0.7];
    if(!rFree(f))continue;
    RMI.blk.push(f);
    PF={ou:u,ov:v,k:0};
    fTable(2.4,1.1,0.74,T,C3(0x3a3a3c));
      for(let x=0.2;x<2.2;x+=0.75){PF={ou:u+x+0.46,ov:v-0.08,k:2};fOChair(F);PF={ou:u+x,ov:v+1.18,k:0};fOChair(F);}break;}
      for(const s of sidesByLen(R))if(onWall(s,2.4,0.1,2.1,null,(w)=>fBoard(w)))break;}
    if(!lite)plantCorner(area>20?2:1);return;}
  if(t==="aula"){let Bd=null;
  for(const s of SB){
    Bd=onWall(s,Math.min(3.6,edgeLen(s)-1),0.1,2.1,"c",(w)=>fBoard(w));
    if(Bd)break;
  }
  if(!Bd)return;
    const s=Bd.s,L=edgeLen(s),deep=s<2?Dd:Wd,T=C3(0xc8a878),M=C3(0x3a3a3c),P=C3(pk2(R,[0x2a5a8a,0x3a6a4a,0x8a3a2a,0x3a3a40]));
    {
      const pf=wallPF(I,s,0);
      PF=pf;
      const p=pmap(Math.max(0.3,Bd.at-1.5)+1.2,1.45);
      freeAt(p[0],p[1],(pf.k+2)%4,1.2,0.6,(w,d)=>fDesk(w,d,false,R));
    }
    const maxR=lite?2:4,stepX=lite?1.75:1.25;
    for(let row=0;row<maxR;row++){const z=2.0+row*1.45;
    if(z+0.9>deep-0.3)break;
    for(let x=0.55;x+0.6<L-0.45;x+=stepX){const pf=wallPF(I,s,0);
    PF=pf;
    const p=pmap(x,z);
      freeAt(p[0],p[1],pf.k,0.6,0.45,(w,d)=>{
        fSchoolDesk(w,d,T,M);
        const q=pmap(0.52,0.85);
        PF={ou:q[0],ov:q[1],k:(PF.k+2)%4};
        fSchoolChair(P,M);
      });
      }}
    return;}
  if(t==="hosp"){
    const maxB=lite?3:5;
    for(let n=0;n<maxB;n++){
      let ok=false;
      for(const s of [0,1,2,3]){
        if(onWall(s,1.9,2.1,1.05,null,(w,d)=>{
          fHospBed(n%2===0);
          const pf=PF,p=pmap(1.45,0);
          PF={ou:p[0],ov:p[1],k:pf.k};
          fCabinet(0.4,0.78,0.42,C3(0xe8eaec));
        })){ok=true;
        break;
        }
      }
      if(!ok)break;
    }
    return;
  }
  if(t==="shop"){const T=C3(pk2(R,APAL.wood));
  for(const s of SB)if(onWall(s,2.0,0.6,1.1,null,(w,d)=>{
    fCounter(w,d,T);
    pb("dark",w-0.55,1.1,0.12,w-0.15,1.16,0.42,C3(0x1a1a1c));
    pb("porc",w-0.5,1.16,0.2,w-0.2,1.34,0.23,C3(0x121214));
  }))break;
    const maxG=lite?2:Math.min(6,Math.max(3,Math.floor(area/50)));
    let ng=0;
    for(let tr=0;tr<28&&ng<maxG;tr++){
      const u=I.u0+1.1+R()*(Wd-2.2-2.4),v=I.v0+1.1+R()*(Dd-2.2-0.6),f=[u-1.1,v-1.1,u+2.4+1.1,
      v+0.6+1.1];
      if(!rFree(f))continue;
      RMI.blk.push(f);
      PF={ou:u,ov:v,k:0};
      fGondola(2.4,R);
      ng++;
    }
    const maxW=lite?2:3;
    for(let n=0;n<maxW;n++){
      let ok=false;
      for(const s of sidesByLen(R))if(onWall(s,1.8,0.42,1.8,null,(w)=>fGondola(w,R,true))){ok=true;
      break;
      }if(!ok)break;
    }
    return;
    }
  if(t==="merc"){
    for(let u=I.u0+2;u+2.4<I.u1-2;u+=4.4)for(let v=I.v0+2.5;v+1.0<I.v1-2;v+=4.2){
      const f=[u-0.2,v-0.3,u+2.6,v+1.9];
      if(!rFree(f))continue;
      RMI.blk.push(f);
      PF={ou:u,ov:v,k:0};
      fStall(2.4,1.0,R);
    }
    return;
  }
  if(t==="teatro"){const st=Math.min(8,Dd*0.25),sw=Math.min(Wd-4,36),su=(I.u0+I.u1)/2-sw/2,
  RC=C3(0x7a1a22),ch=Math.min(9,RMI.lv.ch-0.2);
    alb("wood",su,PY,I.v1-st,su+sw,PY+1.0,I.v1,C3(0x6a4a30));
    acol(su,PY,I.v1-st,su+sw,PY+1.0,I.v1);
    alb("dark",su,PY+0.02,I.v1-st-0.01,su+sw,PY+0.98,I.v1-st,C3(0x1a1416));
    for(const u of [su-0.5,su+sw*0.12,su+sw*0.78,su+sw+0.5-sw*0.1]){PF={ou:u,ov:I.v1-st-0.25,k:0};fDrape(sw*0.1,ch,RC);}
    PF={ou:su-0.5,ov:I.v1-st-0.4,k:0};fDrape(sw+1,1.4,cmul(RC,0.9),ch-1.4);
    const n=Math.floor((sw/2-1.2)/0.55);
    for(let v=I.v1-st-3.2;v>I.v0+3;v-=0.95){
      for(const side of [0,1]){
        const u=side?(I.u0+I.u1)/2+0.6:(I.u0+I.u1)/2-0.6-n*0.55;
        PF={ou:u,ov:v,k:0};
        fSeatRow(n,RC);
      }
    }
    alit(0xffe0b0,(I.u0+I.u1)/2,PY+6,I.v1-st/2,1.0);return;}
  if(t==="lobby"||t==="hall"&&r.big){const T=C3(0x3a3a40);for(const s of SB)if(onWall(s,3.0,0.7,1.1,"c",(w,d)=>fCounter(w,d,T)))break;
    for(let n=0;n<3;n++)for(const s of sidesByLen(R))if(onWall(s,1.8,0.5,0.5,null,(w,d)=>fBench(w,d)))break;plantCorner(2,1.4);return;}
  if(t==="nave"){for(let n=0;n<4;n++)for(const s of SB)if(onWall(s,2.0,0.5,1.85,null,(w)=>fLocker(w)))break;
    for(const s of SB)if(onWall(s,2.4,0.75,0.95,null,(w,d)=>{
      fTable(w,d,0.92,C3(0x6a5a4a),C3(0x3a3a3a));
      RB("met",0.2,0.92,0.15,0.6,1.1,0.45,0.01,C3(0xa83a2a));
      RB("wood",1.2,0.92,0.1,1.9,0.96,0.3,0.004,C3(0xb08a5a),{n:1});
    }))break;
    return;
    }}
