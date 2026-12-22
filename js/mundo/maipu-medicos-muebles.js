/* Metrorunners · js/mundo/maipu-medicos-muebles.js — muebles de centro médico para City Point y MEDS (Plaza de Maipú real), hechos para esos rubros:
   consultas por especialidad, ecografía, rayos, escáner, laboratorio, toma de muestras, dental, kinesiología, espera y recepción; y el sector dañado,
   que va donde no hay información real. Todo parte de "casi todo saqueado": cajones abiertos, repisas peladas, cosas por el suelo, y unas pocas cajas de botín.
   Uso: mdLocal(L,y,h) con L=[id,e0,n0,e1,n1,frente,tipo,{op}]. Usa el marco de maipu-locales.js (ML, mlSuelta…). Script clásico: importa el orden de carga. */
"use strict";
const MDC={piel:C3(0x2f6f86),papel:C3(0xe9e8e2),cel:C3(0xa9cfd4),verde:C3(0x8fb8a4),madera:C3(0xc9a77c),acero:C3(0xb4b9bd),cuna:C3(0xe8d08a),horm:C3(0x9c988f),yeso:C3(0xdedbd3),oxido:C3(0x6e4a34),azul:C3(0x2a5a9a)};
const MD={}; // tipo → función (R, opciones)
/* ---- armado de un recinto ---- */
function mdLocal(L,y,h){const [id,e0,n0,e1,n1,front,tipo,o={}]=L,m=mlMarco({e0:e0+0.1,n0:n0+0.1,e1:e1-0.1,n1:n1-0.1,front}),W=m.W,D=m.D;
  ML={pf:m.pf,W,D,h,occ:[],pal:ML_PAL.mujer,muro:MLB,mueble:MLB};PY=y;
  if(o.f==="puerta")ML.occ.push([0,D-1.5,1.6,D]);else if(o.f!=="nada")ML.occ.push([0,D-1.1,W,D]);
  if(o.b)ML.occ.push([W-1,D-2,W,D-1]);
  for(const q of o.q||[]){const a=m.inv(q[0],q[1]),b=m.inv(q[2],q[3]);ML.occ.push([Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]);}
  const hoyo=q=>{if(!q)return null;const a=m.inv(q[0],q[1]),b=m.inv(q[2],q[3]);return[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];},HC=ML.cielo=hoyo(o.cielo);ML.piso=hoyo(o.piso); // hoyos en la losa de arriba o de abajo
  MD[tipo](aRand(Math.round(Math.abs(e0*131+n0*17+y*7))+3),o);
  if(!o.sinLuz){PF=ML.pf;const R=aRand(Math.round(W*97+D*13));for(let x=Math.min(1.3,W/2-0.3);x<W-0.5;x+=2.6)for(let z=1.3;z<D-0.5;z+=2.6)if(R()<0.8&&!mdHoyo(HC,x-0.3,z-0.3,x+0.3,z+0.3))pb("lamp",x-0.3,h-0.03,z-0.3,x+0.3,h-0.015,z+0.3,mlRGB(R()<0.25?0xb8b4a8:0x77756e),1|2|4|16|32);}
  ML=null;PF={ou:0,ov:0,k:0};PY=0;}
const mdHoyo=(q,x0,z0,x1,z1)=>!!q&&x1>q[0]&&x0<q[2]&&z1>q[1]&&z0<q[3];
// registra los recintos: una unidad de detalle por sector de ~26 × 18 m, con cada nivel en mallas aparte, y las cajas de botín
function mdSectores(edi,LOC,F,id,pref,marco){const SEC={};
  LOC.forEach((lista,p)=>{for(const L of lista||[]){const k=Math.floor((L[1]+L[3])/52)+":"+Math.floor((L[2]+L[4])/36),S=SEC[k]||(SEC[k]={e0:1e9,n0:1e9,e1:-1e9,n1:-1e9,f:[]});
    S.e0=Math.min(S.e0,L[1]);S.n0=Math.min(S.n0,L[2]);S.e1=Math.max(S.e1,L[3]);S.n1=Math.max(S.n1,L[4]);S.f.push([p,L]);
    const o=L[7]||{};if(!o.b)continue;const c=mlPuntoCaja({e0:L[1]+0.1,n0:L[2]+0.1,e1:L[3]-0.1,n1:L[4]-0.1,front:L[5]});
    CONFIG.botin.cajas.push({id:pref+"-"+p+"-"+L[0],rotulo:o.r||"CENTRO MÉDICO",x:+c[0].toFixed(2),y:F[p],z:+c[1].toFixed(2),tabla:o.b,da:{}});}});
  for(const k in SEC){const S=SEC[k],x=pyX((S.e0+S.e1)/2),z=pyZ((S.n0+S.n1)/2),u=duOf(x,z,(S.e1-S.e0)/2,(S.n1-S.n0)/2,true);edi.us.push(u);
    u.blds.push({cx:x,cz:z,W:S.e1-S.e0,D:S.n1-S.n0,face:"s",kind:"hosp",op:[],lv:[],seed:id,noDet:false,gen:function*(){for(const [p,L] of S.f){ACH="@m"+p;pyFr();marco(L,p);pyFr();ACH="";yield;}}});}}
