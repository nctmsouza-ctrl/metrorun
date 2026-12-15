/* Metrorunners · js/mundo/maipu-templo-enseres.js — piezas sueltas del interior del Templo Votivo: confesionarios, reclinatorios, sillas, velas,
   candelabros, canastos de flores secas, estaciones del Vía Crucis, lienzos, lámparas, cosas del campamento y losas caídas.
   Las coloca maipu-templo-ruina.js. Coordenadas locales [u,v,h] (ver maipu-templo-base.js). Script clásico. */
"use strict";
const TVS_=TVC; // atajo de colores
const tvGira=(u,v,y)=>{const c=Math.cos(y),s=Math.sin(y);return (a,b)=>[u+a*c-b*s,v+a*s+b*c];}; // a a lo largo, b hacia el frente
const tvP=(m,g,a,b,h,L,D,H,yaw,col,o)=>{const q=g(a,b);tvCaja(m,q[0],q[1],h,L,D,H,yaw,col,Object.assign({nc:true,nr:true,base:true},o));};
const tvMarca=(u,v,r,h,al)=>tvReg(tvArco(r,0,6.283,8,[u,v]).slice(0,-1).map(p=>{const w=tvW([p[0],p[1],0]);return [w[0],w[2]];}),tvW([0,0,h+0.08])[1],tvW([0,0,h+al])[1]); // huella para el chequeo de piezas atravesadas
function tvTope(u,v,h,L,D,H,yaw){const g=tvGira(u,v,yaw),P=[g(-L/2,-D/2),g(L/2,-D/2),g(L/2,D/2),g(-L/2,D/2)];tvChoque(P,h,h+H,"b",0.3);tvReg(P.map(p=>{const w=tvW([p[0],p[1],0]);return [w[0],w[2]];}),tvW([0,0,h+0.05])[1],tvW([0,0,h+H])[1]);}
/* ---- silla de respaldo alto ---- */
function tvSilla(u,v,h,yaw,o){o=o||{};tvPieza(o.g||"silla"+u.toFixed(1)+v.toFixed(1)+TVS,()=>{const g=tvGira(u,v,yaw),c=o.col||0x5e3e24;
  if(o.caida){tvP("MAD",g,0,0,h+0.02,0.46,0.05,0.44,yaw,c);tvP("MAD",g,0,0.36,h+0.02,0.46,0.66,0.05,yaw,c);for(const a of [-0.2,0.2])for(const k of [0.04,0.4])tvP("MAD",g,a,-0.24,h+k,0.05,0.44,0.05,yaw,c);tvTope(u,v,h,0.5,0.9,0.4,yaw);return;}
  tvP("MAD",g,0,0,h+0.42,0.48,0.46,0.06,yaw,c);tvP("MAD",g,0,0,h+0.48,0.42,0.4,0.04,yaw,o.tela||0x6a2420);tvP("MAD",g,0,-0.21,h+0.48,0.48,0.05,0.66,yaw,c);for(const a of [-0.2,0.2])for(const b of [-0.2,0.2])tvP("MAD",g,a,b,h,0.06,0.06,0.42,yaw,c);tvTope(u,v,h,0.5,0.48,1.1,yaw);});}
/* ---- reclinatorio: tarima acolchada, montantes y repisa ---- */
function tvReclina(u,v,h,yaw,caida){tvPieza("reclinatorio"+u.toFixed(1)+v.toFixed(1)+TVS,()=>{const g=tvGira(u,v,yaw),c=0x6a4628;
  if(caida){tvP("MAD",g,0,0,h,0.62,0.9,0.06,yaw,c);tvP("MAD",g,0,0.44,h,0.62,0.06,0.4,yaw,c);tvP("MAD",g,0,-0.4,h+0.06,0.62,0.12,0.3,yaw,0x6a2420);tvTope(u,v,h,0.64,0.95,0.4,yaw);return;}
  tvP("MAD",g,0,-0.2,h+0.12,0.62,0.34,0.05,yaw,c);tvP("LIS",g,0,-0.2,h+0.17,0.58,0.3,0.06,yaw,0x6a2420);for(const a of [-0.28,0.28]){tvP("MAD",g,a,0.2,h,0.05,0.3,0.86,yaw,c);tvP("MAD",g,a,-0.1,h,0.05,0.5,0.12,yaw,c);}tvP("MAD",g,0,0.2,h+0.86,0.66,0.36,0.05,yaw,c);tvP("MAD",g,0,0.32,h+0.3,0.54,0.03,0.4,yaw,0x5a3a20);tvTope(u,v,h,0.66,0.75,0.9,yaw);});}
