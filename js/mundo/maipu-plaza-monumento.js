/* Metrorunners · js/mundo/maipu-plaza-monumento.js — la plaza del monumento de piedra, entre Pajaritos, Monumento, Av. Maipú y General Ordóñez (Maipú real).
   Fuentes (dic. 2026): planta y senderos de OpenStreetMap, satélite y Street View de mayo de 2025 por sus cuatro calles.
   Desde Pajaritos se sube a una explanada y de ahí a la terraza de la pirámide; hacia el poniente el parque baja solo hasta la calle. En la realidad es la
   avenida la que va más abajo: aquí la calle es plana y se levanta la plaza. Estimado: los desniveles, el fondo del relieve de bronce y todo lo tirado.
   Coordenadas del mundo. Script clásico. */
"use strict";
LJ_SIN.push([-131,-13,-392,-307]);
const MM={Y:0.15,A:1.05,Z:-350,E:-16.5,PX:-70}; // A: alto de cada tramo de escala · E: muro de Pajaritos · PX: centro de la pirámide
const MMC={pasto:0x5a6a38,pasto2:0x68703c,tierra:0x9a8a6c,muro:C3(0xa8a49a),blanco:C3(0xc8c6be),piedra:0xa09c90,bronce:C3(0x3c4a42)};
if(typeof MAIPU_LEJOS!=="undefined"&&MAIPU_LEJOS.sendas)MAIPU_LEJOS.sendas=MAIPU_LEJOS.sendas.filter(([,P])=>{for(let i=0;i<P.length;i+=2)if(P[i]>-1290&&P[i]<-170&&P[i+1]>-3900&&P[i+1]<-3090)return false;return true;});
function mmH(x,z){const A=MM.A,d=Math.abs(z-MM.Z);if(x>MM.E||x<-129||d>38)return MM.Y;
  if(d<11){if(x>-58)return MM.Y+A;if(x>-62)return MM.Y+A+0.15*Math.ceil((-58-x)/4*7);if(x>-84)return MM.Y+2*A;}
  const w=x>-50?A:x>-64?A+A*rzS((-50-x)/14):x>-84?2*A:2*A*(1-rzS((-84-x)/42));return MM.Y+w*(1-rzS((d-13)/25));}
function monumentoConstruir(){mmSuelo();rzEn(mmMuros);rzEn(mmPiramide);rzEn(mmMuebles);mmVerde();}
const MM_SEND=[[[[-84,-352],[-104,-350.4],[-129,-349.4]],6],[[[-70,-339],[-70.2,-322],[-69.9,-310]],4],[[[-69.6,-361],[-70,-376],[-70.1,-389]],4],[[[-84,-357],[-106,-371],[-127,-389]],4],[[[-84,-343],[-104,-334],[-124,-311]],4],
  [[[-127,-388],[-127.4,-349.5],[-127,-311]],5],[[[-57,-362],[-57.4,-375.3],[-27,-375.6],[-18,-378]],3.4],[[[-57,-338],[-57.4,-324.6],[-27,-324.4],[-18,-322]],3.4],[[[-127,-390],[-70,-390],[-19,-389.6]],4],[[[-127,-309.6],[-70,-309.4],[-19,-309.6]],4]];
