/* Metrorunners · js/mundo/maipu-citypoint.js — City Point (silueta 118 de la Plaza de Maipú real), hecho a mano: exterior, patio y registro.
   Fuentes (dic. 2026): fotos del frente publicadas por el propio centro comercial (2019 y 2022) y por visitantes, satélite (techos, patio,
   bajada al subterráneo) y Street View de Pajaritos. Medido en ellas: torre de 13 vanos, dos alas a la calle, viga alta que las une, patio con la bajada.
   Supuesto: fachadas poniente y norte, altos exactos. Interior: maipu-citypoint-interior.js; muebles: maipu-citypoint-locales.js y maipu-medicos-muebles.js.
   Ejes reales: e = este, n = norte (m). Juego: x = e+25, z = 12-n. Usa las utilidades de maipu-pumay.js. Nada de marcas: letreros en blanco.
   Script clásico: el orden de carga de index.html importa. */
"use strict";
const CP_W=-111.4,CP_E=-37.2,CP_S=104.7,CP_N=141.2,CP_P=-49.8,CP_A=112.2,CP_B=132.2; // lote · fondo del patio · patio de CP_A a CP_B
const CP_F=[-4.6,0.15,4.9,9.4,12.9,16.4,19.9],CP_T=23.4,CP_LOSA=0.35,CP_PAR=10.1;      // niveles: súper, calle, comidas y cuatro de centro médico
const CP_TW=-102.3,CP_TE=-50.6,CP_TS=108,CP_TN=138.4,CP_TP=24.4;                       // torre y su antepecho
const CP_FOSO=[-46.6,118,-40.4,131.4];                                                 // bajada al súper, a cielo abierto
const CP_SUB=[-102.6,108.2,-50,138.2],CP_PASO=[-50,127.4,-46.6,131.4];                 // subterráneo y su paso hacia la bajada
const CP_MEC=[-74,129.25,-64,130.55],CP_ESC=[-62.2,108.5,-56.4,111.7],CP_ASC=[-62.2,111.7,-56.4,113.5]; // mecánica a las comidas, escala y ascensores
const CPC={panel:C3(0xb4bac0),junta:C3(0x4a4f55),claro:C3(0xdcdcd8),pilar:C3(0xd4d2cc),lama:C3(0x6c7075),oscuro:C3(0x26292d),negro:C3(0x17181b),alum:C3(0x8f959a),
  horm:C3(0xa9a69e),blanco:C3(0xeeedea),vidrio:C3(0xa8c0cc),zinc:C3(0x9aa0a4),techo:C3(0xa39b90),granito:C3(0x7c7a78),granitoC:C3(0xb8b4ac),
  verde:C3(0x2f8f5a),azul:C3(0x27408f),rojo:C3(0xc8202c),naranjo:C3(0xe2552c),magenta:C3(0xc8207a),luz:C3(0xf4f2ea)};
let CITYPOINT=null;
const cpEn=(e,n,r)=>e>r[0]&&e<r[2]&&n>r[1]&&n<r[3];
function cpRec(r,y0,y1){const rec={x0:pyX(r[0]),x1:pyX(r[2]),z0:pyZ(r[3]),z1:pyZ(r[1]),y0,y1,kind:"hosp"};if(typeof MAIPU_MAP!=="undefined")MAIPU_MAP.registerInterior(rec);else INTR.push(rec);}
/* ---- registro (lo llama maipuReal) ---- */
function mrCityPoint(){
  const cx=pyX((CP_W+CP_E)/2),cz=pyZ((CP_S+CP_N)/2),W=CP_E-CP_W,D=CP_N-CP_S;
  const b={cx,cz,W,D,face:"e",kind:"shop",op:[],lv:[],seed:118,gen:cityPointDetalle,noDet:false},u=duOf(cx,cz,W/2,D/2,true);u.blds.push(b);CITYPOINT={u,us:[u]};
  AS=ASTAT;ACH="@citypoint";ACM=[1,1,1];AIN=null;AGR=0;ACELL=-1;pyFr();
  cpSuelos();cpPlaca();cpPatio();cpTorre();cpTechos();
  ACELL=u.id;cpLejos();ACELL=-1;AS=null;ACH="";
  mmAdd(cx,cz,W,D);
  mdSectores(CITYPOINT,CP_LOCALES,CP_F,118,"cp",(L,p)=>cpMarco(L,p));
  cpRec([CP_W,CP_S,CP_P,CP_N],-5,CP_T);cpRec([CP_P,CP_S,CP_E,CP_A],-0.3,9.1);cpRec([CP_P,CP_B,CP_E,CP_N],-0.3,9.1);cpRec(CP_PASO,-5,-0.3);
  if(!SIN_DIBUJO){const v=new THREE.Object3D();v.matrixAutoUpdate=false;v.updateMatrixWorld=cpVer;scene.add(v);}
}
// qué niveles se dibujan: el propio; entre la calle y las comidas, ambos; desde el patio, también el súper; en la caja de escala, los vecinos
function cpVer(){const C=camera.position,e=C.x-25,n=12-C.z,den=cpEn(e,n,[CP_W,CP_S,CP_P,CP_N])||cpEn(e,n,[CP_P,CP_S,CP_E,CP_A])||cpEn(e,n,[CP_P,CP_B,CP_E,CP_N])||C.y<0;
  let p=0;for(let i=1;i<CP_F.length;i++)if(C.y>CP_F[i]-0.2)p=i;const esc=cpEn(e,n,[-63,107.5,-53,114.5])||p>4&&cpEn(e,n,[-99.6,116.1,-78.6,130.3]);
  for(const u of CITYPOINT.us)if(u.st===2&&u.cer&&u.meshes)for(const m of u.meshes){const c=m.userData.ch;if(!c||c[0]!=="@")continue;const k=+c.slice(2);
    m.visible=!den?deCalle(u,m)&&(k===1||k===2&&duDist(u,C.x,C.z)<CONFIG.mundo.radioOtroPiso||k===0&&n>CP_A&&n<CP_B&&e>-49.8&&e<-33):m.userData.fino&&duDist(u,C.x,C.z)>CONFIG.mundo.radioFinoMall?false:k===p||(p===1||p===2)&&(k===1||k===2)&&!m.userData.fino||esc&&Math.abs(k-p)<2||p===0&&k===1&&e>-52;}}
