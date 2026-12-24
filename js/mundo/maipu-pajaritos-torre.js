/* Metrorunners · js/mundo/maipu-pajaritos-torre.js — la torre médica del mall grande por dentro: núcleo con escala y ascensor, seis pisos
   (dos en pie y cuatro quemados: de su interior no hay datos), azotea recorrible y la escala de servicio por fuera. La fachada de vidrio está en maipu-pajaritos.js (pjTorre) y la misión que
   se juega aquí, en maipu-pajaritos-mision.js. La planta es supuesta: no hay planos públicos.
   Cada piso va en su propio canal (ACH "@t1".."@t6") y solo se dibuja el de la cámara; "@t0" es el núcleo.
   Ejes reales: e = este, n = norte (m). Script clásico: el orden de carga de index.html importa. */
"use strict";
const PT={W:-66.5,X:-57,E:-46.5,S:-66,N:-19.8,M:-28,H:3.35,NF:6,CIELO:3.05,
  hueco:[-51.7,-49.1,-47.6,-46.3],   // vacío de la escala
  shaft:[-43.6,-47.9,-41.55,-46.3],  // ascensor, con las puertas al sur
  puerta:[-51.6,-50.2],              // del núcleo a cada piso (a lo largo de n)
  caseta:[-52,-53,-46,-46],          // sobre la escala, en la azotea
  gato:[-48.85,-47.55],              // paso del antepecho donde termina la escala de servicio
  ve:[]};
const PT_CAB={w:1.48,h:2.15,techo:2.4,m:0.12}; // la cabina de la planta baja: vano, alto de la puerta, alto por dentro y grueso de los muros. Las hojas las mueve avanzadas-vista.js
const ptY=k=>k>PT.NF?PJ_TT:PJ_PAR+(k-1)*PT.H;
// planta del piso (en L) sin el núcleo
const ptPlanta=()=>{const c=PJ_NUCLEO;return [[PT.W,PT.S,PT.X,PT.N],...rectMinus(PT.X,PT.E,PT.S,PT.M,[{a0:c[0],a1:c[2],y0:c[1],y1:c[3]}]).map(r=>[r[0],r[2],r[1],r[3]])];};
const ptNucleoSinEscala=()=>rectMinus(-51.7,-40.5,-52.7,-46.3,[{a0:PT.hueco[0],a1:PT.hueco[2],y0:PT.hueco[1],y1:PT.hueco[3]}]).map(r=>[r[0],r[2],r[1],r[3]]);
// recintos de cada piso: [id, e0,n0,e1,n1, frente]. SB y NB son salas de espera de paso hacia SC y ND
const PT_CUARTOS=[["W1",-66.2,-65.7,-60.8,-58.5,"e"],["W2",-66.2,-58.5,-60.8,-52,"e"],["W3",-66.2,-52,-60.8,-45.5,"e"],["W4",-66.2,-45.5,-60.8,-39,"e"],["W5",-66.2,-39,-60.8,-32.5,"e"],
  ["SA",-58.8,-65.7,-53,-60.6,"w"],["SC",-53,-65.7,-46.8,-53.3,"w"],["NA",-58.8,-49.9,-52.15,-42,"w"],["ND",-52.15,-45.8,-46.8,-35.5,"w"],["NC",-58.8,-35.5,-46.8,-28.3,"w"]];
const PT_TIPOS={2:{W1:"camas",W4:"consulta",SC:"imagen",NA:"lab"},5:{W2:"oficina",W5:"bodega",NA:"dental",NC:"guardia"}}; // solo lo que nombra la bitácora de la misión; el resto está en PT_ABRE (saqueo)
function ptMarco(id){const q=PT_CUARTOS.find(c=>c[0]===id);return mlMarco({e0:q[1]+0.08,n0:q[2]+0.08,e1:q[3]-0.08,n1:q[4]-0.08,front:q[5]});}
// punto despejado junto a la puerta de un recinto, para la batería: [x, z] del juego
function ptPunto(id){const m=ptMarco(id),o=PF;PF=m.pf;const p=pmap(0.9,m.D-1.5);PF=o;return p;}

// a qué altura está el piso de la torre bajo quien anda a la altura y (null: ahí no hay torre). Con esto las criaturas caminan en los pisos de arriba (groundYAt)
function ptSuelo(x,z,y){
  const e=x-25,n=12-z;if(y<PJ_PAR-0.6||y>PJ_TT+2||e<PT.W||e>PJ_NUCLEO[2]||n<PT.S||n>PT.N||e>PT.E&&(n<PJ_NUCLEO[1]||n>PJ_NUCLEO[3])||e>PT.X&&n>PT.M)return null;
  return ptY(Math.max(1,Math.min(PT.NF+1,Math.round((y-PJ_PAR)/PT.H)+1)));
}

