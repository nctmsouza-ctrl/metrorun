/* Metrorunners · js/mundo/maipu-meds.js — centro médico de Chacabuco × Pajaritos (silueta 2 de la Plaza de Maipú real), hecho a mano: exterior y registro.
   Fuentes (dic. 2026): foto de la esquina de la empresa que puso los vidrios (2019), Street View de Chacabuco (oct. 2024) y de Pajaritos, y satélite.
   De ahí salen: cinco niveles, ventanas corridas, columnas redondas del segundo piso, último piso retirado con terraza, locales, entrada del instituto y portón.
   Supuesto: fachadas sur y poniente (no se ven), altos exactos. Interior: maipu-meds-interior.js. Usa las utilidades de maipu-citypoint.js. Letreros en blanco.
   Ejes reales: e = este, n = norte (m). Juego: x = e+25, z = 12-n. Script clásico: el orden de carga de index.html importa. */
"use strict";
const ME_W=-87.3,ME_E=-35.8,ME_S=142.3,ME_N=176.8,ME_F=[0.15,4.5,8,11.5,15],ME_LOSA=0.35,ME_T=18.4; // lote · niveles · techo del último
const ME_UW=-79.4,ME_UE=-41,ME_US=149.2,ME_UN=172.6;                                             // último piso, retirado
const ME_R=175.2,ME_RW=-73,ME_RE=-43.6;                                                       // vidrio hundido del segundo piso, detrás de las columnas
const ME_ESC=[-66,156,-60.2,159.2],ME_ASC=161;                                                // escala y frente de ascensores
const MEC={panel:C3(0xa3a8b0),junta:C3(0x6a6e73),vid:C3(0x6f8f90),azul:C3(0x1f5fa8),marino:C3(0x232a6a),rojo:C3(0xb8202c),verde:C3(0x1f5a3a),ent:C3(0x1a4fc0),naranjo:C3(0xe07a2a),amar:C3(0xe0c050)};
let MEDSE=null;
function mrMeds(){
  const cx=pyX((ME_W+ME_E)/2),cz=pyZ((ME_S+ME_N)/2),W=ME_E-ME_W,D=ME_N-ME_S;
  const b={cx,cz,W,D,face:"n",kind:"hosp",op:[],lv:[],seed:2,gen:medsDetalle,noDet:false},u=duOf(cx,cz,W/2,D/2,true);u.blds.push(b);MEDSE={u,us:[u]};
  AS=ASTAT;ACH="@meds";ACM=[1,1,1];AIN=null;AGR=0;ACELL=-1;pyFr();
  cpLosa(ME_W,ME_S,ME_E,ME_N,0,ME_F[0]);mePrimero();meAltos();meUltimo();meTechos();
  ACELL=u.id;meLejos();ACELL=-1;AS=null;ACH="";
  mmAdd(cx,cz,W,D);
  mdSectores(MEDSE,ME_LOCALES,ME_F,2,"me",(L,p)=>meMarco(L,p));
  cpRec([ME_W,ME_S,ME_E,ME_N],-0.3,14.9);cpRec([ME_UW,ME_US,ME_UE,ME_UN],14.9,ME_T);
  if(!SIN_DIBUJO){const v=new THREE.Object3D();v.matrixAutoUpdate=false;v.updateMatrixWorld=meVer;scene.add(v);}
}
// solo se dibuja el nivel en que se está; en la escala, también los vecinos; desde la calle, el primero; desde la terraza, el último
function meVer(){const C=camera.position,e=C.x-25,n=12-C.z,den=cpEn(e,n,[ME_W,ME_S,ME_E,ME_N]);let p=0;for(let i=1;i<5;i++)if(C.y>ME_F[i]-0.2)p=i;const esc=cpEn(e,n,[-66.5,155.5,-57,161.5]);
  for(const u of MEDSE.us)if(u.st===2&&u.cer&&u.meshes)for(const m of u.meshes){const c=m.userData.ch;if(!c||c[0]!=="@")continue;const k=+c.slice(2);m.visible=!den?k===0&&deCalle(u,m):k===p||esc&&Math.abs(k-p)<2;}}
