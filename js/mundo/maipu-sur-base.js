/* Metrorunners · js/mundo/maipu-sur-base.js — herramientas del sur de 5 de Abril y el poniente de Pajaritos (Maipú real).
   suTorre(E): edificio de varios pisos que se recorre entero (nivel A), descrito por sus plantas, escala y recintos (formato de maipu-citypoint-locales.js).
   suB(E): edificio de primer piso con botín o cerrado (niveles B y C) sobre bEdificio (maipu-b-piezas.js), con galerías de puestos.
   Ejes de suTorre: e = este, n = norte (juego: x = e+25, z = 12-n); los de suB, los del kit: a al oriente, b al sur desde la esquina norponiente.
   Fuentes de las fachadas (dic. 2026): Street View de mayo de 2025 y satélite. Letreros en blanco, sin marcas. Script clásico: el orden de carga importa. */
"use strict";
const SUR_HECHOS=new Set([9,10,36,47,48,49,58,59,60,66,67]); // siluetas que ya van a mano (maipu-real.js se las salta)
const SUC={horm:C3(0xa29e95),hormO:C3(0x7d7a74),gris:C3(0x8b9095),grisO:C3(0x4b4f54),blanco:C3(0xdddcd6),crema:C3(0xcfc5ae),negro:C3(0x1b1c1f),rojo:C3(0xb32a2c),azul:C3(0x2f6fb5),azulO:C3(0x24407e),turq:C3(0x4fb0b0),verde:C3(0x3d9350),teja:C3(0x8f4a36),oxido:C3(0x7a4c34),vid:C3(0x86a3a4),alum:C3(0xa4a8ab),zinc:C3(0x9aa0a2),planta:C3(0x47582f),amar:C3(0xd0a93a)};
/* ---- edificio entero: E={id,r:[w,s,e,n],P:[[rect,…] por piso],F:[niveles],T,losa,esc,asc,LOC,lados,fuera,lejos,luz,kind} ---- */
const SU_TORRES=[],suCielo=(E,p)=>(p<E.F.length-1?E.F[p+1]:E.T)-E.losa;
function suTorre(E){
  const [w,s,e,n]=E.r,cx=pyX((w+e)/2),cz=pyZ((s+n)/2),W=e-w,D=n-s;E.losa=E.losa||0.35;
  const b={cx,cz,W,D,face:"n",kind:E.kind||"shop",op:[],lv:[],seed:E.id,noDet:false,gen:()=>suDetalle(E)},u=duOf(cx,cz,W/2,D/2,true);u.blds.push(b);E.us=[u];
  AS=ASTAT;ACH="@su"+E.id;ACM=[1,1,1];AIN=null;AGR=0;ACELL=-1;pyFr();
  for(const r of E.P[0])cpLosa(...r,0,E.F[0]);
  E.fuera(E);pyFr();ACELL=-1;AS=null;ACH="";
  mmAdd(cx,cz,W,D);mdSectores(E,E.LOC,E.F,E.id,"su"+E.id,(L,p)=>suMarco(E,L,p));
  E.P.forEach((R,p)=>{for(const r of R)cpRec(r,E.F[p]-0.3,p<E.F.length-1?E.F[p+1]-0.3:E.T);});
  if(!SIN_DIBUJO){const v=new THREE.Object3D();v.matrixAutoUpdate=false;v.updateMatrixWorld=()=>suVer(E);scene.add(v);}
  SU_TORRES.push(E);return u;}
// desde la calle se dibuja el primer piso; adentro, el piso propio; en la escala, también los vecinos
function suVer(E){const C=camera.position,e=C.x-25,n=12-C.z,den=cpEn(e,n,E.r),q=E.esc,esc=cpEn(e,n,[q[0]-0.5,q[1]-0.5,q[2]+2.2,q[3]+0.5]);let p=0;for(let i=1;i<E.F.length;i++)if(C.y>E.F[i]-0.2)p=i;
  for(const u of E.us)if(u.st===2&&u.cer&&u.meshes)for(const m of u.meshes){const c=m.userData.ch;if(!c||c.slice(0,2)!=="@m")continue;const k=+c.slice(2);m.visible=!den?k===0&&(!m.userData.fino||duDist(u,C.x,C.z)<CONFIG.mundo.radioInterior*0.6):k===p||esc&&Math.abs(k-p)<2;}}
