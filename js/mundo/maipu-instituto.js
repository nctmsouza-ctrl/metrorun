/* Metrorunners · js/mundo/maipu-instituto.js — el instituto de Esquina Blanca con Primera Transversal (Maipú real), sin marca: cuatro bloques de hormigón de cuatro
   pisos con galerías abiertas, unidos por un patio cubierto con un gran techo de vidrio verde sobre vigas de fierro.
   Fuentes (dic. 2026): planta de OpenStreetMap, satélite y cinco vistas de Street View (mayo y diciembre de 2025). Estimado: el interior de las salas, las escalas
   y los puentes del patio, los altos. Se entra a siete salas del primer piso y a las galerías del segundo; del tercero arriba, cerrado.
   Marco: a = al oriente, b = al sur, desde la esquina norponiente del bloque norponiente, girado 3°. Script clásico. */
"use strict";
LJ_SIN.push([392,534,41,183]);
const IN={X:404.5,Z:50,G:0.0525,P:1.05,Y:0.15,F:3.8,T:16.25,TV:18.7};
const INC={horm:C3(0xb6b3aa),hormO:C3(0x8d8a82),costilla:C3(0x5a4436),marco:C3(0x3c4244),verde:C3(0x3f9c84),fierro:C3(0x46565a),madera:C3(0x6f4c36)};
const inW=(a,b)=>{const c=Math.cos(IN.G),s=Math.sin(IN.G);return [IN.X+a*c-b*s,IN.Z+a*s+b*c];};
// bloques: a0..a1 de punta a punta, b0..b1 el cuerpo cerrado, g = lado de la galería que da al patio
const IN_BL=[{id:360,a0:0,a1:24.7,b0:0,b1:11.8,g:"s",abre:[18,24.7]},{id:361,a0:44,a1:108,b0:0.6,b1:12.2,g:"s",abre:[44,60]},{id:362,a0:0,a1:39.5,b0:40.7,b1:53,g:"n",abre:null},{id:363,a0:68,a1:117,b0:40.7,b1:54,g:"n",abre:null}];
const IN_FR={360:[[3,5.4,1,11.4,"aula",[8.6,8,"civilian"]],[16,18.4,12.6,24,"tramites",[9.8,6.2,"civic"]]],
  361:[[6,8.4,1,15,"casinoinst",[12,6.4,"civilian"]],[22,24.4,17,29,"aula",null],[38,40.4,32,45,"computacion",[11.6,8.4,"lab"]]],
  362:[[9,11.4,2,18,"tallerinst",[14.4,8.6,"industrial"]],[27,29.4,21,34,"aula",null]],
  363:[[12,14.4,6,18.5,"simulacion",[1,5.4,"medical"]],[31,33.4,25,40,"bibliocampus",[13.8,1.2,"civic"]]]};
function institutoConstruir(){const m=(n,f)=>estEn(n,IN.X,IN.Z,IN.G,f);m("@in0",inPlataforma);m("@in1",inPatio);m("@in2",inTecho);
  for(const B of IN_BL)inBloque(B);m("@in3",inRecinto);m("@in4",inSur);
  for(const [id,r,a,b,y,t] of [["inst-galeria","GALERÍA",2,14.2,IN.P+IN.F,"civilian"],["inst-puente","GALERÍA",37.5,39.4,IN.P+IN.F,"workshop"],["inst-derrumbe","PATIO",62,30.6,IN.P,"industrial"]])estCaja(id,r,inW(a,b),y,t);}