// ventana corrida: vidrio verdoso con choque, perfiles delgados cada 1,3 m
function meCinta(s,c,a0,a1,y0,y1){const F=pySal(s,c),n=Math.max(1,Math.round((a1-a0)/1.3));F(a0,a1,y0,y1,-0.14,-0.125,"glass",MEC.vid,true);for(let i=0;i<=n;i++){const a=Math.min(a1-0.05,a0+(a1-a0)*i/n);F(a,a+0.05,y0,y1,-0.18,-0.09,"met",CPC.oscuro);}for(const y of [y0,y1-0.05])F(a0,a1,y,y+0.05,-0.18,-0.06,"met",CPC.alum);}
// juntas de los paneles grises: franjas por antepecho y cortes alternados
function meJuntas(s,c,a0,a1,y0,y1){const o=s==="n"||s==="e"?0.012:-0.012,n=Math.max(1,Math.round((y1-y0)/0.65)),h=(y1-y0)/n;
  for(let i=0;i<n;i++){if(i)pyCara("lac",s,c+o,a0,a1,y0+h*i-0.01,y0+h*i+0.01,MEC.junta);for(let a=a0+(i%2?1.6:3.2);a<a1-0.3;a+=3.2)pyCara("lac",s,c+o,a,a+0.02,y0+h*i,y0+h*(i+1),MEC.junta);}}
const ME_STACK=[-82.2,-76.4]; // ventanas sobre el portón
function meVanosN(){const v=[];for(const f of [2,3])v.push([ME_RW+0.4,ME_E-0.5,ME_F[f]+0.9,ME_F[f]+2.5]);for(const f of [1,2,3])v.push([...ME_STACK,ME_F[f]+0.9,ME_F[f]+2.5]);return v;}
const meVanosE=()=>[[ME_S+0.6,161,ME_F[1]+0.8,ME_F[1]+2.5],[ME_S+0.6,ME_N-0.5,ME_F[2]+0.9,ME_F[2]+2.5],[ME_S+0.6,ME_N-0.5,ME_F[3]+0.9,ME_F[3]+2.5]];
/* ---- pisos dos a cuatro ---- */
function meAltos(){const C=CPC,M=MEC,y0=ME_F[1]-ME_LOSA,T=16,E=meVanosE(),N=meVanosN();
  pyMuro("stuc","e",ME_E,ME_S,ME_N,y0,T,E,M.panel,0.3);pyMuro("stuc","n",ME_N,ME_W,ME_E,y0,T,N.concat([[ME_RW,ME_RE,ME_F[1],7.65]]),M.panel,0.3);
  pyMuro("stuc","s",ME_S,ME_W,ME_E,0,T,[],M.panel,0.3);pyMuro("stuc","w",ME_W,ME_S,ME_N,0,T,[],M.panel,0.3);
  for(const v of E)meCinta("e",ME_E,...v);for(const v of N)meCinta("n",ME_N,...v);
  for(const [a,b] of [[7,8.9],[10.5,12.4],[14,T]]){meJuntas("e",ME_E,ME_S,ME_N,a,b);meJuntas("n",ME_N,ME_RW,ME_E,Math.max(a,7.65),b);}
  meJuntas("n",ME_N,ME_W,ME_STACK[0],3.5,T);meJuntas("n",ME_N,ME_STACK[1],ME_RW,3.5,T);meJuntas("w",ME_W,ME_S,ME_N,0.15,T);meJuntas("s",ME_S,ME_W,ME_E,10.2,T);
  // segundo piso hundido al norte: vidrio atrás, cielo liso y columnas redondas
  meCinta("n",ME_R,ME_RW,ME_RE,ME_F[1]+0.8,7.1);{const F=pySal("n",ME_R);F(ME_RW,ME_RE,ME_F[1],ME_F[1]+0.8,-0.25,0,"stuc",M.panel,true);F(ME_RW,ME_RE,7.1,7.65,-0.25,0,"stuc",C.oscuro,true);}
  pyBC("stuc",ME_RW-0.3,ME_R-0.3,ME_RW,ME_N-0.3,ME_F[1],7.65,M.panel);pyBC("stuc",ME_RE,ME_R-0.3,ME_RE+0.3,ME_N-0.3,ME_F[1],7.65,M.panel);
  pyBC("conc",ME_RW,ME_R-0.1,ME_RE,ME_N,y0,ME_F[1],M.panel);pyPlano("stuc",ME_RW,ME_R,ME_RE,ME_N,7.645,false,C.claro);
  for(const e of [-70.6,-65,-59.4,-53.8,-48.2])acylL("stuc",pyX(e),ME_F[1],pyZ(ME_N-0.5),0.36,7.65-ME_F[1],14,M.panel);
  // gran letrero azul de la esquina, con una figura que corre (sin nombre)
  for(const [s,c,a0,a1] of [["e",ME_E,161.2,ME_N+0.14],["n",ME_N,ME_RE,ME_E+0.14]]){const F=pySal(s,c),g=s==="e"?1:-1,q=g>0?a0+2.4:a1-1.6,X=(u,v,...z)=>F(Math.min(q+g*u,q+g*v),Math.max(q+g*u,q+g*v),...z);F(a0,a1,4.47,7.45,0.02,0.14,"lac",M.azul);cpDisco(s,c,q+g*0.35,6.75,0.17,C.blanco,0.15);
    for(const [a,b,h0,h1] of [[0,0.45,5.9,6.5],[-0.45,0,6.2,6.34],[0.45,0.85,6.02,6.16],[-0.2,0.14,5.45,5.9],[-0.7,-0.2,5.45,5.58],[0.36,0.8,5.6,5.9],[0.68,0.82,5.15,5.6]])X(a,b,h0,h1,0.14,0.15,"lac",C.blanco);
    const w=g>0?6.5:4.4;cpLetraSalud(s,c+0.1,g>0?q+1.5:q-1.4-w,5.75,w,0.85,C.blanco);X(1.5,1.3+w,5.3,5.42,0.14,0.15,"lac",C.blanco);}
  // letrero volado del instituto en el antepecho: letras oscuras y tres barras rojas
  for(const [s,c,a] of [["n",ME_N,-40.6],["e",ME_E,143.4]]){cpLetraSalud(s,c+0.12,a,14.75,3.4,1.15,C.oscuro);const F=pySal(s,c);for(let i=0;i<3;i++)F(a+1.7+i*0.5,a+2.05+i*0.5,16.05,16.5+i*0.2,0.12,0.3,"lac",M.rojo);}
  // restos del revestimiento al pie de la esquina sur
  const R=aRand(22);for(let i=0;i<22;i++){const e=ME_E+0.35+R()*1.1,n=ME_S+0.4+R()*4,q=0.05+R()*0.12;pyB("conc",e,n,e+q*1.4,n+q,0.15,0.15+q*0.7,cmul(C.horm,0.7+R()*0.3));}}
