/* Metrorunners · js/mundo/maipu-piscina.js — la piscina municipal de Maipú (Maipú real): vaso de 50 m hundido de verdad, piscina chica, camarines
   de dos pisos, pabellón de listones negros y el parque que la rodea.
   Fuentes: planta de OpenStreetMap, satélite y ocho fotos de Wikimedia Commons (2023 y 2025). El vaso va vacío, con sedimento rojizo y agua
   verde en la parte honda, tal como se ve en el satélite. Por dentro, los camarines y el segundo piso son estimados.
   El hoyo está en CONFIG.piscinaReal (nivel.js y maipu-lejos.js lo recortan del suelo). Marco del recinto: coordenadas del mundo. Script clásico. */
"use strict";
LJ_SIN.push([104,252.5,-391,-236]);
const PISC={H:CONFIG.piscinaReal.hoyo,AGUA:-2.75,T:[161,197,-300,-240],Y:0.15, // borde de baldosas alrededor del vaso
  // fondo del vaso: [z, profundidad]
  F:[[-294,-1.2],[-277,-1.6],[-262,-2.5],[-254,-3.3],[-244,-3.4]]};
const PIC={azul:C3(0x5f8ea6),azulO:C3(0x3f6478),borde:C3(0xb7ad98),reja:C3(0x1d2740),blanco:C3(0xc6c6be),celeste:C3(0x6aa0b4),liston:C3(0x1b1d20),naranja:C3(0xb0481e),lona:C3(0x2450a0)};
const piFondo=z=>{const F=PISC.F;for(let i=0;i<F.length-1;i++)if(z<=F[i+1][0])return lerp(F[i][1],F[i+1][1],(z-F[i][0])/(F[i+1][0]-F[i][0]));return F[F.length-1][1];};
function piscinaConstruir(){
  orFr(0,0,0);AS=ASTAT;ACH="@or9.3";ACM=[1,1,1];AIN=null;AGR=0;ACELL=-1;const R=aRand(340);piVaso(R);piBorde(R);piChica(R);piParque(R);ACELL=-1;AS=null;ACH="";pyFr();
  camarinesConstruir();pabellonConstruir();
  bEdificio({id:333,x:235.6,z:-266.6,ang:0,W:13.8,L:14.4,v:2.5,ye:3.5,yc:4.6,techo:"b",vuelo:0.2,col:0xc6c6be,zocalo:0x6aa0b4,colT:0xb4b8b8,vanos:{e:REV(3,1.6,4.2,2,1.6),n:REV(2,2,6,2,1.6)},frentes:[{s:"w",t0:2,t1:6.4,d:6.5,tipo:"abierta",baja:0.2,rubro:"bombas",cortina:0x5a7a88,caja:[3.6,2,"workshop"]},{s:"w",t0:8.4,t1:12,tipo:"cerrada",cortina:0x5a7a88}]});
  bEdificio({id:334,x:230.2,z:-283.6,ang:0,W:5.8,L:9.2,v:2.3,ye:3,yc:3.6,techo:"b",vuelo:0.3,col:0xc6c6be,zocalo:0x6aa0b4,colT:0xb9bcbc,frentes:[{s:"w",t0:1.4,t1:5.8,d:5.2,tipo:"abierta",baja:0.15,rubro:"almacen",cortina:0x4a6a8a,caja:[3.5,4.4,"civilian"]}]});
  bEdificio({id:335,x:191.6,z:-304,ang:0,W:5.8,L:3.6,v:2.1,ye:2.9,techo:"plano",col:0x9c9a90,zocalo:0x6a6c68,frentes:[{s:"w",t0:1,t1:2.6,tipo:"tapiada"}]});
  piSuelo();}