// a qué altura está el piso de City Point bajo quien anda a la altura y, de las comidas hacia arriba (null: ahí no hay). Como ptSuelo, es para que las criaturas caminen en esos pisos (groundYAt)
function cpSuelo(x,z,y){
  const e=x-25,n=12-z;if(y<CP_F[2]-0.6||y>CP_T||!cpEn(e,n,[CP_TW,CP_TS,CP_TE,CP_TN])||cpEn(e,n,CP_ESC))return null;
  let k=2;while(k<6&&y>=CP_F[k+1]-0.6)k++;
  return k===2&&cpEn(e,n,CP_MEC)||k===6&&cpEn(e,n,CP_HOYO)?null:CP_F[k];
}
/* ---- suelos fijos: se pisan aunque el detalle todavía no haya cargado ---- */
function cpLosa(e0,n0,e1,n1,y0,y1){addBox(pyX((e0+e1)/2),y0,pyZ((n0+n1)/2),e1-e0,y1-y0,n1-n0,"f");}
function cpSuelos(){const C=CPC,h=CONFIG.cityPoint.hoyo,H=[h.x0-25,12-h.z1,h.x1-25,12-h.z0],[f0,g0,f1,g1]=CP_FOSO,S=CP_F[1]-CP_LOSA;
  // subterráneo, paso y fondo de la bajada
  cpLosa(H[0],H[1],H[2],H[3],CP_F[0]-0.5,CP_F[0]);
  // losa de la calle sobre todo el hoyo, menos la bajada
  for(const r of rectMinus(H[0],H[2],H[1],H[3],[{a0:f0,a1:f1,y0:g0,y1:g1}])){cpLosa(r[0],r[2],r[1],r[3],S,CP_F[1]);}
  cpLosa(CP_W,CP_S,H[0],CP_N,0,CP_F[1]);cpLosa(H[0],CP_S,CP_P,H[1],0,CP_F[1]);cpLosa(H[0],H[3],CP_P,CP_N,0,CP_F[1]); // resto del primer piso
  // muros de contención del subterráneo y de la bajada
  const m=CP_F[0],M=(a,b,c,d)=>pyBC("conc",a,b,c,d,m,S,C.horm),[s0,t0,s1,t1]=CP_SUB,[p0,q0,p1,q1]=CP_PASO,g=0.3;
  M(s0-g,t0-g,s1+g,t0);M(s0-g,t1,s1+g,t1+g);M(s0-g,t0,s0,t1);M(s1,t0,s1+g,q0);M(s1,q1,s1+g,t1);
  M(s1+g,q0-g,p1,q0);M(s1+g,q1,p1,q1+g);
  pyBC("conc",f0-g,g0-g,f0,q0-g,m,0.14,C.blanco);pyBC("conc",f1,g0-g,f1+g,g1+g,m,0.14,C.blanco);pyBC("conc",f0,g1,f1,g1+g,m,0.14,C.blanco);pyBC("conc",f0-g,q1+g,f0,g1+g,m,0.14,C.blanco);
  pyBC("conc",f0,g0-g,f1,g0,m,S,C.blanco);}
/* ---- placa comercial: paños metálicos de 1,25 × 0,8 m, vitrinas y letreros en blanco ---- */
function cpPlacas(s,c,a0,a1,y0,y1){const o=s==="n"||s==="e"?0.012:-0.012;for(let a=a0+1.25;a<a1-0.2;a+=1.25)pyCara("lac",s,c+o,a,a+0.03,y0,y1,CPC.junta);for(let y=y0+0.8;y<y1-0.15;y+=0.8)pyCara("lac",s,c+o,a0,a1,y,y+0.03,CPC.junta);}
// ventanal: vidrio con choque, montantes oscuros y travesaños
function cpVentanal(s,c,a0,a1,y0,y1,paso,tr){const F=pySal(s,c),C=CPC;F(a0,a1,y0,y1,-0.16,-0.145,"glass",C.vidrio,true);const n=Math.max(1,Math.round((a1-a0)/paso));
  for(let i=0;i<=n;i++){const a=Math.min(a1-0.06,a0+(a1-a0)*i/n);F(a,a+0.06,y0,y1,-0.2,-0.08,"met",C.oscuro);}for(const y of [y0,y1-0.07].concat(tr||[]))F(a0,a1,y,y+0.07,-0.2,-0.08,"met",C.oscuro);}
