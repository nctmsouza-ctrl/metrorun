/* Metrorunners · js/mundo/maipu-citypoint-interior.js — City Point por dentro: losas, cielos, caja de escala, mecánica a las comidas, tabiques y frentes,
   vestíbulo y salas de espera. Medidas y fuentes en maipu-citypoint.js; qué va en cada recinto, en maipu-citypoint-locales.js.
   Script clásico: el orden de carga de index.html importa. */
"use strict";
const cpCielo=p=>p<6?CP_F[p+1]-CP_LOSA:CP_T-CP_LOSA;
// plantas de cada nivel (para piso y cielo) y vacíos que las atraviesan
const CP_PLANTA=[null,[[CP_W+0.3,CP_S+0.3,CP_P,CP_N-0.3],[CP_P,CP_S+0.3,CP_E-0.3,CP_A-0.3],[CP_P,CP_B+0.3,CP_E-0.3,CP_N-0.3]],[[CP_W+0.3,CP_S+0.3,CP_P,CP_N-0.3],[CP_P,CP_S+0.3,CP_E-0.3,CP_A-0.3],[CP_P,CP_B+0.3,CP_E-0.3,CP_N-0.3]],
  ...[3,4,5,6].map(()=>[[CP_TW+0.3,CP_TS+0.3,CP_TE-0.3,CP_TN-0.3]])];
