/* Metrorunners · js/mundo/maipu-piscina-sur.js — el desnivel al sur de la Piscina Municipal (Maipú real): talud con plantas, muro bajo de piedra con
   baranda, escalera de dos tramos junto al anexo de la biblioteca y gradería que mira al parque. El parque, Rapa Nui y el anexo quedan abajo.
   Fuentes (dic. 2026): Street View de julio de 2025, satélite y OpenStreetMap. Los 3 m son una estimación por los peldaños que se ven.
   La gradería del poniente queda frente a las canchas de tenis, que aquí siguen a nivel: no se incluye. Script clásico. */
"use strict";
const PSU={Y:0.15,B:-2.85,E:[187.2,190.8],G:[129,153],piedra:[0x7c7466,0x8c8272,0x6a6458,0x988c78,0x7a6c5a],verde:C3(0x3f6a4c)};
// alto del terreno: borde en z -230, talud hasta el muro de piedra y fondo parejo; al sur vuelve a nivel en rampa (Rapa Nui, a media altura)
function psAlto(x,z){const T=(P,v)=>{if(v<=P[0][0])return P[0][1];for(let i=0;i+1<P.length;i++)if(v<=P[i+1][0])return lerp(P[i][1],P[i+1][1],(v-P[i][0])/(P[i+1][0]-P[i][0]));return P[P.length-1][1];};
  const n=T([[-230,0],[-226,-2.3],[-225,-3]],z),o=T([[-205,-3],[-189,-0.9],[-170,-0.9],[-166,0]],z),e=T([[-191,-3],[-178,0]],z),k=Math.max(0,Math.min(1,(x-140)/10));
  let y=Math.max(n,lerp(o,e,k));if(x>=197&&x<=202&&z>=-187&&z<=-179)y=-1.15; // el cobertizo de zinc, en su plano
  return Math.max(y,-(x-116)*0.333,x>=208?0:-9);}
/* ---- a nivel, antes de hundir: senda de abajo y plantas del talud ---- */
function psSuelo(){const Y=PSU.Y,R=aRand(2951),T=(P,h,c,m)=>pzPiso(m||"G",P,Y+h,c);
  T([[118,-230],[129,-230],[129,-225],[118,-225]],0.012,0x55603a);T([[153,-230],[186.8,-230],[186.8,-225],[153,-225]],0.012,0x55603a);T([[191.2,-230],[207,-230],[207,-225],[191.2,-225]],0.012,0x55603a);
  T([[121,-224.4],[207,-224.4],[207,-221.8],[121,-221.8]],0.016,0xa09a8c,"PZ_HOR");T([[187,-221.8],[190.6,-221.8],[188.4,-213],[185.4,-213]],0.016,0xa09a8c,"PZ_HOR");T([[185.4,-213],[188.4,-213],[186,-204],[183,-204]],0.014,RN.tierra);
  T([[121,-221.8],[186.9,-221.8],[185.2,-213.1],[121,-213.1]],0.008,RN.pasto);T([[190.5,-221.8],[207,-221.8],[207,-216.8],[189.2,-216.8]],0.008,RN.pasto);
  for(const [x0,x1] of [[119,128.6],[153.6,186.4],[191.6,206.4]]){const n=Math.round((x1-x0)*2.4);for(let i=0;i<n;i++)pzMata(x0+R()*(x1-x0),Y+0.02,-229.6+R()*3.4,0.6+R()*0.9,0.3+R()*0.7,[0x96a474,0xb8a878,0x7e9460][i%3]);}
  let s=2960;for(const [x,z,h,t] of [[158.6,-228,6,1],[169.4,-227.6,7,0],[180.8,-228.2,6,1],[199,-227.8,6,2],[124.4,-218.6,9,1],[163.6,-218.4,9,0],[176.4,-217.8,8,1]])pzArbol(x,z,h,t,Y,s++);}