// acceso vidriado: ventanal a los lados y un vano libre con marco, dintel y hojas abiertas hacia adentro
function cpAcceso(s,c,a0,a1,y0,y1,d0,d1){const F=pySal(s,c),C=CPC,h=y0+2.35;if(d0-a0>0.3)cpVentanal(s,c,a0,d0,y0,y1,1.25,[h]);if(a1-d1>0.3)cpVentanal(s,c,d1,a1,y0,y1,1.25,[h]);
  for(const a of [d0-0.04,d1-0.04])F(a,a+0.08,y0,y1,-0.22,-0.06,"met",C.oscuro);F(d0,d1,h,h+0.08,-0.22,-0.06,"met",C.oscuro);F(d0,d1,h+0.08,y1,-0.16,-0.145,"glass",C.vidrio,true);
  for(const a of [d0+0.06,d1-0.1])F(a,a+0.04,y0+0.02,h,-1.05,-0.2,"glass",C.vidrio);}
/* letras de volumen, sin marca: solo el rubro (PAN, ROPA, OPTICA). Trazos por letra en una caja de 1 × 1, "x y" en décimos (a es 10). Con los años, alguna se cayó y otra cuelga */
const CP_ABC={A:"00 5a a0|24 84",B:"00 0a 7a 98 95 05|75 a3 a1 80 00",C:"a8 7a 2a 07 03 20 70 a2",D:"00 0a 6a a7 a3 60 00",E:"a0 00 0a aa|05 85",F:"00 0a aa|05 85",H:"00 0a|a0 aa|05 a5",G:"a8 7a 2a 07 03 20 70 a2 a5 65",I:"50 5a",J:"0a aa|7a 72 50 20 02",L:"0a 00 a0",M:"00 0a 54 aa a0",N:"00 0a a0 aa",
  O:"30 70 a3 a7 7a 3a 07 03 30",P:"00 0a 7a a8 a6 74 04",Q:"30 70 a3 a7 7a 3a 07 03 30|63 a0",R:"00 0a 7a a8 a6 74 04|64 a0",S:"a8 7a 3a 08 06 a4 a2 70 30 02",T:"0a aa|5a 50",U:"0a 03 30 70 a3 aa",V:"0a 50 aa",Y:"0a 55 aa|55 50",Z:"0a aa 00 a0"},
  CP_RUBROS=["PAN","GAS","ROPA","CAFE","BAZAR","LANAS","HOGAR","TELAS","LIBROS","FRUTAS","TORTAS","MUEBLES","CALZADO","ZAPATOS","LIBRERIA","JUGUETES","REPUESTOS","PANADERIA","ABARROTES","PASTELERIA","FERRETERIA","PELUQUERIA","LAVANDERIA"],CP_SALUD=["LAB","VIDA","SALUD","OPTICA","DENTAL","MEDICOS","CLINICA","CONSULTA","FARMACIA","URGENCIA","LABORATORIO"];
function cpLetra(s,c,a,y,w,h,col,col2,L=CP_RUBROS,rubro){
  // visto desde afuera, la derecha crece con a en las caras sur y oriente, y al revés en las otras
  const rev=s==="n"||s==="w",o=s==="n"||s==="e"?1:-1;if(SIN_DIBUJO)return;const m=a+w/2,[X,Z]=s==="e"||s==="w"?[c+25,12-m]:[m+25,12-c];letAnota(X,Z,letrasPone(Math.round(a*37+c*91+y*13),w,h,col,col2,letLista(X,Z,L,rubro),(x,v,d)=>{const q=rev?a+w-x:a+x;return s==="e"||s==="w"?pyP3(c+o*d,y+v,q):pyP3(q,y+v,c+o*d);}),L);
}
// cada local mandó a hacer el suyo: [grueso del trazo, ancho de la letra, inclinación, cuánto se redondea, cuánto sobresale]
const LET_TIPO=[[0.098,0.8,0,0.24,0.12],[0.09,0.64,0,0.26,0.07],[0.135,0.92,0,0.12,0.14],[0.085,0.74,0.2,0.26,0.07],[0.115,0.56,0,0.16,0.1],[0.092,1,0,0.28,0.08],[0.12,0.78,0.13,0.22,0.12]];
// redondea los codos de más de 100° (O, C, S, B…); los filos de A, M, N o V quedan
function letCurva(K,r){if(!r)return K;const n=K.length,cierra=n>3&&K[0][0]===K[n-1][0]&&K[0][1]===K[n-1][1],o=[],L=cierra?K.slice(0,-1):K,m=L.length;
  for(let i=0;i<m;i++){const b=L[i];if(!cierra&&(i===0||i===m-1)){o.push(b);continue;}const a=L[(i+m-1)%m],c=L[(i+1)%m],l1=Math.hypot(a[0]-b[0],a[1]-b[1]),l2=Math.hypot(c[0]-b[0],c[1]-b[1]),co=((a[0]-b[0])*(c[0]-b[0])+(a[1]-b[1])*(c[1]-b[1]))/(l1*l2);
    if(co>-0.2){o.push(b);continue;}const t=Math.min(r,l1*0.48,l2*0.48),p=[b[0]+(a[0]-b[0])*t/l1,b[1]+(a[1]-b[1])*t/l1],q=[b[0]+(c[0]-b[0])*t/l2,b[1]+(c[1]-b[1])*t/l2];
    for(const s of [0,0.33,0.67,1]){const u=1-s;o.push([0,1].map(e=>u*u*p[e]+2*u*s*b[e]+s*s*q[e]));}}
  if(cierra)o.push(o[0]);return o;}