B_RUBROS.bombas={rotulo:"SALA DE BOMBAS",muro:0x9aa6a4,piso:["conc",0x74746c],arma(w,d,y,R){const C=BC,az=C3(0x2f5a74);
  for(const a of [0.9,2.1]){acylL("met",a,y+0.2,d-1.2,0.48,1.5,16,az,true);acylL("met",a,y,d-1.2,0.52,0.2,16,C.grisO,true);acylL("met",a,y+1.7,d-1.2,0.2,0.2,10,C.grisO,true);orCol(a-0.48,d-1.68,a+0.48,d-0.72,y,y+1.8);aseg("met",[a,y+0.6,d-1.7],[a,y+0.6,d-2.4],0.12,C.metal);}aseg("met",[0.3,y+0.6,d-2.4],[w-0.4,y+0.6,d-2.4],0.14,C.metal);orCol(0.3,d-2.5,w-0.4,d-2.3,y+0.5,y+0.7);aseg("met",[0.3,y+0.6,d-2.4],[0.3,y+2.4,d-2.4],0.14,C.metal);
  for(let i=0;i<5;i++){const a=0.5+i%3*0.5,b=0.6+Math.floor(i/3)*0.5;acylL("plas",a,y,b,0.18,0.42,10,C3([0x2f5a8a,0xb8b4a8,0x3a5a46][i%3]),true);orCol(a-0.16,b-0.16,a+0.16,b+0.16,y,y+0.42);}}};