function mmSuelo(){const R=aRand(6801),Y=MM.Y,caja=(x0,x1,z0,z1,y1)=>addBox((x0+x1)/2,0,(z0+z1)/2,x1-x0,y1,z1-z0,"f"),q=(x0,x1,z0,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],h=(x,z)=>mmH(x,z)+0.02;
  pzFilas(-129,-16,-388,-312,1,(x,z)=>{if(x>-62&&x<-58&&Math.abs(z-MM.Z)<11)return null;const v=Math.round(mmH(Math.min(x,MM.E),z)*20)/20;return v<0.19?null:v;},(a,b,c,d,v)=>caja(a,Math.min(b,MM.E),c,d,v));
  pzMalla("G",q(-129,MM.E,-391,-361),h,MMC.pasto,3,MMC.pasto2);pzMalla("G",q(-129,MM.E,-339,-307.5),h,MMC.pasto,3,MMC.pasto2);pzMalla("G",q(-129,-84,-361,-339),h,MMC.pasto,3,MMC.pasto2);
  for(const [P,w] of MM_SEND)rzSenda(P,w,MMC.tierra,R,(x,z)=>{const d=z-MM.Z;return mmH(x,Math.abs(d)<11.01&&x>-84?MM.Z+Math.sign(d)*11.01:z);});
  // terraza de la pirámide, en tierra apisonada con parches, y la explanada de pastelones con franjas oscuras
  for(let i=0;i<6;i++)for(let j=0;j<6;j++)pzPiso("PZ_HOR",q(-84+i*3.667,-84+(i+1)*3.667,-361+j*3.667,-361+(j+1)*3.667),Y+2*MM.A+0.016,dimc(0x9c917c,0.9+R()*0.2));
  for(let i=0;i<10;i++)for(let j=0;j<5;j++){const x=-57.9+i*4.14,z=-361+j*4.4;pzPiso("PZ_HOR",q(x,x+3.7,z+0.2,z+4.2),Y+MM.A+0.016,dimc(0xa09c92,0.86+R()*0.2));pzPiso("PZ_HOR",q(x+3.7,x+4.14,z,z+4.4),Y+MM.A+0.016,0x605e58);pzPiso("PZ_HOR",q(x,x+3.7,z,z+0.2),Y+MM.A+0.016,0x605e58);pzPiso("PZ_HOR",q(x,x+3.7,z+4.2,z+4.4),Y+MM.A+0.016,0x605e58);}
  // paseo de Pajaritos: baldosa clara con franjas en diagonal
  for(let i=0;i<22;i++){const z=-391+i*3.8;pzPiso("PZ_HOR",q(MM.E+0.3,-6.6,z,z+3.74),Y+0.018,dimc(0xaaa69a,0.88+R()*0.16));}for(let i=0;i<6;i++){const z=-388+i*14;pzPiso("PZ_HOR",[[-13.2,z],[-12.4,z],[-6.8,z+6],[-7.6,z+6]],Y+0.026,0x67655f);}
  for(let i=0;i<30;i++){const x=-125+R()*106,z=-388+R()*76;if(x>-63&&Math.abs(z-MM.Z)<13)continue;pzMancha(R()<0.6?0:1,x,mmH(x,z)+0.075,z,0.8+R()*1.8,0.8+R()*1.6,R()*6,0x3a3226);}}
