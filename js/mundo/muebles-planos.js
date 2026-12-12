/* Metrorunners · mundo/muebles-planos.js — continuación de muebles.js. Script clásico: ámbito global compartido; el orden de carga de index.html importa. */
"use strict";
/* ---- planos ---- */
function opAdd(b,s,l,a0,a1,y0,y1,t,x){const lv=b.lv[l];b.op.push(Object.assign({s,l,a0,a1,Y0:lv.y+y0,Y1:lv.y+y1,t},x||{}));}
function finishOps(b,R,dmg){for(const o of b.op){o.sd=R()*100;
const ac=(o.a0+o.a1)/2,m=b.tk+0.5,pt=o.s==="f"?[ac,m]:o.s==="b"?[ac,b.D-m]:o.s==="l"?[m,ac]:[b.W-m,
ac],r=roomOf(b,o.l,pt[0],pt[1]);
o.lit=!!(r&&r.lit);
  if(dmg&&(o.t==="w"||o.t==="s"))o.br=R()<0.55?2:1;if(dmg&&o.t[0]==="d")o.open=0.5;}}
function planCasa(W,D,two,R,dmg){const tk=0.2,FH=3.45,CH=3.20,y0=0.15,b={W,D,tk,lv:[],op:[],flights:[],plates:[],rails:[]};
  const occ=!dmg&&R()<0.55,big=W>=9,Wl=big?W-3.0:W,vB=4.4;
  const L0={y:y0,ch:CH,fh:FH,holes:[],blk:two?[[0.1,0.2,1.55,4.3]]:[],rooms:[{t:"liv",u0:0,
  u1:Wl,v0:0,v1:vB},{t:"kit",u0:0,u1:3.0,v0:vB,v1:D},{t:"bat",u0:3.0,u1:4.8,v0:vB,v1:D},{t:"bed",
  u0:4.8,u1:W,v0:vB,v1:D}],
    parts:[{o:"u",at:vB,a0:0,a1:W,doors:[{c:two?2.25:1.5,w:1.35,arch:1},{c:3.9,w:1.15},{c:5.6,
    w:1.15}]},{o:"v",at:3.0,a0:vB,a1:D},{o:"v",at:4.8,a0:vB,a1:D}]};
  if(big){L0.rooms.push({t:"bed",u0:Wl,u1:W,v0:0,v1:vB,kids:1});L0.parts.push({o:"v",at:Wl,a0:0,a1:vB,doors:[{c:3.7,w:1.15}]});}
  b.lv.push(L0);
  const df=two?1.75:1.0,lw0=two?3.3:2.55;
  opAdd(b,"f",0,df,df+1.35,0,2.45,"d",{cano:1,dc:pk2(R,[0x5a3a26,0x3a2a22,0x2a3a4a,0x6a2a22,0x7a6a5a,0x8a8478])});
  opAdd(b,"f",0,lw0,Math.min(Wl-0.5,lw0+2.0),0.75,2.2,"w",{rj:1});if(big)opAdd(b,"f",0,Wl+0.6,W-0.6,0.9,2.2,"w",{rj:1});
  opAdd(b,"b",0,0.8,2.2,1.0,2.2,"w",{rj:1});
  opAdd(b,"b",0,3.5,4.3,1.5,2.15,"w",{rj:1});
  opAdd(b,"b",0,5.3,Math.min(W-0.7,6.9),0.9,2.2,"w",{rj:1});
  if(!two&&R()<0.5)opAdd(b,"l",0,1.4,2.8,0.9,2.2,"w",{rj:1});if(big&&R()<0.6)opAdd(b,"r",0,1.2,2.4,0.9,2.2,"w",{rj:1});
  if(two){b.lv.push({y:y0+FH,ch:CH,fh:FH,holes:[{u0:0.18,u1:1.36,v0:0.98,v1:3.86}],blk:[],
      rooms:[{t:"esc",u0:0,u1:1.45,v0:0,v1:vB},{t:"hall",u0:0,u1:W,v0:vB,v1:5.5},{t:"bed",
      u0:1.45,u1:W,v0:0,v1:vB},{t:"bat",u0:0,u1:2.2,v0:5.5,v1:D},{t:"bed",u0:2.2,u1:W,v0:5.5,
      v1:D,kids:1}],
      parts:[{o:"v",at:1.45,a0:0,a1:vB},{o:"u",at:vB,a0:1.45,a1:W,doors:[{c:2.65,w:1.1}]},{o:"u",
      at:5.5,a0:0,a1:W,doors:[{c:1.05,w:1.05},{c:3.35,w:1.15}]},{o:"v",at:2.2,a0:5.5,a1:D}]});
    opAdd(b,"f",1,0.4,1.15,1.2,2.1,"w");
    opAdd(b,"f",1,(1.45+W)/2-0.9,(1.45+W)/2+0.9,0.9,2.2,"w");
    opAdd(b,"b",1,0.7,1.4,1.5,2.15,"w");
    opAdd(b,"b",1,3.4,Math.min(W-0.7,5.2),0.9,2.2,"w");
    b.flights.push({u0:0.22,u1:1.32,v0:0.5,dir:1,y:y0,n:15,rise:FH/15,run:0.24,thin:false,mat:"stuc",col:0xe6e0d4,cap:1});
    b.rails.push({u:1.34,va:0.5,ya:y0+FH/15,vb:0.5+14*0.24,yb:y0+FH,c:0x3a2a20});b.bands=[y0+FH-0.22];}
  for(const lv of b.lv)for(const r of lv.rooms){r.lit=occ&&R()<0.55;r.pc=r.t==="bat"?0xf4f4f2:pk2(R,APAL.pint);}
  finishOps(b,R,dmg);for(const o of b.op)if(o.cano)o.lit=occ;
  b.wtop=b.top=y0+(b.lv.length-1)*FH+CH+0.2;b.occ=occ;return b;}