/* ---- primer piso: ropa, telefonía y farmacia a Pajaritos; locales, instituto y portón a Chacabuco ---- */
function mePrimero(){const C=CPC,M=MEC,y=0.15,h=3.05,t=ME_F[1]-ME_LOSA,E=ME_E,N=ME_N;
  pyMuro("stuc","e",E,ME_S,N,y,t,[[143,155.4,y,h],[156.6,164.6,y,h],[165.8,176.2,y,h]],C.oscuro,0.3);
  pyMuro("stuc","n",N,ME_W,E,y,t,[[-43.4,-36.4,y,h],[-50.8,-44.4,y,h],[-58,-51.6,y,h],[-72.8,-58.6,y,3.3],[-82.4,-75.2,y,3.4]],C.oscuro,0.3);
  cpAcceso("e",E,143,155.4,y,h,148.2,150.4);cpAcceso("e",E,156.6,164.6,y,h,159.4,161.8);cpAcceso("e",E,165.8,176.2,y,h,169.4,171.6);
  cpVentanal("n",N,-43.4,-36.4,y,h,1.3,[2.5]);cpAcceso("n",N,-50.8,-44.4,y,h,-48.4,-46.6);cpAcceso("n",N,-58,-51.6,y,h,-55.8,-54);
  // cenefas de color, en el orden real
  const fr=(s,c,a0,a1,col)=>{const F=pySal(s,c);F(a0,a1,3.1,4.4,0.02,0.32,"lac",col);F(a0,a1,3.04,3.1,0,0.34,"met",C.oscuro);F(a0,a1,4.4,4.46,0,0.34,"met",C.alum);};
  fr("e",E,ME_S,156,M.rojo);fr("e",E,156,163,M.ent);fr("e",E,163,N+0.32,M.verde);fr("n",N,-44,E+0.32,M.verde);fr("n",N,-51.2,-44,M.ent);fr("n",N,-58.4,-51.2,C3(0xe6e2d6));fr("n",N,-73,-58.4,M.marino);
  cpLetraSalud("e",E+0.28,145.2,3.4,7.6,0.7,C.blanco);cpDisco("e",E,157.6,3.75,0.42,C.blanco,0.34);cpLetraSalud("e",E+0.28,158.8,3.45,3,0.55,C.blanco);cpLetraSalud("e",E+0.28,165.5,3.55,7.5,0.6,C.blanco);
  cpLetraSalud("n",N+0.28,-43,3.5,5.6,0.55,C.blanco);cpLetraSalud("n",N+0.28,-50,3.5,4,0.5,C.blanco);cpLetraSalud("n",N+0.28,-71.5,3.4,9,0.75,C.blanco);
  {const F=pySal("n",N);F(-57.6,-55.4,3.1,4.4,0.32,0.33,"lac",M.azul);F(-54,-51.6,3.1,4.4,0.32,0.33,"lac",M.amar);F(-61.6,-59,3.3,4.2,0.32,0.34,"lac",M.azul);
    // vitrinas forradas con gráfica: azul y naranja
    for(const [a,b,c] of [[-50.7,-48.6,M.azul],[-46.4,-44.5,M.azul],[-57.9,-56,M.naranjo],[-53.8,-51.7,C3(0xd8dcd6)]])F(a,b,0.3,2.45,-0.14,-0.1,"lac",c);
    // a un lado del portón, aviso azul de estacionamiento; arriba, la cortina a medio enrollar
    F(-86.6,-84.2,0.6,2.9,0.01,0.05,"lac",M.azul);cpDisco("n",N,-85.4,2.45,0.3,C.blanco,0.06);F(-86.2,-84.6,1.2,1.5,0.05,0.06,"lac",C.blanco);F(-82.4,-75.2,2.7,3.4,-0.22,-0.16,"pycor",C.zinc,true);F(-82.4,-75.2,2.62,2.7,-0.24,-0.12,"met",C.alum);}
  for(const [a,b] of [[-75.2,-73],[-87.3,-82.4]])pyCara("stuc","n",N+0.006,a,b,y,t,M.panel);
  // entrada del instituto, hundida: columnas oscuras, murete con baranda en el tramo oriente
  for(const e of [-69,-63.6])pyBC("met",e-0.16,N-0.5,e+0.16,N-0.18,y,3.3,C.oscuro);
  pyB("stuc",-63.4,N-0.28,-58.8,N-0.1,y,0.75,M.panel);for(let i=0;i<4;i++)pyB("met",-63.4,N-0.22,-58.8,N-0.17,0.85+i*0.14,0.88+i*0.14,C.zinc);for(const e of [-63.4,-61.1,-58.85])pyB("met",e,N-0.23,e+0.05,N-0.16,0.75,1.38,C.oscuro);pyCol(-63.4,N-0.28,-58.8,N-0.1,y,1.4);
  cpAcceso("n",ME_R,-72.8,-58.6,y,3.3,-68.4,-65.6);pyBC("stuc",-73,ME_R-0.3,-72.8,N-0.3,y,t,M.panel);pyBC("stuc",-58.6,ME_R-0.3,-58.4,N-0.3,y,t,M.panel);pyPlano("stuc",-72.8,ME_R-0.2,-58.6,N,3.3,false,C.claro);pyBC("stuc",-72.8,ME_R-0.3,-58.6,ME_R-0.05,3.3,t,C.oscuro);
  {const G=pySal("n",ME_R);G(-63.5,-58.8,0.5,2.4,-0.12,-0.08,"lac",M.azul);G(-63.2,-61.6,0.9,2.1,-0.08,-0.07,"lac",C.blanco);G(-61.2,-59.2,0.9,2.1,-0.08,-0.07,"lac",C3(0xbcd8ea));}}