/* ---- escalas y muros de contención ---- */
function mmMuros(){const R=aRand(6802),Y=MM.Y,E=MM.E,M=MMC.muro,S=C3(0x8e877a);
  const sube=(z0,z1,h)=>{const n=Math.round(h/0.15);for(let i=0;i<n;i++)for(let z=z0;z<z1-0.1;z+=3){const a=E+0.45*(n-1-i);orBC("conc",a,z,a+0.45,Math.min(z+3,z1),0,Y+0.15*(i+1),cmul(S,0.85+R()*0.25));}};
  const alto=z=>mmH(E-0.1,z)-Y,LADO=[[-380.5,-376.5],[-324,-320]];sube(-359,-341,MM.A);for(const [a,b] of LADO)sube(a,b,Math.round(alto((a+b)/2)/0.15)*0.15);
  // muro de Pajaritos, con las alas blancas de la escala grande y maceteros arriba
  for(let z=-388;z<-312;z+=1.9){const z1=Math.min(z+1.9,-312),m=(z+z1)/2;if(m>-359.6&&m<-340.4||LADO.some(([a,b])=>m>a-0.5&&m<b+0.5))continue;orBC("conc",E-0.35,z,E,z1,0,Y+alto(m)+0.42,cmul(M,0.88+R()*0.2));if(R()<0.25)aseg("pint",[E+0.006,Y+0.5,z+0.4],[E+0.006,Y+0.3+alto(m)*0.7,z+1.3],0.05,C3([0x8a3a34,0x3a4a7a,0x3a3a3c][Math.floor(R()*3)]));}
  for(const z of [-359.4,-341])orBC("stuc",E-0.5,z,E+3.4,z+0.4,0,Y+MM.A+0.3,cmul(MMC.blanco,0.94));
  // escala de arriba, con dos bloques blancos que llevan los mástiles
  for(let i=0;i<7;i++)for(let z=-361;z<-339.1;z+=3.667)orBC("conc",-58-(i+1)*4/7,z,-58-i*4/7,z+3.667,0,Y+MM.A+0.15*(i+1),cmul(S,0.82+R()*0.28));
  for(const s of [-1,1]){const z=MM.Z+s*9.6;orBC("stuc",-59.6,z-0.9,-57.6,z+0.9,Y+MM.A,Y+3.2,MMC.blanco);acylL("met",-58.6,Y+3.2,z,0.09,9.6,10,BC.metal,true);orCol(-58.7,z-0.1,-58.5,z+0.1,Y+3.2,Y+9);aseg("pint",[-57.594,Y+1.8,z-0.5],[-57.594,Y+2.5,z+0.3],0.05,C3(0x9a3a44));}
  // bandera en jirones en el mástil sur
  const z=MM.Z+9.6,y=Y+11.2,pano=(a0,a1,y0,y1,c)=>{for(const g of [0,1]){const P=[[-58.5+a0,y0,z+0.1+a0*0.1],[-58.5+a1,y0-0.16,z+0.1+a1*0.34],[-58.5+a1,y1-0.12,z+0.1+a1*0.3],[-58.5+a0,y1,z+0.1+a0*0.1]];if(g)P.reverse();lq("fab",...P,C3(c));}};
  pano(0,0.7,y+0.6,y+1.2,0x2f4470);pano(0.7,1.6,y+0.62,y+1.1,0xb8b4aa);pano(0,0.9,y,y+0.6,0x8a3430);pano(0.9,1.3,y+0.2,y+0.6,0x8a3430);
  // muretes de los costados de la explanada: contienen el pasto que sube
  for(const s of [-1,1])for(let x=-62;x<E-0.5;x+=2.07){const x1=Math.min(x+2.07,E-0.35),h=mmH(x,MM.Z+s*11.4)+0.4,a=MM.Z+s*11;orBC("conc",x,Math.min(a,a+s*0.35),x1,Math.max(a,a+s*0.35),0,h,cmul(M,0.86+R()*0.22));}}