/* ---- tabiques: t = 7,5 cm por lado; vanos [[a0,a1,y0,y1]] ---- */
function mdTab(s,c,a0,a1,y0,y1,v,col,k){const t=0.075;pyMuro(k||"pint",s,s==="n"||s==="e"?c+t:c-t,a0,a1,y0,y1,v||[],col||C3(0xe2dfd8),0.15);}
// paso de puerta en el tabique del frente, a 0,35 m del rincón izquierdo mirando desde el fondo
function mdVano(L,y){const [,e0,n0,e1,n1,f]=L,w=1.05;return f==="s"?[e0+0.45,e0+0.45+w,y,y+2.15]:f==="n"?[e1-0.45-w,e1-0.45,y,y+2.15]:f==="e"?[n0+0.45,n0+0.45+w,y,y+2.15]:[n1-0.45-w,n1-0.45,y,y+2.15];}
// frente con puerta: marco, hoja abierta (o arrancada), número en blanco y franja protectora
function mdPuerta(L,y,yt,col){const [,e0,n0,e1,n1,s]=L,c=s==="s"?n0:s==="n"?n1:s==="e"?e1:e0,a0=s==="s"||s==="n"?e0:n0,a1=s==="s"||s==="n"?e1:n1,v=mdVano(L,y),F=pySal(s,c),R=aRand(Math.round(Math.abs(e0*37+n0*91)));
  mdTab(s,c,a0,a1,y,yt,[v]);for(const x of [v[0]-0.05,v[1]])F(x,x+0.05,y,v[3]+0.05,-0.09,0.09,"met",MLG);F(v[0],v[1],v[3],v[3]+0.05,-0.09,0.09,"met",MLG);
  const izq=s==="s"||s==="e",h0=izq?v[0]:v[1]-0.045;if(R()<0.75){F(h0,h0+0.045,y+0.01,v[3],-0.96,-0.08,"wood",col||MDC.madera);F(h0-0.02,h0+0.065,y+0.98,y+1.02,-0.88,-0.78,"cromo",MLM);}
  else F(v[1]+0.1>a1-1.3?v[0]-1.1:v[1]+0.15,v[1]+0.1>a1-1.3?v[0]-0.15:v[1]+1.1,y+0.02,y+2.0,0.08,0.13,"wood",cmul(col||MDC.madera,0.8)); // hoja arrancada, apoyada al lado
  F(v[1]+0.12,v[1]+0.4,y+1.5,y+1.7,0.076,0.085,"lac",MDC.azul);F(v[1]+0.18,v[1]+0.34,y+1.57,y+1.63,0.085,0.088,"lac",MLB);}
/* ---- restos por el suelo: papeles, cajas aplastadas, frascos; no estorban el paso ---- */
function mdTirado(R,n,cols){PF=ML.pf;for(let i=0;i<n;i++){const x=0.2+R()*(ML.W-0.7),z=0.2+R()*(ML.D-0.7),c=mlRGB(mlPick(R,cols||[0xe6e4dc,0xe6e4dc,0xd8d2c0,0xb89a70,0x9ab8c4,0x3a6a9a]));
  if(!mlLibre(x,z,x+0.32,z+0.32))continue;const w=0.12+R()*0.18,d=0.1+R()*0.18;if(R()<0.65)pb("lac",x,0.004+i*0.0002,z,x+w,0.008+i*0.0002,z+d,c,1|2|8|16|32);else pb("caj",x,0.004,z,x+w,0.03+R()*0.07,z+d,c,8);}}
// piso propio del recinto
function mdPiso(col,k){PF=ML.pf;pb(k||"pybal",-0.02,0.004,-0.02,ML.W+0.02,0.007,ML.D+0.02,mlRGB(col),1|2|8|16|32);}
function mdZocalo(col){PF=ML.pf;pb("lac",0,0.1,-0.02,ML.W,0.95,-0.012,mlRGB(col));pb("lac",0,0.95,-0.02,ML.W,1.0,0.0,MDC.madera);}
/* ---- piezas ---- */
// escritorio con cajones saqueados, pantalla caída o de pie
function mdEscritorio(w,d,R){pb("wood",0,0.71,0,w,0.75,d,MDC.madera);pb("lac",0,0,0,0.03,0.71,d,MLB);pb("lac",w-0.42,0.04,0.04,w,0.71,d-0.04,MLB);for(const y of [0.08,0.3,0.5]){const s=R()<0.5?0.1+R()*0.2:0.02;pb("lac",w-0.4,y,d-0.04,w-0.02,y+0.17,d-0.04+s,MLG);}
  if(R()<0.6){pb("dark",w*0.3,0.75,0.1,w*0.3+0.2,0.765,0.26,MLN);pb("dark",w*0.3-0.14,0.85,0.14,w*0.3+0.34,1.14,0.17,MLV);}else{pb("dark",w*0.25,0.75,0.12,w*0.25+0.48,0.785,0.42,MLV);}
  pb("dark",w*0.3,0.75,0.4,w*0.3+0.4,0.77,0.54,MLN);pcol(0,0,w,d,0.76);}
function mdGiro(R){CY("dark",0.3,0.05,0.3,0.27,0.05,MLN,5);CY("cromo",0.3,0.1,0.3,0.03,0.34,MLM,6);RB("fab",0.06,0.44,0.06,0.54,0.52,0.54,0.03,mlRGB(0x2a3038),{n:1});RB("fab",0.08,0.58,0.48,0.52,1.0,0.55,0.03,mlRGB(0x2a3038),{n:1});pcol(0.08,0.08,0.52,0.54,0.55);}
// camilla de examen: patas, colchoneta en dos partes y rollo de papel
function mdCamilla(L,R,col){const c=col||MDC.piel;for(const x of [0.1,L-0.16])for(const z of [0.06,0.54])pb("met",x,0,z,x+0.05,0.6,z+0.05,MLB);pb("met",0.06,0.56,0.04,L-0.06,0.62,0.62,MLB);RB("cuero",0.5,0.62,0.02,L,0.72,0.64,0.03,c,{n:1});RB("cuero",0,0.66,0.02,0.62,0.76,0.64,0.03,c,{n:1,rz:-0.32});
  if(R()<0.7)pb("papel" in ATX?"papel":"lac",0.6,0.722,0.1,L-0.2,0.727,0.56,MDC.papel);pb("lac",0.2,0.2,0.1,L-0.3,0.24,0.56,MLG);pcol(0,0,L,0.66,0.78);}