/* ---- lo que está siempre: losas, muros que chocan, azotea y escala de servicio. Lo llama pjTorre con el acumulador fijo ---- */
function ptFijo(){const C=PJC,T=PJ_TT,g=0.3,{W,X,E,S,N,M}=PT,[e0,n0,e1,n1]=PJ_NUCLEO;
  for(const r of ptPlanta()){pyCol(r[0],r[1],r[2],r[3],PJ_F[2],PJ_PAR);for(let k=2;k<=PT.NF+1;k++)pyCol(r[0],r[1],r[2],r[3],ptY(k)-0.3,ptY(k));pyPlano("memb",r[0],r[1],r[2],r[3],T,true,C.techo);}
  for(const r of [[W,S,W+g,N],[W,N-g,X,N],[X-g,M,X,N],[X-g,M-g,E,M],[E-g,S,E,n0],[E-g,n1,E,M],[W,S,E,S+g]])pyCol(r[0],r[1],r[2],r[3],PJ_PAR,T+0.9);
  for(const r of ptNucleoSinEscala()){for(let k=1;k<=PT.NF+1;k++)pyCol(r[0],r[1],r[2],r[3],ptY(k)-0.3,ptY(k));pyPlano("memb",r[0],r[1],r[2],r[3],T+0.004,true,C.techo);}
  for(const r of [[W,S,W+0.25,N],[W,N-0.25,X,N],[X-0.25,M,X,N],[X,M-0.25,E,M],[E-0.25,S,E,n0],[E-0.25,n1,E,M],[W,S,E,S+0.25]])pyB("met",r[0],r[1],r[2],r[3],T,T+0.9,C.verdeO);
  // caseta de la escala, con una puerta a la azotea y otra a la terraza del núcleo
  const [a,b,c,d]=PT.caseta,v=[[PT.puerta[0],PT.puerta[1],T,T+2.2]];
  pyMuro("conc","w",a,b,d,T,T+2.7,v,C.horm,0.3);pyMuro("conc","e",c,b,d,T,T+2.7,v,C.horm,0.3);pyMuro("conc","s",b,a,c,T+0.9,T+2.7,[],C.horm,0.3);pyMuro("conc","n",d,a,c,T+0.9,T+2.7,[],C.horm,0.3);
  pyBC("memb",a-0.15,b-0.15,c+0.15,d+0.15,T+2.7,T+2.9,C.techo);
  const h=PT.shaft;pyBC("conc",h[0]-0.1,h[1],h[2]+0.15,h[3],T,T+2.6,C.horm);pyB("memb",h[0]-0.2,h[1]-0.1,h[2]+0.25,h[3]+0.1,T+2.6,T+2.75,C.techo);ptPuertasAscensor(T);
  // jaula de aros de la escala de servicio, con descansos de rejilla (los peldaños los pone la misión: avanzadas-vista.js)
  const ez=(PT.gato[0]+PT.gato[1])/2,w=0.48,j=e1+0.95;
  for(let y=2.6;y<T+1.2;y+=1.1){for(const s of [-1,1])aseg("met",pyP3(e1+0.12,y,ez+s*w),pyP3(j-0.2,y,ez+s*w),0.035,C.oscuro);aseg("met",pyP3(j-0.2,y,ez-w),pyP3(j,y,ez-w*0.4),0.035,C.oscuro);aseg("met",pyP3(j-0.2,y,ez+w),pyP3(j,y,ez+w*0.4),0.035,C.oscuro);aseg("met",pyP3(j,y,ez-w*0.4),pyP3(j,y,ez+w*0.4),0.035,C.oscuro);}
  for(const [x,s] of [[j-0.2,-1],[j-0.2,1],[j,-0.4],[j,0.4]])aseg("met",pyP3(x,2.6,ez+s*w),pyP3(x,T+1.2,ez+s*w),0.03,C.oscuro);
  pyB("lac",e1,ez-0.35,e1+0.02,ez+0.35,2.25,2.5,C.amarillo);
  const rec=(q,y0,y1)=>{const R={x0:pyX(q[0]),x1:pyX(q[2]),z0:pyZ(q[3]),z1:pyZ(q[1]),y0,y1,kind:"tower",dia:ptLuzDia};if(typeof MAIPU_MAP!=="undefined")MAIPU_MAP.registerInterior(R);else INTR.push(R);};
  rec([W,S,X,N],10.45,T-0.2);rec([X,S,e1,M],10.45,T-0.2);rec(PT.caseta,T-0.2,T+2.6);
}
// de día entra luz por los ventanales; el núcleo queda en penumbra
function ptLuzDia(x,y,z){const e=x-25,n=12-z,[a,b,c,d]=PJ_NUCLEO;if(e>a&&n>b&&n<d)return 0.35;
  const m=Math.min(e-PT.W,n-PT.S,e<PT.X?PT.N-n:PT.M-n,n>PT.M?PT.X-e:PT.E-e);return clamp(1-Math.max(0,m)*0.07,0.5,0.95);}
function ptPuertasAscensor(y){const [a,b,c]=PT.shaft,m=(a+c)/2;pyB("met",m-0.85,b-0.05,m+0.85,b,y,y+2.35,PJC.oscuro);for(const s of [-1,1])pyB("cromo",Math.min(m,m+s*0.74)+0.01,b-0.08,Math.max(m,m+s*0.74)-0.01,b-0.05,y,y+2.15,C3(0xaab0b4));
  pyB("dark",c-0.02,b-0.03,c+0.1,b,y+1.0,y+1.3,PJC.negro);}