/* ---- la pirámide trunca de piedra ---- */
function mmPiramide(){const R=aRand(6803),cx=MM.PX,cz=MM.Z,Y=MM.Y+2*MM.A,G=C3(0xa8a294);
  const losa=(r,y0,y1,k)=>{orBC("conc",cx-r,cz-r,cx+r,cz+r,y0,y1,cmul(G,k));};
  for(let i=0;i<4;i++)losa(7.7-i*0.45,Y-0.05+i*0.16,Y+0.16*(i+1),0.82+R()*0.14);losa(5.5,Y+0.64,Y+1,0.95);losa(4.6,Y+1,Y+1.3,0.9);
  const b=Y+1.3,H=8.7,r0=4,r1=2.35,ra=h=>lerp(r0,r1,h/H);for(let i=0;i<6;i++){const r=ra(i*H/6);orCol(cx-r,cz-r,cx+r,cz+r,b+i*H/6,b+(i+1)*H/6);}
  // cara k: t a lo largo, h hacia arriba, p hacia afuera
  const cara=(k,t,h,p)=>{const r=ra(h)+p;return k===0?[cx+r,b+h,cz-t]:k===1?[cx-r,b+h,cz+t]:k===2?[cx+t,b+h,cz+r]:[cx-t,b+h,cz-r];};
  for(let k=0;k<4;k++){lq("stuc",cara(k,-r0,0,0),cara(k,r0,0,0),cara(k,r1,H,0),cara(k,-r1,H,0),C3(0x86827a)); // la mezcla
    const N=15,filas=[];for(let j=0;j<=N;j++){const n=8,L=[];for(let i=0;i<=n;i++)L.push([(i/n*2-1+(i&&i<n?(R()-0.5)*0.13+(j%2?0.06:-0.06):0)),clamp(j/N+(j&&j<N?(R()-0.5)*0.038:0),0,1)*H]);filas.push(L);}
    for(let j=0;j<N;j++)for(let i=0;i<8;i++){const P=[filas[j][i],filas[j][i+1],filas[j+1][i+1],filas[j+1][i]],m=[0,0];for(const q of P){m[0]+=q[0]/4;m[1]+=q[1]/4;}const c=cmul(C3(MMC.piedra),0.78+R()*0.42);lq("conc",...P.map(q=>{const u=m[0]+(q[0]-m[0])*0.93,h=m[1]+(q[1]-m[1])*0.92;return cara(k,u*ra(h),h,0.05);}),c);}}
  lq("conc",[cx-r1,b+H,cz+r1],[cx+r1,b+H,cz+r1],[cx+r1,b+H,cz-r1],[cx-r1,b+H,cz-r1],C3(0x9a958a));for(let k=0;k<4;k++){const p=[[-1,-1],[1,-1],[1,1],[-1,1]],u=p[k],v=p[(k+1)%4];lq("conc",[cx+v[0]*r1,b+H,cz+v[1]*r1],[cx+u[0]*r1,b+H,cz+u[1]*r1],[cx,b+H+0.4,cz],[cx,b+H+0.4,cz],C3(0xa49f92));}
  // un frontis con su plancha de bronce en cada cara
  for(let k=0;k<4;k++)orEn(cx,cz,[-Math.PI/2,Math.PI/2,0,Math.PI][k],0,()=>{const f=r0+0.16,K=c=>cmul(G,c),C=(a0,a1,y0,y1,s,c)=>orB("conc",a0,2.6,a1,f+s,b+y0,b+y1,K(c));
    C(-2.35,2.35,0,0.42,0.1,0.95);C(-2.2,-1.62,0.42,2.72,0,1.02);C(1.62,2.2,0.42,2.72,0,1.02);C(-1.62,1.62,0.42,0.62,0,0.98);C(-1.62,1.62,2.5,2.72,0,0.98);C(-2.6,2.6,2.72,3.02,0.22,1.04);C(-2.1,2.1,3.02,3.22,0.04,0.98);orCol(-2.35,2.6,2.35,f,b,b+3.02);
    lq("conc",[-2.1,b+3.22,f],[2.1,b+3.22,f],[1.5,b+3.62,3.3],[-1.5,b+3.62,3.3],K(1));
    const B=MMC.bronce,z=f-0.14;orB("met",-1.62,z-0.06,1.62,z,b+0.62,b+2.5,B);if(k===1){for(let i=0;i<8;i++)orB("met",-1.2,z,-1.2+1.6+R()*0.8,z+0.012,b+0.92+i*0.18,b+0.98+i*0.18,cmul(B,1.5));orB("met",-1.5,z,1.5,z+0.02,b+0.68,b+0.72,cmul(B,1.4));return;}
    // relieve: jinetes y tropa
    const h=b+0.74,fig=(a,e,c)=>{aseg("met",[a-0.08*e,h,z+0.02],[a,h+0.5*e,z+0.04],0.1*e,cmul(B,c));aseg("met",[a+0.12*e,h,z+0.02],[a,h+0.5*e,z+0.04],0.1*e,cmul(B,c));aseg("met",[a,h+0.46*e,z+0.04],[a+0.03,h+0.92*e,z+0.05],0.2*e,cmul(B,c));orEn(a+0.04,z+0.04,0,0,()=>RB("met",-0.08*e,h+0.95*e,-0.05,0.08*e,h+1.15*e,0.08,0.05,cmul(B,c*1.1)));aseg("met",[a+0.1,h+0.8*e,z+0.07],[a+0.45*e,h+(0.7+R()*0.5)*e,z+0.07],0.06,cmul(B,c));};
    const cab=(a,c)=>{aseg("met",[a-0.42,h+0.62,z+0.05],[a+0.34,h+0.66,z+0.05],0.3,cmul(B,c));aseg("met",[a+0.34,h+0.7,z+0.05],[a+0.62,h+1.08,z+0.06],0.18,cmul(B,c));aseg("met",[a+0.6,h+1.08,z+0.06],[a+0.8,h+0.96,z+0.06],0.12,cmul(B,c));for(const [p,q] of [[-0.4,-0.5],[-0.3,-0.2],[0.3,0.5],[0.36,0.22]])aseg("met",[a+p,h+0.55,z+0.04],[a+q,h,z+0.03],0.07,cmul(B,c));aseg("met",[a-0.05,h+0.8,z+0.06],[a,h+1.24,z+0.06],0.2,cmul(B,c*1.15));orEn(a,z+0.04,0,0,()=>RB("met",-0.08,h+1.26,-0.04,0.09,h+1.44,0.09,0.05,cmul(B,c*1.2)));};
    cab(k===0?-0.9:0.5,1.5);if(k!==0)cab(-0.7,1.35);for(let i=0;i<(k===0?5:3);i++)fig(k===0?0.15+i*0.3:-1.4+i*1.3,0.72+R()*0.2,1.2+R()*0.5);});
  // la caída de una esquina de piedras y restos de velas al pie
  orEscombro(cx+5.6,cz-5.4,1.3,1.1,Y+0.48,0.5,14,R);for(let i=0;i<9;i++)acylL("plas",cx+5+R()*0.35,Y+0.64,cz-1.6+i*0.4,0.04,0.1+R()*0.12,6,C3(0xc8c0aa),true);}