/* ---- último piso retirado, con su letrero verde y naranja ---- */
const ME_VU={e:[[149.8,160.8],[163.5,172.1]],n:[[-78.9,-41.5]],s:[[-78.9,-41.5]]};
function meUltimo(){const C=CPC,M=MEC,a=ME_F[4],y0=a+0.85,y1=a+2.45,T=19.4;
  const f=(s,c,a0,a1,v)=>{pyMuro("stuc",s,c,a0,a1,a,T,v,M.panel,0.3);meJuntas(s,c,a0,a1,y1+0.05,T);};
  f("e",ME_UE,ME_US,ME_UN,ME_VU.e.map(q=>[...q,y0,y1]).concat([[161.5,162.9,a,a+2.2]]));f("n",ME_UN,ME_UW,ME_UE,ME_VU.n.map(q=>[...q,y0,y1]));f("s",ME_US,ME_UW,ME_UE,ME_VU.s.map(q=>[...q,y0,y1]));f("w",ME_UW,ME_US,ME_UN,[]);
  for(const s in ME_VU)for(const q of ME_VU[s])meCinta(s,s==="e"?ME_UE:s==="n"?ME_UN:ME_US,...q,y0,y1);
  {const F=pySal("e",ME_UE);for(const n of [161.45,162.9])F(n,n+0.06,a,a+2.25,-0.32,0.03,"met",C.alum);F(161.45,162.96,a+2.2,a+2.26,-0.32,0.03,"met",C.alum);F(161.52,161.56,a+0.02,a+2.18,0.05,1.3,"met",C3(0x6a6e73));}
  for(const [s,c,q] of [["e",ME_UE,150.6],["n",ME_UN,-50.4]]){cpLetraSalud(s,c,q,18.1,3.2,0.75,C3(0x3f9a3a));cpLetraSalud(s,c,q+3.4,18.1,3.6,0.75,M.naranjo);cpDisco(s,c,q+7.7,18.5,0.36,C.blanco,0.06);}}