/* ---- la plataforma, con escalones al norte, al poniente y al sur ---- */
function inPlataforma(){const R=aRand(6001),P=IN.P,Y=IN.Y,C=INC,n=5,h=(P-Y)/n;orCol(-1.5,-1.2,118.5,54.6,0,P);
  for(let i=0;i<24;i++)for(let j=0;j<11;j++){const a=-1.5+i*5,b=-1.2+j*5.0727;orPlano("conc",a,b,a+5,b+5.0727,P,true,cmul(C.hormO,0.86+R()*0.2));}
  for(const [s,c,t0,t1] of [["n",-1.2,-1.5,118.5],["s",54.6,-1.5,118.5],["w",-1.5,-1.2,54.6],["e",118.5,-1.2,54.6]]){const k=Math.round((t1-t0)/4);for(let i=0;i<k;i++)orCara("conc",s,c,lerp(t0,t1,i/k),lerp(t0,t1,(i+1)/k),0,P,cmul(C.horm,0.8+R()*0.2));}
  const esc=(s,c,t0,t1)=>{const e=s==="w"||s==="n"?-1:1;for(let i=1;i<n;i++){const y=P-h*i,d0=c+e*0.45*(i-1),d1=c+e*0.45*i,k=cmul(C.horm,0.82+R()*0.2);if(s==="w")orBC("conc",d1,t0,d0,t1,0,y,k);else orBC("conc",t0,Math.min(d0,d1),t1,Math.max(d0,d1),0,y,k);}};
  esc("n",-1.2,23,45);esc("w",-1.5,16.5,37);esc("s",54.6,42,65);
  // barandas de las tres escalas
  for(const a of [29,38])for(const [p,q] of [[0.9,0]])aseg("met",[a,P+p,-1],[a,Y+p,-3.1],0.05,BC.metal),aseg("met",[a,P,-1],[a,P+p,-1],0.05,BC.metal),aseg("met",[a,Y,-3.1],[a,Y+p,-3.1],0.05,BC.metal);
  for(const a of [49,58]){aseg("met",[a,P+0.9,54.5],[a,Y+0.9,56.5],0.05,BC.metal);aseg("met",[a,P,54.5],[a,P+0.9,54.5],0.05,BC.metal);aseg("met",[a,Y,56.5],[a,Y+0.9,56.5],0.05,BC.metal);}}
/* ---- bloques ---- */
function inBloque(B){const o=inW(B.a0,B.b0),W=B.a1-B.a0,L=B.b1-B.b0;
  bEdificio({id:B.id,x:o[0],z:o[1],ang:IN.G,W,L,Y:IN.P+0.02,v:3.1,ye:IN.T+0.5,techo:"plano",mat:"conc",col:0xa6a299,zocalo:0x77746c,
    frentes:IN_FR[B.id].map(f=>{const n=B.g==="n",t=n?[f[0],f[1],f[2],f[3]]:[f[0],f[1],f[2],f[3]];return {s:B.g,t0:t[0]-0.6,t1:t[1]+0.6,i0:t[2],i1:t[3],d:L-1.2,tipo:"vitrina",puerta:1,rubro:f[4],marco:0x3c4244,caja:f[5],luz:f[4]!=="aula"};}),
    fuera(E,R){inGaleria(B,W,L,R);inVidriera(B,W,L,R);}});}