// lavamanos de consulta con mueble: una puerta abierta, repisa alta casi vacía
function mdLavabo(w,R,ven){pb("lac",0,0.08,0,w,0.84,0.5,MLB);pb("dark",0.02,0,0.04,w-0.02,0.08,0.46,MLV);pb("porc",-0.01,0.84,-0.01,w+0.01,0.88,0.53,MLB);pb("dark",0.14,0.881,0.12,0.52,0.884,0.42,MLG);TB("cromo",[[0.33,0.88,0.06],[0.33,1.1,0.06],[0.33,1.12,0.2]],0.014,MLM,{seg:6});
  pb("lac",w-0.03,0.12,0.5,w,0.8,0.5+Math.min(0.4,w/2),MLB);pb("dark",w/2,0.14,0.49,w-0.04,0.78,0.502,MLN);pcol(0,0,w,0.52,0.9);if(ven)return;pb("lac",0,1.5,0,w,2.1,0.03,MLB);for(const y of [1.5,1.8,2.1])pb("lac",0,y,0.03,w,y+0.02,0.3,MLB);mlProductos(0.04,w-0.04,1.52,0.06,0.28,"frasco",R,0.9);}
function mdBiombo(w){for(const x of [0,w-0.03])pb("cromo",x,0,0,x+0.03,1.8,0.03,MLM);pb("cromo",0,1.77,0,w,1.8,0.03,MLM);for(let x=0.05;x<w-0.1;x+=0.14)pb("fab",x,0.25,(Math.round(x/0.14)%2)*0.03,x+0.135,1.75,0.02+(Math.round(x/0.14)%2)*0.03,MDC.cel);pcol(0,0,w,0.06,1.8);}
function mdCarro(R){for(const x of [0.02,0.55])for(const z of [0.02,0.37])pb("cromo",x,0.06,z,x+0.025,0.9,z+0.025,MLM);for(const y of [0.2,0.55,0.88])pb("cromo",0,y,0,0.6,y+0.02,0.42,MDC.acero);mlProductos(0.04,0.56,0.9,0.05,0.35,"frasco",R,0.8);pcol(0,0,0.6,0.42,0.92);}
function mdAtril(){CY("cromo",0.2,0,0.2,0.2,0.04,MLM,5);CY("cromo",0.2,0.04,0.2,0.012,1.8,MLM,6);pb("cromo",0.06,1.8,0.19,0.34,1.815,0.21,MLM);pb("glass",0.08,1.5,0.18,0.2,1.78,0.22,MLB);}
function mdCaido(w,d,R,col){RB("plas",0,0.02,0,w,0.2+R()*0.15,d,0.04,col,{n:1});pcol(0.05,0.05,w-0.05,d-0.05,0.2);}
function mdPantalla(x,y,z,w){pb("dark",x,y,z,x+w,y+w*0.6,z+0.05,MLV);pb("porc",x+0.02,y+0.02,z+0.05,x+w-0.02,y+w*0.6-0.02,z+0.053,mlRGB(0x10151b));}
/* ---- consultas ---- */
const MD_ESP={general:0,pediatria:1,gine:2,oftalmo:3,otorrino:4,cardio:5,trauma:6,psico:7};
MD.consulta=function(R,o){const W=ML.W,D=ML.D,e=o.e||"general",c=e==="pediatria"?MDC.cuna:e==="gine"?mlRGB(0x9a6a8a):MDC.piel;mdPiso(e==="pediatria"?0xd8d4b8:0xcfd2d0);
  mlMuro("r",0.2,1.45,0.7,(w,d)=>mdEscritorio(w,d,R));mlSuelta(W-1.45,0.6,0.6,0.6,1,()=>mdGiro(R));mlSuelta(W-0.75,1.85,0.42,0.42,2,()=>mlSilla(MLV,"cuero"));
  if(e==="psico"){mlMuro("l",0.3,1.9,0.85,(w,d)=>{RB("fab",0,0.12,0,w,0.42,d,0.06,mlRGB(0x5a6a5a),{n:1});RB("fab",0,0.4,0,w,0.85,0.22,0.06,mlRGB(0x5a6a5a),{n:1});pcol(0,0,w,d,0.5);});mlMuro("b",0.2,0.9,0.3,(w,d)=>mlRepisas(w,d,1.8,R,["libro"],MLB,null,0.4));mdTirado(R,14);return;}
  if(e==="oftalmo")mlSuelta(0.5,1.2,0.75,1.5,0,()=>{RB("cuero",0.1,0.42,0.1,0.65,0.54,0.7,0.04,MLV,{n:1});RB("cuero",0.1,0.55,0.02,0.65,1.2,0.14,0.04,MLV,{n:1});CY("cromo",0.37,0,0.4,0.16,0.42,MLM,8);pb("lac",0.05,0.72,0.95,0.7,0.76,1.35,MLB);pb("met",0.33,0,1.1,0.42,0.72,1.2,MLG);
      pb("dark",0.2,0.76,1.0,0.28,1.15,1.06,MLN);pb("dark",0.47,0.76,1.0,0.55,1.15,1.06,MLN);pb("dark",0.2,1.1,1.0,0.55,1.15,1.06,MLN);pb("lac",0.3,0.9,1.14,0.46,1.12,1.34,MLB);CY("dark",0.38,1.05,1.1,0.035,0.05,MLN,8);pcol(0.1,0.05,0.65,0.7,1.2);pcol(0.05,0.95,0.7,1.35,1.1);});
  else if(e==="otorrino")mlSuelta(0.5,1.1,0.8,1.5,0,()=>{RB("cuero",0.08,0.45,0.3,0.72,0.58,0.95,0.05,MDC.piel,{n:1});RB("cuero",0.08,0.6,0.15,0.72,1.25,0.32,0.05,MDC.piel,{n:1});RB("cuero",0.1,0.2,0.95,0.7,0.3,1.4,0.04,MDC.piel,{n:1});CY("lac",0.4,0,0.6,0.24,0.45,MLB,10);pcol(0.08,0.15,0.72,1.4,0.6);});
  else mlMuro("l",0.25,1.9,0.68,(w)=>{mdCamilla(w,R,c);if(e==="gine")for(const z of [0.06,0.56]){aseg("cromo",WPd(w-0.1,0.7,z),WPd(w+0.12,0.98,z),0.025,MLM);pb("cuero",w+0.04,0.98,z-0.05,w+0.2,1.04,z+0.07,MLV);}});
  mlMuro("b",0.85,Math.min(1.0,W-2.4),0.52,(w)=>mdLavabo(w,R,o.v));
  if(e==="pediatria")mlSuelta(0.15,2.35,0.62,0.5,0,(w,d)=>{pb("lac",0,0,0,w,0.75,d,MLB);RB("plas",0.02,0.78,0.02,w-0.02,0.86,d-0.02,0.03,MLB,{n:1});pb("dark",0.2,0.6,d,0.42,0.7,d+0.01,MLN);pcol(0,0,w,d,0.86);});
  if(e==="cardio")mlSuelta(0.2,2.4,0.6,0.42,0,()=>{mdCarro(R);pb("lac",0.1,0.9,0.05,0.5,1.0,0.35,MLB);pb("porc",0.14,1.0,0.08,0.4,1.004,0.22,mlRGB(0x121820));});
  if(e==="trauma"){mlSuelta(0.2,2.35,0.4,0.4,0,()=>{CY("met",0.2,0,0.2,0.16,0.03,MLV,8);CY("cromo",0.2,0.03,0.2,0.012,1.5,MLM,6);for(let i=0;i<9;i++)pb("porc",0.15,0.7+i*0.07,0.16,0.25,0.75+i*0.07,0.24,mlRGB(0xe4dcc4));pb("porc",0.1,0.52,0.14,0.3,0.68,0.26,mlRGB(0xe4dcc4));});}
  PF=ML.pf;pb("lac",W-0.02,1.4,0.5,W-0.005,1.95,1.0,mlRGB(0xd8dfe0));if(R()<0.4)mlSuelta(1.0,D-2.2,0.5,0.5,0,(w,d)=>mdCaido(w,d,R,MLV));mdTirado(R,16);};