function meTechos(){const C=CPC,M=MEC,a=ME_F[4],d=0.3,T=ME_T;
  // terraza alrededor del último piso y baranda sobre el antepecho
  for(const r of [[ME_W+d,ME_S+d,ME_E-d,ME_US],[ME_W+d,ME_UN,ME_E-d,ME_N-d],[ME_W+d,ME_US,ME_UW,ME_UN],[ME_UE,ME_US,ME_E-d,ME_UN]])pyBC("conc",...r,a-ME_LOSA,a,C3(0x8f9692));
  const B=(x0,z0,x1,z1)=>{for(const h of [16.15,16.35,16.55])pyB("met",x0,z0,x1,z1,h,h+0.04,C.oscuro);const L=Math.max(x1-x0,z1-z0),n=Math.round(L/1.5),hz=x1-x0>z1-z0;for(let i=0;i<=n;i++){const q=Math.min(L-0.05,L*i/n);hz?pyB("met",x0+q,z0,x0+q+0.05,z1,16,16.55,C.oscuro):pyB("met",x0,z0+q,x1,z0+q+0.05,16,16.55,C.oscuro);}};
  B(ME_E-0.2,ME_S,ME_E-0.14,ME_N);B(ME_W,ME_N-0.2,ME_E,ME_N-0.14);pyB("met",ME_W-0.03,ME_S-0.03,ME_E+0.03,ME_S+0.32,16,16.06,C.alum);pyB("met",ME_W-0.03,ME_S,ME_W+0.32,ME_N,16,16.06,C.alum);
  pyBC("zinc",ME_UW+d,ME_US+d,ME_UE-d,ME_UN-d,T-ME_LOSA,T,C.techo);
  // equipos del techo, en el sitio en que salen en el satélite
  pyBC("stuc",-68.5,164,-63,168.6,T,T+2.3,M.panel);pyBC("stuc",-62,160.5,-57.5,163,T,T+1.8,M.panel);for(let e=-62;e<-49;e+=2.4)pumayClima(e,158.2,T);for(let e=-78;e<-71;e+=2.3)pumayClima(e,156.4,T);pyBC("met",-57,161,-56.4,168,T+0.25,T+0.8,C.zinc);
  for(const n of [150.5,154,166])pumayClima(-84,n,a);}
function meLejos(){let sd=2201;const V=pyVidrioFalso,y=0.15,E=ME_E-0.2,N=ME_N-0.2;V("e",E,143,155.4,y,3,7,sd++);V("e",E,156.6,164.6,y,3,7,sd++);V("e",E,165.8,176.2,y,3,6,sd++);V("n",N,-43.4,-36.4,y,3,6,sd++);V("n",N,-50.8,-44.4,y,3,5,sd++);V("n",N,-58,-51.6,y,3,5,sd++);V("n",ME_R-0.2,-72.8,-58.6,y,3.2,7,sd++);
  ACELL=-1; // arriba quedan simuladas siempre: solo se dibuja el piso en que se está
  for(const v of meVanosE())V("e",E,...v,5,sd++);for(const v of meVanosN())V("n",N,...v,5,sd++);V("n",ME_R-0.2,ME_RW,ME_RE,ME_F[1]+0.8,7.1,5,sd++);
  for(const s in ME_VU)for(const q of ME_VU[s])V(s,s==="e"?ME_UE-0.2:s==="n"?ME_UN-0.2:ME_US+0.2,...q,ME_F[4]+0.85,ME_F[4]+2.45,5,sd++);}
