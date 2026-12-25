/* Metrorunners · js/mundo/maipu-piscina-camarines.js — edificios de la piscina municipal (maipu-piscina.js): camarines de ladrillo blanco con
   salón arriba y escala celeste (foto de 2023), y el pabellón de listones negros (foto de 2025). Interiores estimados. Script clásico. */
"use strict";
const CM={X:220,Z:-251.9,W:29.4,L:11.8,Y:0.2,H:3.2,P2:3.45,T:6.5,D:{n:[[2,3.3],[13.7,15]],s:[[24.8,26.6]]}};
// ventana corrida con barrotes por fuera
function cmVent(s,c,v,R){const e=s==="e"||s==="s"?1:-1,hz=s==="n"||s==="s",n=Math.round((v[1]-v[0])/0.24);if(R()>0.3)orCara("glass",s,c-e*0.14,...v,BC.vidrio);for(let i=0;i<=n;i++){const t=lerp(v[0],v[1],i/n);aseg("met",orPt(s,c-e*0.06,t,v[2]),orPt(s,c-e*0.06,t,v[3]),0.022,BC.grisO);}if(hz)orCol(v[0],Math.min(c,c-e*0.2),v[1],Math.max(c,c-e*0.2),v[2],v[3]);else orCol(Math.min(c,c-e*0.2),v[0],Math.max(c,c-e*0.2),v[1],v[2],v[3]);}
function camarinesConstruir(){orEdificio({id:332,x:CM.X,z:CM.Z,ang:0,W:CM.W,L:CM.L,alto:7,kind:"ofi",dia:()=>0.6,fuera:cmFuera,lejos(){},dentro:cmDentro,
  botin:[{id:"pi-casilleros",rotulo:"CASILLERO",a:11.4,b:10.9,y:CM.Y,tabla:"civilian"},{id:"pi-botiquin",rotulo:"PRIMEROS AUXILIOS",a:28.3,b:1.2,y:CM.Y,tabla:"medical"},{id:"pi-salon",rotulo:"BAR DEL SALÓN",a:27.9,b:9.9,y:CM.P2,tabla:"civilian"}]});}
function cmFuera(){const {W,L,Y,H,P2,T,D}=CM,C=PIC,R=aRand(332),g=0.25,V1={n:[[4.6,7.6],[8.4,11.4]],s:[[1.2,2.5],[3.4,4.7],[5.6,8.4],[9.3,12.1],[13,15.8]],w:[[1.6,5],[6.4,10]],e:[[1.6,4.6],[7,10]]},V2={n:[[1,5],[5.6,10.2],[15.6,20],[21,27.6]],s:[[1,7.6],[8.9,10.5],[12.6,14.2],[18.6,23.4],[24,28.8]],w:[[1.2,5.4],[6.4,10.6]],e:[[1.2,5.4],[6.4,10.6]]};
  orBC("conc",0,0,W,L,0,Y,BC.gris);
  for(const [s,c,t0,t1] of [["n",0,0,W],["s",L,0,W],["w",0,g,L-g],["e",W,g,L-g]]){const v1=V1[s].map(v=>[...v,1.75,2.6]),v2=V2[s].map(v=>[...v,P2+0.95,T-0.5]),d=(D[s]||[]).map(v=>[...v,Y,2.45]);orMuro("stuc",s,c,t0,t1,Y,H+0.1,[...v1,...d],C.blanco,g);orMuro("stuc",s,c,t0,t1,H+0.1,T,[...v2,...(s==="n"?[[11.4,12.6,P2,P2+2.1]]:[])],C.blanco,g);
    for(const v of v1)cmVent(s,c,v,R);const e=s==="e"||s==="s"?1:-1;for(const v of v2){const n=Math.round((v[1]-v[0])/1.1);for(let i=0;i<n;i++){const a=lerp(v[0],v[1],i/n),b=lerp(v[0],v[1],(i+1)/n);if(R()>0.35)orCara("glass",s,c-e*0.12,a,b,v[2],v[3],BC.vidrio);aseg("met",orPt(s,c-e*0.12,a,v[2]),orPt(s,c-e*0.12,a,v[3]),0.06,C.blanco);}const hz=s==="n"||s==="s";if(hz)orCol(v[0],Math.min(c,c-e*0.2),v[1],Math.max(c,c-e*0.2),v[2],v[3]);else orCol(Math.min(c,c-e*0.2),v[0],Math.max(c,c-e*0.2),v[1],v[2],v[3]);}
    for(let t=t0+3.6;t<t1-0.4;t+=3.7)if(!d.some(v=>t>v[0]-0.4&&t<v[1]+0.3)&&!v1.some(v=>t>v[0]-0.2&&t<v[1]+0.1)&&!v2.some(v=>t>v[0]-0.2&&t<v[1]+0.1)){if(s==="n"||s==="s")orB("conc",t,c+(e>0?0:-0.08),t+0.22,c+(e>0?0.08:0),Y,T-0.1,C.blanco);}}
  cmRojo(R);
  // techo de planchas con alero y canaleta
  orBC("zinc",-0.5,-0.7,W+0.5,L+0.5,T,T+0.12,C3(0xb4b8b8));orB("met",-0.5,-0.82,W+0.5,-0.7,T-0.05,T+0.12,C.blanco);orPlano("pint",g,g,W-g,L-g,T-0.01,false,C3(0x9a988c));
  // escala celeste por el norte, descanso y balcón
  orEn(4,-0.12,-Math.PI/2,0,()=>orTramo(0,0,1.4,6.8,"s",0.15,P2,18,C3(0x8c8a80),[1.36]));orBC("conc",10.8,-1.5,13.2,0,P2-0.2,P2,C3(0x8c8a80));orBaranda(10.84,-1.48,13.16,-1.48,P2,C.celeste);orBaranda(13.16,-1.48,13.16,-0.06,P2,C.celeste);orBC("met",13,-1.42,13.12,-1.3,0.15,P2-0.2,C.celeste);
  // hojas de las puertas, abiertas del todo: a medio abrir, su choque (una caja recta) dejaba pasar apenas de lado
  for(const [a,q] of [[2.04,1.45],[13.74,1.45]])orEn(a,0.28,q,0,()=>{orB("met",0,0,1.1,0.05,Y+0.01,2.4,C.celeste);orCol(0,0,1.1,0.05,Y,2.4);});orB("met",9.4,-0.06,9.5,-0.02,1.2,1.6,BC.grisO);}
