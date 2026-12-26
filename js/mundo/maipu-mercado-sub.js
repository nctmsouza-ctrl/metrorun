/* Metrorunners · js/mundo/maipu-mercado-sub.js — el subterráneo del Mercado de Maipú: estacionamiento, bodegas de los locatarios y salas de máquinas,
   con sus dos rampas en V y una escalera a la nave.
   Fuentes: la prensa de la obra (2013) habla de un nivel subterráneo con estacionamientos y el satélite muestra las dos rampas. No hay planos ni
   fotos de abajo: el interior es estimado y va dañado y saqueado, sin autos. Marco del mercado (MER). Script clásico. */
"use strict";
const MSU={F:CONFIG.mercadoSub.piso,T:-1.05,Y:0.15,
  H:[16,0.9,24,3.1],                // hueco de la escalera en el piso del mercado
  A:[0.6,0.5,80.5,57],V:[14,-16.8,62,0.5], // sala grande y antesala donde llegan las rampas
  // rampas en coordenadas del mundo: esquina, giro y si se baja hacia donde crece el largo; va0, va1: hasta dónde llega cada muro
  R:[{x:306.6,z:-302.1,g:0.46,s:1,v0:21,v1:23.5},{x:368.8,z:-292.6,g:-0.46,s:-1,v0:20.8,v1:23.7}],L:26,BAJA:20.5,ABRE:15.6,
  horm:C3(0x8d8b84),hormO:C3(0x6f6d67),am:C3(0xa88a34),muro:C3(0x9c9a92)};
// alto de la rampa a t metros de la calle
const msY=t=>lerp(MSU.Y,MSU.F,clamp(t/MSU.BAJA,0,1));
const msMundo=(r,t,v)=>{const u=r.s>0?t:MSU.L-t,c=Math.cos(r.g),s=Math.sin(r.g);return [r.x+u*c-v*s,r.z+u*s+v*c];};
const msMer=(a,b)=>{const c=Math.cos(MER.ang),s=Math.sin(MER.ang);return [MER.X+a*c-b*s,MER.Z+a*s+b*c];};
const msLocal=(x,z)=>{const u=x-MER.X,v=z-MER.Z,c=Math.cos(MER.ang),s=Math.sin(MER.ang);return [u*c+v*s,-u*s+v*c];};
function mercadoSubHuecos(){relZona("mercado",[300,400],[-308,-270],()=>0);
  for(const r of MSU.R)REL_HUECO.push([[0,0.14],[MSU.ABRE,0.14],[MSU.ABRE,5.34],[0,5.34]].map(p=>msMundo(r,...p)));
  const [a,b,c,d]=MSU.H;REL_HUECO.push([[a,b],[c,b],[c,d],[a,d]].map(p=>msMer(...p)));}
