/* Metrorunners · js/mundo/maipu-ramirez.js — la Plaza Bombero Ramírez (Maipú real): la loma de pasto al norte de la Plaza Mayor, entre Pajaritos y la piscina.
   Fuentes (dic. 2026): planta y senderos de OpenStreetMap, satélite y once vistas de Street View (mayo y julio de 2025).
   Poniente a nivel de vereda, con paseo de baldosa rosada; al oriente el pasto sube a una terraza con otro paseo, cerrada por un muro hacia el
   estacionamiento de tierra. La altura de la loma es estimada. Al norte, el estacionamiento del edificio consistorial (maipu-consistorial.js), sin autos.
   Coordenadas del mundo. Script clásico. */
"use strict";
LJ_SIN.push([19,86,-382,-232.5]);
const RZ={Y:0.15,ALTO:1.7,E:83,ESC:[-271,-267.4],P:[28,63.3,-318,-298.3]}; // E: muro oriente · ESC: bajada reventada · P: estacionamiento, a nivel
const RZC={verde:C3(0x24523c),pasto:0x5a6a38,pasto2:0x606a39,tierra:0x8c7c62,rosa:0x8c6f66,muro:C3(0x9c9a92),liston:C3(0x6a4a30)};
const rzS=t=>{const u=clamp(t,0,1);return u*u*(3-2*u);};
const rzEnP=(x,z)=>x<RZ.P[1]&&z<RZ.P[3];
function rzH(x,z){return x>RZ.E||rzEnP(x,z)?RZ.Y:RZ.Y+RZ.ALTO*rzS((x-46)/22)*rzS((-236-z)/15)*(1-rzS((-300-z)/24));}
// senderos: puntos, ancho, color
const RZ_SEND=[
  [[[28.1,-254.6],[28.3,-290.1],[31.1,-292.3],[48.5,-292.2],[56.9,-292.3],[60.8,-290.7],[68.8,-287.4],[73.7,-285.2],[77.5,-269.6]],2.6,RZC.tierra],
  [[[77.5,-269.6],[74.5,-267.4],[66,-261.1],[60.4,-256.4],[54,-253.6],[45.8,-253.2],[33,-253.4]],2.6,RZC.tierra],
  [[[48.5,-292.2],[47.7,-284.1],[45.9,-255.2],[44,-243],[43,-234]],3,RZC.tierra],
  [[[77.3,-288.5],[70.5,-310.1],[71.9,-315.6],[75,-324]],2.4,RZC.rosa],
  [[[70.5,-310.1],[66.8,-306],[64.6,-299],[58.8,-295.4],[53.9,-292.6]],1.8,RZC.tierra],
  [[[74.5,-267.4],[78.5,-253.5],[79.6,-236]],2.4,RZC.rosa],[[[79.4,-324],[79.6,-296],[79.6,-268],[79.5,-250]],6.4,RZC.rosa]];
