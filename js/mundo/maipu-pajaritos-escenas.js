/* Metrorunners · js/mundo/maipu-pajaritos-escenas.js — qué pasó en cada piso de la torre médica: una escena y una luz propias por piso, para reconocerlo de un vistazo
   y que la subida cuente algo. No agrega recintos (la planta sigue siendo la de maipu-pajaritos-torre.js): son cosas que la gente dejó o que hizo el incendio.
     1 la última defensa, baliza roja · 2 el monitor que sigue prendido y el rastro hasta el ascensor · 3 la losa caída con camas de arriba y luz de noche
     4 donde partió el fuego: los balones de oxígeno, brasas · 5 el refugio del personal, velas · 6 el nido de las polillas, sin luz
   Las llama ptDetalle al terminar cada piso. Ejes reales: e = este, n = norte (m). Script clásico: el orden de carga de index.html importa. */
"use strict";
// recuadros que ptQuemado deja sin escombro para la escena: [e0, n0, e1, n1]
const PT_ESCENA_Z={1:[[-58.6,-57.6,-54.6,-44]],3:[[-65.8,-59.9,-60.2,-54.4]],4:[[-56.6,-44.6,-49.4,-38]]};
const PT_SANGRE=()=>C3(0x3a0f0c);
// cama o camilla volcada de costado, largo a lo largo de n; sirve de parapeto
function ptVolcada(e,n,y,col){pyB("met",e,n,e+0.05,n+1.9,y+0.04,y+0.72,PJC.zinc);pyB("cuero",e+0.05,n+0.04,e+0.16,n+1.86,y+0.06,y+0.7,col);for(const a of [0.2,1.6])for(const h of [0.12,0.58])pyB("met",e-0.5,n+a,e,n+a+0.04,y+h,y+h+0.04,PJC.zinc);pyCol(e-0.05,n,e+0.18,n+1.9,y,y+0.75);}
function ptSacos(e,n,y,R,filas){const c=C3(0x7a6c50);for(let f=0;f<filas;f++)for(let i=0;i<4-f%2;i++)pyB("fab",e+R()*0.05,n+i*0.48+(f%2)*0.24,e+0.34,n+i*0.48+0.46+(f%2)*0.24,y+f*0.19,y+f*0.19+0.2,cmul(c,0.8+R()*0.35));pyCol(e,n,e+0.36,n+1.92,y,y+filas*0.19);}
function ptColchon(e,n,y,R,manta){pyB("fab",e,n,e+0.82,n+1.9,y+0.005,y+0.15,C3(0xb0a890));pyB("fab",e+0.12,n+1.5,e+0.7,n+1.84,y+0.15,y+0.25,PJC.blanco);pyB("fab",e-0.02,n+0.05,e+0.84,n+1.15+R()*0.3,y+0.15,y+0.18+R()*0.04,C3(manta));}
function ptVela(e,n,y,R){const h=0.06+R()*0.1;acylL("lac",pyX(e),y,pyZ(n),0.028,h,7,C3(0xd8ceb0),true);pyB("lamp",e-0.008,n-0.008,e+0.008,n+0.008,y+h,y+h+0.035,C3(0xffc060));}
function ptBalon(e,n,y,caido,g){const c=C3(0x2c5a3c),q=C3(0x24211e);if(!caido){acylL("lac",pyX(e),y,pyZ(n),0.115,1.25,12,g?q:c,true);acylL("met",pyX(e),y+1.25,pyZ(n),0.04,0.14,8,PJC.zinc,true);pyCol(e-0.1,n-0.1,e+0.1,n+0.1,y,y+1.35);return;}
  const d=[Math.cos(g),Math.sin(g)];aseg("lac",pyP3(e,y+0.12,n),pyP3(e+d[0]*1.25,y+0.12,n+d[1]*1.25),0.2,q);aseg("met",pyP3(e+d[0]*1.25,y+0.12,n+d[1]*1.25),pyP3(e+d[0]*1.4,y+0.12,n+d[1]*1.4),0.07,PJC.zinc);}
