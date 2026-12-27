/* Metrorunners · js/mundo/maipu-real.js — el sector Plaza de Maipú a escala real (el único mapa del juego).
   Lee MAIPU_REAL (maipu-real-datos.js, generado por tools/maipu-real.js) y arma: veredas y plaza con solera de 0,15 m donde
   no hay calzada, los 122 edificios con su planta y su alto reales (paredes con ventanas, techo plano y choques en franjas
   de 1 m) y los árboles del modelo. Sin carteles ni nombres a la vista. Script clásico: el orden de carga de index.html importa. */
"use strict";
const MAIPU_REAL_ON=!PRUEBA; // false: la escena chica de las pruebas
// uso de cada categoría en edificio() (muebles-publico.js): kind de los pisos de arriba, g del primer piso
const MR_USO={comercial:["ofi","shop"],residencial:["res",null],salud:["hosp",null],financiero:["ofi","shop"],
  "servicios publicos":["ofi",null],servicios:["ofi","shop"],entretenimiento:["shop",null],menor:["res","shop"]};
const MR_GRANDE={116:"shop"}; // los dos centros comerciales: tiendas en todos los pisos
// lado de la fachada: el que mira a la calzada más cercana. En edificio() (setFr, arquitectura.js) el frente de "n" queda
// en el borde de z mayor, el de "s" en el de z menor, el de "e" en x mayor y el de "w" en x menor
function mrFachada(x0,x1,z0,z1){
  let best="s",bd=1e9;
  const lados={n:[(x0+x1)/2,z1+1],s:[(x0+x1)/2,z0-1],w:[x0-1,(z0+z1)/2],e:[x1+1,(z0+z1)/2]};
  for(const f in lados){const [px,pz]=lados[f];
    for(const [w,P] of MAIPU_REAL.calles)for(let i=0;i+3<P.length;i+=2){
      const d=segDist(px,pz,P[i],P[i+1],P[i+2],P[i+3])-w/2;if(d<bd){bd=d;best=f;}
    }}
  return best;
}
/* ---- Locales de los dos centros comerciales y de los centros médicos, piso por piso ----
   Investigados en el directorio del mall grande, reseñas públicas y fichas del mall chico (dic. 2026), con nombres genéricos.
   Cada local: [tipo de pieza que amuebla el juego, tabla de botín de su caja (botin.js) o null si no lleva caja, rótulo]. */