const CP_VESC=[-62.1,108.6,-57.9,111.6],CP_VMEC=[-73.7,129.15,-64,130.65];
// entre el quinto y el último nivel la escala está tapada: se sube por la losa que cayó sobre la oficina de abajo (cpCaida). CP_VCAE: el hoyo que dejó arriba
const CP_VCAE=CP_HOYO,CP_CAE=[-88.6,121.1,-81.8,122.7];
function cpTrozos(r,H){return rectMinus(r[0],r[2],r[1],r[3],H.map(h=>({a0:h[0],a1:h[2],y0:h[1],y1:h[3]}))).map(q=>[q[0],q[2],q[1],q[3]]);}
/* ---- detalle (lo arma la unidad principal): losas, escalas y todo lo que no es un recinto ---- */
function* cityPointDetalle(){const C=CPC;pyFr();PY=0;
  for(let p=0;p<7;p++){const y=CP_F[p],yc=cpCielo(p);
    // losa (siempre a la vista: es el cielo de abajo) con sus choques
    ACH="";if(p>1){const H=p===2?[CP_VESC,CP_VMEC]:p===6?[CP_VESC,CP_VCAE]:[CP_VESC];for(const r of CP_PLANTA[p])for(const q of cpTrozos(r,H)){pyBC("conc",...q,y-CP_LOSA,y,C.blanco,4|8);}}
    ACH="@m"+p;const suelo=p===0?[[CP_SUB[0],CP_SUB[1],CP_SUB[2],CP_SUB[3]],[CP_PASO[0],CP_PASO[1],CP_FOSO[2],CP_FOSO[3]]]:CP_PLANTA[p];
    for(const r of suelo){const H=p===2?[CP_VESC,CP_VMEC]:p===6?[CP_VESC,CP_VCAE]:p>2?[CP_VESC]:[];for(const q of cpTrozos(r,H))pyPlano(p<3?"pybal":"pyter",...q,y+0.002,true,C3(p===0?0xb8b5ad:p<3?0xcdc8bd:0xd0d2ce));}
    for(const r of p===0?[[CP_SUB[0],CP_SUB[1],CP_SUB[2],CP_SUB[3]],CP_PASO]:CP_PLANTA[p]){const H=p===1?[CP_VMEC,CP_VESC]:p===5?[CP_VESC,CP_VCAE]:p>1&&p<6?[CP_VESC]:[];for(const q of cpTrozos(r,H))pyPlano("pint",...q,yc-0.004,false,C3(p===0?0x8c8a84:0xd4d1c8));}
    yield;pyFr();}
  // pilares: súper, tiendas y comidas
  for(const p of [0,2]){ACH="@m"+p;for(const [e,n] of CP_COL){pyBC("pint",e-0.3,n-0.3,e+0.3,n+0.3,CP_F[p],cpCielo(p)-0.01,C3(0xd8d5cc));pyB("pygra",e-0.32,n-0.32,e+0.32,n+0.32,CP_F[p],CP_F[p]+0.9,C.granito);}}
  // paso desde la bajada: dintel rojo y reja a medio subir
  ACH="@m0";{const F=pySal("e",CP_FOSO[0]);F(127.4,131.4,-1.5,-0.4,0.01,0.12,"lac",C.rojo);F(128.6,130.2,-1.15,-0.75,0.12,0.14,"lac",C.blanco);F(127.4,131.4,-1.75,-1.5,-0.1,0.0,"pycor",C.zinc);}
  yield;pyFr();
  ACH="";cpEscala(CP_ESC,CP_ASC[3],CP_F,1,CP_T-0.35);yield;pyFr();cpMecanica();yield;pyFr();cpTrancas();yield;pyFr();cpCaida();yield;pyFr();
  // medianeras pintadas por dentro
  for(const p of [1,2]){ACH="@m"+p;const y=CP_F[p],t=cpCielo(p),b=C3(0xd9d5cc);pyCara("pint","n",CP_S+0.305,CP_W+0.3,CP_E-0.3,y,t,b);pyCara("pint","s",CP_N-0.305,CP_W+0.3,CP_E-0.3,y,t,b);pyCara("pint","e",CP_W+0.305,CP_S+0.3,CP_N-0.3,y,t,b);}
  for(let p=3;p<7;p++){ACH="@m"+p;const y=CP_F[p],t=cpCielo(p);pyCara("pint","s",CP_TN-0.305,CP_TW+0.3,CP_TE-0.3,y,t,C3(0xdcdad2));}
  yield;pyFr();
  ACH="@m1";cpVestibulo();yield;pyFr();ACH="@m2";cpComidas();yield;pyFr();
  for(let p=3;p<7;p++){ACH="@m"+p;cpHall(p);yield;pyFr();}
  ACH="";for(const [e,n,y] of [[-60,120,-1.5],[-74,124,-1.5],[-54,129,-1.5],[-53,115,3.6],[-60,123,3.6],[-70,131,3.6],[-92,121,3.6],[-44,108,3.4],[-44,137,3.4],[-56,122,7.8],[-70,122,7.8],[-44,108,7.6],[-95,122,7.6],[-53.5,118,12.2],[-53.5,133,12.2],[-75,114.8,12.2],[-75,131.6,12.2],[-53.5,124,15.6],[-80,114.8,15.6],[-53.5,124,19.2],[-85,131.6,19.2],[-53.5,124,22.6],[-66,122,22.6]])alit(0xffe0b8,pyX(e),y,pyZ(n),0.34);
  PY=0;}
/* ---- caja de escala: dos tramos por piso entre la calle y el último nivel; los ascensores, detenidos, miran al pasillo ---- */
function cpTramo(e0,e1,n0,n1,y0,r,k,dir){ // k huellas desde y0; dir: -1 sube hacia el poniente, 1 hacia el oriente
  const p=(e1-e0)/k,C=CPC;for(let i=0;i<k;i++){const y=y0+r*(i+1),a=dir>0?e0+p*i:e1-p*(i+1);pyBC("pyter",a,n0,a+p,n1,y-0.22,y,C.granitoC,8);pyB("goma",dir>0?a:a+p-0.04,n0,dir>0?a+0.04:a+p,n1,y,y+0.005,C.negro);}
  const a=dir>0?e0:e1,b=dir>0?e1:e0,Y0=y0+r,Y1=y0+r*k;for(const n of [n0+0.04,n1-0.04]){aseg("met",pyP3(a,Y0+0.9,n),pyP3(b,Y1+0.9,n),0.05,C.negro);for(let i=0;i<=4;i++)aseg("met",pyP3(a+(b-a)*i/4,Y0+(Y1-Y0)*i/4,n),pyP3(a+(b-a)*i/4,Y0+(Y1-Y0)*i/4+0.9,n),0.03,C.negro);}
  lq("conc",pyP3(a,y0-0.12,n0),pyP3(b,Y1-0.3,n0),pyP3(b,Y1-0.3,n1),pyP3(a,y0-0.12,n1),C.horm);}