// cara sur, como en la calle: fila baja de ventanas chicas y, al oriente, el cuerpo de pilares rojos con balcón techado
function cmRojo(R){const {W,L,Y,H,P2,T}=CM,V=C3(0x8a2a2c),z=L+1.7;for(const a of [1.2,3.4,5.8,9.5,13.2]){orB("dark",a,L+0.002,a+1.3,L+0.012,0.5,1.05,BC.negro);for(let i=0;i<=5;i++)orB("met",a+i*0.25,L+0.012,a+i*0.25+0.025,L+0.03,0.5,1.05,BC.grisO);}
  orCara("stuc","s",L+0.016,18.1,24.75,Y,H,V);orCara("stuc","s",L+0.016,26.65,W,Y,H,V);orCara("stuc","s",L+0.016,24.75,26.65,2.5,H,V);
  for(const a of [18.1,23.7,W-0.22])orBC("met",a,z-0.2,a+0.2,z,0.15,P2-0.2,V);orBC("conc",18,L,W,z,P2-0.2,P2,C3(0x8c8a80));orB("met",18,z,W,z+0.04,P2-0.24,P2+0.04,V);
  orBaranda(18.04,z-0.04,W-0.04,z-0.04,P2,V);orBaranda(18.04,L+0.06,18.04,z-0.08,P2,V);orBaranda(W-0.04,L+0.06,W-0.04,z-0.08,P2,V);for(const a of [18.1,23.7,W-0.22])orB("met",a,z-0.2,a+0.14,z-0.06,P2,T-0.02,V);
  orBC("zinc",17.6,L+0.5,W+0.5,z+0.5,T,T+0.1,C3(0xb4b8b8));for(let a=18.3;a<W-0.5;a+=1.1)if(R()>0.3)orB("lac",a,z-0.16,a+0.98,z-0.14,T-0.95,T-0.05,C3(0x5c7a70));}
