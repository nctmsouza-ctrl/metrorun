/* Metrorunners · js/mundo/maipu-pajaritos.js — el mall grande de Pajaritos (silueta 116 de la Plaza de Maipú real), hecho a mano: exterior.
   Fuentes (dic. 2026): satélite (techos, lucarna girada, patio de máquinas, torre en dos cuerpos), Street View de Pajaritos y de la
   esquina (2022 y 2025), fotos del interior y el directorio de tiendas del propio centro comercial.
   Ejes reales: e = este, n = norte (m). Juego: x = e+25, z = 12-n. Nada de marcas: letreros apagados o en blanco.
   Tres niveles: 1 súper, farmacias y frente a la calle · 2 centro médico y tiendas · 3 patio de comidas con terraza al norte.
   Encima, la torre médica de vidrio verdoso (por dentro: maipu-pajaritos-torre.js). Interior: maipu-pajaritos-interior.js; muebles: maipu-pajaritos-locales.js.
   Usa las utilidades de coordenadas reales de maipu-pumay.js (pyB, pyMuro, pyCara…). Script clásico: el orden de carga de index.html importa. */
"use strict";
const PJ_W=-99.9,PJ_E=-39.8,PJ_S=-79.7,PJ_N=-17.3,PJ_M=-67,PJ_F=[0.15,5.4,10.5],PJ_LOSA=0.35,PJ_COR=10.6,PJ_PAR=12.2,PJ_T=15.7,PJ_NO=16.6,PJ_TT=32.4;
const PJC={
  panel:C3(0xc9c5bc),junta:C3(0x9a968e),pilar:C3(0xe6e3dc),oscuro:C3(0x2b2e33),negro:C3(0x1b1c20),horm:C3(0xaaa69c),hormO:C3(0x8d897f),
  alum:C3(0x6b7074),blanco:C3(0xecebe6),vidrio:C3(0xa8c0cc),verde:C3(0x7fa79a),verdeO:C3(0x2f4f4c),azul:C3(0x3f78a8),cortina:C3(0x9a9da0),
  naranjo:C3(0xd8682a),amarillo:C3(0xd8a820),vela:C3(0xc89a4a),techo:C3(0x77756f),zinc:C3(0x9aa0a4),vinilo:C3(0xd8d2c8),madera:C3(0x8a6238)
};
// vacío del atrio, escalas fijas y mecánicas (las usan las losas, el interior y los muebles)
const PJ_VACIO=[-80,-53,-70,-43],PJ_ESCALA=[-74.4,-65.2,-71.6,-59.2],PJ_ESCMED=[-50.8,-52.7,-44,-51.1],PJ_NUCLEO=[-52,-53,-40.2,-46],PJ_DOMO=[-77.4,-34.4,-74.6,-31.6];
// esquina ochavada: vértices de la silueta, en sentido horario desde el poniente (norte → oriente → sur)
const PJ_A=[-57.9,-17.3],PJ_B=[-55.5,-19.1],PJ_CC=[-53.6,-19.1],PJ_D=[-50.5,-16.25],PJ_EE=[-44.9,-16.2],PJ_FF=[-40.7,-19.75],PJ_G=[-40.65,-25.7],PJ_H=[-42.7,-27.9],PJ_I=[-39.9,-31.2];
// plantas rectangulares que cubren la silueta (la esquina ochavada va aparte)
const PJ_PLANTA=[[-99.9,-67,-39.8,-31.2],[-104.6,-37.5,-99.9,-17.3],[-99.9,-31.2,-57.9,-17.3],[-57.9,-31.2,-50.5,-19.1]];
const PJ_OCHAVO=[PJ_D,PJ_EE,PJ_FF,PJ_G,PJ_H,PJ_I,[-50.5,-31.2]];
let PAJARITOS=null;
/* ---- paredes en diagonal: de P a Q [e,n] con el exterior a la izquierda del avance; t = metros desde P, d = hacia afuera ---- */
function pjLin(P,Q){const L=Math.hypot(Q[0]-P[0],Q[1]-P[1]),u=[(Q[0]-P[0])/L,(Q[1]-P[1])/L];return {L,u,p:(t,y,d)=>pyP3(P[0]+u[0]*t-u[1]*d,y,P[1]+u[1]*t+u[0]*d)};}
function pjCaja(k,P,Q,t0,t1,y0,y1,d0,d1,col){const p=pjLin(P,Q).p;
  lq(k,p(t1,y0,d1),p(t0,y0,d1),p(t0,y1,d1),p(t1,y1,d1),col);lq(k,p(t0,y0,d0),p(t1,y0,d0),p(t1,y1,d0),p(t0,y1,d0),col);
  lq(k,p(t0,y0,d1),p(t0,y0,d0),p(t0,y1,d0),p(t0,y1,d1),col);lq(k,p(t1,y0,d0),p(t1,y0,d1),p(t1,y1,d1),p(t1,y1,d0),col);
  lq(k,p(t1,y1,d1),p(t0,y1,d1),p(t0,y1,d0),p(t1,y1,d0),col);lq(k,p(t0,y0,d1),p(t1,y0,d1),p(t1,y0,d0),p(t0,y0,d0),col);}
function pjChoque(P,Q,t0,t1,y0,y1,g){const l=pjLin(P,Q),n=Math.max(1,Math.ceil((t1-t0)/0.45));
  for(let i=0;i<n;i++){const a=l.p(t0+(t1-t0)*i/n,0,0),b=l.p(t0+(t1-t0)*(i+1)/n,0,-g);acolW(Math.min(a[0],b[0]),y0,Math.min(a[2],b[2]),Math.max(a[0],b[0]),y1,Math.max(a[2],b[2]));}}
function pjDiag(k,P,Q,y0,y1,vanos,col){const L=pjLin(P,Q).L;
  for(const r of rectMinus(0,L,y0,y1,(vanos||[]).map(v=>({a0:v[0],a1:v[1],y0:v[2],y1:v[3]})))){pjCaja(k,P,Q,r[0],r[1],r[2],r[3],-0.3,0,col);pjChoque(P,Q,r[0],r[1],r[2],r[3],0.3);}}