// E = caja de la escala, n2 = frente de los ascensores, F = niveles, p0 = nivel de la calle, T = cielo del último (la usa también maipu-meds-interior.js)
function cpEscala(E,n2,F,p0,T,sinAsc){const C=CPC,[e0,n0,e1,n1]=E,A=[n0+0.12,n0+1.54],B=[n0+1.66,n0+3.08],x0=e0+1.5,x1=e0+4.3,U=F.length-1;
  for(let p=p0;p<U;p++){const y=F[p],h=F[p+1]-y,N=2*Math.ceil(h/2/0.238),r=h/N,k=N/2;
    cpTramo(x0,x1,A[0],A[1],y,r,k-1,-1);pyBC("pyter",e0+0.08,A[0],x0,B[1],y+r*k-0.22,y+r*k,C.granitoC);cpTramo(x0,x1,B[0],B[1],y+r*k,r,k-1,1);}
  // en el último nivel no sube otro tramo: baranda
  const y=F[U];pyBC("met",x1,A[0],x1+0.05,A[1],y+0.95,y+1.0,C.negro);pyBC("glass",x1+0.01,A[0],x1+0.03,A[1],y,y+0.95,C.vidrio);
  escalaViste(pyX(e1)-0.1,pyZ(n0+0.1),-1,-1,F.slice(p0),T);
  // muros de la caja y núcleo de ascensores, piso a piso (las puertas a la escala miran al oriente)
  for(let p=p0;p<=U;p++){const a=F[p],t=p<U?F[p+1]:T,q=C3(0xd6d3ca);
    pyBC("pint",e0-0.075,n0-0.1,e0+0.075,n2,a,t,q);pyBC("pint",e0,n0-0.1,e1,n0+0.1,a,t,q);pyBC("pint",e0,n1-0.1,e1,n1+0.08,a,t,q);mdTab("e",e1,n0,n2,a,t,[[n0+0.7,n0+2.6,a,a+2.2]],q);
    const G=pySal("e",e1);for(const n of [n0+0.64,n0+2.6])G(n,n+0.06,a,a+2.25,-0.1,0.1,"met",C.alum);G(n0+0.64,n0+2.66,a+2.2,a+2.26,-0.1,0.1,"met",C.alum);G(n0+0.75,n0+0.8,a+0.01,a+2.18,0.1,1.0,"met",C3(0x8a3a30));G(n0+2.8,n0+3.1,a+1.5,a+1.8,0.08,0.09,"lac",C.azul);
    if(sinAsc)continue; // edificios chicos: solo escala
    pyBC("pint",e0+0.08,n1+0.08,e1-0.08,n2-0.1,a,t,C.horm,63);mdTab("n",n2,e0,e1,a,t,[],q);
    const H=pySal("n",n2);for(const e of [e0+1.3,e0+3.6]){H(e-0.62,e+0.62,a,a+2.25,0.08,0.12,"met",C.granito);const g=(p*3+Math.round(-e))%4===0?0.35:0.01;H(e-0.5,e-g/2,a+0.01,a+2.12,0.12,0.14,"cromo",C.zinc);H(e+g/2,e+0.5,a+0.01,a+2.12,0.12,0.14,"cromo",C.zinc);if(g>0.1)H(e-g/2,e+g/2,a+0.01,a+2.12,0.121,0.125,"dark",C.negro);H(e+0.72,e+0.84,a+1.0,a+1.25,0.08,0.1,"cromo",C.zinc);}}}