/* ---- a su altura final, después de hundir ---- */
function psMurete(x0,x1,P,g){const K=C3(0xc9c6bc),B=PSU.B-0.3; // perfil P: [[z,y]…] hacia el sur
  for(let i=0;i+1<P.length;i++){const [a,p]=P[i],[b,q]=P[i+1],m=lerp(p,q,0.5);lq("stuc",[x0,B,a],[x0,B,b],[x0,q,b],[x0,p,a],K);lq("stuc",[x1,B,b],[x1,B,a],[x1,p,a],[x1,q,b],K);lq("conc",[x0-0.03,q+0.04,b],[x1+0.03,q+0.04,b],[x1+0.03,p+0.04,a],[x0-0.03,p+0.04,a],BC.gris);
    for(const [x,e] of [[x0-0.03,-1],[x1+0.03,1]]){const A=[x,p-0.03,a],D=[x,p+0.04,a],C=[x,q+0.04,b],E=[x,q-0.03,b];if(e<0)lq("conc",A,E,C,D,BC.gris);else lq("conc",E,A,D,C,BC.gris);}
    const n=Math.max(1,Math.ceil((b-a)/0.5));for(let j=0;j<n;j++)orCol(x0,a+(b-a)*j/n,x1,a+(b-a)*(j+1)/n,B,lerp(p,q,(j+0.5)/n)+0.06);if(i===P.length-2)orCara("stuc","s",b,x0,x1,B,q,K);}
  if(g)for(const h of [0.55,0.95])for(let i=0;i+1<P.length;i++)aseg("met",[g,P[i][1]+h,P[i][0]],[g,P[i+1][1]+h,P[i+1][0]],h>0.9?0.05:0.03,PSU.verde);if(g)for(let i=0;i<P.length;i++)aseg("met",[g,P[i][1],P[i][0]],[g,P[i][1]+0.95,P[i][0]],0.045,PSU.verde);}
function psEscalera(){const [x0,x1]=PSU.E,N=18,h=3/N,t=0.32;let z=-230;const P=[[-230.4,PSU.Y+0.4]];
  for(let k=1;k<N;k++){const y=PSU.Y-h*k,l=k===9?1.5:t,c=cmul(BC.gris,0.86+(k*7%5)*0.04);orB("conc",x0,z,x1,z+l,PSU.B-0.3,y,c,8|32);orB("goma",x0+0.05,z+l-0.05,x1-0.05,z+l,y,y+0.006,C3(0x3a3c3e),8);addBox((x0+x1)/2,PSU.B-0.3,z+l/2,x1-x0,y-PSU.B+0.3,l,"f");
    if(k===8||k===9||k===17)P.push([z+l,y+0.4]);z+=l;}
  psMurete(x0-0.3,x0,P,x0-0.15);psMurete(x1,x1+0.3,P);}
function psGradas(R){const [x0,x1]=PSU.G,h=3/7,C=[C3(0x9c978a),C3(0x8d887c)];
  for(let k=0;k<7;k++){const y=PSU.Y-h*k,z=-230+0.8*k,n=8,w=(x1-x0)/n;for(let i=0;i<n;i++){const roto=k>1&&R()<0.07;orB("conc",x0+w*i,z,x0+w*(i+1),z+0.8,PSU.B-0.3,y-(roto?0.12:0),cmul(C[k%2],0.86+R()*0.22),8|32);if(!roto&&R()<0.8)orB("wood",x0+w*i+0.06,z+0.4,x0+w*(i+1)-0.06,z+0.72,y,y+0.035,cmul(C3(0x6c5a3e),0.8+R()*0.4),8);}
    addBox((x0+x1)/2,PSU.B-0.3,z+0.4,x1-x0,y-PSU.B+0.3,0.8,"f");}
  // gradas chicas para subir por el medio
  for(let k=1;k<7;k++){const y=PSU.Y-h*k,z=-230+0.8*k;orB("conc",140.2,z,141.8,z+0.36,y,y+h/2,BC.gris,8|32);addBox(141,y,z+0.18,1.6,h/2,0.36,"f");}orB("conc",140.2,-224.4,141.8,-224.04,PSU.B,PSU.B+h/2,BC.gris,8|32);addBox(141,PSU.B,-224.22,1.6,h/2,0.36,"f");
  // muro pintado de atrás: manchas de color desteñidas, sin letras, con un boquete
  for(const [a,b] of [[130,139.6],[142.4,152]]){orBC("stuc",a,-230.75,b,-230.5,PSU.Y,PSU.Y+2.1,C3(0xb8b2a2));orB("conc",a-0.05,-230.8,b+0.05,-230.45,PSU.Y+2.1,PSU.Y+2.18,BC.gris);
    const F=[0x2f6a78,0xb8772e,0x9c3a30,0x4c7a44,0x5a4a7c];for(const [s,c] of [["s",-230.49],["n",-230.76]])for(let i=0;i<11;i++){const u=a+0.2+R()*(b-a-2),w=0.7+R()*1.1,v=PSU.Y+0.1+R()*1,q=0.4+R()*0.6,d=c+(s==="s"?1:-1)*i*0.0015;orCara("pint",s,d,u,u+w,v,v+q,cmul(C3(F[i%5]),0.7+R()*0.4));}}}