/* ---- el vaso ---- */
function piVaso(R){const {x0,x1,z0,z1}=PISC.H,C=PIC,Y=PISC.Y,g=0.3,m=1,caja=(a0,a1,b0,b1,y0,y1)=>addBox((a0+a1)/2,y0,(b0+b1)/2,a1-a0,y1-y0,b1-b0,"f");
  // fondo en franjas de 1 m (choque) y en paños lisos (dibujo): gris claro, sedimento rojizo y barro
  for(let z=z0;z<z1;z+=m){const y=piFondo(z+m/2);caja(x0,x1,z,z+m,y-0.5,y);}
  for(let i=0;i<PISC.F.length-1;i++){const [a,p]=PISC.F[i],[b,q]=PISC.F[i+1],n=Math.ceil((b-a)/4);for(let k=0;k<n;k++){const u=lerp(a,b,k/n),v=lerp(a,b,(k+1)/n),c=v<=-276?C3(0xaaa698):v<=-261?C3(0x7c4a24):C3(0x3a3c24);lq("conc",[x0,lerp(p,q,(k+1)/n),v],[x1,lerp(p,q,(k+1)/n),v],[x1,lerp(p,q,k/n),u],[x0,lerp(p,q,k/n),u],c);}}
  // muros del vaso: celeste desteñido con franja de mugre, y choque hasta el borde
  const muro=(s,c,t0,t1)=>{const n=Math.round((t1-t0)/2.5);for(let i=0;i<n;i++){const u=lerp(t0,t1,i/n),v=lerp(t0,t1,(i+1)/n),f=s==="n"?piFondo(z1):s==="s"?piFondo(z0):Math.min(piFondo(u),piFondo(v)),h=Math.max(f,-1.5+R()*0.12),k=cmul(C.azul,0.85+R()*0.2);orCara("azu",s,c,u,v,h,Y-0.02,k);if(f<h)orCara("azu",s,c,u,v,f,h,cmul(C3(0x5a5a40),0.85+R()*0.25));}};
  muro("e",x0+g,z0,z1);muro("w",x1-g,z0,z1);muro("s",z0+g,x0,x1);muro("n",z1-g,x0,x1);caja(x0,x0+g,z0,z1,-3.9,Y);caja(x1-g,x1,z0,z1,-3.9,Y);caja(x0+g,x1-g,z0,z0+g,-3.9,Y);caja(x0+g,x1-g,z1-g,z1,-3.9,Y);
  for(const r of [[x0,z0,x0+g+0.05,z1],[x1-g-0.05,z0,x1,z1],[x0+g,z0,x1-g,z0+g+0.05],[x0+g,z1-g-0.05,x1-g,z1]])orPlano("conc",...r,Y+0.02,true,C3(0xc4c2b8));
  // líneas de pista, sedimento y charcos
  for(let i=1;i<8;i++){const x=lerp(x0,x1,i/8);for(let z=z0+2;z<z1-3;z+=2)if(R()>0.25){const a=piFondo(z)+0.02,b=piFondo(z+1.9)+0.02;lq("pint",[x-0.12,b,z+1.9],[x+0.12,b,z+1.9],[x+0.12,a,z],[x-0.12,a,z],cmul(C.azulO,0.7+R()*0.4));}}
  lq("marmol",[x0+g,PISC.AGUA,z1-g],[x1-g,PISC.AGUA,z1-g],[x1-g,PISC.AGUA,-259.8],[x0+g,PISC.AGUA,-259.8],C3(0x24361c));for(let i=0;i<26;i++)orEn(x0+1+R()*24,-258+R()*13,R()*3,0,()=>lq("lac",[0,PISC.AGUA+0.012,0.5],[0.5,PISC.AGUA+0.012,0.6],[0.6,PISC.AGUA+0.012,0],[0.05,PISC.AGUA+0.012,0.05],C3([0x4a5a2a,0x5a4a24,0x2e4420][i%3])));
  // peldaños de la esquina nororiente, escalas de acero y un derrumbe que deja salir por la parte honda
  for(let i=0;i<4;i++){const a=x1-g-0.5*(4-i)-0.2;orB("conc",a,z0+g,a+0.5+(i===3?0.2:0),z0+3.3,-1.25,-1.25+0.34*(i+1),C3(0xb4b0a2));caja(a,a+0.5+(i===3?0.2:0),z0+g,z0+3.3,-1.25,-1.25+0.34*(i+1));}
  for(const [x,z,e] of [[x0+g,-285,1],[x1-g,-281,-1],[x0+g,-251,1],[x1-g,-252,-1]])for(const d of [0,0.55]){aseg("cromo",[x+e*0.12,-1.1,z+d],[x+e*0.12,0.75,z+d],0.045,BC.metal);aseg("cromo",[x+e*0.12,0.75,z+d],[x-e*0.6,0.75,z+d],0.045,BC.metal);aseg("cromo",[x-e*0.6,0.75,z+d],[x-e*0.6,Y,z+d],0.045,BC.metal);if(!d)for(let h=-1;h<0.1;h+=0.3)aseg("cromo",[x+e*0.12,h,z],[x+e*0.12,h,z+0.55],0.04,BC.metal);}
  for(let i=0;i<9;i++){const h=-3.3+i*0.4,w=4.2-i*0.36,z=-250.5;orB("conc",x0+g,z-w/2,x0+g+w,z+w/2,h-0.1,h+0.3-(i%2)*0.04,cmul(C3(0x8a867a),0.85+R()*0.25));caja(x0+g,x0+g+w,z-w/2,z+w/2,h-0.1,h+0.3);}
  for(let i=0;i<5;i++)orEn(172+i*3.6+R(),-284+R()*14,R()*3,0,()=>{const y=piFondo(-276);if(i%2)RB("plas",0,y+0.2,0,0.5,y+0.26,0.5,0.02,BC.blanco);else orB("caj",0,0,0.6,0.5,y,y+0.4,C3(0x8a6c44));});}