/* ---- confesionario: tres cuerpos con cortinas, puerta al centro, cornisa y cruz ---- */
function tvConfesionario(u,v,yaw,roto){tvPieza("confesionario"+u.toFixed(0)+TVS,()=>{const g=tvGira(u,v,yaw),c=0x5a3a22,d=0x6e4a2c,W=2.5,D=1.05,H=2.35;
  tvP("MAD",g,0,-D/2+0.04,0.1,W,0.07,H-0.1,yaw,0x4c3220);tvP("MAD",g,0,0,0,W+0.08,D+0.06,0.1,yaw,d);tvP("MAD",g,0,0.02,H,W+0.2,D+0.18,0.14,yaw,d);tvP("MAD",g,0,0.02,H+0.14,W*0.42,D*0.7,0.2,yaw,d);
  for(const a of [-W/2+0.04,-0.42,0.42,W/2-0.04]){tvP("MAD",g,a,0,0.1,0.07,D,H-0.1,yaw,c);tvP("MAD",g,a,D/2,0.1,0.11,0.06,H-0.1,yaw,d);}
  tvP("MAD",g,0,-0.2,0.5,0.8,0.45,0.06,yaw,d);for(const a of [-0.82,0.82]){tvP("MAD",g,a,-0.05,0.18,0.7,0.35,0.12,yaw,0x6a2420);tvP("MAD",g,a,-D/2+0.2,1,0.7,0.22,0.05,yaw,d);}
  if(roto){const q=g(0.2,1.15);tvCaja("MAD",q[0],q[1],0.01,0.74,1.05,0.06,yaw+0.35,d,{nc:true,nr:true,base:true});}else{tvP("MAD",g,0,D/2,0.1,0.76,0.05,1.05,yaw,d);tvP("MAD",g,0,D/2+0.03,0.25,0.5,0.03,0.7,yaw,c);}
  for(const a of [-0.82,0.82]){if(SIN_DIBUJO)break;const r=roto&&a>0;tvSup("LIS",8,3,(s,t)=>{const x=a-0.36+(r?0.35:0.72)*s,p=g(x,D/2-0.04+0.05*Math.sin(s*22));return [p[0],p[1],H-0.12-t*(r?1.9:1.5)];},0x4a2348,{dos:true,uv:[1,2]});}
  const q=g(0,0.3);tvCaja("MET",q[0],q[1],H+0.34,0.05,0.04,0.42,yaw,TVC.BRO,{nc:true,nr:true});tvCaja("MET",q[0],q[1],H+0.56,0.24,0.04,0.05,yaw,TVC.BRO,{nc:true,nr:true,base:true});
  const e=g(0,-0.02);tvTope(e[0],e[1],0,W,D,H+0.1,yaw);});}
/* ---- fuegos apagados ---- */
function tvVelas(u,v,h,n,r,R,llama){if(SIN_DIBUJO)return;tvAire(()=>{for(let i=0;i<n;i++){const a=R()*6.283,q=Math.sqrt(R())*r,x=u+q*Math.cos(a),z=v+q*Math.sin(a),al=0.04+R()*0.2,c=[0xe8e0c8,0xe0d4b4,0x9a3028,0xd8d0c0][R()*4|0];
  tvCil("LIS",x,z,0.05+R()*0.03,h+0.004,h+0.014,c,{nc:true,nr:true,n:6,r2:0.04});tvCil("LIS",x,z,0.03,h+0.01,h+al,c,{nc:true,nr:true,n:5,r2:0.024});}});void llama;}
