/* Metrorunners · js/juego/pendientes-oficios.js — donde se recoge lo de algunos de «Lo pendiente», con lo de su oficio: la mesa de la relojera, la tabla de planchar de la costurera, el rincón
   del fotógrafo, el mostrador de la joyería y el banco del carpintero. Cada mueble deja libre el medio, donde está la cosa; lo suelto se agrega cuando el mueble ya se midió.
   Usa las piezas de pendientes-cosas.js y pendientes-lugares.js. Medidas en metros, con la base en y=0 y el frente hacia +z.
   Solo dibujo. Script clásico: va después de pendientes-lugares.js. */
"use strict";
const poVidrio=()=>plMat("vidrio",()=>new THREE.MeshStandardMaterial({color:0xb9cbc8,roughness:0.06,metalness:0.2,transparent:true,opacity:0.2,depthWrite:false}));
const poGrupo=(g,x,y,z,ry=0)=>{const o=new THREE.Group();o.position.set(x,y,z);o.rotation.y=ry;g.add(o);return o;};
const poLinea=(g,P,r,mat,n=24)=>pcPone(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(...p))),n,r,6),mat,0,0,0);
// un palo entre dos puntos
function poPalo(g,a,b,r,mat,n=10){const A=new THREE.Vector3(...a),D=new THREE.Vector3(...b).sub(A),o=pcTubo(g,r,D.length(),a[0]+D.x/2,a[1]+D.y/2,a[2]+D.z/2,mat,0,0,0,n);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),D.normalize());return o;}
// rueda dentada: un disco con sus dientes y sus rayos
function poRueda(g,r,x,y,z,mat){
  const s=new THREE.Shape(),n=Math.round(r*1500);for(let i=0;i<n*2;i++){const a=i/n*Math.PI,R=i%2?r:r*0.88;i?s.lineTo(Math.cos(a)*R,Math.sin(a)*R):s.moveTo(Math.cos(a)*R,Math.sin(a)*R);}
  for(let k=0;k<4;k++){const h=new THREE.Path(),a=k*1.5708;h.moveTo(Math.cos(a+0.25)*r*0.3,Math.sin(a+0.25)*r*0.3);h.absarc(0,0,r*0.7,a+0.16,a+1.41,false);h.lineTo(Math.cos(a+1.32)*r*0.3,Math.sin(a+1.32)*r*0.3);s.holes.push(h);}
  return pcPone(g,new THREE.ExtrudeGeometry(s,{depth:0.0016,bevelEnabled:false,curveSegments:6}),mat,x,y,z,-1.5708);
}
const poEsfera=(k,cifras)=>plMat("esfera"+k,()=>pcCara(320,320,(c,w)=>{const m=w/2;c.fillStyle="#e2dbc6";c.fillRect(0,0,w,w);const q=c.createRadialGradient(m,m,m*0.3,m,m,m);q.addColorStop(0,"rgba(110,84,48,0)");q.addColorStop(1,"rgba(110,84,48,.38)");c.fillStyle=q;c.fillRect(0,0,w,w);
  c.strokeStyle="#2b241b";for(let i=0;i<60;i++){const a=i*0.10472;c.lineWidth=i%5?1.5:4;c.beginPath();c.moveTo(m+Math.cos(a)*146,m+Math.sin(a)*146);c.lineTo(m+Math.cos(a)*(i%5?138:130),m+Math.sin(a)*(i%5?138:130));c.stroke();}
  c.textAlign="center";if(cifras)["XII","I","II","III","IV","V","VI","VII","VIII","IX","X","XI"].forEach((t,i)=>{c.save();c.translate(m,m);c.rotate(i*0.5236);pcLetra(c,t,0,-100,30,"#2b241b","Georgia,serif");c.restore();});
  c.lineCap="round";for(const [a,l,n] of [[2.5,64,9],[-0.2,104,5]]){c.lineWidth=n;c.beginPath();c.moveTo(m-Math.cos(a)*14,m-Math.sin(a)*14);c.lineTo(m+Math.cos(a)*l,m+Math.sin(a)*l);c.stroke();}c.fillStyle="#2b241b";c.beginPath();c.arc(m,m,9,0,6.3);c.fill();},{roughness:0.35}));
