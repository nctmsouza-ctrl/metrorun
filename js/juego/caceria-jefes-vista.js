/* Metrorunners · js/juego/caceria-jefes-vista.js — las cacerías de los demás jefes en pantalla: huellas, rastro al escapar, guarida y trofeo de cada uno (CAZV, de caceria-vista.js).
     El Ariete   cornadas en los muros, rejas dobladas y pavimento hundido; al escapar deja el pavimento levantado
   Las marcas de muro buscan solas la pared más cercana a la huella; si no hay, quedan en un trozo de muro caído. Reglas y lugares en caceria-jefes.js.
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const _cjM={},cjMat=(k,o)=>_cjM[k]||(_cjM[k]=new THREE.MeshStandardMaterial(o)),_cjG={},cjGeo=(k,f)=>_cjG[k]||(_cjG[k]=f());
// calco dibujado una vez. pinta(k, azar): k es el lienzo de 512 × 512
function cjCalco(k,pinta,o){
  if(_cjM[k])return _cjM[k];
  const c=mkCanvas(512,512);pinta(c.getContext("2d"),aRand(311+k.length*53+k.charCodeAt(0)));
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  return _cjM[k]=new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:0.95,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,...o});
}
function cjPiso(m,x,z,r,giro){
  const o=new THREE.Mesh(cjGeo("piso",()=>new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2)),m);
  o.position.set(x,groundYAt(x,z,0.6)+0.025,z);o.scale.setScalar(r);o.rotation.y=giro;o.receiveShadow=true;return o;
}
// la pared derecha más cercana a (x,z), a menos de max m: {x, z: el punto · dx, dz: hacia dónde queda · d}. null si no hay
function cjMuro(x,z,max=7.5){
  let m=null;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const D=[[-0.9,0.8],[0.9,0.8],[0,1.6],[-0.9,2.8],[0.9,2.8]].map(([l,y])=>rayoMuro(x-dz*l,y,z+dx*l,dx,0,dz,max+1));
    if(D.every(d=>d<max&&Math.abs(d-D[0])<0.06)&&(!m||D[0]<m.d))m={x:x+dx*D[0],z:z+dz*D[0],dx,dz,d:D[0]};
  }
  return m;
}
// calco de ancho × alto en esa pared, l m hacia el lado y centro a y m del suelo
function cjPared(m,w,l,y,ancho,alto){
  const o=new THREE.Mesh(cjGeo("pared",()=>new THREE.PlaneGeometry(1,1)),m);
  o.position.set(w.x-w.dx*0.05-w.dz*l,groundYAt(w.x-w.dx,w.z-w.dz,0.6)+y,w.z-w.dz*0.05+w.dx*l);o.rotation.y=Math.atan2(-w.dx,-w.dz);o.scale.set(ancho,alto,1);return o;
}
// pedazos sueltos alrededor de (x,z)
function cjTrozos(g,x,z,n,r,m,R,grande=0.3){
  for(let i=0;i<n;i++){const a=R()*6.283,d=r*Math.sqrt(R()),s=grande*(0.35+0.65*R()),o=new THREE.Mesh(cjGeo("roca"+i%3,()=>rocaGeo(1,0.7,0.85)),m),X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;o.scale.setScalar(s);o.position.set(X,groundYAt(X,Z,0.6)+s*0.22,Z);o.rotation.set(R()*0.6,R()*6,R()*0.6);o.castShadow=o.receiveShadow=true;g.add(o);}
}
// un trozo de muro caído, de pie, para cuando no hay pared cerca. Devuelve la pared que forma
function cjLosa(g,x,z,giro){
  const c=Math.round(Math.cos(giro)),s=c?0:Math.sign(Math.sin(giro))||1,X=x+c*2.6,Z=z+s*2.6,y=groundYAt(X,Z,0.6),o=new THREE.Mesh(cjGeo("losa",()=>new THREE.BoxGeometry(3.4,2.7,0.3)),cjMat("hormigon",{color:0x7d776d,roughness:0.95}));
  o.position.set(X,y+1.3,Z);o.rotation.y=c?Math.PI/2:0;o.castShadow=o.receiveShadow=true;g.add(o);return{x:X-c*0.15,z:Z-s*0.15,dx:c,dz:s,d:2.45};
}

/* ================= El Ariete ================= */
const cjRoca=()=>cjMat("roca",{color:0x6f6960,roughness:0.97}),cjFierro=()=>cjMat("fierro",{color:0x43382f,roughness:0.6,metalness:0.6});
// pavimento reventado: hoyo, grietas y polvo claro
const cjGrieta=()=>cjCalco("grieta",(k,R)=>{
  const g=k.createRadialGradient(256,256,20,256,256,250);g.addColorStop(0,"rgba(18,16,14,.92)");g.addColorStop(0.34,"rgba(40,36,31,.75)");g.addColorStop(0.62,"rgba(120,112,100,.32)");g.addColorStop(1,"rgba(130,122,110,0)");k.fillStyle=g;k.fillRect(0,0,512,512);
  k.strokeStyle="rgba(10,9,8,.9)";k.lineCap="round";
  for(let i=0;i<15;i++){let a=i/15*6.283+R()*0.3,x=256+Math.cos(a)*50,y=256+Math.sin(a)*50,w=7+R()*4;for(let q=0;q<7;q++){a+=(R()-0.5)*0.8;const l=16+R()*20;k.lineWidth=w*=0.78;k.beginPath();k.moveTo(x,y);x+=Math.cos(a)*l;y+=Math.sin(a)*l;k.lineTo(x,y);k.stroke();}}
});
// dos cuernos clavados y arrastrados hacia arriba, con el ladrillo a la vista
const cjCornada=()=>cjCalco("cornada",(k,R)=>{
  for(const [cx,q] of [[165,-1],[347,1]]){
    for(let i=0;i<60;i++){const u=R(),x=cx+q*26*Math.sin(u*2.6)+(R()-0.5)*(110-60*u),y=440-u*370,r=10+R()*26*(1-u*0.6);k.fillStyle=`rgba(${150+R()*30|0},${98+R()*25|0},${74+R()*20|0},.55)`;k.beginPath();k.arc(x,y,r,0,6.283);k.fill();}
    k.strokeStyle="rgba(12,9,8,.95)";k.lineCap="round";for(let i=0;i<=24;i++){const u=i/24;k.lineWidth=46*(1-u)**0.7+4;k.beginPath();k.moveTo(cx+q*26*Math.sin(u*2.6),440-u*370);k.lineTo(cx+q*26*Math.sin((u+0.04)*2.6),440-(u+0.04)*370);k.stroke();}
  }
  k.strokeStyle="rgba(20,16,14,.8)";for(let i=0;i<16;i++){let x=140+R()*230,y=120+R()*300,a=R()*6.283;k.lineWidth=2.5;k.beginPath();k.moveTo(x,y);for(let n=0;n<5;n++){a+=(R()-0.5);x+=Math.cos(a)*26;y+=Math.sin(a)*26;k.lineTo(x,y);}k.stroke();}
});
// reja de calle arrancada: los barrotes se abren hacia los lados desde el golpe
function cjReja(g,x,z,giro){
  const o=new THREE.Group(),f=cjFierro(),barra=(p,r)=>{const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q=>new THREE.Vector3(...q))),10,r,6),f);m.castShadow=true;o.add(m);},hunde=u=>Math.exp(-u*u*1.6);
  for(let i=-7;i<=7;i++){const u=i/3.5,h=hunde(u),l=Math.sign(i)*h*0.42;barra([[u,0,0],[u+l,0.75,0.5*h],[u+l*1.1,1.25,0.75*h],[u+l*0.3,2,0.35*h]],0.018);}
  for(const y of [0.12,1.95])barra([-2.1,-1.1,-0.4,0.4,1.1,2.1].map(u=>[u,y,hunde(u)*(y>1?0.36:0.04)]),0.026);
  for(const u of [-2.1,2.1])barra([[u,0,0],[u,0.7,0],[u,1.4,0],[u*1.02,2.1,0]],0.04);
  o.position.set(x,groundYAt(x,z,0.6),z);o.rotation.set(-0.16,giro,0);g.add(o);
}
CAZV.ariete={
  trae:()=>arieteTrae(),toma:"escombro",son:["gas",0.5],
  huella([x,z,tipo]){
    const g=new THREE.Group(),R=aRand(Math.abs(x*7+z*13)|0);g.add(cjPiso(cjGrieta(),x,z,tipo===2?2.6:1.9,x+z));
    if(tipo===0){const w=cjMuro(x,z)||cjLosa(g,x,z,x);g.add(cjPared(cjCornada(),w,0,1.75,2.5,2.5));cjTrozos(g,w.x-w.dx*0.8,w.z-w.dz*0.8,9,1.1,cjRoca(),R);}
    else if(tipo===1){cjReja(g,x+1.4,z-0.6,x*3+z);cjTrozos(g,x,z,5,1.6,cjRoca(),R,0.22);}
    else cjTrozos(g,x,z,14,2,cjRoca(),R,0.42);
    return g;
  },
  rastro(p,L){
    const g=new THREE.Group(),R=aRand(71+p.g),n=L.length-1;
    L.forEach(([x,z],i)=>{g.add(cjPiso(cjGrieta(),x,z,i&&i<n?1.1+0.4*Math.sin(i*2.3):3,i*1.7));cjTrozos(g,x,z,i&&i<n?2+(i&1):12,i&&i<n?0.9:2.6,cjRoca(),R,i&&i<n?0.24:0.55);});
    return g;
  },
  trofeo(){ // la punta de un cuerno, con su tira de cuero
    const g=new THREE.Group(),hu=cjMat("cuerno",{color:0xcabd9c,roughness:0.55}),cu=cjMat("cuero",{color:0x2b1d14,roughness:0.85}),P=[[0,-0.045,0.004],[0.004,-0.085,0.006],[0.014,-0.125,0.01],[0.034,-0.16,0.012]].map(q=>new THREE.Vector3(...q));
    const c=new THREE.CatmullRomCurve3(P);for(let i=0;i<7;i++){const a=c.getPoint(i/7),b=c.getPoint((i+1)/7),m=new THREE.Mesh(new THREE.CylinderGeometry(0.017*(1-i/7)+0.001,0.017*(1-(i+1)/7)+0.001,a.distanceTo(b)*1.08,9),hu);m.position.lerpVectors(a,b,0.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize().negate());m.castShadow=true;g.add(m);}
    const t=new THREE.Mesh(new THREE.BoxGeometry(0.012,0.05,0.006),cu),v=new THREE.Mesh(new THREE.CylinderGeometry(0.019,0.019,0.02,10),cu);t.position.y=-0.02;v.position.set(0,-0.05,0.004);g.add(t,v);return g;
  }
};
CAZ_TROFEO.hombreras="ariete";