function tvCandelabro(u,v,h,al,caida,yaw){tvPieza("candelabro"+u.toFixed(1)+v.toFixed(1)+TVS,()=>{const b=0xa08040;
  if(caida){const g=tvGira(u,v,yaw||0),a=g(0,0),e=g(al,0);tvBarra("MET",[...a,h+0.16],[...e,h+0.06],0.03,b,6);tvBarra("MET",[...g(-0.02,0),h+0.16],[...g(0.03,0),h+0.16],0.16,b,10);tvBarra("LIS",[...e,h+0.06],[...g(al+0.3,0.05),h+0.04],0.035,0xe8e0c8,6);return;}
  tvCil("MET",u,v,0.17,h,h+0.06,b,{n:10,nc:true,nr:true,r2:0.1});tvCil("MET",u,v,0.03,h+0.06,h+al,b,{n:7,nc:true,nr:true});for(const k of [0.35,0.7])tvCil("MET",u,v,0.055,h+al*k,h+al*k+0.07,b,{n:8,nc:true,nr:true,base:true});tvCil("MET",u,v,0.05,h+al,h+al+0.06,b,{n:9,r2:0.11,nc:true,nr:true});tvCil("LIS",u,v,0.035,h+al+0.05,h+al+0.3,0xe8e0c8,{n:6,nc:true,nr:true});tvTope(u,v,h,0.3,0.3,al,0);});}
// canasto de mimbre con flores secas, en pie o volcado
function tvFlores(u,v,h,R,vol){if(SIN_DIBUJO){if(!vol)tvTope(u,v,h,0.36,0.36,0.3,0);return;}tvPieza("flores"+u.toFixed(1)+v.toFixed(1)+TVS,()=>{
  if(!vol){tvCil("MAD",u,v,0.15,h,h+0.28,0x9a6c38,{n:10,r2:0.21,nc:true,nr:true,ct:0x2e2418});tvTope(u,v,h,0.36,0.36,0.3,0);}else tvBarra("MAD",[u-0.14,v,h+0.18],[u+0.16,v,h+0.2],0.15,0x9a6c38,10,0.2);
  tvAire(()=>{for(let i=0;i<14;i++){const a=R()*6.283,q=R()*0.28,b=vol?[u+0.16,v,h+0.2]:[u,v,h+0.26],e=vol?[u+0.3+R()*0.5,v+(R()-0.5)*0.7,h+0.03+R()*0.1]:[u+q*Math.cos(a),v+q*Math.sin(a),h+0.42+R()*0.3],c=[0xb8a888,0x8a6a5a,0xa08870,0xc8bca0][i%4];
    tvCara("PAS",[[b[0]-0.01,b[1],b[2]],[b[0]+0.015,b[1],b[2]],e],0x6a6034,{dos:true});const s=0.05+R()*0.03;for(const k of [0,1.57])tvCara("LIS",[[e[0]-s*Math.cos(k),e[1]-s*Math.sin(k),e[2]-s],[e[0]+s*Math.cos(k),e[1]+s*Math.sin(k),e[2]-s*0.6],[e[0]+s*0.8*Math.cos(k),e[1]+s*0.8*Math.sin(k),e[2]+s],[e[0]-s*0.8*Math.cos(k),e[1]-s*0.8*Math.sin(k),e[2]+s*0.8]],c,{dos:true});}});});}
/* ---- estación del Vía Crucis: marco de madera, relieve de bronce y su cruz; caída queda apoyada en el muro ---- */
function tvEstacion(u,v,yaw,i,caida){if(SIN_DIBUJO)return;tvPieza("estación",()=>{const g=tvGira(u,v,yaw),h=caida?0.02:1.95,f=caida?0.16:0.04;const c=(a,y,L,H,d,m,col)=>{const k=caida?f+0.2-y*0.18:f;tvP(m,g,a,k+d,h+y,L,0.05,H,yaw,col);};
  c(0,0,0.8,1.05,0,"MAD",0x5a3a22);c(0,0.07,0.66,0.91,0.03,"MET",0x6e6040);const q=aRand(700+i*7);
  for(let k=0;k<3;k++){const a=-0.18+k*0.18+(q()-0.5)*0.06,H=0.34+q()*0.2;c(a,0.12,0.11,H,0.06,"MET",0x8a7848);c(a,0.12+H,0.08,0.09,0.06,"MET",0x9a8850);}c(0.06*(i%3-1),0.2,0.05,0.7,0.075,"MET",0x584a30);c(0.06*(i%3-1),0.66,0.42,0.05,0.075,"MET",0x584a30);
  if(!caida){c(0,1.09,0.05,0.24,0,"MAD",0x5a3a22);c(0,1.2,0.17,0.05,0,"MAD",0x5a3a22);}});}
