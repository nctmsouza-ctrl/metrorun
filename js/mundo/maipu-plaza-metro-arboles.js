/* Metrorunners · js/mundo/maipu-plaza-metro-arboles.js — árboles de la Plaza Mayor real: plátanos, quillayes, conífera de la jardinera y
   palmeras fénix, uno por uno donde los muestra la foto aérea; cerca de un tercio están secos. Azar propio por árbol. Script clásico. */
"use strict";
function pzAlcorque(x,z,y,r){ // taza con solera y rejilla a medio robar
  pzPiso("G",[[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r]],y+0.012,0x3c3226);for(const [a,b,w,d] of [[0,-r,r*2+0.12,0.1],[0,r,r*2+0.12,0.1],[-r,0,0.1,r*2],[r,0,0.1,r*2]])pzCaja("PZ_HOR",x+a,y,z+b,w,0.05,d,0,0x8c887e,{sinBase:true});
}
const pzTrozo=(a,b,r0,r1,n,seco)=>{if(!SIN_DIBUJO){const q=QFINO;QFINO=r0<0.13?1:0;woodSeg(a[0],a[1],a[2],b[0],b[1],b[2],r0,r1,n,seco?"B|1":"B|0");QFINO=q;}};
// árbol de copa (el dibujo, en arboles.js). tipo: 0 plátano (ancho), 1 quillay (cerrado y oscuro), 2 seco
function pzArbol(x,z,h,tipo,y,sem){
  const b=clamp(h*0.032,0.12,0.42);pzChoca(x,y,z,b*1.8,h*(tipo===1?0.3:0.38)+0.6,b*1.8);if(SIN_DIBUJO)return;
  if(y===PZM.Y&&!enPrado(x,z))pzAlcorque(x,z,y,0.75);
  arbolPone(tipo===2?"seco":tipo===1?"quillay":aRand(sem)()<0.35?"otono":"platano",x,y,z,h,sem);
}
function pzArbolito(x,z,y){
  const R=aRand((x*17+z*5)|0),q=(R()-0.5)*0.5;for(const s of [-0.35,0.35])pzBarra("PZ_HOR",[x+s,y-0.1,z],[x+s+(R()<0.25?0.5:0),y+1.9,z],0.035,0x5a4630,6);
  pzBarra("PZ_HOR",[x-0.35,y+1.5,z],[x+0.35,y+1.5,z],0.02,0x4a3a28);pzTrozo([x,y-0.05,z],[x+q,y+2.7,z+q*0.5],0.035,0.018,5,true);pzChoca(x,y,z,0.7,1.8,0.12);
  for(let i=0;i<9;i++){const a=R()*6.3,h=1.5+R()*1.1,l=0.3+R()*0.5;pzTrozo([x+q*h/2.7,y+h,z],[x+q*h/2.7+Math.cos(a)*l,y+h+l*0.8,z+Math.sin(a)*l],0.012,0.005,3,true);}
  if(y===PZM.Y)pzAlcorque(x,z,y,0.6);
}
function pzConifera(x,z,h,y,sem,seca){pzChoca(x,y,z,0.7,h*0.5,0.7);arbolPone(seca?"cedroSeco":"cedro",x,y,z,h,sem);}
function pzPalma(x,z,h,y,sem){pzChoca(x,y,z,0.9,h,0.9);if(y===PZM.Y&&!SIN_DIBUJO)pzAlcorque(x,z,y,1.05);arbolPone("palma",x,y,z,h,sem);}
/* ---- el parque: prados con solera alta y los senderos que quedan entre ellos, calcados de la foto aérea ---- */
const PZ_PRADOS=[
  [[49,-142],[56,-149.5],[60,-151],[60,-157.6],[88.6,-155.4],[88.6,-141],[79,-129.5],[70,-121],[61,-129.5]],
  [[95,-130.6],[100.4,-131],[109,-121.6],[109,-114.6],[84,-114.6],[79.5,-119]],
  [[97,-154.8],[138.6,-151.8],[142.6,-147],[142,-141.6],[124.4,-122.4],[113.4,-121],[102,-133.6],[96.6,-140]],
  [[151,-149.6],[161,-148.8],[165,-143],[164.4,-131],[161,-112],[146,-110.6],[138.6,-113],[129,-118],[147.6,-138.4]],
  [[126.6,-114.4],[136.6,-110.6],[143.6,-107.6],[137,-104],[132.6,-96],[118.6,-94.6]],
  [[113.4,-80.6],[133,-80.6],[138.6,-76],[132.6,-69.8],[119,-69.4]],
  [[142,-72.6],[152,-66.4],[158,-59],[157.4,-44],[152,-35.6],[128,-60.6],[131.6,-66.6]],
  [[161.4,-40],[164,-44.6],[163.6,-33],[157.6,-31.6]]];