function suMarco(E,L,p){const R=E.P[p],x=[Math.min(...R.map(r=>r[0])),Math.min(...R.map(r=>r[1])),Math.max(...R.map(r=>r[2])),Math.max(...R.map(r=>r[3]))];
  cpRecinto(L,E.F[p],suCielo(E,p)-0.004,[x[0]+0.35,x[1]+0.35,x[2]-0.35,x[3]-0.35],(E.lados||{})[p+L[0]],p>0);}
function* suDetalle(E){const U=E.F.length-1,q=E.esc,H=[q[0]+0.1,q[1]+0.1,q[0]+4.3,q[3]-0.1],C=CPC;pyFr();PY=0;
  for(let p=0;p<=U;p++){const y=E.F[p],t=suCielo(E,p);
    ACH="";const G=E.r,PL=E.P[p].map(r=>p?[Math.max(r[0],G[0]+0.1),Math.max(r[1],G[1]+0.1),Math.min(r[2],G[2]-0.1),Math.min(r[3],G[3]-0.1)]:r); // la losa no asoma por la fachada
    if(p)for(const r of PL)for(const z of cpTrozos(r,[H]))pyBC("conc",...z,y-E.losa,y,C.blanco,4|8);
    ACH="@m"+p;for(const r of PL){for(const z of cpTrozos(r,p?[H]:[]))pyPlano(E.piso?E.piso[0]:p?"pyter":"pybal",...z,y+0.002,true,C3(E.piso?E.piso[1]:p?0xc4c4be:0xbdb8ae));for(const z of cpTrozos(r,p<U?[H]:[]))pyPlano("pint",...z,t-0.004,false,C3(0xcfccc2));}
    yield;pyFr();}
  ACH="";cpEscala(q,E.asc||q[3],E.F,0,E.T-E.losa,!E.asc);yield;pyFr();
  ACH="";for(const l of E.luz||[])alit(0xffe0b8,pyX(l[0]),l[2],pyZ(l[1]),0.32);if(E.dentro)E.dentro(E);ACH="";PY=0;}
/* ---- piezas de fachada en ejes reales ---- */
// vidrio con interior simulado detrás de los vanos que no se abren
function suFalso(s,c,a0,a1,y0,y1,sd){const o=s==="n"||s==="e"?-0.22:0.22;pyVidrioFalso(s,c+o,a0,a1,y0,y1,5,sd);}
function suVentana(s,c,a0,a1,y0,y1,sd,col){const F=pySal(s,c),n=Math.max(1,Math.round((a1-a0)/1.1)),k=col||SUC.grisO;suFalso(s,c,a0,a1,y0,y1,sd);F(a0,a1,y0,y1,-0.16,-0.14,"glass",SUC.vid,true);
  for(let i=0;i<=n;i++){const a=Math.min(a1-0.05,a0+(a1-a0)*i/n);F(a,a+0.05,y0,y1,-0.2,-0.1,"met",k);}for(const y of [y0,y1-0.05])F(a0,a1,y,y+0.05,-0.2,-0.08,"met",k);F(a0-0.05,a1+0.05,y0-0.06,y0,-0.05,0.06,"conc",SUC.horm);}
// letrero en blanco: caja con canto, franja de color y trazos sin leer
function suLetrero(s,c,a0,a1,y0,y1,fondo,tinta,o){const F=pySal(s,c),h=y1-y0,w=a1-a0,p=(o&&o.p)||0.02,g=(o&&o.g)||0.16;F(a0,a1,y0,y1,p,p+g,"met",SUC.alum);F(a0+0.05,a1-0.05,y0+0.05,y1-0.05,p+g,p+g+0.008,"lac",fondo);
  if(tinta){const oo=s==="n"||s==="e"?1:-1,H=Math.min(h*0.5,0.9),L=Math.min(w*0.55,H*7);cpLetra(s,c+oo*(p+g-0.02),a0+(w-L)/2,y0+(h-H)/2,L,H,tinta);}}