// la cabina que quedó en la planta baja: por fuera, el mismo muro de siempre; por dentro, acero con marcas de manos a todas las alturas
function ptCabina(y){const C=PJC,[a,b,c,d]=PT.shaft,{w,h,techo,m}=PT_CAB,e=(a+c)/2,ac=C3(0x8d9498),R=aRand(4417);
  pyBC("pint",a,b,e-w/2,b+m,y,y+techo,C.blanco);pyBC("pint",e+w/2,b,c,b+m,y,y+techo,C.blanco);pyB("met",e-w/2,b,e+w/2,b+m,y+h,y+techo,C.oscuro);
  pyBC("pint",a,b+m,a+m,d,y,y+techo,C.blanco);pyBC("pint",c-m,b+m,c,d,y,y+techo,C.blanco);pyBC("pint",a+m,d-m,c-m,d,y,y+techo,C.blanco);
  pyB("cromo",a+m,b+m,a+m+0.02,d-m,y,y+techo,ac);pyB("cromo",c-m-0.02,b+m,c-m,d-m,y,y+techo,ac);pyB("cromo",a+m,d-m-0.02,c-m,d-m,y,y+techo,ac);pyB("goma",a+m,b,c-m,d-m,y,y+0.015,C.negro);
  pyB("met",a+m+0.02,d-m-0.1,c-m-0.02,d-m-0.05,y+0.9,y+0.95,C.zinc);pyB("lamp",e-0.4,d-0.9,e+0.4,d-0.55,y+techo-0.03,y+techo-0.01,C3(0xe6efe6));
  for(let i=0;i<26;i++){const x=a+m+0.1+R()*(c-a-2*m-0.35),h0=y+0.35+R()*1.55,s=0.07+R()*0.07,l=0.05+R()*0.35;pyB("dark",x,d-m-0.024,x+s,d-m-0.021,h0-l,h0+s,cmul(C3(0x4a1410),0.6+R()*0.7));}
  pyB("dark",c-0.02,b-0.03,c+0.1,b,y+1.0,y+1.3,C.negro);}

/* ---- detalle de cerca ---- */
function* ptDetalle(){pyFr();PY=0;ACH="@t0";ptNucleo();yield;
  for(let k=1;k<=PT.NF;k++){ACH="@t"+k;pyFr();PY=0;const ab=PT_ABRE[k];if(!ab){ptQuemado(k);ptEscena(k);yield;continue;}ptPiso(k);ptEscena(k);yield;
    for(let i=0;i<PT_CUARTOS.length;i++){pyFr();if(ab.includes(PT_CUARTOS[i][0]))ptAmueblar(PT_CUARTOS[i],PT_TIPOS[k][PT_CUARTOS[i][0]],k,i);else ptClausura(PT_CUARTOS[i],k);if(i%3===2)yield;}
    for(const q of [["SB",-58.8,-60.6,-53,-51.9,"w"],["NB",-58.8,-42,-52.15,-35.5,"w"],["NN",-66.2,-31,-57.3,-20.1,"s"]]){pyFr();ptAmueblar(q,"espera",k,20);}
    pyFr();PY=0;yield;}
  ACH="@t0";ptGenerador();pyFr();PY=0;ACH="";}
// escala de ida y vuelta desde el segundo nivel del mall hasta la azotea
function ptNucleo(){const C=PJC,T=PJ_TT,[h0,m0,h1,m1]=PT.hueco,F=[PJ_F[1],(PJ_F[1]+PJ_PAR)/2];for(let k=1;k<=PT.NF+1;k++)F.push(ptY(k));
  for(let i=0;i+1<F.length;i++){const y0=F[i],y1=F[i+1],m=(y0+y1)/2;
    pjTramo(h0+1.3,m0+0.05,h1,m0+1.35,"w",y0,m,10);pyBC("conc",h0,m0,h0+1.3,m1,m-0.2,m,C.hormO);pjTramo(h0+1.3,m1-1.35,h1,m1-0.05,"e",m,y1,10);
    for(let j=0;j<5;j++){const x=h0+1.3+j*(h1-h0-1.3)/5,w=(h1-h0-1.3)/5,s=(m-y0)/5;pyCol(x,m0+1.35,x+w,m1-1.35,y0+s*(4-j),y0+s*(5-j)+0.95);pyCol(x,m0+1.35,x+w,m1-1.35,m+s*j,m+s*(j+1)+0.95);}} // el pasamanos del medio se dibujaba pero no atajaba: de un tramo se caía al de abajo
  // descanso intermedio entre el mall y la torre, cerrado hacia el núcleo
  pyBC("conc",h1,m0-0.12,-46.3,m1,F[1]-0.2,F[1],C.hormO);pyBC("pint",-46.42,m0-0.12,-46.3,m1,F[1],PJ_PAR-0.3,C.blanco);pyBC("pint",h1,m0-0.12,-46.42,m0,F[1],PJ_PAR-0.3,C.blanco);
  pyBC("pint",h0,m0-0.12,h1,m0,PJ_F[1],T+2.7,C.blanco); // muro entre la escala y el pasillo
  // muro poniente con una puerta por piso, cierre oriente y losas
  const op=[];for(let k=1;k<=PT.NF;k++)op.push([PT.puerta[0],PT.puerta[1],ptY(k),ptY(k)+2.25]);
  pyMuro("pint","w",PJ_NUCLEO[0]-0.02,-52.98,-46.02,PJ_F[2]-0.35,T,op,C.blanco,0.3);pyBC("pint",-41.55,-52.7,-41.42,-46.3,PJ_PAR,T-0.3,C.blanco);
  pyBC("conc",-52,-46.3,-46,-46,PJ_F[2]-0.35,PJ_F[2],C.horm);
  for(let k=1;k<=PT.NF+1;k++)for(const r of ptNucleoSinEscala()){const y=ptY(k);pyB("conc",r[0],r[1],r[2],r[3],y-0.3,k>PT.NF?y-0.01:y,C.hormO);if(k<=PT.NF)pyPlano("pybal",r[0],r[1],r[2],r[3],y+0.005,true,C3(0xb8bcbc));pyPlano("pint",r[0],r[1],r[2],r[3],y-0.305,false,C.blanco);}
  // ascensor
  const s=PT.shaft,y0=PJ_F[0];pyBC("pint",s[0],s[1],s[2],s[3],y0+PT_CAB.techo,T-0.3,C.blanco);ptCabina(y0);for(const y of [PJ_F[1],...F.slice(2,-1)])ptPuertasAscensor(y);
  // franja de color y tantas marcas como el número del piso, junto a cada puerta
  for(let k=1;k<=PT.NF;k++){const y=ptY(k);pyCara("lac","s",m0-0.125,h0,h1,y+1.0,y+1.12,C.azul);for(let i=0;i<k;i++)pyCara("lac","s",m0-0.127,h0+1.9+i*0.22,h0+2.02+i*0.22,y+1.45,y+1.95,C.azul);}
  alit(0xffd6a0,pyX(-46),4,pyZ(-49),0.35);
}
// generador del estacionamiento, contra el muro del mall: motor, alternador, radiador, tablero propio y escape al cielo
function ptGenerador(){const C=PJC,y=PJ_F[0],am=C3(0xc8962a),a=-65.6,b=-62,c=-69,d=-67.55;
  pyBC("conc",a-0.2,c-0.15,b+0.2,d+0.15,y,y+0.14,C.hormO);pyB("met",a,c+0.1,b,d-0.1,y+0.14,y+0.4,C.oscuro);pyCol(a,c,b,d,y,y+1.75);
  pyB("lac",a+0.7,c+0.15,b-1.3,d-0.15,y+0.4,y+1.35,am);for(let i=0;i<4;i++)pyB("met",a+0.8+i*0.32,c+0.3,a+1.0+i*0.32,d-0.3,y+1.35,y+1.6,C.zinc);
  pyB("met",a,c,a+0.6,d,y+0.4,y+1.75,C.oscuro);for(let i=0;i<9;i++)pyB("zinc",a-0.02,c+0.1,a,d-0.1,y+0.5+i*0.13,y+0.56+i*0.13,C.zinc);
  acylL("met",pyX(b-0.95),y+0.45,pyZ((c+d)/2),0.5,0.75,14,C.zinc,true);pyB("lac",b-0.4,c+0.2,b,d-0.2,y+0.4,y+1.7,C.blanco);pyB("dark",b-0.36,c+0.185,b-0.05,c+0.2,y+1.15,y+1.55,C.negro);
  aseg("met",pyP3(a+1.4,y+1.6,d-0.35),pyP3(a+1.4,PJ_F[1]-0.35,d-0.35),0.14,C3(0x6a4a34));aseg("goma",pyP3(b,y+0.3,d-0.2),pyP3(-60.4,y+0.1,-67.4),0.06,C.negro);
  for(const n of [c-0.6])pyPlano("pint",a-0.3,n,b+0.3,n+0.1,y+0.013,true,C.amarillo);
  alit(0xffb868,pyX(-59.5),3.4,pyZ(-69.5),0.5);}