function planBloque(nf,R,dmg){const Wa=7.8,Ws=2.8,W=2*Wa+Ws,D=9.2,tk=0.2,FH=3.35,CH=3.10,y0=0.15,
b={W,D,tk,lv:[],op:[],flights:[],plates:[],rails:[],bands:[]};
  const nr=16,rise=FH/nr,run=0.27,fl=(nr/2-1)*run,vE=1.5+fl+1.3;
  for(let i=0;i<nf;i++){const L={y:y0+i*FH,ch:CH,fh:FH,holes:[],blk:[],rooms:[],parts:[]};b.lv.push(L);
    for(const m of [0,1]){const occ=!dmg&&R()<0.62,M=(u0,u1)=>m?[W-u1,W-u0]:[u0,u1],mc=c=>m?W-c:c,
    RM=(t,u0,u1,v0,v1)=>{
      const [a,c]=M(u0,u1);
      L.rooms.push({t,u0:a,u1:c,v0,v1,lit:occ&&R()<0.55,pc:t==="bat"?0xf4f4f2:pk2(R,APAL.pint)});
    };
      RM("liv",0,Wa,0,4.4);RM("kit",0,3.0,4.4,D);RM("bat",3.0,4.8,4.4,D);RM("bed",4.8,Wa,4.4,D);
      L.parts.push({
        o:"u",at:4.4,a0:M(0,Wa)[0],a1:M(0,Wa)[1],doors:[{c:mc(1.5),w:1.35,arch:1},{c:mc(3.9),
        w:1.15},{c:mc(5.6),w:1.15}]
      },{o:"v",at:mc(3.0),a0:4.4,a1:D},{o:"v",at:mc(4.8),a0:4.4,a1:D},{o:"v",at:mc(Wa),a0:0,
      a1:D,doors:[{c:1.05,w:1.35,ent:1}]});
      const A=(a0,a1)=>m?[W-a1,W-a0]:[a0,a1],rj=i===0?{rj:1}:{};
      for(const [a0,a1] of [[1.0,2.8],[4.2,6.6]])opAdd(b,"f",i,...A(a0,a1),0.9,2.2,"w",rj);
      opAdd(b,"b",i,...A(0.8,2.2),1.0,2.2,"w",rj);
      opAdd(b,"b",i,...A(3.5,4.3),1.5,2.15,"w",rj);
      opAdd(b,"b",i,...A(5.2,6.8),0.9,2.2,"w",rj);
      opAdd(b,m?"r":"l",i,1.2,3.0,0.9,2.2,"w",rj);}
    L.rooms.push({t:"esc",u0:Wa,u1:W-Wa,v0:0,v1:vE,nofl:i>0?1:0,pc:0xe8e4dc,lit:i===0});L.parts.push({o:"u",at:vE,a0:Wa,a1:W-Wa});
    opAdd(b,"f",i,Wa+0.1,W-Wa-0.1,0,CH,"o",i>0?{rail:1}:{});
    if(i>0){b.plates.push({u0:Wa+0.05,u1:W-Wa-0.05,v0:0,v1:1.5,y:L.y});b.bands.push(L.y-0.12);}
    if(i<nf-1){const y=L.y;
    b.flights.push({u0:Wa+0.12,u1:Wa+1.32,v0:1.5,dir:1,y,n:nr/2,rise,run,thin:true,mat:"conc"},
    {u0:Wa+1.48,u1:W-Wa-0.12,v0:1.5+fl,dir:-1,y:y+FH/2,n:nr/2,rise,run,thin:true,mat:"conc"});
      b.plates.push({u0:Wa+0.05,u1:W-Wa-0.05,v0:1.5+fl,v1:vE-0.05,y:y+FH/2});
      b.rails.push({u:Wa+1.4,va:1.5,ya:y+rise,vb:1.5+fl,yb:y+FH/2},{u:Wa+1.4,va:1.5+fl,ya:y+FH/2+rise,vb:1.5,yb:y+FH});}}
  finishOps(b,R,dmg);b.top=y0+(nf-1)*FH+CH+0.25;b.wtop=b.top+0.6;b.tanks=[[Wa/2,D/2],[W-Wa/2,D/2]];return b;}