// juntas verticales y horizontales de paneles de hormigón
function suJuntas(s,c,a0,a1,y0,y1,da,dy,col){const o=s==="n"||s==="e"?0.011:-0.011,k=col||SUC.hormO;for(let a=a0+da;a<a1-0.2;a+=da)pyCara("lac",s,c+o,a,a+0.025,y0,y1,k);for(let y=y0+dy;y<y1-0.2;y+=dy)pyCara("lac",s,c+o,a0,a1,y,y+0.025,k);}
// cortina metálica cerrada, con su riel
function suCortina(s,c,a0,a1,y0,y1,col){const F=pySal(s,c);F(a0,a1,y0,y1,-0.16,-0.12,"pycor",col,true);for(const a of [a0,a1-0.06])F(a,a+0.06,y0,y1,-0.18,-0.02,"met",SUC.grisO);F(a0,a1,y1-0.28,y1,-0.2,-0.02,"met",cmul(col,0.8));}
// muro en diagonal entre dos puntos (e,n), de frente al norponiente: se dibuja liso y choca por tramos
function suDiagonal(k,A,B,y0,y1,col,choca){const P=(q,y)=>pyP3(q[0],y,q[1]);lq(k,P(A,y0),P(B,y0),P(B,y1),P(A,y1),col);lq(k,P(B,y0),P(A,y0),P(A,y1),P(B,y1),cmul(col,0.8));if(choca===false)return;
  const L=Math.hypot(B[0]-A[0],B[1]-A[1]),m=Math.ceil(L/0.35);for(let i=0;i<m;i++){const t=(i+0.5)/m,e=A[0]+(B[0]-A[0])*t,n=A[1]+(B[1]-A[1])*t;pyCol(e-0.17,n-0.17,e+0.17,n+0.17,y0,y1);}}
// planta con la esquina norponiente cortada en diagonal (c metros por lado), en franjas de medio metro
function suChaflan(r,c){const o=[[r[0],r[1],r[2],r[3]-c]],m=Math.round(c/0.5),q=c/m;for(let i=0;i<m;i++)o.push([r[0]+q*(i+1),r[3]-c+q*i,r[2],r[3]-c+q*(i+1)]);return o;}
// equipo de aire del techo
function suClima(e,n,y,w){const q=w||1;pyBC("met",e,n,e+q,n+q*0.8,y,y+0.85,SUC.alum);acylL("met",pyX(e+q/2),y+0.85,pyZ(n+q*0.4),q*0.32,0.05,12,SUC.grisO,true);}
// baranda o reja de fierro en ejes reales, con portón caído si "rota"
function suReja(e0,n0,e1,n1,y,h,col,paso){const hz=Math.abs(e1-e0)>Math.abs(n1-n0),L=hz?e1-e0:n1-n0,N=Math.max(1,Math.round(L/(paso||0.16))),P=(t,u)=>pyP3(e0+(e1-e0)*t,y+u,n0+(n1-n0)*t);
  for(const u of [0.12,h-0.06])aseg("met",P(0,u),P(1,u),0.045,col);for(let i=0;i<=N;i++)aseg("met",P(i/N,i%12?0.12:0),P(i/N,i%12?h-0.06:h),i%12?0.018:0.07,col);
  if(hz)pyCol(Math.min(e0,e1),n0-0.05,Math.max(e0,e1),n0+0.05,y,y+h);else pyCol(e0-0.05,Math.min(n0,n1),e0+0.05,Math.max(n0,n1),y,y+h);}