/* ---- un piso: ventanales por dentro, tabiques con sus puertas, cielo y pasillo ---- */
function ptVentanal(s,c,a0,a1,y,sd,ciego,quem){const C=PJC,mu=quem?PT_HOLLIN:pjMuroBlanco,al=quem?C3(0x2a2826):C.alum,o=s==="n"||s==="e"?-1:1,yc=y+PT.CIELO,R=aRand(sd),B=(k,b0,b1,d0,d1,h0,h1,col)=>{const p=c+o*d0,q=c+o*d1,l=Math.min(p,q),h=Math.max(p,q);if(s==="n"||s==="s")pyB(k,b0,l,b1,h,h0,h1,col);else pyB(k,l,b0,h,b1,h0,h1,col);};
  if(ciego){B("pint",a0,a1,0,0.3,y,yc,quem?mu():C.blanco);return;}
  B("pint",a0,a1,0.02,0.3,y,y+1.02,mu());B("lac",a0,a1,0.02,0.34,y+1.02,y+1.07,quem?al:C.blanco);B("met",a0,a1,0.04,0.12,yc-0.1,yc,al);if(!quem)B("glass",a0,a1,0.07,0.085,y+1.07,yc-0.1,C.vidrio);
  const n=Math.max(1,Math.round((a1-a0)/1.4)),w=(a1-a0)/n;for(let i=0;i<=n;i++){const a=clamp(a0+i*w-0.03,a0,a1-0.06);B("met",a,a+0.06,0.03,0.13,y+1.07,yc,al);
    if(!quem&&i<n&&R()<0.4){const h=yc-0.12-R()*1.5;B("lac",a0+i*w+0.06,a0+(i+1)*w-0.04,0.16,0.175,Math.max(y+1.1,h),yc-0.04,C3(0xc4c6c2));}}} // persiana a medio bajar
function ptTab(hz,c,a0,a1,y,ps){const yt=y+PT.CIELO,v=(ps||[]).map(p=>[p[0],p[1],y,y+2.15]);pyMuro("pint",hz?"n":"e",c+0.06,a0,a1,y,yt,v,pjMuroBlanco(),0.12);
  for(const p of ps||[])for(const a of [p[0]-0.05,p[1]-0.02]){if(hz)pyB("met",a,c-0.075,a+0.07,c+0.075,y,y+2.2,PJC.alum);else pyB("met",c-0.075,a,c+0.075,a+0.07,y,y+2.2,PJC.alum);}}