function mercadoSubConstruir(){const {A,V,F,T}=MSU,f=(x0,x1,z0,z1,y,h)=>addBox((x0+x1)/2,y-h,(z0+z1)/2,x1-x0,h,z1-z0,"f");
  // choques del piso: sala, antesala y rampas
  const en=(q,a,b)=>a>q[0]-0.3&&a<q[2]+0.3&&b>q[1]-0.3&&b<q[3]+0.3;
  pzFilas(308,394,-300,-218,1,(x,z)=>{const [a,b]=msLocal(x,z);return en(A,a,b)||en(V,a,b)?F:null;},(a,b,c,d,h)=>f(a,b,c,d,h,0.5));
  for(const r of MSU.R){const c=Math.cos(r.g),s=Math.sin(r.g),P=[[0,0],[24,0],[24,5.48],[0,5.48]].map(p=>msMundo(r,...p)),X=P.map(p=>p[0]),Z=P.map(p=>p[1]);
    pzFilas(Math.min(...X),Math.max(...X),Math.min(...Z),Math.max(...Z),0.4,(x,z)=>{const p=x-r.x,q=z-r.z,u=p*c+q*s,v=-p*s+q*c,t=r.s>0?u:MSU.L-u;return t<-0.1||t>24||v<0||v>5.48?null:Math.round(msY(t)/0.04)*0.04;},(a,b,e,d,h)=>f(a,b,e,d,h,0.6));
    orFr(r.x,r.z,r.g);AS=ASTAT;ACH="@mercadosub";ACM=[1,1,1];AIN=null;AGR=0;ACELL=-1;msRampa(r,aRand(3250+r.s));ACELL=-1;AS=null;ACH="";pyFr();}
  {const q=msMer(16.2,49.07);MSU.puerta=addBox(q[0],-60,q[1],1.66,2.25,0.24,"p");} // la puerta de la cámara de frío: abajo, abierta (maqCaja, rescates-maquinas.js)
  orFr(MER.X,MER.Z,MER.ang);AS=ASTAT;ACH="@mercadosub";ACM=[1,1,1];AIN=null;AGR=0;ACELL=-1;msEscalera();
  // lo de abajo se dibuja al acercarse
  const p=WP(40.5,0,21),b={cx:p[0],cz:p[2],W:81,D:74,face:"s",kind:"tienda",op:[],lv:[],seed:325,noDet:false,gen:function*(){ACH="";ACM=[1,1,1];AIN=null;AGR=0;orFr(MER.X,MER.Z,MER.ang);for(const _ of msDentro()){pyFr();yield;orFr(MER.X,MER.Z,MER.ang);}pyFr();}};
  const u=duOf(p[0],p[2],40.5,37,true);u.blds.push(b);ACELL=-1;AS=null;ACH="";pyFr();
  const rec={x0:308,x1:394,z0:-298,z1:-221,y0:F-1,y1:-0.9,kind:"hosp"};if(typeof MAIPU_MAP!=="undefined")MAIPU_MAP.registerInterior(rec);else INTR.push(rec);
  for(const [id,rotulo,a,b,tabla] of [["ms-bodega","BODEGA DE LOCATARIOS",5.2,54.6,"civilian"],["ms-frio","CAJAS DE LA CÁMARA DE FRÍO",20.6,53,"civilian"],["ms-maquinas","SALA DE MÁQUINAS",73.4,54.6,"workshop"],["ms-refugio","REFUGIO DEL RINCÓN",76.4,5.4,"medical"],["ms-caseta","CASETA DE COBRO",38.6,-9.4,"civic"]]){const w=msMer(a,b);CONFIG.botin.cajas.push({id,rotulo,x:+w[0].toFixed(2),y:F,z:+w[1].toFixed(2),tabla,da:{}});}
  // abajo se ve el subterráneo y no la nave; arriba, al revés; cerca de la escalera y de las rampas, los dos
  if(!SIN_DIBUJO){const nave=DUS.find(q=>q.blds.some(h=>h.seed===320)),v=new THREE.Object3D();v.matrixAutoUpdate=false;v.updateMatrixWorld=()=>{const C=camera.position,[a,q]=msLocal(C.x,C.z),esc=Math.hypot(Math.max(MSU.H[0]-a,0,a-MSU.H[2]),q-2)<13,bajo=C.y<-1,ve=bajo||esc||q<-1&&Math.abs(C.y)<6;
      if(u.st===2&&u.meshes)for(const m of u.meshes)m.visible=ve;if(bajo&&!esc&&nave&&nave.st===2&&nave.meshes)for(const m of nave.meshes)m.visible=false;else if(nave&&nave.st===2&&nave.meshes&&!bajo)for(const m of nave.meshes)if(!m.userData.fino)m.visible=true;};scene.add(v);}}