// mecánica del pasillo al patio de comidas: sube hacia el poniente
function cpMecanica(){const C=CPC,[e0,n0,e1,n1]=CP_MEC,a=CP_F[1],b=CP_F[2],N=20,p=(e1-e0)/N,h=b-a;
  for(let i=0;i<N;i++){const y=a+h*(i+1)/N,x=e1-p*(i+1);pyBC("met",x,n0+0.12,x+p,n1-0.12,y-0.25,y,C3(0x5c5f62),8);}
  for(const q of [n0+0.06,n1-0.06]){const P=(t,y)=>pyP3(e1-(e1-e0)*t,y,q);lq("lac",P(0,a),P(1,b-0.7),P(1,b+0.3),P(0,a+0.3),C.blanco);lq("glass",P(0,a+0.3),P(1,b+0.3),P(1,b+0.95),P(0,a+0.95),C.vidrio);aseg("met",P(-0.02,a+0.97),P(1.02,b+0.97),0.07,C.negro);
    for(let i=0;i<8;i++){const x=e1-(e1-e0)*(i+1)/8,y=a+h*i/8;pyCol(x,q-0.06,x+(e1-e0)/8,q+0.06,Math.max(a,y-0.4),y+1.1);}}
  lq("lac",pyP3(e1,a+0.01,n0),pyP3(e0,b-0.7,n0),pyP3(e0,b-0.7,n1),pyP3(e1,a+0.01,n1),C.oscuro);
  // baranda del vacío en el nivel de comidas
  const y=b,[v0,w0,v1,w1]=CP_VMEC,B=(x0,z0,x1,z1)=>{const hz=x1-x0>z1-z0;pyB("pygra",x0-(hz?0:0.05),z0-(hz?0.05:0),x1+(hz?0:0.05),z1+(hz?0.05:0),y,y+0.12,C.granito);pyB("glass",x0-(hz?0:0.012),z0-(hz?0.012:0),x1+(hz?0:0.012),z1+(hz?0.012:0),y+0.12,y+1,C.vidrio);pyB("cromo",x0-(hz?0:0.03),z0-(hz?0.03:0),x1+(hz?0:0.03),z1+(hz?0.03:0),y+1,y+1.06,C.zinc);pyCol(x0-0.05,z0-0.05,x1+0.05,z1+0.05,y,y+1.06);};
  ACH="@m2";B(v0,w0,v1,w0);B(v0,w1,v1,w1);B(v1,w0,v1,w1);ACH="";}
/* ---- la escala fácil está cortada en dos partes ---- en la calle, Catalina la trancó por dentro (rescates.js): se sube por la mecánica a las comidas. Antes del último nivel, se vino abajo */
function cpTrancas(){const C=CPC,R=aRand(1187),[e0,n0,e1]=CP_ESC,y=CP_F[1],D=MDC;
  // estante volcado en el vano, camilla de canto y escritorio atravesados. T: su cara de afuera. Deja libre el pie de la escala: quien cae ahí tiene que poder volver a subir (tests/escalas.js)
  const T=e1+0.5;
  pyCol(T-1.05,n0+0.62,T-0.1,n0+2.66,y,y+2.2);
  pyB("met",T-0.55,n0+0.72,T-0.14,n0+2.58,y,y+1.05,D.acero);for(const h of [0.28,0.56,0.84])pyB("dark",T-0.139,n0+0.78,T-0.135,n0+2.52,y+h,y+h+0.02,C.negro);
  pyB("wood",T-0.95,n0+0.7,T-0.16,n0+2.3,y+1.06,y+1.12,D.madera);for(const n of [n0+0.75,n0+2.15])pyB("wood",T-0.9,n,T-0.2,n+0.06,y+1.12,y+1.75,D.madera);
  pyB("cuero",T-0.42,n0+0.9,T-0.2,n0+2.6,y+1.2,y+1.95,D.piel);pyB("met",T-0.46,n0+0.86,T-0.42,n0+2.62,y+1.16,y+2.0,D.acero);
  for(let i=0;i<5;i++){const n=n0+0.75+R()*1.4,h=0.18+R()*0.2;pyB("caj",T-0.95+R()*0.2,n,T-0.6,n+0.42,y+i%2*0.35,y+i%2*0.35+h,C3(0xa98a5c));}
  // último tramo: losa y peldaños caídos hasta el nivel de arriba
  const a=CP_F[5],A=[n0+0.1,n0+1.56],x0=e0+1.5,x1=e0+4.45;pyCol(x0,A[0],x1,A[1],a,CP_F[6]-0.05);
  for(let i=0;i<34;i++){const t=R(),e=x0+t*(x1-x0-0.5),n=A[0]+R()*(A[1]-A[0]-0.45),b=a+(1-t)*1.7+R()*(1.5-t*0.6),q=0.28+R()*0.34;pyB("conc",e,n,Math.min(x1,e+q*1.3),Math.min(A[1],n+q),b,b+q*0.7,cmul(C.horm,0.6+R()*0.4));}
  for(const k of [0,1,2]){const e=x1-0.25-k*0.85,b=a+k*0.75;lq("conc",pyP3(e,b,A[0]),pyP3(e,b,A[1]),pyP3(e-1.1,b+1.9,A[1]),pyP3(e-1.1,b+1.9,A[0]),cmul(C.horm,0.8-k*0.1));lq("conc",pyP3(e,b,A[1]),pyP3(e,b,A[0]),pyP3(e-1.1,b+1.9,A[0]),pyP3(e-1.1,b+1.9,A[1]),cmul(C.horm,0.5));}
  for(let i=0;i<7;i++){const e=x0+0.3+R()*2.2,n=A[0]+R()*1.3,b=a+0.8+R()*1.6;aseg("met",pyP3(e,b,n),pyP3(e+(R()-0.2)*0.7,b+0.5+R()*0.5,n+(R()-0.5)*0.5),0.02,MDC.oxido);}}
