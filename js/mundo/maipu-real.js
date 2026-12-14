/* Metrorunners · js/mundo/maipu-real.js — el sector Plaza de Maipú a escala real (primer corte, ?prueba=real).
   Lee MAIPU_REAL (maipu-real-datos.js, generado por tools/maipu-real.js) y arma: veredas y plaza con solera de 0,15 m donde
   no hay calzada, los 122 edificios con su planta y su alto reales (paredes con ventanas, techo plano y choques en franjas
   de 1 m) y los árboles del modelo. Sin carteles ni nombres a la vista. Script clásico: el orden de carga de index.html importa. */
"use strict";
const MAIPU_REAL_ON=!!(PRUEBA&&PRUEBA.includes("real"));
const MR_ESTILO={comercial:["c0","c1","s2","g1"],residencial:["h0","h1","k0","k2"],salud:["k1"],financiero:["g2"],
  "servicios publicos":["s0","s1","s3"],servicios:["s4"],religioso:["p0"],transporte:["g0"],"espacio publico":["p1"],
  entretenimiento:["c0"],menor:["p1","s2","c1"]};
if(MAIPU_REAL_ON)CONFIG.jugador.inicio={x:95,y:0.2,z:-88}; // al centro de la Plaza Mayor real
// franjas de 1 m a lo largo de z: los tramos de x que caen dentro del polígono (choques en cajas alineadas a los ejes)
function mrFranjas(P,paso){
  let z0=Infinity,z1=-Infinity;
  for(let i=1;i<P.length;i+=2){z0=Math.min(z0,P[i]);z1=Math.max(z1,P[i]);}
  const out=[];let prev=null;
  for(let z=z0;z<z1-0.05;z+=paso){
    const zb=Math.min(z+paso,z1),zm=(z+zb)/2,xs=[];
    for(let i=0,j=P.length-2;i<P.length;j=i,i+=2){
      const xi=P[i],zi=P[i+1],xj=P[j],zj=P[j+1];
      if((zi>zm)!==(zj>zm))xs.push(xi+(zm-zi)*(xj-xi)/(zj-zi));
    }
    xs.sort((a,b)=>a-b);
    const tr=[];for(let k=0;k+1<xs.length;k+=2)tr.push([xs[k],xs[k+1]]);
    // une con la franja anterior si los tramos casi no cambian (menos cajas)
    if(prev&&prev.tr.length===tr.length&&tr.every((t,k)=>Math.abs(t[0]-prev.tr[k][0])<0.3&&Math.abs(t[1]-prev.tr[k][1])<0.3)){prev.z1=zb;continue;}
    prev={z0:z,z1:zb,tr};out.push(prev);
  }
  return out;
}
function maipuReal(){
  const M=MAIPU_REAL,SOL=0.15,VER="r|"+hx(0x6e6a64),VER_C="r|"+hx(0x55524d),PLZ_="p|"+hx(0x8a8276),SEND="q|"+hx(0x9a9286);
  // veredas y plaza: losa "f" (la usan losaEn, los árboles y el mobiliario) con su solera
  const losa=(r,key)=>{
    const [x0,x1,z0,z1]=r,w=x1-x0,d=z1-z0;
    addBox((x0+x1)/2,0,(z0+z1)/2,w,SOL,d,"f");
    if(SIN_DIBUJO)return;
    quad(key,[x0,SOL,z1],[x1,SOL,z1],[x1,SOL,z0],[x0,SOL,z0],0,1,0,w/2.4,d/2.4);
    quad(VER_C,[x0,0,z1],[x1,0,z1],[x1,SOL,z1],[x0,SOL,z1],0,0,1,w/3,0.05);
    quad(VER_C,[x1,0,z0],[x0,0,z0],[x0,SOL,z0],[x1,SOL,z0],0,0,-1,w/3,0.05);
    quad(VER_C,[x1,0,z1],[x1,0,z0],[x1,SOL,z0],[x1,SOL,z1],1,0,0,d/3,0.05);
    quad(VER_C,[x0,0,z0],[x0,0,z1],[x0,SOL,z1],[x0,SOL,z0],-1,0,0,d/3,0.05);
  };
  for(const r of M.veredas)losa(r,VER);
  for(const r of M.plazas)losa(r,PLZ_);
  // senderos de la plaza: franjas de baldosa apenas sobre la losa
  if(!SIN_DIBUJO)for(const [w,P] of M.senderos){
    if(!w)continue;
    for(let i=0;i+3<P.length;i+=2){
      const ax=P[i],az=P[i+1],bx=P[i+2],bz=P[i+3],L=Math.hypot(bx-ax,bz-az);if(L<0.1)continue;
      const nx=-(bz-az)/L*w/2,nz=(bx-ax)/L*w/2,y=losaEn((ax+bx)/2,(az+bz)/2)+0.012;
      quad(SEND,[ax+nx,y,az+nz],[bx+nx,y,bz+nz],[bx-nx,y,bz-nz],[ax-nx,y,az-nz],0,1,0,L/2,w/2);
    }
  }
  // edificios
  for(const [id,cat,h,P] of M.edificios){
    const est=MR_ESTILO[cat]||MR_ESTILO.menor,fach="w|"+est[id%est.length];
    // sentido: área con signo en (x,z); se recorre en sentido horario para que las paredes miren hacia afuera
    let A=0;for(let i=0,j=P.length-2;i<P.length;j=i,i+=2)A+=P[j]*P[i+1]-P[i]*P[j+1];
    const n=P.length/2,pt=k=>{const q=A<0?k:(n-1-k);return [P[q*2],P[q*2+1]];};
    if(!SIN_DIBUJO){
      for(let k=0;k<n;k++){
        const [ax,az]=pt(k),[bx,bz]=pt((k+1)%n),L=Math.hypot(bx-ax,bz-az);if(L<0.05)continue;
        const nx=-(bz-az)/L,nz=(bx-ax)/L;
        quad(fach,[ax,0,az],[bx,0,bz],[bx,h,bz],[ax,h,az],nx,0,nz,L/6,h/12);
      }
      const pts=[];for(let k=0;k<n;k++){const [x,z]=pt(k);pts.push(new THREE.Vector2(x,z));}
      const techo=roofKey([0x3a3c40,0x44403a,0x34383c][id%3]);
      for(const [a,b,c] of THREE.ShapeUtils.triangulateShape(pts,[])){
        const p=[pts[a],pts[b],pts[c]];
        // normal hacia arriba: (b-a)×(c-a) en y = dz1*dx2 - dx1*dz2 > 0
        const up=(p[1].y-p[0].y)*(p[2].x-p[0].x)-(p[1].x-p[0].x)*(p[2].y-p[0].y)>0;
        const [q0,q1,q2]=up?p:[p[0],p[2],p[1]];
        quad(techo,[q0.x,h,q0.y],[q1.x,h,q1.y],[q2.x,h,q2.y],[q2.x,h,q2.y],0,1,0,1,1);
      }
    }
    for(const f of mrFranjas(P,1))for(const [x0,x1] of f.tr)
      if(x1-x0>0.05)addBox((x0+x1)/2,0,(f.z0+f.z1)/2,x1-x0,h,f.z1-f.z0,"b");
  }
  // árboles del modelo: algunos secos (ciudad muerta)
  for(const [x,z] of M.arboles)tree(x,z,rng()<0.3?"dead":"lush",losaEn(x,z));
}