/* ---- rampa, en su marco: u a lo largo, v a lo ancho (0 a 5,48) ---- */
function msRampa(r,R){const M=MSU,U=t=>r.s>0?t:M.L-t,bx=(k,t0,t1,v0,v1,y0,y1,c,sk)=>orB(k,Math.min(U(t0),U(t1)),v0,Math.max(U(t0),U(t1)),v1,y0,y1,c,sk),ch=(t0,t1,v0,v1,y0,y1)=>orCol(Math.min(U(t0),U(t1)),v0,Math.max(U(t0),U(t1)),v1,y0,y1),P=(t,v,y)=>[U(t),y,v];
  const paño=(k,t0,t1,v0,v1,h,c)=>{const a=P(t0,v0,msY(t0)+h),b=P(t1,v0,msY(t1)+h),d=P(t1,v1,msY(t1)+h),e=P(t0,v1,msY(t0)+h);if(r.s>0)lq(k,e,d,b,a,c);else lq(k,d,e,a,b,c);};
  const C=[0,...Array.from({length:8},(_,i)=>(i+1)*M.BAJA/8),23.9];for(let i=0;i+1<C.length;i++)paño("conc",C[i],C[i+1],0.2,5.28,0,cmul(M.horm,0.86+R()*0.12));
  for(let t=1;t<M.BAJA;t+=0.5)if(R()>0.06)paño("pint",t,t+0.07,0.35,5.13,0.008,M.hormO);for(const v of [0.5,4.88])for(let t=0.6;t<M.BAJA;t+=2)if(R()>0.2)paño("pint",t,t+1.5,v,v+0.1,0.011,M.am);
  // muros: con pretil en la parte abierta; los de adentro, enteros hasta el cielo
  [[0,0.28,r.v0],[5.2,5.48,r.v1]].forEach(([v0,v1,fin])=>{for(let t=0;t<M.ABRE;t+=2.6)bx("conc",t,Math.min(M.ABRE,t+2.6),v0,v1,msY(t+2.6)-0.4,1.15,cmul(M.horm,0.88+R()*0.16),8);ch(0,M.ABRE,v0,v1,M.F-0.2,1.15);bx("conc",M.ABRE,fin,v0,v1,M.F-0.2,M.T,M.horm);ch(M.ABRE,fin,v0,v1,M.F-0.2,-0.9);});
  orPlano("conc",Math.min(U(M.ABRE),U(24.4)),0,Math.max(U(M.ABRE),U(24.4)),5.48,M.T,false,M.hormO);bx("conc",M.ABRE,M.ABRE+0.3,0.28,5.2,M.T-0.05,1.15,M.horm);ch(M.ABRE,M.ABRE+0.3,0.28,5.2,M.T-0.05,1.15);
  for(let i=0;i<9;i++)bx("pint",M.ABRE-0.004,M.ABRE,0.28+i*0.547,0.28+i*0.547+0.28,M.T,M.T+0.28,M.am); // franja de gálibo
  // barrera partida, portón descolgado contra un muro y lo que arrastró el agua
  bx("met",1.2,1.6,0.3,0.7,0.1,1.1,M.am);ch(1.2,1.6,0.3,0.7,0,1.1);aseg("met",P(1.4,0.7,1),P(1.7,2.6,0.35),0.08,BC.blanco);aseg("met",P(2.2,2.9,msY(2.2)+0.06),P(3.3,4.6,msY(3.3)+0.06),0.08,C3(0xa83a2c));
  for(let i=0;i<9;i++)aseg("met",P(16.2,5.1-i*0.03,msY(16.2)+0.1+i*0.2),P(19.6,5.14-i*0.02,msY(19.6)+0.1+i*0.2),0.05,M.hormO);ch(16.2,19.6,4.85,5.2,M.F,M.F+2);
  if(r.s<0)orEscombro(U(21.6),4,1.1,0.9,M.F,0.7,14,R);}