// el trozo de losa que cayó quedó inclinado: se sube como por una rampa, hacia el poniente
function cpCaida(){const C=CPC,R=aRand(1188),[e0,n0,e1,n1]=CP_CAE,a=CP_F[5],b=CP_F[6],N=17,p=(e1-e0)/N,h=(b-a)/N;
  for(let i=0;i<N;i++)pyCol(e0,n0,e1-p*i,n1,a+(i?h*i:0),a+h*(i+1)-(i===N-1?0.01:0));
  const P=(t,n,d)=>pyP3(e1+(e0-e1)*t,a+(b-a)*t+d,n);lq("conc",P(0,n0,0.02),P(1,n0,0),P(1,n1,0),P(0,n1,0.02),cmul(C.horm,0.85));lq("conc",P(0,n1,-0.3),P(1,n1,-0.34),P(1,n0,-0.34),P(0,n0,-0.3),cmul(C.horm,0.5));
  lq("conc",P(0,n0,-0.3),P(1,n0,-0.34),P(1,n0,0),P(0,n0,0.02),cmul(C.horm,0.65));lq("conc",P(1,n1,-0.34),P(0,n1,-0.3),P(0,n1,0.02),P(1,n1,0),cmul(C.horm,0.65));
  // escombro que la sostiene, fierros en el borde del hoyo y trozos encima
  for(let i=0;i<46;i++){const t=R(),e=e1+(e0-e1)*t,q=0.25+R()*0.4,y=a+(b-a)*t*R()*0.8,s=R()<0.5?n0-0.12:n1-q+0.12;pyB("conc",e,s,e+q*1.2,s+q,y,Math.min(y+q*0.7,a+(b-a)*t+0.02),cmul(C.horm,0.55+R()*0.45));}
  for(let i=0;i<9;i++){const e=e0+0.3+R()*(e1-e0-0.8),t=(e1-e)/(e1-e0),n=n0+0.1+R()*1.2;pyB("conc",e,n,e+0.1+R()*0.12,n+0.1+R()*0.12,a+(b-a)*t-0.05,a+(b-a)*t+0.05,cmul(C.horm,0.7));}
  const V=CP_VCAE;for(let i=0;i<14;i++){const k=i%2,e=V[0]+0.3+R()*(V[2]-V[0]-0.6),n=k?V[1]:V[3],s=k?1:-1;aseg("met",pyP3(e,b-0.12-R()*0.12,n),pyP3(e+(R()-0.5)*0.3,b-0.2-R()*0.5,n+s*(0.2+R()*0.25)),0.018,MDC.oxido);}
  for(let i=0;i<4;i++){const n=V[1]+0.3+R()*1.6;aseg("met",pyP3(V[2],b-0.15,n),pyP3(V[2]-0.4-R()*0.4,b-0.2-R()*0.3,n+(R()-0.5)*0.3),0.018,MDC.oxido);}}
