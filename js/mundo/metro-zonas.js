/* Metrorunners · js/mundo/metro-zonas.js — PM-01 por zonas, en nivel 1, dentro de la mezanina de metro-real.js: la esclusa de la entrada, el mando de Rubén,
   la enfermería, el taller y las habitaciones. Cada una tiene su piso marcado, su letrero colgado y su propia luz.
   K: las herramientas de construir de metro-real.js. Los puestos de cada persona y desde dónde se usa cada cosa están en CONFIG (oficios, enfermeria, taller).
   Corre también en el servidor, por los choques. Script clásico: va antes de metro-real.js. */
"use strict";
window.metroZonas=function(K){
  const {THREE,group,box,caja2,choque,luz,pieza,bar,lienzo,material,papeles,basura,rnd,add,F,X1}=K,Q=Math.PI/2,L={}; // L: la luz de cada zona, que sube con el nivel (metro-niveles.js)
  // piso de la zona: linóleo o goma encima del granito, y su borde pintado a mano, gastado
  function piso(x0,z0,x1,z1,color,borde,kind="liso"){
    caja2(x0,F,z0,x1,F+.012,z1,kind,color,{rough:.92});
    const l=(a,b,c,d)=>caja2(a,F,b,c,F+.018,d,"liso",borde,{rough:.95}),t=.07;
    for(let x=x0;x<x1-.1;x+=1.1){const e=Math.min(x1,x+rnd(.75,1.1));l(x,z0,e,z0+t);l(x,z1-t,e,z1);}
    for(let z=z0;z<z1-.1;z+=1.1){const e=Math.min(z1,z+rnd(.75,1.1));l(x0,z,x0+t,e);l(x1-t,z,x1,e);}
  }
  // letrero de la estación, repintado por la guardia: cuelga de dos cables y se lee por los dos lados
  function letrero(txt,x,z,franja,w=2.1){
    const h=.42,y=F+2.62,t=lienzo(512,104,(g,W,H)=>{
      g.fillStyle="#1c355f";g.fillRect(0,0,W,H);g.fillStyle=franja;g.fillRect(0,0,26,H);
      g.fillStyle="#e9e7dc";g.font="700 50px Arial,Helvetica,sans-serif";g.textBaseline="middle";g.fillText(txt,46,H/2+3,W-62);
      for(let i=0;i<420;i++){g.fillStyle=`rgba(24,24,22,${rnd(.05,.32)})`;g.fillRect(rnd(0,W),rnd(0,H),rnd(1,6),rnd(1,3));}
      for(let i=0;i<9;i++){g.fillStyle="rgba(74,48,30,.35)";g.fillRect(rnd(0,W),0,rnd(2,5),rnd(12,60));}});
    t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;const m=new THREE.MeshStandardMaterial({map:t,roughness:.7});
    for(const s of[-1,1]){const g=new THREE.PlaneGeometry(w,h);if(s<0)g.rotateY(Math.PI);g.translate(x,y+h/2,z+s*.026);group.add(new THREE.Mesh(g,m));}
    caja2(x-w/2-.02,y-.02,z-.024,x+w/2+.02,y+h+.02,z+.024,"liso",0x23282c,{rough:.6});
    for(const u of[-.4,.4])bar([x+u*w,y+h,z],[x+u*w,F+5,z],.008,"liso",0x1b1d1e);
  }
  // cortina de lona en un riel, con sus pliegues; choca
  function cortina(x0,z0,x1,z1,color,alto=2.05){
    const L=Math.hypot(x1-x0,z1-z0),n=Math.round(L/.17),ex=x0===x1,A=[x0,F+alto+.06,z0],B=[x1,F+alto+.06,z1];bar(A,B,.018,"acero",0x7c848a,{metal:.5});
    for(const p of[A,B])bar([p[0],F,p[2]],[p[0],F+alto+.1,p[2]],.022,"acero",0x7c848a,{metal:.5});
    for(let i=0;i<n;i++){const t=(i+.5)/n,o=(i%2?1:-1)*.028;box(x0+(x1-x0)*t+(ex?o:0),F+.1,z0+(z1-z0)*t+(ex?0:o),ex?.012:L/n+.02,alto-.08,ex?L/n+.02:.012,"liso",i%2?color:color-0x080808,{rough:.95,rotY:(i%2?1:-1)*.32});}
    choque(Math.min(x0,x1)-.05,F,Math.min(z0,z1)-.05,Math.max(x0,x1)+.05,F+alto,Math.max(z0,z1)+.05);
  }
  // un dibujo sobre el piso o un muro, con lo que no se pinta transparente. sube: m sobre el piso
  function calco(w,h,W,H,pinta,o={}){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:lienzo(W,H,pinta),transparent:true,depthWrite:false,roughness:.95,polygonOffset:true,polygonOffsetFactor:-2,...o}));m.receiveShadow=true;group.add(m);return m;}
  // la franja de peligro a lo ancho de las dos hojas, con la pintura saltada, y el nombre a plantilla
  function franja(x,z){
    const m=calco(3.1,.44,1024,146,(g,W,H)=>{g.clearRect(0,0,W,H);g.fillStyle="#1a1b1a";g.fillRect(0,0,W,58);g.fillStyle="#a88a2c";for(let i=-1;i<18;i++){g.beginPath();g.moveTo(i*62,58);g.lineTo(i*62+31,58);g.lineTo(i*62+73,0);g.lineTo(i*62+42,0);g.fill();}
      g.fillStyle="#c9c2aa";g.font="700 62px Arial,Helvetica,sans-serif";g.textBaseline="middle";g.fillText("PM-01",96,108);g.textAlign="right";g.fillText("SALIDA",W-96,108);
      g.globalCompositeOperation="destination-out";for(let i=0;i<900;i++){g.fillStyle=`rgba(0,0,0,${rnd(.15,.7)})`;const s=rnd(1,7);g.fillRect(rnd(0,W),rnd(0,H),s*rnd(.5,2.5),s*.6);}});
    m.rotation.y=-Q;m.position.set(x,F+2.02,z);
  }
  /* ---- el piso con uso: por donde pasa la gente queda más oscuro y opaco, y un luche con tiza que alguien dibujó ---- */
  function uso(){
    const X0=44,Z0=-91,W=18,H=21,e=48,P=(x,z)=>[(x-X0)*e,(z-Z0)*e],R=[[[61,-77.2],[57.5,-77],[54,-76],[49.2,-72.4],[47.6,-68]],[[58,-77.2],[55.4,-79],[55.2,-83.5],[53,-88],[52,-91]],[[60.5,-77.5],[59,-82],[58.5,-88]],[[48.2,-74],[47.4,-80],[48,-86],[50.5,-91]]];
    const m=calco(W,H,W*e,H*e,g=>{g.clearRect(0,0,W*e,H*e);for(const L of R)for(let i=1;i<L.length;i++){const [a,b]=[P(...L[i-1]),P(...L[i])],d=Math.hypot(b[0]-a[0],b[1]-a[1]);
      for(let k=0;k<d/3;k++){const t=rnd(0,1),o=(rnd(-1,1)+rnd(-1,1))*.5,x=a[0]+(b[0]-a[0])*t+o*42,y=a[1]+(b[1]-a[1])*t+o*42,s=rnd(12,46),q=g.createRadialGradient(x,y,0,x,y,s);q.addColorStop(0,`rgba(46,36,24,${rnd(.03,.08)})`);q.addColorStop(1,"rgba(46,36,24,0)");g.fillStyle=q;g.fillRect(x-s,y-s,2*s,2*s);}
      for(let k=0;k<d/16;k++){const t=k*16/d,n=k%2?1:-1,A=Math.atan2(b[1]-a[1],b[0]-a[0]);g.save();g.translate(a[0]+(b[0]-a[0])*t+rnd(-26,26),a[1]+(b[1]-a[1])*t+rnd(-26,26));g.rotate(A+rnd(-.25,.25)+(i%2?0:Math.PI));g.fillStyle=`rgba(38,30,20,${rnd(.08,.2)})`;g.beginPath();g.ellipse(0,n*4,5.5,2.4,0,0,7);g.ellipse(-8,n*4,2.6,2,0,0,7);g.fill();g.restore();}}});
    m.rotation.x=-Q;m.position.set(X0+W/2,F+.004,Z0+H/2);
    const l=calco(3.5,1.15,1024,336,(g,W,H)=>{g.clearRect(0,0,W,H);g.lineCap="round";g.lineJoin="round";g.font="700 82px 'Segoe Print','Bradley Hand','Comic Sans MS',cursive";g.textAlign="center";g.textBaseline="middle";let n=1;const s=122;
      const caja=(x,y)=>{for(let k=0;k<3;k++){g.strokeStyle=`rgba(236,232,216,${[.95,.6,.4][k]})`;g.lineWidth=[10,6,4][k];g.beginPath();for(const [a,b] of[[0,0],[s,0],[s,s],[0,s],[0,0]])g.lineTo(x+a+rnd(-3,3),y+b+rnd(-3,3));g.stroke();}g.fillStyle="rgba(240,236,220,.95)";g.fillText(n++,x+s/2,y+s/2+6);};
      for(const [i,dos] of[[0,0],[1,0],[2,0],[3,1],[4,0],[5,1]]){const x=20+i*s;if(dos){caja(x,H/2-s);caja(x,H/2);}else caja(x,H/2-s/2);}
      g.strokeStyle="rgba(236,232,216,.75)";g.lineWidth=7;g.beginPath();g.arc(20+6*s,H/2,s*.95,-Math.PI/2,Math.PI/2);g.stroke();g.fillStyle="rgba(240,236,220,.95)";g.font="700 46px 'Segoe Print','Bradley Hand','Comic Sans MS',cursive";g.fillText("cielo",28+6.45*s,H/2);
      g.globalCompositeOperation="destination-out";for(let i=0;i<1500;i++){g.fillStyle=`rgba(0,0,0,${rnd(.1,.6)})`;g.fillRect(rnd(0,W),rnd(0,H),rnd(1,5),rnd(1,3));}});
    l.rotation.set(-Q,0,Math.PI-.12);l.position.set(52.6,F+.006,-74.4);
  }
  /* ---- estar: un rincón junto al comedor, con sillón, carrete de mesa y las cartas a medio jugar ---- */
  function estar(){
    const x=46.2,z=-77.3;caja2(x-1.5,F,z-1.5,x+1.3,F+.012,z+1.5,"liso",0x3c4a4c,{rough:1});caja2(x-1.35,F+.012,z-1.35,x+1.15,F+.017,z+1.35,"liso",0x526264,{rough:1});
    pieza("sillon",x-1.25,F,z,Q,[1,.9,2.4]);pieza("carrete",x+.15,F,z,.3,[.95,.6,.95]);pieza("silla",x+1.05,F,z-.55,-Q-.3,[.42,.8,.5]);pieza("silla",x+.3,F,z+1.15,Math.PI+.2,[.42,.8,.5]);pieza("maletas",x-1.2,F,z-1.85,.4,[.9,.6,.7]);
    for(let i=0;i<9;i++)box(x+.15+rnd(-.28,.28),F+.605+i*.0012,z+rnd(-.28,.28),.063,.001,.088,"liso",i%3?0xe4dcc6:0x8a3a30,{rotY:rnd(0,3),rough:.6});
    bar([x+.38,F+.6,z+.22],[x+.38,F+.69,z+.22],.036,"liso",0x8fa3ad,{rough:.45});
  }
  /* ---- la esclusa: la compuerta blindada por el lado de adentro. Afuera es el pie de la escalera de la explanada (cierre-pm01.js) ---- */
  function esclusa(){
    const a=-80,b=-72.9,z=-77.2,x=X1;
    caja2(x-.02,F,a,x+.2,F+2.9,b,"hormigon",0x8a8a84,{rough:.9});choque(x,F,a,x+.3,F+2.9,b);
    for(const s of[-1,1]){const c=z+s*.8;caja2(x-.16,F,c-.78,x-.02,F+2.7,c+.78,"acero",0x59625f,{metal:.35,rough:.7});
      for(const y of[.05,.9,1.75,2.5])caja2(x-.23,F+y,c-.76,x-.15,F+y+.14,c+.76,"acero",0x454d4b,{metal:.35,rough:.75});
      bar([x-.2,F+.2,c-.62],[x-.2,F+.88,c+.62],.03,"acero",0x3b4241,{metal:.4});bar([x-.2,F+1.05,c+.62],[x-.2,F+1.72,c-.62],.03,"acero",0x3b4241,{metal:.4});
    }
    franja(x-.236,z);
    for(const u of[-1.72,1.72])caja2(x-.26,F,z+u-.12,x,F+2.9,z+u+.12,"acero",0x4b5250,{metal:.4,rough:.7,solido:true});
    bar([x-.3,F+1.12,z-.75],[x-.3,F+1.12,z+.75],.04,"acero",0x8a9296,{metal:.6,rough:.4});                                     // la tranca
    {const g=new THREE.TorusGeometry(.21,.02,12,44);g.rotateY(Q);g.translate(x-.33,F+1.42,z+.42);group.add(new THREE.Mesh(g,material("acero",0x7a2a1c,{metal:.45,rough:.55})));}
    caja2(x-.3,F+2.72,z-.2,x-.1,F+2.86,z+.2,"liso",0xffe2b0,{em:.9});
    for(const [y0,y1,g] of [[.03,.86,.013],[.86,1.06,.004],[1.2,1.72,.009],[1.72,1.86,.004],[1.86,2.66,.007]])caja2(x-.1,F+y0,z-g,x-.05,F+y1,z+g,"liso",0xa9d2f0,{em:1});                                                    // por la junta de las hojas se ve la luz de afuera
    // piso de rejilla donde se sacude uno la ceniza, sacos en ángulo, casilleros y banca para ponerse la máscara
    piso(58.9,-79.6,62.1,-74.8,0x3b3f3e,0x8a7328,"goma");
    pieza("sacos",56.6,F,-80.2,.35,[1.9,.6,.7]);pieza("sacos",56.8,F,-74.4,-.3,[1.9,.6,.7]);
    pieza("lockers",61.75,F,-83.4,-Q,[.7,2.2,3.1]);pieza("banca",60,F,-83.4,Q,[.45,.5,2]);pieza("filtros",61.8,F,-73.4,-Q,[.6,1.7,1.2]);
    luz(59,F+3.6,-77.8,0xe3e6e2,1.6,20);
    alijo();
  }
  /* ---- el alijo: casilleros y dos repisas de fierro con tablas. Lo guardado se pone encima según lo que haya (recibe-vista.js); se abre desde ciclo-base.js ---- */
  function alijo(){
    const R=CONFIG.volver.reservas,C=R.casilleros,z0=-70.46,z1=-69.78,acero=0x4b5250,m={metal:.4,rough:.7};
    pieza("lockers",C.x,F,C.z,Math.PI,null,C.talla);
    for(const [a,b,H] of R.repisas){
      const alto=H[H.length-1]+.55;
      for(const x of[a+.03,b-.03])for(const z of[z0+.03,z1-.03])caja2(x-.025,F,z-.025,x+.025,F+alto,z+.025,"acero",acero,m);
      for(const x of[a+.03,b-.03]){bar([x,F+.25,z0+.03],[x,F+alto-.1,z1-.03],.009,"acero",acero,m);bar([x,F+.25,z1-.03],[x,F+alto-.1,z0+.03],.009,"acero",acero,m);} // los tirantes en cruz de cada costado
      for(const h of[...H,alto]){for(const z of h===alto?[z1-.01]:[z0+.01,z1-.01])caja2(a+.03,F+h-.075,z-.012,b-.03,F+h-.025,z+.012,"acero",acero,m);if(h!==alto)for(let i=0;i<4;i++){const d=(z1-z0)/4;caja2(a,F+h-.025,z0+i*d+.006,b,F+h,z0+(i+1)*d-.006,"liso",i%2?0x6e5a3e:0x7a6446,{rough:.95});}}
    }
    choque(R.repisas[0][0],F,z0,R.repisas[1][1],F+2.1,z1);letrero("ALIJO",C.x,-70.95,"#c79a3c",1.5);
  }
  /* ---- comedor: lo primero que se ve de la gente al entrar. Mesa larga bajo una lámpara, la estufa con su cañón, la loza de cada uno, ropa tendida y ampolletas ---- */
  function comedor(){
    const x=51.6,z=-80.6,m=.82;
    piso(48.3,-83.6,54.9,-77.9,0x54483c,0xa38a4a);
    caja2(49.2,F+.012,-82.2,54.1,F+.022,-79,"liso",0x5f3a30,{rough:1});caja2(49.4,F+.022,-82,53.9,F+.027,-79.2,"liso",0x7a4a38,{rough:1});
    for(const u of[-1.12,1.12])pieza("mesa",x+u,F,z,0,[2.2,m,1.24]);
    caja2(x-1.7,F+m,z-.24,x+1.75,F+m+.006,z+.26,"liso",0x8c9a86,{rough:1}); // un paño a lo largo
    for(const [u,v,g] of[[-1.6,-1.08,.15],[-2.62,0,Q+.08],[.7,-1.08,.2],[-1.2,1.13,Math.PI+.2],[.1,1.08,Math.PI-.15],[1.4,1.26,Math.PI-.35],[2.75,-.1,-Q-.2]])pieza("silla",x+u,F,z+v,g,[.42,.8,.5]);
    // pantalla de lata sobre la mesa, con su ampolleta
    bar([x,F+2.12,z],[x,F+5.2,z],.01,"liso",0x1b1d1e);{const g=new THREE.CylinderGeometry(.05,.34,.24,24,1,true),h=g.clone(),b=new THREE.SphereGeometry(.06,12,10);h.scale(.97,1,.97);h.index.array.reverse();for(const q of[g,h])q.translate(x,F+2,z);b.translate(x,F+1.93,z);add(g,"liso",0x2f5548,{metal:.3,rough:.5});add(h,"liso",0xffd9a0,{em:.55});add(b,"liso",0xffc878,{em:1});}
    pieza("estufa",49.4,F,-83.1,0,[1.9,1.6,.9]);pieza("viveres",52.2,F,-83.2,0,[1.3,1.1,.6]);pieza("hielera",53.6,F,-83.1,.2,[.65,.45,.4]);
    // el cajón de las conservas y la tarima de los bidones; lo que tienen encima sube y baja (vecinos-falta.js)
    for(const [dy,h] of[[.02,.085],[.125,.085],[.23,.085]])for(const s of[-1,1]){caja2(50.78,F+dy,-83.24+s*.16-.01,51.28,F+dy+h,-83.24+s*.16+.01,"liso",0x7d6040,{rough:.95});caja2(51.03+s*.25-.01,F+dy,-83.4,51.03+s*.25+.01,F+dy+h,-83.08,"liso",0x6f5438,{rough:.95});}
    caja2(50.77,F+.32,-83.41,51.29,F+.34,-83.07,"liso",0x86684a,{rough:.95});choque(50.77,F,-83.41,51.29,F+.62,-83.07);
    for(const d of[-.1,0,.1])caja2(54.38+d-.04,F+.105,-83.58,54.38+d+.04,F+.128,-82.7,"liso",0x7a6248,{rough:.95});for(const d of[-.4,0,.4])caja2(54.24,F+.012,-83.14+d-.03,54.52,F+.105,-83.14+d+.03,"liso",0x64503a,{rough:.95});choque(54.24,F,-83.58,54.52,F+.55,-82.7);
    // la mesa puesta: platos, tazones y cucharas, uno por persona, la olla al medio y el pan
    const loza=[0xd8d2c0,0xb9c4bb,0x8fa3ad,0xc9a25e];
    [[-1.6,-.42],[-2.02,0],[.7,-.42],[-1.2,.42],[.1,.42],[1.4,.42]].forEach(([u,v],i)=>{const X=x+u,Z=z+v,s=Math.sign(v),t=(y,a,b,c,h)=>bar([X+a,F+y,Z+b],[X+a,F+y+h,Z+b],c,"liso",loza[i%4],{rough:.45});
      t(m+.004,0,0,.115,.014);t(m+.004,.2,-s*.1,.04,.085);}); // los tazones y las cucharas se mueven: vecinos-objetos.js
    bar([x+.95,F+m+.006,z],[x+.95,F+m+.2,z],.15,"acero",0x7c848a,{metal:.5,rough:.45});bar([x+.95,F+m+.2,z],[x+.95,F+m+.212,z],.158,"acero",0x9aa1a6,{metal:.5,rough:.4});bar([x+.95,F+m+.21,z],[x+.95,F+m+.245,z],.022,"liso",0x23282c);
    box(x-.75,F+m+.006,z+.02,.42,.03,.24,"liso",0x7a5a3a,{rotY:.15,rough:.9});box(x-.8,F+m+.036,z+.02,.24,.09,.12,"liso",0xb07a3e,{rotY:.3,rough:1});
    // ropa tendida entre dos postes, atrás de la estufa, y ampolletas alrededor
    const y=F+2.25,a=48.5,b=54.7,Z=-84.1;for(const X of[a,b]){bar([X,F,Z],[X,F+3,Z],.03,"acero",0x59625f,{metal:.4});choque(X-.05,F,Z-.05,X+.05,F+3,Z+.05);bar([X,F+2.95,-77.8],[X,F+5,-77.8],.008,"liso",0x1b1d1e);} // adelante cuelgan del techo, para no tapar la mesa
    bar([a,y,Z],[b,y,Z],.007,"liso",0xc9bfa2);
    [[.55,.62,.8,0x7a3f35],[1.35,.5,.62,0xc9bfa2],[2.15,.85,1.05,0x4f6470],[3.2,.42,.7,0x7d6a3c],[3.85,.6,.55,0xd8d2c0],[4.75,.95,1.15,0x5a6b4c],[5.6,.4,.62,0x8a5a3a]].forEach(([u,w,h,c],i)=>{
      for(let k=0;k<5;k++)box(a+u+(k-2)*w/5,y-h+.012*(k%2),Z+(k%2?.012:-.012),w/5+.006,h-.012*(k%2),.012,"liso",c,{rotY:(k%2?1:-1)*.14,rough:1});
      for(const s of[-.42,.42])box(a+u+s*w,y-.03,Z,.014,.07,.03,"liso",0xb79a68);});
    guirnalda([a,F+2.95,-77.8],[b,F+2.95,-77.8],13,.3);guirnalda([a,F+2.95,Z],[a,F+2.95,-77.8],13,.35);guirnalda([b,F+2.95,Z],[b,F+2.95,-77.8],13,.35);guirnalda([a,F+2.95,-77.8],[45.1,F+2.95,-75.9],8,.3);bar([45.1,F+2.95,-75.9],[45.1,F+5,-75.9],.008,"liso",0x1b1d1e); // y una más hacia el rincón del sillón
    if(!(typeof SIN_DIBUJO!=="undefined"&&SIN_DIBUJO)){ // el halo de cada una y, más grande, el de la lámpara
      const halo=(L,tam,op)=>{const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(L,3));const o=new THREE.Points(g,new THREE.PointsMaterial({map:glowTex,color:0xffa03c,size:tam,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));o.name="halo_comedor";group.add(o);};
      halo(AMP.splice(0),.55,.8);halo([x,F+1.9,z],1.3,.5);
    }
  }
  // guirnalda de ampolletas entre dos puntos, con su comba
  const AMP=[];function guirnalda(a,b,n,baja){let p=a;for(let i=1;i<=n;i++){const t=i/n,q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-Math.sin(t*Math.PI)*baja,a[2]+(b[2]-a[2])*t];bar(p,q,.008,"liso",0x1b1d1e);if(i<n){const g=new THREE.SphereGeometry(.04,10,8);g.scale(1,1.25,1);g.translate(q[0],q[1]-.065,q[2]);add(g,"liso",0xffb45c,{em:1});AMP.push(q[0],q[1]-.065,q[2]);}p=q;}}
  /* ---- mando: la radio, Rubén, la mesa del mapa y las credenciales de la cuadrilla (intro-cuadrilla.js) ---- */
  function mando(){
    piso(49.4,-60.4,57,-52.7,0x4a4437,0xa38a4a);letrero("MANDO",48.5,-60.4,"#c79a3c",1.6);
    pieza("tactica",53.6,F,-57.4,0,[2.6,.9,1.36]);pieza("archivador",56.4,F,-59.7,-Q,[.8,1.5,.9]);pieza("silla",53.5,F,-55.9,Math.PI-.3,[.42,.8,.5]);
    pieza("lampara",53.6,F,-57.4,.4);papeles(52.4,-59,55,-55.4,F+.01,14);
    for(const t of [CONFIG.tablero.pie,CONFIG.volver.pizarra])choque(t.x-.9,F,t.z-.06,t.x+.9,F+1.9,t.z+.06); // el tablero de misiones (tablero-vista.js) y la pizarra de al lado (pendientes-vista.js)
    L.mando=luz(54,F+2.9,-56.4,0xffcf86,1.6,15);
  }
  /* ---- enfermería: dos camillas, biombo con la cruz verde y los remedios que quedan. Se usa desde CONFIG.enfermeria ---- */
  function enfermeria(){
    const x=CONFIG.enfermeria.x,z=CONFIG.enfermeria.z-1.1;
    piso(49.8,-69.4,57,-61.5,0x9aa39a,0x2f7d5a);letrero("ENFERMERÍA",48.5,-68.9,"#2f8f63",2.3);
    pieza("camilla",x,F,z,0,[2.3,.75,1]);pieza("suero",x+1.35,F,z-.5,.5);
    caja2(x-1.2,F+.12,z-1.15,x+1.2,F+1.8,z-1.08,"liso",0xc9cdc4,{solido:true,rough:.9});
    for(const [w,h,y] of[[.62,.2,1.11],[.2,.62,.9]])box(x,F+y,z-1.07,w,h,.02,"liso",0x2f8f63,{rough:.8});
    for(const u of[-1.2,1.2])box(x+u,F,z-1.115,.06,1.85,.3,"acero",0x7c848a,{metal:.5});
    pieza("camilla",53.2,F,-68.1,0,[2.3,.75,1]);pieza("remedios",56.5,F,-68,-Q,[.8,1.4,.9]);pieza("vitrina",56.6,F,-65.9,-Q,[.55,2.1,1.3]);pieza("botiquin",56.1,F,-61.9,Math.PI,[.8,.6,.7]);
    cortina(50,-69.3,56.8,-69.3,0xb9c4bb);cortina(49.9,-69.2,49.9,-66.6,0xb9c4bb);
    pieza("banca",48.7,F,-64.2,Q,[.45,.5,2]);
    L.enfermeria=luz(53.4,F+3.2,-65.4,0xe6f2ec,1.75,15);
  }
  /* ---- taller y armería: el banco, los fierros y las municiones ---- */
  function taller(){
    piso(50.6,-49.8,57.9,-39.9,0x34363a,0xb08a2c,"goma");letrero("TALLER",48.5,-49.4,"#c0702c",1.6);
    pieza("banco",56,F,-44.6,-Q,[.9,.9,2.7]);pieza("herramientas",56.1,F,-42.2,-Q,[.6,1,.8]);
    pieza("municiones",52.2,F,-49.2,0,[1.4,1.05,.55]);pieza("estante",55.2,F,-49.3,0,[2.4,2.4,.6]);
    pieza("compresor",51.6,F,-41.2,Q,[.7,.95,1.3]);pieza("carrete",51.3,F,-43.4,.4,[1,.6,1]);pieza("foco",52.2,F,-46.9,-.9,[.7,1.6,.7]);pieza("bidones",57.2,F,-40.4,-Q,[.6,.5,.7]);
    basura(51,-47.5,54.5,-41,F,8);
    L.taller=luz(54.2,F+3.1,-44.8,0xffdc9a,1.65,15);
  }
  /* ---- habitaciones: cuatro piezas con cortina en la zona pagada norte, y un rincón para sentarse ---- */
  function habitaciones(){
    piso(46.6,-102.3,57.6,-91.6,0x54483c,0x7d6a4a);letrero("HABITACIONES",53,-91.1,"#8a5a3a",2.5);
    const W=2.6,C=[0x6b6a52,0x5b5148,0x57616a,0x6e5444];
    for(let i=0;i<=4;i++){const x=46.9+i*W;caja2(x-.03,F,-102.3,x+.03,F+2.1,-99.7,"liso",i%2?0x7b7466:0x6c6558,{solido:true,rough:.95});caja2(x-.05,F,-99.76,x+.05,F+2.2,-99.66,"acero",0x4a4e50,{metal:.4});}
    for(let i=0;i<4;i++){const x=46.9+i*W;pieza("litera",x+.62,F,-101.15,Q,[1,1.75,2.05]);pieza(i%2?"baul":"casillero",x+2,F,-101.9,0,i%2?[.85,.5,.55]:[.9,1.95,.6]);
      cortina(x+.08,-99.7,x+1.15,-99.7,C[i]);bar([x+1.15,F+2.11,-99.7],[x+W,F+2.11,-99.7],.018,"acero",0x7c848a,{metal:.5});}
    // lo común: alfombra, mesa, sillón
    caja2(49.6,F+.012,-97.6,54.4,F+.024,-94,"liso",0x5f3a30,{rough:1});caja2(49.8,F+.024,-97.4,54.2,F+.028,-94.2,"liso",0x6d4a3a,{rough:1});
    pieza("mesa",52,F,-95.8,0,[2.2,.82,1.2]);for(const [x,z,g] of[[51.4,-96.9,.2],[52.7,-94.7,Math.PI-.3],[53.6,-95.9,-Q]])pieza("silla",x,F,z,g,[.42,.8,.5]);
    pieza("sillon",47.6,F,-95.2,Q,[1,.9,2.4]);pieza("comoda",57.1,F,-97.6,-Q,[.6,1.2,1]);pieza("maletas",57,F,-93.2,.7,[.9,.6,.7]);pieza("lampara",52,F,-95.8,1.2);
    L.habitaciones=luz(52,F+2.8,-96.6,0xffb877,1.75,18);
  }
  /* ---- vestidor: un gancho por vocación contra el muro del oriente (CONFIG.vestidor). Los trajes los cuelga js/juego/vestidor.js cuando alguien está cerca ---- */
  function vestidor(){
    const V=CONFIG.vestidor,n=V.orden.length,a=V.z-V.paso/2-.06,b=V.z+V.paso*(n-.5)+.06,x=V.x;
    piso(x-2.1,a,X1,b,0x3f3d38,0x6f8a94,"goma");letrero("VESTIDOR",x-1.5,b+.3,"#6f8a94",1.8);
    caja2(X1-.09,F+.25,a,X1-.03,F+2.35,b,"liso",0x5b4a36,{rough:.95});for(let i=1;i<6;i++)caja2(X1-.095,F+.25+i*.35,a,X1-.028,F+.262+i*.35,b,"liso",0x382d21,{rough:1});
    bar([x,F+V.alto,a],[x,F+V.alto,b],.02,"acero",0x9aa2a6,{metal:.6,rough:.4});
    for(let i=0;i<=n;i+=2){const z=V.z+V.paso*(i-.5);bar([x,F+V.alto,z],[X1-.05,F+V.alto,z],.016,"acero",0x7c848a,{metal:.5});}
    caja2(X1-.5,F+2.42,a,X1-.03,F+2.46,b,"liso",0x4d3f2e,{rough:.95});   // repisa, con lo que quedó de cada uno
    for(let i=0;i<9;i++)box(X1-.27,F+2.46,a+.35+i*.58,rnd(.2,.34),rnd(.12,.24),rnd(.25,.42),"liso",[0x57616a,0x6b6a52,0x4a3f36][i%3],{rotY:rnd(-.2,.2),rough:.95});
    for(let i=0;i<n;i++){const z=V.z+V.paso*i,v=V.orden[i],c=parseInt((vocInfo(v)?.color||"#888888").slice(1),16);
      caja2(x-.12,F+.012,z-V.paso/2+.05,x-.02+.4,F+.02,z+V.paso/2-.05,"liso",0x2c2b28,{rough:1});caja2(X1-.11,F+2.2,z-.2,X1-.085,F+2.3,z+.2,"liso",0xd8d2c0,{rough:.9});caja2(X1-.115,F+2.2,z-.2,X1-.083,F+2.3,z-.13,"liso",c,{rough:.8});}
    choque(x-.22,F,a,X1+.1,F+2,b);
  }
  /* ---- el ventilador que gira alguien cuando no hay corriente: aro, marco, eje, soporte de la rueda y la manga de lona. Lo que se mueve lo pone vecinos-objetos.js ---- */
  function ventilador(){
    const [x,z]=CONFIG.vecinosVista.ventilador,y=F+1.02,[wx,,wz]=CONFIG.vecinosVista.rueda,A=0x4c5450,B=0x8a9296,m={metal:.4,rough:.7};
    const cil=(r,l,cz,kind,c,o)=>{const g=new THREE.CylinderGeometry(r,r,l,40,1,true);g.rotateX(Q);const h=g.clone();h.scale(.985,.985,1);h.index.array.reverse();for(const q of[g,h]){q.translate(x,y,cz);add(q,kind,c,o);}};
    cil(.56,.34,z,"acero",A,m);for(const d of[-.17,.17]){const g=new THREE.TorusGeometry(.56,.022,10,40);g.translate(x,y,z+d);add(g,"acero",B,{metal:.5,rough:.45});}
    for(let i=0;i<4;i++){const a=i*Q/2,c=Math.cos(a)*.55,s=Math.sin(a)*.55;bar([x-c,y-s,z+.18],[x+c,y+s,z+.18],.006,"acero",B,{metal:.5});}
    for(const r of[.2,.36]){const g=new THREE.TorusGeometry(r,.005,6,36);g.translate(x,y,z+.18);add(g,"acero",B,{metal:.5});}
    for(const s of[-1,1]){caja2(x+s*.6-.03,F,z-.03,x+s*.6+.03,F+1.12,z+.03,"acero",A,m);caja2(x+s*.6-.03,F,z-.4,x+s*.6+.03,F+.06,z+.4,"acero",A,m);}
    caja2(x-.63,F+.37,z-.03,x+.63,F+.43,z+.03,"acero",A,m);
    caja2(wx-.035,F,wz-.135,wx+.035,F+.92,wz-.065,"acero",A,m);caja2(wx-.25,F,wz-.3,wx+.25,F+.05,wz+.1,"acero",A,m);
    for(let i=0;i<7;i++){const g=new THREE.CylinderGeometry(.55-(i%2)*.035,.55-((i+1)%2)*.035,.26,30,1,true);g.rotateX(Q);g.translate(x,y,z-.3-i*.26);add(g,"liso",0x5b6258,{rough:1});}
    choque(wx-.3,F,wz-.3,x+.65,F+1.6,z+.2);choque(x-.6,F,z-2.1,x+.6,F+1.6,z+.2);
  }
  uso();esclusa();comedor();ventilador();estar();vestidor();mando();enfermeria();taller();habitaciones();metroNiveles({...K,guirnalda},L);
};
