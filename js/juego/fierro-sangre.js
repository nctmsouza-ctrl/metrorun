/* Metrorunners · js/juego/fierro-sangre.js — el fierro queda manchado con lo que golpea: la sangre se pinta sobre la foto del arma, más cerca de la punta, y la lluvia la va lavando.
   Al empuñar un arma se calcula, de a poco, qué puntos de su foto se manchan primero (ruido en el espacio del arma: así la mancha sigue de una cara a otra); cada golpe sube el nivel.
   Solo cambia el arma del jugador de este PC, que lleva una copia de su material con la misma receta: así la tarjeta no arma ningún programa nuevo. Solo dibuja.
   Números en CONFIG.golpes.mancha. Solo navegador. Script clásico: va después de golpes-vista.js. */
"use strict";
const FIERRO=(function(){
  if(SIN_DIBUJO)return {pega(){},upd(){},toca:()=>null};
  const C=CONFIG.golpes.mancha,S={},NIV=3;let t=0;
  // ruido suave de 0 a 1
  const H=new Float32Array(4096),_r=aRand(9127);for(let i=0;i<4096;i++)H[i]=_r();
  const h3=(x,y,z)=>H[(x*73+y*179+z*283)&4095],s3=v=>v*v*(3-2*v);
  function ruido(x,y,z){const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=s3(x-i),v=s3(y-j),w=s3(z-k),L=(a,b,f)=>a+(b-a)*f;
    return L(L(L(h3(i,j,k),h3(i+1,j,k),u),L(h3(i,j+1,k),h3(i+1,j+1,k),u),v),L(L(h3(i,j,k+1),h3(i+1,j,k+1),u),L(h3(i,j+1,k+1),h3(i+1,j+1,k+1),u),v),w);}
  // la copia del arma id, con su foto en un lienzo; null mientras la foto no haya cargado
  function copia(id,m){
    if(S[id])return S[id];const M=m.material,T=M.map,I=T&&T.image,g=m.geometry;if(!C.punta[id]||!I||!I.width||!g.attributes.uv)return null;
    const c=mkCanvas(I.width,I.height),x=c.getContext("2d");x.drawImage(I,0,0);
    const tx=new THREE.CanvasTexture(c);for(const k of ["wrapS","wrapT","colorSpace","flipY","anisotropy","channel","magFilter","minFilter"])tx[k]=T[k];
    const mat=M.clone();mat.map=tx;mat.onBeforeCompile=M.onBeforeCompile;mat.customProgramCacheKey=M.customProgramCacheKey;const ya=PUERTA.ya.get(M);if(ya)PUERTA.ya.set(mat,ya); // misma receta: no espera en la puerta
    g.computeBoundingBox();const z0=g.boundingBox.min.z,ix=g.index;
    return S[id]={g,c,x,tx,mat,M,T,k:0,z0,fin:z0+C.punta[id],val:new Uint8Array(I.width*I.height),i:0,y:0,n:ix?ix.count:g.attributes.position.count,capas:[]};
  }
  // un triángulo de la punta: cuánto se mancha cada punto de su foto
  const _p=[[],[],[]];
  function tri(q,i){
    const P=q.g.attributes.position,U=q.g.attributes.uv,ix=q.g.index,W=q.c.width,HH=q.c.height;let zm=9;
    for(let k=0;k<3;k++){const v=ix?ix.getX(i+k):i+k,p=_p[k];p[0]=U.getX(v)*W;p[1]=U.getY(v)*HH;p[2]=P.getX(v);p[3]=P.getY(v);p[4]=P.getZ(v);zm=Math.min(zm,p[4]);}
    if(zm>q.fin)return;const [a,b,c]=_p,D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(Math.abs(D)<1e-6)return;
    const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0])-1)),x1=Math.min(W-1,Math.ceil(Math.max(a[0],b[0],c[0])+1)),y0=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1])-1)),y1=Math.min(HH-1,Math.ceil(Math.max(a[1],b[1],c[1])+1)),fu=1.2/Math.sqrt(Math.abs(D)); // fu: un punto de más por la orilla, para que no se vea la costura
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      const s=((x+0.5-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y+0.5-a[1]))/D,r=((b[0]-a[0])*(y+0.5-a[1])-(x+0.5-a[0])*(b[1]-a[1]))/D;if(s<-fu||r<-fu||s+r>1+fu)continue;
      const X=a[2]+(b[2]-a[2])*s+(c[2]-a[2])*r+7,Y=a[3]+(b[3]-a[3])*s+(c[3]-a[3])*r+7,Z=a[4]+(b[4]-a[4])*s+(c[4]-a[4])*r+7,cerca=1-(Z-7-q.z0)/(q.fin-q.z0);
      const v=0.52*ruido(X*34,Y*34,Z*17)+0.3*ruido(X*95,Y*95,Z*42)+0.18*ruido(X*310,Y*310,Z*150)+0.34*cerca; // estirado a lo largo: la sangre corre por el fierro
      q.val[y*W+x]=clamp(v/1.34*255,1,255);}
  }
  // de a poco: una parte de los triángulos por cuadro y después una franja de cada capa por cuadro
  function prepara(q){
    if(q.i<q.n){const t0=performance.now();while(q.i<q.n&&performance.now()-t0<1.5)for(let k=0;k<24&&q.i<q.n;k++,q.i+=3)tri(q,q.i);return;}
    if(q.capas.length>=NIV){q.listo=1;q.val=null;pinta(q);return;}
    const W=q.c.width,HH=q.c.height,n=Math.min(64,HH-q.y);if(!q.capa){q.capa=mkCanvas(W,HH);q.cx=q.capa.getContext("2d");}
    const D=q.cx.createImageData(W,n),d=D.data,o0=q.y*W,u=C.nivel[q.capas.length]/1.34*255;
    for(let i=0;i<W*n;i++){const v=q.val[o0+i]-u;if(v<=0)continue;const f=Math.min(1,v/26),o=i*4;d[o]=104-52*f;d[o+1]=14-7*f;d[o+2]=15-7*f;d[o+3]=Math.min(1,v/5)*(205+45*f);} // la orilla, delgada y más roja; el centro, casi negro
    q.cx.putImageData(D,0,q.y);q.y+=n;if(q.y>=HH){q.capas.push(q.capa);q.capa=null;q.y=0;}
  }
  function pinta(q){
    if(!q.listo)return;const x=q.x; // la foto se pide cada vez: al subirla a la tarjeta, preparar.js cierra la primera y deja otra
    x.globalAlpha=1;x.drawImage(q.T.image,0,0);
    q.capas.forEach((c,i)=>{const a=clamp(q.k*NIV-i,0,1);if(a>0){x.globalAlpha=a;x.drawImage(c,0,0);}});x.globalAlpha=1;q.tx.needsUpdate=true;
  }
  // un golpe que sangró; k: 1 = uno normal
  function pega(id,k){const q=S[id];if(!C.activa||efectosMudos||!q)return;q.k=Math.min(1,q.k+C.golpe*k);pinta(q);}
  function upd(dt){
    if(!C.activa||!C.punta[AR.id])return;
    const g=fpArma.g,m=g&&g.userData.id===AR.id&&g.children[0],q=S[AR.id]||m&&copia(AR.id,m);if(!q)return;if(!q.listo)prepara(q);
    for(const a of [fpArma.g,CUERPO.armaG]){const o=a&&a.userData.id===AR.id&&a.children[0];if(o&&o.material===q.M)o.material=q.mat;}
    if((t-=dt)>0)return;t=C.cada;if(q.k>0){q.k=Math.max(0,q.k-(rain.visible?C.lluvia:C.seco));pinta(q);} // solo la que se lleva en la mano
  }
  // hacia dónde se ve la punta del fierro que uno mismo lleva en primera persona: la herida queda bajo la hoja, no al centro del cuerpo. null en tercera persona
  const _a=new THREE.Vector3(),_b=new THREE.Vector3();
  function toca(id){
    const g=fpArma.g,m=g&&g.visible&&g.userData.id===id&&g.children[0];if(!FP||!m||!m.geometry)return null;
    if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();const B=m.geometry.boundingBox;
    const q=AR.tipo&&!AR.fuerte&&PEGI.n?AR.tipo:null,p=g.position.clone(),r=g.rotation.clone(); // el arma todavía está dibujada en el cuadro anterior: se mide en la postura en que toca
    if(q){const v=PEGI.v.map((o,i)=>lerp(o,q.fp.pega[i],q.da));g.rotation.set(0.95+v[0],0.25+v[1],0.1+v[2]);g.position.x+=v[3]-PEGV[3];g.position.y+=v[4]-PEGV[4];g.position.z+=v[5]-PEGV[5];}
    camera.updateMatrixWorld(true);m.updateWorldMatrix(true,false);m.localToWorld(_a.set((B.min.x+B.max.x)/2,(B.min.y+B.max.y)/2,B.min.z+0.08));
    g.position.copy(p);g.rotation.copy(r);
    return {o:camera.getWorldPosition(_b),d:_a.sub(_b).normalize()};
  }
  return {pega,upd,toca,_:S};
})();