const WPd=(x,y,z)=>{const p=pmap(x,z);return [p[0],PY+y,p[1]];}; // punto de la pieza en curso → sistema de aseg
MD.eco=function(R,o){const W=ML.W;mdPiso(0xb4bcc0);mlMuro("l",0.5,1.95,0.68,(w)=>mdCamilla(w,R));
  mlSuelta(1.3,0.9,0.6,0.75,0,(w,d)=>{for(const x of [0.05,0.5])for(const z of [0.08,0.62])CY("goma",x+0.03,0,z,0.05,0.08,MLN,8);RB("lac",0.02,0.1,0.05,0.58,0.75,0.6,0.05,MLB,{n:1});RB("lac",0,0.8,0.1,0.6,0.88,0.75,0.03,MLG,{n:1});mdPantalla(0.06,1.05,0.2,0.48);pb("dark",0.27,0.88,0.16,0.33,1.1,0.2,MLV);for(const z of [0.2,0.35])CY("plas",0.57,0.88,z,0.025,0.14,MLB,8);pcol(0,0.05,0.6,0.75,1.3);});
  mlSuelta(2.1,1.0,0.6,0.6,1,()=>mdGiro(R));mlMuro("b",0.8,Math.min(1.2,W-1.6),0.52,(w)=>mdLavabo(w,R,o.v));mlMuro("r",0.3,1.3,0.65,(w,d)=>mdEscritorio(w,d,R));mdTirado(R,14);};
// sala de rayos: mesa flotante con columna, estativo de pared y caseta de mando con vidrio plomado
MD.rayos=function(R){const W=ML.W,D=ML.D;mdPiso(0xa9b0b2);mdZocalo(0xb8c4c4);mlSuelta(W*0.3,1.2,2.2,0.85,0,(w,d)=>{pb("lac",0.5,0,0.2,w-0.5,0.62,d-0.2,MLB);RB("lac",0,0.62,0,w,0.74,d,0.03,mlRGB(0x3a4046),{n:1});pb("cromo",0,0.66,d,w,0.7,d+0.03,MLM);pcol(0,0,w,d,0.76);});
  PF=ML.pf;pb("met",W*0.3-0.3,ML.h-0.16,0.5,W*0.3+2.6,ML.h-0.06,0.6,MLG);pb("met",W*0.3+1.0,1.75,0.45,W*0.3+1.16,ML.h-0.06,0.63,MLB);RB("lac",W*0.3+0.85,1.45,0.9,W*0.3+1.3,1.75,1.35,0.04,MLB,{n:1});pb("met",W*0.3+1.02,1.6,0.6,W*0.3+1.14,1.7,0.95,MLG);CY("dark",W*0.3+1.08,1.36,1.12,0.12,0.09,MLN,10);
  mlMuro("l",0.6,0.7,0.35,(w)=>{pb("met",0.28,0,0,0.42,2.2,0.12,MLB);pb("lac",0.08,1.0,0.12,0.62,1.55,0.22,MLB);pb("dark",0.14,1.06,0.22,0.56,1.49,0.225,MLN);pcol(0.08,0,0.62,0.25,2.2);});
  mlSuelta(W-2.1,D-3.4,2.1,0.12,0,(w,d)=>{pb("pint",0,0,0,w,1.0,d,MLB);pb("glass",0.1,1.0,0.04,w-0.1,1.8,0.08,MDC.cel);pb("pint",0,1.8,0,w,2.2,d,MLB);for(const x of [0,w-0.1])pb("pint",x,1.0,0,x+0.1,1.8,d,MLB);pcol(0,0,w,d,2.2);});
  mlSuelta(W-1.6,D-3.1,1.3,0.5,0,(w,d)=>{pb("lac",0,0,0,w,0.9,d,MLG);pb("dark",0.1,0.9,0.1,0.9,0.95,0.4,MLN);mdPantalla(0.2,0.98,0.06,0.5);pcol(0,0,w,d,0.95);});mlMuro("l",1.8,1.2,0.4,(w,d)=>mlRepisas(w,d,1.9,R,["frasco"],MLB,null,0.42));mdTirado(R,14);};
