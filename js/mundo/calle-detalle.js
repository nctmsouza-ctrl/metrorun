/* Metrorunners · js/mundo/calle-detalle.js — basura y charcos en todas las calles del Maipú real: montones en la cuneta, bolsas y cartones contra los muros,
   papeles sueltos y agua empozada junto a la solera. Lee las calles de MAIPU_LEJOS y va al final del armado, con el terreno y la grilla de choques listos.
   Solo se ve: nada choca, y el servidor no lo arma. Perillas en CONFIG.mundo.calle. Script clásico. */
"use strict";
const CDET={puntos:[],charcos:[]}; // lo puesto: [x,z]; lo usa tests/visual.js para contar tramos vacíos
// agua empozada: cuatro siluetas de borde irregular y espejo oscuro. Sin relieve propio: three (empaquetar-three.js) usa una sola escala por material, y con la del asfalto la silueta se repetía 300 veces y el charco salía rectangular
function cdetAgua(){if(MATB.PZ_AGU)return;const S=512,H=S/2,c=mkCanvas(S,S),x=c.getContext("2d"),I=x.createImageData(S,S),R=aRand(6071);
  for(let k=0;k<4;k++){const q=R()*50,w=R()*50,n=(a,b)=>Math.sin(a*1.7+q)*Math.cos(b*1.9+w)+0.55*Math.sin(a*3.9+w)*Math.sin(b*3.4+q)+0.3*Math.sin(a*8.3+b*6.1+q)+0.18*Math.cos(b*15+a*4+w);
    for(let j=0;j<H;j++)for(let i=0;i<H;i++){const a=(i/H-0.5)*2,b=(j/H-0.5)*2,d=Math.hypot(a,b),m=n(a*1.6,b*1.6),v=clamp((0.66+0.27*Math.tanh(m*0.8)+0.03*Math.sin(a*23+b*9+q)*Math.sin(b*19-a*7+w)-d)/0.13,0,1),p=((j+(k>>1)*H)*S+i+(k&1)*H)*4;I.data[p]=I.data[p+1]=I.data[p+2]=v*v*(3-2*v)*255;I.data[p+3]=255;}}
  x.putImageData(I,0,0);const t=new THREE.CanvasTexture(c);t.anisotropy=ANISO;
  MATB.PZ_AGU=aguaSombrea(new THREE.MeshStandardMaterial({vertexColors:true,alphaMap:t,roughness:0.05,metalness:0.35,envMapIntensity:1.9,transparent:true,opacity:0.86,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));}
function calleDetalle(){
  if(SIN_DIBUJO)return;mndMaterial();cdetAgua();const C=CONFIG.mundo.calle,R=aRand(6051),r=(a,b)=>a+(b-a)*R(),H=new Map(),CEL=C.celda;
  // alto parejo en un rectángulo girado, o null si hay un escalón, un hoyo o algo encima
  const parejo=(x,z,u,v,a,b,tol)=>{const y=comSuelo(x,z);for(const [s,t] of [[1,1],[-1,1],[1,-1],[-1,-1],[1,0],[-1,0]]){const X=x+u*a*s-v*b*t,Z=z+v*a*s+u*b*t;if(Math.abs(comSuelo(X,Z)-y)>tol)return null;}return y;};
  const fuera=(x,z)=>avFuera(x,z)||enHoyo(CONFIG.cityPoint.hoyo,x,z)||enHoyo(PZM.hoyo,x,z)||enHoyo(CONFIG.piscinaReal.hoyo,x,z)||!ljEn(MAIPU_LEJOS.R,x,z);
  const cerca=(L,x,z,d)=>L.some(p=>Math.abs(p[0]-x)<d&&Math.abs(p[1]-z)<d);
  const pon=(T,x,y,z,g)=>{const i=Math.floor(x/CEL),j=Math.floor(z/CEL),k=T[Math.abs(i*7+j*13)%T.length],q=i+"."+j+"|"+k;let l=H.get(q);if(!l)H.set(q,l=[]);l.push([x,y+0.004,z,g,0.85+R()*0.35]);};
  const CUN=["cuneta1","cuneta2","cuneta3"],SUE=["suelto1","suelto3","suelto2","suelto4"],MUR=["bolsas","cartones"],B=new Map(),bal=(x,z)=>Math.floor(x/8)*4096+Math.floor(z/8),hay=(x,z,d)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const l=B.get(bal(x+i*8,z+j*8));if(l&&cerca(l,x,z,d))return true;}return false;},anota=(x,z)=>{const k=bal(x,z);let l=B.get(k);if(!l)B.set(k,l=[]);l.push([x,z]);CDET.puntos.push([x,z]);};
  for(const [w,,P] of MAIPU_LEJOS.calles){const m=w/20;let t=r(0,C.basura),c=r(0,C.charco);
    for(let i=0;i+3<P.length;i+=2){const ax=P[i]/10,az=P[i+1]/10,L=Math.hypot(P[i+2]/10-ax,P[i+3]/10-az);if(L<0.5)continue;const u=(P[i+2]/10-ax)/L,v=(P[i+3]/10-az)/L,yaw=Math.atan2(-v,u),en=(t,o)=>[ax+u*t-v*o,az+v*t+u*o];
      for(;t<L;t+=C.basura*r(0.55,1.45))for(let k=0;k<5;k++){ // hasta cinco intentos: si en la cuneta no cabe, prueba en la vereda y luego en la calzada
        const l=R()<0.5?1:-1,q=(R()+k*0.23)%1,cual=q<0.42?0:q<0.72?1:q<0.86?2:3,o=l*(cual===0?m-0.3:cual===1?m+r(0.9,2.4):cual===2?m+r(1.8,3.2):r(0,m*0.6)),[x,z]=en(t,o);
        if(fuera(x,z)||hay(x,z,2.6))continue;const T=cual===0?CUN:cual===2?MUR:SUE,y=parejo(x,z,u,v,1.1,cual===0?0.24:cual===2?0.5:0.85,0.03);if(y===null||!comLibre(x,z,y)||centroCivico(x,z)&&cual===2)continue;
        anota(x,z);pon(T,x,y,z,cual===0?yaw+(l>0?Math.PI:0):cual===2?yaw+(l>0?Math.PI:0):R()*6.2832);break;}
      t-=L;
      for(;c<L;c+=C.charco*r(0.5,1.5)){const l=R()<0.5?1:-1,a=r(0.8,2),b=Math.min(a*r(0.35,0.7),m*0.6),o=l*Math.max(0,m-b*0.85-r(0,0.25)-(R()<0.25?r(0,m*0.7):0)),[x,z]=en(c,o);if(fuera(x,z)||cerca(CDET.charcos,x,z,2.5))continue;const y=parejo(x,z,u,v,a*0.8,b*0.72,0.012);if(y===null)continue;CDET.charcos.push([x,z]);
        const k=R()*4|0,g=r(-0.12,0.12),cg=Math.cos(g),sg=Math.sin(g);pzMancha(1,x,y,z,a*2.7,b*2.9,yaw,0x15161a);
        aguaCharco(x,z,y,a,b,u*cg-v*sg,v*cg+u*sg,k);}
      c-=L;}}
  // los montones van todos en una malla y se dibujan solo de cerca (repetidosArma, fachadas.js)
  const Q=new Map();for(const [q,L] of H){const k=q.split("|")[1];Q.set(k,(Q.get(k)||[]).concat(L));}
  repetidosArma("menudencia",loteMaterial(MATB.PZ_BAS),[...Q].map(([k,L])=>[mndGeo(k),L]),C.ve);
}