/* ---- lienzo de tela que cuelga, con el ruedo rasgado ---- */
function tvLienzo(u,v,h,w,l,yaw,col,s0,o){if(SIN_DIBUJO)return;o=o||{};const g=tvGira(u,v,yaw),R=aRand(s0),b=Array.from({length:9},()=>R()*(o.rota||0.5));
  tvAire(()=>{tvBarra("MET",[...g(-w/2-0.08,0),h+0.02],[...g(w/2+0.08,0),h+0.02],0.025,0x4a3a28,5);
    tvSup("LIS",8,7,(s,t)=>{const p=g((s-0.5)*w*(1-0.08*t),0.05*Math.sin(s*9+t*3+s0)*(0.3+t));return [p[0],p[1],h-t*(l-b[Math.round(s*8)]*l*0.4)];},col,{dos:true,uv:[w,l],tono:(s,t)=>1-0.35*t*t+0.06*Math.sin(s*31)});
    if(o.franja)tvSup("LIS",4,7,(s,t)=>{const p=g((s-0.5)*w*0.26,0.05*Math.sin((0.5+(s-0.5)*0.26)*9+t*3+s0)*(0.3+t)+0.012);return [p[0],p[1],h-t*l*0.78];},o.franja,{dos:true,uv:[w,l]});});}
/* ---- lámpara: tambor de fierro con vidrio, de un cable; caída queda volcada con el cable encima ---- */
function tvLampara(u,v,h,techo,caida){if(SIN_DIBUJO){if(caida)tvTope(u,v,0,0.9,0.9,0.8,0);return;}tvPieza("lámpara"+u.toFixed(0)+v.toFixed(0),()=>{
  if(caida){tvBarra("MET",[u-0.4,v,0.46],[u+0.3,v+0.1,0.42],0.45,0x34302a,14,0.45);tvBarra("LIS",[u-0.42,v,0.46],[u-0.45,v,0.46],0.4,0xd8ccb0,14,0.38);tvAire(()=>{let p=[u+0.3,v+0.1,0.42];for(let i=0;i<12;i++){const a=i*0.9,q=[u+0.6+0.45*Math.cos(a)+i*0.06,v+0.5*Math.sin(a),0.03+0.02*(i%2)];tvBarra("MET",p,q,0.015,0x1c1a18,4);p=q;}});tvTope(u,v,0,0.9,0.9,0.8,0);return;}
  tvAire(()=>tvBarra("MET",[u,v,h+0.9],[u,v,techo],0.014,0x1c1a18,4));tvCil("MET",u,v,0.5,h,h+0.5,0x34302a,{n:16,nc:true,nr:true,tapa:true});tvCil("MET",u,v,0.12,h+0.5,h+0.9,0x34302a,{n:8,r2:0.03,nc:true,nr:true});tvCil("LIS",u,v,0.45,h-0.06,h,0xd8ccb0,{n:16,base:true,nc:true,nr:true});for(const k of [0,0.46])tvCil("MET",u,v,0.53,h+k,h+k+0.04,0x7a6a40,{n:16,nc:true,nr:true,base:true});});}
/* ---- campamento de sobrevivientes ---- */
function tvSaco(u,v,h,yaw,col,ab){tvPieza("saco"+u.toFixed(1)+v.toFixed(1)+TVS,()=>{const g=tvGira(u,v,yaw);
  if(!SIN_DIBUJO)tvSup("LIS",6,10,(s,t)=>{const a=s*Math.PI,w=0.4*(1-0.35*Math.pow(Math.abs(t-0.4)/0.6,3)),p=g((t-0.5)*1.95,Math.cos(a)*w);return [p[0],p[1],h+0.015+Math.sin(a)*(0.13+0.06*Math.sin(t*9))*(ab?0.5:1)*(t<0.02||t>0.98?0.1:1)];},col,{n:[0,1,0],uv:[0.9,2]});
  tvP("LIS",g,-0.86,0,h+0.02,0.3,0.46,0.12,yaw,0xb8b0a0);const c=tvW([u,v,h]);addBox(c[0],c[1],c[2],1.1,0.12,1.1,"f");tvMarca(u,v,0.4,h,0.2);});}