// galerías hacia el patio: losas, pilares blancos, barandas de vidrio y las puertas de las salas
function inGaleria(B,W,L,R){const {P,F,T}=IN,C=INC,s=B.g==="s",c=s?L:0,e=s?1:-1,D=3.1,X=(k,a0,a1,d0,d1,y0,y1,col,ch)=>(ch?orBC:orB)(k,a0,Math.min(c+e*d0,c+e*d1),a1,Math.max(c+e*d0,c+e*d1),y0,y1,col);
  const np=Math.round(W/7);
  for(let f=1;f<=4;f++){const y=P+f*F;for(let i=0;i<np;i++)X("conc",W*i/np,W*(i+1)/np,0,D,y-0.32,y,cmul(C.horm,0.9+R()*0.14),true);}
  for(let i=0;i<=np;i++){const a=clamp(W*i/np-0.2,0,W-0.4);X("conc",a,a+0.4,D-0.45,D-0.02,P,T-0.32,C.horm,true);}
  for(let f=0;f<4;f++){const y=P+f*F;for(let i=0;i<np;i++){const p=W*i/np+0.2,q=W*(i+1)/np-0.2;
      // fondo: puerta y vidrios altos de cada sala
      if(f){const m=(p+q)/2;orCara("dark",B.g,c+e*0.02,p+0.3,q-0.3,y+0.02,y+2.7,cmul(C3(0x2a3034),0.7+R()*0.5));orCara("wood",B.g,c+e*0.035,m-0.5,m+0.5,y+0.02,y+2.2,cmul(C.madera,0.7+R()*0.5));for(const [u,v] of [[p+0.3,m-0.55],[m+0.55,q-0.3]])if(R()>0.25)orCara("glass",B.g,c+e*0.05,u,v,y+0.9,y+2.7,BC.vidrio);
        orCara("stuc",B.g,c+e*0.045,p+0.3,q-0.3,y+2.2,y+2.28,C.marco);if(f===1||R()<0.3)for(const h of [0.6,1.3])aseg("wood",[m-0.65,y+h,c+e*0.1],[m+0.65,y+h+0.12,c+e*0.1],0.14,BC.madera);
        // baranda: pasamanos, postes y paños de vidrio, varios quebrados; deja libre la llegada del puente
        const z=c+e*(D-0.1),lib=f===1&&inLlega(B,(p+q)/2+B.a0);if(!lib||!lib.some(([u,v])=>u-B.a0<q&&v-B.a0>p))inBaranda(p-0.2,q+0.2,z,y,R);else for(const [u,v] of ivMinus([[p-0.2,q+0.2]],lib[0][0]-B.a0,lib[0][1]-B.a0))inBaranda(u,v,z,y,R);}
      if(f===0&&R()<0.4)orEn(p+1+R()*3,c+e*(1.4+R()),R()*3,P,()=>rbSilla(0,0,0,P,0x2f4f74,true));}
    // costados de la galería
    if(f)for(const a of [0.06,W-0.06]){aseg("met",[a,y+1.05,c],[a,y+1.05,c+e*D],0.05,C.marco);orCol(a-0.04,Math.min(c,c+e*D),a+0.04,Math.max(c,c+e*D),y,y+1.05);orCara("glass",a<1?"w":"e",a,Math.min(c,c+e*D)+0.1,Math.max(c,c+e*D)-0.1,y+0.1,y+1,BC.vidrio);}
    if(f===3||f===2&&R()<0.5)orB("lac",W*0.3,c+(s?0.6:-0.7),W*0.3+1.2,c+(s?0.7:-0.6),P+(f+1)*F-0.42,P+(f+1)*F-0.34,BC.blanco);}}
const IN_PU=[[19.5,22.5],[84,87]]; // a0..a1 de los dos puentes
const inLlega=(B,a)=>IN_PU.filter(([p,q])=>p>=B.a0&&q<=B.a1);
function inBaranda(a0,a1,b,y,R){if(a1-a0<0.3)return;const n=Math.max(1,Math.round((a1-a0)/1.7)),M=INC.marco;aseg("met",[a0,y+1.05,b],[a1,y+1.05,b],0.06,M);for(let i=0;i<=n;i++)aseg("met",[lerp(a0,a1,i/n),y,b],[lerp(a0,a1,i/n),y+1.05,b],0.04,M);
  for(let i=0;i<n;i++)if(R()>0.3)orCara("glass","s",b,lerp(a0,a1,i/n)+0.05,lerp(a0,a1,(i+1)/n)-0.05,y+0.1,y+1,BC.vidrio);orCol(a0,b-0.04,a1,b+0.04,y,y+1.05);}