function ptPiso(k){const C=PJC,y=ptY(k),yc=y+PT.CIELO,{W,X,E,S,N,M}=PT,R=aRand(1300+k),tono=[0x5a8aa8,0x5a9a7a,0xb08a4a,0x8a6a9a,0x4a8a9a,0xa86a5a][k-1];
  for(const r of ptPlanta()){pyPlano("pybal",r[0],r[1],r[2],r[3],y+0.005,true,C3(0xc4c8c6));pyPlano("pint",r[0],r[1],r[2],r[3],yc,false,C.blanco);}
  let i=0;for(const f of [["n",N,W,X],["e",X,M,N],["n",M,X,E],["e",E,-46,M],["e",E,S,-53],["s",S,W,E],["w",W,S,N]])ptVentanal(f[0],f[1],f[2],f[3],y,1310+k*10+i++,k===1&&f[0]==="w"); // el piso 1 da al muro del patio de comidas
  const pta=id=>{const q=PT_CUARTOS.find(c=>c[0]===id),m=(q[2]+q[4])/2;return [m-0.55,m+0.55];};
  ptTab(false,-60.8,-65.7,-32.5,y,["W1","W2","W3","W4","W5"].map(pta));ptTab(false,-58.8,-65.7,-51.9,y,[pta("SA"),[-57.6,-54.9]]);ptTab(false,-58.8,-49.9,-28.3,y,[pta("NA"),[-40.1,-37.4],pta("NC")]);
  ptTab(false,-53,-65.7,-51.9,y,[pta("SC")]);ptTab(false,-52.15,-46,-35.5,y,[pta("ND")]);
  for(const n of [-58.5,-52,-45.5,-39,-32.5])ptTab(true,n,-66.2,-60.8,y);ptTab(true,-60.6,-58.8,-53,y);ptTab(true,-51.9,-58.8,-52,y);ptTab(true,-49.9,-58.8,-52,y);
  ptTab(true,-42,-58.8,-52.15,y);ptTab(true,-35.5,-58.8,-46.8,y);ptTab(true,-28.3,-58.8,-57,y);ptTab(true,-53.2,-53,-46.8,y);
  // pasillo: franja de color del piso, pasamanos y tubos apagados en el cielo
  for(const [e,o] of [[-60.8,1],[-58.8,-1]])for(const r of e<-60?[[-65.7,-32.5]]:[[-65.7,-51.9],[-49.9,-28.3]]){let a=r[0];const ps=(e<-60?["W1","W2","W3","W4","W5"].map(pta):r[0]<-60?[pta("SA"),[-57.6,-54.9]]:[pta("NA"),[-40.1,-37.4],pta("NC")]);
    for(const p of [...ps,[r[1],r[1]]]){if(p[0]-a>0.3){const x=e+o*0.065;pyCara("lac",o>0?"e":"w",x,a+0.1,p[0]-0.1,y+1.25,y+1.4,C3(tono));pyB("wood",Math.min(e+o*0.06,e+o*0.14),a+0.15,Math.max(e+o*0.06,e+o*0.14),p[0]-0.15,y+0.88,y+0.98,C.madera);}a=p[1];}}
  for(let n=-64;n<-30;n+=5)pyB("lamp",-59.95,n,-59.65,n+1.5,yc-0.03,yc,C3(0x8e8b82));
  pasilloPY(-60.735,-65.6,-58.865,-28.4,y+0.005,PT.CIELO-0.005,{tipo:"tubos",luz:2});
  // las salas llevan lo mismo con cielo de placas; las dos de espera (SB y NB), con una luz de emergencia viva
  for(const [e0,n0,e1,n1,luz] of [...PT_CUARTOS.map(q=>[q[1],q[2],q[3],q[4],0]),[-58.8,-60.6,-53,-51.9,1],[-58.8,-42,-52.15,-35.5,1]])pasilloPY(e0+0.065,n0+0.065,e1-0.065,n1-0.065,y+0.005,PT.CIELO-0.005,{tipo:"placas",franja:dimc(tono,0.55),luz});
  // camillas abandonadas contra el muro, entre puerta y puerta, y papeles por el piso
  for(const n of [[-60.2,-46.8],[-40.6],[-53.2,-35],[-46.8],[-60.2,-40.6],[-53.2]][k-1])ptCamilla(-60.65,n,y,R);
  for(let i=0;i<26;i++){const e=-60.4+R()*1.4,n=-65+R()*44;pyPlano("lac",e,n,e+0.21,n+0.15+R()*0.1,y+0.008+i*0.0002,true,C3(0xdcdad2));}
}
function ptCamilla(e,n,y,R){const C=PJC;for(const a of [0.08,0.56])for(const b of [0.15,1.65]){pyB("met",e+a,n+b,e+a+0.04,n+b+0.04,y+0.1,y+0.6,C.zinc);pyB("goma",e+a-0.02,n+b-0.04,e+a+0.06,n+b+0.08,y,y+0.1,C.negro);}
  pyB("met",e,n,e+0.68,n+1.9,y+0.58,y+0.64,C.zinc);pyB("cuero",e+0.04,n+0.04,e+0.64,n+1.86,y+0.64,y+0.74,C3(0x2a5a78));pyB("fab",e+0.1,n+1.45,e+0.58,n+1.8,y+0.74,y+0.83,C.blanco);if(R()<0.6)pyB("fab",e+0.02,n+0.3,e+0.66,n+1.1,y+0.74,y+0.755,C3(0xc8ccc8));pyCol(e,n,e+0.68,n+1.9,y,y+0.76);}