// ventana en arco sobre una pared en diagonal (o recta): enjutas que cierran el medio punto, vidrio y parteluces
function pjArco(P,Q,t0,t1,y0,y1,col){const p=pjLin(P,Q).p,r=(t1-t0)/2,m=(t0+t1)/2,h=Math.min(r*0.75,(y1-y0)*0.5),N=6,f=t=>y1-h+h*Math.sqrt(Math.max(0,1-((t-m)/r)**2));
  for(let i=0;i<N*2;i++){const a=t0+(t1-t0)*i/(N*2),b=t0+(t1-t0)*(i+1)/(N*2);lq("stuc",p(b,f(b),0),p(a,f(a),0),p(a,y1,0),p(b,y1,0),col);lq("stuc",p(a,f(a),-0.3),p(b,f(b),-0.3),p(b,y1,-0.3),p(a,y1,-0.3),col);
    lq("stuc",p(a,f(a),0),p(b,f(b),0),p(b,f(b),-0.3),p(a,f(a),-0.3),col);}
  lq("glass",p(t1,y0,-0.15),p(t0,y0,-0.15),p(t0,y1,-0.15),p(t1,y1,-0.15),PJC.vidrio);
  for(let i=1;i<4;i++){const a=t0+(t1-t0)*i/4;pjCaja("met",P,Q,a-0.03,a+0.03,y0,f(a),-0.2,-0.1,PJC.blanco);}
  for(const y of [y0,y0+(y1-y0)*0.45])pjCaja("met",P,Q,t0,t1,y,y+0.07,-0.2,-0.1,PJC.blanco);}
/* ---- registro (lo llama maipuReal) ---- */
function mrPajaritos(){PJ_SIN_ARBOL.push([pyX(-39.1),pyZ(-35.2)]);
  const e0=-104.6,cx=pyX((e0+PJ_E)/2),cz=pyZ((PJ_S-16.2)/2),W=PJ_E-e0,D=-16.2-PJ_S;
  const b={cx,cz,W,D,face:"s",kind:"shop",op:[],lv:[],seed:116,gen:pajaritosDetalle,noDet:false},u=duOf(cx,cz,W/2,D/2,true);u.blds.push(b);PAJARITOS={b,u,u2:[]};
  AS=ASTAT;ACH="@pajaritos";ACM=[1,1,1];AIN=null;AGR=0;ACELL=-1;pyFr();
  pjFachadas();pjEsquina();pjTorre();pjTechos();pjVereda();
  ACELL=u.id;pjLejos();ACELL=-1;AS=null;ACH="";
  mmAdd(cx,cz,W,D);
  // muebles: cuatro sectores (cada uno con sus tres niveles en mallas aparte, para dibujar solo el nivel que se ve)
  const SEC={};
  PJ_LOCALES.forEach((lista,piso)=>{for(const L of lista){const k=((L[1]+L[3])/2<-75?"w":"e")+((L[2]+L[4])/2<-42?"s":"n"),S=SEC[k]||(SEC[k]={e0:1e9,n0:1e9,e1:-1e9,n1:-1e9,f:[]});
    S.e0=Math.min(S.e0,L[1]);S.n0=Math.min(S.n0,L[2]);S.e1=Math.max(S.e1,L[3]);S.n1=Math.max(S.n1,L[4]);S.f.push([piso,()=>pjLocal(L,piso)]);
    const tabla=PJ_BOTIN[L[6]];if(!tabla||!PJ_CON_CAJA[L[0]])continue;const p=pjRincon(L,PJ_CON_CAJA[L[0]]);
    CONFIG.botin.cajas.push({id:"pj-"+L[0],rotulo:PJ_ROT[L[6]]||"LOCAL",x:+p[0].toFixed(2),y:PJ_F[piso],z:+p[1].toFixed(2),tabla,da:{}});}});
  for(const k in SEC){const S=SEC[k],x=pyX((S.e0+S.e1)/2),z=pyZ((S.n0+S.n1)/2),ub=duOf(x,z,(S.e1-S.e0)/2,(S.n1-S.n0)/2,true);PAJARITOS.u2.push(ub);
    ub.blds.push({cx:x,cz:z,W:S.e1-S.e0,D:S.n1-S.n0,face:"s",kind:"shop",op:[],lv:[],seed:116,noDet:false,
      gen:function*(){for(const [piso,fn] of S.f){ACH="@j"+piso;pyFr();fn();pyFr();PY=0;ACH="";yield;}}});}
  for(const r of [[e0,-37.5,-90,PJ_N,PJ_NO],[PJ_W,PJ_M,-66.5,-23,PJ_T],[-66.5,PJ_M,PJ_E,-16.2,10.4],[PJ_W,PJ_S,PJ_E,PJ_M,5.3],[-90,-23,-66.5,PJ_N,10.4]]){
    const rec={x0:pyX(r[0]),x1:pyX(r[2]),z0:pyZ(r[3]),z1:pyZ(r[1]),y0:-1,y1:r[4],kind:"shop",dia:pjLuzDia};if(typeof MAIPU_MAP!=="undefined")MAIPU_MAP.registerInterior(rec);else INTR.push(rec);}
  // la torre médica: unidad propia, con un canal por piso
  {const P=PT,x=pyX((P.W+PJ_E)/2),z=pyZ((P.S+P.N)/2),ub=PT.u=duOf(x,z,(PJ_E-P.W)/2,(P.N-P.S)/2,true);ub.blds.push({cx:x,cz:z,W:PJ_E-P.W,D:P.N-P.S,face:"s",kind:"shop",op:[],lv:[],seed:117,noDet:false,gen:ptDetalle});
    for(const q of PT_BOTIN){const k=q[1],p=ptCajaEn(q);CONFIG.botin.cajas.push({id:"pt-"+q[0],rotulo:"TORRE MÉDICA",x:+p[0].toFixed(2),y:ptY(k),z:+p[1].toFixed(2),tabla:"medical",da:{}});}}
  // elige qué nivel de muebles se dibuja justo antes de cada pasada (three llama a updateMatrixWorld de todo lo que está en la escena)
  if(!SIN_DIBUJO){const v=new THREE.Object3D();v.matrixAutoUpdate=false;v.updateMatrixWorld=pjVer;scene.add(v);}
}
// niveles a la vista: el propio; desde el borde del atrio, también los otros dos; desde la calle, el primero
function pjVer(){const C=camera.position,e=C.x-25,n=12-C.z,torre=ptVer(e,n,C.y),den=!torre&&e>-104.6&&e<PJ_E&&n>PJ_S&&n<-16.2&&C.y<PJ_NO,p=!den?0:C.y<PJ_F[1]-0.2?0:C.y<PJ_F[2]-0.2?1:2,
    atrio=den&&e>-85&&e<-65&&n>-58&&n<-38,alto=!den&&!torre&&C.y>9;
  for(const u of PAJARITOS.u2)if(u.st===2&&u.cer&&u.meshes)for(const m of u.meshes){const k=+m.userData.ch.slice(2);m.visible=!torre&&!alto&&k===p||atrio&&Math.abs(k-p)<2||alto&&k===1;}}