// los prados dejan 4 m de paseo junto al puente
const pzRecP=P=>pzCorta(P,-0.7,0.714,-(PZ_W+4.2)-39.4*0.7-139.2*0.714);
function pzParque(){
  const Y=PZM.Y,R=aRand(88);
  for(const P0 of PZ_PRADOS){
    const P=pzRecortaNC(P0);pzMalla("G",P,()=>Y+0.1,PZC.PAS,2.2,PZC.PAS2);
    for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<0.3)continue;const yaw=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),n=Math.max(1,Math.round(L/4));
      for(let k=0;k<n;k++){const t=(k+0.5)/n,x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t),q=R();pzCaja("PZ_HOR",x,Y-(q<0.08?0.12:0),z,L/n-0.015,0.3,0.42,yaw,dimc(0x7c786f,0.88+R()*0.2),{sinBase:true,cab:q<0.08?0.12:0,rol:q<0.08?0.05:0});}
      const m=Math.max(1,Math.ceil(L/(Math.abs(Math.sin(yaw*2))>0.3?0.9:4)));for(let k=0;k<m;k++)addBox(lerp(a[0],b[0],(k+0.5)/m),Y,lerp(a[1],b[1],(k+0.5)/m),Math.max(0.42,Math.abs(b[0]-a[0])/m),0.3,Math.max(0.42,Math.abs(b[1]-a[1])/m),"f");}
    if(SIN_DIBUJO)continue;const X=P.map(p=>p[0]),Z=P.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),z0=Math.min(...Z),z1=Math.max(...Z);
    for(let i=0,n=(x1-x0)*(z1-z0)*0.09|0;i<n;i++){const x=lerp(x0,x1,R()),z=lerp(z0,z1,R());if(pzDentro(P,x,z))pzMata(x,Y+0.08,z,0.7+R()*1.1,0.3+R()*0.6,R()<0.45?0xc8b27e:0xb0bc94);}
  }
  // franjas rosadas de los senderos y los anillos de baldosa en torno a la glorieta
  for(const [a,b,w] of [[[92.8,-156.4],[92.8,-133],1.2],[[145.6,-146.6],[123.6,-119.4],1.4],[[113,-87.5],[139,-87.5],1.2]]){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;
    for(const s of [-1.3,1.3])pzPiso("PZ_PAR",[[a[0]-uz*(s-w/4),a[1]+ux*(s-w/4)],[b[0]-uz*(s-w/4),b[1]+ux*(s-w/4)],[b[0]-uz*(s+w/4),b[1]+ux*(s+w/4)],[a[0]-uz*(s+w/4),a[1]+ux*(s+w/4)]],Y+0.01,PZC.ROS);
    for(let u=2;u<L-2;u+=5)pzPiso("PZ_PAR",[[a[0]+ux*u-uz*1,a[1]+uz*u+ux*1],[a[0]+ux*(u+2)-uz*1,a[1]+uz*(u+2)+ux*1],[a[0]+ux*(u+2)+uz*1,a[1]+uz*(u+2)-ux*1],[a[0]+ux*u+uz*1,a[1]+uz*u-ux*1]],Y+0.01,0x5a5650);}
  for(const r of [6.5,9.5,12.5])for(let i=0;i<40;i++){const a=i/40*6.2832,b=(i+1)/40*6.2832,p=(t,k)=>[155.4+Math.cos(t)*k,-87.5+Math.sin(t)*k],Q=[p(a,r),p(b,r),p(b,r+0.5),p(a,r+0.5)];if(Q.every(q=>pzDentro(PZ_BORDE,q[0],q[1])&&!PZ_PRADOS.some(P=>pzDentro(P,q[0],q[1]))))pzPiso("PZ_PAR",Q,Y+0.01,PZC.ROS);}
}
// igual que pzCorta, sirve también para polígonos apenas cóncavos: deja libre el paseo del puente
const pzRecortaNC=P=>pzRecP(P).filter((p,i,A)=>{const q=A[(i+1)%A.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>0.05;});
const enPrado=(x,z)=>PZ_PRADOS.some(P=>pzDentro(P,x,z));
// lejos de las soleras de los prados: un tronco no nace encima de una
const pzSinSolera=(x,z,d)=>PZ_PRADOS.every(P0=>{const P=pzRecortaNC(P0);return P.every((a,i)=>{const b=P[(i+1)%P.length],u=b[0]-a[0],v=b[1]-a[1],t=clamp(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v),0,1);return Math.hypot(x-a[0]-u*t,z-a[1]-v*t)>d;});});
function plazaArboles(){
  pzParque();
  const Y=PZM.Y,ya=[],lejos=(x,z,d)=>ya.every(p=>Math.hypot(p[0]-x,p[1]-z)>d);
  for(const [x,z,h] of [[46,-152.5,7.4],[98,-118.5,6.6],[133.4,-118.6,7],[165.6,-112,6.4],[162,-138,7.2]]){pzPalma(x,z,h,Y,(x*7+z*3)|0);ya.push([x,z]);}
  pzConifera(111.6,-62,13.5,0.3,41);pzConifera(119,-56,9,0.3,43,true);ya.push([111.6,-62],[119,-56]);
  for(const [x,z,h] of [[126.5,-50.2,6.5],[134,-44.6,5.5]])pzArbol(x,z,h,z>-46?2:1,0.3,(x*9+z)|0);
  // los del modelo del sector que caen en la plaza, menos los que quedarían en el hundido, sobre el puente o encima de algo
  let i=0;for(const [x,z,h] of MAIPU_REAL.arboles){i++;
    if(!pzDentro(PZ_BORDE,x,z)||!lejos(x,z,3.2))continue;
    if(pzDentro(PZ_PNO,x,z)){ya.push([x,z]);pzArbol(x,z,clamp(h,7,16),i%3===0?2:0,pzPradoNO(x,z)-0.05,i*131+5);continue;} // los grandes del prado norponiente
    if(pzSuelo(x,z)!==Y)continue;const t=pzDt(x,z),s=pzDs(x,z);if(t>0&&t<156&&s>-1.4&&s<PZ_W+1.4)continue;
    if([[-1.2,0],[1.2,0],[0,-1.2],[0,1.2]].some(([a,b])=>pzSuelo(x+a,z+b)!==Y||!pzDentro(PZ_BORDE,x+a,z+b)))continue;
    if(qBoxesLibre(x,z,0.9)&&pzSinSolera(x,z,0.75)){ya.push([x,z]);const seco=(i*7)%10<3,parque=pzDs(x,z)>PZ_W;
      if(parque&&i%3===1&&pzDs(x,z)>PZ_W+4.5)pzConifera(x,z,clamp(h*1.5,9,17),Y,i*131+5,seco);else pzArbol(x,z,clamp(parque?h*1.25:h,6,17),seco?2:i%3===0?1:0,Y,i*131+5);}}
  // el parque es tupido: cedros, pinos y árboles viejos entre los senderos (foto aérea)
  [[66,-143,14],[90,-146,12],[99,-146,15],[118,-146,13],[130,-149,11],[72,-118,10],[86,-131,13],[107,-124,14],[119,-124,12],[126,-132,15],[139,-118,13],[146,-124,11],[155,-131,14],[158,-116,10],[148,-96,12],[136,-92,13],[122,-92,10],[142,-84,9],[158,-72,11],[148,-70,13],[129,-78,9],[156,-54,10],[147,-41,9],[159,-101,12],[54,-146,11],[58,-141,13],[70,-142,15],[78,-134,12],[84,-149,12],[68,-129,14],[104,-150,13],[112,-146,15],[124,-147,12],[134,-147,14],[108,-139,12],[116,-131,13],[130,-136,12],[153,-142,13],[158,-146,11],[152,-120,14],[141,-122,11],[127,-110,12],[122,-100,11],[132,-104,10],[115,-74,12],[123,-72,11],[137,-64,14],[145,-58,15],[150,-52,13],[142,-50,12],[153,-60,12],[148,-46,11],[96,-121,12],[88,-118,11],[102,-117,10]].forEach(([x,z,h],j)=>{
    if(!lejos(x,z,3.6)||pzSuelo(x,z)!==Y||pzDs(x,z)<PZ_W+1.6||!qBoxesLibre(x,z,0.9)||!pzSinSolera(x,z,0.75))return;ya.push([x,z]);
    if(j%2&&pzDs(x,z)>PZ_W+4.5)pzConifera(x,z,h*1.15,Y,j*53+7,j%6===3);else pzArbol(x,z,h,j%8===4?2:j%4?1:0,Y,j*53+7);});
  // arbolitos con tutores del prado sur y la terraza: casi todos secos
  for(const [x,z] of [[103,-35],[108.5,-33.4],[113.5,-35.2],[119,-32.6],[125,-34.6],[130,-31.4],[54,-58.5],[46.8,-61.4],[40.6,-64.6]])pzArbolito(x,z,pzSuelo(x,z));
  // hileras que la foto aérea muestra en la vereda de Pajaritos, la terraza y 5 de Abril
  [[28.2,-139],[28.2,-107],[28.2,-87],[28.2,-67.5],[28.2,-55],[47,-98.5],[55.6,-71.2],[60.5,-21.8],[79.2,-21.8],[92.5,-21.8],[107,-21.8],[121,-21.8],[138,-22],[150,-22.4],[160,-24],[165,-45.4],[163.8,-63],[164.6,-76],[165.4,-99],[166.4,-131]].forEach(([x,z],j)=>{
    if(lejos(x,z,4)&&qBoxesLibre(x,z,0.8)){ya.push([x,z]);pzArbol(x,z,6+((j*37)%30)/10,j%4===1?2:j%3===0?1:0,Y,j*97+11);}});
}
// nada que choque a menos de r (todavía no hay grilla: recorre las cajas puestas por la plaza)
function qBoxesLibre(x,z,r){for(let i=PZM.cajas0||0;i<boxes.length;i++){const b=boxes[i];if(b.tag!=="f"&&b.y1>0.2&&b.x1>x-r&&b.x0<x+r&&b.z1>z-r&&b.z0<z+r)return false;}return true;}