function planEdif(W,D,nf,o,R){const tk=0.3,FH=o.fh||3.8,CH=FH-0.45,y0=0.15,kind=o.kind||"ofi",
b={W,D,tk,lv:[],op:[],flights:[],plates:[],rails:[],pil:[],bands:[]};
  const pocc=o.dmg?0:(o.occ!=null?o.occ:0.4),hasSt=nf>1&&D>=12,SW=hasSt?3.8:0,cv0=hasSt?D/2-1.35:0,
  cv1=hasSt?D/2+1.35:0,uS=SW,defMod=W>64?14.5:W>40?10.5:7.2,n=Math.max(1,Math.round((W-uS)/(o.mod||defMod))),mw=(W-uS)/n;
  const nr=Math.round(FH/0.17/2)*2,rise=FH/nr,nh=nr/2,run=0.28,fl=(nh-1)*run,vMid=cv1+fl,vE=Math.min(D-tk,
  vMid+1.45),back=hasSt&&D-tk-vE>1.2;
  const lit=()=>R()<pocc,pc=()=>pk2(R,APAL.pint),A=new Set([0,W]);
  for(let i=0;i<nf;i++){const L={y:y0+i*FH,ch:CH,fh:FH,holes:[],blk:[],rooms:[],parts:[]},kt=i===0&&o.g?o.g:kind;b.lv.push(L);
    if(!hasSt){L.rooms.push({t:kt,u0:0,u1:W,v0:0,v1:D,big:1,lit:lit(),pc:pc(),ch:CH});
      const nb=Math.max(1,Math.round(W/6)),bw=W/nb,tall=FH>5.5,nd=Math.max(1,Math.round(W/16));
      for(let j=0;j<nb;j++){const a=j*bw;A.add(a);const door=i===0&&(j===Math.floor(nb/2)||(nd>1&&j%Math.ceil(nb/nd)===0&&j>0));
        if(door)opAdd(b,"f",i,a+bw/2-1.1,a+bw/2+1.1,0,Math.min(CH-0.3,3.0),o.garage?"g":"d2",{cano:o.garage?0:1});
        else opAdd(b,"f",i,a+bw/2-Math.min(1.4,bw/2-0.6),a+bw/2+Math.min(1.4,bw/2-0.6),tall?FH*0.5:0.9,
        CH-0.45,"w",i===0&&!tall?{rj:1}:{});
        opAdd(b,"b",i,a+bw/2-Math.min(1.2,bw/2-0.6),a+bw/2+Math.min(1.2,bw/2-0.6),tall?FH*0.5:1.0,CH-0.45,"w");}
      const ns=Math.max(1,Math.round(D/6)),bs=D/ns;
      for(let j=0;j<ns;j++)
        for(const s of "lr")opAdd(b,s,i,j*bs+bs/2-Math.min(1.2,bs/2-0.6),j*bs+bs/2+Math.min(1.2,
      bs/2-0.6),tall?FH*0.5:1.0,CH-0.45,"w");
      if(W>16&&D>16&&i===0){
        b.colsG=[];
        const cx=Math.max(1,Math.round(W/7.2)),cz=Math.max(1,Math.round(D/7.2));
        for(let x=1;x<cx;x++)for(let z=1;z<cz;z++)b.colsG.push([x*W/cx,z*D/cz]);
      }
      continue;}
    L.rooms.push({t:"esc",u0:0,u1:SW,v0:0,v1:vE,nofl:i>0?1:0,lit:R()<0.5,pc:0xe8e4dc});
    if(back){
      L.rooms.push({t:kind==="shop"?"ofi":kind,u0:0,u1:SW,v0:vE,v1:D,lit:lit(),pc:pc()});
      L.parts.push({o:"u",at:vE,a0:0,a1:SW},{o:"v",at:SW,a0:vE,a1:D,doors:[{c:(vE+D)/2,w:1.15,h:2.3}]});
    }
    L.parts.push({o:"v",at:SW,a0:0,a1:back?vE:D,doors:[{c:(cv0+cv1)/2,w:2.2,arch:1,h:2.5}]});
    L.rooms.push({t:"hall",u0:uS,u1:W,v0:cv0,v1:cv1,lit:R()<0.6,pc:0xeae6de});
    const fd=[],bd=[];
    for(let j=0;j<n;j++){const u0=uS+j*mw,u1=u0+mw,kb=kt==="shop"?"ofi":kt;
    L.rooms.push({t:kt,u0,u1,v0:0,v1:cv0,lit:lit(),pc:pc()},{t:kb,u0,u1,v0:cv1,v1:D,lit:lit(),
    pc:pc()});
      fd.push({c:u0+1.1,w:1.15,h:2.3});bd.push({c:u0+1.1,w:1.15,h:2.3});
      if(j>0){
        if(!(i===0&&kt==="shop"&&j%2===1))L.parts.push({o:"v",at:u0,a0:0,a1:cv0});
        L.parts.push({o:"v",at:u0,a0:cv1,a1:D});
      }
      const nb=Math.max(1,Math.round(mw/3.6)),bw=mw/nb;
      for(let k=0;k<nb;k++){const a=u0+k*bw,ww=Math.min(2.2,bw-1.2);A.add(a);
        if(i===0&&kt==="shop"){
          if(k===0)opAdd(b,"f",i,a+0.45,a+2.15,0,2.55,"d2",{});
          else opAdd(b,"f",i,a+0.4,a+bw-0.4,0.45,CH-0.5,"s",{});
        }
        else opAdd(b,"f",i,a+bw/2-ww/2,a+bw/2+ww/2,0.9,CH-0.45,"w",i===0?{rj:1}:{});
        opAdd(b,"b",i,a+bw/2-ww/2,a+bw/2+ww/2,0.9,CH-0.45,"w",i===0?{rj:1}:{});}
      if(i===0&&kt==="shop"&&nb===1)opAdd(b,"f",i,u0+2.4,u1-0.4,0.45,CH-0.5,"s",{});}
    A.add(uS);L.parts.push({o:"u",at:cv0,a0:uS,a1:W,doors:fd},{o:"u",at:cv1,a0:uS,a1:W,doors:bd});
    for(const [v0,v1] of [[0,cv0],[cv1,D]]){
      const ns=Math.max(1,Math.round((v1-v0)/3.6)),bs=(v1-v0)/ns;
      for(let k=0;k<ns;k++){
        const ww=Math.min(2.0,bs-1.2);
        if(ww>0.7)opAdd(b,"r",i,v0+k*bs+bs/2-ww/2,v0+k*bs+bs/2+ww/2,0.9,CH-0.45,"w",i===0?{rj:1}:{});
      }
    }
    if(cv0>2.2)opAdd(b,"l",i,0.7,cv0-0.5,0.9,CH-0.45,"w",i===0?{rj:1}:{});
    if(i===0)opAdd(b,"f",i,0.7,SW-0.7,0,2.55,"d2",{cano:1});else opAdd(b,"f",i,0.9,SW-0.9,0.9,CH-0.45,"w");
    if(i>0){b.plates.push({u0:tk,u1:SW-0.05,v0:tk,v1:cv1,y:L.y});b.bands.push(L.y-0.3);}
    if(i<nf-1){const y=L.y;
    b.flights.push({u0:tk+0.08,u1:tk+1.52,v0:cv1,dir:1,y,n:nh,rise,run,thin:true,mat:"conc"},
    {u0:tk+1.78,u1:SW-0.12,v0:vMid,dir:-1,y:y+FH/2,n:nh,rise,run,thin:true,mat:"conc"});
      b.plates.push({u0:tk,u1:SW-0.05,v0:vMid,v1:vE-0.05,y:y+FH/2});
      b.rails.push({u:tk+1.65,va:cv1,ya:y+rise,vb:vMid,yb:y+FH/2},{u:tk+1.65,va:vMid,ya:y+FH/2+rise,vb:cv1,yb:y+FH});}}
  finishOps(b,R,o.dmg);b.top=y0+(nf-1)*FH+CH+0.35;b.wtop=b.top+(o.roof==="none"?0:1.0);
  if(o.deco!==false){for(const a of A)for(const s of "fb")b.pil.push([s,a]);}
  if(hasSt)b.pent=[0,cv0,SW,vE];b.tanks=W>20&&o.roof!=="none"?[[W*0.7,D*0.35]]:null;return b;}
