/* Metrorunners · js/mundo/maipu-avenidas.js — Pajaritos y 5 de Abril alrededor de la Plaza Mayor real: andenes del corredor de
   buses, separadores, isla del viraje, soleras amarillas, pistas con sus marcas gastadas, parches y baches. Calcado de la foto aérea.
   Las llama maipuPlazaMetro(). Corre también en el servidor (choques). Los objetos van en maipu-avenidas-objetos.js. Script clásico. */
"use strict";
// andenes y bandejones a 0,15 m: contorno y lado de la solera amarilla se pinta entero
const AV_LOSAS={
  pajaritos:[[-0.9,-156],[0,-159.5],[2.2,-162.2],[4.4,-162.2],[4.7,-159],[4.7,-40],[4.4,-13.6],[3.6,-12.4],[1.8,-11.9],[0,-12.6],[-0.6,-14.5],[-0.8,-30]],
  isla:[[18.6,-30.2],[20,-30.4],[21.4,-28.6],[27.4,-21.4],[35.6,-15.2],[35.9,-13.9],[34.6,-13.3],[17,-12.9],[15.5,-14],[15.1,-16],[15.4,-20],[17,-27]],
  norte:[[14.4,-5.4],[15,-8],[17.2,-9],[50,-9.1],[100,-8.7],[140,-7.9],[147,-6.7],[151.6,-4.2],[152.2,-2.9],[151,-1.9],[130,-2.5],[100,-3],[60,-3.7],[16.6,-2.6],[14.8,-3.4]],
  sur:[[10.1,10.4],[60,10.2],[100,11.1],[130,12.3],[150,12.6],[152,13.6],[152.1,15.4],[150.6,16.7],[130,16.3],[100,15.5],[60,15.1],[10.6,14.8],[10,14]],
  // bordes de las veredas de enfrente, sobre las del mapa
  veredaO:[[-10.7,-164],[-7.6,-164],[-7.6,-20],[-8.6,-16],[-10.7,-13.6]],
  veredaS:[[18,23.6],[24,22.3],[154,22.9],[156.6,24.4],[156.6,26.4],[66,26.2],[66,24],[18,24]],
  medioSur:[[2.9,26.2],[3.7,25.3],[4.6,26.2],[4.9,30],[4.9,56],[2.6,56],[2.6,30]],
  poniente:[[-32,0.1],[-11.4,0.1],[-9.8,1],[-9.6,3.4],[-10.8,4.8],[-16,5],[-32,5.4]]
};
// separadores del corredor: [puntos], con los tramos que faltan
const AV_SEP=[[[11.7,-153.6],[11.8,-90],[12,-60],[11.4,-44],[10.4,-31],[9.4,-25]],[[8.6,-20],[7.7,-13.6]],[[16,4.7],[21,4.4]],[[26,4.3],[40,3.8],[75,3.9],[110,4.4],[139,5.3]]];
// lo que se quita del mapa genérico, en rectángulos [x0,x1,z0,z1]
const AV_ZONAS=[[-3,7,-164,-9],[-7,7,-9,19.5],[7,21.4,-164.5,-31],[7,42,-31,-9.9],[42,164.5,-18.3,-9.9],[7,164.5,-9.9,19],[-32,-7,-0.5,7],[0,6,24,56]];
const avFuera=(x,z)=>AV_ZONAS.some(q=>x>q[0]&&x<q[1]&&z>q[2]&&z<q[3]);
// recorta las losas del mapa y saca los senderos que cruzaban las calzadas como franjas claras
function avenidasSin(M){
  const corta=r=>AV_ZONAS.reduce((L,q)=>L.flatMap(([a,b,c,d])=>{if(b<=q[0]||a>=q[1]||d<=q[2]||c>=q[3])return [[a,b,c,d]];
    const o=[],z0=Math.max(c,q[2]),z1=Math.min(d,q[3]);if(c<z0)o.push([a,b,c,z0]);if(d>z1)o.push([a,b,z1,d]);if(a<q[0])o.push([a,q[0],z0,z1]);if(b>q[1])o.push([q[1],b,z0,z1]);return o;}),[r]).filter(q=>q[1]-q[0]>0.3&&q[3]-q[2]>0.3);
  const enCalle=(x,z)=>avFuera(x,z)||x>-7.6&&x<21.5&&z>-200&&z<60||x>-32&&x<166&&z>-19&&z<22||x>20&&x<170&&z<-163&&z>-172;
  return Object.assign({},M,{veredas:M.veredas.flatMap(corta),plazas:M.plazas.flatMap(corta),senderos:M.senderos.filter(([w,P])=>{for(let i=0;i+3<P.length;i+=2)for(let t=0;t<=1;t+=0.1)if(enCalle(lerp(P[i],P[i+2],t),lerp(P[i+1],P[i+3],t)))return false;return true;}),
    arboles:M.arboles.filter(a=>!avFuera(a[0],a[1]))});
}
const AVC={LOS:0x66655f,LOS2:0x585751,AMA:0x8f7428,HOR:0x74716a,BLA:0xb4b2a8,ASF:0x3a3c40,ASF2:0x2c2e32};
// pintura de calle: blanca o amarilla, comida por el uso
function avMateriales(){
  if(SIN_DIBUJO||MATB.PZ_PIN)return;const R=aRand(5511),S=512,c=mkCanvas(S,S),x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,S,S);x.globalCompositeOperation="destination-out";
  for(let i=0;i<2600;i++){x.fillStyle=`rgba(0,0,0,${0.2+R()*0.8})`;x.beginPath();x.ellipse(R()*S,R()*S,1+R()*R()*13,1+R()*4,R()*0.5-0.25,0,6.3);x.fill();}
  for(let i=0;i<46;i++){x.strokeStyle=`rgba(0,0,0,${0.5+R()*0.5})`;x.lineWidth=1+R()*2.5;let a=R()*S,b=R()*S;x.beginPath();x.moveTo(a,b);for(let k=0;k<9;k++){a+=(R()-0.5)*50;b+=(R()-0.5)*50;x.lineTo(a,b);}x.stroke();}
  x.fillStyle="rgba(0,0,0,.26)";x.fillRect(0,0,S,S);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANISO;
  MATB.PZ_PIN=new THREE.MeshStandardMaterial({map:t,vertexColors:true,transparent:true,depthWrite:false,roughness:0.7,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});PZ_ESC.PZ_PIN=2.2;
  // parche de asfalto: grano fino, más parejo que el de la calle
  MATB.PZ_ASF=pzTex(256,(g,s)=>{g.fillStyle=pzGris(150);g.fillRect(0,0,s,s);for(let i=0;i<9000;i++){g.fillStyle=pzGris(R()<0.5?60:230,0.1+R()*0.3);g.fillRect(R()*s,R()*s,1+R()*1.6,1+R()*1.6);}},{strength:1.4,roMin:0.35,roMax:0.8,puddles:0.4,env:1.3});PZ_ESC.PZ_ASF=1.6;
}
// franja entre dos puntos, de ancho w, a ras del suelo
const avFranja=(a,b,w)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=-(b[1]-a[1])/L*w/2,z=(b[0]-a[0])/L*w/2;return [[a[0]+x,a[1]+z],[b[0]+x,b[1]+z],[b[0]-x,b[1]-z],[a[0]-x,a[1]-z]];};
const avRaya=(a,b,w,col)=>pzPiso("PZ_PIN",avFranja(a,b,w),0.013,col||AVC.BLA);
function avTrazos(a,b,w,largo,hueco,R,col){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),P=t=>[lerp(a[0],b[0],t/L),lerp(a[1],b[1],t/L)];for(let t=0;t<L;t+=largo+hueco)if(R()>0.14)avRaya(P(t),P(Math.min(L,t+largo)),w,col);}
function avLosa(P,R,Y){
  const n=P.length;let A=0;for(let i=0,j=n-1;i<n;j=i++)A+=P[j][0]*P[i][1]-P[i][0]*P[j][1];const s=A>0?1:-1;
  pzRelleno(P,[],Y,T=>[[T,"PZ_BAL",AVC.LOS]]);
  for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L*s,nz=(b[0]-a[0])/L*s,m=Math.max(1,Math.round(L/1.05));
    for(let k=0;k<m;k++){const t=(k+0.5)/m,x=lerp(a[0],b[0],t)+nx*0.1,z=lerp(a[1],b[1],t)+nz*0.1,q=R(),yaw=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),ama=q>0.2; // solera por bloques: pintura amarilla saltada, algunos hundidos
      pzCaja("PZ_HOR",x+(q<0.04?-nx*0.14:0),q<0.04?-0.05:0,z+(q<0.04?-nz*0.14:0),L/m-0.012,Y+0.012,0.2,yaw,dimc(AVC.HOR,0.8+R()*0.25),{sinBase:true,rol:q<0.04?0.09:0,arriba:ama?dimc(AVC.AMA,0.75+R()*0.35):AVC.HOR});}}
}
function avenidas(){
  const Y=PZM.Y,R=aRand(1818);avMateriales();
  for(const k in AV_LOSAS){const P=AV_LOSAS[k],X=P.map(p=>p[0]),Z=P.map(p=>p[1]);
    pzFilas(Math.floor(Math.min(...X)*2)/2,Math.ceil(Math.max(...X)*2)/2,Math.floor(Math.min(...Z)*2)/2,Math.ceil(Math.max(...Z)*2)/2,0.5,(x,z)=>pzDentro(P,x,z)?Y:null,(a,b,c,d,h)=>addBox((a+b)/2,0,(c+d)/2,b-a,h,d-c,"f"));
    if(!SIN_DIBUJO)avLosa(P,aRand(k.length*13),k.startsWith("vereda")?Y+0.012:Y);}
  // separadores de hormigón del corredor
  for(const S of AV_SEP)for(let i=0;i+1<S.length;i++){const a=S[i],b=S[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(L/2.1),yaw=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),[c,s]=pzGira(yaw);
    for(let k=0;k<n;k++){const t=(k+0.5)/n,x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t),q=R(),v=R(),w=R();if(q<0.05)continue;const ido=q<0.11;
      pzCaja("PZ_HOR",x+(ido?v*1.2-0.6:0),0,z+(ido?w*1.2-0.6:0),L/n-0.02,0.17,0.62,yaw+(ido?v-0.5:0),dimc(AVC.HOR,0.8+v*0.25),{sinBase:true,rol:ido?0.05:0,arriba:w<0.65?dimc(AVC.AMA,0.7+v*0.4):AVC.HOR});
      if(!ido)addBox(x,0,z,L/n*c+0.62*s,0.17,L/n*s+0.62*c,"f");}}
  avObjetos();if(!SIN_DIBUJO)avMarcas(aRand(77));avDerrumbe(aRand(2020));cruceControl();
}
function avMarcas(R){
  const B=AVC.BLA,A=AVC.AMA,T=(a,b,o)=>avTrazos(a,b,(o&&o.w)||0.12,(o&&o.l)||3,(o&&o.h)||5,R,o&&o.c);
  // Pajaritos: local poniente, corredor en dos sentidos
  T([-4.2,-160],[-4.2,-18]);T([8.2,-158],[8.2,-30]);T([17,-158],[17,-52]);T([13.4,-196],[13.4,-174]);T([17.2,-196],[17.2,-174]);T([-4.2,-198],[-4.2,-174]);
  for(const [a,b] of [[[-7.1,-160],[-7.1,-14]],[[4.95,-158],[4.95,-16]],[[21.2,-156],[21.2,-48]]])T(a,b,{l:9,h:1.2,c:A,w:0.1});
  // 5 de Abril: calzada norte, corredor, calzada sur
  T([44,-14.4],[152,-13.8]);T([22,-11],[44,-11.4]);T([28,0],[138,1]);T([28,7.2],[138,8.4]);T([28,18.2],[154,19.4]);T([-32,9.6],[-12,9.6]);T([-32,15.6],[-12,15.6]);T([-32,-5],[-12,-5]);
  for(const [a,b] of [[[18,-2.2],[150,-1.5]],[[13,9.9],[128,11.6]],[[13,15.1],[128,16.7]]])T(a,b,{l:9,h:1.2,c:A,w:0.1});
  // pasos peatonales: dos líneas parejas, como están en el cruce (no son cebra)
  const paso=(a,b,w)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),x=-(b[1]-a[1])/L*w/2,z=(b[0]-a[0])/L*w/2;for(const s of [-1,1])avRaya([a[0]+x*s,a[1]+z*s],[b[0]+x*s,b[1]+z*s],0.34);};
  paso([-7.4,-21.5],[-0.8,-21.5],4.2);paso([4.5,-20.5],[15.2,-20.5],4.2);paso([23.6,-12.8],[23.6,-9.2],4.4);paso([23.6,-2.4],[23.6,10],4.4);paso([23.6,15],[23.6,21.8],4.4);
  paso([141.4,-18.4],[141.4,-8],4.6);paso([141.4,-2.2],[141.4,12.4],4.6);paso([141.4,16.6],[141.4,22.6],4.6);paso([-19.5,-9.5],[-19.5,0],4.4);paso([-19.5,5],[-19.5,20.5],4.4);
  paso([-7.4,-155.4],[-0.8,-155.4],4);paso([4.8,-158.8],[21.4,-158.8],4);paso([-7.4,-175.5],[-0.6,-175.5],4);paso([11.8,-178],[21,-178],4);paso([-7,26.5],[2.8,26.5],4.2);paso([156.8,26],[163,26],4);paso([157,-21.5],[166,-21.5],4);
  // líneas de detención
  for(const [a,b] of [[[-7.2,-24.6],[-1,-24.6]],[[4.9,-152.8],[11.2,-152.8]],[[26.8,-2.3],[26.8,3.4]],[[26.8,15.4],[26.8,21.6]],[[138,4.8],[138,11.6]],[[138,16.6],[138,22.4]],[[144.8,-18.2],[144.8,-8]],[[-23,5.6],[-23,20]]])avRaya(a,b,0.5);
  // flechas
  const flecha=(x,z,g)=>{const c=Math.cos(g),s=Math.sin(g),P=(u,v)=>[x+u*c+v*s,z-u*s+v*c];avRaya(P(-1.5,0),P(0.7,0),0.22);pzPiso("PZ_PIN",[P(0.6,-0.5),P(0.6,0.5),P(1.9,0)],0.013,B);};
  for(const [x,z,g] of [[-2.6,-30,-1.57],[-5.8,-30,-1.57],[-2.6,-148,-1.57],[-5.8,-110,-1.57],[14.6,-64,1.57],[19,-64,1.57],[6.5,-140,-1.57],[9.9,-96,-1.57],[132,-16.2,3.14],[132,-11.4,3.14],[60,-16.2,3.14],[128,17,0],[128,21,0],[60,17,0]])flecha(x,z,g);
  // franjas en V antes de la isla y en el vértice de la calzada norte
  for(let i=0;i<7;i++){const x=36.8+i*0.75;avRaya([x,-14.9+i*0.1],[x+0.9,-13.9],0.16);avRaya([x+0.9,-13.9],[x,-13.1],0.16);}
}
// tapa redonda o rejilla de sumidero
// tapa de fierro fundido: collar de brea, marco, ranura y hileras de tacos en relieve gastados por las ruedas, con sus dos ojales
function avTapa(x,z,r){
  if(SIN_DIBUJO)return;const R=aRand((Math.abs(x*17+z*43)*10|0)+3),v=(a,b)=>a+(b-a)*R(),g=R()*6.283,n=40,en=(a,k)=>[x+Math.cos(a+g)*k,z+Math.sin(a+g)*k];
  const aro=(m,k0,k1,y0,y1,c,j=0)=>{for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=en(a,k0),q=en(b,k0),s=en(b,k1),t=en(a,k1),d=dimc(c,v(1-j,1+j));pzQ(m,[p[0],y0,p[1]],[q[0],y0,q[1]],[s[0],y1,s[1]],[t[0],y1,t[1]],d);}};
  const O=[];for(let i=0;i<22;i++)O.push(en(i/22*6.2832,r+v(0.1,0.19)));pzPiso("PZ_ASF",O,0.006,0x2a2a2b);
  aro("PZ_MET",r+0.012,r+0.055,0.017,0.017,0x2b2725,0.14);aro("PZ_MET",r+0.055,r+0.064,0.017,0.004,0x1d1a18);aro("PZ_MET",r-0.006,r+0.012,0.011,0.011,0x050505);aro("PZ_MET",r-0.03,r-0.006,0.0185,0.0185,0x292521,0.14);
  pzPiso("PZ_MET",[...Array(n)].map((_,i)=>en(i/n*6.2832,r-0.03)),0.014,0x1f1c1a);
  // tacos: [radio de afuera, de adentro, cuántos]
  for(const [k1,k0,m] of [[0.87,0.72,28],[0.67,0.52,21],[0.47,0.32,14],[0.27,0.12,7]])for(let i=0;i<m;i++){if(k1>0.8&&(i%14===3))continue;const a=(i+0.14)/m*6.2832,b=(i+0.86)/m*6.2832,h=0.0195,p=en(a,k0*r),q=en(b,k0*r),s=en(b,k1*r),t=en(a,k1*r),c=dimc(R()<0.25?0x2b2019:0x28241f,v(0.8,1.15));
    pzQ("PZ_MET",[p[0],h,p[1]],[q[0],h,q[1]],[s[0],h,s[1]],[t[0],h,t[1]],c);}
  for(const i of [3,17]){const a=(i+0.5)/28*6.2832,O=[...Array(8)].map((_,k)=>{const c=en(a,r*0.8);return [c[0]+Math.cos(k*0.785)*0.021,c[1]+Math.sin(k*0.785)*0.021];});pzPiso("PZ_MET",O,0.0155,0x020202);}}
const AV_SUMI=[];function avSumidero(x,z,yaw){AV_SUMI.push([x,z,yaw]);} // se dibujan al final, cuando ya están las soleras: van pegados a la suya, dentro de la cuneta
function avSumideroPone(x,z,yaw,y){pzMancha(1,x,y+0.002,z,2.1,1.5,yaw,0x100e0b);pzCaja("PZ_HOR",x,y-0.02,z,0.95,0.031,0.6,yaw,0x4a4842,{sinBase:true});pzCaja("PZ_HOR",x,y,z,0.8,0.0125,0.44,yaw,0x060607,{sinBase:true});const c=Math.cos(yaw),s=Math.sin(yaw);for(let i=-4;i<=4;i++)if(i!==2)pzCaja("PZ_MET",x+c*i*0.085,y+0.01,z-s*i*0.085,0.034,0.0055,0.44,yaw,0x2f2a26,{sinBase:true});}