function cmBanca(a,b,l,y){orB("wood",a,b,a+l,b+0.4,y+0.42,y+0.47,BC.madera);for(const u of [a+0.1,a+l-0.2])orB("conc",u,b+0.05,u+0.1,b+0.35,y,y+0.42,BC.gris);orCol(a,b,a+l,b+0.4,y,y+0.47);}
function cmCasilleros(a,b,g,n,y,R){orEn(a,b,g,y,()=>{for(let i=0;i<n;i++){const k=cmul(PIC.celeste,0.7+R()*0.3);orB("met",i*0.4,0,i*0.4+0.39,0.44,y,y+1.8,cmul(k,0.7),16);for(const h of [0,0.9]){if(R()<0.4)orB("met",i*0.4+0.02,0.44,i*0.4+0.04,0.8,y+h+0.03,y+h+0.87,k);else orB("met",i*0.4+0.01,0.44,i*0.4+0.38,0.46,y+h+0.03,y+h+0.87,k);}}orCol(0,0,n*0.4,0.46,y,y+1.8);});}
function* cmDentro(){const {W,L,Y:y,H,P2,T}=CM,C=PIC,R=aRand(342),g=0.25,K=C3(0xb9bdb8),tab=(s,c,t0,t1,v,y0,y1)=>orMuro("pint",s,c,t0,t1,y0||y,y1||H,v||[],K,0.12);
  orPlano("cerb",g,g,W-g,L-g,y+0.004,true,C3(0x9aa4a2));orLosa("conc",g,g,W-g,L-g,H,P2,[],C3(0x8f8c82));tab("e",12.6,g,L-g);tab("e",21.9,g,L-g,[[7.4,8.6,y,2.3]]);yield;
  // camarín poniente y camarín del medio: casilleros, bancas y duchas con muretes
  for(const [a0,a1,b] of [[g,12.48,5.6],[12.6,21.78,5.6]]){const q=Math.floor((a1-a0-5)/0.4);cmCasilleros(a0+0.3+q*0.4,L-g-0.02,Math.PI,q,y,R);cmBanca(a0+0.6,7.6,Math.min(4,a1-a0-5.4),y);const d0=a1-3.8;for(let i=0;i<3;i++)orBC("azu",d0,4.4+i*1.7+1.4,a1-0.02,4.4+i*1.7+1.5,y,y+1.9,BC.azulejo);
    for(let i=0;i<3;i++){const z=4.9+i*1.7;aseg("met",[a1-0.1,y+0.9,z],[a1-0.1,y+2.2,z],0.03,BC.metal);aseg("met",[a1-0.1,y+2.2,z],[a1-0.4,y+2.2,z],0.03,BC.metal);acylL("met",a1-0.4,y+2.12,z,0.08,0.06,8,BC.metal,true);}orPapeles(a0+0.4,4,a1-4,L-1,y,8,R);}
  orEscombro(18.6,2.2,1.5,1,y,0.9,18,R);tsBanca(6,1,0,3,y,true);yield;
  // boletería y primeros auxilios al oriente
  orBC("wood",22.1,5.2,26,5.7,y,y+1.05,C3(0x7a6a50));orB("glass",22.1,5.42,26,5.46,y+1.05,y+2,BC.vidrio);rbSilla(24,4.4,0,y,0x2f5a7a,true);rbRepisa(22.3,0.5,0,3,y,R,0.4,0xb8bab4);orB("fab",26.4,3.4,28.8,4.2,y+0.5,y+0.6,C3(0x3a5a4a));for(const a of [26.5,28.6])orB("met",a,3.5,a+0.06,4.1,y,y+0.5,BC.metal);orCol(26.4,3.4,28.8,4.2,y,y+0.6);for(let i=0;i<4;i++)rbSilla(28.6,6.6+i*0.65,-Math.PI/2,y,0x2f5a7a,i===2);orPapeles(22.4,6.4,28.6,11,y,14,R);alit(0xb0bab8,25.5,2.8,8.4,0.45);yield;
  // segundo piso: salón con mesas botadas y bar
  orPlano("parq",g,g,W-g,L-g,P2+0.005,true,C3(0x806448));for(let i=0;i<9;i++){const a=2.2+(i%5)*4.4,b=i<5?3:8.4,t=R()<0.45;rbMesa(a,b,R()*0.5,P2,0x9a8a68,t);if(!t){rbSilla(a-0.05,b-0.72,0,P2,0x2f5a7a,false);if(R()<0.6)rbSilla(a+1,b+0.3,R()*6,P2,0x2f5a7a,true);}}
  orBC("wood",25,2,25.6,8.6,P2,P2+1.05,C3(0x6a4a30));orB("marmol",24.9,1.9,25.7,8.7,P2+1.05,P2+1.1,C3(0x4a4c4c));rbRepisa(28.95,2.2,Math.PI/2,4,P2,R,0.25,0x6a4a30);rbRefri(28.9,7,Math.PI/2,P2,0xd0d0c8,R);
  for(const a of [5,12.5,20])orB("lac",a,5.8,a+1.2,5.95,T-0.1,T-0.03,C3(0x9a9c98));for(let i=0;i<4;i++){const a=3+R()*18;aseg("goma",[a,T-0.05,6],[a+0.2,T-1-R()*0.6,6.1],0.02,BC.negro);}orPapeles(1,1,24,11,P2,40,R);alit(0xb4b8b0,10,P2+2.3,6,0.5);}