function rzEn(f){orFr(0,0,0);AS=ASTAT;ACH="@or9.2";ACM=[1,1,1];AIN=null;AGR=0;ACELL=-1;f();ACELL=-1;AS=null;ACH="";pyFr();}
function ramirezConstruir(){rzSuelo();rzEn(rzMuros);rzEn(rzMuebles);rzVerde();consistorialConstruir();}
/* ---- suelo ---- */
function rzSuelo(){const R=aRand(4001),Y=RZ.Y,caja=(x0,x1,z0,z1,y0,y1)=>addBox((x0+x1)/2,y0,(z0+z1)/2,x1-x0,y1-y0,z1-z0,"f");
  pzFilas(46,RZ.E,-324,-236,1,(x,z)=>{const h=Math.round(rzH(x,z)*20)/20;return h<0.19?null:h;},(a,b,c,d,h)=>caja(a,b,c,d,0,h));
  const h=d=>(x,z)=>rzH(x,z)+d,q=(x0,x1,z0,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
  pzMalla("G",q(33,46,-298.3,-233.5),Y+0.015,RZC.pasto,6,RZC.pasto2);pzMalla("G",q(46,RZ.E,-298.3,-233.5),h(0.015),RZC.pasto,2,RZC.pasto2);pzMalla("G",q(RZ.P[1],RZ.E,-324,-298.3),h(0.015),RZC.pasto,2,RZC.pasto2);
  for(const [P,w,c] of RZ_SEND)rzSenda(P,w,c,R);
  // paseo de Pajaritos: baldosa rosada con franjas grises; estacionamiento de asfalto con sus rayas
  for(let z=-396;z<-234;z+=6){pzPiso("PZ_HOR",q(20,32.8,z,z+5.6),Y+0.018,dimc(RZC.rosa,0.92+R()*0.16));pzPiso("PZ_HOR",q(20,32.8,z+5.6,z+6),Y+0.018,0x8a8a84);}
  const [p0,p1,p2,p3]=RZ.P;pzPiso("PZ_HOR",q(p0+5,p1-0.1,p2+6,p3-0.1),Y+0.02,0x4a4c4c);for(let x=p0+8;x<p1-1;x+=2.5)if(R()>0.12)pzPiso("PZ_HOR",q(x-0.06,x+0.06,p3-5.2,p3-0.4),Y+0.028,0xa8a698);
  pzPiso("PZ_HOR",q(57.2,63.2,-380,p2+6),Y+0.018,0x7e7c74);pzPiso("PZ_HOR",q(RZ.P[1],82.6,-380,-324),Y+0.016,dimc(RZC.rosa,0.95));
  for(let i=0;i<34;i++){const x=34+R()*47,z=-320+R()*84;if(rzEnP(x,z))continue;pzMancha(R()<0.6?0:1,x,rzH(x,z)+0.07,z,0.8+R()*1.6,0.8+R()*1.6,R()*6,0x3a3226);}}
function rzSenda(P,w,col,R,H=(x,z)=>rzH(Math.min(x,RZ.E),z)){for(let i=0;i+1<P.length;i++){const [a,b]=P[i],[c,d]=P[i+1],L=Math.hypot(c-a,d-b),u=(c-a)/L,v=(d-b)/L,n=Math.ceil((L+w*0.5)/1.5),m=w>5?4:w>2.5?2:1;
  for(let k=0;k<n;k++){const s=lerp(-w*0.25,L+w*0.25,k/n),t=lerp(-w*0.25,L+w*0.25,(k+1)/n),e=dimc(col,0.9+R()*0.16);for(let j=0;j<m;j++){const o=w*(j/m-0.5),r=w*((j+1)/m-0.5),p=(s,o)=>[a+u*s-v*o,b+v*s+u*o];pzPiso("PZ_HOR",[p(s,o),p(t,o),p(t,r),p(s,r)],(x,z)=>H(x,z)+0.045+i*0.0015,e);}}}}
/* ---- muros, barandas y la bajada reventada ---- */
function rzMuros(){const R=aRand(4002),Y=RZ.Y,M=RZC.muro,E=RZ.E,[p0,p1,p2,p3]=RZ.P;
  // muro oriente: contiene la terraza y sube medio metro como asiento; a trechos, malla con postes
  for(let z=-324;z<-236;z+=2){if(z>=RZ.ESC[0]-0.9&&z<RZ.ESC[1])continue;const h=rzH(E-0.1,z+1)+0.42;orBC("conc",E,z,E+0.35,z+2,0,h,cmul(M,0.88+R()*0.2));if(h>1&&R()>0.2){aseg("met",[E+0.18,h,z],[E+0.18,h+1.1,z],0.06,RZC.verde);for(const y of [0.1,0.4,0.7,1.05])aseg("met",[E+0.18,h+y,z],[E+0.18,h+y,z+2],0.02,RZC.verde);orCol(E+0.14,z,E+0.22,z+2,h,h+1.1);}}
  for(let i=0;i<4;i++){const y=Y+1.7-0.42*(i+1)+0.02;orBC("conc",E+i*0.7,RZ.ESC[0]+0.1+i*0.12,E+i*0.7+0.7,RZ.ESC[1]-0.2-i*0.1,0,y,cmul(M,0.75+R()*0.3));} // trozos del muro caído, sirven de peldaños
  // estacionamiento: murete con rayados y pretil hacia la loma
  const pret=(x0,z0,x1,z1)=>{const h=Math.max(rzH(x0+0.35,z1+0.3),rzH(x1+0.35,z1+0.3),rzH(x1+0.35,z0))+0.45;orBC("conc",x0,z0,x1,z1,0,h,cmul(M,0.9+R()*0.16));for(let k=0;k<4;k++)if(z1-z0<0.5&&R()<0.5){const x=x0+R()*(x1-x0-0.5),y=0.35+R()*(h-0.6);aseg("pint",[x,y,z0-0.004],[x+0.3*R()+0.1,y+0.18*R(),z0-0.004],0.02,C3(0x34383e));}};
  for(let x=p0+5;x<p1-0.1;x+=2.53)if(Math.abs(x-47)>2)pret(x,p3-0.15,Math.min(x+2.53,p1),p3+0.15);for(let z=p2;z<p3-0.2;z+=2.4)pret(p1-0.15,z,p1+0.15,Math.min(z+2.4,p3-0.15));
  // barrera del estacionamiento, quebrada, y conos
  orBC("met",33.4,-308.2,33.8,-307.8,Y,Y+1.05,C3(0xb08a24));aseg("wood",[33.6,Y+1,-308],[33.9,Y+0.25,-304.4],0.09,BC.blanco);for(const [x,z] of [[36,-306],[38.5,-309.4],[51,-303],[60,-309]])orEn(x,z,R()*3,0,()=>{acylL("plas",0,Y,0,0.15,0.45,10,C3(0xb4542a),true);orB("plas",-0.2,-0.2,0.2,0.2,Y,Y+0.03,BC.negro);});
  // jardinera larga del paseo, con su borde para sentarse
  for(const [z0,z1] of [[-290,-262],[-250.5,-238]]){orBC("conc",32.9,z0,33.2,z1,Y,Y+0.42,M);}
}
/* ---- faroles, bancas y restos ---- */
function rzFarol(x,z,R,y=rzH(x,z)){const V=RZC.verde;acylL("met",x,y,z,0.16,0.5,10,V,true);acylL("met",x,y+0.5,z,0.07,2.9,8,V,false);acylL("met",x,y+3.4,z,0.13,0.1,8,V,true);for(let i=0;i<4;i++){const a=i*1.5708+0.78;aseg("met",[x+Math.cos(a)*0.11,y+3.5,z+Math.sin(a)*0.11],[x+Math.cos(a)*0.19,y+4,z+Math.sin(a)*0.19],0.025,V);}if(R()>0.35)orB("glass",x-0.12,z-0.12,x+0.12,z+0.12,y+3.5,y+3.98,BC.vidrio);acylL("met",x,y+4,z,0.22,0.07,8,V,true);acylL("met",x,y+4.07,z,0.09,0.16,8,V,true);orCol(x-0.1,z-0.1,x+0.1,z+0.1,y,y+3.6);}
function rzBanca(x,z,g,rota,R,y=rzH(x,z)){orEn(x,z,g,0,()=>{for(const a of [-1,0.86])orBC("conc",a,-0.28,a+0.14,0.32,y-0.1,y+0.72,cmul(RZC.muro,0.95));for(let i=0;i<4;i++)if(!(rota&&i%2))aseg("wood",[-0.9,y+0.42,-0.2+i*0.14],[0.9,y+0.42-(rota&&i===2?0.3:0),-0.2+i*0.14],0.07,RZC.liston);for(let i=0;i<2;i++)aseg("wood",[-0.9,y+0.6+i*0.14,-0.26],[0.9,y+0.6+i*0.14,-0.26],0.06,RZC.liston);orCol(-1,-0.28,1,0.3,y,y+0.46);});}
function rzMuebles(){const R=aRand(4003),Y=RZ.Y;
  for(const [x,z] of [[71.5,-289.5],[76,-280],[76,-262],[76.2,-244],[75.8,-300],[30.6,-296],[30.6,-276],[30.6,-258],[30.6,-240],[30.6,-330],[30.6,-352],[30.6,-372]])rzFarol(x,z,R);
  for(const [x,z,g,r] of [[81.6,-292,-1.57,0],[81.6,-283,-1.57,1],[81.6,-258,-1.57,0],[76.4,-274,1.57,0],[76.2,-304,1.57,1],[50.5,-290.3,3.14,0],[43.2,-272,1.57,0],[57,-251.4,3.14,1],[66,-327,0.2,0],[72,-333,0.6,0]])rzBanca(x,z,g,r,R);
  // postes altos de dos brazos, como los de la vereda
  for(const [x,z] of [[37,-286],[38,-246],[60.6,-287.4]]){const y=rzH(x,z);acylL("met",x,y,z,0.08,8.4,8,BC.metal,false);orCol(x-0.08,z-0.08,x+0.08,z+0.08,y,y+7);for(const e of [-1,1]){aseg("met",[x,y+7.6,z],[x+e*0.7,y+8.7,z],0.06,BC.metal);aseg("met",[x+e*0.7,y+8.7,z],[x+e*1.5,y+9,z],0.06,BC.metal);orB("met",x+e*1.6-0.3,z-0.12,x+e*1.6+0.3,z+0.12,y+8.95,y+9.05,BC.grisO);}}
  // estacionamiento de bicicletas en arcos y basureros
  for(let i=0;i<5;i++){const z=-334-i*0.9;aseg("met",[76,Y,z],[76,Y+0.8,z],0.05,BC.metal);aseg("met",[76,Y+0.8,z],[76.8,Y+0.8,z],0.05,BC.metal);aseg("met",[76.8,Y+0.8,z],[76.8,Y,z],0.05,BC.metal);orCol(76,z-0.04,76.8,z+0.04,Y,Y+0.82);}
  for(const [x,z,c] of [[75.2,-286.6,0],[32,-268,1],[78.2,-249,0]]){const y=rzH(x,z);if(c)orEn(x,z,0.7,0,()=>RB("plas",0,y,0,0.95,y+0.5,0.5,0.05,RZC.verde));else{RB("plas",x,y,z,x+0.5,y+0.95,z+0.5,0.05,RZC.verde);orCol(x,z,x+0.5,z+0.5,y,y+0.95);}}
  // campamento abandonado en lo alto de la loma: lona, fogón de piedras, frazadas y cajas vacías
  const fx=62,fz=-277,fy=rzH(fx,fz);for(let i=0;i<9;i++){const a=i/9*6.2832;orEn(fx+Math.cos(a)*0.55,fz+Math.sin(a)*0.55,a,0,()=>orB("conc",-0.12,-0.1,0.12,0.1,fy-0.05,fy+0.14+R()*0.08,C3(0x55524c)));}for(let i=0;i<5;i++)aseg("wood",[fx-0.35+R()*0.7,fy+0.06,fz-0.35+R()*0.7],[fx-0.35+R()*0.7,fy+0.16,fz-0.35+R()*0.7],0.07,C3(0x1c1815));
  const T=(a,b,h)=>[fx+3+a,rzH(fx+3+a,fz+b)+h,fz+b],L=C3(0x4c5f3a);for(const s of [1,-1]){lq("fab",T(-1.2,s*1.1,0.02),T(1.3,s*1.1,0.02),T(1.3,0,1.35),T(-1.2,0,s>0?1.35:1.35),cmul(L,s>0?1:0.8));lq("fab",T(1.3,s*1.1,0.02),T(-1.2,s*1.1,0.02),T(-1.2,0,1.33),T(1.3,0,1.33),cmul(L,0.55));}for(const a of [-1.2,1.3])aseg("wood",T(a,0,0),T(a,0,1.4),0.05,RZC.liston);
  for(const [a,b,c] of [[-1.8,1.4,0x6a3a34],[-1.4,-1.9,0x3c4a5c]])orEn(fx+a,fz+b,R()*2,0,()=>{const y=rzH(fx+a,fz+b);lq("fab",[0,y+0.06,0.8],[1.7,y+0.08,0.8],[1.7,y+0.1,0],[0,y+0.07,0],C3(c));});
  for(let i=0;i<4;i++)orEn(fx+0.4+i*0.95,fz-2.6+R()*0.5,R()*0.8,0,()=>{const y=rzH(fx+2,fz-2.2);orB("caj",0,0,0.45,0.35,y-0.04,y+0.28,C3(0x8a6c44));});}
/* ---- árboles y matas, según las copas del satélite ---- */
function rzVerde(){const R=aRand(4004);let s=4100;const lv=PZ_LEVE;PZ_LEVE=true;const y=(x,z)=>rzH(x,z)+0.004;
  for(const [x,z,h,t] of [[53.5,-282,6,0],[57,-279,7,0],[59.5,-285,6,0],[63,-266,6,0],[70,-277,8,1],[74.6,-296,8,0],[68,-314,7,0],[35.5,-289,4,0],[38.5,-287,4,0],[41.5,-289.5,4.2,0],[36,-271,4.4,0],[41,-262,4,0],[37,-242,4.6,0],[50,-247,6,0],[57,-241,5,0],[68,-246,7,0],[73,-240,8,1],[72,-254,6,0],[65,-253,4.6,0],[78,-329,8,2],[68,-338,7,1],[70,-352,9,0],[76,-362,8,1]])pzArbol(x,z,h,t,y(x,z),s++);
  // plátanos orientales de Pajaritos
  for(let z=-374;z<-236;z+=11.4){pzArbol(21.8,z,13+R()*3,z%3<1?2:0,RZ.Y+0.004,s++);}PZ_LEVE=lv;
  for(const [x,z,h] of [[66.6,-296.4,12],[71.4,-301.5,10],[69,-307,13]])pzConifera(x,z,h,y(x,z),s++);
  for(const [x,z,h] of [[55.4,-269,6],[50.5,-296.2,3.2],[81.5,-310,4]])pzPalma(x,z,h,y(x,z),s++);
  for(let i=0;i<120;i++){const x=34+R()*48,z=-320+R()*85;if(rzEnP(x,z))continue;const c=R();pzMata(x,y(x,z)+0.01,z,0.5+R()*1.1,0.25+R()*0.7,c<0.5?0x8a9a5c:c<0.8?0xb0a070:0xa8843a);}
  for(let z=-289;z<-239;z+=1.3)if(z<-262.4||z>-250)pzMata(34.2+R()*0.8,RZ.Y+0.02,z,0.9+R()*0.5,0.6+R()*0.5,0x7c8f5c);}