function psMuroPiedra(x0,x1,R){const z0=-225.75,z1=-225.25,T=-1.98;orB("tierra",x0,-226.2,x1,z0,-2.9,-2.1,C3(0x4c4030),8);
  orB("conc",x0,z0,x1,z1-0.05,-3.1,T-0.05,C3(0x5c564a),8);for(let f=0;f<3;f++){let x=x0;while(x<x1-0.05){const w=Math.min(x1-x,0.35+R()*0.5),y=-3.08+f*0.35,e=R()*0.05;orB("conc",x+0.015,z1-0.06,x+w-0.015,z1-0.04+e,y+0.015,y+0.335,cmul(C3(PSU.piedra[R()*5|0]),0.8+R()*0.3),32);x+=w;}}
  orB("conc",x0,z0-0.04,x1,z1+0.06,T-0.06,T,BC.gris);orCol(x0,z0,x1,z1,-3.1,T);
  const n=Math.max(1,Math.round((x1-x0)/3)),w=(x1-x0)/n;for(let i=0;i<n;i++)if(R()>0.14)orBaranda(x0+w*i,-225.5,x0+w*(i+1),-225.5,T,PSU.verde);}
// borde de arriba y contención del oriente, contra los galpones
function psBordes(R){const b=(x0,x1)=>{const n=Math.round((x1-x0)/3),w=(x1-x0)/n;for(let i=0;i<n;i++)if(R()>0.1)orBaranda(x0+w*i,-230.15,x0+w*(i+1),-230.15,PSU.Y,PSU.verde);};b(118,129);b(153,186.9);b(191.1,207);
  for(let z=-230;z<-178;z+=2){const y=Math.min(relEn(206.9,z),relEn(206.9,Math.min(-178,z+2)))+PSU.Y;orBC("conc",206.95,z,208.05,z+1.98,y-0.5,PSU.Y+0.12,cmul(C3(0x8c877a),0.85+R()*0.22),8);}
  for(let z=-230;z<-182;z+=3)if(R()>0.12)orBaranda(207.8,z,207.8,z+3,PSU.Y+0.12,C3(0x77786f));}
function piscinaSurConstruir(){const R=aRand(2952);orFr(0,0,0);AS=ASTAT;ACH="@piscinasur";ACM=[1,1,1];AIN=null;AGR=0;ACELL=-1;
  psEscalera();psGradas(R);psMuroPiedra(125.4,129,R);psMuroPiedra(153,186.9,R);psMuroPiedra(191.1,206.95,R);psBordes(R);orPapeles(130,-224,186,-221,PSU.B+0.02,18,R);orEscombro(150.6,-223.4,1,0.9,PSU.B,0.5,12,R);
  ACELL=-1;AS=null;ACH="";pyFr();
  CONFIG.botin.cajas.push({id:"real-graderia",rotulo:"GRADERÍA",x:134.5,y:PSU.B,z:-223.6,tabla:"civilian",da:{}});}
/* ---- orden de los desniveles (lo llama maipu-ensamblado.js cuando ya está todo lo demás) ---- */
function desnivelesConstruir(){if(!CONFIG.relieve)return;relZona("piscina",[114,116,119,122,125,131,140,150,196,197,202,203,207,208],[-230,-226,-225,-205,-197,-191,-188,-187,-179,-178,-170,-166,-164],psAlto);psSuelo();mercadoSubHuecos();relAplicar();piscinaSurConstruir();mercadoSubConstruir();}