// escáner: anillo, mesa y su sala de control; el anillo va con un costado abierto, desarmado por los saqueadores
MD.scanner=function(R){const W=ML.W,D=ML.D,cx=W*0.45;mdPiso(0xb9c0c2);mlSuelta(cx-1.15,0.7,2.3,0.95,0,(w,d)=>{const c=1.15,y=1.02,P=(a,r,z)=>WPd(c+Math.cos(a)*r,Math.max(0.02,y+Math.sin(a)*r),z),n=20,t=Math.PI*2/n;
      for(let i=0;i<n;i++){const a=i*t,b=a+t;for(const z of [d,0])lq("lac",P(a,0.4,z),P(b,0.4,z),P(b,1.05,z),P(a,1.05,z),MLB);if(i<4||i>6)lq("lac",P(a,1.05,0),P(b,1.05,0),P(b,1.05,d),P(a,1.05,d),MLB);lq("lac",P(b,0.4,0),P(a,0.4,0),P(a,0.4,d),P(b,0.4,d),MLG);if(i>3&&i<7)lq("dark",P(a,0.8,0.1),P(b,0.8,0.1),P(b,0.8,d-0.1),P(a,0.8,d-0.1),MLV);}
      pb("dark",0.1,0,0.1,2.2,0.12,d-0.1,MLN);pcol(0.05,0,0.75,d,2.05);pcol(1.55,0,2.25,d,2.05);pcol(0.75,0,1.55,d,0.62);});
  mlSuelta(cx-0.3,1.7,0.6,2.3,0,(w,d)=>{pb("lac",0.1,0,0.5,0.5,0.6,d-0.1,MLB);RB("cuero",0.03,0.66,0,0.57,0.78,d,0.05,MLV,{n:1});pcol(0,0,w,d,0.8);});
  mlMuro("r",0.4,1.6,0.45,(w,d)=>mlRepisas(w,d,1.9,R,["frasco"],MLB,null,0.45));mlSuelta(0.2,D-2.6,0.6,0.42,0,()=>mdCarro(R));mlSuelta(W-2.6,D-2.3,1.4,0.6,2,(w,d)=>mdEscritorio(w,d,R));mdTirado(R,18);};
MD.muestras=function(R){const W=ML.W,D=ML.D;mdPiso(0xd2d6d4);const n=Math.max(1,Math.floor(W/1.9));for(let i=0;i<n;i++)mlMuro("b",i*1.9,1.8,1.9,(w,d)=>{pb("lac",w-0.04,0,0,w,1.9,d,MLB);pcol(w-0.05,0,w,d,1.9);RB("cuero",0.5,0.42,0.5,1.1,0.54,1.1,0.04,MDC.piel,{n:1});RB("cuero",0.5,0.55,0.4,1.1,1.15,0.54,0.04,MDC.piel,{n:1,rx:-0.1});for(const x of [0.4,1.1])RB("cuero",x,0.72,0.55,x+0.12,0.78,1.1,0.02,MDC.piel,{n:1});pb("met",0.55,0,0.55,1.05,0.42,1.05,MLG);pcol(0.4,0.4,1.22,1.1,0.8);
      pb("lac",0.05,0.85,0,w-0.1,0.88,0.3,MLB);mlProductos(0.1,w-0.15,0.88,0.04,0.26,"frasco",R,0.85);pb("plas",1.25,0,1.2,1.5,0.4,1.45,mlRGB(0xc8b020));});
  mlSuelta(W-2.0,D-2.2,1.7,0.5,2,()=>mlBancada(3));mdTirado(R,18);};
// laboratorio: mesones corridos con repisa central, centrífugas, microscopios, refrigerador abierto
MD.lab=function(R){const W=ML.W,D=ML.D;mdPiso(0xc6ccca);
  const meson=(w,d)=>{pb("lac",0.02,0.08,0.05,w-0.02,0.84,d-0.05,MLB);pb("dark",0.05,0,0.1,w-0.05,0.08,d-0.1,MLV);pb("porc",0,0.84,0,w,0.88,d,mlRGB(0x3a3f42));for(let x=0.1;x<w-0.5;x+=0.55){const s=R()<0.35?0.25:0.02;pb("lac",x,0.6,d-0.05,x+0.48,0.8,d-0.05+s,MLB);}
    for(let x=0.2;x<w-0.5;x+=0.75+R()*0.5){const q=R();if(q<0.2){RB("lac",x,0.88,d*0.3,x+0.42,1.14,d*0.3+0.42,0.05,MLB,{n:1});CY("dark",x+0.21,1.14,d*0.3+0.21,0.15,0.01,MLV,12);}else if(q<0.45){pb("dark",x,0.88,d*0.3,x+0.18,0.92,d*0.3+0.24,MLN);pb("lac",x+0.05,0.92,d*0.3,x+0.13,1.2,d*0.3+0.08,MLB);pb("lac",x+0.05,1.15,d*0.3,x+0.13,1.22,d*0.3+0.2,MLB);CY("dark",x+0.09,1.0,d*0.3+0.15,0.025,0.15,MLN,8);CY("dark",x+0.09,1.22,d*0.3+0.04,0.025,0.1,MLN,8);}
      else if(q<0.6){pb("plas",x,0.88,d*0.3,x+0.26,0.94,d*0.3+0.12,MDC.azul);for(let i=0;i<5;i++)if(R()<0.6)CY("glass",x+0.03+i*0.05,0.94,d*0.3+0.06,0.009,0.07,mlRGB(0xb04a4a),6);}}pcol(0,0,w,d,0.9);};
  for(let z=1.7;z+1.4<D-1.2;z+=2.6)mlSuelta(1.4,z,Math.min(W-3.2,7),0.85,0,meson);if(W>13)for(let z=1.7;z+1.4<D-1.2;z+=2.6)mlSuelta(9.8,z,Math.min(W-11.4,6),0.85,0,meson);
  mlTramo("b",1.6,0.6,(w,d,i)=>{if(i%3===1){pb("lac",0.1,0,0.02,0.85,1.95,0.6,MLB);pb("dark",0.14,0.1,0.6,0.81,1.9,0.602,MLN);pb("glass",0.82,0.08,0.6,0.86,1.92,1.2,MLB);for(const y of [0.5,0.9,1.3])pb("met",0.14,y,0.1,0.81,y+0.015,0.58,MLG);pcol(0.1,0,0.85,0.62,1.95);}
    else mlRepisas(w,0.42,1.95,R,["frasco"],MLB,null,0.45);},0.3);mdTirado(R,26,[0xe6e4dc,0xd8d2c0,0x9ab8c4,0xc8b020]);};