// fachada de la calle: vidrio de piso a techo, losas a la vista y costillas de fierro café por delante
function inVidriera(B,W,L,R){const {P,F,T}=IN,C=INC,s=B.g==="s"?"n":"s",lados=[[s,s==="n"?0:L,0,W],["w",0,0,L],["e",W,0,L]];
  for(const [q,c,t0,t1] of lados){const e=q==="n"||q==="w"?-1:1,hz=q==="n"||q==="s",n=Math.round((t1-t0)/3.6),X=(k,u,v,d0,d1,y0,y1,col)=>hz?orB(k,u,Math.min(c+e*d0,c+e*d1),v,Math.max(c+e*d0,c+e*d1),y0,y1,col):orB(k,Math.min(c+e*d0,c+e*d1),u,Math.max(c+e*d0,c+e*d1),v,y0,y1,col);
    const ab=hz&&B.abre?B.abre.map(v=>v-B.a0):null,maderas=!hz&&B.g==="n"||q==="s";
    for(let f=0;f<4;f++){const y=P+f*F;X("conc",t0,t1,0.02,0.5,y+F-0.34,y+F,C.horm);
      for(let i=0;i<n;i++){const p=lerp(t0,t1,i/n),r=lerp(t0,t1,(i+1)/n),m=(p+r)/2;if(ab&&f<2&&m>ab[0]&&m<ab[1]){orCara("dark",q,c+e*0.02,p,r,y,y+F-0.34,BC.negro);continue;}
        orCara("dark",q,c+e*0.02,p,r,y+0.05,y+F-0.34,cmul(C3(0x2a3a3c),0.6+R()*0.7));if(R()>0.14)orCara("glass",q,c+e*0.3,p+0.04,r-0.04,y+0.05,y+F-0.34,BC.vidrio);else if(R()<0.5)orCara("fab",q,c+e*0.06,p+0.2,r-0.4,y+0.6+R(),y+F-0.4,cmul(BC.blanco,0.7));
        if(R()<0.25)orCara("stuc",q,c+e*0.04,p+0.1,r-0.1,y+0.05,y+1.1+R()*0.6,cmul(C3(0x9a9c94),0.7+R()*0.4));}
      for(const h of [1.1,2.5])X("stuc",t0,t1,0.3,0.36,y+h,y+h+0.06,C.marco);}
    // costillas: de arriba abajo; faltan varias y alguna cuelga suelta
    const paso=0.62,k=Math.round((t1-t0)/paso);for(let i=0;i<=k;i++){const t=clamp(lerp(t0,t1,i/k),t0+0.04,t1-0.04),y0=ab&&t>ab[0]&&t<ab[1]?P+2*F:P+0.3;if(maderas){const f=Math.floor((t-t0)/7.2)%2;if(f)continue;}if(R()<0.1)continue;
      const y1=R()<0.06?T-2-R()*5:T+0.35;X("stuc",t-0.03,t+0.03,0.5,0.66,y0,y1,cmul(C.costilla,0.8+R()*0.4));}
    for(const y of [P+2*F+0.1,P+3*F+0.1,T+0.3]){X("stuc",t0,t1,0.52,0.6,y,y+0.08,C.costilla);}
    // paños de madera de los bloques del sur
    if(maderas)for(let f=1;f<4;f++)for(let t=t0+7.2;t<t1-2;t+=14.4){const r=Math.min(t1,t+7.2);if(R()<0.15)continue;for(let h=0.2;h<F-0.5;h+=0.3)if(R()>0.06)X("wood",t+0.05,r-0.05,0.4,0.44,P+f*F+h,P+f*F+h+0.22,cmul(C.madera,0.75+R()*0.4));}
    // pilares blancos del acceso abierto de dos pisos, con su viga
    if(ab){for(const t of [ab[0]+0.1,(ab[0]+ab[1])/2,ab[1]-0.5]){const t2=clamp(t,t0,t1-0.5);X("conc",t2,t2+0.5,0.05,0.55,P,P+2*F-0.3,C.horm);orCol(t2,Math.min(c+e*0.05,c+e*0.55),t2+0.5,Math.max(c+e*0.05,c+e*0.55),P,P+2*F-0.3);}X("conc",ab[0],ab[1],0.05,0.6,P+F-0.1,P+F+0.35,C.horm);}}
  // equipos en el techo
  for(let i=0;i<Math.round(W/9);i++)orBC("met",2+i*8.6,L*0.35,4.2+i*8.6,L*0.35+1.6,T-0.1,T+1.3,cmul(BC.metal,0.75+R()*0.3));}