const MRL={
  super:["merc","commercial","SUPERMERCADO"],bodega:["nave","industrial","BODEGA"],farmacia:["shop","medical","FARMACIA"],
  flores:["shop","civilian","FLORERÍA"],cafe:["kit","commercial","CAFETERÍA"],pan:["kit","commercial","PANADERÍA"],
  cajero:["ofi","civic","CAJEROS"],juguetes:["shop","civilian","JUGUETERÍA"],medico:["hosp","medical","CENTRO MÉDICO"],
  pelu:["shop",null,"PELUQUERÍA"],estetica:["hosp","medical","ESTÉTICA"],bebe:["shop","civilian","TIENDA DE BEBÉ"],
  ninos:["shop",null,"ROPA INFANTIL"],medias:["shop",null,"CALCETERÍA"],juegos:["shop","lab","JUEGOS Y TECNOLOGÍA"],
  optica:["shop","medical","ÓPTICA"],cocina:["kit","commercial","COCINERÍA"],comedor:["lobby",null,"COMEDOR"],
  depto:["shop","civilian","TIENDA POR DEPARTAMENTOS"],rapida:["kit","commercial","COMIDA RÁPIDA"],
  homeo:["shop","medical","FARMACIA NATURAL"],carne:["merc","commercial","CARNICERÍA"],skate:["shop","civilian","DEPORTES"],
  calzado:["shop",null,"ZAPATERÍA"],celus:["shop","lab","CELULARES"],bazar:["shop","civilian","BAZAR"],
  caja:["ofi","civic","CAJA DE COMPENSACIÓN"],pagos:["ofi","civic","PAGOS"],dental:["hosp","medical","CLÍNICA DENTAL"],
  cambio:["ofi","civic","CASA DE CAMBIO"],libros:["ofi","lab","LIBRERÍA TÉCNICA"],boutique:["shop",null,"BOUTIQUE"],
  joyas:["shop","civic","JOYERÍA"],oficina:["ofi",null,"OFICINA"],box:["hosp",null,"BOX"],urgencia:["hosp","medical","URGENCIA"],
  kine:["hosp","medical","KINESIOLOGÍA"],imagen:["hosp","lab","IMAGENOLOGÍA"]
};
const MR_PROGRAMA={
  // mall grande de Pajaritos: 3 niveles (Matías). 1: súper y servicios · 2: salud y tiendas · 3: patio de comidas
  116:[["super","super","bodega","super","farmacia","flores","cafe","pan","cajero","juguetes","super"],
       ["medico","medico","medico","pelu","estetica","bebe","ninos","medias","juegos","optica","medico"],
       ["cocina","comedor","cocina","comedor","cocina","comedor","cocina","comedor","cocina","comedor","cocina"]],
  // mall chico de 5 de Abril: 2 pisos (Matías), locales de todo tipo
  117:[["depto","farmacia","rapida","farmacia","homeo","carne","skate","calzado","celus","bazar","depto"],
       ["caja","pagos","dental","cambio","libros","bebe","boutique","joyas","optica","oficina","pagos"]],
  // centros médicos: 6 y 5 pisos (Matías)
  // 118: en el primer piso, el centro comercial (súper, tiendas, farmacia); arriba, el centro médico
  118:[["super","farmacia","boutique","urgencia","calzado","super","bazar"],["box","medico","box","kine"],["box","medico","box"],["box","oficina","box"],["box","box","medico"],["oficina","box","box"]],
  2:[["kine","box","farmacia","box"],["box","kine","box","imagen"],["box","medico","box"],["box","box","oficina"],["oficina","box","box"]]
};
// pone el programa en las piezas (después de planificar, antes de amueblar: el detalle se arma al acercarse) y una caja por local
function mrProgramar(b,id,parte){
  const prog=MR_PROGRAMA[id];if(!prog)return;
  setFr(b.cx,b.cz,b.W,b.D,b.face,0.15);
  b.lv.forEach((L,li)=>{
    const lista=prog[Math.min(li,prog.length-1)];let n=parte*3;
    for(const r of L.rooms){
      if(r.t==="esc"||r.t==="hall")continue;
      const [t,tabla,rot]=MRL[lista[n++%lista.length]];r.t=t;r.uso=rot;
      if(!tabla||(r.u1-r.u0)*(r.v1-r.v0)<12)continue;
      const p=WP((r.u0+r.u1)/2,0,(r.v0+r.v1)/2);
      CONFIG.botin.cajas.push({id:"mr"+id+"-"+parte+"-"+li+"-"+n,rotulo:rot,x:+p[0].toFixed(2),y:+L.y.toFixed(2),z:+p[2].toFixed(2),tabla,da:{}});
    }
  });
}
/* ---- Fachadas de los edificios con nombre, según sus exteriores en Street View (dic. 2026) ----
   cinta: ventanas corridas de pilar a pilar en los pisos de arriba · opaco: pisos de arriba casi ciegos (paneles)
   aletas: pilares verticales cada 2 m (celosía de hormigón) · paneles: cajones de color sobre las vitrinas del primer piso */