/* ---- fachadas rectas ---- */
// paño de placas: juntas finas cada 1,5 × 0,85 m sobre el muro
function pjPlacas(s,c,a0,a1,y0,y1){const o=s==="n"||s==="e"?0.012:-0.012;for(let a=a0+1.5;a<a1-0.2;a+=1.5)pyCara("lac",s,c+o,a,a+0.025,y0,y1,PJC.junta);for(let y=y0+0.85;y<y1-0.1;y+=0.85)pyCara("lac",s,c+o,a0,a1,y,y+0.025,PJC.junta);}
function pjPilar(s,c,a,y1){const o=s==="n"||s==="e"?1:-1,B=(k,w,d,h0,h1,col)=>{const c0=Math.min(c,c+o*d),c1=Math.max(c,c+o*d);if(s==="n"||s==="s")pyBC(k,a-w,c0,a+w,c1,h0,h1,col);else pyBC(k,c0,a-w,c1,a+w,h0,h1,col);};
  B("stuc",0.45,0.32,0.15,1.5,PJC.oscuro);B("stuc",0.42,0.3,1.5,y1-0.5,PJC.pilar);B("stuc",0.5,0.4,y1-0.5,y1,PJC.pilar);}
function pjCortina(s,c,a0,a1,y0,y1){pyCara("zinc",s,c,a0,a1,y0,y1,PJC.cortina);if(s==="n"||s==="s")pyCol(a0,c-0.1,a1,c+0.1,y0,y1);else pyCol(c-0.1,a0,c+0.1,a1,y0,y1);}
// perfiles de aluminio de la vitrina: marco, montantes cada 1,6 m, travesaño y puerta
function pjPerfiles(s,c,a0,a1,y0,y1,puerta){const al=PYC.alum,o=s==="s"?-1:s==="n"?1:s==="e"?1:-1,mk=(b0,b1,h0,h1)=>{
    if(s==="s"||s==="n")pyB("met",b0,Math.min(c,c+o*0.08),b1,Math.max(c,c+o*0.08),h0,h1,al);else pyB("met",Math.min(c,c+o*0.08),b0,Math.max(c,c+o*0.08),b1,h0,h1,al);};
  mk(a0,a1,y1-0.08,y1);mk(a0,a1,y0,y0+0.3);mk(a0,a0+0.08,y0,y1);mk(a1-0.08,a1,y0,y1);mk(a0,a1,y0+2.6,y0+2.68);
  const n=Math.max(1,Math.round((a1-a0)/1.6));for(let i=1;i<n;i++){const a=a0+(a1-a0)*i/n;if(puerta&&a>puerta[0]-0.05&&a<puerta[1]+0.05)continue;mk(a-0.04,a+0.04,y0,y1);}
  if(puerta){mk(puerta[0]-0.06,puerta[0],y0,y0+2.6);mk(puerta[1],puerta[1]+0.06,y0,y0+2.6);}}
// vitrina a la calle: perfiles, zócalo y un par de vinilos desteñidos en blanco
function pjVitrina(s,c,a0,a1,y0,y1,vin,puerta){pjPerfiles(s,c,a0,a1,y0,y1,puerta);const o=s==="n"||s==="e"?-0.03:0.03;
  // franja baja: deja ver el local. El vinilo se encogió y se fue pelando: borde rasgado, tiras que faltan y polvo de años
  for(const [p,q] of vin||[]){const b0=a0+(a1-a0)*p,b1=a0+(a1-a0)*q,n=Math.max(4,Math.round((b1-b0)/0.09)),R=aRand(Math.round(Math.abs(b0*41+c*13))+5),fa=R()*6.3,H=[],rev=s==="n"||s==="w",P=(a,h)=>s==="n"||s==="s"?pyP3(a,h,c+o):pyP3(c+o,h,a);
    for(let i=0,hoyo=0;i<=n;i++){if(R()<0.05)hoyo=1+(R()*4|0);const t=0.5+0.5*Math.sin(i*0.31+fa)*Math.sin(i*0.13+fa*2);H.push(hoyo-->0?0.05+R()*0.12:0.34+0.38*Math.sqrt(t)+(R()-0.5)*0.07);}
    // donde el vidrio se quebró, el vinilo llega solo hasta el quiebre
    const T=n*3,al=i=>{const j=Math.min(n-1,i/3|0),f=i/3-j,a=b0+(b1-b0)*i/T;return Math.max(0,Math.min(H[j]+(H[j+1]-H[j])*f,(s==="n"||s==="e"?pjVidrioAlto(s==="n",a,c):9)-0.31));};
    for(let i=0,g=al(0);i<T;i++){const u=b0+(b1-b0)*i/T,v=b0+(b1-b0)*(i+1)/T,h=al(i+1),y=y0+0.3,k=cmul(PJC.vinilo,0.8+0.05*Math.sin(i/6+fa)),q=[P(u,y),P(v,y),P(v,y+Math.max(h,0.001)),P(u,y+Math.max(g,0.001))],w=g+h;g=h;if(w<0.01)continue;if(rev)lq("vin",q[1],q[0],q[3],q[2],k,null,[y,y,y,y]);else lq("vin",...q,k,null,[y,y,y,y]);}}}