/* ---- escalera a la nave ---- */
function msEscalera(){const {H:[a0,b0,a1,b1],F,T}=MSU,Y=MER.Y,N=26,h=(Y-F)/N,t=(a1-a0)/(N-1),K=MSU.horm;
  for(let k=1;k<N;k++){const y=Y-h*k,a=a0+t*(k-1);orB("conc",a,b0,a+t,b1,F,y,cmul(K,0.9+(k%3)*0.05),8|(k>1?2:0));orB("goma",a+t-0.05,b0+0.03,a+t-0.005,b1-0.03,y,y+0.006,C3(0x3a3c3e),8);const p=WP(a+t/2,0,(b0+b1)/2);addBox(p[0],F-0.1,p[2],t+0.06,y-F+0.1,b1-b0+0.2,"f");}
  for(const [s,c,u,v] of [["s",b0,a0,a1],["n",b1,a0,a1],["e",a0,b0,b1],["w",a1,b0,b1]])orCara("conc",s,c,u,v,T,Y,MSU.muro);
  const V=MSU.am;orBaranda(a0,b0-0.06,a1+0.06,b0-0.06,Y,V);orBaranda(a0,b1+0.06,a1+0.06,b1+0.06,Y,V);orBaranda(a1+0.06,b0-0.06,a1+0.06,b1+0.06,Y,V);
  for(const b of [b0+0.06,b1-0.06]){for(const q of [0.5,0.95])aseg("met",[a0,Y+q-h,b],[a1,F+q+h,b],q>0.9?0.05:0.03,V);for(let i=0;i<=6;i++){const e=i/6;aseg("met",[lerp(a0,a1,e),lerp(Y-h,F+h,e),b],[lerp(a0,a1,e),lerp(Y-h,F+h,e)+0.95,b],0.04,V);}}}