/* ---- borde, reja, quitasoles y postes ---- */
function piReja(a0,b0,a1,b1,h,R,k){const l=Math.hypot(a1-a0,b1-b0),n=Math.max(1,Math.round(l/0.4)),Y=PISC.Y,u=(a1-a0)/l,v=(b1-b0)/l;for(const y of [0.12,h-0.08])aseg("fierro",[a0,Y+y,b0],[a1,Y+y,b1],0.045,k);for(let i=0;i<=n;i++){const p=i%7===0;if(!p&&R()<0.06)continue;const x=a0+u*l*i/n,z=b0+v*l*i/n;aseg("fierro",[x,Y,z],[x,Y+(p?h+0.06:h),z],p?0.07:0.022,k);}orCol(Math.min(a0,a1)-0.04,Math.min(b0,b1)-0.04,Math.max(a0,a1)+0.04,Math.max(b0,b1)+0.04,Y,Y+h);}
function piToldo(x,z,g,caido){orEn(x,z,g,0,()=>{const Y=PISC.Y,k=PIC.lona,h=caido?0.9:2.2,w=1.5,t=[0,h+0.9,0],P=[[-w,h,-w],[w,h,-w],[w,h*(caido?0.2:1),w],[-w,h,w]].map(p=>[p[0],p[1]+Y,p[2]]);t[1]+=Y;for(let i=0;i<4;i++){const a=P[(i+1)%4],b=P[i];if(!SIN_DIBUJO){fePano(b,a,t,cmul(k,0.8+i*0.08),x+z+i*1.7,null,caido?0.15:0.08);if(!caido){feFaldon(b,a,cmul(k,0.8),x+i,0.2,null);aseg("met",b,a,0.02,BC.metal);}}aseg("met",[b[0],b[1],b[2]],[b[0],Y,b[2]],0.04,BC.metal);}if(!caido)for(const p of P)orCol(p[0]-0.04,p[2]-0.04,p[0]+0.04,p[2]+0.04,Y,p[1]);});}
function piBorde(R){const [x0,x1,z0,z1]=PISC.T,C=PIC,Y=PISC.Y;for(const r of [[x0,z0,186,z0],[190,z0,x1,z0],[x0,z0,x0,-276],[x0,-273,x0,z1],[x0,z1,x1,z1],[x1,z0,x1,-270.4],[x1,-267,x1,z1]])piReja(...r,1.25,R,C.reja);
  for(const [x,z,e] of [[x0,-288,1],[x0,-256,1],[x1,-284,-1],[x1,-250,-1]])for(let i=0;i<12;i++){const a=i/12*6.2832,b=(i+1)/12*6.2832;aseg("plas",[x+e*0.09,Y+0.8+Math.sin(a)*0.3,z+Math.cos(a)*0.3],[x+e*0.09,Y+0.8+Math.sin(b)*0.3,z+Math.cos(b)*0.3],0.1,i%3?C.naranja:BC.blanco);}
  piToldo(163.2,-262,0.1,false);piToldo(194.4,-289,-0.1,false);piToldo(194,-256,0.7,true);
  // postes altos de luz con brazo curvo
  for(const [x,z,e] of [[163,-298,1],[163,-270,1],[163,-243,1],[195,-298,-1],[195,-272,-1],[195,-243,-1]]){acylL("met",x,Y,z,0.09,8,8,BC.metal,false);aseg("met",[x,Y+8,z],[x+e*0.5,Y+8.6,z],0.1,BC.metal);aseg("met",[x+e*0.5,Y+8.6,z],[x+e*1.7,Y+8.6,z],0.08,BC.metal);orB("met",x+e*1.7-0.25,z-0.1,x+e*1.7+0.25,z+0.1,Y+8.52,Y+8.62,BC.grisO);orCol(x-0.09,z-0.09,x+0.09,z+0.09,Y,Y+7);}
  // tela grande y oscura del lado sur, rajada y sin letras
  for(const x of [171,176,181,186,191])orBC("met",x-0.05,-239.05,x+0.05,-238.95,Y,Y+4.2,BC.grisO);for(let i=0;i<8;i++){const a=171+i*2.5,b=a+2.5,l=i===5?2.6:1.5;for(const q of [1,-1]){const A=[a,Y+l,-239.1],B=[b,Y+(i===4?2.6:1.5),-239.1],D=[b,Y+4.1,-239.1],E=[a,Y+4.1,-239.1];if(q>0)lq("fab",A,B,D,E,C3(0x34383e));else lq("fab",B,A,E,D,C3(0x2a2e33));}}
  // sillas de plástico blancas y una torre de salvavidas
  for(let i=0;i<9;i++)rbSilla(i<5?162.4+R()*1.2:194+R()*1.4,-294+i*5.4,R()*6,Y,0xc6c6be,R()<0.5);
  orEn(193,-266,0,0,()=>{for(const a of [0,1])for(const b of [0,1])aseg("wood",[a*1.1,Y,b*1.1],[0.2+a*0.7,Y+2,0.2+b*0.7],0.08,BC.blanco);orB("wood",0.1,0.1,1,1,Y+2,Y+2.08,BC.blanco);orB("wood",0.9,0.1,0.98,1,Y+2.08,Y+2.9,C.naranja);orCol(0.1,0.1,1,1,Y,Y+2.08);});}