/* ---- tabiques y frente de cada recinto ---- */
function cpMarco(L,p){cpRecinto(L,CP_F[p],cpCielo(p)-0.004,p>2?[CP_TW+0.35,CP_TS+0.35,CP_TE-0.35,CP_TN-0.35]:p===0?[CP_SUB[0]+0.05,CP_SUB[1]+0.05,CP_SUB[2]-0.05,CP_SUB[3]-0.05]:[CP_W+0.35,CP_S+0.35,CP_E-0.35,CP_N-0.35],CP_LADOS[p+L[0]],p>2);}
// ext = cara interior de la fachada (ahí no va tabique) · solo = lados que llevan tabique · clin = puertas de madera
function cpRecinto(L,y,t,ext,solo,clin){const [id,e0,n0,e1,n1,s,tipo,o]=L;
  // lados: se arman salvo que caigan en un muro de fachada; los sectores "nada" ponen solo los que se indican en CP_LADOS
  const lad={s:[e0,e1,n0,n0<=ext[1]],n:[e0,e1,n1,n1>=ext[3]],w:[n0,n1,e0,e0<=ext[0]],e:[n0,n1,e1,e1>=ext[2]]};
  for(const q of "snwe"){const [a0,a1,c,fach]=lad[q];if(fach||solo!=null&&!solo.includes(q))continue;if(q===s&&o.f!=="nada"){
      if(o.f==="puerta")mdPuerta(L,y,t,clin?MDC.madera:C3(0xb8b4aa));else if(o.f==="tienda")cpTienda(s,c,a0,a1,y,t,C3(o.c));
      else{const v=(o.va||[[a0+0.4,a1-0.4]]).map(([a,b])=>[a,b,y,y+2.6]);mdTab(s,c,a0,a1,y,t,v);const F=pySal(s,c);for(const [a,b] of v){for(const x of [a-0.05,b])F(x,x+0.05,y,y+2.65,-0.09,0.09,"met",CPC.alum);F(a,b,y+2.6,y+2.65,-0.09,0.09,"met",CPC.alum);}}
      continue;}
    mdTab(q,c,a0,a1,y,t);}
  mdLocal(L,y,t-y);}