/* ---- edificios B y C: los del kit, más galería, segundo piso de mentira y cajas propias ---- */
// E.gal=[a0,b0,a1,b1]: galería de puestos a los dos lados de un pasillo a lo largo de b; E.puestos={i:tabla} los que llevan caja
const suPuestos=E=>{const [a0,b0,a1,b1]=E.gal,m=(a0+a1)/2,pas=E.pasillo||2.4,n=Math.max(1,Math.floor((b1-b0)/2.9)),L=(b1-b0)/n,o=[];for(let i=0;i<n;i++)for(const l of [0,1])o.push({i:i*2+l,l,a0:l?m+pas/2:a0,a1:l?a1:m-pas/2,b0:b0+L*i,b1:b0+L*(i+1),fin:i===n-1});if(!E.paso)return o;const pisa=q=>q&&!q.l&&q.b1>E.paso[0]&&q.b0<E.paso[1];return o.map(q=>pisa(o[q.i+2])?Object.assign(q,{fin:true}):q).filter(q=>!pisa(q));}; // E.paso=[b0,b1]: boca lateral, sin puestos del lado poniente
function suB(E){E.Y=E.Y||0.2;
  if(E.gal){const d=E.dentro;E.dentro=function*(E,R){yield* suGaleria(E,R);if(d)yield* d(E,R);};}
  const u=bEdificio(E);orFr(E.x,E.z,E.ang);
  if(E.gal&&E.puestos)for(const q of suPuestos(E))if(E.puestos[q.i]){const p=WP(q.l?q.a1-0.9:q.a0+0.9,0,q.b0+0.75);CONFIG.botin.cajas.push({id:"b"+E.id+"-p"+q.i,rotulo:"PUESTO",x:+p[0].toFixed(2),y:E.Y,z:+p[2].toFixed(2),tabla:E.puestos[q.i],da:{}});}
  pyFr();return u;}
function* suGaleria(E,R){const [a0,b0,a1,b1]=E.gal,y=E.Y,h=2.5,P=suPuestos(E);orPlano("cer",a0,b0,a1,b1,y+0.004,true,C3(E.galPiso||0x9d978a));
  for(const q of P){const c=q.l?q.a0:q.a1,s=q.l?"w":"e",f=q.l?a1:a0,caja=E.puestos&&E.puestos[q.i],t=caja?1:R(),col=cmul(BC.cosas[Math.floor(R()*7)%7],0.75),k=cmul(BC.blanco,0.78+R()*0.14);
    // tabiques bajos entre puestos, viga con letrero y cortina
    orBC("pint",q.a0,q.b0,q.a1,q.b0+0.07,y,y+h,k);if(q.fin)orBC("pint",q.a0,q.b1-0.07,q.a1,q.b1,y,y+h,k);
    const lx=q.l?[c-0.1,c+0.06]:[c-0.06,c+0.1];orB("met",lx[0],q.b0,lx[1],q.b1,y+2.15,y+h,BC.grisO);orCol(lx[0],q.b0,lx[1],q.b1,y+2.15,y+h);orCara("lac",s,q.l?c-0.105:c+0.105,q.b0+0.12,q.b1-0.12,y+2.19,y+h-0.04,col);
    if(t<0.4){bCortina(s,c,q.b0+0.08,q.b1-0.08,y,y+2.15,1,C3([0x8c9296,0x7a7f74,0x9a8a6e][q.i%3]));continue;}
    if(t<0.52){orEn((q.a0+q.a1)/2,(q.b0+q.b1)/2,0,0,()=>orEscombro(0,0,Math.min(1,(q.a1-q.a0)*0.42),1,y,1,14,R));continue;}
    bCortina(s,c,q.b0+0.08,q.b1-0.08,y,y+2.15,caja?0.12:0.1+R()*0.3,C3(0x8c9296));const w=q.b1-q.b0-0.3,dp=Math.abs(c-f);
    if(q.l)rbRepisa(f-0.08,q.b0+0.14,Math.PI/2,w,y,R,0.4);else rbRepisa(f+0.08,q.b1-0.16,-Math.PI/2,w,y,R,0.4);
    if(dp>2.2&&w>1.9){const m=q.l?c+0.75:c-0.75;if(q.l)rbMeson(m,q.b0+1.15,Math.PI/2,w-1.1,y,[0x7a4a2e,0x3a5a56,0xb0aaa4][q.i%3],R,R()<0.5);else rbMeson(m,q.b0+1.15+w-1.1,-Math.PI/2,w-1.1,y,[0x7a4a2e,0x3a5a56,0xb0aaa4][q.i%3],R,R()<0.5);}
    if(q.i%4===3)yield;}
  orPapeles(a0+0.3,b0+0.3,a1-0.5,b1-0.5,y,Math.round((a1-a0)*(b1-b0)*0.3),R);
  const m=(a0+a1)/2;for(let b=b0+1.5;b<b1;b+=5.5){const hL=Math.min(E.ye-0.5,3.6);orB("met",m-0.06,b,m+0.06,b+1.25,hL,hL+0.05,BC.blanco);for(const z of [b+0.1,b+1.1])aseg("goma",[m,hL+0.05,z],[m,E.ye-0.2,z],0.012,BC.negro);if(Math.floor(b)%2)alit(0xa4a8a0,m,hL-0.3,b+0.6);}yield;}