function tvColchon(u,v,h,yaw,col){tvPieza("colchón"+u.toFixed(1)+v.toFixed(1)+TVS,()=>{const g=tvGira(u,v,yaw);tvCaja("LIS",u,v,h,1.9,0.9,0.18,yaw,col||0xa89c88,{tag:"f"});for(let i=0;i<3;i++)tvP("LIS",g,-0.6+i*0.6,0,h+0.178,0.05,0.88,0.006,yaw,0x847a68);tvP("LIS",g,0.35,0.05,h+0.18,1.1,0.92,0.07,yaw,0x4a5a4c);tvP("LIS",g,-0.72,0,h+0.18,0.34,0.6,0.1,yaw,0xc8c0b0);});}
function tvBidon(u,v,h,col,o){o=o||{};tvPieza("bidón"+u.toFixed(1)+v.toFixed(1)+TVS,()=>{if(o.vol){const g=tvGira(u,v,o.yaw||0);tvBarra("MET",[...g(-0.43,0),h+0.29],[...g(0.43,0),h+0.29],0.29,col,14);tvSup("MET",14,1,(s,t)=>{const a=s*6.283,p=g(-0.43,0.28*t*Math.cos(a));return [p[0],p[1],h+0.29+0.28*t*Math.sin(a)];},0x2a2622,{dos:true});tvSup("MET",14,1,(s,t)=>{const a=s*6.283,p=g(0.43,0.28*t*Math.cos(a));return [p[0],p[1],h+0.29+0.28*t*Math.sin(a)];},col,{dos:true});tvTope(u,v,h,0.86,0.56,0.56,o.yaw||0);return;}
  tvCil("MET",u,v,0.29,h,h+0.86,col,{n:14,ct:o.fuego?0x14100c:col,nr:true});for(const k of [0.28,0.56,0.83])tvCil("MET",u,v,0.305,h+k,h+k+0.03,col,{n:14,nc:true,nr:true,base:true});tvMarca(u,v,0.28,h,0.85);
  if(o.fuego&&!SIN_DIBUJO){const R=aRand(u*10|0);for(let i=0;i<5;i++)tvBarra("MAD",[u+(R()-0.5)*0.3,v+(R()-0.5)*0.3,h+0.6],[u+(R()-0.5)*0.5,v+(R()-0.5)*0.5,h+1+R()*0.2],0.03,0x1e1812,5);}});}
function tvJaba(u,v,h,yaw,L,D,H,col,ab){tvPieza("jaba"+u.toFixed(1)+v.toFixed(1)+TVS,()=>{const g=tvGira(u,v,yaw);if(ab){for(const k of [-1,1]){tvP("MAD",g,0,k*(D/2-0.02),h,L,0.04,H,yaw,col);tvP("MAD",g,k*(L/2-0.02),0,h,0.04,D-0.08,H,yaw,col);}tvP("MAD",g,0,0,h,L-0.06,D-0.06,0.04,yaw,col);for(let i=0;i<4;i++)tvP(i%2?"LIS":"MET",g,-L*0.3+i*L*0.2,(i%2-0.5)*D*0.3,h+0.04,0.14,0.14,H*0.7,yaw+i,[0x8a3a2a,0xb8b0a0,0x4a6a7a,0xa89040][i]);}
  else{tvP("MAD",g,0,0,h,L,D,H,yaw,col);for(const k of [0.04,H-0.1])tvP("MAD",g,0,0,h+k,L+0.03,D+0.03,0.06,yaw,0x4a3220);}tvTope(u,v,h,L,D,H,yaw);});}
function tvBidonAgua(u,v,h,yaw,col){tvPieza("agua"+u.toFixed(1)+v.toFixed(1)+TVS,()=>{const g=tvGira(u,v,yaw);tvP("LIS",g,0,0,h,0.34,0.18,0.36,yaw,col);tvP("LIS",g,-0.06,0,h+0.4,0.2,0.04,0.04,yaw,col);tvP("LIS",g,0.12,0,h+0.36,0.07,0.07,0.07,yaw,0x2a2a2a);tvTope(u,v,h,0.34,0.2,0.4,yaw);});}
// toldo de lona amarrado a cuatro palos, con un costado caído
function tvToldo(u,v,yaw,L,D,H,col){tvPieza("toldo",()=>{const g=tvGira(u,v,yaw);for(const a of [-1,1])for(const b of [-1,1]){const p=g(a*L/2,b*D/2),al=b>0?H:H*0.72;tvBarra("MAD",[...p,0],[...p,al],0.04,0x6a4a2c,6);const w=tvW([...p,0]);addBox(w[0],w[1],w[2],0.12,al,0.12,"b");}
  if(!SIN_DIBUJO)tvAire(()=>{tvSup("LIS",8,6,(s,t)=>{const p=g((s-0.5)*(L+0.3),(t-0.5)*(D+0.3));return [p[0],p[1],H*0.72+H*0.28*t-0.22*Math.sin(s*Math.PI)*Math.sin(t*Math.PI)];},col,{dos:true,uv:[L,D]});tvSup("LIS",8,3,(s,t)=>{const p=g((s-0.5)*(L+0.3),-D/2-0.15-0.12*t+0.05*Math.sin(s*14));return [p[0],p[1],H*0.72*(1-t*(0.75-0.2*Math.sin(s*5)))];},col,{dos:true,uv:[L,1.5]});});});}
