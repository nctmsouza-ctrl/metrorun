/* Cyber-Vet · js/mundo/calles.js — iluminación y mobiliario de las calles de Maipú (faroles con brazo, charcos de luz,
   paraderos, basureros, bancas, grifos, tambores con fuego, postes con cables, semáforos, alcantarillas con vapor, basura).
   Todo va a los lotes estáticos de ciudad.js (box/strip/glowAt/quad): no agrega mallas ni luces dinámicas nuevas,
   solo fuentes en LS que updLights ya reparte entre sus 6 PointLight.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa.
   Se llama desde maipu.js (después de roadLamps) porque usa MR, onMR, onDG y rbox. */
"use strict";
// charco de luz: cuadro horizontal aditivo con el degradado radial de glowTex
function poolAt(col,x,y,z,rx,rz,op){const k="x|"+col+"|"+(Math.round(op*10)/10);rz=rz||rx;quad(k,[x-rx,y,z+rz],[x+rx,y,z+rz],[x+rx,y,z-rz],[x-rx,y,z-rz],0,1,0,1,1);}
// cono de luz tenue: dos trapecios cruzados (arriba angosto, abajo ancho)
function coneAt(col,x,y,z,r0,r1,op){const k="x|"+col+"|"+(Math.round(op*10)/10),y0=0.2;
  quad(k,[x-r1,y0,z],[x+r1,y0,z],[x+r0,y,z],[x-r0,y,z],0,0,1,1,1);quad(k,[x,y0,z-r1],[x,y0,z+r1],[x,y,z+r0],[x,y,z-r0],1,0,0,1,1);}
// farol de calle: poste, brazo sobre la calzada, cabezal con lente, cono, charco y reflejo alargado en el asfalto mojado
function streetLamp(px,pz,col,hz,dir){const h=6.6,arm=2.3,ax=hz?0:dir*arm,az=hz?dir*arm:0,lx=px+ax,lz=pz+az;
  strip(px,0,pz,0.22,h,0.22,0x1c1438);strip(px,0,pz,0.42,0.5,0.42,0x141020);
  strip(px+ax/2,h,pz+az/2,hz?0.13:arm,0.13,hz?arm:0.13,0x1c1438);
  strip(lx,h-0.24,lz,hz?0.95:0.5,0.24,hz?0.5:0.95,0x100c18);strip(lx,h-0.28,lz,hz?0.75:0.34,0.05,hz?0.34:0.75,col);
  glowAt(col,lx,h-0.3,lz,3,2,0.5);coneAt(col,lx,h-0.35,lz,0.35,3.4,0.1);
  poolAt(col,lx,0.06,lz,6.5,6.5,0.4);poolAt(col,lx,0.065,lz,2.4,2.4,0.3);
  poolAt(col,lx+(hz?0:dir*2.5),0.07,lz+(hz?dir*2.5:0),hz?0.9:5,hz?5:0.9,0.2); // reflejo en el agua, a lo largo de la calle
  lightAt(col,lx,h-0.7,lz,0.6);addBox(px,0,pz,0.42,h,0.42,"l");}