// recintos sin frente propio: qué lados llevan tabique
const CP_LADOS={"0super":"","1perfumeria":"w","1moda":"sn","1norte1":"w","2comedor":"","2juegos":"w","2coc1":"w","2coc2":"w","2coc3":"w","2coc4":"w","2coc5":"we"};
// frente de tienda al pasillo: letrero en blanco, vitrina (algún paño quebrado) y puerta
function cpTienda(s,c,a0,a1,y,t,col){const F=pySal(s,c),C=CPC,m=(a0+a1)/2,h=y+2.6,R=aRand(Math.round(Math.abs(a0*71+c*13)));F(a0,a1,h,t,-0.075,0.075,"pint",C3(0xd8d5cc),true);F(a0+0.3,a1-0.3,h+0.15,h+0.85,0.075,0.2,"met",C.oscuro);F(a0+0.36,a1-0.36,h+0.21,h+0.79,0.2,0.207,"lac",cmul(col,0.75));cpLetra(s,c+(s==="n"||s==="e"?0.19:-0.19),m-1,h+0.35,2,0.3,C.blanco);
  for(const a of [a0,a1-0.2])F(a,a+0.2,y,h,-0.075,0.09,"pygra",C.granito,true);for(const [x0,x1] of [[a0+0.2,m-0.95],[m+0.95,a1-0.2]]){if(x1-x0<0.2)continue;const n=Math.max(1,Math.round((x1-x0)/1.3)),q=(x1-x0)/n;F(x0,x1,y,y+0.14,-0.06,0.06,"met",C.alum,true);F(x0,x1,h-0.07,h,-0.05,0.05,"met",C.alum);
    for(let i=0;i<=n;i++){const x=Math.min(x1-0.05,x0+q*i);F(x,x+0.05,y,h,-0.05,0.05,"met",C.alum);}for(let i=0;i<n;i++){const roto=R()<0.35;F(x0+q*i,x0+q*(i+1),y+0.14,roto?y+0.5+R()*0.5:h-0.07,-0.01,0.01,"glass",C.vidrio);if(roto)for(let k=0;k<6;k++){const a=x0+(i+R())*q,d=0.15+R()*0.8,g=0.04+R()*0.08;F(a,a+g,y+0.004,y+0.012,d,d+g,"porc",C3(0x9db4ac));}}F(x0,x1,y,h,-0.03,0.03,"glass",C.vidrio,true);}
  for(const a of [m-0.95,m+0.89])F(a,a+0.06,y,h,-0.06,0.06,"met",C.alum);F(m-0.95,m+0.95,y+2.3,y+2.36,-0.06,0.06,"met",C.alum);F(m-0.85,m+0.85,y+2.36,h,-0.012,0.012,"glass",C.vidrio);}
/* ---- vestíbulo del centro médico a la calle y pasillo del primer piso ---- */
function cpVestibulo(){const C=CPC,y=CP_F[1],t=cpCielo(1)-0.004,R=aRand(11801),col=C3(0xe2dfd8);
  // cierre al sur del vestíbulo y hacia lo que no se visita
  mdTab("n",117.2,-80,-62.2,y,t);mdTab("e",-62.2,113.4,117.2,y,t);
  mdLocal(["rec1",-56.2,105.1,-50,112.9,"n","recepcion",{f:"nada",c:C.verde}],y,t-y);pyFr();
  mdLocal(["esp1",-62,113.7,-56.6,117,"n","espera",{f:"nada",sinLuz:1}],y,t-y);pyFr();
  pyB("lac",-61.8,117.12,-57,117.125,y+1.2,y+2.6,C.verde);
  // pasillo: cartel del patio de comidas, basureros, bancas y restos
  {const F=pySal("e",-63.4);F(129.3,132.2,y+3.2,y+3.75,0,0.08,"lac",C.oscuro);F(129.5,130.1,y+3.3,y+3.65,0.08,0.09,"lac",C.naranjo);F(130.3,131.9,y+3.42,y+3.52,0.08,0.09,"lac",C.blanco);}
  for(const [e,n] of [[-78.5,131.9],[-93,129.6]]){pyBC("met",e-0.2,n-0.2,e+0.2,n+0.2,y,y+0.85,C.zinc);pyB("dark",e-0.21,n-0.12,e+0.21,n+0.12,y+0.6,y+0.72,C.negro);}
  mdLocal(["pas1",-104,129.1,-74.6,132.3,"e","restos",{f:"nada"}],y,t-y);pyFr();}
MD.restos=function(R,o){mdTirado(R,o.n||36,[0xe6e4dc,0xb89a70,0xd8d2c0,0x9c968a]);};
/* ---- patio de comidas: pasillos alrededor, frente de las cocinerías y paso a la ropa ---- */
function cpComidas(){const C=CPC,y=CP_F[2],t=cpCielo(2)-0.004;
  mdTab("n",112.1,-53.6,-49.8,y,t,[[-53.2,-50.4,y,y+2.8]]);
  // cenefa corrida sobre las cinco cocinerías y pilastras entre ellas
  pyB("lac",-80,132.35,-54,132.5,y+3.7,t,C.oscuro);for(let i=0;i<=5;i++)pyBC("pygra",-80+5.2*i-0.12,132.2,-80+5.2*i+0.12,132.5,y,y+3.7,C.granito);
  mdLocal(["paso2",-53.9,132.5,-50,CP_N-0.4,"s","restos",{f:"nada",n:8}],y,t-y);pyFr();mdLocal(["cor2",-84,113.6,-80.2,CP_N-0.4,"s","restos",{f:"nada",n:24}],y,t-y);pyFr();
  mdLocal(["esc2",-56.2,105.1,-53.8,113.4,"n","restos",{f:"nada",n:10}],y,t-y);pyFr();
  const R=aRand(1182);for(const [e,n] of [[-50.6,113.2],[-50.6,131]])pyMacetero(e,n,y,R);}