/* ---- dental: sillón con su unidad, lámpara y mueble; uno de los sillones volcado ---- */
MD.dental=function(R){const W=ML.W,D=ML.D,n=Math.max(1,Math.floor(W/3.1)),p=W/n;mdPiso(0xd4d8d6);for(let i=0;i<n;i++){const c=MDC.cel;mlMuro("b",i*p,p-0.05,3.6,(w,d)=>{if(i<n-1){pb("pint",w-0.06,0,0,w,1.5,d,MLB);pb("glass",w-0.04,1.5,0,w-0.02,2.1,d,MDC.cel);pcol(w-0.06,0,w,d,2.1);}
      CY("lac",1.45,0,1.7,0.3,0.12,MLG,12);pb("lac",1.25,0.12,1.5,1.65,0.42,1.9,MLG);RB("cuero",1.17,0.42,1.3,1.73,0.54,2.5,0.05,c,{n:1});RB("cuero",1.17,0.5,0.72,1.73,0.62,1.4,0.05,c,{n:1,rx:0.5});RB("cuero",1.3,0.86,0.5,1.6,0.96,0.74,0.04,c,{n:1});pcol(1.15,0.6,1.75,2.5,0.65);
      CY("lac",2.1,0,1.3,0.1,0.85,MLB,10);LT("porc",2.1,0.85,1.3,[[0,0],[0.08,0],[0.16,0.1],[0.15,0.11],[0.02,0.03],[0,0.03]],MLB,{seg:12});pcol(1.95,1.15,2.25,1.45,0.95);TB("lac",[[2.1,0.85,1.15],[2.1,1.9,1.1],[1.7,2.05,1.3],[1.5,1.85,1.6]],0.025,MLB,{seg:6});RB("lac",1.32,1.72,1.5,1.68,1.82,1.75,0.03,MLB,{n:1});
      TB("lac",[[2.0,0.7,1.5],[1.95,0.85,1.9],[1.8,0.9,2.0]],0.02,MLG,{seg:6});pb("lac",1.55,0.88,1.9,1.95,0.93,2.2,MLB);});mlMuro("b",0,0.01,0.01,()=>{});}
  for(let i=0;i<n;i++)mlSuelta(i*p+0.1,D-2.4>3.7?3.75:99,1.2,0.5,0,(w)=>mdLavabo(w,R,1));if(W>5)mlSuelta(W-2.8,D-2.2,1.4,0.65,2,(w,d)=>mdEscritorio(w,d,R));mdTirado(R,20);};
/* ---- kinesiología: camillas, paralelas, escalera sueca, bicicletas, balones, colchonetas ---- */
MD.kine=function(R,o){const W=ML.W,D=ML.D;mdPiso(0x8fa39c,"lac");
  mlTramo(o.v?"r":"b",1.1,0.2,(w,d,i)=>{if(i%4===3)return;for(const x of [0.04,w-0.09])pb("wood",x,0,0,x+0.05,2.5,0.12,MDC.madera);for(let y=0.2;y<2.45;y+=0.17)if(R()<0.93)TB("wood",[[0.06,y,0.13],[w-0.06,y,0.13]],0.018,MDC.madera,{seg:6});pcol(0,0,w,0.17,2.5);},0.3);
  for(let z=1.2,i=0;z<D-2.6&&i<5;z+=2.1,i++)mlMuro("l",z,1.95,0.7,(w)=>mdCamilla(w,R,mlRGB(0x2a4a7a)));
  if(W>6)mlSuelta(W*0.42,1.5,3.2,0.8,0,(w,d)=>{for(const z of [0.06,d-0.1]){for(const x of [0.2,w/2,w-0.25])pb("met",x,0,z,x+0.05,0.9,z+0.05,MLB);TB("wood",[[0,0.93,z+0.02],[w,0.93,z+0.02]],0.022,MDC.madera,{seg:8});pcol(0,z-0.02,w,z+0.06,0.95);}pb("goma",0,0.005,0.1,w,0.02,d-0.1,MLV);});
  if(W>8)for(let i=0;i<Math.min(4,Math.floor(W/3.4));i++)mlSuelta(W-1.5-i*1.5,D-2.7,0.6,1.2,0,()=>{if(i===1){RB("met",0.1,0.05,0.1,0.5,0.35,1.1,0.05,MLV,{n:1});pcol(0.1,0.1,0.5,1.1,0.35);return;}pb("met",0.26,0,0.1,0.34,0.08,1.1,MLN);for(const z of [0.1,1.05])pb("met",0.05,0,z,0.55,0.06,z+0.06,MLN);CY("dark",0.3,0.3,0.85,0.06,0.06,MLN,8);pb("met",0.27,0.06,0.28,0.33,0.85,0.34,MLG);RB("cuero",0.18,0.85,0.15,0.42,0.92,0.45,0.03,MLN,{n:1});pb("met",0.27,0.06,0.85,0.33,1.05,0.91,MLG);TB("goma",[[0.08,1.1,0.8],[0.3,1.05,0.9],[0.52,1.1,0.8]],0.02,MLN,{seg:6});RB("lac",0.24,0.12,0.62,0.36,0.5,1.12,0.05,MLB,{n:1});pcol(0.1,0.1,0.5,1.1,1.05);});
  for(const [x,z,r,c] of [[W*0.38,D-2.4,0.32,0x3a7ac0],[W*0.5,D-2.2,0.26,0xc84a3a]])mlSuelta(x,z,r*2,r*2,0,()=>{SPH("goma",r,r,r,r,mlRGB(c),4);pcol(r*0.4,r*0.4,r*1.6,r*1.6,r*1.6);});
  for(let i=0;i<3;i++)mlSuelta(W*0.4+i*0.2,3.2+i*1.1,1.8,0.8,0,(w,d)=>pb("cuero",0,0,0,w,0.05,d,mlPick(R,[MDC.azul,MDC.piel,MLV])));
  PF=ML.pf;if(W>6)pb("glass",W*0.4,0.4,0.005,W*0.4+3,2.1,0.015,MLB);mdTirado(R,14);};
