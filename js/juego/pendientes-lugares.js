/* Metrorunners · js/juego/pendientes-lugares.js — lo que hay donde iba cada uno de «Lo pendiente», para que el lugar cuente de quién era sin leer nada: el velorio con su retrato y sus velas,
   la mesa puesta para el almuerzo, el maniquí de la tienda y lo que quedó sobre los escritorios. Se agrega al mueble cuando ya se midió, y deja libre el medio, donde va la cosa.
   Usa las piezas y los materiales de pendientes-cosas.js. Medidas en metros, con la base en y=0 y el frente hacia +z.
   Solo dibujo. Script clásico: va después de pendientes-cosas.js. */
"use strict";
const plTorno=(g,P,mat,x,y,z,n=24)=>pcPone(g,new THREE.LatheGeometry(P.map(p=>new THREE.Vector2(...p)),n),mat,x,y,z);
const _plMats={};
const plMat=(k,f)=>_plMats[k]||(_plMats[k]=f());
const plLoza=()=>plMat("loza",()=>new THREE.MeshStandardMaterial({color:0xb4b0a2,roughness:0.24,metalness:0.02,side:THREE.DoubleSide}));
// plato de loza visto desde arriba: el filo azul gastado, dos saltaduras y el polvo de meses en el fondo
const plPlato=()=>plMat("plato",()=>pcCara(512,512,(c,w)=>{const m=w/2;c.fillStyle="#d3cfc2";c.fillRect(0,0,w,w);const q=c.createRadialGradient(m,m,20,m,m,150);q.addColorStop(0,"rgba(120,104,76,.26)");q.addColorStop(1,"rgba(120,104,76,.04)");c.fillStyle=q;c.fillRect(0,0,w,w);
  c.strokeStyle="#4d6276";c.lineWidth=9;c.beginPath();c.arc(m,m,232,0,5.2);c.stroke();c.lineWidth=6;c.beginPath();c.arc(m,m,232,5.3,6.1);c.stroke();c.strokeStyle="rgba(77,98,118,.6)";c.lineWidth=2.5;c.beginPath();c.arc(m,m,218,0,6.3);c.stroke();c.strokeStyle="rgba(90,76,54,.22)";c.lineWidth=3;c.beginPath();c.arc(m,m,146,0,6.3);c.stroke();
  for(const [a,r] of [[0.7,7],[3.9,5]]){c.fillStyle="#5b4b3a";c.beginPath();c.arc(m+Math.cos(a)*246,m+Math.sin(a)*246,r,0,6.3);c.fill();}},{roughness:0.26,side:THREE.DoubleSide}));