/* piezas para E.fuera, en el marco del edificio */
// ventana de un piso alto que no se abre: interior simulado, vidrio y palillos; va sobre el muro
function suFalsaB(s,c,v,n,sd,col){const e=s==="e"||s==="s"?1:-1,hz=s==="n"||s==="s",k=col||BC.grisO,[t0,t1,y0,y1]=v,B=(u0,u1,h0,h1,d)=>{const q0=Math.min(c,c+e*d),q1=Math.max(c,c+e*d);if(hz)orB("met",u0,q0,u1,q1,h0,h1,k);else orB("met",q0,u0,q1,u1,h0,h1,k);};
  orFalso(s,c+e*0.012,t0,t1,y0,y1,4,sd);for(let i=0;i<=n;i++){const t=Math.min(t1-0.05,t0+(t1-t0)*i/n);B(t,t+0.05,y0,y1,0.05);}for(const y of [y0,y1-0.05])B(t0,t1,y,y+0.05,0.07);}
let SUC_LOCAL=null; // edificio que se está armando: su rubro decide qué dicen los letreros (maipu-b-piezas.js)
// rubro del local que queda bajo un letrero, y de dónde salió. El frente sin rubro toma el de verdad una sola vez, así su letrero y su afiche dicen lo mismo
function suRubro(s,t0,t1,m){const FR=SUC_LOCAL&&SUC_LOCAL.frentes?SUC_LOCAL.frentes.filter(f=>f.s===s&&f.t0<t1&&f.t1>t0):[],fr=FR.find(f=>LET_RUBRO[f.rubro])||FR[0];
  return [!fr?null:LET_RUBRO[fr.rubro]?fr.rubro:fr.real?fr.real[0]:(fr.real=[letReal(m[0],m[2]),LET_COMO])[0],fr&&fr.real?fr.real[1]:""];}
// una palabra sola sobre una placa que ya está puesta: c es la cara de la placa, t0..t1 y y0..y1 donde cabe; L: palabras fijas, si no es un local
function suTexto(s,c,t0,t1,y0,y1,tinta,L){if(SIN_DIBUJO)return;const e=s==="e"||s==="s"?1:-1,hz=s==="n"||s==="s",rev=s==="n"||s==="e",m=WP(hz?(t0+t1)/2:c,y0,hz?c:(t0+t1)/2),[rub,como]=suRubro(s,t0,t1,m);
  letAnota(m[0],m[2],letrasPone(Math.round(m[0]*37+m[2]*91+y0*13),t1-t0,y1-y0,tinta,null,L||letLista(m[0],m[2],CP_RUBROS,rub,como),(x,v,o)=>{const q=rev?t1-x:t0+x,z=c+e*(0.004+o*0.5);return hz?[q,y0+v,z]:[z,y0+v,q];}),CP_RUBROS);}