function pjFachadas(){const C=PJC,E=PJ_E,N=PJ_N,M=PJ_M;
  // ===== Pajaritos (oriente) =====
  const V=[[-77,-69.2,0.15,4.4],[-66.4,-61.4,0.15,4.2],[-60.3,-53.6,0.15,4.0],[-45.3,-40.1,0.15,3.9],[-38.9,-31.9,0.15,3.9],[-38.6,-32.2,6.3,9.9],[-53,-46,0,PJ_PAR]];
  pyMuro("stuc","e",E,PJ_S,-31.2,0,PJ_COR,V,C.panel,0.3);
  for(const [a,b] of [[-79.4,-67.8],[-67,-61.2],[-60.4,-53.6],[-45.4,-39.9]])pjPlacas("e",E,a,b,5.7,PJ_COR);
  for(const [a,b] of [[PJ_S,-53],[-46,-31.2]]){pyB("stuc",E,a,E+0.14,b,4.6,5.6,C.pilar);pyBC("met",E-0.5,a,E+0.35,b,PJ_COR,PJ_PAR,C.oscuro);pyB("met",E-0.5,a,E+0.45,b,PJ_PAR,PJ_PAR+0.12,C.negro);}
  for(const n of [-79.2,-67.4,-60.85,-53.45,-45.75,-39.5,-31.65])pjPilar("e",E,n,PJ_COR);
  // andén de carga: dos cortinas, una a medio abrir; la otra cortina (sala técnica) cerrada, con su puerta
  pjCortina("e",E-0.12,-77,-73.2,0.15,4.4);pjCortina("e",E-0.12,-73.0,-69.2,2.3,4.4);pyBC("met",E-0.25,-73.2,E,-73,0.15,4.4,C.alum);
  pjCortina("e",E-0.12,-66.4,-61.4,0.15,4.2);pyCara("met","e",E-0.1,-64.6,-63.7,0.15,2.2,C.alum);
  // boca del estacionamiento: gálibo amarillo y negro, letrero en blanco y paño del nombre, apagado
  for(let n=-60.3;n<-53.7;n+=0.6)pyB("lac",E-0.1,n,E+0.02,Math.min(-53.6,n+0.6),3.55,3.8,Math.round((n+60.3)/0.6)%2?C.negro:C.amarillo);
  for(const n of [-60.3,-53.75])pyB("lac",E-0.2,n,E+0.03,n+0.15,0.15,3.8,C.amarillo);
  pyB("lac",E,-60.2,E+0.16,-53.9,4.15,5.35,C.blanco);pyB("lac",E+0.16,-60.2,E+0.17,-53.9,4.15,4.5,C.naranjo);pyB("met",E,-59.6,E+0.25,-54.6,6.6,9.3,C.oscuro);pjAviso("e",E+0.25,-59.6,-54.6,6.6,9.3,0x9a4a2c,617);
  pjVitrina("e",E,-45.3,-40.1,0.15,3.9,[[0.02,0.3],[0.72,0.98]],[-43.7,-41.9]);pjVitrina("e",E,-38.9,-31.9,0.15,3.9,[],[-36.4,-34.6]);pjPerfiles("e",E,-38.6,-32.2,6.3,9.9,null);
  pyCara("lac","e",E-0.03,-38.4,-32.4,6.7,9.7,C.vinilo);pyB("lac",E,-45.2,E+0.12,-40.2,4.0,4.5,C.azul);pyB("lac",E,-37.6,E+0.12,-33.2,4.05,4.5,C3(0x24406a));pyBC("met",E,-45.4,E+1.1,-40,4.6,4.72,C.oscuro);
  // ===== 5 de Abril (norte) =====
  const VN=[[-103.5,-97.7],[-96.3,-90.2],[-88.8,-82.7],[-81.3,-75.2],[-73.8,-67.7],[-66.3,-58.9]];
  pyMuro("stuc","n",N,-104.6,-57.9,0,PJ_COR,VN.map(v=>[v[0],v[1],0.15,3.9]),C.panel,0.3);pjPlacas("n",N,-89.4,-58.4,5.7,PJ_COR);
  VN.forEach(([a,b],i)=>pjVitrina("n",N,a,b,0.15,3.9,i%3===2?[[0.05,0.95]]:[[0.02,0.46],[0.54,0.98]],null));
  pyB("stuc",-104.6,N,-57.9,N+0.14,4.4,5.5,C.pilar);for(const e of [-104.15,-97,-89.5,-82,-74.5,-67,-58.4])pjPilar("n",N,e,e<-89?PJ_NO-0.6:PJ_COR);
  pyBC("met",-89.1,N-0.5,-57.9,N+0.35,PJ_COR,PJ_PAR,C.oscuro);pyB("met",-89.1,N-0.5,-57.9,N+0.45,PJ_PAR,PJ_PAR+0.12,C.negro);pyB("met",-80.6,N,-75.6,N+0.25,6.7,9.4,C.oscuro);pjAviso("n",N+0.25,-80.6,-75.6,6.7,9.4,0x2f6a8c,611);
  // cuerpo norponiente, más alto, con sus ventanas y el óvalo celeste desteñido (sin nombre)
  pyMuro("stuc","n",N,-104.6,-90,PJ_COR,PJ_NO,[[-96.4,-94.4,12.6,15]],C.panel,0.3);pyMuro("stuc","e",-90,-37.5,N,PJ_COR,PJ_NO,[[-37.2,-23,PJ_COR,14]],C.panel,0.3);
  pyMuro("stuc","w",-104.6,-37.5,N,0,PJ_NO,[],C.horm,0.3);pyMuro("stuc","s",-37.5,-104.6,-90,PJ_COR,PJ_NO,[],C.horm,0.3);pyMuro("stuc","s",-37.5,-104.6,PJ_W,0,PJ_COR,[],C.horm,0.3);
  pjPerfiles("n",N,-96.4,-94.4,12.6,15,null);pyCara("dark","n",N-0.2,-96.4,-94.4,12.6,15,C.negro);
  pjOvalo([-103.4,N+0.55],[-97.2,N+0.55],3.1,14.6,2.2);pjOvalo([PJ_E+0.75,-38.2],[PJ_E+0.75,-44.2],3,11.6,2.0);
  // ===== poniente y sur: medianeras =====
  pyMuro("conc","w",PJ_W,PJ_S,M,0,6.4,[],C.horm,0.3);pyMuro("conc","w",PJ_W,M,-37.5,0,PJ_T+0.7,[],C.horm,0.3);
  pyMuro("conc","s",PJ_S,PJ_W,PJ_E,0,6.4,[[-70,-68.6,0.15,2.4]],C.horm,0.3);pyCara("met","s",PJ_S+0.05,-70,-68.6,0.15,2.4,C.alum);pyCol(-70,PJ_S,-68.6,PJ_S+0.1,0.15,2.4);
  pyMuro("conc","s",M,PJ_W,-66.5,PJ_F[1]-0.35,PJ_T+0.7,[],C.horm,0.3);pyMuro("conc","s",M,-66.5,PJ_E,PJ_F[1]-0.35,PJ_PAR,[],C.horm,0.3);
  for(const e of [-95,-88,-79,-70])pyB("met",e,M-0.18,e+0.18,M,5.5,PJ_T+0.6,C.zinc);
  // terraza norte del patio de comidas: mampara con su puerta corrediza abierta, y la baranda es el propio pretil
  pyMuro("stuc","n",-23,-90,-66.5,PJ_F[2],PJ_T+0.7,[[-89.6,-66.9,PJ_F[2],14.2]],C.panel,0.3);pjPerfiles("n",-23,-89.6,-80.2,PJ_F[2],14.2,null);pjPerfiles("n",-23,-76.4,-66.9,PJ_F[2],14.2,null);
  for(const [a,b] of [[-89.6,-80.2],[-76.4,-66.9]]){pyB("glass",a,-23.1,b,-23.07,PJ_F[2],14.2,C.vidrio);pyCol(a,-23.15,b,-23,PJ_F[2],14.2);}
}
// aviso grande de tela, rajado por el viento
function pjAviso(s,c,a0,a1,y0,y1,col,sem){const n=s==="n",w=a1-a0-0.2;avisoPone(sem,w,y1-y0-0.2,(x,v,o)=>n?pyP3(a1-0.1-x,y0+0.1+v,c+o):pyP3(c+o,y0+0.1+v,a0+0.1+x),{papel:C3(0xbdb6a2),franja:C3(col),tinta:cmul(C3(col),0.8),sano:0.5,L:CP_SALUD});}
// letrero ovalado de dos caras: P→Q da el ancho y el lado (exterior a la izquierda)
function pjOvalo(P,Q,r,y,h){const l=pjLin(P,Q),m=l.L/2,N=20,pt=(a,k,d)=>l.p(m+Math.cos(a)*r*k,y+Math.sin(a)*h*k,d);
  for(let i=0;i<N;i++){const a=i/N*6.2832,b=(i+1)/N*6.2832;lq("lac",pt(b,1,0),pt(a,1,0),pt(a,0.86,0),pt(b,0.86,0),PJC.blanco);lq("lac",pt(b,0.86,0.01),pt(a,0.86,0.01),l.p(m,y,0.01),l.p(m,y,0.01),PJC.azul);
    lq("met",pt(a,1,0),pt(b,1,0),pt(b,1,-0.35),pt(a,1,-0.35),PJC.zinc);lq("met",pt(a,1,-0.35),pt(b,1,-0.35),l.p(m,y,-0.35),l.p(m,y,-0.35),PJC.zinc);}
  if(!SIN_DIBUJO){const w=r*1.35,t=h*0.42;letrasPone(Math.round(P[0]*37+P[1]*91),w,t,PJC.blanco,null,["VIDA","SALUD"],(x,v,o)=>l.p(m+w/2-x,y-t/2+v,0.01+o*0.5));}}