const MR_FACHADA={
  116:{col:0xe4e4e0,mat:"stuc",cinta:1,cara:"e"},                         // mall grande: paneles blancos y vidrio verdoso arriba
  117:{col:0xcdbfa6,mat:"conc",opaco:1,cara:"n",paneles:[0x2e5f9e,0x3f8f5a,0xc9b07a,0xa8323e]}, // mall chico: hormigón beige y cajones de color
  118:{col:0xb8bcc0,mat:"conc",aletas:1,cara:"e"},                        // centro médico del centro comercial: torre con celosía
  2:{col:0xc8ccd0,mat:"stuc",cinta:1,cara:"s"},                           // centro médico de Chacabuco: revestimiento gris y ventanas corridas
  120:{col:0xc8ccd0,mat:"stuc",cinta:1}
};
function mrAjuste(id){
  const F=MR_FACHADA[id];if(!F)return null;
  return b=>{
    const porLado={};
    for(const o of b.op)if(o.t==="w"&&o.l>0)(porLado[o.s+o.l]||(porLado[o.s+o.l]=[])).push(o);
    if(F.cinta)for(const k in porLado){
      const L=porLado[k].sort((a,c)=>a.a0-c.a0),lv=b.lv[L[0].l];
      L.forEach((o,i)=>{if(i)o.a0=L[i-1].a1+0.3;o.Y0=lv.y+0.8;o.Y1=lv.y+lv.ch-0.12;});
    }
    if(F.opaco){const fuera=new Set();for(const k in porLado)porLado[k].forEach((o,i)=>{if(i%3)fuera.add(o);});b.op=b.op.filter(o=>!fuera.has(o));}
    if(F.aletas){const ya=new Set(b.pil.map(p=>p[0]+p[1].toFixed(1)));
      for(const s of "fb")for(let a=1;a<b.W-0.5;a+=2)if(!ya.has(s+a.toFixed(1)))b.pil.push([s,a]);}
  };
}
// cajones de color sobre las vitrinas (fachada principal, segundo piso), gastados
function mrPaneles(b,cols){
  setFr(b.cx,b.cz,b.W,b.D,b.face,0.15);
  const n=Math.max(2,Math.round(b.W/14)),w=b.W/n,lv=b.lv[1]||b.lv[0];
  for(let i=0;i<n;i++){
    if(i%5===3)continue; // uno se cayó
    const c=cols[i%cols.length],key=roofKey(dimc(c,0.62)),u=w*(i+0.5),y=lv.y+0.4,h=Math.min(3.2,lv.fh-0.6);
    const p=WP(u,0,-0.35),q=WP(u+1,0,-0.35),ax=Math.abs(q[0]-p[0])>0.5;
    box(p[0],y,p[2],ax?w-1.4:0.5,h,ax?0.5:w-1.4,key,key,false);
  }
}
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
const mrEnPumay=(x,z)=>x>pyX(PY_W)&&x<pyX(PY_E)&&z>pyZ(PY_N)&&z<pyZ(PY_S);
const mrEnPajaritos=(x,z)=>x>pyX(PJ_W)&&x<pyX(PJ_E)&&z>pyZ(PJ_N)&&z<pyZ(PJ_S);
function maipuReal(){
  const M=plazaMetroSin(MAIPU_REAL),SOL=0.15;
  vrMateriales();
  // veredas y plaza: losa "f" (la usan losaEn, los árboles y el mobiliario) con su solera
  const losa=(r0,tipo)=>{for(const r of rectMinus(r0[0],r0[1],r0[2],r0[3],[CONFIG.cityPoint.hoyo,CONFIG.estanque.hoyo].map(h=>({a0:h.x0,a1:h.x1,y0:h.z0,y1:h.z1}))))losa1(r,tipo);}; // sin tapar la bajada de City Point ni el pozo de la Cámara de Bombeo
  const losa1=(r,tipo)=>{
    const [x0,x1,z0,z1]=r,w=x1-x0,d=z1-z0;
    addBox((x0+x1)/2,0,(z0+z1)/2,w,SOL,d,"f");
    if(!SIN_DIBUJO)VR.losas.push([x0,x1,z0,z1,tipo]); // las dibuja veredas-acabado.js
  };
  for(const r of M.veredas)losa(r,1);
  for(const r of M.plazas)losa(r,2);
  // senderos de la plaza: pastelones algo más claros, apenas sobre la losa; donde el sendero cruza la calle no se pinta nada
  if(!SIN_DIBUJO)for(const [w,P] of M.senderos){
    if(!w)continue;
    for(let i=0;i+3<P.length;i+=2){
      const ax=P[i],az=P[i+1],bx=P[i+2],bz=P[i+3],L=Math.hypot(bx-ax,bz-az);if(L<0.1)continue;
      if(mrEnPumay((ax+bx)/2,(az+bz)/2)||mrEnPumay(ax,az)&&mrEnPumay(bx,bz))continue; // los pasillos del mall chico ya tienen su piso
      if(mrEnPajaritos((ax+bx)/2,(az+bz)/2)||mrEnPajaritos(ax,az)&&mrEnPajaritos(bx,bz))continue; // tampoco cruzan el mall grande
      const nx=-(bz-az)/L*w/2,nz=(bx-ax)/L*w/2,n=Math.ceil(L),en=t=>[lerp(ax,bx,t),lerp(az,bz,t)],alto=t=>{const [x,z]=en(t);return Math.min(losaEn(x+nx,z+nz),losaEn(x,z),losaEn(x-nx,z-nz));};
      for(let k=0;k<n;k++){const y=alto(k/n);if(y<0.1||Math.abs(alto((k+1)/n)-y)>0.01)continue;const [x0,z0]=en(k/n),[x1,z1]=en((k+1)/n);pzPiso("VR_BAL",[[x0+nx,z0+nz],[x1+nx,z1+nz],[x1-nx,z1-nz],[x0-nx,z0-nz]],y+0.012,VR.COL.sendero);}
    }
  }
  // edificios
  for(const [id,cat,h,pisos,P,rects] of M.edificios){
    if(id===117)continue; // el mall chico de 5 de Abril va hecho a mano (maipu-pumay.js)
    if(OR_HECHOS.has(id))continue; // la hilera de Alberto Llona que ya va a mano (maipu-oriente-base.js)
    if(id===118||id===3||id===2)continue; // City Point (maipu-citypoint.js) y el centro médico de Chacabuco (maipu-meds.js); el 3 es un volumen suelto dentro de su ala norte
    if(SUR_HECHOS.has(id))continue; // lo del sur de 5 de Abril que ya va a mano (maipu-sur-base.js)
    if(id===116)continue; // el mall grande de Pajaritos, también (maipu-pajaritos.js)
    if(rects.length&&MR_USO[cat]){ // fachada e interior del juego, en los rectángulos que cubren la planta
      // el edificio del juego suma la losa (0,15) y el antepecho (~0,85) sobre sus pisos: así el techo queda al alto real.
      // Si los pisos de la ficha no caben (menos de 2,45 m cada uno), van menos pisos y el mismo alto
      const nf=Math.max(1,Math.min(pisos,Math.floor((h-1)/2.45))),fh=Math.min(6,Math.max(2.45,(h-1)/nf)),[kind,g]=MR_GRANDE[id]?[MR_GRANDE[id],null]:MR_USO[cat];
      const F=MR_FACHADA[id]||{};
      rects.forEach(([x0,x1,z0,z1],n)=>{
        const b=edificio((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,nf,(n===0&&F.cara)||mrFachada(x0,x1,z0,z1),
          {fh,kind,g,seed:id*131+n*17+7,dmg:!MR_PROGRAMA[id]&&(id*7+n)%9===0,col:F.col,mat:F.mat,ajuste:mrAjuste(id)});
        mrProgramar(b,id,n);
        if(F.paneles&&n===0&&!SIN_DIBUJO)mrPaneles(b,F.paneles);
      });
      continue;
    }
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
  mrPumay();mrPajaritos();mrCityPoint();mrMeds();mrOriente();mrSur(); // los malls y la hilera de Alberto Llona
}
// lo último: la Plaza Mayor con sus avenidas ya está puesta
function maipuArboles(){
  // árboles del modelo: algunos secos (ciudad muerta)
  for(const [x,z] of plazaMetroSin(MAIPU_REAL).arboles)tree(x,z,rng()<0.3?"dead":"lush",losaEn(x,z));
}
// ?prueba=puertas: cuatro cuadras de casas y locales con puertas que se abren, se traban y se rompen (puertas.js). El Maipú real todavía no tiene ninguna
if(PRUEBA&&PRUEBA.includes("puertas"))for(let i=0;i<64;i++){const casa=i%4>0;
  edificio(-280+i%8*24,-90+(i>>3)*24,11,10,2,"n",{kind:casa?"casa":"shop",seed:900+i,ajuste:b=>{for(const o of b.op)if(casa&&o.t==="d2")o.t="d";}});}