/* ---- patio: puentes, escalas de fierro, pilares y lo que cayó del techo ---- */
function inPatio(){const R=aRand(6002),{P,F}=IN,C=INC,b0=14.9,b1=37.6;
  for(let q=0;q<2;q++){const [a0,a1]=IN_PU[q],c0=q?15.3:b0;
    for(let f=1;f<4;f++){const y=P+f*F,c1=f===3&&q===0?22:f===2&&q===1?c0+8:b1;orBC("conc",a0,c0,a1,c1,y-0.2,y,cmul(C.hormO,1.05));for(const a of [a0,a1-0.14])orB("met",a,c0,a+0.14,c1,y-0.55,y-0.2,C.fierro);
      const sub=q?[23,25.6]:[26,28.6];for(const a of [a0+0.05,a1-0.05]){const L=[[c0,c1]],V=f===1&&a>a0+1?ivMinus(L,sub[0],sub[1]):L;for(const [u,v] of V){if(v-u<0.3)continue;aseg("met",[a,y+1.05,u],[a,y+1.05,v],0.05,C.fierro);aseg("met",[a,y+0.55,u],[a,y+0.55,v],0.03,C.fierro);const n=Math.max(1,Math.round((v-u)/1.8));for(let i=0;i<=n;i++)aseg("met",[a,y,lerp(u,v,i/n)],[a,y+1.05,lerp(u,v,i/n)],0.04,C.fierro);orCol(a-0.04,u,a+0.04,v,y,y+1.05);}}
      if(c1<b1-1)for(let i=0;i<5;i++)aseg("met",[a0+0.3+i*0.6,y-0.1,c1],[a0+0.2+i*0.6+R()*0.3,y-0.5-R()*0.8,c1+0.6+R()*0.6],0.03,C3(0x6a4632));}
    // escala del patio al segundo piso, al oriente del puente
    const N=22,h=F/N,t=0.42,s0=q?23.1:26.1,s1=q?25.5:28.5;for(let i=0;i<N-1;i++){const y=P+F-h*(i+1),a=a1+t*i;orBC("met",a,s0,a+t+0.03,s1,y-0.06,y,cmul(C.fierro,1.1));if(y-P>0.5)orCol(a,s0,a+t,s1,y-0.4,y-0.06);}
    const aL=a1+t*(N-1);for(const b of [s0,s1]){lq("met",[a1,P+F-0.5,b],[aL,P-0.02,b],[aL,P+0.3,b],[a1,P+F-0.1,b],C.fierro);aseg("met",[a1,P+F+0.95,b],[aL,P+1.05,b],0.05,C.fierro);for(let i=0;i<=5;i++)aseg("met",[lerp(a1,aL,i/5),lerp(P+F,P+0.1,i/5)-0.1,b],[lerp(a1,aL,i/5),lerp(P+F,P+0.1,i/5)+0.95,b],0.035,C.fierro);}
    // la de arriba quedó cortada: cuelga el primer tramo
    for(let i=0;i<9;i++){const y=P+F+h*(i+1),a=a0-t*(i+1);orB("met",a,s0+0.2,a+t,s0+1.8,y-0.06,y,C.fierro);orCol(a,s0+0.2,a+t,s0+1.8,y-0.3,y);}}
  for(const a of [6,30,52,72,96,112])for(const b of [17.2,35.4]){if(a===52&&b>30)continue;acylL("stuc",a,P,b,0.17,IN.TV-P-0.9,10,C.fierro,false);orCol(a-0.16,b-0.16,a+0.16,b+0.16,P,IN.TV-0.9);for(const [u,v] of [[-2,-1.2],[2,-1.2],[-2,1.2],[2,1.2]])aseg("met",[a,IN.TV-3.4,b],[a+u,IN.TV-0.85,b+v],0.12,C.fierro);}
  // el paño del techo que se vino abajo, entre a 50 y 66
  orEscombro(58,26,6,5,P,1.5,90,R,[0x8a8880,0x6f726c,0x5a6a66]);for(let i=0;i<7;i++){const a=53+i*1.6;aseg("met",[a,P+0.2+R()*0.6,20+R()*3],[a+R()*3-1,P+0.8+R()*2.6,28+R()*5],0.16,C.fierro);}
  for(let i=0;i<60;i++){const a=48+R()*20,b=18+R()*17,g=R()*6.28,l=0.2+R()*0.5,y=P+0.012+i%9*0.001;lq("glass",[a,y,b],[a+Math.cos(g)*l,y,b+Math.sin(g)*l],[a+Math.cos(g+0.7)*l,y,b+Math.sin(g+0.7)*l],[a+Math.cos(g+0.7)*l*0.5,y,b+Math.sin(g+0.7)*l*0.5],C.verde);}
  // jardineras y bancas largas
  for(const [a,b,w] of [[34,19,7],[34,33.5,7],[92,19.5,8],[92,33.5,8],[10,33,6]]){orBC("conc",a,b,a+w,b+1.5,P,P+0.5,cmul(C.horm,0.95));orPlano("conc",a+0.15,b+0.15,a+w-0.15,b+1.35,P+0.503,true,C3(0x4a3d2c));for(let i=0;i<w;i+=1.1){const p=inW(a+0.6+i,b+0.75);if(R()<0.75)pzMata(p[0],P+0.5,p[1],0.8+R()*0.5,0.5+R()*0.7,R()<0.5?0x8a8252:0x6a7a48);}}
  for(const [a,b,g] of [[40,24,0.2],[70,20,-0.3],[76,33,0.1],[104,26,0.05]])orEn(a,b,g,P,()=>{orB("wood",0,0,2,0.45,P+0.4,P+0.46,BC.madera);for(const u of [0.15,1.75])orB("conc",u,0.05,u+0.1,0.4,P,P+0.4,C.hormO);orCol(0,0,2,0.45,P,P+0.46);});
  orPapeles(2,16,48,37,P,90,R);orPapeles(68,16,116,37,P,60,R);}