function streetDress(){
  /* ---- grilla local de ocupación (cajas altas ya puestas + lo que pongamos acá) ---- */
  const G=new Map(),C=12,K=(i,j)=>i*100003+j;
  const mark=b=>{for(let i=Math.floor(b.x0/C);i<=Math.floor(b.x1/C);i++)for(let j=Math.floor(b.z0/C);j<=Math.floor(b.z1/C);j++){const k=K(i,j);let a=G.get(k);if(!a)G.set(k,a=[]);a.push(b);}};
  for(const b of boxes)if(b.y1>0.35&&b.tag!=="f")mark(b);
  const free=(x0,x1,z0,z1)=>{for(let i=Math.floor(x0/C);i<=Math.floor(x1/C);i++)for(let j=Math.floor(z0/C);j<=Math.floor(z1/C);j++){const a=G.get(K(i,j));if(a)for(const b of a)if(b.x1>x0&&b.x0<x1&&b.z1>z0&&b.z0<z1)return false;}return true;};
  const take=(x0,x1,z0,z1)=>mark({x0,x1,z0,z1});
  const nearCross=(x,z,r)=>onMR(x,z,r)||onDG(x,z,4)||(r.ax==="x"?onMR(x-7,z,r)||onMR(x+7,z,r):onMR(x,z-7,r)||onMR(x,z+7,r));
  const NEON=[0xff2bd6,0x22e8ff,0xffd23f,0x8a5cff,0x5dff8a];
  const fireAt=(x,y,z)=>{glowAt(0xff5a10,x,y+0.55,z,1.1,1.5,0.5);glowAt(0xffb030,x,y+0.3,z,0.55,0.7,0.6);poolAt(0xff7a20,x,0.18,z,4.5,4.5,0.3);
    lightAt(0xff8a30,x,y+2,z,0.35);LS[LS.length-1].fire=true;};

  for(const r of MR){const hz=r.ax==="x";
    for(const side of [0,1]){const dir=side?-1:1,curb=side?r.a1:r.a0;
      // (t, off): t a lo largo de la calle; off = metros desde la solera hacia la vereda
      const W=(t,off)=>hz?[t,curb-dir*off]:[curb-dir*off,t];
      const R=(t,off,la,ac)=>{const [x,z]=W(t,off);return hz?[x-la/2,x+la/2,z-ac/2,z+ac/2]:[x-ac/2,x+ac/2,z-la/2,z+la/2];};
      const B=(t,off,y,la,h,ac,key,coll)=>{const [x,z]=W(t,off);box(x,y,z,hz?la:ac,h,hz?ac:la,key,key,!!coll);};
      const S=(t,off,y,la,h,ac,col)=>{const [x,z]=W(t,off);strip(x,y,z,hz?la:ac,h,hz?ac:la,col);};
      const ok=(t,off,la,ac)=>{const f=R(t,off,la+0.3,ac+0.3);if(!free(f[0],f[1],f[2],f[3]))return false;take(f[0],f[1],f[2],f[3]);return true;};
      const Y=0.15; // altura de la vereda (lotSlab)

      /* ---- postes de luz eléctrica con cables colgando (solo un lado) ---- */
      if(side===0){let prev=null;
        for(let t=r.s0+12;t<r.s1-12;t+=rn(30,38)){const [x,z]=W(t,0.45);if(nearCross(x,z,r)||Math.hypot(x,z)<36||!ok(t,0.45,0.4,0.4)){prev=null;continue;}
          const ph=8.6;S(t,0.45,0,0.3,ph,0.3,0x2a2018);S(t,0.45,ph-0.9,0.16,0.12,1.9,0x2a2018);
          if(rng()<0.25){S(t,0.85,ph-2.6,0.6,0.9,0.6,0x3a4048);S(t,0.85,ph-2.65,0.64,0.06,0.64,0x1a1c20);}
          addBox(x,0,z,0.35,ph,0.35,"l");
          if(prev)for(const w of [-0.8,0,0.8]){const [ax_,az_]=W(prev,0.45+w),[bx_,bz_]=W(t,0.45+w),y=ph-0.85,n=7;
            for(let i=0;i<n;i++){const u0=i/n,u1=(i+1)/n,s0=4*u0*(1-u0)*0.9,s1=4*u1*(1-u1)*0.9;
              const p0=[ax_+(bx_-ax_)*u0,y-s0,az_+(bz_-az_)*u0],p1=[ax_+(bx_-ax_)*u1,y-s1,az_+(bz_-az_)*u1];
              quad("e|0x08080c",[p0[0],p0[1]-0.03,p0[2]],[p1[0],p1[1]-0.03,p1[2]],[p1[0],p1[1]+0.03,p1[2]],[p0[0],p0[1]+0.03,p0[2]],0,0,1,1,1);
              quad("e|0x08080c",[p1[0],p1[1]-0.03,p1[2]],[p0[0],p0[1]-0.03,p0[2]],[p0[0],p0[1]+0.03,p0[2]],[p1[0],p1[1]+0.03,p1[2]],0,0,-1,1,1);}}
          prev=t;}}

      /* ---- mobiliario y basura a lo largo de la vereda ---- */
      let nextStop=r.s0+rn(50,130);
      for(let t=r.s0+9;t<r.s1-9;t+=rn(8,15)){const [x,z]=W(t,1);if(nearCross(x,z,r)||Math.hypot(x,z)<34)continue;
        if(t>nextStop){ // paradero: techo, postes, panel publicitario luminoso, banca
          if(ok(t,1.4,3.8,1.6)){const ad=pk(NEON);
            S(t-1.7,1.9,Y,0.1,2.45,0.1,0x2a2e38);S(t+1.7,1.9,Y,0.1,2.45,0.1,0x2a2e38);
            B(t,1.3,Y+2.45,3.9,0.1,1.7,"r|"+hx(0x30343e));S(t,0.5,Y+2.4,3.9,0.06,0.06,ad);
            B(t-0.4,2,Y+0.3,2.6,2,0.06,"r|"+hx(0x1a2430),true);
            S(t+1.15,2,Y+0.5,1.1,1.7,0.08,dimc(ad,0.75));const [gx,gz]=W(t+1.15,1.6);glowAt(ad,gx,Y+1.35,gz,2.2,2.6,0.4);
            B(t-0.4,1.6,Y+0.42,2.2,0.07,0.45,"r|"+hx(0x4a4e58));poolAt(ad,gx,0.18,gz,3,3,0.2);lightAt(ad,gx,Y+1.8,gz,0.45);}
          nextStop=t+rn(110,190);continue;}
        const k=rng();
        if(k<0.2){if(!ok(t,0.8,1.2,0.8))continue; // basurero + bolsas
          B(t,0.8,Y,0.6,0.85,0.6,"r|"+hx(pk([0x1e3a2a,0x2a2e3a,0x3a2a1e])),true);B(t,0.8,Y+0.85,0.66,0.06,0.66,"r|"+hx(0x14161a));
          for(let i=rng()*3|0;i>=0;i--){const [bx,bz]=W(t+rn(-0.9,0.9),rn(0.3,1.3));rbox(bx,Y,bz,rn(0.4,0.6),rn(0.3,0.45),rn(0.4,0.55),rng()*3,"r|"+hx(pk([0x0c0c10,0x16181c,0x1a2a1a])),null,false);}}
        else if(k<0.32){if(!ok(t,1.1,1.9,0.6))continue; // banca mirando a la calle
          B(t,1.1,Y+0.42,1.8,0.07,0.48,"r|"+hx(0x5a4030),true);B(t,1.35,Y+0.5,1.8,0.45,0.06,"r|"+hx(0x5a4030));
          for(const s of [-0.75,0.75])B(t+s,1.1,Y,0.08,0.42,0.42,"r|"+hx(0x22242a));}
        else if(k<0.4){if(!ok(t,0.5,0.4,0.4))continue; // grifo
          B(t,0.5,Y,0.28,0.6,0.28,"r|"+hx(0x9a1c18),true);B(t,0.5,Y+0.6,0.2,0.12,0.2,"r|"+hx(0xc0a020));B(t,0.5,Y+0.35,0.46,0.1,0.12,"r|"+hx(0x9a1c18));}
        else if(k<0.48){if(!ok(t,1.2,0.8,0.8))continue; // tambor con fuego
          const [fx,fz]=W(t,1.2);B(t,1.2,Y,0.6,0.9,0.6,"r|"+hx(0x4a2a18),true);S(t,1.2,Y+0.88,0.5,0.04,0.5,0xff6a10);fireAt(fx,Y+0.9,fz);}
        else if(k<0.62){if(!ok(t,1.4,2.4,1.6))continue; // basura: cajas, colchón, neumáticos
          for(let i=2+rng()*4|0;i>0;i--){const [bx,bz]=W(t+rn(-1.1,1.1),rn(0.7,2.1)),s=rn(0.35,0.7);rbox(bx,Y,bz,s,s*rn(0.6,1),s*rn(0.8,1.2),rng()*3,"r|"+hx(pk([0x6a5030,0x5a4428,0x4a3a2a])),null,false);}
          if(rng()<0.4){const [mx,mz]=W(t+rn(-0.5,0.5),1.4);rbox(mx,Y,mz,1.9,0.18,1,rng()*3,"r|"+hx(pk([0x7a7a80,0x8a8070,0x6a6a78])),null,false);}
          if(rng()<0.5){const [nx,nz]=W(t+rn(-1,1),rn(0.6,1.8));rbox(nx,Y,nz,0.7,0.24,0.7,rng()*3,"r|"+hx(0x101012),null,false);}}
        else if(k<0.66){if(!ok(t,1,1.6,1.6))continue; // quiosco cerrado con letrero de neón
          const q=pk(NEON);B(t,1.2,Y,1.9,2.3,1.6,"r|"+hx(0x2a3040),true);B(t,1.2,Y+2.3,2.2,0.1,1.9,"r|"+hx(0x1a1e28));
          S(t,0.38,Y+0.5,1.6,1.5,0.04,0x3a3e48);S(t,0.36,Y+2.05,1.7,0.16,0.04,q);const [qx,qz]=W(t,0.2);glowAt(q,qx,Y+2.1,qz,2.6,1,0.4);}}

      /* ---- alcantarillas (algunas con vapor) y charcos oscuros en la calzada ---- */
      for(let t=r.s0+20;t<r.s1-20;t+=rn(30,55)){const o=rn(1.8,r.w/2-1.6),[x,z]=W(t,-o);if(onMR(x,z,r)||onDG(x,z,3))continue;
        topq(x,0.036,z,1.1,1.1,"r|"+hx(0x141518));topq(x,0.04,z,0.8,0.8,"r|"+hx(0x24262c));
        if(rng()<0.35){glowAt(0x9fb0c0,x,1.3,z,2.2,3,0.1);glowAt(0x9fb0c0,x,2.4,z,3.2,2.6,0.1);}}
      for(let t=r.s0+10;t<r.s1-10;t+=rn(12,26)){const o=rn(0.6,r.w/2-0.6),[x,z]=W(t,-o);if(onMR(x,z,r)||onDG(x,z,3))continue;
        rbox(x,0.025,z,rn(1.5,4),0.01,rn(0.8,2),rng()*3,"e|"+hx(pk([0x0a1018,0x0c121c,0x0e1420])),null,false);}}}

  /* ---- semáforos en las esquinas de cada cruce de avenidas ---- */
  const SEM=[0xff2a2a,0xffb020,0x30ff70];
  for(const h of MR.filter(r=>r.ax==="x"))for(const v of MR.filter(r=>r.ax==="z")){if(v.c<h.s0||v.c>h.s1||h.c<v.s0||h.c>v.s1)continue;
    for(const [sx,sz] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const x=sx<0?v.a0-1.3:v.a1+1.3,z=sz<0?h.a0-1.3:h.a1+1.3;
      if(onDG(x,z,1)||!free(x-0.3,x+0.3,z-0.3,z+0.3))continue;take(x-0.3,x+0.3,z-0.3,z+0.3);
      strip(x,0,z,0.18,4.4,0.18,0x1a1e26);strip(x,3.2,z,0.42,1.2,0.42,0x101418);addBox(x,0,z,0.3,4.4,0.3,"l");
      const on=rng()<0.15?-1:rng()*3|0;
      for(let i=0;i<3;i++){const yy=4.1-i*0.38;strip(x,yy,z,0.46,0.22,0.46,i===on?SEM[i]:0x1a1a1e);if(i===on){glowAt(SEM[i],x,yy+0.1,z,1.6,1.6,0.5);poolAt(SEM[i],x,0.18,z,2.2,2.2,0.2);}}}}
}
