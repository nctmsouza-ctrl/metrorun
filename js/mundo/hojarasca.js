/* Metrorunners · js/mundo/hojarasca.js — hojas secas y ramitas en el suelo: bajo cada árbol según su especie, y juntas contra las soleras de todas las calles, más
   donde hay árboles cerca. Láminas de hojas sueltas de foto (img/tex/follaje/hojarasca.webp, tools/texturas/follaje.py). Va al final del armado, con el terreno y
   los árboles puestos. Solo se ve: nada choca, y el servidor no lo arma. Perillas en CONFIG.mundo.hojarasca. Script clásico. */
"use strict";
const HJR={n:0,pide:[],listo:false}; // láminas puestas (tests/arboles.js)
const HJR_ARB={otono:[11,1],platano:[7,1],quillay:[4,0],pimiento:[4,0],seco:[3,3],cedro:[3,3],cedroSeco:[4,3],palma:[1,3]}; // láminas bajo el árbol y cuál manda
function hojarascaMaterial(){
  const m=MATB.PZ_HJR=new THREE.MeshLambertMaterial({color:new THREE.Color(1.3,1.24,1.2),map:follajeImagen("hojarasca.webp"),vertexColors:true,alphaTest:0.35,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});m.alphaToCoverage=true;m.userData.liso=true;
  m.onBeforeCompile=s=>{s.fragmentShader=FOL_CORTE+s.fragmentShader.replace("#include <map_fragment>","{vec4 q=texture2D(map,vMapUv);q.a=folA(q.a,dFdx(vMapUv),dFdy(vMapUv));diffuseColor*=q;}");};m.customProgramCacheKey=()=>"hojarasca";
}
// alto del suelo justo en el punto (comSuelo toma todo el cuadro de la grilla, y junto a una solera ya da el alto de la vereda)
function hjSuelo(x,z){if(typeof enHondo==="function"&&enHondo(x,z))return pisoHondo(x,z,1.1);let y=0;for(const b of qBoxes(x,x,z,z))if(b.tag==="f"&&b.x0<=x&&b.x1>=x&&b.z0<=z&&b.z1>=z&&b.y1<=1.8&&b.y1>y)y=b.y1;return y;}
// lámina k (0 regadas, 1 montón, 3 ramitas) centrada en x, z, apoyada en el suelo; con un escalón o una caja debajo no se pone
function hojarascaPone(k,x,z,w,d,yaw,t,sube=0){
  const c=Math.cos(yaw),s=Math.sin(yaw),y0=hjSuelo(x,z),P=[];
  for(const [a,b] of [[-w/2,d/2],[w/2,d/2],[w/2,-d/2],[-w/2,-d/2]]){const X=x+a*c+b*s,Z=z-a*s+b*c,y=hjSuelo(X,Z);if(Math.abs(y-y0)>0.09)return false;P.push([X,y+sube+0.013,Z]);}
  if(Math.abs(P[0][1]+P[2][1]-2*(y0+sube)-0.026)>0.03||Math.abs(P[1][1]+P[3][1]-2*(y0+sube)-0.026)>0.03)return false;
  const u=k%2*0.5,v=k<2?0.5:0;pzQ("PZ_HJR",P[0],P[1],P[2],P[3],t,[[u,v],[u+0.5,v],[u+0.5,v+0.5],[u,v+0.5]]);HJR.n++;return true;
}
// los montones de hojas que pide pzMancha(3): se anotan y salen con las láminas de foto cuando ya está todo el suelo puesto
function hojarascaMonton(x,y,z,w,d,yaw){if(HJR.listo)hojarascaPone((x*7+z*3|0)&1?1:0,x,z,Math.max(w,d),Math.max(w,d),yaw,0xd8d0c4);else HJR.pide.push([x,z,Math.min(2.8,Math.max(w,d)),yaw]);}
function hojarasca(){
  if(SIN_DIBUJO)return;hojarascaMaterial();HJR.listo=true;for(const [x,z,w,g] of HJR.pide)hojarascaMonton(x,0,z,w,w,g);HJR.pide.length=0;const C=CONFIG.mundo.hojarasca,R=aRand(7713),r=(a,b)=>a+(b-a)*R(),tono=()=>{const v=r(0.7,1)*255|0;return v<<16|v*0.97<<8|v*0.92;};
  const B=new Map(),bal=(x,z)=>Math.floor(x/C.lejos)*4096+Math.floor(z/C.lejos); // árboles por cuadro: en la cuneta hay hojas donde hay de qué
  for(const a of ARB.L){const [n,k]=HJR_ARB[a.esp]||[0,0],q=bal(a.x,a.z),y0=hjSuelo(a.x,a.z),sube=enPrado(a.x,a.z)?0.1:clamp(a.y-hjSuelo(a.x,a.z),0,0.6);B.set(q,(B.get(q)||0)+n); // el pasto de los prados se dibuja más alto que su choque
    const G=[R()*6.283,R()*6.283]; // el viento las junta hacia dos lados, no parejas en redondo
    for(let i=0;i<n;i++)for(let j=0;j<3;j++){const g=G[i%2]+(R()-0.5)*(i<n*0.7?1.1:6.283),d=a.h*0.42*(i<n*0.7?0.15+0.4*R():Math.sqrt(R()))+0.3,w=r(1.7,2.9),x=a.x+Math.cos(g)*d,z=a.z+Math.sin(g)*d,p=sube===0.1&&enPrado(a.x,a.z);if(p&&!enPrado(x,z)||hjSuelo(x,z)<y0-0.08&&R()<0.8)continue; // a la calzada llegan pocas: el resto queda en la cuneta
      if(hojarascaPone(i?R()<0.5?0:k:k,x,z,w,w,R()*6.283,tono(),sube))break;}}
  const hay=(x,z)=>{let n=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)n+=B.get(bal(x+i*C.lejos,z+j*C.lejos))||0;return Math.min(1,n/C.llena);};
  // contra una solera: p, borde; o, hacia la calle; u, a lo largo. El alto se toma en la calle, más afuera: junto al borde los choques van en escalera
  const junta=(x,z,ox,oz,m=1)=>{if(R()>lerp(C.minimo,0.95,hay(x,z))*m)return;const w=r(1.5,2.7),d=r(0.6,1.05),ux=oz,uz=-ox,y=[-1,1].map(s=>hjSuelo(x+ox*(d+0.7)+ux*s*w/2,z+oz*(d+0.7)+uz*s*w/2)),alto=hjSuelo(x-ox*0.7,z-oz*0.7);
    if(Math.abs(y[0]-y[1])>0.12||alto-y[0]<0.07||alto-y[0]>0.45)return;const e=0.03,P=(s,q)=>[x+ox*q+ux*s*w/2,y[s<0?0:1]+e,z+oz*q+uz*s*w/2];
    // se toma de la lámina solo la franja que cabe: estirarla entera dejaba todas las hojas alargadas hacia el mismo lado. Mojadas contra la solera, más oscuras y pardas
    const v=0.5*d/w,f=(x*7+z*13|0)&1,u0=f?0.5:0,u1=f?0:0.5,n=0.34+0.4*Math.abs(Math.sin(x*3.1+z*5.3)),t=(n*255|0)<<16|(n*232|0)<<8|(n*196|0);
    pzQ("PZ_HJR",P(-1,0),P(-1,d),P(1,d),P(1,0),t,[[u0,0.004],[u0,v],[u1,v],[u1,0.004]]);HJR.n++;tono();
    if(n>0.5){const a=P(-0.8,0),b=P(0.8,0);hojasContra([a[0],a[2]],[b[0],b[2]],[ox,oz],Math.min(y[0],y[1])+0.012,d*0.8,0.06,aRand((Math.abs(x*37+z*61)|0)+9));}}; // donde más se juntan, con volumen
  for(const [p,q,a] of VR.soleras)if(R()<Math.hypot(q[0]-p[0],q[1]-p[1])/C.cada)junta((p[0]+q[0])/2,(p[1]+q[1])/2,-a[0],-a[1]);
  const borde=(a,b,f)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<2)return;const u=(b[0]-a[0])/L,v=(b[1]-a[1])/L;for(let t=r(1,C.cada);t<L-1;t+=C.cada*r(0.6,1.4))f(a[0]+u*t,a[1]+v*t,-v,u);};
  for(const P of [...Object.values(AV_LOSAS),PZ_BORDE])P.forEach((a,i)=>borde(a,P[(i+1)%P.length],(x,z,nx,nz)=>{const s=pzDentro(P,x+nx*0.3,z+nz*0.3)?-1:1;junta(x+nx*s*0.02,z+nz*s*0.02,nx*s,nz*s);}));
  VR.soleras.length=0;
}