/* ---- esquina negra ochavada: arcos altos, vinilos, entrada principal y entrada por Pajaritos ---- */
function pjEsquina(){const C=PJC,K=C.negro,top=11.2,alto=12.9,lado=(P,Q)=>pjLin(P,Q).L;
  // paño claro entre la fachada norte y el pabellón: cortina lateral de servicio
  pjDiag("stuc",PJ_A,PJ_B,0,PJ_COR,[],C.panel);pyMuro("stuc","n",-19.1,-55.5,-53.6,0,PJ_COR,[],C.panel,0.3);
  const ls=lado(PJ_CC,PJ_D);pjDiag("stuc",PJ_CC,PJ_D,0,PJ_COR,[[0.7,ls-0.6,0.15,4.2]],C.panel);pjCaja("zinc",PJ_CC,PJ_D,0.7,ls-0.6,0.15,4.2,-0.2,-0.14,C.cortina);pjChoque(PJ_CC,PJ_D,0.7,ls-0.6,0.15,4.2,0.25);
  for(const [P,Q] of [[PJ_A,PJ_B],[PJ_B,PJ_CC],[PJ_CC,PJ_D]]){pjCaja("met",P,Q,0,lado(P,Q),PJ_COR,PJ_PAR,-0.45,0.3,C.oscuro);pjChoque(P,Q,0,lado(P,Q),PJ_COR,PJ_PAR,0.4);}
  // caras con arco y vinilo (norte y oriente)
  for(const [P,Q] of [[PJ_D,PJ_EE],[PJ_FF,PJ_G]]){const L=lado(P,Q);pjDiag("stuc",P,Q,0,top,[[1.1,L-1.1,5.9,10.2]],K);pjArco(P,Q,1.1,L-1.1,5.9,10.2,K);
    pjCaja("lac",P,Q,1.2,L-1.2,0.5,4.3,0,0.05,C.vinilo);for(const t of [1.15,L/2,L-1.2])pjCaja("met",P,Q,t,t+0.06,0.45,4.35,0.02,0.09,C.negro);
    // marquesina de lamas con sus tirantes
    for(let d=0.15;d<1.5;d+=0.22)pjCaja("met",P,Q,0.7,L-0.7,5.05,5.15,d,d+0.09,C.zinc);for(const t of [0.8,L-0.9]){pjCaja("met",P,Q,t,t+0.08,5.0,5.15,0,1.55,C.oscuro);const p=pjLin(P,Q).p;aseg("met",p(t,5.15,1.4),p(t,6.8,0),0.05,K);}}
  // entrada principal en el ochavo nororiente y entrada por Pajaritos en el ochavo suroriente
  const L1=lado(PJ_EE,PJ_FF),L2=lado(PJ_H,PJ_I);
  pjDiag("stuc",PJ_EE,PJ_FF,0,top,[[0.75,L1-0.75,0.15,4.9]],K);pjCaja("stuc",PJ_EE,PJ_FF,0.2,L1-0.2,4.95,5.7,0,1.3,K);pjCaja("wood",PJ_EE,PJ_FF,0.3,L1-0.3,4.9,4.95,0,1.25,C.madera);pjChoque(PJ_EE,PJ_FF,0.2,L1-0.2,4.95,5.7,-1.2);
  pjCaja("met",PJ_EE,PJ_FF,0.9,L1-0.9,7.0,9.4,0,0.2,C3(0x2c2d31));
  for(const t of [0.15,L1-0.45])pjCaja("stuc",PJ_EE,PJ_FF,t,t+0.3,0.15,top,0,0.18,K);
  pjDiag("stuc",PJ_G,PJ_H,0,top,[],K);pjDiag("stuc",PJ_H,PJ_I,0,top,[[0.6,L2-0.6,0.15,4.6],[0.7,L2-0.7,5.9,10.2]],K);pjArco(PJ_H,PJ_I,0.7,L2-0.7,5.9,10.2,K);
  for(const [P,Q,L,o] of [[PJ_EE,PJ_FF,L1,0.75],[PJ_H,PJ_I,L2,0.6]]){ // mampara: montante alto, hojas corredizas abiertas a los lados
    const w=(L-2*o),a=o+w*0.3,b=o+w*0.7;pjCaja("met",P,Q,o,L-o,2.75,2.87,-0.22,-0.1,C.alum);pjCaja("glass",P,Q,o,L-o,2.87,4.6,-0.17,-0.15,C.vidrio);
    for(const [t0,t1] of [[o,a],[b,L-o]]){pjCaja("glass",P,Q,t0,t1,0.15,2.75,-0.17,-0.15,C.vidrio);pjChoque(P,Q,t0,t1,0.15,2.75,0.22);}for(const t of [o,a,b,L-o-0.07])pjCaja("met",P,Q,t,t+0.07,0.15,4.6,-0.2,-0.12,C.alum);}
  // cornisa escalonada en todo el ochavo
  for(const [P,Q] of [[PJ_D,PJ_EE],[PJ_EE,PJ_FF],[PJ_FF,PJ_G],[PJ_G,PJ_H],[PJ_H,PJ_I]]){const L=lado(P,Q);
    pjCaja("stuc",P,Q,-0.1,L+0.1,top,top+0.5,-0.35,0.2,K);pjCaja("stuc",P,Q,-0.2,L+0.2,top+0.5,alto-0.3,-0.35,0.36,K);pjCaja("stuc",P,Q,-0.28,L+0.28,alto-0.3,alto,-0.35,0.55,K);pjChoque(P,Q,0,L,top,alto,0.35);}
  pyMuro("stuc","w",-50.5,-27.9,-16.25,PJ_F[2],alto,[[-28,-20,PJ_F[2],alto+1]],K,0.3);
}
/* ---- torre médica: dos cuerpos de vidrio verdoso, núcleo de hormigón con balcones y sala de máquinas ---- */
function pjCuerpoVidrio(s,c,a0,a1,sd){const C=PJC,H=3.35,y0=PJ_PAR,R=aRand(sd*31+7),o=s==="n"||s==="e"?1:-1,n=Math.round((a1-a0)/1.4),w=(a1-a0)/n;
  for(let y=y0,f=0;y<PJ_TT-1;y+=H,f++){const yt=Math.min(PJ_TT,y+H);pyCara("porc",s,c,a0,a1,y,y+1.15,C.verdeO);
    for(let i=0;i<n;){const m=Math.min(n-i,1+Math.floor(R()*4)),b0=a0+w*i,b1=b0+w*m,r=R();i+=m; // paños: persiana cerrada, vidrio con interior simulado o hueco roto
      if(r<0.42)pyCara("porc",s,c,b0,b1,y+1.15,yt,cmul(C.verde,0.8+R()*0.45));else if(r<0.94)pyVidrioFalso(s,c+o*0.03,b0,b1,y+1.15,yt,5,sd*40+f*9+i);else pyCara("dark",s,c,b0,b1,y+1.15,yt,C3(0x0d1012));}
    const h0=Math.min(c,c+o*0.07),h1=Math.max(c,c+o*0.07);for(const q of [y,y+1.15]){if(s==="n"||s==="s")pyB("met",a0,h0,a1,h1,q,q+0.07,C.alum);else pyB("met",h0,a0,h1,a1,q,q+0.07,C.alum);}}
  for(let i=0;i<=n;i++){const a=Math.min(a1-0.06,a0+w*i),h0=Math.min(c,c+o*0.1),h1=Math.max(c,c+o*0.1);if(s==="n"||s==="s")pyB("met",a,h0,a+0.06,h1,y0,PJ_TT,C.alum,12);else pyB("met",h0,a,h1,a+0.06,y0,PJ_TT,C.alum,12);}}