function piChica(R){const C=PIC,Y=PISC.Y;for(const r of [[203.6,-256.8,209.4,-251.4],[202,-250,210.8,-243.6]]){const [a,b,c,d]=r,e=0.3;orPlano("pytab",a+e,b+e,c-e,d-e,Y+0.05,true,C.azul);for(const q of [[a,b,c,b+e],[a,d-e,c,d],[a,b+e,a+e,d-e],[c-e,b+e,c,d-e]])orBC("conc",...q,Y,Y+0.3,C3(0xb9b7ac));}
  for(let i=0;i<10;i++)orEn(203+R()*6.5,-249+R()*4.4,R()*3,0,()=>lq("lac",[0,Y+0.06,0.5],[0.5,Y+0.06,0.6],[0.6,Y+0.06,0],[0.05,Y+0.06,0],C3(0x5a4a2a)));piReja(200.6,-258.4,200.6,-241.4,1.1,R,C.celeste);piReja(200.6,-258.4,207,-258.4,1.1,R,C.celeste);piReja(200.6,-241.4,212.4,-241.4,1.1,R,C.celeste);}
function piParque(R){const Y=PISC.Y,BL=C3(0xb4b8b8);
  // cierre de malla del recinto, con pasos abiertos
  const malla=(x0,z0,x1,z1,A=2.4,k=C3(0x4a4e50))=>{const l=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(l/3));for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n),z=lerp(z0,z1,i/n);aseg("met",[x,Y,z],[x,Y+A,z],0.07,k);}for(let h=0.1;h<A;h+=A>3?0.42:0.75)aseg("met",[x0,Y+h,z0],[x1,Y+h,z1],0.022,k);orCol(Math.min(x0,x1)-0.04,Math.min(z0,z1)-0.04,Math.max(x0,x1)+0.04,Math.max(z0,z1)+0.04,Y,Y+A);};
  malla(104.5,-388,104.5,-330);malla(104.5,-326,104.5,-239.6);// hacia el parque del sur, malla blanca de casi cuatro metros
  malla(104.5,-239.6,128,-239.6,3.8,BL);malla(131,-239.6,160,-239.6,3.8,BL);malla(198,-239.6,200,-239.6,3.8,BL);malla(204,-239.6,219.4,-239.6,3.8,BL);
  // canastillo de basura, mesas de cemento y juegos de agua secos
  for(const [x,z,g] of [[150,-296,0.2],[128,-298,-0.4],[176,-322,0.5],[206,-289,0.9],[226,-289,0],[120,-262,0.3]])orEn(x,z,g,0,()=>{orBC("conc",0,0,1.8,0.8,Y+0.68,Y+0.76,BC.gris);orBC("conc",0.7,0.25,1.1,0.55,Y,Y+0.68,BC.gris);for(const b of [-0.6,1.1]){orBC("conc",0.1,b,1.7,b+0.3,Y+0.38,Y+0.45,BC.gris);for(const a of [0.3,1.3])orB("conc",a,b+0.05,a+0.2,b+0.25,Y,Y+0.38,BC.gris);}});
  for(const [x,z] of [[214,-272],[158,-282],[199,-262]]){RB("plas",x,Y,z,x+0.5,Y+0.95,z+0.5,0.05,C3(0x9a8a2a));orCol(x,z,x+0.5,z+0.5,Y,Y+0.95);}}
