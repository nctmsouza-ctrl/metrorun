/* Metrorunners · js/mundo/interior-fondo.js — la luz de la calle entra a un local por su frente y se va perdiendo hacia el fondo. Desde la vereda se ve primero lo de la
   entrada y el resto queda en penumbra, en vez de una pieza pareja y gris.
   Se pinta en los vértices recién puestos, sin geometría ni luces nuevas. El marco es el del local: frente en v=0, fondo en v=d. CONFIG.mundo.fondo.
   Lo usan los que arman interiores (bLocal en maipu-b-piezas.js). Script clásico. */
"use strict";
// antes de armar: hasta dónde llegaba cada lote. Después se le pasa a fondoPinta
function fondoMarca(){const M=new Map();if(!SIN_DIBUJO&&AS&&CONFIG.mundo.fondo)for(const k in AS.B)M.set(AS.B[k],AS.B[k].nv);M.ut=AS.ut?AS.ut.length:0;return M;}
const FONDO_NO=/^(lamp|gfake|glass|mugre)$/;
function fondoPinta(M,w,d,y,h){
  const C=CONFIG.mundo.fondo;if(SIN_DIBUJO||!AS||!C)return;const [ox,oz]=FO,[ex,ez]=FE,[fx,fz]=FF,E=ex*ex+ez*ez||1,D=fx*fx+fz*fz||1,L=Math.max(C.largo,d*0.9);
  for(const k in AS.B){const B=AS.B[k];if(FONDO_NO.test(B.k))continue;const p=B.p.a,c=B.c.a;
    for(let i=(M.get(B)||0)*3,n=B.nv*3;i<n;i+=3){const X=p[i]-ox,Z=p[i+2]-oz,v=(X*fx+Z*fz)/D,u=(X*ex+Z*ez)/E;if(v<-0.05||u<-0.3||u>w+0.3)continue;
      const t=clamp(v/L,0,1),a=(1-(1-C.queda)*Math.pow(t,C.cae))*(1+C.boca*Math.pow(1-t,3)),s=clamp((p[i+1]-y)/h,0,1),q=a*(1-C.cielo*s*s*(0.35+0.65*t));c[i]*=q*(1-0.06*t);c[i+1]*=q;c[i+2]*=q*(1+0.04*t);}}
  if(AS.ut)for(let i=M.ut||0;i<AS.ut.length;i++){const q=AS.ut[i],v=((q.x-ox)*fx+(q.z-oz)*fz)/D;const t=clamp(v/L,0,1);q.luz=(1-(1-C.queda)*Math.pow(t,C.cae))*(1+C.boca*Math.pow(1-t,3));}
}
// Qué vendía cada local y quedó botado cerca de la entrada. Los montones están en menudencias.js; los reparte interiorDetalle, que ya sabe dónde hay piso libre
const FONDO_MERCA={almacen:["merca1","merca2","merca3"],soda:["merca2","merca4"],peluqueria:["merca4"],libreria:["merca5"],tramites:["merca5"],ropa:["merca6"],ferreteria:["merca3"],club:["merca2"],vacio:["merca3","merca4"],taller:["merca3"],optica:["merca5"],medico:["merca5","merca7"],bar:["merca2","merca4"],botilleria:["merca2"],celulares:["merca5","merca7"],joyas:["merca5"],flores:["merca3"],jardin:["merca3"],
  belleza:["merca9"],restaurante:["merca2","merca4"],pizza:["merca2","merca4"],conductores:["merca5"],copias:["merca5"],fiestas:["merca8"],farmacia:["merca7"],carnes:["merca2"],panaderia:["merca1"],dental:["merca5","merca7"],perfumeria:["merca9"],bazar:["merca8"],bazar2:["merca8"],dulces:["merca10"],dulces2:["merca10"],hogar:["merca6"],hogar2:["merca6"],casa:["merca6"],
  ...Object.fromEntries("banco funeraria apuestas atencion cuidador modulo aula computacion bibliocampus hallcampus hallmuni".split(" ").map(k=>[k,["merca5"]]))};