/* ---- los muebles ---- */
// tabla de planchar abierta, con su funda gastada
function poPlanchar(g){
  const f=pcMat(0x9a9f9e,0.4,0.6),n=pcMat(0x232527,0.7),Y=0.86;ecSombra(g,1.05,0.42);
  const s=new THREE.Shape();s.moveTo(-0.6,-0.19);s.lineTo(0.28,-0.19);s.bezierCurveTo(0.48,-0.185,0.7,-0.09,0.7,0);s.bezierCurveTo(0.7,0.09,0.48,0.185,0.28,0.19);s.lineTo(-0.6,0.19);s.quadraticCurveTo(-0.64,0.19,-0.64,0.15);s.lineTo(-0.64,-0.15);s.quadraticCurveTo(-0.64,-0.19,-0.6,-0.19);
  const G=new THREE.ExtrudeGeometry(s,{depth:0.016,bevelEnabled:true,bevelSize:0.012,bevelThickness:0.012,bevelSegments:4,curveSegments:14}),P=G.attributes.position,U=G.attributes.uv;for(let i=0;i<P.count;i++)U.setXY(i,(P.getX(i)+0.66)/1.38,(P.getY(i)+0.2)/0.4);
  pcPone(g,G,plMat("funda",()=>pcCara(1024,300,(c,w,h)=>{c.fillStyle="#8f9a96";c.fillRect(0,0,w,h);for(let i=0;i<w;i+=26){c.fillStyle="rgba(222,218,200,.34)";c.fillRect(i,0,7,h);c.fillStyle="rgba(98,52,48,.24)";c.fillRect(i+13,0,2.5,h);}for(let i=0;i<5200;i++){c.fillStyle=i%2?"rgba(40,40,34,.08)":"rgba(255,250,230,.08)";c.fillRect((i*197.3)%w,(i*89.7)%h,i%4?1:5,i%4?4:1);}
    for(const [x,y,R,a] of [[190,160,70,0.34],[640,120,110,0.16],[420,210,90,0.14]]){const q=c.createRadialGradient(x,y,4,x,y,R);q.addColorStop(0,`rgba(86,58,30,${a})`);q.addColorStop(1,"rgba(86,58,30,0)");c.fillStyle=q;c.fillRect(x-R,y-R,R*2,R*2);}},{roughness:0.97})),0,Y-0.028,0,-1.5708);
  for(const s of [-1,1]){poPalo(g,[-0.46,0.015,s*0.15],[0.4,Y-0.04,s*0.09],0.0115,f);poPalo(g,[0.46,0.015,s*0.17],[-0.4,Y-0.04,s*0.115],0.0115,f);}
  for(const [x,z] of [[-0.46,0.17],[0.46,0.19]]){pcTubo(g,0.0125,z*2,x,0.015,0,f,1.5708);for(const s of [-1,1])pcTubo(g,0.017,0.035,x,0.017,s*z,n,1.5708);}pcTubo(g,0.008,0.31,-0.01,0.43,0,f,1.5708);
}
// mostrador de joyería: zócalo de madera, vidrio al frente y arriba, y la bandeja de terciopelo adentro
function poMostrador(g){
  const m=pcMat(0x4a2f22,0.55),l=pcMat(0xa98a4c,0.35,0.85),v=pcMat(0x4a1f2a,0.98),W=1.1,D=0.5,H=0.94;ecSombra(g,W,D);
  pcCaja(g,W,0.56,D,0,0.28,0,m);pcCaja(g,W-0.1,0.4,0.012,0,0.3,D/2+0.002,pcMat(0x5b3b2a,0.5));pcCaja(g,W+0.02,0.05,D+0.02,0,0.025,0,pcMat(0x2a1c15,0.8));pcCaja(g,W-0.02,0.016,D-0.02,0,0.568,0,v);
  for(const x of [-1,1])for(const z of [-1,1])pcCaja(g,0.022,0.37,0.022,x*(W/2-0.011),0.745,z*(D/2-0.011),l);for(const z of [-1,1])pcCaja(g,W,0.022,0.022,0,H-0.018,z*(D/2-0.011),l);for(const x of [-1,1])pcCaja(g,0.022,0.022,D,x*(W/2-0.011),H-0.018,0,l);
  for(const [w,h,d,x,y,z] of [[W-0.04,0.35,0.005,0,0.745,D/2-0.011],[W,0.008,D,0,H-0.004,0],[0.005,0.35,D-0.04,-W/2+0.011,0.745,0],[0.005,0.35,D-0.04,W/2-0.011,0.745,0]]){const o=pcPone(g,new THREE.BoxGeometry(w,h,d),poVidrio(),x,y,z);o.castShadow=false;}pcCaja(g,W-0.04,0.35,0.01,0,0.745,-D/2+0.012,m);
  // adentro: las almohadillas, casi todas vacías; quedaron dos argollas y una cadena
  for(let i=0;i<4;i++){const x=-0.39+i*0.26;pcCaja(g,0.2,0.03,0.26,x,0.6,0.03,pcMat(0xb9ab8c,0.97),0.14);for(let k=0;k<6;k++)pcCaja(g,0.022,0.006,0.007,x-0.05+(k%3)*0.05,0.62-(k>2?0.009:-0.004),0.0+(k>2?0.07:0),pcMat(0x2a1a1c,0.95),0.14);}
  for(const x of [-0.34,0.13])pcPone(g,new THREE.TorusGeometry(0.0105,0.0018,8,20),l,x,0.632,0.0,0.3,0.6,0);poLinea(g,[[0.32,0.622,-0.02],[0.36,0.616,0.04],[0.42,0.612,0.06],[0.45,0.616,0]],0.0022,l,30);
}
// banco de carpintero: cubierta gruesa, patas firmes, la repisa de abajo con tablas y la prensa al costado
function poBanco(g){
  const m=pcMat(0x8d6b45,0.85),o=pcMat(0x6b4d31,0.9),f=pcMat(0x555a5c,0.5,0.6),W=1.3,Y=0.84;ecSombra(g,W,0.55);
  for(let i=0;i<3;i++)pcCaja(g,W,0.062,0.176,0,Y-0.031,-0.18+i*0.18,m);pcCaja(g,W-0.16,0.11,0.035,0,Y-0.117,0.22,o);pcCaja(g,W-0.16,0.11,0.035,0,Y-0.117,-0.22,o);
  for(const x of [-0.54,0.54])for(const z of [-0.2,0.2])pcCaja(g,0.085,Y-0.062,0.085,x,(Y-0.062)/2,z,o);for(const z of [-0.2,0.2])pcCaja(g,W-0.2,0.06,0.03,0,0.2,z,o);
  for(const [w,h,d,x,y,z,r] of [[1.12,0.022,0.14,0.02,0.243,-0.1,0.02],[1.02,0.022,0.12,-0.03,0.266,-0.09,-0.03],[1.16,0.03,0.09,0,0.246,0.09,0.01],[0.7,0.022,0.13,0.14,0.29,-0.08,0.06]])pcCaja(g,w,h,d,x,y,z,pcMat(0xa9845a,0.88),0,r,0);
  // la prensa de fierro, al frente a la izquierda
  pcCaja(g,0.17,0.12,0.03,-0.44,Y-0.07,0.285,f);pcCaja(g,0.17,0.12,0.03,-0.44,Y-0.07,0.35,f);pcTubo(g,0.013,0.17,-0.44,Y-0.08,0.36,pcMat(0x8d9190,0.35,0.8),1.5708);pcTubo(g,0.006,0.16,-0.44,Y-0.08,0.44,f,0,0,0.6);for(const s of [-1,1])pcPone(g,new THREE.SphereGeometry(0.0095,8,6),f,-0.44-s*0.045,Y-0.08+s*0.066,0.44);
}
/* ---- lo suelto, encima y al lado ---- */
const PEND_DEJA={
  elena(g){ // la mesa de la relojera: el paño, las piezas de un reloj abierto, la lupa, la lámpara y uno de mesa que quedó parado
    const y=0.761,l=pcMat(0xb49a58,0.3,0.85),a=pcMat(0xa9aba6,0.3,0.85),n=pcMat(0x232527,0.5,0.4);const p=pcPlano(g,0.4,0.3,0,y+0.0014,0.05,pcCara(256,192,(c,w,h)=>{c.fillStyle="#66806b";c.fillRect(0,0,w,h);for(let i=0;i<2600;i++){c.fillStyle=i%2?"rgba(255,255,230,.05)":"rgba(0,0,0,.09)";c.fillRect((i*97.3)%w,(i*61.7)%h,2,1);}},{roughness:1}));p.castShadow=false;pcCaja(g,0.15,0.002,0.25,0,y+0.0025,0.0,pcMat(0xd9cfb4,0.97),0,0.12,0).castShadow=false; // la gamuza clara donde quedó el reloj
    const m=pcMat(0x5a3a24,0.45);plSombra(g,0.2,0.12,-0.35,y,-0.13);const R=poGrupo(g,-0.35,y,-0.13,0.3);pcCaja(R,0.2,0.026,0.1,0,0.013,0,m);pcCaja(R,0.17,0.12,0.08,0,0.085,0,m);const T=pcPone(R,new THREE.CylinderGeometry(0.085,0.085,0.08,28,1,false,-1.5708,3.1416),m,0,0.143,0,1.5708,0,0);T.rotation.set(-1.5708,0,0);
    pcTubo(R,0.066,0.008,0,0.13,0.042,l,1.5708,0,0,32);pcPone(R,new THREE.CircleGeometry(0.06,32),poEsfera("mesa",1),0,0.13,0.0468);
    // el que estaba abriendo: la caja, las ruedas en fila y los tornillos en su platillo
    for(const [r,x,z] of [[0.017,0.15,-0.02],[0.012,0.185,0.012],[0.009,0.158,0.03],[0.014,0.126,0.016],[0.007,0.195,-0.02]])poRueda(g,r,x,y+0.002,z,l);
    pcTubo(g,0.027,0.008,0.14,y+0.006,0.09,a,0,0,0,30);pcTubo(g,0.0235,0.002,0.14,y+0.0106,0.09,n,0,0,0,30);poRueda(g,0.011,0.133,y+0.0115,0.086,l);poRueda(g,0.007,0.15,y+0.0115,0.098,l);
    plTorno(g,[[0,0.002],[0.026,0],[0.03,0.011],[0.027,0.011],[0.024,0.004],[0,0.004]],a,-0.15,y,0.13);for(let i=0;i<9;i++)pcTubo(g,0.0016,0.005,-0.15+Math.cos(i*2.4)*0.013,y+0.007,0.13+Math.sin(i*2.4)*0.013,l,1.2,i,0,6);
    for(const s of [-1,1])poLinea(g,[[-0.13,y+0.004,0.0],[-0.135+s*0.006,y+0.007,0.04],[-0.142+s*0.0008,y+0.004,0.095]],0.0016,a,10); // las pinzas
    pcTubo(g,0.0045,0.1,-0.185,y+0.006,0.04,m,1.5708,0,0.2,8);pcTubo(g,0.0014,0.05,-0.17,y+0.006,-0.034,a,1.5708,0,0.2,6);
    pcTubo(g,0.02,0.03,0.05,y+0.017,-0.1,n,0,0,0,24);pcTubo(g,0.0165,0.003,0.05,y+0.033,-0.1,poVidrio(),0,0,0,24); // la lupa de ojo
    // la lámpara de brazo
    const v=pcMat(0x3d5a4c,0.4,0.3);plSombra(g,0.15,0.15,0.38,y,-0.14);pcTubo(g,0.062,0.018,0.38,y+0.009,-0.14,v,0,0,0,28);poPalo(g,[0.38,y+0.015,-0.14],[0.43,y+0.24,-0.16],0.007,a);poPalo(g,[0.43,y+0.24,-0.16],[0.25,y+0.385,-0.09],0.007,a);pcPone(g,new THREE.SphereGeometry(0.013,12,8),n,0.43,y+0.24,-0.16);
    const L=poGrupo(g,0.25,y+0.385,-0.09);L.rotation.set(0.25,0,-0.5);plTorno(L,[[0.018,0.02],[0.024,0],[0.05,-0.035],[0.075,-0.075],[0.071,-0.075],[0.046,-0.036],[0.018,-0.004]],plMat("pantalla",()=>new THREE.MeshStandardMaterial({color:0x3d5a4c,roughness:0.4,metalness:0.3,side:THREE.DoubleSide,map:pcUso()})),0,0,0,28);pcPone(L,new THREE.SphereGeometry(0.022,14,10),pcMat(0xcfcabb,0.25),0,-0.04,0);
  },
  marta(g,c){ // extendido, no doblado: el cuerpo plano sobre la tabla y la falda cayendo por el frente; se va con el vestido cuando lo toman
    c.children[0].visible=c.children[1].visible=false;c.position.y-=0.048;
    const F=new THREE.PlaneGeometry(1,1,40,26),V=F.attributes.position,Q=F.attributes.uv;for(let i=0;i<V.count;i++){const u=V.getX(i),l=(0.5-V.getY(i))*0.62,b=Math.max(0,l-0.09),k=Math.min(1,b/0.4),w=0.24+k*0.2,o=Math.sin(u*31+Math.sin(u*9)*0.8)*0.016*k;
      V.setXYZ(i,u*w+Math.sin(l*7)*0.006*k,b>0?0.036-Math.max(0,b-0.015):0.053+0.016*(1-l/0.09),0.13+Math.min(l,0.09)+Math.min(b,0.015)+o+0.012*k);Q.setXY(i,u*w*2.6+0.5,-l*2.6);}F.computeVertexNormals();pcPone(c,F,pcTela(),0,0,0); 
    // la plancha parada en la punta, el rociador, el alfiletero y los hilos
    const y=0.874,a=pcMat(0xb1b4b1,0.25,0.85),n=pcMat(0x1f2123,0.5);plSombra(g,0.13,0.15,-0.5,y,0);const P=poGrupo(g,-0.5,y+0.005,0.02,1.2);P.rotation.x=0;
    const s=new THREE.Shape();s.moveTo(-0.058,0);s.lineTo(0.058,0);s.bezierCurveTo(0.062,0.11,0.03,0.19,0,0.225);s.bezierCurveTo(-0.03,0.19,-0.062,0.11,-0.058,0);const G=new THREE.ExtrudeGeometry(s,{depth:0.01,bevelEnabled:true,bevelSize:0.002,bevelThickness:0.002,bevelSegments:2,curveSegments:12});pcPone(P,G,a,0,0,-0.03,-0.12);
    const C=new THREE.ExtrudeGeometry(s,{depth:0.034,bevelEnabled:true,bevelSize:0.006,bevelThickness:0.012,bevelSegments:4,curveSegments:12});C.scale(0.8,0.84,1);pcPone(P,C,pcMat(0x7d3a30,0.35,0.1),0,0.012,-0.008,-0.12);poLinea(P,[[0,0.03,0.035],[0,0.045,0.085],[0,0.1,0.092],[0,0.15,0.066],[0,0.165,0.02]],0.013,n,24);
    poLinea(g,[[-0.53,y+0.03,0.06],[-0.6,y+0.02,0.12],[-0.66,y-0.1,0.16],[-0.64,0.4,0.2],[-0.6,0.05,0.24],[-0.52,0.008,0.3],[-0.36,0.007,0.27],[-0.42,0.007,0.16],[-0.55,0.007,0.17]],0.0045,n,60); // el cordón, desenchufado
    plSombra(g,0.08,0.08,0.47,y,-0.05);plTorno(g,[[0,0],[0.031,0],[0.033,0.01],[0.033,0.09],[0.013,0.125],[0.013,0.14]],plMat("rociador",()=>new THREE.MeshStandardMaterial({color:0x9fb6b4,roughness:0.12,transparent:true,opacity:0.55})),0.47,y,-0.05,22);pcTubo(g,0.016,0.02,0.47,y+0.147,-0.05,n,0,0,0,16);pcCaja(g,0.055,0.018,0.018,0.455,y+0.165,-0.05,n);pcCaja(g,0.008,0.035,0.012,0.44,y+0.143,-0.05,n,0,0,-0.4);
    const H=[0x7d2f36,0x3f5a63,0xb49a58];for(let i=0;i<3;i++){const x=0.31+i*0.052,z=[0.09,0.105,0.075][i];pcTubo(g,0.0135,0.03,x,y+0.02,z,pcMat(H[i],0.9),0,0,0,16);for(const k of [0.0035,0.0365])pcTubo(g,0.0165,0.005,x,y+k,z,pcMat(0xb99a6b,0.8),0,0,0,16);}
    const f=pcPone(g,new THREE.SphereGeometry(0.03,18,12),pcMat(0x8a3a30,0.95),0.3,y+0.018,-0.09);f.scale.y=0.72;for(let i=0;i<11;i++){const q=i*2.4,r=0.006+i*0.0016,X=0.3+Math.cos(q)*r,Z=-0.09+Math.sin(q)*r;poPalo(g,[X,y+0.034,Z],[X+Math.cos(q)*0.006,y+0.053,Z+Math.sin(q)*0.006],0.0007,a,5);pcPone(g,new THREE.SphereGeometry(0.0024,6,5),pcMat(i%3?0xd8d2c0:0x9c3326,0.4),X+Math.cos(q)*0.006,y+0.054,Z+Math.sin(q)*0.006);}
  },
  camilo(g){ // el rincón del fotógrafo: la cámara en su trípode, las copias colgadas a secar y los rollos
    const n=pcMat(0x1d1f21,0.5,0.25),a=pcMat(0xa9aba6,0.35,0.8),y=0.741,T=poGrupo(g,-0.78,0,0.12,0.45);
    for(let i=0;i<3;i++){const q=i*2.094+0.5,X=Math.sin(q),Z=Math.cos(q);poPalo(T,[X*0.3,0.01,Z*0.3],[X*0.13,0.62,Z*0.13],0.0095,n);poPalo(T,[X*0.15,0.55,Z*0.15],[X*0.028,1.12,Z*0.028],0.013,n);pcCaja(T,0.03,0.045,0.03,X*0.14,0.585,Z*0.14,a);pcPone(T,new THREE.SphereGeometry(0.014,10,8),n,X*0.3,0.013,Z*0.3);poPalo(T,[X*0.085,0.85,Z*0.085],[0,0.8,0],0.005,a);}
    pcTubo(T,0.011,0.42,0,1.02,0,a);pcTubo(T,0.03,0.045,0,1.13,0,n);pcCaja(T,0.075,0.02,0.075,0,1.245,0,n);poPalo(T,[0,1.225,-0.02],[0.05,1.16,-0.24],0.006,a);pcTubo(T,0.011,0.07,0.055,1.15,-0.27,n,1.4,0.2,0,12);
    const C=pcMat(0x25282a,0.62,0.15);pcCaja(T,0.15,0.098,0.062,0,1.305,0,C);pcCaja(T,0.142,0.026,0.056,0,1.366,0,a);pcCaja(T,0.05,0.036,0.052,0,1.388,0,a);for(const [x,r,h] of [[0.05,0.0125,0.016],[-0.05,0.0145,0.013],[-0.022,0.006,0.01]])pcTubo(T,r,h,x,1.386,0,a,0,0,0,18);
    pcTubo(T,0.036,0.03,0,1.303,0.045,a,1.5708,0,0,30);pcTubo(T,0.033,0.034,0,1.303,0.075,n,1.5708,0,0,30);pcTubo(T,0.0355,0.007,0,1.303,0.077,a,1.5708,0,0,30);const O=pcPone(T,new THREE.SphereGeometry(0.03,20,10,0,6.3,0,0.9),plMat("lente",()=>new THREE.MeshStandardMaterial({color:0x1a2430,roughness:0.05,metalness:0.7})),0,1.303,0.0735,1.5708);O.castShadow=false;
    for(const s of [-1,1])poLinea(T,[[s*0.077,1.335,0],[s*0.1,1.27,0.01],[s*0.09,1.12,0.03],[s*0.035,1.0,0.05],[0,0.975,0.055]],0.0045,pcMat(0x3a2a1e,0.85),20);
    // el cordel con las copias: gente, una fachada y una que salió velada
    const z=-0.43,h=x=>1.62-0.07*(1-Math.pow(x/0.75,2));poLinea(g,[-0.75,-0.4,0,0.4,0.75].map(x=>[x,h(x),z]),0.0022,pcMat(0xb9ab8c,0.9),40);for(const s of [-1,1])pcTubo(g,0.005,0.05,s*0.75,1.62,z-0.02,a,1.5708);
    const B=[(c,w,h)=>plRetrato(c,w,h,[[0.5,1.05,["#4a4f4e","#23211e"],"#2a1d14",0,0,0.4]]),(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,"#b9ad92");q.addColorStop(1,"#6d604a");c.fillStyle=q;c.fillRect(0,0,w,h);c.fillStyle="#4a3f30";c.fillRect(w*0.16,h*0.3,w*0.68,h*0.5);c.beginPath();c.moveTo(w*0.1,h*0.31);c.lineTo(w*0.5,h*0.14);c.lineTo(w*0.9,h*0.31);c.fill();c.fillStyle="#a39374";for(let i=0;i<5;i++)c.fillRect(w*(0.2+i*0.13),h*0.38,w*0.055,h*0.34);c.fillStyle="rgba(40,30,18,.5)";c.fillRect(0,h*0.8,w,h*0.2);},(c,w,h)=>plRetrato(c,w,h,[[0.34,0.72,["#6b5a48","#33271d"],"#2c1c12",1,0,0.4],[0.68,0.8,["#3a332c","#1b1714"],"#8f8876",0,1,0.37]]),(c,w,h)=>plRetrato(c,w,h,[[0.3,0.62,["#5a5246","#2b241d"],"#2a1c12",0,0,0.42],[0.55,0.7,["#6d5c49","#352a20"],"#8f8876",1,0,0.36],[0.78,0.62,["#3a3a38","#1d1b19"],"#241811",0,0,0.44]])];
    [[-0.52,0.05],[-0.2,-0.04],[0.12,0.03],[0.45,-0.06]].forEach(([x,r],i)=>{const o=poGrupo(g,x,h(x),z+0.006);o.rotation.set(0.04,0,r);const W=i%2?0.24:0.17,H=i%2?0.17:0.23;pcCaja(o,W,H,0.002,0,-H/2+0.006,0,pcMat(0xddd6c2,0.6));pcPlano(o,W-0.022,H-0.022,0,-H/2+0.006,0.0018,pcCara(260,Math.round(260*(H-0.022)/(W-0.022)),B[i],{roughness:0.3}),0);pcCaja(o,0.013,0.045,0.014,0,0.004,0.002,pcMat(0xa9845a,0.8));});
    pcCaja(g,0.38,0.002,0.27,0,y+0.0012,0,pcMat(0xd9cfb4,0.95),0,0.05,0).castShadow=false; // la carpeta clara donde la dejó
    for(const [x,q,r] of [[0.27,0.1,0],[0.3,-0.05,1.2]]){pcTubo(g,0.0135,0.045,x,y+0.0145,q,pcMat(0x2a2c2e,0.4,0.4),1.5708,0,r,18);pcTubo(g,0.0142,0.028,x,y+0.0146,q,pcMat(0xb0862f,0.5),1.5708,0,r,18);}
    // dos tiras de negativos, cortadas
    const N=plMat("negativo",()=>pcCara(90,512,(c,w,h)=>{c.fillStyle="#2b1c14";c.fillRect(0,0,w,h);for(let i=0;i<32;i++)for(const x of [5,w-13]){c.fillStyle="#7c6a50";c.fillRect(x,4+i*16,8,8);}for(let i=0;i<5;i++){const y=8+i*101,q=c.createLinearGradient(0,y,0,y+90);q.addColorStop(0,"#8a5a34");q.addColorStop(1,"#4b2f1d");c.fillStyle=q;c.fillRect(18,y,w-36,92);c.fillStyle="rgba(222,190,140,.75)";for(let k=0;k<3;k++){c.beginPath();c.ellipse(28+k*17,y+48+(i+k)%2*7,6,8,0,0,6.3);c.fill();c.fillRect(22+k*17,y+56+(i+k)%2*7,12,28);}}},{roughness:0.18}));
    pcPlano(g,0.034,0.19,-0.295,y+0.002,0.02,N,-1.5708,0,0.25);pcPlano(g,0.034,0.19,-0.262,y+0.0035,0.05,N,-1.5708,0,-0.32);
  },
  gladys(g){ // arriba del mostrador: el busto con su collar, el espejo y la placa
    const y=0.945,v=pcMat(0x33222b,0.97),l=pcMat(0xb49a58,0.28,0.9);plSombra(g,0.16,0.12,-0.4,y,-0.04);const B=poGrupo(g,-0.4,y,-0.04,0.25);const t=plTorno(B,[[0,0],[0.066,0],[0.066,0.012],[0.05,0.02],[0.062,0.06],[0.076,0.105],[0.07,0.135],[0.034,0.165],[0.028,0.205],[0,0.208]],v,0,0,0,30);t.scale.z=0.6;
    const P=[];for(let i=0;i<=24;i++){const a=-2.5+i*5/24,r=0.034+0.03*Math.max(0,Math.cos(a));P.push([Math.sin(a)*r*1.12,0.175-0.064*Math.pow(Math.max(0,Math.cos(a)),0.8),Math.cos(a)*r*0.75+0.004]);}for(let i=2;i<23;i++)pcPone(B,plMat("cuenta",()=>new THREE.SphereGeometry(0.0046,10,8)),l,...P[i]);pcPone(B,new THREE.OctahedronGeometry(0.011),plMat("piedra",()=>new THREE.MeshStandardMaterial({color:0x7d2a3a,roughness:0.08,metalness:0.3})),0,0.098,0.056);
    const E=poGrupo(g,0.4,y,-0.06,-0.35);plSombra(g,0.15,0.13,0.4,y,-0.05);pcTubo(E,0.052,0.01,0,0.005,0,l,0,0,0,28);pcTubo(E,0.0065,0.09,0,0.05,0,l);const M=poGrupo(E,0,0.17,0);M.rotation.x=-0.18;pcPone(M,new THREE.TorusGeometry(0.078,0.007,10,40),l,0,0,0);pcTubo(M,0.077,0.006,0,0,-0.003,plMat("azogue",()=>new THREE.MeshStandardMaterial({color:0x9fa8a8,roughness:0.08,metalness:0.9})),1.5708,0,0,40);
    plCartel(g,0.15,0.075,0.37,y,0.16,-0.2,(c,w,h)=>{c.fillStyle="#2a2024";c.fillRect(0,0,w,h);c.strokeStyle="#b49a58";c.lineWidth=5;c.strokeRect(12,12,w-24,h-24);c.textAlign="center";pcLetra(c,"JOYERÍA",w/2,100,58,"#c9b06c","Georgia,serif");pcLetra(c,"compra y venta de oro",w/2,152,28,"#c9b06c","Georgia,serif");});
  },
  patricio(g){ // la cabecera de la cuna a medio armar, contra el muro: le faltan casi todos los barrotes
    {const y=0.843,m=pcMat(0xa87f50,0.65),o=pcMat(0x94703f,0.7),C=poGrupo(g,0.06,y,-0.222);C.rotation.x=-0.03;for(const s of [-1,1]){pcCaja(C,0.042,0.56,0.042,s*0.37,0.28,0,o);pcPone(C,new THREE.SphereGeometry(0.027,16,12),o,s*0.37,0.58,0);}pcCaja(C,0.7,0.055,0.028,0,0.1,0,m);
      const a=new THREE.Shape();a.moveTo(-0.35,0.42);a.lineTo(0.35,0.42);a.lineTo(0.35,0.47);a.quadraticCurveTo(0.2,0.48,0.13,0.54);a.quadraticCurveTo(0,0.6,-0.13,0.54);a.quadraticCurveTo(-0.2,0.48,-0.35,0.47);pcPone(C,new THREE.ExtrudeGeometry(a,{depth:0.02,bevelEnabled:true,bevelSize:0.004,bevelThickness:0.004,bevelSegments:3,curveSegments:14}),m,0,0,-0.01);
      for(let i=0;i<7;i++){const x=-0.27+i*0.09;if(i<2){const b=pcPone(C,pcTorneado(),pcMat(0xb98f5c,0.6),x,0.275,0);b.scale.y=0.31;}else pcTubo(C,0.009,0.003,x,0.1285,0,pcMat(0x1d140c,0.95),0,0,0,12);}}
     // el banco como lo dejó: el cepillo, el serrucho, la lija a medio gastar y la viruta
    const y=0.841,m=pcMat(0x7d5533,0.55),a=pcMat(0x9b9f9d,0.35,0.8),c=pcMat(0xc9a677,0.9);plSombra(g,0.1,0.27,-0.36,y,-0.06,0.5);const P=poGrupo(g,-0.36,y,-0.06,0.5);pcCaja(P,0.062,0.05,0.24,0,0.025,0,m);pcCaja(P,0.05,0.09,0.006,0,0.065,0.005,a,-0.7);pcPone(P,new THREE.SphereGeometry(0.02,14,10),m,0,0.068,0.088);pcTubo(P,0.009,0.03,0,0.053,0.088,m);poLinea(P,[[0,0.05,-0.06],[0,0.09,-0.05],[0,0.115,-0.075],[0,0.1,-0.105],[0,0.05,-0.1]],0.0105,m,20);
    // el serrucho, colgando del borde del banco
    const S=poGrupo(g,0.38,y+0.004,-0.05,-0.35),s=new THREE.Shape();s.moveTo(-0.24,0.022);s.lineTo(0.1,0.052);s.lineTo(0.1,-0.052);for(let i=0;i<34;i++){const x=0.1-i*0.01;s.lineTo(x-0.005,-0.052+i*0.0009-0.005);s.lineTo(x-0.01,-0.052+(i+1)*0.0009);}s.lineTo(-0.24,0.022);pcPone(S,new THREE.ExtrudeGeometry(s,{depth:0.0016,bevelEnabled:false}),a,0,0,0,-1.5708);
    poLinea(S,[[0.09,0.004,-0.04],[0.15,0.004,-0.055],[0.19,0.004,-0.01],[0.17,0.004,0.045],[0.09,0.004,0.045]],0.0115,m,24);pcCaja(S,0.04,0.02,0.09,0.1,0.004,0,m);
    // la lija, sobre su taco, y la hoja nueva que no alcanzó a usar
    const lija=plMat("lija",()=>pcCara(256,256,(q,w,h)=>{q.fillStyle="#9a6a45";q.fillRect(0,0,w,h);for(let i=0;i<6000;i++){q.fillStyle=i%2?"rgba(50,28,14,.28)":"rgba(236,196,150,.22)";q.fillRect((i*97.3)%w,(i*61.7)%h,2,2);}},{roughness:1}));pcCaja(g,0.11,0.034,0.065,0.17,y+0.018,0.16,c,0,0.4,0);pcCaja(g,0.112,0.003,0.067,0.17,y+0.002,0.16,lija,0,0.4,0);pcPlano(g,0.15,0.11,0.4,y+0.002,0.17,lija,-1.5708,0,-0.2);
    // la viruta: rizos sobre el banco y en el suelo
    const G=plMat("rizo",()=>{const p=[];for(let i=0;i<=30;i++){const t=i/30*8.5,r=0.017-i*0.0003;p.push(new THREE.Vector3(Math.cos(t)*r,Math.sin(t)*r,i*0.0014));}const v=[],x=[];p.forEach((k,i)=>{v.push(k.x,k.y,k.z,k.x*0.96,k.y*0.96,k.z+0.016);if(i<30)x.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);});const q=new THREE.BufferGeometry();q.setAttribute("position",new THREE.Float32BufferAttribute(v,3));q.setIndex(x);q.computeVertexNormals();return q;}),w=plMat("viruta",()=>new THREE.MeshStandardMaterial({color:0xc4a070,roughness:0.85,side:THREE.DoubleSide}));
    for(let i=0;i<26;i++){const e=i<11,X=e?-0.52+(i*0.173)%0.36+(i%2)*0.02:-0.6+(i*0.271)%1.1,Z=e?0.05+(i*0.071)%0.18:0.12+(i*0.137)%0.42;const o=pcPone(g,G,w,X,(e?y:0)+0.016,Z,(i%3)*0.5,i*1.9,i);o.scale.setScalar(0.7+(i%4)*0.2);o.updateMatrixWorld(true);o.position.y+=(e?y:0)+0.001-new THREE.Box3().setFromObject(o,true).min.y;}
    poPalo(g,[-0.32,y+0.0045,0.215],[-0.18,y+0.0045,0.235],0.0042,pcMat(0xb0862f,0.6),6);
  }
};
const PO_MUEBLE={planchar:poPlanchar,mostrador:poMostrador,bancocarp:poBanco};