// sem: semilla · P(x, alto, cuánto sale) → punto para lq, con x de izquierda a derecha como se lee
function letrasPone(sem,w,h,col,col2,L,P){
  const az=aRand(sem),cabe=Math.max(3,Math.round(w/(h*0.88))),mejor=Math.max(...L.map(q=>q.length<=cabe?q.length:0)),T=!mejor?[L.reduce((a,b)=>b.length<a.length?b:a)]:L.filter(q=>q.length<=mejor&&q.length>=mejor-(mejor>7?2:mejor>4?1:0)),pal=T[az()*T.length|0],n=pal.length,[gr,anc,inc,cur,alto]=LET_TIPO[(sem%LET_TIPO.length+LET_TIPO.length)%LET_TIPO.length],p=Math.min(w/n,h*1.32*anc),x0=(w-p*n)/2,A=Math.min(p*0.78,h*anc),g=Math.min(h*gr,A*0.2);
  for(let i=0;i<n;i++){const suerte=az(),X=x0+p*i+(p-A)/2,cc=col2&&i>=n*0.38?col2:col;if(n>3&&suerte<0.075)continue;const gi=suerte>0.9?(az()-0.5)*0.55:0,co=Math.cos(gi),si=Math.sin(gi),Q=(u,v)=>[X+u*co-(v-h)*si+(v-h/2)*inc,h+u*si+(v-h)*co];
    for(const tr of CP_ABC[pal[i]].split("|")){const K=letCurva(tr.split(" ").map(q=>[parseInt(q[0],16)/10*A,parseInt(q[1],16)/10*h]),cur*Math.min(A,h));
      for(let k=0;k+1<K.length;k++){const [u0,v0]=K[k],[u1,v1]=K[k+1],l=Math.hypot(u1-u0,v1-v0),ex=(u1-u0)/l*g,ey=(v1-v0)/l*g,R=[[u0-ex+ey,v0-ey-ex],[u1+ex+ey,v1+ey-ex],[u1+ex-ey,v1+ey+ex],[u0-ex-ey,v0-ey+ex]].map(q=>Q(...q)),z=alto+k%2*0.002;
        lq("lac",...R.map(q=>P(q[0],q[1],z)),cc);for(let e=0;e<4;e++){const f=R[e],b=R[(e+1)%4];lq("lac",P(f[0],f[1],0.02),P(b[0],b[1],0.02),P(b[0],b[1],z),P(f[0],f[1],z),cmul(cc,0.55));}}}}
  return pal;
}
const cpLetraSalud=(s,c,a,y,w,h,col,col2)=>cpLetra(s,c,a,y,w,h,col,col2,CP_SALUD);
function cpDisco(s,c,a,y,r,col,d){const o=s==="n"||s==="e"?d:-d,P=t=>s==="e"||s==="w"?pyP3(c+o,y+Math.sin(t)*r,a+Math.cos(t)*r):pyP3(a+Math.cos(t)*r,y+Math.sin(t)*r,c+o),q=s==="e"||s==="w"?pyP3(c+o,y,a):pyP3(a,y,c+o),t=Math.PI/10;
  for(let i=0;i<20;i+=2)lq("lac",q,P(i*t),P((i+1)*t),P((i+2)*t),col);}