/* ---- losa o viga quebrada: cuatro esquinas con espesor y fierros a la vista en el canto roto ---- */
// piso: altura donde descansa; las esquinas que quedan en el aire se apoyan en trozos apilados
function tvLosaRota(P,e,col,s0,piso){if(SIN_DIBUJO)return;const B=P.map(p=>[p[0],p[1],p[2]-e]),m=[0,1,2].map(k=>P.reduce((a,p)=>a+p[k],0)/4);m[2]-=e/2;
  tvCara("SIL",P,col,{con:m});tvCara("SIL",B,TVC.CR2,{con:m});for(let i=0;i<4;i++){const j=(i+1)%4;tvCara("SIL",[P[i],P[j],B[j],B[i]],TVC.SI2,{con:m});}
  const R=aRand(s0);
  if(piso!=null)tvAire(()=>{for(const p of P){const u=p[0]+(m[0]-p[0])*0.3,v=p[1]+(m[1]-p[1])*0.3,t=p[2]+(m[2]+e/2-p[2])*0.3-e;for(let y=piso;y<t-0.06;){const a=Math.min(0.5,t-y+0.08),w=0.3+(t-y)*0.18;tvTrozo("SIL",[u+(R()-0.5)*0.12,v+(R()-0.5)*0.12,y+a/2],[w,w*0.8,a*0.62],R,TV_CASCOTE[R()*4|0]);y+=a*0.86;}}});
  tvAire(()=>{for(let i=0;i<7;i++){const t=(i+0.5)/7,a=P[0].map((v,k)=>v+(P[1][k]-v)*t),d=[P[0][0]-P[3][0],P[0][1]-P[3][1],P[0][2]-P[3][2]],l=Math.hypot(...d),q=0.3+R()*0.6;a[2]-=e/2;tvBarra("MET",a,[a[0]+d[0]/l*q+(R()-0.5)*0.3,a[1]+d[1]/l*q+(R()-0.5)*0.3,a[2]+d[2]/l*q-R()*0.2],0.012,0x6a4630,4);}});}
/* ---- repisa abierta con mercadería revuelta ---- */
function tvRepisa(u,v,h,yaw,L,R){tvPieza("repisa"+u.toFixed(1)+v.toFixed(1)+TVS,()=>{const g=tvGira(u,v,yaw),c=TVC.MA2;for(const a of [-L/2+0.03,L/2-0.03])tvP("MAD",g,a,0,h,0.05,0.38,1.9,yaw,c);tvP("MAD",g,0,-0.17,h,L,0.03,1.9,yaw,0x6e4a2c);
  for(let k=0;k<5;k++){tvP("MAD",g,0,0,h+0.08+k*0.44,L,0.38,0.035,yaw,c);if(k===4||SIN_DIBUJO)continue;for(let a=-L/2+0.14;a<L/2-0.12;a+=0.13+R()*0.1){if(R()<0.35)continue;const t=R(),H=0.1+R()*0.2,q=g(a,0.02+(R()-0.5)*0.1);if(t<0.4)tvCil("LIS",q[0],q[1],0.035,h+0.115+k*0.44,h+0.115+k*0.44+H,[0xe8e0c8,0x9a3028,0x3c5a8c][R()*3|0],{n:6,nc:true,nr:true});else if(t<0.75)tvCil("LIS",q[0],q[1],0.06,h+0.115+k*0.44,h+0.115+k*0.44+H,[0xd8ccb0,0x6a5440,0x3c5a8c][R()*3|0],{n:7,r2:0.02,nc:true,nr:true});else tvCaja("LIS",q[0],q[1],h+0.115+k*0.44,0.1,0.12,H*0.8,yaw+R()*0.4,[0x8a7a5a,0xb8b0a0,0x6a2420][R()*3|0],{nc:true,nr:true});}}
  tvTope(u,v,h,L,0.4,1.9,yaw);});}
