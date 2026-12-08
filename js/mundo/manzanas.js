/* Cyber-Vet · js/mundo/manzanas.js — relleno de manzanas y horizonte.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= ARQ · relleno de manzanas con casas, bloques y edificios reales ================= */
function arqSeed(){return (rng()*1e9)|0;}
function arqRowCasas(a0,a1,face,fix,mix){const span=a1-a0;if(span<9)return;let n=Math.max(1,Math.round(span/11.2));const lw=span/n;
  const rev=face==="n"||face==="w";
  for(let i=0;i<n;i++){const la=a0+i*lw;
    if(mix&&i+1<n&&rng()<0.15&&2*lw>=20.5){const ac=la+lw,bd=9.2,sb=3.2,pos=face==="s"?[ac,fix+sb+bd/2]:face==="n"?[ac,fix-sb-bd/2]:face==="w"?[fix+sb+bd/2,ac]:[fix-sb-bd/2,ac];
      bloque(pos[0],pos[1],face,{nf:rng()<0.5?3:4,seed:arqSeed(),dmg:rng()<0.18});i++;continue;}
    if(lw<8.8)continue;const two=rng()<0.3,dmg=rng()<0.22,D=two?8.6:8.2,W=Math.max(8,Math.min(10.5,lw-rn(1.4,2.6),lw-0.7));
    const ac=la+lw/2+rn(-1,1)*Math.max(0,(lw-W)/2-0.5),before=ac-W/2-la,after=la+lw-(ac+W/2),sb=3;
    const pos=face==="s"?[ac,fix+sb+D/2]:face==="n"?[ac,fix-sb-D/2]:face==="w"?[fix+sb+D/2,ac]:[fix-sb-D/2,ac];
    casa(pos[0],pos[1],face,{W,two,dmg,seed:arqSeed(),lot:{sb,gl:rev?after:before,gr:rev?before:after,side:1}});}}
function fillBlock(x0,x1,z0,z1,q,kind,style){lotSlab(x0,x1,z0,z1,q);const W=x1-x0,D=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2;
  if(W<14||D<14)return;
  if(kind==="blocks"){const alongX=W>=D,L=alongX?W:D,S=alongX?D:W,cen=q===0;
    const bw=cen?24:18.4,bd=cen?14:9.2,gap=cen?4:7,sb=cen?1.2:4,n=Math.max(1,Math.floor((L-6+gap)/(bw+gap))),tot=n*bw+(n-1)*gap;
    const sides=S>=2*(sb+bd)+10?[0,1]:[rng()<0.5?0:1];
    for(const r of sides){const face=alongX?(r?"n":"s"):(r?"e":"w"),off=r?S/2-sb-bd/2:-S/2+sb+bd/2;
      for(let i=0;i<n;i++){const t=-tot/2+bw/2+i*(bw+gap),bx=alongX?cx+t:cx+off,bz=alongX?cz+off:cz+t;
        if(cen)edificio(bx,bz,alongX?bw:bd,alongX?bd:bw,5+Math.floor(rng()*3),face,{fh:2.9,kind:"res",g:"shop",seed:arqSeed(),dmg:rng()<0.15});
        else bloque(bx,bz,face,{nf:rng()<0.5?3:4,seed:arqSeed(),dmg:rng()<0.2});}}
    for(let i=0;i<n-1;i++){if(rng()<0.6){const t=-tot/2+bw+gap/2+i*(bw+gap);tree(alongX?cx+t:cx,alongX?cz:cz+t,rng()<0.3?"dead":"lush");}}
    return;}
  const sw=2.4,LD=15.5,mix=kind==="mix";
  const twoNS=D>=2*(sw+LD)+2,twoEW=W>=2*(sw+LD)+2+9;
  arqRowCasas(x0+sw,x1-sw,"s",z0+sw,mix);if(twoNS)arqRowCasas(x0+sw,x1-sw,"n",z1-sw,mix);
  if(twoEW&&twoNS){const a0=z0+sw+LD+1,a1=z1-sw-LD-1;arqRowCasas(a0,a1,"w",x0+sw,mix);arqRowCasas(a0,a1,"e",x1-sw,mix);}
  const iw=W-2*(sw+LD)-2,id=D-2*(sw+LD)-2;if(iw>6&&id>6&&twoNS){for(let i=0;i<Math.min(5,Math.floor(iw*id/180));i++)tree(cx+rn(-iw/2.4,iw/2.4),cz+rn(-id/2.4,id/2.4),rng()<0.3?"dead":"lush");
    dirt(cx,cz,iw*0.8,id*0.8);}}
/* ---- horizonte: muro invisible + barrio exterior de edificios (solo cáscara) ---- */
function arqRim(){const pad=14;
  for(const [x,z,w,d] of [[(WX0+WX1)/2,WZ0-3,WX1-WX0+12,6],[(WX0+WX1)/2,WZ1+3,WX1-WX0+12,6],[WX0-3,(WZ0+WZ1)/2,6,WZ1-WZ0+12],[WX1+3,(WZ0+WZ1)/2,6,WZ1-WZ0+12]])addBox(x,0,z,w,40,d,"b");
  const row=(a0,a1,fix,ax,face)=>{let a=a0;while(a<a1-20){const w=rn(22,32),d=rn(12,16),c=a+w/2,f=fix+(face==="n"||face==="e"?-1:1)*0;
      const off=d/2,bx=ax?c:(face==="e"?fix-off:fix+off),bz=ax?(face==="n"?fix-off:fix+off):c;
      edificio(bx,bz,ax?w:d,ax?d:w,5+Math.floor(rng()*4),face,{fh:2.7,kind:"res",noDet:1,seed:arqSeed(),occ:0.25,dmg:rng()<0.15});a+=w+rn(3,6);}};
  row(WX0-20,WX1+20,WZ0-pad,true,"n");row(WX0-20,WX1+20,WZ1+pad,true,"s");
  row(WZ0,WZ1,WX0-pad,false,"e");row(WZ0,WZ1,WX1+pad,false,"w");}