function cpPlaca(){const C=CPC,E=CP_E,A=CP_A,B=CP_B,P=CP_P,top=CP_PAR,y1=CP_F[1],y2=CP_F[2];
  const muro=(s,c,a0,a1,v)=>{pyMuro("stuc",s,c,a0,a1,y1,top,v,C.panel,0.3);};
  // ala sur: perfumería abajo, sala de juegos arriba
  const vS=[[105.8,111.3,y1,3.0],[105.7,111.4,5.1,8.05]];muro("e",E,CP_S,A,vS);
  // ala norte: tienda de ropa en los dos niveles, con la esquina del patio vidriada
  const vN=[[134.3,139.9,y1,3.2],[134.4,140,5.1,8.05],[132.5,133.5,y1,3.2],[132.5,133.5,5.1,8.05]];muro("e",E,B,CP_N,vN);
  // costados del patio y fondo
  const vA=[[-45.6,-38.2,y1,3.0],[-49.2,-38.2,5.1,8.05]],vB=[[-48.6,-38.2,y1,3.2],[-48.8,-38.2,5.1,8.05]],vP=[[113,116.8,y1,3.15],[117.5,121.3,y1,3.15],[121.8,125.2,y1,3.15],[125.7,128.7,y1,3.15],[129.25,131.95,y1,3.15],[112.5,131.9,5.1,7.65]];
  muro("n",A,P,E,vA);muro("s",B,P,E,vB);muro("e",P,A,B,vP);
  for(const [s,c,a0,a1,bs] of [["e",E,CP_S,A,[[3.05,5.05],[8.1,top]]],["e",E,B,CP_N,[[3.25,5.05],[8.1,top]]],["n",A,P,E,[[3.05,5.05],[8.1,top]]],["s",B,P,E,[[3.25,5.05],[8.1,top]]],["e",P,A,B,[[3.2,5.05],[7.7,top]]]])
    for(const [h0,h1] of bs)cpPlacas(s,c,a0,a1,h0,h1);
  // vitrinas y accesos
  cpAcceso("e",E,105.8,111.3,y1,3.0,107.6,109.8);cpVentanal("e",E,105.7,111.4,5.1,8.05,1.4,[6.6]);
  cpAcceso("e",E,134.3,139.9,y1,3.2,136.6,138.8);cpVentanal("e",E,134.4,140,5.1,8.05,1.35,[6.6]);for(const [h0,h1] of [[y1,3.2],[5.1,8.05]]){cpVentanal("e",E,132.5,133.5,h0,h1,1);}
  cpVentanal("n",A,-45.6,-38.2,y1,3.0,1.25);cpVentanal("n",A,-49.2,-38.2,5.1,8.05,1.35,[6.6]);cpVentanal("s",B,-48.6,-38.2,y1,3.2,1.3);cpVentanal("s",B,-48.8,-38.2,5.1,8.05,1.3,[6.6]);
  cpAcceso("e",P,113,116.8,y1,3.15,113.9,115.9);cpVentanal("e",P,117.5,121.3,y1,3.15,1.25,[2.5]);cpAcceso("e",P,121.8,125.2,y1,3.15,122.3,124.7);cpVentanal("e",P,125.7,128.7,y1,3.15,1.25,[2.5]);
  cpVentanal("e",P,112.5,131.9,5.1,7.65,1.2,[6.1]);
  {const F=pySal("e",P);for(const a of [129.25,131.87])F(a,a+0.08,y1,3.15,-0.25,0.05,"met",C.oscuro);F(129.25,131.95,3.07,3.15,-0.25,0.05,"met",C.oscuro);}
  // mochetas de granito claro entre los locales del fondo y zócalos de las alas
  for(const a of [112.6,117.15,121.55,125.45,129])pyB("pygra",P,a-0.22,P+0.06,a+0.22,y1,3.15,C.granitoC);
  for(const [a,b] of [[CP_S,105.8],[111.3,A],[133.5,134.3],[139.9,CP_N]])pyB("pygra",E,a,E+0.05,b,y1,1.0,C.granito);
  // viga alta que une las dos alas sobre el patio (por detrás se ve el cielo)
  pyBC("stuc",E-1.2,A,E,B,8.05,top,C.panel);cpPlacas("e",E,A,B,8.05,top);cpPlacas("w",E-1.2,A,B,8.05,top);pyPlano("lac",E-1.2,A,E,B,8.04,false,C.oscuro);
  for(const n of [115.5,119.5,123.5,127.5,130.5])acylL("lamp",pyX(E-0.6),8.0,pyZ(n),0.09,0.03,8,C3(0x9a968c),true);
  // letreros: sin nombres, con los colores y el sitio de los reales
  cpLetra("e",E,106.9,8.75,2.6,0.72,C.naranjo);cpDisco("e",E,109.1,9.1,0.3,C.naranjo,0.1);cpLetra("e",E,113.2,8.75,5.6,0.78,C.verde,C.azul);
  {const F=pySal("e",E);F(126.75,126.85,8.1,10.3,0,0.1,"met",C.oscuro);cpDisco("e",E,126.8,9.35,1.0,C.blanco,0.13);cpDisco("e",E,126.8,9.35,0.93,C.rojo,0.15);F(126.15,127.45,9.35,9.6,0.16,0.18,"lac",C.blanco);F(126.3,127.3,8.98,9.2,0.16,0.18,"lac",C.blanco);cpDisco("e",E,127.65,10.1,0.17,C.rojo,0.16);}
  cpLetra("e",E,135.6,8.75,2.9,0.8,C.magenta);cpLetra("e",E,135.6,3.75,2.9,0.75,C.magenta);cpLetra("e",E,106.6,3.65,3.6,0.6,C3(0x8c9094));cpDisco("e",E,108.5,4.6,0.22,C.magenta,0.1);cpDisco("e",E,108.8,4.45,0.16,C.magenta,0.11);
  cpLetra("e",P,112.8,3.7,3.6,0.42,C.verde,C.azul);cpLetra("e",P,121.5,3.6,3.2,0.85,C.naranjo);cpLetra("e",P,129.6,3.75,2.0,0.4,C3(0x3a4a5a));cpDisco("e",P,129.3,3.9,0.28,C.naranjo,0.08);
  cpLetra("n",A,-44.5,3.6,3.0,0.5,C3(0x8c9094));cpLetra("s",B,-44.2,3.7,2.6,0.6,C.magenta);
  {const F=pySal("e",P);F(117.4,118.6,8.4,9.1,0.02,0.1,"lac",C.rojo);F(119.2,120.9,8.5,9.0,0.02,0.1,"lac",C3(0xb03028));F(121.6,122.7,8.15,9.25,0.02,0.1,"lac",C.rojo);F(121.8,122.5,8.45,9.1,0.1,0.12,"lac",C.blanco);cpDisco("e",P,124,8.7,0.5,C3(0x3a2a22),0.06);cpDisco("e",P,124,8.7,0.38,C3(0xd8c8a8),0.08);
    F(125.2,127.2,8.5,8.95,0.02,0.1,"lac",C3(0x2a2c30));cpDisco("e",P,128.3,8.7,0.45,C3(0x2a6ab8),0.06);F(127.95,128.65,8.6,8.8,0.07,0.09,"lac",C.blanco);F(129.8,131,8.45,8.95,0.02,0.1,"lac",C3(0x2a6ab8));}
  // paño magenta de la vitrina norte y afiches de la sur
  {const F=pySal("e",E);F(134.4,135.4,0.2,3.1,-0.14,-0.1,"lac",C.magenta);F(134.55,135.25,1.5,2.4,-0.1,-0.09,"lac",C.blanco);F(105.9,106.5,0.3,2.9,-0.14,-0.1,"lac",C.magenta);F(110.7,111.2,0.3,2.9,-0.14,-0.1,"lac",C.magenta);}
  // medianeras de hormigón: sur, poniente (con el portón de carga) y norte
  pyMuro("conc","s",CP_S,CP_W,E,0,top,[],C.horm,0.3);pyMuro("conc","n",CP_N,CP_W,E,0,top,[],C.horm,0.3);pyMuro("conc","w",CP_W,CP_S,CP_N,0,top,[[106,110,y1,3.8],[129.6,131.8,y1,2.4]],C.horm,0.3);
  pyBC("pycor",CP_W+0.1,106,CP_W+0.16,110,2.5,3.8,C.zinc);pyB("met",CP_W+0.06,106,CP_W+0.2,110,2.42,2.5,C.alum);for(const n of [129.6,131.72])pyB("met",CP_W-0.03,n,CP_W+0.33,n+0.08,y1,2.4,C.alum);
  for(const e of [-100,-84,-68,-54])pyB("met",e,CP_N,e+0.14,CP_N+0.12,0.15,top-0.3,C.zinc);}