/* ---- muebles: cada recinto en su marco (z=0 es el fondo; la puerta está al centro de z=D). Las esquinas junto a la puerta quedan libres ---- */
function ptAmueblar(q,tipo,k,i){const [id,e0,n0,e1,n1,front]=q,m=mlMarco({e0:e0+0.08,n0:n0+0.08,e1:e1-0.08,n1:n1-0.08,front}),R=aRand(130000+k*100+i*7+(id==="NB"?3:id==="NN"?5:0)),W=m.W,D=m.D;
  PY=ptY(k);ML={pf:m.pf,W,D,h:PT.CIELO,pal:ML_PAL.mujer,muro:MLB,mueble:MLB,occ:tipo==="espera"?[]:[[0,D-2.3,1.7,D],[W-1.1,D-2.2,W,D],[W/2-0.9,D-1.9,W/2+0.9,D]]};
  if(PT_BOTIN.some(b=>b[1]===k&&b[2]===id))mlToma(W-1.15,0,W,1.15);
  PT_ARMA[tipo](R,id);pjRegados(aRand(134000+k*100+i*7),"medico",0.5);PF=m.pf;
  if(tipo!=="espera"&&R()<0.75){const x=W/2-0.55;pb("wood",x,0,D-1.1,x+0.045,2.1,D-0.06,C3(0xc8ccca));pcol(x,D-1.1,x+0.045,D-0.06,2.1);} // hoja abierta
  const y=PY+PT.CIELO-0.012;for(let x=1.5;x<W-0.5;x+=3)for(let z=1.5;z<D-0.5;z+=3){const p=pmap(x,z);lq("lamp",[p[0]-0.3,y,p[1]-0.3],[p[0]+0.3,y,p[1]-0.3],[p[0]+0.3,y,p[1]+0.3],[p[0]-0.3,y,p[1]+0.3],C3(0x8e8b82));}
  ML=null;PY=0;}