/* ---- el techo verde ---- */
function inTecho(){const R=aRand(6003),V=IN.TV,C=INC,A0=-6,A1=122,B0=13.6,B1=38.8,hoyo=(a,b)=>Math.hypot((a-58)/9,(b-26)/8)<1;
  const na=32,nb=6,wa=(A1-A0)/na,wb=(B1-B0)/nb;
  for(let i=0;i<na;i++)for(let j=0;j<nb;j++){const a=A0+wa*i,b=B0+wb*j;if(hoyo(a+wa/2,b+wb/2)||R()<0.1)continue;const y=V+0.06,k=cmul(C.verde,0.8+R()*0.4);lq("glass",[a+0.05,y,b+wb-0.05],[a+wa-0.05,y,b+wb-0.05],[a+wa-0.05,y,b+0.05],[a+0.05,y,b+0.05],k);lq("glass",[a+0.05,y+0.03,b+wb-0.05],[a+wa-0.05,y+0.03,b+wb-0.05],[a+wa-0.05,y+0.03,b+0.05],[a+0.05,y+0.03,b+0.05],k);}
  for(let i=0;i<=16;i++){const a=A0+(A1-A0)*i/16,roto=a>50&&a<66,S=roto?[[B0,19],[33,B1]]:[[B0,B1]];for(const [u,v] of S){orB("stuc",a-0.09,u,a+0.09,v,V-0.14,V,C.fierro);orB("stuc",a-0.07,u,a+0.07,v,V-0.95,V-0.83,C.fierro);const n=Math.max(1,Math.round((v-u)/2.1));for(let j=0;j<n;j++){const p=lerp(u,v,j/n),q=lerp(u,v,(j+1)/n);aseg("met",[a,j%2?V-0.1:V-0.88,p],[a,j%2?V-0.88:V-0.1,q],0.08,C.fierro);}}
    if(roto)for(const [b,e] of [[19,1],[33,-1]])aseg("met",[a,V-0.5,b],[a+0.4,V-2.2-R()*2,b+e*(1+R()*1.5)],0.12,C.fierro);}
  for(let j=0;j<=nb;j++){const b=B0+wb*j;for(const [u,v] of j>0&&j<nb?[[A0,50],[66,A1]]:[[A0,A1]])orB("stuc",u,b-0.05,v,b+0.05,V-0.02,V+0.1,C.marco);}
  for(const [b,e] of [[B0,-1],[B1,1]])orB("stuc",A0,Math.min(b,b+e*0.12),A1,Math.max(b,b+e*0.12),V-0.25,V+0.16,C.fierro);for(const a of [A0,A1-0.12])orB("stuc",a,B0,a+0.12,B1,V-0.25,V+0.16,C.fierro);
  // apoyos sobre los techos de los bloques
  for(const a of [4,20,48,64,80,96,106])aseg("met",[a,IN.T-0.1,12.6],[a,V-0.2,14.2],0.16,C.fierro);for(const a of [4,20,36,72,88,104])aseg("met",[a,IN.T-0.1,40.4],[a,V-0.2,38.4],0.16,C.fierro);}