/* ---- patio: pavimento de granito en franjas, baranda de la bajada, jardineras, derrumbe ---- */
function cpPatio(){const C=CPC,[f0,g0,f1,g1]=CP_FOSO,y=CP_F[1];
  for(const r of rectMinus(CP_P,CP_E,CP_A,CP_B,[{a0:f0-0.3,a1:f1+0.3,y0:g0-0.02,y1:g1+0.3}]))pyPlano("pygra",r[0],r[2],r[1],r[3],y+0.004,true,C.granito);
  for(const n of [113.4,115.2,117])pyPlano("pygra",CP_P,n,CP_E,n+0.35,y+0.008,true,C.granitoC);for(const e of [-49.2,-39.6,-37.8])pyPlano("pygra",e,117.4,e+0.3,CP_B,y+0.008,true,C.granitoC);
  // pretil blanco y baranda: oriente, poniente y norte; al sur queda abierta la llegada
  const bar=(e0,n0,e1,n1)=>{const hz=e1-e0>n1-n0,L=hz?e1-e0:n1-n0;pyB("stuc",e0,n0,e1,n1,y,y+0.35,C.blanco);const m=hz?(n0+n1)/2:(e0+e1)/2,S=(a0,a1,w,h0,h1,k,c)=>hz?pyB(k,e0+a0,m-w,e0+a1,m+w,h0,h1,c):pyB(k,m-w,n0+a0,m+w,n0+a1,h0,h1,c);
    S(0,L,0.03,y+1.05,y+1.12,"met",C.negro);S(0,L,0.012,y+0.42,y+0.98,"glass",C.vidrio);const n=Math.round(L/1.5);for(let i=0;i<=n;i++){const a=Math.min(L-0.05,L*i/n);S(a,a+0.05,0.025,y+0.35,y+1.05,"met",C.negro);}pyCol(e0,n0,e1,n1,y,y+1.12);};
  bar(f1,g0,f1+0.3,g1+0.3);bar(f0-0.3,g0,f0,g1+0.3);bar(f0,g1,f1,g1+0.3);
  // dos mecánicas y una escala fija que bajan hacia el norte
  cpBajada(f0+0.15,f0+1.55,true);cpBajada(f0+1.7,f0+3.1,true);cpBajada(f0+3.25,f1-0.02,false);
  // afiches vacíos a los lados de la llegada y macetas junto a los accesos
  for(const [e,c] of [[f0-0.9,C3(0x7a3a8a)],[f1+0.75,C3(0xd8a820)]]){pyBC("met",e-0.4,g0-0.35,e+0.4,g0-0.28,y,y+1.35,C.negro);pyB("lac",e-0.35,g0-0.37,e+0.35,g0-0.35,y+0.15,y+1.3,c);pyB("lac",e-0.25,g0-0.38,e+0.25,g0-0.37,y+0.6,y+1.0,C.blanco);}
  const R=aRand(1181);PY=0;for(const [e,n] of [[-49.1,112.8],[-49.1,117.2],[-49.1,125.5]])pyMacetero(e,n,y,R);
  // derrumbe: paños metálicos caídos de la viga y escombro al pie del ala norte
  const cae=(e,n,w,d,a,h)=>{const c=Math.cos(a),s=Math.sin(a),P=(u,v,q)=>pyP3(e+c*u-s*v,y+q,n+s*u+c*v);lq("stuc",P(-w,-d,0.02),P(w,-d,0.02),P(w,d,h),P(-w,d,h),cmul(C.panel,0.8));lq("stuc",P(-w,d,h),P(w,d,h),P(w,-d,0.02),P(-w,-d,0.02),cmul(C.panel,0.5));};
  cae(-38.4,121,0.62,0.4,0.5,0.22);cae(-38.9,124.2,0.62,0.4,1.9,0.12);cae(-38.2,126.6,0.5,0.4,-0.4,0.3);
  for(let i=0;i<26;i++){const e=-39.6+R()*1.9,n=119+R()*9,q=0.05+R()*0.13;pyB("conc",e,n,e+q*1.4,n+q,y,y+q*0.7,cmul(C.horm,0.7+R()*0.3));}}