function pjTorre(){const C=PJC,[e0,n0,e1,n1]=PJ_NUCLEO,W=-66.5,X=-57,E=-46.5,S=-66,N=-19.8,M=-28,T=PJ_TT;
  // vidrio de afuera en tres mallas: al entrar se quita el que uno tiene de espaldas (ptVer)
  let sd=1;for(const f of [["n",N,W,X],["e",X,M,N],["n",M,X,E],["e",E,n1,M],["e",E,S,n0],["s",S,W,E],["w",W,S,N]]){ACH=f[1]===X?"@tvX":f[1]===M?"@tvM":"@tvR";pjCuerpoVidrio(...f,sd++);}ACH="@pajaritos";
  // zócalo entre el techo del zócalo comercial y la primera hilera de vidrio
  for(const [s,c,a,b] of [["n",N,W,X],["e",X,M,N],["n",M,X,E],["e",E,S,M],["s",S,W,E],["w",W,S,N]])if(s!=="w")pyCara("porc",s,c,a,b,PJ_F[2],PJ_PAR,C.verdeO);else pyCara("porc",s,c,a,b,PJ_T,PJ_PAR+3.5,C.verdeO);
  ptFijo(); // losas, choques, antepechos, caseta de la escala y escala de servicio
  // núcleo: hormigón a la vista con juntas, puerta del centro médico, ventana alta y balcones de servicio
  const op=[[-51.6,-49.2,0.15,3.2],[-51.4,-49.4,5.8,8.8]];for(let y=13;y<T-2;y+=3.35)op.push([-50.7,-48.9,y,y+2.5]);
  op.push([...PT.gato,T,T+0.9]);pyMuro("conc","e",e1,n0,n1,0,T+0.9,op,C.horm,0.3);pyMuro("conc","s",n0,e0,e1,PJ_F[2],T+0.9,[],C.horm,0.3);pyMuro("conc","n",n1,e0,e1,PJ_F[2],T+0.9,[],C.horm,0.3);
  for(let y=13;y<T-2;y+=3.35){pyCara("conc","e",e1-1.2,-50.7,-48.9,y,y+2.5,C.hormO);pyB("conc",e1-1.2,-50.7,e1,-48.9,y-0.15,y,C.hormO);pyB("met",e1-0.12,-50.7,e1-0.06,-48.9,y,y+1,C.oscuro);}
  pyB("conc",e1,-52.2,e1+1.2,-48.6,9.0,9.35,C.horm);pyB("lac",e1,-51.6,e1+0.12,-49.2,3.3,4.1,C.azul);pyCara("glass","e",e1-0.15,-51.4,-49.4,5.8,8.8,C.vidrio);
  for(const n of [-51.6,-50.45,-49.27])pyB("met",e1-0.2,n,e1-0.1,n+0.07,0.15,3.2,C.alum);pyB("glass",e1-0.17,-50.4,e1-0.14,-49.2,0.15,3.2,C.vidrio);pyCol(e1-0.2,-50.4,e1-0.1,-49.2,0.15,3.2);
  // sala de máquinas de la azotea: pantalla de zinc, cuatro manejadoras y dos hileras de condensadores
  for(const [a,b,c,d] of [[-63.5,-44,-50,-43.8],[-63.5,-31.2,-50,-31],[-63.5,-44,-63.3,-31],[-50.2,-44,-50,-31]])pyBC("zinc",a,b,c,d,T,T+2.4,C.zinc);
  pyPlano("zinc",-63.3,-43.8,-50.2,-31.2,T+0.05,true,C.horm);for(let i=0;i<4;i++)pyBC("met",-61+i*2.4,-39.6,-59.5+i*2.4,-33,T+0.05,T+1.9,C.blanco);
  for(let i=0;i<6;i++)pjClima(-62.6+i*2,-42.8,T+0.05);
}
function pjClima(e,n,y){pyBC("met",e,n,e+1.5,n+1.5,y,y+1.3,PJC.zinc);acylL("dark",pyX(e+0.75),y+1.3,pyZ(n+0.75),0.55,0.06,8,PJC.negro,true);}
/* ---- techos: zócalo comercial, patio de comidas con lucarna girada, domo, patio de máquinas y toldos de la terraza ---- */
function pjLosa(piso,huecos,k,col){const y=PJ_F[piso];for(const [e0,n0,e1,n1] of PJ_PLANTA)for(const r of rectMinus(e0,e1,n0,n1,huecos.map(h=>({a0:h[0],a1:h[2],y0:h[1],y1:h[3]}))))
    {pyBC("conc",r[0],r[2],r[1],r[3],y-PJ_LOSA,y,PJC.blanco,12);pyPlano("pint",r[0],r[2],r[1],r[3],y-PJ_LOSA,false,PJC.blanco);pyPlano(k,r[0],r[2],r[1],r[3],y,true,col);}
  pjPoligono(PJ_OCHAVO,y,k,col);pjPoligono(PJ_OCHAVO,y-PJ_LOSA,"pint",PJC.blanco,true);pjPisoOchavo(y-PJ_LOSA,y);}