// deja anotado el local, en el marco del mundo, para el último paso del interior
function fondoAnota(w,d,y,rubro){if(SIN_DIBUJO||!AS||!CONFIG.mundo.fondo)return;(AS.locales=AS.locales||[]).push({o:[FO[0],FO[1]],e:[FE[0],FE[1]],f:[FF[0],FF[1]],w,d,y,rubro});}
// cuánta luz le llega a una cosa puesta en el piso de un local; 1 fuera de ellos
function fondoLuz(L,x,z,y){
  const C=CONFIG.mundo.fondo;if(!C||!L)return 1;
  for(const l of L){if(Math.abs(l.y-y)>1.2)continue;const X=x-l.o[0],Z=z-l.o[1],u=(X*l.e[0]+Z*l.e[1])/(l.e[0]**2+l.e[1]**2),v=(X*l.f[0]+Z*l.f[1])/(l.f[0]**2+l.f[1]**2);if(u<0||u>l.w||v<0||v>l.d)continue;const t=clamp(v/Math.max(C.largo,l.d*0.9),0,1);return (1-(1-C.queda)*Math.pow(t,C.cae))*(1+C.boca*Math.pow(1-t,3));}
  return 1;
}
// reparte la mercadería: cabe(k,x,z,y,g) dice si hay piso libre para ese montón y pon lo deja ahí
function fondoMerca(L,cabe,pon){
  const C=CONFIG.mundo.fondo;if(!C||!L)return 0;let hay=0;
  for(const l of L){const Q=FONDO_MERCA[l.rubro]||FONDO_MERCA.vacio,R=aRand(((l.o[0]*37+l.o[1]*53)|0)*2+11),n=Math.max(1,Math.round(l.w*C.merca)),g0=Math.atan2(-l.e[1],l.e[0]);
    for(let i=0;i<n;i++){const k=Q[(i+R()*Q.length)|0]||Q[0];for(let q=0;q<14;q++){const u=0.5+R()*(l.w-1),v=0.45+R()*Math.min(2.6,l.d-1),g=g0+(R()-0.5)*0.8+(R()<0.5?Math.PI:0),x=l.o[0]+u*l.e[0]+v*l.f[0],z=l.o[1]+u*l.e[1]+v*l.f[1],ch=cabe(k,x,z,l.y,g);if(ch==null)continue;pon(k,x,l.y,z,g,ch);hay++;break;}}}
  return hay;
}
// un local saqueado: la marca de lo que estuvo colgado, repisas a medio caer contra un muro, una góndola volcada y el mesón corrido. Azar propio: el del edificio no se mueve
function fondoSaqueado(w,d,y,F){
  const R=aRand(((FO[0]*41+FO[1]*29)|0)*2+5),lado=R()<0.5,x0=lado?0.07:w-0.07,g=lado?-Math.PI/2:Math.PI/2,lejos=(u,v)=>!F.caja||Math.hypot(F.caja[0]-u,F.caja[1]-v)>1.3,sucio=C3(0x8c8474),claro=C3(0xd2ccba);
  // muro de enfrente: donde había muebles la pintura quedó más clara
  for(let v=0.7;v<d-1.4;v+=1.5+R()*0.5){const a=lado?w-0.075:0.06;orB("pint",a,v,a+0.015,v+1+R()*0.3,y+0.12+R()*0.3,y+1.7+R()*0.4,claro);}
  for(const a of [0.06,w-0.066])orB("pint",a,0.05,a+0.006,d-0.1,y,y+0.11,sucio);
  // rieles con repisas: unas puestas, otras colgando de una punta
  for(let v=0.6;v+1.1<d-0.8;v+=1.15){if(!lejos(x0,v+0.5))continue;orEn(x0,lado?v+1:v,g,y,()=>{for(const a of [0.02,0.98])orB("met",a-0.015,0,a+0.015,0.03,y+0.2,y+2.1,BC.grisO);for(let k=0;k<4;k++){const h=y+0.45+k*0.45,t=R();if(t<0.22)continue;if(t<0.5){const c=0.3+R()*0.12;lq("wood",[0,h,0.3],[1,h-c,0.3],[1,h-c,0.02],[0,h,0.02],BC.madera);lq("wood",[0,h-0.025,0.02],[1,h-c-0.025,0.02],[1,h-c-0.025,0.3],[0,h-0.025,0.3],BC.madera);lq("wood",[0,h-0.025,0.3],[1,h-c-0.025,0.3],[1,h-c,0.3],[0,h,0.3],BC.madera);}
    else{orB("wood",0,0.02,1,0.3,h-0.025,h,BC.madera);for(let i=0;i<3;i++)if(R()<0.45)rbCosa(0.08+i*0.3,h,0.08,R);}}orCol(0,0,1,0.32,y,y+2.1);});}
  const cx=w/2+(lado?0.35:-0.35);if(w>3&&d>3.4&&lejos(cx,2.4))rbBotada(cx-0.45,1.7,(lado?-1:1)*(0.25+R()*0.3),1,y,R);
  if(w>3.2&&d>4.5&&lejos(w/2,d-1.6))rbMeson(w*0.3,d-1.9,0.12,Math.min(1.9,w*0.45),y,0x6a5238,R,false);
}
// el paso de una galería: puestos cerrados a los dos lados, pegados al muro y sin choque para que se siga pasando. Marco: frente en v=0
function fondoGaleria(w,d,y){
  const M=fondoMarca(),R=aRand(((FO[0]*31+FO[1]*23)|0)*2+3),h=y+2.25,P=[0x5a6b74,0x7a4a3a,0x4e6250,0x8a7a4c,0x5c5a58];
  for(const s of [0,1])for(let v=0.35;v+1.7<d;v+=2.05){const a=s?w-0.05:0,b=v+1.7,k=cmul(C3(P[R()*5|0]),0.8+R()*0.3),X=(p,q)=>s?[w-q,w-p]:[p,q],caja=(m,p,q,v0,v1,y0,y1,c)=>{const [i,j]=X(p,q);orB(m,i,v0,j,v1,y0,y1,c);};
    const sube=R()<0.3?0.35+R()*0.3:0;orB("pytab",a,v+0.06,a+0.05,b-0.06,y+0.04+sube,h,k);if(sube)caja("met",0,0.012,v+0.06,b-0.06,y,y+0.04+sube,BC.negro);
    for(const q of [v,b-0.06])caja("met",0,0.09,q,q+0.06,y,h+0.06,BC.grisO);caja("met",0,0.2,v,b,h,h+0.24,cmul(k,0.7));caja("lac",0,0.06,v+0.1,b-0.1,h+0.32,h+0.72,C3([0xb9b29c,0x8f3a30,0x35566e,0x3f6a4a][R()*4|0]));}
  fondoPinta(M,w,d,y,B_ALTO);fondoAnota(w,d,y,"almacen");
}