// [x, z, alto, tipo] según las copas del satélite
const PI_ARB=[[117,-352,13,1],[125,-357,14,0],[121,-341,13,0],[127,-344,12,1],[133,-322,11,1],[146,-326,14,1],[153,-333,13,1],[144,-306,12,1],[133,-282,12,0],[142,-276,10,0],[168,-350,11,0],[157,-352,9,0],[175,-339,10,1],[187,-354,9,2],[190,-331,10,0],[191,-318,13,0],[186,-310,11,0],[204,-328,13,1],[202,-317,13,0],[208,-312,11,1],[221,-304,13,0],[214,-297,12,1],[208,-354,14,1],[205,-343,12,0],[206,-366,13,1],[232,-303,12,0],[241,-307,13,1],[250,-306,12,0],[246,-292,12,0],[250,-278,11,0],[205,-262,10,0],[216,-263,11,1],[198.8,-250,9,2],[225.5,-261,7,0],[130,-376,13,1],[152,-374,14,1],[174,-372,13,0],[194,-376,13,1],[112,-374,12,0]];
function piSuelo(){const Y=PISC.Y,R=aRand(341),q=(k,a,b,c,d,h,col)=>pzPiso(k,[[a,c],[b,c],[b,d],[a,d]],Y+h,col),{x0,x1,z0,z1}=PISC.H,[t0,t1,u0,u1]=PISC.T,B=0x9c937e;
  q("PZ_HOR",t0,x0,u0,u1,0.02,B);q("PZ_HOR",x1,t1,u0,u1,0.02,B);q("PZ_HOR",x0,x1,u0,z0,0.02,B);q("PZ_HOR",x0,x1,z1,u1,0.02,B);
  for(const [a,b,c,d] of [[104.6,161,-389,-240],[161,197,-389,-300],[197,219,-389,-258.6],[219,235,-300,-268.8],[212.6,219,-258.6,-240]])q("G",a,b,c,d,0.014,0x56643a);q("PZ_HOR",200.6,212.6,-258.6,-241.2,0.018,0x86a0aa);
  q("PZ_HOR",197,232,-269.6,-267.8,0.024,0x9a9484);q("PZ_HOR",219,235.6,-267.8,-252,0.022,0x8e8b80);q("PZ_HOR",227,230.2,-285,-269.6,0.022,0x8e8b80);pzPiso("PZ_HOR",[[198,-298.6],[199.4,-298.6],[221.4,-269.6],[219.6,-269.6]],Y+0.02,0x94846a);
  for(let i=0;i<30;i++)pzMancha(R()<0.6?0:1,R()<0.5?162+R()*2:192+R()*4,Y+0.028,-299+R()*58,0.8+R()*1.6,0.8+R()*1.6,R()*6,0x3a3226);
  let s=3500;for(const [x,z,h,t] of PI_ARB)pzArbol(x,z,h,t,Y+0.002,s++);pzConifera(211,-276.5,12,Y+0.002,s++);
  for(const [x,z,h] of [[118,-242.4,7],[143.5,-240.6,8],[214.5,-237.4,6]])pzPalma(x,z,h,Y+0.005,s++);
  for(let i=0;i<110;i++){const x=106+R()*110,z=-386+R()*144;if(x>160&&x<213&&z>-305||x>136&&x<155&&z>-250)continue;pzMata(x,Y+0.02,z,0.5+R()*1.1,0.25+R()*0.6,R()<0.6?0xb0a070:0x8a9a64);}}