function cpBajada(e0,e1,mec){const C=CPC,n0=CP_FOSO[1],L=9.6,N=20,h=CP_F[1]-CP_F[0],p=L/N;
  for(let i=1;i<N;i++){const y=CP_F[1]-h*i/N,a=n0+p*(i-1);pyBC(mec?"met":"pygra",e0+(mec?0.12:0),a,e1-(mec?0.12:0),a+p+(i===N-1?p:0),y-0.3,y,mec?C3(0x5c5f62):C.granitoC,8);if(!mec)pyB("lac",e0,a+p-0.05,e1,a+p,y,y+0.004,C3(0x2a2b2e));}
  const lado=q=>{const P=(t,y)=>pyP3(q,y,n0+L*t),a=CP_F[1],b=CP_F[0];
    if(mec){lq("lac",P(0,a-0.6),P(1,b),P(1,b+0.32),P(0,a+0.3),C.blanco);lq("glass",P(0,a+0.3),P(1,b+0.32),P(1,b+0.95),P(0,a+0.95),C.vidrio);}
    aseg("met",P(-0.02,a+0.97),P(1.02,b+0.97),0.07,mec?C3(0x5a2a7a):C.alum);};
  lado(e0+0.06);lado(e1-0.06);
  lq("lac",pyP3(e0,CP_F[1]-0.6,n0),pyP3(e1,CP_F[1]-0.6,n0),pyP3(e1,CP_F[0]+0.01,n0+L),pyP3(e0,CP_F[0]+0.01,n0+L),C.oscuro);
  for(let i=0;i<6;i++){const a=n0+L*i/6;pyCol(e0,a,e0+0.12,a+L/6,CP_F[0],CP_F[1]-h*(i+0.5)/6+0.95);pyCol(e1-0.12,a,e1,a+L/6,CP_F[0],CP_F[1]-h*(i+0.5)/6+0.95);}}
/* ---- torre: 13 vanos al oriente, aletas claras de ladrillo y lamas grises entre ventana y ventana ---- */
// al poniente no hay ventana donde llega un tabique
const cpSinVano=i=>{const p=(CP_TN-CP_TS)/13,a=CP_TS+p*(i+0.26)-0.1,b=CP_TS+p*(i+0.76)+0.1;return [113.5,116.1,123.2,130.3,132.9].some(n=>n>a&&n<b);};
function cpTorre(){const C=CPC,b=CP_F[3],T=CP_TP,n13=(CP_TN-CP_TS)/13,e22=(CP_TE-CP_TW)/22;
  const cara=(s,c,a0,paso,n,salta)=>{const F=pySal(s,c),v=[];for(let i=0;i<n;i++)if(!salta||!salta(i))for(let f=3;f<7;f++)v.push([a0+paso*i+paso*0.26,a0+paso*i+paso*0.76,CP_F[f]+0.95,CP_F[f]+2.45]);
    pyMuro("stuc",s,c,a0,a0+paso*n,b-0.35,T,v,C.pilar,0.3);
    for(let i=0;i<n;i++){if(salta&&salta(i))continue;const x0=a0+paso*i+paso*0.26,x1=a0+paso*i+paso*0.76;
      for(let f=3;f<7;f++){const y=CP_F[f];F(x0,x1,y+0.95,y+2.45,-0.14,-0.125,"glass",C.vidrio,true);F(x0,x1,y+0.95,y+1.0,-0.18,0.03,"met",C.alum);F(x0,x1,y+2.4,y+2.45,-0.18,-0.06,"met",C.alum);F(x0,x1,y+1.95,y+1.99,-0.17,-0.1,"met",C.oscuro);F((x0+x1)/2-0.02,(x0+x1)/2+0.02,y+0.95,y+1.95,-0.17,-0.1,"met",C.oscuro);
        pyCara("pytab",s,c+(s==="n"||s==="e"?0.015:-0.015),x0,x1,f===3?b-0.3:CP_F[f-1]+2.5,y+0.93,C.lama);}}
    const o=s==="n"||s==="e"?0.01:-0.01;for(let y=b+0.4;y<T-0.2;y+=0.7)for(let i=0;i<=n;i++)pyCara("lac",s,c+o,Math.max(a0,a0+paso*(i-0.22)),Math.min(a0+paso*n,a0+paso*(i+0.24)),y,y+0.015,cmul(C.pilar,0.78));};
  cara("e",CP_TE,CP_TS,n13,13);cara("w",CP_TW,CP_TS,n13,13,cpSinVano);cara("s",CP_TS,CP_TW,e22,22,i=>CP_TW+e22*(i+0.5)>-79.2&&CP_TW+e22*(i+0.5)<-67.3);
  pyMuro("stuc","n",CP_TN,CP_TW,CP_TE,b-0.35,T,[],C.claro,0.3);for(let y=b+1;y<T;y+=1.75)pyCara("lac","n",CP_TN+0.01,CP_TW,CP_TE,y,y+0.02,cmul(C.claro,0.8));
  // cuerpo ciego que sale al sur (ductos) y letrero alto del centro médico
  pyBC("stuc",-79,CP_TS-1.3,-67.5,CP_TS,b,T+1.1,C.claro);cpLetra("e",CP_TE,108.7,22.95,9.2,0.85,C.verde,C.azul);
  pyB("met",CP_TW-0.04,CP_TS-0.04,CP_TE+0.04,CP_TS+0.34,T,T+0.08,C.zinc);pyB("met",CP_TW-0.04,CP_TN-0.34,CP_TE+0.04,CP_TN+0.04,T,T+0.08,C.zinc);pyB("met",CP_TW-0.04,CP_TS,CP_TW+0.34,CP_TN,T,T+0.08,C.zinc);pyB("met",CP_TE-0.34,CP_TS,CP_TE+0.04,CP_TN,T,T+0.08,C.zinc);
  // ducto revestido que asoma sobre el ala sur y mástil del costado norte
  pyBC("stuc",-50.3,110.2,-48.4,112.1,CP_F[3],12.9,C.panel);cpPlacas("e",-48.4,110.2,112.1,CP_F[3],12.9);cpPlacas("n",112.1,-50.3,-48.4,CP_F[3],12.9);cpPlacas("s",110.2,-50.3,-48.4,CP_F[3],12.9);
  acylL("met",pyX(-49.3),CP_F[3],pyZ(139.6),0.06,16.5,6,C.zinc);}