// los tabiques de los recintos con sus vanos, como choques: cada recinto se arma en otra unidad y puede que todavía no esté (pasillo-acabado.js)
function cpMuros(p){const y=CP_F[p],t=cpCielo(p),M=[],mete=(hz,c,a,b)=>{if(b-a>0.05)M.push(hz?{x0:pyX(a),x1:pyX(b),z0:pyZ(c+0.075),z1:pyZ(c-0.075),y0:y,y1:t}:{x0:pyX(c-0.075),x1:pyX(c+0.075),z0:pyZ(b),z1:pyZ(a),y0:y,y1:t});};
  for(const L of CP_LOCALES[p]){const [,e0,n0,e1,n1,s,,o]=L;for(const q of "snwe"){const hz=q==="s"||q==="n",c=q==="s"?n0:q==="n"?n1:q==="w"?e0:e1,b=hz?e1:n1;let a=hz?e0:n0;
      if(q===s)for(const v of o.f==="puerta"?[mdVano(L,y)]:o.va||[[a+0.4,b-0.4]]){mete(hz,c,a,v[0]-0.05);a=v[1]+0.05;}mete(hz,c,a,b);}}
  return M;}
/* ---- piso de centro médico: recepción, espera junto a las ventanas y pasillos ---- */
function cpHall(p){const C=CPC,y=CP_F[p],t=cpCielo(p)-0.004,h=t-y;
  // recepción al centro del muro interior y bancadas mirando a las ventanas
  if(p!==5){mdLocal(["rec"+p,-56.3,116.3,-51,130.2,"e","recepcion",{f:"nada",c:[0,0,0,C.verde,C.azul,0,C3(0x7a8a3a)][p]}],y,h);pyFr();mdLocal(["esp"+p,-56.2,130.6,-51,138,"s","espera",{f:"nada"}],y,h);pyFr();}
  else{mdLocal(["esp"+p,-56.2,113.8,-51,138,"e","dano",{f:"nada",q:[[-56.3,113.8,-54.6,138],[-53,113.8,-51,117]]}],y,h);pyFr();}
  // zócalo de color y pasamanos de los pasillos
  const c=[0,0,0,0x7fae9a,0x7a9ac0,0x9a948a,0xb0b27a][p];for(const [n,s] of [[113.59,"n"],[132.81,"s"]]){const F=pySal(s,n);F(-102,-62.4,y+0.9,y+0.98,0,0.01,"lac",C3(c));}
  mdLocal(["pasS"+p,-102,113.7,-56.6,116,"e","restos",{f:"nada",n:p===5?70:34}],y,h);pyFr();mdLocal(["pasN"+p,-102,130.4,-56.6,132.8,"e","restos",{f:"nada",n:p===5?70:34}],y,h);pyFr();
  // terminaciones: placas de cielo, zócalo, cosas de muro y luces a batería (pasillo-acabado.js)
  const fr=[0,0,0,0x5f7a70,0x5c6f86,0x6c685f,0x7a7a58][p];const muros=cpMuros(p);pasilloPY(-102,113.6,-62.3,116,y,h,{franja:fr,luz:3,muros});pasilloPY(-102,130.4,-56.5,132.8,y,h,{franja:fr,luz:p===5?2:3,muros});pasilloPY(-56.32,113.7,-50.9,138,y,h,{franja:fr,luz:2,muros});
}