/* ---- bancas, postes, el toldo de feria y un refugio abandonado ---- */
function mmMuebles(){const R=aRand(6804),Y=MM.Y,y=mmH;
  for(const [x,z,g,r] of [[-92,-346.6,3.14,0],[-92,-355.4,0,1],[-112,-346,3.14,0],[-112,-353.8,0,0],[-74,-330,1.57,0],[-66,-371,-1.57,1],[-40,-327.2,3.14,0],[-40,-373,0,0],[-100,-312.6,3.14,1],[-50,-312.4,3.14,0],[-96,-387,0,0]])rzBanca(x,z,g,r,R,y(x,z)+0.02);
  for(const [x,z] of [[-24,-339.8],[-24,-360.2],[-50,-360.2],[-50,-339.8]])rzFarol(x,z,R,y(x,z));
  for(const [x,z] of [[-18.4,-368],[-18.4,-333],[-104,-355],[-104,-345],[-72.6,-384],[-72.6,-315]]){const h=y(x,z);acylL("met",x,h,z,0.08,8.4,8,BC.metal,false);orCol(x-0.08,z-0.08,x+0.08,z+0.08,h,h+7);for(const e of [-1,1]){aseg("met",[x,h+7.6,z],[x+e*0.7,h+8.7,z],0.06,BC.metal);aseg("met",[x+e*0.7,h+8.7,z],[x+e*1.5,h+9,z],0.06,BC.metal);orB("met",x+e*1.6-0.3,z-0.12,x+e*1.6+0.3,z+0.12,h+8.95,h+9.05,BC.grisO);}}
  // toldo azul de feria sobre la explanada, medio caído, con mesón y cajas
  const e=Y+MM.A,A=C3(0x2f5a9a);for(const [a,b,h] of [[-52,-343,2.3],[-49,-343,2.3],[-52,-340.4,2.3],[-49,-340.4,1.1]]){aseg("met",[a,e,b],[a,e+h,b],0.05,BC.metal);orCol(a-0.04,b-0.04,a+0.04,b+0.04,e,e+h);}
  {const P=[[-52.1,e+2.3,-340.3],[-48.9,e+1.1,-340.3],[-48.9,e+2.3,-343.1],[-52.1,e+2.3,-343.1]];lq("fab",...P,A);lq("fab",...[...P].reverse(),cmul(A,0.6));}orBC("plas",-51.6,-342.8,-49.6,-342.1,e+0.72,e+0.78,BC.blanco);for(const [a,b] of [[-51.5,-342.7],[-49.7,-342.7],[-51.5,-342.2],[-49.7,-342.2]])aseg("met",[a,e,b],[a,e+0.72,b],0.03,BC.metal);
  for(let i=0;i<4;i++)orEn(-51.4+i*0.5,-341.3+R()*0.3,R()*0.5,0,()=>orB("caj",0,0,0.4,0.32,e,e+0.26,C3(0x8a6c44)));
  // refugio al abrigo de la pirámide, por el poniente
  const t=Y+2*MM.A;for(const s of [1,-1]){const P=[[-81.4,t+0.02,-346.4+s*1.1],[-79,t+0.02,-346.4+s*1.1],[-79,t+1.35,-346.4],[-81.4,t+1.35,-346.4]];if(s<0)P.reverse();lq("fab",...P,cmul(C3(0x5a4a34),s>0?1:0.8));lq("fab",...[...P].reverse(),C3(0x2e281e));}for(const a of [-81.4,-79])aseg("wood",[a,t,-346.4],[a,t+1.42,-346.4],0.05,BC.madera);
  for(let i=0;i<8;i++){const a=i/8*6.2832;orEn(-80.4+Math.cos(a)*0.5,-350.2+Math.sin(a)*0.5,a,0,()=>orB("conc",-0.12,-0.1,0.12,0.1,t-0.02,t+0.15,C3(0x55524c)));}
  CONFIG.botin.cajas.push({id:"mon-feria",rotulo:"FERIA",x:-48.2,y:e,z:-345,tabla:"commercial",da:{}},{id:"mon-refugio",rotulo:"REFUGIO",x:-82,y:t,z:-343.6,tabla:"medical",da:{}});
  orPapeles(-56,-359,-18,-341,e+0.03,40,R);orPapeles(-83,-360,-62,-340,t+0.03,24,R);}