/* ---- pabellón de listones negros ---- */
function pabellonConstruir(){orEdificio({id:336,x:138.6,z:-249.2,ang:0,W:13,L:4.8,alto:4,kind:"tienda",dia:()=>0.7,lejos(){},botin:[{id:"pi-pabellon",rotulo:"BOLSO OLVIDADO",a:11.9,b:3.6,y:0.2,tabla:"civilian"}],
  fuera(){const W=13,L=4.8,Y=0.2,C=PIC,K=C.liston,R=aRand(336),D=[2,3.2];orBC("conc",0,0,W,L,0,Y,BC.gris);
    for(const [s,c,t0,t1,v] of [["n",0,0,W,[]],["s",L,0,W,[]],["w",0,0.2,L-0.2,[]],["e",W,0.2,L-0.2,[D]]])for(const r of v.reduce((l,q)=>ivMinus(l,q[0],q[1]),[[t0,t1]])){const hz=s==="n"||s==="s",e=s==="e"||s==="s"?1:-1,bx=(k,a,b,d0,d1,y0,y1,q)=>{const p=Math.min(c-e*d0,c-e*d1),m=Math.max(c-e*d0,c-e*d1);if(hz)orB(k,a,p,b,m,y0,y1,q);else orB(k,p,a,m,b,y0,y1,q);};
      bx("brick",r[0],r[1],0,0.18,Y,0.7,C3(0x7c4a38));for(let h=0.78;h<2.95;h+=0.15)if(R()>0.04)bx("wood",r[0],r[1],0.02,0.06,h,h+0.09,K);const n=Math.max(1,Math.round((r[1]-r[0])/2.1));for(let i=0;i<=n;i++){const t=clamp(lerp(r[0],r[1],i/n),r[0]+0.05,r[1]-0.05);bx("met",t-0.05,t+0.05,0.07,0.17,0.7,s==="n"?3.25:s==="s"?3.6:3.3,K);}
      const a=Math.min(c,c-e*0.18),b=Math.max(c,c-e*0.18);if(hz)orCol(r[0],a,r[1],b,Y,3.2);else orCol(a,r[0],b,r[1],Y,3.2);}
    muDoble("zinc",[-0.9,3.68,L+0.9],[W+0.9,3.68,L+0.9],[W+0.9,3.2,-0.9],[-0.9,3.2,-0.9],C3(0x2a2d31),C3(0xb9b6a8));orCol(-0.9,-0.9,W+0.9,L+0.9,3.25,3.6);for(const [y,b] of [[3.1,-0.9],[3.58,L+0.86]])orB("met",-0.9,b,W+0.9,b+0.05,y,y+0.14,K);
    orEn(W-0.1,D[0]+0.04,Math.PI-0.5,0,()=>{for(let h=0.3;h<2.3;h+=0.15)orB("wood",0,0,1.1,0.04,h,h+0.09,K);orCol(0,0,1.1,0.05,Y,2.3);});},
  dentro:function*(){const y=0.2,R=aRand(346);orPlano("cer",0.2,0.2,12.8,4.6,y+0.004,true,C3(0x8e8c84));for(let i=0;i<4;i++){orBC("lac",0.2+i*1.7+1.6,0.2,0.2+i*1.7+1.66,1.9,y+0.15,y+2,C3(0x7a8a90));if(i!==2)orB("lac",0.25+i*1.7,1.86,1.05+i*1.7,1.9,y+0.15,y+2,C3(0x8a9aa0));}cmBanca(1,4,5,y);cmBanca(7,4,3.4,y);orEn(9,2.2,0.4,y,()=>{orB("wood",0,0,1.8,0.4,y+0.02,y+0.07,BC.madera);});orPapeles(0.6,2.2,12,4,y,16,R);alit(0xa8a898,6.5,2.6,2.4,0.35);yield;}});}