/* ---- espera, recepción, enfermería, baños, archivo ---- */
MD.espera=function(R,o){const W=ML.W,D=ML.D;if(!o.sinPiso)mdPiso(0xcac8c0);for(let z=0.9;z+0.5<D-1.2;z+=1.7)for(let x=0.7;x+2.3<W-0.5;x+=3.0){const r=R();if(r<0.22)continue;if(r<0.36)mlSuelta(x,z,2.3,0.9,0,(w)=>{RB("met",0,0.02,0,w,0.36,0.5,0.03,MLG,{n:1});pcol(0,0,w,0.5,0.36);});else mlSuelta(x,z,2.3,0.5,0,()=>mlBancada(4));}mdTirado(R,20);};
MD.recepcion=function(R,o){const W=ML.W,D=ML.D,c=o.c||MDC.azul,w0=Math.min(W-2.2,9);mlSuelta((W-w0)/2,1.6,w0,0.75,0,(w,d)=>{pb("lac",0,0.06,0.05,w,1.08,d-0.05,MLB);pb("dark",0.03,0,0.1,w-0.03,0.06,d-0.1,MLN);pb("wood",-0.02,1.08,0.3,w+0.02,1.12,d,MDC.madera);pb("lac",0,0.72,-0.25,w,0.76,0.3,MLB);pb("lac",0,0.5,d-0.05,w,0.62,d-0.045,c);pcol(0,-0.25,w,d,1.12);
      for(let x=0.5;x<w-0.6;x+=1.7)if(R()<0.6){mdPantalla(x,0.82,-0.05,0.45);}for(let x=1.4;x<w-0.4;x+=1.7){pb("glass",x,1.12,0.5,x+0.02,1.75,d,MDC.cel);if(R()<0.5)pb("glass",x-1.2,1.12,0.6,x-0.1,1.7,0.615,MDC.cel);}});
  for(let x=(W-w0)/2+0.6;x<(W+w0)/2-0.6;x+=1.7)mlSuelta(x,0.55,0.6,0.6,0,()=>mdGiro(R));PF=ML.pf;pb("lac",W/2-1.6,1.9,0.01,W/2+1.6,2.5,0.05,c);pb("lac",W/2-1.35,2.1,0.05,W/2-0.95,2.3,0.06,MLB);pb("lac",W/2-0.75,2.15,0.05,W/2+1.2,2.25,0.06,MLB);
  mlSuelta(0.2,D-1.9,0.45,0.4,0,()=>{pb("lac",0,0,0,0.45,1.45,0.4,c);pb("porc",0.06,0.95,0.4,0.39,1.35,0.402,mlRGB(0x101418));pcol(0,0,0.45,0.4,1.45);});mdTirado(R,22);};
MD.enfermeria=function(R,o){const W=ML.W,D=ML.D;mdPiso(0xd0d4d0);mlTramo("b",1.2,0.52,(w)=>mdLavabo(w,R,o.v),0.2);mlMuro("l",1.0,1.9,0.68,(w)=>mdCamilla(w,R));if(D>5)mlMuro("l",3.2,1.9,0.68,(w)=>mdCamilla(w,R));mlSuelta(0.75,2.95,0.4,0.4,0,mdAtril);mlSuelta(W*0.5,1.6,0.6,0.42,0,()=>mdCarro(R));mlSuelta(W*0.5+1.1,2.2,0.6,0.42,1,()=>mdCarro(R));
  if(W>4)mlSuelta(1.0,2.9,1.6,0.1,0,(w)=>mdBiombo(w));mlMuro("r",0.8,1.5,0.45,(w,d)=>mlRepisas(w,d,2,R,["frasco","remedio"],MLB,null,0.4));mdTirado(R,18);};
MD.banos=function(R){const W=ML.W,D=ML.D;mdPiso(0xbfc6c6);PF=ML.pf;pb("cer",0,0,-0.02,W,2.2,-0.01,MLB);const n=Math.floor((W-0.4)/1.05);for(let i=0;i<n;i++)mlMuro("b",0.2+i*1.05,1.05,1.6,(w,d)=>{pb("lac",0,0.15,0,0.03,1.95,d,mlRGB(0x7f8c90));pcol(0,0,0.04,d,1.95);pb("lac",0.03,0.15,d-0.03,0.2,1.95,d,mlRGB(0x7f8c90));if(R()<0.7)pb("lac",w-0.05,0.15,d,w-0.02,1.95,d+0.62,mlRGB(0x8a979b));
      LT("porc",0.55,0,0.5,[[0,0],[0.14,0],[0.12,0.2],[0.2,0.38],[0.2,0.41],[0.14,0.41],[0.1,0.25],[0,0.22]],MLB,{seg:12});pb("porc",0.35,0.36,0.02,0.75,0.78,0.22,MLB);pcol(0.33,0,0.77,0.72,0.45);});
  mlMuro("r",2.4,Math.min(2.4,D-4),0.55,(w,d)=>{pb("marmol",0,0.78,0,w,0.84,d,mlRGB(0xb0aca4));pb("lac",0,0.6,0.02,w,0.78,d-0.04,MLG);for(let x=0.3;x<w-0.3;x+=0.8){CY("porc",x+0.1,0.841,0.28,0.17,0.02,MLB,12);pb("cromo",x+0.08,0.86,0.04,x+0.12,1.0,0.16,MLM);}pb("glass",0.05,1.1,0.01,w*0.6,1.9,0.02,MLB);pcol(0,0,w,d,0.86);});mdTirado(R,12);};