const ptAzul=()=>C3(0x2a5a78);
const ptCama=R=>(w,d)=>{pb("met",0.05,0.12,0.08,w-0.05,0.6,d-0.08,PJM);pb("cuero",0,0.6,0.02,w,0.72,d-0.02,ptAzul());pb("cuero",w-0.5,0.72,0.05,w,0.84,d-0.05,ptAzul());if(R()<0.7)pb("fab",0.1,0.72,0.04,w-0.6,0.735,d-0.04,PJB);pb("met",w-0.04,0.3,0,w,1.05,d,PJM);pcol(0,0,w,d,0.76);};
const ptPC=(x,z,h=0.76)=>{pb("dark",x+0.2,h,z+0.12,x+0.3,h+0.12,z+0.2,PJN);pb("dark",x,h+0.1,z+0.12,x+0.5,h+0.42,z+0.16,PJN);pb("plas",x+0.02,h,z+0.28,x+0.46,h+0.025,z+0.44,PJO);};
const ptEscritorio=R=>(w,d)=>{pb("wood",0,0.72,0,w,0.76,d,C3(0xc8b898));pb("lac",0.02,0,0.05,0.42,0.72,d-0.05,PJB);pb("met",w-0.06,0,0.05,w-0.02,0.72,d-0.05,PJO);ptPC(w*0.45,0.05);if(R()<0.6)pb("lac",0.1,0.76,0.2,0.32,0.79,0.5,PJB);pcol(0,0,w,d,0.76);};
const ptGabinete=(R,env)=>(w,d)=>{pb("lac",0,0,0,w,0.9,d,PJB);pb("lac",0,0.9,0,w,2,0.04,PJB);for(const x of [0,w-0.03])pb("lac",x,0.9,0,x+0.03,2,d-0.08,PJB);for(const y of [1.25,1.62]){pb("lac",0,y,0,w,y+0.025,d-0.08,PJB);pjMercaderia(0.06,w-0.06,y+0.025,0.06,d-0.12,0.24,env,R,0.55);}pb("lac",0,2,0,w,2.04,d-0.06,PJB);pb("met",w/2-0.01,0.5,d,w/2+0.01,0.62,d+0.02,PJM);pcol(0,0,w,d,2);};
const ptSuero=()=>{CY("met",0.25,0,0.25,0.22,0.05,PJM,10);pb("met",0.24,0.05,0.24,0.26,1.8,0.26,PJM);pb("met",0.1,1.78,0.24,0.4,1.8,0.26,PJM);pb("plas",0.12,1.5,0.24,0.2,1.75,0.27,PJB);pcol(0.15,0.15,0.35,0.35,1.8);};
const PT_ARMA={
  consulta(R){const W=ML.W,D=ML.D;mlMuro("b",0.3,2,0.75,ptCama(R));mlMuro("b",W-1.1,0.95,0.45,ptGabinete(R,"remedio"));mlSuelta(W-2.1,1.7,1.6,0.75,0,ptEscritorio(R));mlSuelta(W-1.6,1.05,0.5,0.5,0,()=>pjSilla(PJN));
    for(const x of [W-2.1,W-1.2])mlSuelta(x,2.65,0.5,0.5,0,()=>pjSilla(C3(0x2a7ab8),R()<0.2));if(R()<0.6)mlSuelta(2.5,0.2,0.5,0.5,0,ptSuero);if(D>5.2&&R()<0.7)mlMuro("l",1.4,1.2,0.5,ptGabinete(R,"remedio"));
    PF=ML.pf;pb("lac",W*0.4,1.35,0.005,W*0.4+0.6,2.1,0.02,C3(pk2(R,[0xd8c8b8,0xc8d8dc,0xe0d0c0])));pb("lac",W*0.4+0.2,1.5,0.02,W*0.4+0.4,1.95,0.024,C3(0xa85a4a));},
  camas(R){const W=ML.W,D=ML.D,n=Math.floor((W-0.4)/2.5),az=C3(0x7aa8b0);
    for(let i=0;i<n;i++){const x=0.3+i*2.5;mlSuelta(x,0.1,2.05,0.8,1,ptCama(R));mlSuelta(x+0.95,0.1,0.5,0.5,0,ptSuero);
      if(i){PF=ML.pf;pb("met",x-0.6,2.28,0.05,x-0.57,2.31,2.3,PJM);let z=0.1;while(z<1.1+R()){pb("fab",x-0.62+(Math.round(z*10)%2)*0.04,0.35,z,x-0.58+(Math.round(z*10)%2)*0.04,2.28,z+0.1,az);z+=0.1;}}}
    mlMuro("l",2.7,1.2,0.5,ptGabinete(R,"remedio"));if(D>6)mlMuro("r",2.8,1.6,0.75,ptEscritorio(R));if(W>9)for(let i=0;i<2;i++)mlSuelta(W/2-2.6+i*3,3.4,2,0.8,0,ptCama(R));},
  lab(R){const W=ML.W,D=ML.D,me=(w,d)=>{pb("lac",0,0.1,0,w,0.86,d-0.04,PJB);pb("dark",0.03,0,0,w-0.03,0.1,d-0.1,PJN);pb("marmol",0,0.86,0,w,0.9,d,C3(0x3a3e42));for(let x=0.15;x<w-0.5;x+=0.5+R()*0.5){const r=R();
        if(r<0.3){pb("plas",x,0.9,0.15,x+0.2,0.94,0.42,PJB);pb("dark",x+0.07,0.94,0.15,x+0.13,1.22,0.2,PJN);pb("dark",x+0.06,1.16,0.15,x+0.14,1.24,0.36,PJN);}else if(r<0.55){pb("lac",x,0.9,0.08,x+0.42,1.24,0.5,C3(0xd8dcdc));pb("dark",x+0.05,1.05,0.5,x+0.28,1.18,0.505,PJN);}else if(r<0.8)for(let i=0;i<4;i++)CY("glass",x+0.05+i*0.09,0.9,0.3,0.03,0.14+R()*0.1,PJB,8);}
      pcol(0,0,w,d,0.9);};
    mlMuro("b",0.1,W-1.1,0.7,me);mlMuro("b",W-0.95,0.85,0.75,(w,d)=>{pb("lac",0,0.06,0,w,1.95,d,PJB);pb("glass",0.08,0.3,d,w-0.08,1.85,d+0.01,PJB);pb("met",w-0.08,0.9,d,w-0.04,1.3,d+0.05,PJM);pcol(0,0,w,d,1.95);});
    if(D>4.8)mlSuelta(W/2-1.3,1.8,2.6,0.85,0,me);mlMuro("l",0.9,1.8,0.45,ptGabinete(R,"remedio"));for(const x of [W/2-0.9,W/2+0.4])mlSuelta(x,2.75,0.5,0.5,0,()=>{CY("met",0.25,0,0.25,0.2,0.04,PJM,10);CY("met",0.25,0.04,0.25,0.03,0.5,PJM,6);CY("cuero",0.25,0.54,0.25,0.18,0.06,PJN,12);pcol(0.1,0.1,0.4,0.4,0.6);});},
  imagen(R){const W=ML.W,D=ML.D,m=W/2,bl=C3(0xe4e6e4),z0=1.0;mlToma(m-1.2,z0,m+1.2,z0+3.1);PF=ML.pf; // tomógrafo: anillo y camilla
    const N=20,q=(r,a,z)=>{const p=pmap(m+Math.cos(a)*r,z);return [p[0],PY+1.12+Math.sin(a)*r,p[1]];};
    for(let i=0;i<N;i++){const a=i/N*6.2832,b=(i+1)/N*6.2832;lq("lac",q(1.06,a,z0),q(1.06,b,z0),q(1.06,b,z0+0.75),q(1.06,a,z0+0.75),bl);lq("lac",q(0.42,a,z0),q(0.42,b,z0),q(0.42,b,z0+0.75),q(0.42,a,z0+0.75),PJO);for(const z of [z0,z0+0.75])lq("lac",q(0.42,a,z),q(0.42,b,z),q(1.06,b,z),q(1.06,a,z),bl);}
    pb("lac",m-0.9,0,z0+0.05,m+0.9,0.45,z0+0.7,bl);pb("lac",m-0.3,0,z0+1.3,m+0.3,0.75,z0+3,bl);pb("cuero",m-0.26,0.78,z0+0.2,m+0.26,0.86,z0+3.05,ptAzul());pcol(m-1.1,z0,m+1.1,z0+0.75,2.2);pcol(m-0.32,z0+0.75,m+0.32,z0+3.1,0.86);
    // sala de control tras una mampara baja, y colgador de delantales
    mlMuro("r",D-6.2>0.2?D-6.2:0.2,1.8,0.75,ptEscritorio(R));mlMuro("l",0.4,1.5,0.5,ptGabinete(R,"remedio"));mlMuro("l",2.6,1.8,0.1,(w,d)=>{pb("wood",0,1.6,0,w,1.7,d,PJC.madera);for(let i=0;i<4;i++)pb("fab",0.1+i*0.43,0.55,0.03,0.42+i*0.43,1.6,0.09,C3([0x3a5a8a,0x4a6a5a,0x7a4a5a,0x3a5a8a][i]));});},
  oficina(R){const W=ML.W,D=ML.D;mlMuro("b",0.1,1.2,0.45,(w,d)=>pjEstante(w,2,d,R,"neutro",0.5));mlMuro("b",1.35,1.2,0.45,(w,d)=>pjEstante(w,2,d,R,"neutro",0.6));
    for(let z=0.8;z+1.5<D-2;z+=2)for(const x of W>7?[0.3,W/2-0.8,W-1.9]:[W-1.9]){mlSuelta(x,z,1.6,0.75,0,ptEscritorio(R));mlSuelta(x+0.5,z+0.9,0.5,0.5,0,()=>pjSilla(PJN,R()<0.25));}mlMuro("l",1.2,1.6,0.4,(w,d)=>pjEstante(w,1.5,d,R,"neutro",0.4));},
  bodega(R){const W=ML.W,D=ML.D;for(let x=0.1;x+1.3<W;x+=1.35)mlMuro("b",x,1.3,0.5,(w,d)=>pjEstante(w,2.2,d,R,"remedio",0.6,PJM));for(let z=0.8;z+1.3<D-2.3;z+=1.35)for(const s of ["l","r"])mlMuro(s,z,1.3,0.5,(w,d)=>pjEstante(w,2.2,d,R,"remedio",0.7,PJM));
    for(let i=0;i<5;i++)mlSuelta(0.8+R()*(W-2),1+R()*(D-3.6),0.6,0.5,0,(w,d)=>pjCajas(w,d,R));},
  dental(R){mlDental(R);},
  guardia(R){const W=ML.W,D=ML.D,li=(w,d)=>{for(const y of [0.35,1.35]){pb("met",0,y,0,w,y+0.06,d,PJO);pb("fab",0.03,y+0.06,0.03,w-0.03,y+0.2,d-0.03,C3(0x8a9aa0));pb("fab",w-0.45,y+0.2,0.08,w-0.08,y+0.3,d-0.08,PJB);}for(const x of [0,w-0.05])for(const z of [0,d-0.05])pb("met",x,0,z,x+0.05,1.85,z+0.05,PJO);pcol(0,0,w,d,1.6);}; // literas, casilleros y mesa
    for(let x=0.2;x+2<W*0.6;x+=2.4)mlMuro("b",x,2,0.85,li);mlMuro("b",W-2.6,2.4,0.5,(w,d)=>{pb("met",0,0.05,0,w,1.9,d,C3(0x6a7a84));for(let x=0.4;x<w;x+=0.4)pb("dark",x-0.005,0.08,d,x+0.005,1.88,d+0.004,PJN);pcol(0,0,w,d,1.9);});
    mlSuelta(W/2-0.8,D*0.42,1.6,0.8,0,(w,d)=>{pjMesa(w,d,C3(0xb09878));});for(const x of [W/2-0.7,W/2+0.2])mlSuelta(x,D*0.42-0.6,0.5,0.5,0,()=>pjSilla(C3(0x2a7ab8),R()<0.4));},
  espera(R,id){const W=ML.W,D=ML.D,c=C3(0x2a7ab8),fila=(w,d)=>{const n=Math.floor(w/0.6);for(let i=0;i<n;i++){const x=i*0.6;pb("plas",x+0.03,0.42,0.05,x+0.55,0.46,0.5,c);pb("plas",x+0.03,0.46,0.02,x+0.55,0.88,0.06,c);}pb("met",0,0.36,0.2,w,0.41,0.28,PJN);for(const x of [0.2,w-0.28])pb("met",x,0,0.1,x+0.08,0.36,0.4,PJN);pcol(0,0,w,d,0.5);};
    if(id==="NN"){for(let z=0.6;z+1<D-2;z+=1.9)for(const x of [0.5,4.9])if(R()<0.85)mlSuelta(x,z,3,0.55,0,fila);mlSuelta(3.4,D-1.8,3.2,0.75,2,(w,d)=>{pjMeson(w,d,1.1,PJB);pb("lac",0,0.3,d,w,0.5,d+0.01,c);ptPC(0.5,0.1,1.1);});return;}
    for(const s of ["l","r"])for(let z=1.5;z+2.4<D-0.6;z+=2.7)mlMuro(s,z,2.4,0.55,fila);}
};
/* ---- qué se dibuja. Lo llama pjVer antes de cada pasada: el piso de la cámara (en la escala, los dos vecinos) y, afuera, el vidrio con interior simulado ---- */
function ptVer(e,n,y){const u=PT.u,[a,b,c,d]=PJ_NUCLEO,nuc=e>a-0.3&&e<c&&n>b&&n<d,den=y>PJ_PAR-1.8&&y<PJ_TT-0.1&&(nuc||n>PT.S&&(e>PT.W&&e<PT.X&&n<PT.N||e>=PT.X&&e<PT.E&&n<PT.M)),
    f=(y-PJ_PAR)/PT.H+1,k0=Math.floor(f),k1=nuc?Math.ceil(f-0.35):k0,cerca=e>-75&&e<-30&&n>-82&&n<-12;
  if(u&&u.st===2&&u.cer&&u.meshes)for(const m of u.meshes){const k=+m.userData.ch.slice(2);m.visible=k===0?cerca:den&&(k===k0||k===k1);}
  // vidrio de afuera: se quita el de los paños que uno tiene de espaldas (X y M son los del rincón de la planta en L)
  if(!PT.ve.length)PT.ve=ALODM.filter(m=>(m.userData.ch||"").startsWith("@tv"));
  const q={"@tvX":den&&e<PT.X,"@tvM":den&&n<PT.M,"@tvR":den};for(const m of PT.ve){const o=q[m.userData.ch];if(o)m.visible=false;else if(m.userData.pt)m.visible=true;m.userData.pt=o;}
  return den;}