// sombra de apoyo, blanda y del tamaño de la cosa
function plSombra(g,w,d,x,y,z,ry=0){const o=pcPlano(g,w*1.7,d*1.7,x,y+0.0015,z,plMat("sombra",()=>{const c=document.createElement("canvas");c.width=c.height=64;const q=c.getContext("2d"),r=q.createRadialGradient(32,32,8,32,32,32);r.addColorStop(0,"rgba(0,0,0,.8)");r.addColorStop(0.55,"rgba(0,0,0,.42)");r.addColorStop(1,"rgba(0,0,0,0)");q.fillStyle=r;q.fillRect(0,0,64,64);return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false});}),-1.5708,0,ry);o.castShadow=o.receiveShadow=false;}
// un marco parado, con lo que se le dibuje. f(c, ancho, alto)
function plMarco(g,w,h,x,y,z,ry,mat,f){
  const o=new THREE.Group();o.position.set(x,y,z);o.rotation.set(-0.2,ry,0,"YXZ");g.add(o);const b=0.02;
  pcCaja(o,w,h,0.008,0,h/2,-0.006,pcMat(0x3a2c20,0.9));for(const s of [-1,1]){pcCaja(o,b,h,0.018,s*(w-b)/2,h/2,0.002,mat);pcCaja(o,w-b*2,b,0.018,0,h/2+s*(h-b)/2,0.002,mat);}
  pcPlano(o,w-b*2,h-b*2,0,h/2,0.0015,pcCara(300,Math.round(300*(h-b*2)/(w-b*2)),f,{roughness:0.4}),0);pcCaja(o,0.03,h*0.8,0.006,0,h*0.38,-0.045,pcMat(0x3a2c20,0.9),0.22);return o;
}
// un retrato de estudio, viejo y desteñido: todo con el borde blando, como una foto pasada por los años. gente: [x, tamaño, [ropa de un lado, del otro], pelo, ¿largo?, ¿mayor?, y]
function plRetrato(c,w,h,gente){
  const z=(x,y,rx,ry,col,b=0,g=0)=>{c.save();c.filter=b?`blur(${b}px)`:"none";c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,g,0,6.3);c.fill();c.restore();};
  const q=c.createRadialGradient(w*0.42,h*0.36,10,w/2,h*0.5,h*0.72);q.addColorStop(0,"#a8926e");q.addColorStop(0.6,"#7a6549");q.addColorStop(1,"#3a2d1f");c.fillStyle=q;c.fillRect(0,0,w,h);
  for(const [x,s,ropa,pelo,larga,edad,Y0=0.37] of gente){
    const X=w*x,Y=h*Y0,e=(dx,dy,rx,ry,col,b=0,g=0)=>z(X+dx*s,Y+dy*s,rx*s,ry*s,col,b*s,g);
    if(larga){e(0,14,50,64,pelo,3);e(-34,46,17,46,pelo,4,0.1);e(34,46,17,46,pelo,4,-0.1);}
    // el cuerpo: hombros caídos, con la luz de un lado
    c.save();c.filter=`blur(${1.6*s}px)`;const r=c.createLinearGradient(X-100*s,0,X+100*s,0);r.addColorStop(0,ropa[0]);r.addColorStop(1,ropa[1]);c.fillStyle=r;c.beginPath();c.moveTo(X-108*s,h+10);c.bezierCurveTo(X-108*s,Y+104*s,X-70*s,Y+84*s,X-24*s,Y+68*s);c.lineTo(X+24*s,Y+68*s);c.bezierCurveTo(X+70*s,Y+84*s,X+108*s,Y+104*s,X+108*s,h+10);c.fill();
    if(!larga){c.fillStyle="#cbbd9f";c.beginPath();c.moveTo(X-23*s,Y+66*s);c.lineTo(X,Y+124*s);c.lineTo(X+23*s,Y+66*s);c.fill();c.fillStyle=ropa[1];c.beginPath();c.moveTo(X-6*s,Y+78*s);c.lineTo(X+6*s,Y+78*s);c.lineTo(X+9*s,Y+126*s);c.lineTo(X-9*s,Y+126*s);c.fill();}c.restore();
    e(1,54,larga?14:19,26,"#8d6b4a",3);e(8,58,14,18,"rgba(50,30,16,.5)",5); // el cuello, con la sombra del mentón
    e(-34,4,6,12,"#a07c57",2);e(34,4,6,12,"#70502f",2);
    e(0,2,33.5,44,"#b89268",1.5);e(0,22,25,25,"#b28b61",3); // la cara y la mandíbula
    e(-13,-8,18,28,"rgba(226,196,152,.55)",9);e(21,8,14,40,"rgba(66,40,20,.55)",8);e(0,40,20,8,"rgba(70,42,22,.35)",5);
    e(0,-26,37,23,pelo,2);e(-32,-10,6,larga?20:14,pelo,2.5);e(32,-10,6,larga?20:14,pelo,2.5);e(edad?0:4,-15,edad?27:26,edad?17:9,"#b28c63",2.6);if(!edad)e(-17,-22,14,8,pelo,3,-0.5);e(-10,-39,17,6,"rgba(210,190,150,.24)",5);
    for(const k of [-1,1]){e(k*13.5,-4,10,7,"rgba(70,42,24,.62)",3.4);e(k*13.5,-3,4.8,1.7,"#b99c78",0.9);e(k*13.5+0.5,-3,2.7,2.2,"#23170f",0.8);e(k*13.5,-5.6,7,1.4,"rgba(40,24,14,.85)",0.8);e(k*14,-13.5,9.5,2.1,edad?"#8d8068":"rgba(46,30,20,.85)",1.2,k*0.12);e(k*14,5,8,2,`rgba(80,50,28,${edad?0.42:0.14})`,1.6);}
    e(3.5,6,4,13,"rgba(84,52,28,.42)",2.6);e(-2,5,2.6,12,"rgba(232,204,162,.5)",2);e(0,16,7.5,3,"rgba(74,44,24,.5)",1.8);
    if(edad){for(const k of [-1,1])e(k*17,21,2.2,11,"rgba(80,50,28,.42)",2,k*-0.35);e(0,22.5,14,4,"#94886f",1.6);}
    if(edad)e(0,28,11,2,"#7a4a35",1);else{e(0,28.5,11,larga?2.8:2.1,larga?"#7e4433":"#7a4a35",1.1);for(const k of [-1,1]){e(k*11.5,26.4,2.6,1.6,"rgba(70,38,22,.6)",1.1);e(k*18,18,2,8,"rgba(80,50,28,.3)",2,k*-0.45);}}e(0,33.5,8,2.2,"rgba(74,44,24,.36)",1.8);
    // el pelo, con volumen
  }
  // la foto vieja: baja de contraste, sepia, grano, dobleces y el brillo del vidrio
  c.fillStyle="rgba(150,118,74,.2)";c.fillRect(0,0,w,h);for(let i=0;i<2600;i++){const v=Math.sin(i*91.7)*43758.5,x=(v-Math.floor(v))*w,u=Math.sin(i*37.3)*24634.6,y=(u-Math.floor(u))*h;c.fillStyle=i%2?"rgba(255,240,205,.09)":"rgba(28,16,8,.11)";c.fillRect(x,y,1.6,1.6);}
  for(let i=0;i<9;i++)z((i*97+40)%w,(i*151+30)%h,6+(i*13)%22,4+(i*7)%15,i%2?"rgba(236,216,176,.12)":"rgba(50,30,14,.14)",5,i);
  const g=c.createLinearGradient(0,0,w,h*0.8);g.addColorStop(0.18,"rgba(255,250,235,0)");g.addColorStop(0.26,"rgba(255,250,235,.12)");g.addColorStop(0.36,"rgba(255,250,235,.1)");g.addColorStop(0.42,"rgba(255,250,235,0)");c.fillStyle=g;c.fillRect(0,0,w,h);
  const v=c.createRadialGradient(w/2,h/2,h*0.3,w/2,h/2,h*0.68);v.addColorStop(0,"rgba(20,10,4,0)");v.addColorStop(1,"rgba(20,10,4,.5)");c.fillStyle=v;c.fillRect(0,0,w,h);
}
// vela gastada, con su charco y prendida
function plVela(g,x,y,z,h,r=0.021){
  const cera=pcMat(0xd6cba9,0.55);plTorno(g,[[0,0],[r*2.1,0],[r*2,0.004],[r*1.35,0.009],[r*1.06,0.02],[r,h*0.6],[r*0.97,h],[r*0.72,h-0.004],[0,h-0.007]],cera,x,y,z,18);
  for(let i=0;i<3;i++){const a=i*2.2+x*40,l=h*(0.3+i*0.14);const o=pcPone(g,new THREE.CapsuleGeometry(0.0042,l,3,6),cera,x+Math.cos(a)*r,y+h-l/2-0.004,z+Math.sin(a)*r);o.castShadow=false;}
  pcTubo(g,0.0014,0.012,x,y+h,z,pcMat(0x1a1512,0.9),0,0,0.15,5);
  const f=pcPone(g,plMat("gota",()=>new THREE.LatheGeometry([[0,0],[0.007,0.007],[0.0085,0.015],[0.005,0.03],[0,0.046]].map(p=>new THREE.Vector2(...p)),10)),plMat("llama",()=>new THREE.MeshBasicMaterial({color:0xffd9a0})),x,y+h+0.004,z);f.castShadow=f.receiveShadow=false;
  const b=new THREE.Sprite(plMat("brillo",()=>new THREE.SpriteMaterial({map:glowTex,color:0xff9a45,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0.55,fog:false})));b.scale.setScalar(0.3);b.position.set(x,y+h+0.02,z);g.add(b);
}
// un ramo que ya se secó, envuelto en papel
function plRamo(g,x,y,z,ry){
  const o=new THREE.Group();o.position.set(x,y,z);o.rotation.y=ry;g.add(o);const p=pcMat(0xbdb091,0.95),t=pcMat(0x5c5a38,0.95),F=[0xb9a98a,0x8d5a4a,0xc9bd9c];
  const c=plTorno(o,[[0.02,0],[0.04,0.1],[0.085,0.25],[0.1,0.27]],plMat("papel",()=>new THREE.MeshStandardMaterial({color:0xb5a888,roughness:0.95,map:pcUso(),side:THREE.DoubleSide})),0,0.05,0.12,9);c.rotation.x=-1.5708;c.scale.z=0.62;pcCaja(o,0.075,0.052,0.012,0,0.05,0.04,pcMat(0x1f1a1a,0.8));
  for(let i=0;i<13;i++){const a=i*2.4,r=0.018+(i%4)*0.017,X=Math.cos(a)*r*1.5,Y=0.055+Math.sin(a)*r*0.75,l=0.3+(i*0.037)%0.09;pcTubo(o,0.0028,0.16,X*0.8,Y,-0.1,t,1.5708,0,0,5);
    const k=pcMat(F[i%3],0.95);for(let j=0;j<6;j++){const b=j*1.047,m=pcPone(o,plMat("petalo",()=>new THREE.SphereGeometry(0.013,7,5)),k,X+Math.cos(b)*0.013,Y+Math.sin(b)*0.011,-l*0.62+(j%2)*0.004,b,0,0);m.scale.set(1,0.55,1.15);m.castShadow=j<2;}pcPone(o,plMat("boton",()=>new THREE.SphereGeometry(0.009,7,5)),pcMat(0x6a4c2c,0.95),X,Y,-l*0.62-0.007);}
}
const plTaza=(g,x,y,z,ry=0)=>{const l=plLoza();plTorno(g,[[0,0.002],[0.027,0],[0.034,0.012],[0.037,0.078],[0.0345,0.078],[0.031,0.014],[0,0.01]],l,x,y,z,20);pcPone(g,new THREE.TorusGeometry(0.022,0.0045,8,14,Math.PI),l,x+Math.cos(ry)*0.036,y+0.041,z-Math.sin(ry)*0.036,0,ry,-1.5708);};
const plCartel=(g,w,h,x,y,z,ry,f)=>{const o=new THREE.Group();o.position.set(x,y,z);o.rotation.y=ry;g.add(o);pcCaja(o,w,h,0.006,0,h/2,0,pcMat(0xcfc6ad,0.8),-0.28);pcPlano(o,w-0.008,h-0.008,0,h/2+0.001,0.0036,pcCara(420,Math.round(420*h/w),f),-0.28);pcCaja(o,w,0.004,0.05,0,0.002,-0.012,pcMat(0xcfc6ad,0.8));};
// escritorio de oficina de banco: cubierta gruesa, cajonera a un lado y patas al otro
function plEscritorio(g){
  const m=pcMat(0x5f4430,0.7),o=pcMat(0x4a3424,0.8),a=pcMat(0xa98a4c,0.4,0.8);ecSombra(g,0.98,0.5);pcCaja(g,0.98,0.036,0.5,0,0.742,0,m);pcCaja(g,0.92,0.07,0.44,0,0.69,0,o);pcCaja(g,0.34,0.63,0.44,0.29,0.345,0,o);pcCaja(g,0.55,0.34,0.016,-0.17,0.5,-0.2,o);
  for(let i=0;i<3;i++){pcCaja(g,0.3,0.185,0.016,0.29,0.565-i*0.2,0.226,m);pcTubo(g,0.0065,0.1,0.29,0.565-i*0.2,0.25,a,0,0,1.5708,10);for(const s of [-1,1])pcTubo(g,0.006,0.02,0.29+s*0.045,0.565-i*0.2,0.24,a,1.5708,0,0,8);}for(const z of [-0.19,0.19])pcCaja(g,0.05,0.66,0.05,-0.43,0.33,z,o);
}
const PEND_LUGAR={
  elena(g){ // el velorio, sobre la misma banca: el retrato con su cinta, las velas y el ramo
    const y=0.462;plMarco(g,0.27,0.35,-0.56,y,-0.05,0.18,pcMat(0x4d3420,0.5),(c,w,h)=>{plRetrato(c,w,h,[[0.5,1.32,["#3a332c","#1b1714"],"#8f8876",0,1]]);c.fillStyle="#120f0e";c.save();c.translate(w,h);c.rotate(-0.78);c.fillRect(-w,-94,w*2,34);c.restore();});
    for(const [x,z,h] of [[-0.83,0.06,0.17],[-0.77,-0.1,0.24],[-0.33,0.08,0.13],[-0.3,-0.09,0.21],[0.86,-0.07,0.19],[0.79,0.07,0.1]])plVela(g,x,y,z,h);
    for(const [x,z,r] of [[-0.83,0.06,0.09],[-0.77,-0.1,0.09],[-0.33,0.08,0.09],[-0.3,-0.09,0.09],[0.86,-0.07,0.09],[0.79,0.07,0.09]])plSombra(g,r,r,x,y,z);plSombra(g,0.4,0.13,0.5,y,0.02,1.35-1.5708);plSombra(g,0.3,0.1,-0.56,y,-0.06);
    plRamo(g,0.5,y+0.004,0.02,1.35);
    return{x:-0.55,y:0.95,z:0.35,col:0xff9a4a,k:1.5}; // la luz de las velas
  },
  jorge(g){ // la mesa que dejó puesta: diez puestos a la vista y el resto apilado
    const M=g.children[0].geometry;if(!M.boundingBox)M.computeBoundingBox();const y=M.boundingBox.max.y+0.001,f=pcMat(0xa9aba6,0.4,0.75),P=[[0,0],[0.062,0],[0.07,0.004],[0.108,0.019],[0.112,0.022],[0.106,0.0225],[0.068,0.0085],[0,0.006]],geo=new THREE.LatheGeometry(P.map(p=>new THREE.Vector2(...p)),28),V=geo.attributes.position,U=geo.attributes.uv;for(let i=0;i<V.count;i++)U.setXY(i,0.5+V.getX(i)*4.4,0.5+V.getZ(i)*4.4); // el dibujo, visto desde arriba
    const plato=(x,Y,z)=>pcPone(g,geo,plPlato(),x,Y,z,0,x*7,0);
    for(let i=0;i<5;i++)for(const s of [-1,1]){const x=-0.86+i*0.43,z=s*0.45;plSombra(g,0.22,0.22,x,y,z);plSombra(g,0.06,0.06,x+0.1,y,z-s*0.14);plato(x+Math.sin(i*5+s)*0.012,y,z);pcCaja(g,0.011,0.003,0.12,x+0.148,y+0.003,z+0.01,f,0,0.08*Math.sin(i*3+s),0);const c=pcPone(g,new THREE.SphereGeometry(0.02,12,8),f,x+0.148,y+0.005,z-0.062);c.scale.set(0.85,0.25,1.3);
      plTorno(g,[[0,0.002],[0.026,0],[0.033,0.072],[0.031,0.072],[0.0245,0.006],[0,0.006]],plMat("vaso",()=>new THREE.MeshStandardMaterial({color:0xb9cbc4,roughness:0.05,metalness:0.15,transparent:true,opacity:0.3,side:THREE.DoubleSide})),x+0.1,y,z-s*0.14,18);}
    plSombra(g,0.24,0.24,0.8,y,0.02);plSombra(g,0.24,0.24,0.53,y,-0.05);plSombra(g,0.31,0.31,-0.72,y,-0.02);
    for(let i=0;i<9;i++)plato(0.8+Math.sin(i*2)*0.004,y+i*0.0085,0.02+Math.cos(i*3)*0.004);for(let i=0;i<7;i++)plato(0.53+Math.sin(i*2)*0.004,y+i*0.0085,-0.05);
    const o=pcMat(0x8d918f,0.38,0.7);plTorno(g,[[0,0.004],[0.135,0],[0.145,0.012],[0.145,0.2],[0.153,0.205],[0.153,0.212],[0.139,0.21],[0.137,0.02],[0,0.012]],plMat("olla",()=>new THREE.MeshStandardMaterial({color:0x7f8583,roughness:0.4,metalness:0.65,map:pcUso(),side:THREE.DoubleSide})),-0.72,y,-0.02,36);
    for(const s of [-1,1])pcPone(g,new THREE.TorusGeometry(0.032,0.007,8,14,Math.PI),o,-0.72+s*0.147,y+0.16,-0.02,0,0,-s*1.5708);pcTubo(g,0.0055,0.34,-0.67,y+0.24,-0.04,o,0.25,0,-0.5,8);
    plCartel(g,0.17,0.1,0.44,y,0.2,0.3,(c,w,h)=>{pcPapel(c,w,h);c.textAlign="center";pcLetra(c,"40 puestos",w/2,104,62);pcLetra(c,"a la una",w/2,182,48);});
  },
  marta(g){ // el maniquí de costura al lado, con la huincha al cuello y el encargo prendido
    const o=new THREE.Group();o.position.set(-0.62,0,0.1);o.rotation.y=0.35;g.add(o);const f=pcMat(0x3b3f41,0.45,0.6),m=pcMat(0x6b4a2c,0.55);
    for(let i=0;i<3;i++){const a=i*2.094+0.3,l=pcTubo(o,0.011,0.25,Math.sin(a)*0.11,0.052,Math.cos(a)*0.11,f);l.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(-Math.sin(a),0.36,-Math.cos(a)).normalize());pcPone(o,new THREE.SphereGeometry(0.015,10,8),f,Math.sin(a)*0.225,0.014,Math.cos(a)*0.225);}
    pcTubo(o,0.013,0.75,0,0.46,0,f);pcTubo(o,0.022,0.03,0,0.76,0,m);
    const tela=plMat("lino",()=>pcCara(1024,512,(c,w,h)=>{c.fillStyle="#b7a688";c.fillRect(0,0,w,h);for(let i=0;i<9000;i++){c.fillStyle=i%2?"rgba(84,64,38,.09)":"rgba(255,246,222,.1)";c.fillRect((i*197.3)%w,(i*89.7)%h,i%4?1:7,i%4?5:1);}for(let i=0;i<9;i++){const X=(i*223+90)%w,Y=(i*131+60)%h,R=60+(i*37)%90,q=c.createRadialGradient(X,Y,0,X,Y,R);q.addColorStop(0,"rgba(96,72,42,.16)");q.addColorStop(1,"rgba(96,72,42,0)");c.fillStyle=q;c.fillRect(X-R,Y-R,R*2,R*2);}
      c.strokeStyle="rgba(70,46,24,.75)";c.lineWidth=2;for(const x of [0,256,512,768])for(let y=0;y<h;y+=9){c.beginPath();c.moveTo(x+1.5,y);c.lineTo(x+1.5,y+5);c.stroke();}},{roughness:0.97}));
    const t=plTorno(o,[[0,0.8],[0.1,0.8],[0.158,0.815],[0.166,0.86],[0.15,0.95],[0.118,1.05],[0.112,1.09],[0.125,1.17],[0.15,1.25],[0.155,1.3],[0.147,1.36],[0.125,1.41],[0.075,1.445],[0.05,1.46],[0.046,1.505],[0,1.508]],tela,0,0,0,36);t.scale.z=0.76;
    for(const s of [-1,1]){const b=pcPone(o,new THREE.SphereGeometry(0.056,16,12),tela,s*0.062,1.268,0.077);b.scale.set(1,0.95,0.7);const h=pcTubo(o,0.043,0.012,s*0.147,1.375,0,m,0,0,1.25,18);h.scale.z=0.85;}
    pcTubo(o,0.047,0.014,0,1.512,0,m,0,0,0,20);pcPone(o,new THREE.SphereGeometry(0.018,12,8),m,0,1.533,0);
    const h=new THREE.CatmullRomCurve3([[-0.075,1.17,0.125],[-0.083,1.3,0.128],[-0.066,1.43,0.07],[0,1.468,-0.05],[0.066,1.43,0.07],[0.08,1.3,0.132],[0.066,1.06,0.12]].map(p=>new THREE.Vector3(...p))),w=pcPone(o,new THREE.TubeGeometry(h,40,0.008,5),pcMat(0xc9a13f,0.7),0,0,0);w.castShadow=false; // la huincha de medir
    pcPlano(o,0.1,0.065,-0.012,1.17,0.112,pcCara(300,195,(c,w,h)=>{pcPapel(c,w,h,"#e4dcc4");pcLetra(c,"Sra. Olga",24,78,50);pcLetra(c,"para el sábado",24,142,36,"#7a2c22");}),-0.06,0,0.05);
  },
  ivan(g){ // el escritorio donde atendía ella: la foto de los dos, el timbre y el letrero que no alcanzó a sacar
    const y=0.741;plMarco(g,0.16,0.2,-0.255,y,-0.08,0.35,pcMat(0x7d6a45,0.45,0.3),(c,w,h)=>plRetrato(c,w,h,[[0.32,0.98,["#4a4f4e","#23211e"],"#2a1d14",0,0,0.36],[0.68,0.92,["#6b5a48","#33271d"],"#2c1c12",1,0,0.42]]));
    plCartel(g,0.21,0.105,0.05,y,-0.15,-0.05,(c,w,h)=>{c.fillStyle="#d8d0ba";c.fillRect(0,0,w,h);c.fillStyle="#2f5a4a";c.fillRect(0,0,w,58);c.textAlign="center";pcLetra(c,"ATENCIÓN AL PÚBLICO",w/2,42,34,"#e8e2cf",PC_IMP);pcLetra(c,"Vuelvo enseguida",w/2,142,48,"#33302a");});
    const o=pcMat(0xb49a58,0.28,0.85);pcTubo(g,0.04,0.012,0.25,y+0.006,0.07,pcMat(0x1c1c1d,0.6),0,0,0,24);const b=pcPone(g,new THREE.SphereGeometry(0.036,20,10,0,6.3,0,1.571),o,0.25,y+0.013,0.07);b.scale.y=0.8;pcTubo(g,0.005,0.014,0.25,y+0.047,0.07,o);plTaza(g,0.27,y,-0.1,-0.6);
  },
  rosa(g){ // lo que quedó de la mañana: los lápices, los cubos y el dibujo del que se fue temprano
    const y=0.741,C=[0x8a3a30,0x3f6374,0xa9842f,0x4f6b42,0x7a4a66];plTorno(g,[[0,0.002],[0.036,0],[0.036,0.1],[0.033,0.1],[0.033,0.006],[0,0.006]],plLoza(),0.27,y,-0.1,20);
    for(let i=0;i<8;i++){const a=i*0.9,o=new THREE.Group();o.position.set(0.27+Math.cos(a)*0.015,y+0.01,-0.1+Math.sin(a)*0.015);o.rotation.set(Math.sin(a)*0.17,0,-Math.cos(a)*0.17);g.add(o);const l=0.13+(i%3)*0.014;pcTubo(o,0.0042,l,0,l/2,0,pcMat(C[i%5],0.6),0,0,0,6);pcPone(o,new THREE.ConeGeometry(0.0042,0.014,6),pcMat(0xc2a071,0.85),0,l+0.007,0);}
    for(const [x,z,Y,r,i] of [[-0.29,-0.09,0,0.2,0],[-0.235,-0.1,0,-0.25,1],[-0.262,-0.095,0.05,0.5,2]])pcCaja(g,0.05,0.05,0.05,x,y+0.025+Y,z,pcCara(128,128,(c,w,h)=>{c.fillStyle=["#9a4a3c","#4a6f80","#a98a3c"][i];c.fillRect(0,0,w,h);c.fillStyle="#d8c9a4";c.fillRect(14,14,w-28,h-28);c.textAlign="center";pcLetra(c,"ABC"[i],w/2,100,92,["#7a2c22","#2c4a5a","#7a5a1c"][i],PC_IMP);}),0,r,0);
    pcPlano(g,0.2,0.145,-0.235,y+0.0015,0.095,pcCara(420,304,(c,w,h)=>{pcPapel(c,w,h,"#ded7c2");c.lineCap="round";const L=(k,n,P)=>{c.strokeStyle=k;c.lineWidth=n;c.beginPath();P.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();};L("#8a3a30",7,[[40,240],[40,130],[100,78],[160,130],[160,240],[40,240]]);L("#8a3a30",6,[[84,240],[84,186],[116,186],[116,240]]);for(const [x,s,k] of [[240,1.15,"#3f6374"],[310,0.72,"#a9842f"]]){L(k,6,[[x,240-64*s],[x,240-24*s],[x-14*s,240]]);L(k,6,[[x,240-24*s],[x+14*s,240]]);L(k,6,[[x-24*s,240-46*s],[x+24*s,240-46*s]]);c.beginPath();c.arc(x,240-82*s,17*s,0,6.3);c.stroke();}L("#4f6b42",8,[[16,252],[404,250]]);c.strokeStyle="#c08a2a";c.lineWidth=7;c.beginPath();c.arc(366,54,24,0,6.3);c.stroke();}),-1.5708,0,0.25);
  },
  gladys(g){ // el escritorio del que la acusó: la sumadora con su tira de papel, los libros, y la carta con que la echaron, timbrada en rojo
    const y=0.761,m=pcMat(0x9a927c,0.6),n=pcMat(0x26282a,0.6);pcCaja(g,0.15,0.045,0.19,0.345,y+0.023,-0.06,m,0,-0.12,0);pcCaja(g,0.146,0.03,0.07,0.353,y+0.058,-0.115,m,0.25,-0.12,0);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++)pcCaja(g,0.02,0.009,0.016,0.306+i*0.0265-j*0.0025,y+0.049,-0.045+j*0.0225+i*0.003,pcMat(i===3?0x7a3a2e:0xc9c1a8,0.6),0,-0.12,0);
    pcTubo(g,0.022,0.07,0.362,y+0.088,-0.15,pcMat(0xcfc7b0,0.95),0,-0.12,1.5708,18);const t=new THREE.CatmullRomCurve3([[0.36,0.11,-0.14],[0.355,0.115,-0.1],[0.332,0.17,-0.085],[0.298,0.165,-0.12],[0.285,0.12,-0.135]].map(([a,b,c])=>new THREE.Vector3(a,y+b,c)));
    { // la tira: una cinta plana, no un tubo
      const P=t.getPoints(24),v=[],u=[],x=[];P.forEach((p,i)=>{v.push(p.x,p.y,p.z-0.026,p.x,p.y,p.z+0.026);u.push(i/24,0,i/24,1);if(i<24)x.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);});const G=new THREE.BufferGeometry();G.setAttribute("position",new THREE.Float32BufferAttribute(v,3));G.setAttribute("uv",new THREE.Float32BufferAttribute(u,2));G.setIndex(x);G.computeVertexNormals();
      pcPone(g,G,pcCara(512,64,(c,w,h)=>{c.fillStyle="#d9d1bb";c.fillRect(0,0,w,h);for(let i=0;i<30;i++){c.fillStyle=i%9===8?"#7a2c22":"#4a443a";c.fillRect(i*17+6,20,4,26-(i*7)%9);}},{side:THREE.DoubleSide}),0,0,0);}
    plSombra(g,0.17,0.21,0.345,y,-0.06);plSombra(g,0.19,0.24,-0.37,y,-0.1);for(let i=0;i<2;i++){const a=[0.04,-0.07][i];pcCaja(g,0.17,0.026,0.23,-0.375,y+0.014+i*0.029,-0.115,pcMat([0x3d4a3c,0x5a2c26,0x2f3b4c][i],0.75),0,a,0);pcCaja(g,0.162,0.02,0.224,-0.371,y+0.014+i*0.029,-0.111,pcMat(0xc2b796,0.95),0,a,0);}
    pcPlano(g,0.17,0.23,-0.325,y+0.0025,0.125,pcCara(420,568,(c,w,h)=>{pcPapel(c,w,h,"#e0d9c4");pcLetra(c,"BANCO · CASA MATRIZ",34,56,24,"#4a4438",PC_IMP);pcLetra(c,"CARTA DE DESPIDO",34,112,42,"#2a241c",PC_IMP);pcLetra(c,"Sra. Gladys Araya, cajera",34,160,25,"#2a241c",PC_IMP);c.fillStyle="rgba(50,44,34,.62)";for(let i=0;i<9;i++)c.fillRect(34,190+i*22,i%4===3?210:w-74-(i*37)%50,5);
      pcLetra(c,"Falta en caja: todo lo del viernes",34,420,23,"#7a2c22",PC_IMP);c.save();c.translate(268,478);c.rotate(-0.22);c.strokeStyle="rgba(158,42,30,.85)";c.lineWidth=6;c.strokeRect(-112,-36,224,72);c.textAlign="center";pcLetra(c,"DESPEDIDA",0,16,44,"rgba(158,42,30,.85)",PC_IMP);c.restore();pcLetra(c,"J. M.",48,520,34,"#22305a");}),-1.5708,0,0.12);
    pcTubo(g,0.015,0.05,-0.375,y+0.094,-0.08,pcMat(0x5a3a22,0.5),0,0,0,14);pcCaja(g,0.055,0.016,0.03,-0.375,y+0.064,-0.08,n);
  },
  luis(g){ // el turno de noche: el termo con su taza, las llaves y la linterna
    const y=0.741,v=pcMat(0x35543f,0.45,0.3),f=pcMat(0xa9aba6,0.35,0.8);plTorno(g,[[0,0],[0.043,0],[0.045,0.008],[0.045,0.2],[0.036,0.225],[0.036,0.235]],v,-0.3,y,-0.13,26);plTorno(g,[[0.038,0],[0.038,0.055],[0.034,0.062],[0,0.063]],f,-0.3,y+0.232,-0.13,24);plTaza(g,0.3,y,-0.13,0.8);
    const L=new THREE.Group();L.position.set(0.31,y+0.024,0.08);L.rotation.y=0.35;g.add(L);pcTubo(L,0.017,0.13,0,0,0.02,pcMat(0x232527,0.5,0.4),1.5708,0,0,18);pcPone(L,new THREE.CylinderGeometry(0.025,0.018,0.04,20),pcMat(0x232527,0.5,0.4),0,0,-0.062,-1.5708);
    pcPone(g,new THREE.TorusGeometry(0.03,0.0025,6,26),f,-0.3,y+0.004,0.08,1.5708);for(let i=0;i<5;i++){const a=i*0.5-0.2,o=new THREE.Group();o.position.set(-0.3+Math.sin(a)*0.03,y+0.004+i*0.0016,0.08+Math.cos(a)*0.03);o.rotation.y=a;g.add(o);const k=pcMat(i%2?0xa98a4c:0x9b9d98,0.35,0.8);pcTubo(o,0.011,0.003,0,0,0.012,k,0,0,0,14);pcCaja(o,0.007,0.003,0.044,0,0,0.04,k);pcCaja(o,0.012,0.003,0.008,0.004,0,0.056,k);}
  }
};
// lo de un lugar, sobre su mueble ya puesto. Devuelve su luz, si tiene
function pendLugarDe(q,g){
  const l=PEND_LUGAR[q.id]&&PEND_LUGAR[q.id](g);if(!l)return null;
  const c=Math.cos(q.iba.giro),s=Math.sin(q.iba.giro),L={...l,x:q.iba.x+l.x*c+l.z*s,y:q.iba.y+l.y,z:q.iba.z-l.x*s+l.z*c,in:true,off:true};LS.push(L);return L;
}