function suCenefa(s,c,t0,t1,y0,y1,col,tinta,g){const e=s==="e"||s==="s"?1:-1,d=g||0.16,hz=s==="n"||s==="s",q0=Math.min(c,c+e*d),q1=Math.max(c,c+e*d);if(hz)orB("met",t0,q0,t1,q1,y0,y1,BC.grisO);else orB("met",q0,t0,q1,t1,y0,y1,BC.grisO);orCara("lac",s,c+e*(d+0.006),t0+0.05,t1-0.05,y0+0.05,y1-0.05,col);
  {const w=(t,k)=>{const q=hz?WP(t,y0,c+e*k):WP(c+e*k,y0,t);return[q[0],q[2]];};pieLocal(w(t0,0),w(t1,0),w((t0+t1)/2,1));}
  if(SIN_DIBUJO)return;const rev=s==="n"||s==="e",m=WP(hz?(t0+t1)/2:c,y0,hz?c:(t0+t1)/2),W=t1-t0,H=y1-y0,sem=Math.round(m[0]*37+m[2]*91+y0*13),[rub,como]=suRubro(s,t0,t1,m),
    P=(a,b,k)=>(x,v,o)=>{const q=rev?t0+a+W-2*a-x:t0+a+x,z=c+e*(d+0.008+o*k);return hz?[q,y0+b+v,z]:[z,y0+b+v,q];};
  if(tinta&&H>0.4){const h=H*0.5,w=Math.min(W*0.7,h*8),L=H/W>0.9?["PAN","GAS"]:CP_RUBROS;letAnota(m[0],m[2],letrasPone(sem,w,h,tinta,null,letLista(m[0],m[2],L,rub,como),P((W-w)/2,(H-h)/2,0.5)),L);}
  // tabla baja junto a la puerta: el afiche de precios · franja sin letras: la marca que dejaron las que se sacaron
  else if(!tinta&&H>1.5&&H<3&&W>1.2&&W<4&&y0<1.3){const cl=col[0]*0.3+col[1]*0.6+col[2]*0.1>0.3,k=cl?C3(0x8c2c28):C3(0xd9d2c0);avisoPone(sem,W-0.24,H-0.24,P(0.12,0.12,0.6),{papel:cl?C3(0xc9c1ab):cmul(col,0.92),franja:k,tinta:k,sano:0.62+(sem%7)*0.05,chico:true,L:letLista(m[0],m[2],CP_RUBROS,rub,como)});}
  else if(!tinta&&H>=0.7&&H<1.8&&W>2.4){const h=H*0.46,w=Math.min(W*0.66,h*7);letAnota(m[0],m[2],letrasPone(sem,w,h,cmul(col,0.6),null,letLista(m[0],m[2],CP_RUBROS,rub,como),P((W-w)/2,(H-h)/2,0.02)),CP_RUBROS);}}
// reja de terreno en el marco del edificio
function suRejaB(a0,b0,a1,b1,y,h,col,paso){const L=Math.hypot(a1-a0,b1-b0),N=Math.max(1,Math.round(L/(paso||0.17))),P=(t,u)=>[a0+(a1-a0)*t,y+u,b0+(b1-b0)*t];for(const u of [0.14,h-0.06])aseg("fierro",P(0,u),P(1,u),0.045,col);for(let i=0;i<=N;i++)aseg("fierro",P(i/N,i%14?0.14:0),P(i/N,i%14?h-0.06:h),i%14?0.018:0.07,col);
  orCol(Math.min(a0,a1)-0.04,Math.min(b0,b1)-0.04,Math.max(a0,a1)+0.04,Math.max(b0,b1)+0.04,y,y+h);}
// reserva el terreno de lo hecho a mano para que el suelo lejano (maipu-lejos-edificios.js, si está) no ponga ahí casas genéricas
function suReserva(L,m){if(typeof LJ_SIN==="undefined")return;const k=m==null?1:m;for(const E of L){let X,Z;if(E.r){X=[E.r[0]+25,E.r[2]+25];Z=[12-E.r[3],12-E.r[1]];}else{const c=Math.cos(E.ang||0),s=Math.sin(E.ang||0),P=[[0,0],[E.W,0],[E.W,E.L],[0,E.L]];X=P.map(p=>E.x+p[0]*c-p[1]*s);Z=P.map(p=>E.z+p[0]*s+p[1]*c);}
  LJ_SIN.push([Math.min(...X)-k,Math.max(...X)+k,Math.min(...Z)-k,Math.max(...Z)+k]);}}
function mrSur(){suEsquina();suClinica();suAbril();suGaleriaPH();suPajaritos();suSalud();suPoniente();suParroquia();suManzana();suMonumento();suCasas();}