/* ---- árboles según las copas del satélite ---- */
function mmVerde(){const R=aRand(6805),lv=PZ_LEVE,y=(x,z)=>mmH(x,z)+0.004;let s=6810;PZ_LEVE=true;
  for(const [x,z,h,t] of [[-121,-377,8,0],[-116,-369,9,0],[-108.5,-382,8,1],[-99,-380,7,0],[-121,-345.5,8,0],[-115,-328,9,2],[-116,-318,8,0],[-105.5,-336,7,0],[-94,-325,8,0],[-81,-318.4,6,1],[-64,-325,7,0],[-61.2,-382,8,0],[-43.6,-383.4,8,2],[-48.4,-377.4,7,0],[-23,-388,8,0],[-35.6,-318,8,2],[-22,-314,7,0],[-30,-330.8,6,0],[-32,-369,6,1]])pzArbol(x,z,h,t,y(x,z),s++);
  for(let x=-122;x<-24;x+=12.3){pzArbol(x,-390.8,7+R()*2,x%3<-1?1:0,MM.Y+0.004,s++);if(Math.abs(x+72)>6)pzArbol(x+4,-309,6+R()*2,0,MM.Y+0.004,s++);}PZ_LEVE=lv;
  for(const [x,z,h] of [[-82.4,-325,15],[-100,-364,12],[-112.6,-359,12],[-113,-342.6,11],[-26,-372.6,14],[-90,-336,10]])pzConifera(x,z,h,y(x,z),s++);
  for(const [x,z,h] of [[-22,-363.8,9],[-22,-336,9],[-56,-364.4,8],[-55,-335.4,8],[-88,-364,10],[-88,-333,9],[-108,-356.4,10],[-64,-367,7]])pzPalma(x,z,h,y(x,z),s++);
  for(let i=0;i<150;i++){const x=-128+R()*110,z=-389+R()*78;if(x>-85&&Math.abs(z-MM.Z)<12)continue;const c=R();pzMata(x,y(x,z)+0.02,z,0.5+R()*1.1,0.25+R()*0.6,c<0.5?0x8a9a5c:c<0.8?0xb0a070:0xa8843a);}
  for(let z=-387;z<-313;z+=1.15)if((z<-361||z>-339)&&!(z>-381.4&&z<-375.6)&&!(z>-325&&z<-319))pzMata(MM.E-0.95,y(MM.E-1,z)+0.01,z,1+R()*0.5,0.6+R()*0.4,R()<0.4?0x9a9a4c:0x7c8f5c);}