/* ---- techos ---- */
function cpTechos(){const C=CPC,y=CP_F[3],d=0.3;
  // losa de la placa fuera de la torre, con su antepecho; el techo de la torre es de planchas con una canal blanca al medio
  for(const r of [[CP_W+d,CP_S+d,CP_TW,CP_N-d],[CP_TW,CP_S+d,CP_TE,CP_TS],[CP_TW,CP_TN,CP_TE,CP_N-d],[CP_TE,CP_S+d,CP_P,CP_N-d],[CP_P,CP_S+d,CP_E-d,CP_A-d],[CP_P,CP_B+d,CP_E-d,CP_N-d]])pyBC("zinc",...r,y-CP_LOSA,y,C.zinc);
  pyB("met",CP_E-0.34,CP_S,CP_E+0.04,CP_N,CP_PAR,CP_PAR+0.07,C.alum);
  pyBC("zinc",CP_TW+d,CP_TS+d,CP_TE-d,CP_TN-d,CP_T-CP_LOSA,CP_T,C.techo);pyB("met",CP_TW+d,123.1,CP_TE-d,123.5,CP_T,CP_T+0.12,C.blanco);
  for(const n of [112,116,120,127,131,135])pyB("met",CP_TW+d,n,CP_TE-d,n+0.04,CP_T,CP_T+0.03,cmul(C.techo,0.75));
  const cl=(e,n,h)=>pumayClima(e,n,h);for(const [e,n] of [[-94.5,136],[-91.5,134],[-89.5,131.5],[-95,126],[-91,126],[-60,124.2],[-71,126],[-91,120],[-85.5,117]])cl(e,n,CP_T);
  const du=(e0,n0,e1,n1,h)=>pyBC("met",e0,n0,e1,n1,h+0.25,h+0.85,C.zinc);du(-92.7,132,-92,134,CP_T);du(-93.2,126.3,-91,126.9,CP_T);du(-70.6,121,-70,126,CP_T);du(-62,121.6,-57,122.2,CP_T);
  // franja de equipos al norte de la torre y al poniente de la placa, como en el satélite
  for(let e=-86;e<-72;e+=2.6)cl(e,139,y);for(const [e,n] of [[-109.5,114],[-109.5,117.5],[-109.5,121],[-106,109.5],[-106,126]])cl(e,n,y);
  // terraza técnica sobre el cuerpo sur
  pyB("met",-79,CP_TS-1.3,-67.5,CP_TS,CP_TP+1.1,CP_TP+1.18,C.zinc);}
/* ---- de lejos: interiores simulados ---- */
function cpLejos(){let sd=11801;const V=pyVidrioFalso,E=CP_E-0.2,P=CP_P-0.2,y=CP_F[1];
  V("e",E,105.8,111.3,y,3,6,sd++);V("e",E,105.7,111.4,5.1,8,6,sd++);V("e",E,134.3,139.9,y,3.2,6,sd++);V("e",E,134.4,140,5.1,8,6,sd++);
  V("n",CP_A-0.2,-45.6,-38.2,y,3,5,sd++);V("n",CP_A-0.2,-49.2,-38.2,5.1,8,5,sd++);V("s",CP_B+0.2,-48.6,-38.2,y,3.2,5,sd++);V("s",CP_B+0.2,-48.8,-38.2,5.1,8,5,sd++);
  V("e",P,113,116.8,y,3.1,7,sd++);V("e",P,117.5,128.7,y,3.1,7,sd++);V("e",P,112.5,131.9,5.1,7.6,9,sd++);pyB("dark",CP_P-6,129.2,CP_P-5.9,132,y,3.2,C3(0x0d0e10));
  ACELL=-1; // las ventanas de la torre quedan simuladas siempre: adentro solo se dibuja el piso en que se está
  const n13=(CP_TN-CP_TS)/13,e22=(CP_TE-CP_TW)/22;for(let f=3;f<7;f++){for(let i=0;i<13;i++)for(const [s,c] of [["e",CP_TE-0.2],["w",CP_TW+0.2]])if(s==="e"||!cpSinVano(i))V(s,c,CP_TS+n13*(i+0.26),CP_TS+n13*(i+0.76),CP_F[f]+0.95,CP_F[f]+2.45,4,sd++);
    for(let i=0;i<22;i++){const m=CP_TW+e22*(i+0.5);if(m>-79.2&&m<-67.3)continue;V("s",CP_TS+0.2,CP_TW+e22*(i+0.26),CP_TW+e22*(i+0.76),CP_F[f]+0.95,CP_F[f]+2.45,4,sd++);}}}