/* ---- la sala ---- */
function* msDentro(){const {A,V,F:y,T:t,muro:K,horm:H,hormO:O,am}=MSU,R=aRand(3260),col=C3(0x3f6672);
  // piso y cielo en paños de distinto gris, para que se lea el tamaño
  for(const q of [A,V]){const na=Math.round((q[2]-q[0])/8),nb=Math.round((q[3]-q[1])/8),w=(q[2]-q[0])/na,d=(q[3]-q[1])/nb;for(let i=0;i<na;i++)for(let j=0;j<nb;j++){const r=[q[0]+w*i,q[1]+d*j,q[0]+w*(i+1),q[1]+d*(j+1)];orPlano("conc",...r,y,true,cmul(H,0.72+R()*0.16));for(const s of rectMinus(r[0],r[2],r[1],r[3],[{a0:MSU.H[0],a1:MSU.H[2],y0:MSU.H[1],y1:MSU.H[3]}]))orPlano("conc",s[0],s[2],s[1],s[3],t,false,cmul(O,0.8+R()*0.12));}}
  // muros por dentro; las rampas entran por los costados de la antesala
  orMuro("conc","w",A[0]-0.3,A[1]-0.3,A[3]+0.3,y-0.1,t,[],K,0.3);orMuro("conc","e",A[2]+0.3,A[1]-0.3,A[3]+0.3,y-0.1,t,[],K,0.3);orMuro("conc","s",A[3]+0.3,A[0],A[2],y-0.1,t,[],K,0.3);
  orMuro("conc","n",A[1]-0.3,A[0],V[0],y-0.1,t,[],K,0.3);orMuro("conc","n",A[1]-0.3,V[2],A[2],y-0.1,t,[],K,0.3);orMuro("conc","n",V[1]-0.3,V[0]-0.3,V[2]+0.3,y-0.1,t,[],K,0.3);
  orMuro("conc","w",V[0]-0.3,V[1],V[3]-0.3,y-0.1,t,[[-12.75,-6.85,y-0.1,t]],K,0.3);orMuro("conc","e",V[2]+0.3,V[1],V[3]-0.3,y-0.1,t,[[-16.3,-9.75,y-0.1,t]],K,0.3);yield;
  // columnas con franja pintada y vigas
  const X=Array.from({length:10},(_,i)=>4+8.1*i),Z=[0.5,9,17.5,26,34.5,43];for(const b of Z){if(b>1)orB("conc",A[0],b-0.2,A[2],b+0.2,t-0.4,t,O,4);for(const a of X){if(b<1&&(a<V[0]||a>V[2])||a>15.5&&a<24.6&&b<4)continue;orB("conc",a-0.27,b-0.27,a+0.27,b+0.27,y,t,cmul(H,0.85+R()*0.15),4|8);orB("pint",a-0.275,b-0.275,a+0.275,b+0.275,y,y+1,cmul(R()<0.5?am:col,0.7+R()*0.25),4|8);orCol(a-0.27,b-0.27,a+0.27,b+0.27,y,t);}}yield;
  // puestos para autos, vacíos: líneas, topes y flechas
  for(const b of [13.25,30.25])for(let a=2.6;a<78;a+=2.7)for(const e of [-1,1]){if(R()<0.12)continue;orPlano("pint",a-0.05,Math.min(b,b+e*4.8),a+0.05,Math.max(b,b+e*4.8),y+0.006,true,cmul(BC.blanco,0.45+R()*0.2));if(R()<0.45)orEn(a+1.35,b+e*0.5,R()<0.15?R():0,y,()=>orBC("conc",-0.85,-0.08,0.85,0.08,y,y+0.13,cmul(am,0.6+R()*0.3)));}
  for(const [a,b,g] of [[30,5.5,1.57],[56,5.5,1.57],[24,21.8,-1.57],[60,21.8,-1.57],[40,38.6,1.57]])orEn(a,b,g,y,()=>{const c=cmul(BC.blanco,0.5);orPlano("pint",-0.1,-1.2,0.1,0.7,y+0.007,true,c);lq("pint",[-0.4,y+0.007,-1.1],[0.4,y+0.007,-1.1],[0.02,y+0.007,-2.1],[-0.02,y+0.007,-2.1],c);});
  // ductos, cañerías y tubos de luz: casi todos apagados, unos colgando
  for(const b of [5.2,38.8]){orB("zinc",3,b,70,b+0.7,t-0.75,t-0.3,C3(0x8c9194),4);for(let a=6;a<70;a+=8)aseg("met",[a,t-0.3,b+0.35],[a,t,b+0.35],0.04,BC.metal);}orB("zinc",70.6,38.4,72.8,39.6,y,y+0.5,C3(0x8c9194));orCol(70.6,38.4,72.8,39.6,y,y+0.5);
  for(const b of [21.2,21.6,46.6])aseg("met",[1,t-0.25,b],[80,t-0.25,b],0.1,b>40?C3(0x8a3226):BC.metal);
  for(let i=0;i<24;i++){const a=8+(i%6)*13,b=[4.2,13.2,22.4,30.4][i>>2&3]+0.6,s=R();if(s<0.15)continue;if(s<0.3)aseg("plas",[a,t-0.05,b],[a+1.1,t-0.9-R()*0.4,b],0.1,BC.blanco);else orB("plas",a,b,a+1.2,b+0.14,t-0.12,t-0.04,cmul(BC.blanco,0.6));}yield;
  // bodegas de los locatarios al sur: cuatro, con reja o puerta vencida
  orMuro("stuc","n",49,0.6,26,y,t,[[2.4,3.6,y,y+2.2],[9,10.2,y,y+2.2],[15.4,17,y,y+2.2],[21.6,22.8,y,y+2.2]],K,0.15);for(const a of [6.9,13.3,19.7,25.85])orBC("stuc",a,49.15,a+0.15,57,y,t,K);
  const caj=(a,b,n)=>{for(let i=0;i<n;i++)orB("wood",a+i*0.03,b,a+0.55+i*0.03,b+0.4,y+i*0.3,y+i*0.3+0.28,cmul(BC.madera,0.6+R()*0.4));orCol(a,b,a+0.6,b+0.4,y,y+n*0.3);};
  rbRepisa(0.8,56.6,0,3,y,R,0.15,0x7a5a38);for(const [a,b,n] of [[5.9,50,4],[5.9,50.6,2],[1,50.2,3],[4.4,52.6,1]])caj(a,b,n);for(let i=0;i<6;i++)merTinaja(7.9+i*0.85,56.2-(i%2)*0.7,y,0.2+R()*0.12,R()<0.5);rbRepisa(7.2,51,0,1.6,y,R,0.2,0x7a5a38);for(const [a,b,n] of [[12.4,50.2,3],[12.4,53,5]])caj(a,b,n);
  // cámara de frío: paneles blancos, rieles con ganchos y cajas de plástico
  orB("lac",13.46,56.9,19.7,56.98,y,t-0.3,C3(0xb9bdbb));orB("lac",13.46,49.2,13.54,56.9,y,t-0.3,C3(0xb0b4b2));orB("lac",19.62,49.2,19.7,56.9,y,t-0.3,C3(0xb0b4b2));for(const a of [15,17.8]){aseg("cromo",[a,y+2.5,49.6],[a,y+2.5,56.6],0.05,BC.metal);for(let b=50;b<56;b+=0.7)if(R()<0.6)aseg("cromo",[a,y+2.5,b],[a,y+2.15,b+0.05],0.018,BC.metal);}
  for(let i=0;i<5;i++){const a=14+i*1.1+R()*0.3,b=53+R()*2.6;orEn(a,b,R()*3,y,()=>{orB("plas",0,0,0.6,0.4,y,y+0.3,C3([0x2c5a7a,0x8a3a2a,0x50584a][i%3]));orCol(0,0,0.6,0.4,y,y+0.3);});}
  // su compresor al fondo, y por fuera el riel de la puerta (la hoja la mueve rescates-maquinas-vista.js)
  orB("met",15.5,56.3,17.7,56.88,y,y+1.15,C3(0x8c9294));for(const a of [15.7,16.7])orB("dark",a,56.26,a+0.8,56.3,y+0.2,y+1,BC.negro);orCol(15.5,56.3,17.7,57,y,y+1.15);orB("met",13.6,48.84,17.1,48.92,y+2.24,y+2.34,BC.metal);
  rbMesa(22.6,54.4,0.2,y,0x7a5a38,true);caj(25,50.4,3);orPapeles(20,49.5,25.5,56.5,y,14,R);yield;
  // salas de máquinas: estanque y bombas al poniente, generador y tableros al oriente
  orMuro("stuc","n",49,55.4,80.5,y,t,[[58,59.4,y,y+2.2],[69,70.6,y,y+2.2]],K,0.15);orBC("stuc",55.4,49.15,55.55,57,y,t,K);orBC("stuc",66.4,49.15,66.55,57,y,t,K);
  for(const a of [61.6,64.4]){acylL("plas",a,y,55,1.1,2.3,16,C3(0x2f4d5c),true);orCol(a-1,54,a+1,56,y,y+2.3);}for(const a of [57,58.6]){acylL("met",a,y+0.25,55.6,0.22,0.8,12,C3(0x3a6a52),true);orB("conc",a-0.35,55.2,a+0.35,56,y,y+0.25,O);orCol(a-0.35,55.2,a+0.35,56,y,y+1.05);aseg("met",[a,y+1,55.6],[a,y+2.4,55.6],0.09,C3(0x3a6a52));}aseg("met",[57,y+2.4,55.6],[64.4,y+2.4,55.6],0.1,C3(0x3a6a52));
  orB("met",70.5,52.2,73.6,53.6,y+0.15,y+1.5,C3(0x8a7a32));orB("dark",70.6,52.18,71.6,52.2,y+0.4,y+1.3,BC.negro);orB("conc",70.3,52,73.8,53.8,y,y+0.15,O);orCol(70.3,52,73.8,53.8,y,y+1.5);aseg("met",[73.2,y+1.5,52.9],[73.2,t,52.9],0.16,BC.metal);
  for(let i=0;i<4;i++){const a=76+i*1.02;orB("met",a,56.4,a+0.98,56.95,y,y+2,C3(0x8a8f8c));if(i!==2)orB("met",a+0.05,56.37,a+0.93,56.4,y+0.1,y+1.9,C3(0x9a9f9b));else{orB("dark",a+0.05,56.38,a+0.93,56.4,y+0.1,y+1.9,BC.negro);for(let j=0;j<6;j++)aseg("goma",[a+0.1+j*0.14,y+1.7,56.36],[a+0.2+R()*0.6,y+0.2+R()*0.5,56.2],0.02,C3([0x8a2a22,0x22262a,0xa88a34][j%3]));}}orCol(76,56.3,80.1,57,y,y+2);
  // lo de Nacho: la nevera de los remedios, sus bidones y donde duerme
  orB("lac",79.72,52.5,80.4,53.2,y,y+0.88,C3(0xd4d8d4));orB("met",79.7,52.56,79.72,52.62,y+0.3,y+0.62,BC.metal);orB("pint",79.712,52.72,79.72,53.05,y+0.42,y+0.5,C3(0xa83a2c));orB("pint",79.712,52.845,79.72,52.925,y+0.3,y+0.62,C3(0xa83a2c));orCol(79.72,52.5,80.4,53.2,y,y+0.88);aseg("goma",[80.35,y+0.1,53.2],[79.9,y+0.02,56.3],0.02,BC.negro);
  for(const [a,b,c] of [[70.0,55.3,0xa83a2c],[70.45,55.5,0x3a5a7a],[70.1,55.85,0xa83a2c]]){orB("plas",a,b,a+0.34,b+0.2,y,y+0.42,C3(c));orB("plas",a+0.12,b+0.08,a+0.22,b+0.12,y+0.42,y+0.5,C3(c));}orCol(70,55.3,70.8,56.05,y,y+0.42);
  RB("fab",78.9,y,49.5,80.1,y+0.16,51.6,0.06,C3(0x6f6a5a));RB("fab",79,y+0.14,50.2,80,y+0.2,51.65,0.04,C3(0x4a5a6a));yield;
  // caseta de cobro en la antesala, entre las dos rampas
  orEn(36.6,-10.6,0,y,()=>{const C=C3(0xb0aa98);for(const r of [[0,0,3,0.1],[0,2.3,1.2,2.4],[2.1,2.3,3,2.4],[0,0.1,0.1,2.3],[2.9,0.1,3,2.3]])orBC("stuc",...r,y,y+1,C);for(const [a,b] of [[0,0],[2.9,0],[0,2.3],[2.9,2.3]])orBC("met",a,b,a+0.1,b+0.1,y+1,y+2.3,BC.grisO);orB("met",-0.15,-0.15,3.15,2.55,y+2.3,y+2.42,BC.grisO);orCol(-0.15,-0.15,3.15,2.55,y+2.3,y+2.42);rbEscritorio(0.3,0.2,0,y,R,0x6f6250);});rbSilla(40.4,-8.6,1.1,y,0x35506a,true);
  for(const [a,b] of [[33,-9],[43,-9.4]]){orBC("conc",a-0.3,b-1.6,a+0.3,b+1.6,y,y+0.16,am);orBC("met",a-0.2,b-0.2,a+0.2,b+0.2,y+0.16,y+1.15,C3(0x9a5a2a));aseg("met",[a,y+1,b],[a+(a<40?-2.4:1.2),y+(a<40?1.05:0.2),b+(a<40?0:1.4)],0.08,BC.blanco);}
  // refugio en el rincón nororiente: colchones, frazadas, tambor quemado y una pared de pallets
  for(let i=0;i<5;i++)orEn(72.2,1+i*1.5,Math.PI/2,y,()=>{if(i===3)return;for(let j=0;j<6;j++)orB("wood",j*0.24,-0.06,j*0.24+0.14,0,y+0.02,y+1.5,cmul(BC.madera,0.7+R()*0.3));for(const h of [0.2,0.75,1.3])orB("wood",0,0,1.34,0.08,y+h,y+h+0.09,BC.maderaO);orCol(0,-0.08,1.34,0.1,y,y+1.5);});
  for(const [a,b,g,c] of [[78.2,1.6,0,0x6f7a8a],[78.4,4.2,0.1,0x7a6a5a],[74.2,1.5,0.05,0x5f6a5c]])orEn(a,b,g,y,()=>{RB("fab",0,y,0,0.95,y+0.2,1.9,0.06,C3(0xa8a294));RB("fab",-0.02,y+0.16,0.5,0.97,y+0.24,1.92,0.04,C3(c));orCol(0,0,0.95,1.9,y,y+0.22);});
  acylL("met",75.6,y,7.4,0.29,0.85,14,C3(0x4a3226),false);orCol(75.35,7.15,75.85,7.65,y,y+0.85);rbSilla(74.6,8.3,2.4,y,0x5a4a3a,false);rbSilla(76.9,8,-2.2,y,0x3a4a5a,true);orPapeles(73,1,80,9,y,22,R);yield;
  // derrumbe: un paño de losa caído entre dos columnas, con fierros; se pasa por los dos lados
  orEscombro(48.6,26,3,2,y,1.3,34,R);orEn(46.4,24.6,0.3,y,()=>{lq("conc",[0,y+0.2,0],[0,y+0.2,2.6],[3.4,t-0.1,2.6],[3.4,t-0.1,0],H);lq("conc",[0,y+0.05,2.6],[0,y+0.05,0],[3.4,t-0.25,0],[3.4,t-0.25,2.6],O);lq("conc",[0,y+0.05,2.6],[3.4,t-0.25,2.6],[3.4,t-0.1,2.6],[0,y+0.2,2.6],O);lq("conc",[3.4,t-0.25,0],[0,y+0.05,0],[0,y+0.2,0],[3.4,t-0.1,0],O);for(let i=0;i<4;i++)orCol(i*0.85,0,i*0.85+0.85,2.6,y,y+0.3+i*0.78);});
  // carros de carga, tambores y charcos
  for(const [a,b,g,c] of [[12,20.6,0.4,0],[33.4,36.2,2.1,1],[66.2,12,1.2,0],[8.2,40.4,-0.5,1]])orEn(a,b,g,y,()=>{const m=BC.metal;if(c){orB("met",0,0,1.1,0.7,y,y+0.04,m);aseg("met",[0,y+0.1,0.1],[0,y+0.14,0.75],0.05,m);orCol(0,0,1.1,0.7,y,y+0.2);return;}orB("wood",0,0,1.2,0.7,y+0.2,y+0.25,BC.maderaO);for(const u of [0.1,1])for(const v of [0.1,0.6])acylL("goma",u,y,v,0.07,0.18,8,BC.negro,true);for(const v of [0.05,0.65])aseg("met",[0,y+0.25,v],[-0.1,y+1.1,v],0.035,m);aseg("met",[-0.1,y+1.1,0.05],[-0.1,y+1.1,0.65],0.035,m);orCol(-0.1,0,1.2,0.7,y,y+0.3);for(let i=0;i<3;i++)orB("caj",0.2+i*0.3,0.1,0.46+i*0.3,0.5,y+0.25,y+0.5,C3(0x8a6c44));});
  for(const [a,b] of [[2,30],[2.7,30.3],[53,40.2],[79.4,44]]){acylL("met",a,y,b,0.29,0.88,14,C3([0x4c6a72,0x7a3a2c][(a|0)%2]),true);orCol(a-0.25,b-0.25,a+0.25,b+0.25,y,y+0.88);}
  for(let i=0;i<11;i++){const a=4+R()*72,b=2+R()*42,w=1+R()*2.2;orEn(a,b,R()*3,y,()=>{for(let k=0;k<8;k++){const p=k/8*6.2832,q=(k+1)/8*6.2832;lq("marmol",[0,y+0.009,0],[Math.cos(q)*w,y+0.009,Math.sin(q)*w*0.6],[Math.cos((p+q)/2)*w*1.03,y+0.009,Math.sin((p+q)/2)*w*0.62],[Math.cos(p)*w,y+0.009,Math.sin(p)*w*0.6],C3(0x1c2022));}});}
  orPapeles(26,-14,50,0,y,20,R);orPapeles(4,8,76,44,y,40,R);
  // lo poco que sigue encendido
  for(const [a,b,k] of [[20,8,0.7],[50,-6,0.6],[40,34,0.5],[72,46,0.45]]){orB("lamp",a-0.3,b-0.06,a+0.3,b+0.06,t-0.16,t-0.08,C3(0xc8d0b8));alit(0xb4c4a4,a,t-0.4,b,k);}alit(0xff8a3c,75.6,y+1,7.4,0.35);}