const PT_ESCENA={
  1(y,R){ // se parapetaron de cara al pasillo y dejaron un paso al medio
    ptVolcada(-57.2,-57.2,y,ptAzul());ptVolcada(-57.3,-47.2,y,ptAzul());ptSacos(-57.1,-55.1,y,R,4);ptSacos(-57.15,-49.4,y,R,3);
    for(let i=0;i<34;i++){const e=-56.8+R()*1.7,n=-56.5+R()*11;pyB("cromo",e,n,e+0.03,n+0.012,y+0.006,y+0.018,C3(0xb08a3a));} // casquillos
    ptColchon(-55.7,-46.3,y,R,0x4a5a4a);pyB("plas",-56,-54.2,-55.3,-53.8,y,y+0.36,C3(0x4a5238));pyCol(-56,-54.2,-55.3,-53.8,y,y+0.36);
    pyB("met",-55.15,-45.1,-55.05,-45,y,y+1.5,PJC.oscuro);pyB("lamp",-55.19,-45.14,-55.01,-44.96,y+1.5,y+1.62,C3(0xff4a34));alit(0xff5a40,pyX(-55.1),y+1.7,pyZ(-45.05),0.5);
  },
  2(y,R){ // un monitor con batería propia y lo que arrastraron por el pasillo hacia el ascensor
    pyB("met",-56.4,-57,-55.9,-56.5,y+0.08,y+0.9,PJC.zinc);pyB("lac",-56.42,-57.02,-55.88,-56.48,y+0.9,y+1.3,C3(0xc8ccc8));pyB("lamp",-56.37,-56.48,-55.93,-56.475,y+0.96,y+1.24,C3(0x0c2a1c));
    for(let i=0;i<9;i++){const h=i===4?0.11:i===5?-0.05:0;pyB("lamp",-56.35+i*0.045,-56.475,-56.31+i*0.045,-56.47,y+1.08+Math.min(0,h),y+1.095+Math.max(0,h),C3(0x6affb0));}
    pyCol(-56.42,-57.02,-55.88,-56.48,y,y+1.3);alit(0x7affc0,pyX(-56.15),y+1.15,pyZ(-55.9),0.4);
    for(let i=0;i<26;i++){const n=-61.5+i*0.4,e=-59.7+Math.sin(i*0.5)*0.15;pyPlano("dark",e,n,e+0.28+R()*0.16,n+0.42,y+0.0135,true,cmul(PT_SANGRE(),0.8+R()*0.4));}
    for(let i=0;i<17;i++){const e=-59.5+i*0.42;pyPlano("dark",e,-51.05+Math.sin(i)*0.08,e+0.44,-50.75+R()*0.12,y+0.0137,true,cmul(PT_SANGRE(),0.8+R()*0.4));}
    for(const [e,n] of [[-59.15,-44.5],[-59.1,-56.9]]){acylL("met",pyX(e),y,pyZ(n),0.16,0.04,10,PJC.zinc,true);aseg("met",pyP3(e,y,n),pyP3(e,y+1.75,n),0.025,PJC.zinc);pyB("plas",e-0.05,n-0.12,e+0.05,n-0.06,y+1.4,y+1.68,C3(0xc8d4d0));}
  },
  3(y,R){ // bajo el hoyo: dos camas del piso 4, fierros de la losa y cables; entra la claridad de la noche
    const yc=y+PT.CIELO;for(const [e,n,h] of [[-64.9,-59.3,0.5],[-62.6,-57.6,0.22]]){pyB("met",e,n,e+0.9,n+0.05,y,y+h+0.5,PJC.zinc);pyB("met",e,n+1.95,e+0.9,n+2,y,y+h*0.6+0.2,PJC.zinc);const q=[pyP3(e,y+h,n+0.05),pyP3(e+0.9,y+h,n+0.05),pyP3(e+0.9,y+0.08,n+1.95),pyP3(e,y+0.08,n+1.95)];lq("cuero",q[0],q[1],q[2],q[3],cmul(ptAzul(),0.6));lq("cuero",q[3],q[2],q[1],q[0],cmul(ptAzul(),0.4));pyCol(e,n,e+0.9,n+2,y,y+0.5);}
    for(let i=0;i<9;i++){const e=-65.4+R()*4.6,n=-60+R()*1.6,l=0.7+R()*1.4;aseg("met",pyP3(e,yc,n),pyP3(e+R()*0.3-0.15,yc-l,n+R()*0.3),0.02,i%3?C3(0x5a3a28):PJC.negro);}
    for(let i=0;i<5;i++){const e=-64.6+R()*3,n=-56.6+R()*1.5;pyPlano("porc",e,n,e+0.5+R()*0.6,n+0.4+R()*0.4,y+0.016+i*0.0003,true,C3(0x1c2226));} // agua
    alit(0x9ab8dc,pyX(-63.4),yc-0.4,pyZ(-59.6),0.55);
  },
  4(y,R){ // reventaron los balones de oxígeno: estrella de hollín y brasas que no se apagan
    const ce=-53,cn=-41.4;for(let i=0;i<16;i++){const a=i/16*6.283+R()*0.2,r=2+R()*1.5,w=0.13;lq("dark",pyP3(ce+Math.cos(a-w)*0.5,y+0.02+i*0.0002,cn+Math.sin(a-w)*0.5),pyP3(ce+Math.cos(a+w)*0.5,y+0.02+i*0.0002,cn+Math.sin(a+w)*0.5),pyP3(ce+Math.cos(a)*r,y+0.02+i*0.0002,cn+Math.sin(a)*r),pyP3(ce+Math.cos(a)*r,y+0.02+i*0.0002,cn+Math.sin(a)*r),C3(0x0c0b0a));}
    for(let i=0;i<5;i++)ptBalon(-50.2,-43.9+i*0.3,y,false,i>1);for(const [e,n,g] of [[-54.6,-43.2,0.7],[-52.2,-39.6,2.3],[-55.6,-40,-1.1]])ptBalon(e,n,y,true,g);
    pyB("met",-50.45,-44.1,-50.4,-42.4,y+0.8,y+0.85,PJC.oscuro);
    for(let i=0;i<30;i++){const a=R()*6.283,r=R()*0.75,e=ce+Math.cos(a)*r,n=cn+Math.sin(a)*r,s=0.05+R()*0.09;pyB(i%3?"dark":"lamp",e,n,e+s,n+s,y+0.02,y+0.04+R()*0.1,i%3?C3(0x15110e):C3(pk2(R,[0xff6a20,0xe04a14,0xffa040])));}
    alit(0xff7a34,pyX(ce),y+0.7,pyZ(cn),0.6);
  },
  5(y,R){ // el personal aguantó aquí: colchones, velas, agua y los días marcados en el muro
    ptColchon(-57.9,-40.2,y,R,0x6a3a34);ptColchon(-56.7,-40.1,y,R,0x3a4a6a);ptColchon(-55.5,-40.25,y,R,0x5a5a3a);
    pyB("wood",-54.1,-39.6,-53.3,-38.9,y,y+0.4,C3(0x8a6a44));pyCol(-54.1,-39.6,-53.3,-38.9,y,y+0.4);for(const [a,b] of [[-53.95,-39.4],[-53.5,-39.1],[-53.7,-39.45]])ptVela(a,b,y+0.4,R);for(const [a,b] of [[-57.1,-38],[-56.2,-37.9],[-54.8,-37.8]])ptVela(a,b,y,R);
    for(let i=0;i<7;i++){const e=-53.2+(i%4)*0.2,n=-37.6+(i>>2)*0.22;acylL("plas",pyX(e),y,pyZ(n),0.08,0.3,9,C3(0x8ab0c0),true);}
    for(let g=0;g<6;g++){const n=-40.8+g*0.5;for(let i=0;i<4;i++)pyB("dark",-52.235,n+i*0.07,-52.225,n+i*0.07+0.018,y+1.3,y+1.55,PJC.negro);if(g<5)lq("dark",pyP3(-52.24,y+1.34,n-0.05),pyP3(-52.24,y+1.37,n-0.05),pyP3(-52.24,y+1.53,n+0.28),pyP3(-52.24,y+1.5,n+0.28),PJC.negro);}
    alit(0xffb060,pyX(-54.6),y+0.8,pyZ(-38.6),0.6);
  },
  6(y,R){ // ceniza que cuelga como tela y conos bajo los focos muertos: ninguna luz prendida
    const yc=y+PT.CIELO,g=()=>cmul(C3(0x5c564d),0.6+R()*0.5);
    for(const [e0,n0,e1,n1,N] of [[-64.5,-36,-58.5,-24,13],[-56,-63.5,-48.5,-55.5,10]])for(let i=0;i<N;i++){const e=e0+R()*(e1-e0),n=n0+R()*(n1-n0),w=0.5+R()*0.9,l=0.7+R()*1.2,a=R()*6.283,dx=Math.cos(a)*w/2,dn=Math.sin(a)*w/2,c=g(),S=4; // paño con la punta comida
      for(let k=0;k<S;k++){const s0=k/S*2-1,s1=(k+1)/S*2-1,h=q=>l*(1-0.75*q*q)*(0.8+R()*0.2),A=pyP3(e+dx*s0,yc,n+dn*s0),B=pyP3(e+dx*s1,yc,n+dn*s1),D=pyP3(e+dx*s1*0.8,yc-h(s1),n+dn*s1*0.8),F=pyP3(e+dx*s0*0.8,yc-h(s0),n+dn*s0*0.8);lq("fab",A,B,D,F,c);}}
    for(const [e,n] of [[-59.8,-31],[-61.6,-26.5],[-52.4,-59.6]])for(let i=0;i<4;i++){const r=0.55-i*0.13;acylL("conc",pyX(e),y+i*0.07,pyZ(n),r,0.08,11,g(),true);}
  }
};
function ptEscena(k){const f=PT_ESCENA[k];if(!f)return;pyFr();PY=0;f(ptY(k),aRand(1700+k));}