MD.archivo=function(R){const W=ML.W,D=ML.D;mdPiso(0xb6b2a8);for(let z=0.2;z+0.6<D-1.4;z+=1.5)mlSuelta(0.2,z,Math.min(W-1.8,6),0.42,0,(w,d)=>{for(let x=0;x<=w-0.03;x+=(w-0.03)/Math.max(1,Math.round(w/1.2)))for(const q of [0,d-0.03])pb("met",x,0,q,x+0.03,2.1,q+0.03,MLG);for(const y of [0.1,0.6,1.1,1.6,2.07]){pb("met",0,y,0,w,y+0.025,d,MLG);if(y<2)mlProductos(0.05,w-0.05,y+0.025,0.05,0.35,"libro",R,0.85);}pcol(0,0,w,d,2.1);});mdTirado(R,40,[0xe6e4dc,0xe0dccc,0xd8cfae]);};
/* ---- sector dañado: lo que no se sabe cómo es. Losa agrietada, tabiques y cielo caídos, montones que se rodean ---- */
function mdMonton(w,d,R,alto){const n=Math.round(w*d*4.5);pb("conc",0.1,0,0.1,w-0.1,alto*0.35,d-0.1,cmul(MDC.horm,0.75));pcol(0.05,0.05,w-0.05,d-0.05,alto*0.8);
  for(let i=0;i<n;i++){const x=w*(0.1+0.8*R()),z=d*(0.1+0.8*R()),k=1-Math.max(Math.abs(x/w-0.5),Math.abs(z/d-0.5))*1.7,s=0.16+R()*0.34;RB("conc",x-s,alto*k*0.5-0.03,z-s*0.7,x+s,alto*k*0.5+s*0.9,z+s*0.7,0.01,cmul(MDC.horm,0.65+R()*0.4),{n:1,ry:R()*3,rx:(R()-0.5)*0.9});}
  for(let i=0;i<5;i++){const x=w*(0.2+0.6*R()),z=d*(0.2+0.6*R()),a=R()*6.28;aseg("met",WPd(x,alto*0.5,z),WPd(x+Math.cos(a)*0.4,alto*0.9+R()*0.4,z+Math.sin(a)*0.3),0.018,MDC.oxido);}}
MD.dano=function(R,o){const W=ML.W,D=ML.D,A=W*D;PF=ML.pf;for(const r of rectMinus(0,W,0,D,ML.piso?[{a0:ML.piso[0],a1:ML.piso[2],y0:ML.piso[1],y1:ML.piso[3]}]:[]))pb("conc",r[0],0.004,r[2],r[1],0.007,r[3],mlRGB(0x8e8a82),1|2|8|16|32);
  for(let i=0,n=Math.ceil(A/34);i<n;i++)for(let k=0;k<6;k++){const w=1.3+R()*1.9,d=1.0+R()*1.4,x=R()*(W-w),z=R()*(D-1.2-d);if(!mlLibre(x-0.75,z-0.75<0?0:z-0.75,Math.min(W,x+w+0.75),z+d+0.75)&&!(x<0.75&&mlLibre(0,Math.max(0,z-0.75),x+w+0.75,z+d+0.75)))continue;if(mlSuelta(x,z,w,d,0,(a,b)=>mdMonton(a,b,R,0.7+R()*0.9)))break;}
  // tabiques a medio caer: un tramo en pie con la estructura a la vista y el resto quebrado
  for(let i=0,n=Math.ceil(A/45);i<n;i++)for(let k=0;k<5;k++){const L=1.6+R()*1.8,x=R()*(W-L),z=0.8+R()*Math.max(0.1,D-3);if(mlSuelta(x,z,L,0.14,0,(w,d)=>{const q=w*(0.35+R()*0.3);pb("pint",0,0,0.03,q,ML.h*0.75,0.11,MDC.yeso);pb("pint",q,0,0.03,w,0.5+R()*0.7,0.11,MDC.yeso);for(let u=q;u<w;u+=0.4)pb("zinc",u,0,0.04,u+0.05,ML.h-0.5-R()*0.8,0.1,MLG);pcol(0,0,w,d,1.4);}))break;}
  // cielo colgando: perfiles torcidos, hoyos oscuros y planchas en el suelo
  PF=ML.pf;for(let i=0,n=Math.ceil(A/16);i<n;i++){const x=0.3+R()*(W-1.8),z=0.3+R()*(D-1.8);if(mdHoyo(ML.cielo,x-0.1,z-0.1,x+1.4,z+1.3))continue;pb("dark",x,ML.h-0.012,z,x+0.7+R()*0.6,ML.h-0.006,z+0.6+R()*0.6,MLN,1|2|4|16|32);aseg("met",WPd(x,ML.h,z),WPd(x+0.5+R()*0.6,ML.h-0.45-R()*0.5,z+0.3),0.025,MLG);if(mlLibre(x,z,x+0.7,z+0.7))pb("pint",x,0.008,z,x+0.62,0.03,z+0.5,MDC.yeso,8);}
  mdTirado(R,Math.min(60,Math.round(A*0.5)),[0xb8b2a6,0x9c968a,0xd8d4ca,0x6a665e]);};