function pjPoligono(P,y,k,col,abajo){const c=[-46,-25];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],q=[pyP3(a[0],y,a[1]),pyP3(b[0],y,b[1]),pyP3(c[0],y,c[1])];if(abajo)lq(k,q[0],q[1],q[2],q[2],col);else lq(k,q[1],q[0],q[2],q[2],col);}}
function pjPisoOchavo(y0,y1){const P=[];for(const [e,n] of PJ_OCHAVO)P.push(pyX(e),pyZ(n));for(const f of mrFranjas(P,0.5))for(const [a,b] of f.tr)if(b-a>0.05)acolW(a,y0,f.z0,b,y1,f.z1);}
function pjTechos(){const C=PJC,T=PJ_T,c=[-75,-48],r=6.5;
  // la losa del tercer nivel es también el techo del zócalo comercial (membrana afuera; adentro el piso lo pone el detalle)
  pjLosa(2,[PJ_VACIO,PJ_ESCALA,PJ_NUCLEO],"memb",C.techo);
  pyBC("memb",PJ_W,PJ_S,PJ_E,PJ_M,PJ_F[1]-PJ_LOSA,PJ_F[1],C.techo,8);pyPlano("pint",PJ_W,PJ_S,PJ_E,PJ_M,PJ_F[1]-PJ_LOSA,false,C.horm);
  // techo del patio de comidas: cielo negro por dentro; hueco cuadrado con cuatro esquinas tapadas = lucarna girada en 45°
  for(const q of rectMinus(PJ_W,-66.5,PJ_M,-23,[{a0:c[0]-r,a1:c[0]+r,y0:c[1]-r,y1:c[1]+r},{a0:PJ_DOMO[0],a1:PJ_DOMO[2],y0:PJ_DOMO[1],y1:PJ_DOMO[3]}])){pyBC("memb",q[0],q[2],q[1],q[3],T-0.3,T,C.techo,8);pyPlano("stuc",q[0],q[2],q[1],q[3],T-0.3,false,C3(0x1a1b1e));}
  for(const [a,b] of [[1,1],[1,-1],[-1,-1],[-1,1]]){const E=c[0]+a*r,N=c[1]+b*r,t=[[E,N],[c[0],N],[E,c[1]]];if(a*b<0)t.reverse();
    lq("memb",pyP3(...[t[0][0],T,t[0][1]]),pyP3(t[1][0],T,t[1][1]),pyP3(t[2][0],T,t[2][1]),pyP3(t[2][0],T,t[2][1]),C.techo);lq("stuc",pyP3(t[2][0],T-0.3,t[2][1]),pyP3(t[1][0],T-0.3,t[1][1]),pyP3(t[0][0],T-0.3,t[0][1]),pyP3(t[0][0],T-0.3,t[0][1]),C3(0x1a1b1e));
    for(let i=0;i<5;i++){const x=c[0]+a*r*(i+0.5)/5,h=r*(i+1)/5,n0=c[1]+b*(r-h),n1=N;pyCol(Math.min(x-a*r/10,x+a*r/10),Math.min(n0,n1),Math.max(x-a*r/10,x+a*r/10),Math.max(n0,n1),T-0.3,T);}}
  // lucarna: pirámide baja de vidrio con perfiles en rombo
  const V=[[c[0],c[1]+r],[c[0]+r,c[1]],[c[0],c[1]-r],[c[0]-r,c[1]]],tope=pyP3(c[0],T+2.1,c[1]);
  for(let i=0;i<4;i++){const a=V[i],b=V[(i+1)%4],A=pyP3(a[0],T+0.35,a[1]),B=pyP3(b[0],T+0.35,b[1]);lq("glass",B,A,tope,tope,C3(0x8fb4b0));pjCaja("lac",a,b,0,r*1.4142,T-0.3,T+0.4,-0.15,0.1,C.blanco);aseg("lac",A,tope,0.16,C.blanco);
    for(const f of [0.25,0.5,0.75]){const m=(p,q,k)=>p.map((v,j)=>v+(q[j]-v)*k);aseg("lac",m(A,B,f),m(m(A,tope,f<0.5?f*2:f>0.5?(1-f)*2:1),m(B,tope,f<0.5?f*2:f>0.5?(1-f)*2:1),f),0.06,C.blanco);aseg("lac",m(A,tope,f),m(B,tope,f),0.06,C.blanco);}}
  for(let i=0;i<6;i++){const h=r*(1-i/6);pyCol(c[0]-h/2,c[1]-h/2,c[0]+h/2,c[1]+h/2,T+0.1,T+0.35+1.75*(i+1)/6);}
  // domo redondo
  acylL("stuc",pyX(-76),T,pyZ(-33),2.3,0.8,20,C.blanco,false);acylL("glass",pyX(-76),T+0.8,pyZ(-33),2.3,0.05,20,C.vidrio,true);pyCol(-77.6,-34.6,-74.4,-31.4,T,T+0.85);
  // pretiles del patio de comidas y del cuerpo norponiente
  for(const [a,b,d,e] of [[PJ_W,-23.3,-66.5,-23],[-90,-23.3,-66.5,-23]])pyB("met",a,b,d,e,T+0.7,T+0.8,C.zinc);
  pyBC("memb",-104.6,-37.5,-90,PJ_N,PJ_NO-0.6,PJ_NO-0.3,C.techo,8);pyPlano("stuc",-104.6,-37.5,-90,PJ_N,PJ_NO-0.6,false,C3(0x24262a));
  // patio de máquinas del poniente: equipos, ductos largos y ventiladores
  for(let i=0;i<4;i++)for(const e of [-92.2,-90.4])pjClima(e,-46.5+i*1.8,T);for(let i=0;i<5;i++)pyBC("zinc",-97.6+i*0.9,-66,-97.1+i*0.9,-50,T+0.3,T+0.8,i%2?C.horm:C.vela);
  for(const [a,b,w,d,h] of [[-96,-34,3.4,5,1.8],[-91.5,-31,2.4,3.2,1.5],[-92.5,-60,3,2,1.7],[-86,-65,5,2.2,1.6],[-79,-64.5,6,2,1.4],[-97,-44,2,3.5,1.3]])pyBC("met",a,b,a+w,b+d,T,T+h,C.zinc);
  // toldos tensados de la terraza: paños mostaza entre mástiles inclinados
  for(let i=0;i<4;i++){const e=-88.2+i*5.3,p=[pyP3(e,13.6,-22.6),pyP3(e+4.6,14.6,-22.6),pyP3(e+4.2,13.0,-17.9),pyP3(e+0.5,14.9,-17.7)];lq("fab",p[3],p[2],p[1],p[0],C.vela);lq("fab",p[0],p[1],p[2],p[3],C.vela);
    aseg("met",pyP3(e+1.2,PJ_F[2],-18.6),pyP3(e+0.5,15.3,-17.6),0.14,C.oscuro);pyCol(e+1.05,-18.75,e+1.35,-18.45,PJ_F[2],13);}
}
/* ---- vereda de Pajaritos: tres palmeras en sus jardineras, a unos 7 m de los árboles de la calle (que pone maipu-real.js) ---- */
const PJ_SIN_ARBOL=[]; // sitios donde el modelo del sector trae un árbol pegado a la vitrina (los anota mrPajaritos)
function pjVereda(){const C=PJC;
  for(const [e,n,h] of [[-35.6,-47.6,9.5],[-35.8,-29,8],[-35.4,-22,9]]){pyBC("conc",e-1.5,n-1.5,e+1.5,n+1.5,0.15,0.75,C.hormO);pyPlano("dark",e-1.3,n-1.3,e+1.3,n+1.3,0.76,true,C3(0x3a3026));
    pyCol(e-0.4,n-0.4,e+0.4,n+0.4,0.75,h+0.75);arbolPone("palma",pyX(e),0.75,pyZ(n),h,1161+Math.round(n));}
}
/* ---- de lejos: vidrios con interior simulado y fondos oscuros tras las bocas abiertas (se ocultan al cargar el detalle) ---- */
function pjLejos(){const E=PJ_E,N=PJ_N,F=C3(0x0c0d10);let sd=600;
  for(const [a,b] of [[-45.3,-40.1],[-38.9,-31.9]])pyVidrioFalso("e",E-0.1,a,b,0.45,3.8,6,sd++);pyVidrioFalso("e",E-0.1,-38.6,-32.2,6.3,9.9,6,sd++);
  for(const [a,b] of [[-103.5,-97.7],[-96.3,-90.2],[-88.8,-82.7],[-81.3,-75.2],[-73.8,-67.7],[-66.3,-58.9]])pyVidrioFalso("n",N-0.1,a,b,0.45,3.8,8,sd++);
  for(const [a,b] of [[-89.6,-80.2],[-76.4,-66.9]])pyVidrioFalso("n",-23.2,a,b,PJ_F[2],14.1,10,sd++);
  pyB("dark",E-6,-60.3,E-5.9,-53.6,0.15,4,F);pyB("dark",E-5,-77,E-4.9,-69.2,0.15,4.4,F);pyB("dark",PJ_NUCLEO[2]-3,-51.6,PJ_NUCLEO[2]-2.9,-49.2,0.15,3.2,F);pyB("dark",-49,-30.8,-48.9,-16.6,0.15,5,F);pyB("dark",-80.2,-27,-76.4,-26.9,PJ_F[2],14.2,F);
  pyB("dark",-49,-30.8,-48.9,-16.6,5.5,10.1,F);
}
