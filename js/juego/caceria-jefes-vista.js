/* Metrorunners · js/juego/caceria-jefes-vista.js — las cacerías de los demás jefes en pantalla: huellas, rastro al escapar, guarida y trofeo de cada uno (CAZV, de caceria-vista.js).
     El Ariete   cornadas en los muros, rejas dobladas y pavimento hundido; al escapar deja el pavimento levantado
     El Tendido  cables cortados, manos quemadas en las fachadas y aisladores rotos; al escapar deja el suelo quemado y pedazos de cable
     El Sudario  jirones de plástico, máscaras botadas y la grasa que deja al arrastrarse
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
  trae:()=>arieteTrae(true),toma:"escombro",son:["gas",0.5],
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

/* ================= El Tendido ================= */
const cjCable=()=>cjMat("cable",{color:0x121214,roughness:0.7}),cjCobre=()=>cjMat("cobre",{color:0xb0683a,roughness:0.35,metalness:0.9}),cjLoza=()=>cjMat("loza",{color:0x7d3f26,roughness:0.28});
// el suelo quemado: negro al medio, con las ramas que deja la corriente
const cjQuemado=()=>cjCalco("quemado",(k,R)=>{
  const g=k.createRadialGradient(256,256,10,256,256,240);g.addColorStop(0,"rgba(8,7,8,.95)");g.addColorStop(0.3,"rgba(16,13,12,.8)");g.addColorStop(0.6,"rgba(52,40,32,.35)");g.addColorStop(1,"rgba(70,56,44,0)");k.fillStyle=g;k.fillRect(0,0,512,512);
  k.strokeStyle="rgba(9,7,7,.85)";k.lineCap="round";const rama=(x,y,a,l,w)=>{for(let q=0;q<l;q++){a+=(R()-0.5)*0.9;k.lineWidth=w*=0.86;k.beginPath();k.moveTo(x,y);x+=Math.cos(a)*19;y+=Math.sin(a)*19;k.lineTo(x,y);k.stroke();if(R()<0.35&&l>3)rama(x,y,a+(R()<0.5?-0.8:0.8),l-q-2,w*0.7);}};
  for(let i=0;i<11;i++){const a=i/11*6.283+R()*0.4;rama(256+Math.cos(a)*40,256+Math.sin(a)*40,a,9,8);}
});
// una mano larguísima marcada a fuego
const cjMano=()=>cjCalco("mano",(k,R)=>{
  const halo=k.createRadialGradient(256,300,40,256,280,230);halo.addColorStop(0,"rgba(30,20,14,.75)");halo.addColorStop(0.6,"rgba(74,50,32,.3)");halo.addColorStop(1,"rgba(90,64,42,0)");k.fillStyle=halo;k.fillRect(0,0,512,512);
  k.strokeStyle=k.fillStyle="rgba(8,6,6,.94)";k.lineCap=k.lineJoin="round";k.beginPath();k.ellipse(256,352,56,72,0,0,6.283);k.fill();
  for(const [x,y,a,l] of [[214,300,-0.36,215],[240,290,-0.12,262],[268,290,0.1,256],[294,302,0.34,210],[300,372,0.98,150]]){let px=x,py=y;for(let i=1;i<=12;i++){const u=i/12,b=a+Math.sin(u*3)*0.12,X=px+Math.sin(b)*l/12,Y=py-Math.cos(b)*l/12;k.lineWidth=27*(1-u*0.55)+(i===5||i===9?6:0);k.beginPath();k.moveTo(px,py);k.lineTo(X,Y);k.stroke();px=X;py=Y;}}
  k.globalCompositeOperation="destination-out";for(let i=0;i<420;i++){k.fillStyle=`rgba(0,0,0,${0.15+R()*0.4})`;k.beginPath();k.arc(R()*512,R()*512,1+R()*4,0,6.283);k.fill();}k.globalCompositeOperation="source-over";
});
// un cable de P[0] a P[n], con la punta pelada
function cjHilo(g,P,r=0.035){
  const c=new THREE.CatmullRomCurve3(P.map(q=>new THREE.Vector3(...q))),m=new THREE.Mesh(new THREE.TubeGeometry(c,24,r,6),cjCable());m.castShadow=true;g.add(m);
  const f=c.getPoint(1),d=c.getTangent(1),a=Math.atan2(d.x,d.z);for(let i=0;i<5;i++){const o=new THREE.Mesh(cjGeo("hebra",()=>new THREE.CylinderGeometry(0.006,0.004,0.22,4).translate(0,0.11,0)),cjCobre());o.position.copy(f);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d);o.rotateX(0.35*Math.cos(i*1.26+a));o.rotateZ(0.35*Math.sin(i*1.26+a));g.add(o);}
}
// un aislador; roto: solo la mitad, tirado
function cjAislador(g,x,z,s,giro,roto){
  const o=new THREE.Group();[0.16,0.14,0.12].slice(0,roto?2:3).forEach((r,i)=>{const m=new THREE.Mesh(cjGeo("campana"+i,()=>new THREE.CylinderGeometry(r*0.55,r,0.06,14)),cjLoza());m.position.y=i*0.1;m.castShadow=true;o.add(m);});
  const e=new THREE.Mesh(cjGeo("eje",()=>new THREE.CylinderGeometry(0.07,0.075,0.3,10)),cjLoza());e.position.y=0.1;e.scale.y=roto?0.7:1;o.add(e);
  o.scale.setScalar(s);o.position.set(x,groundYAt(x,z,0.6)+0.13*s,z);o.rotation.set(Math.PI/2-0.2,giro,0,"YXZ");g.add(o);
}
CAZV.tendido={
  trae:()=>tendidoTrae(),toma:"chispa",son:["chispa",0.3],
  huella([x,z,tipo]){
    const g=new THREE.Group(),R=aRand(Math.abs(x*7+z*13)|0),y=groundYAt(x,z,0.6);g.add(cjPiso(cjQuemado(),x,z,tipo===2?2.4:1.8,x+z));
    if(tipo===0){ // cuelgan de la fachada, o de un poste partido si no hay
      const w=cjMuro(x,z);let X=x+2.2,Z=z,lx=0,lz=1,alto=3.6;
      if(w){X=w.x-w.dx*0.12;Z=w.z-w.dz*0.12;lx=-w.dz;lz=w.dx;alto=rayoMuro(x,5.2,z,w.dx,0,w.dz,9)<w.d+0.2?5.2:3.2;}
      else{const p=new THREE.Mesh(cjGeo("poste",()=>new THREE.CylinderGeometry(0.13,0.17,3.8,10).translate(0,1.9,0)),cjMat("madera",{color:0x4a3a2c,roughness:0.95}));p.position.set(X,y-0.1,Z);p.rotation.set(0.05,0,-0.1);p.castShadow=true;g.add(p);X+=0.3;}
      for(let i=0;i<3;i++){const l=(i-1)*0.7*(w?1:0.2),a=X+lx*l,b=Z+lz*l,h=[1.1,0.35,0.05][i],q=0.5+i*0.4,ux=x-X,uz=z-Z,n=Math.hypot(ux,uz)||1;cjHilo(g,[[a,y+alto-i*0.1,b],[a+ux/n*0.12,y+(alto+h)*0.6,b+uz/n*0.12],[a+ux/n*0.3*q,y+h+0.25,b+uz/n*0.3*q],[a+ux/n*q,y+h,b+uz/n*q]]);}
      cjHilo(g,[[x-0.9,y+0.04,z+0.5],[x-0.2,y+0.05,z-0.4],[x+0.5,y+0.04,z+0.3],[x+1.1,y+0.05,z-0.2]]);
    }else if(tipo===1){ // subió por ahí
      const w=cjMuro(x,z)||cjLosa(g,x,z,x),losa=w.d===2.45,alto=!losa&&rayoMuro(x,5.6,z,w.dx,0,w.dz,9)<w.d+0.2;
      for(const [l,q,s] of losa?[[-0.7,1.5,1.35],[0.7,1.75,1.35]]:alto?[[-0.9,1.5,1.7],[0.8,2.5,1.7],[-0.6,3.8,1.7],[0.9,4.9,1.7]]:[[-0.9,1.4,1.7],[0.8,2.1,1.7]]){const m=cjPared(cjMano(),w,l,q,s,s);m.rotateZ((l>0?-1:1)*(0.12+0.2*R()));g.add(m);}
      g.add(cjPiso(cjQuemado(),w.x-w.dx*1.1,w.z-w.dz*1.1,1.2,z));
    }else for(let i=0;i<5;i++){const a=i*1.3+x,d=0.4+i*0.3;cjAislador(g,x+Math.cos(a)*d,z+Math.sin(a)*d,1.1+R()*0.4,R()*6,i>1);}
    return g;
  },
  rastro(p,L){
    const g=new THREE.Group(),n=L.length-1;
    L.forEach(([x,z],i)=>{const y=groundYAt(x,z,0.6)+0.04,a=i*2.1;g.add(cjPiso(cjQuemado(),x,z,i&&i<n?0.9+0.3*Math.sin(i*2.3):3.2,i*1.7));
      if(i%2)cjHilo(g,[[x-Math.cos(a)*0.8,y,z-Math.sin(a)*0.8],[x+Math.sin(a)*0.25,y,z-Math.cos(a)*0.25],[x+Math.cos(a)*0.7,y+0.03,z+Math.sin(a)*0.7]],0.028);else if(i%3===0)cjAislador(g,x+0.5,z-0.3,1,a,true);});
    return g;
  },
  trofeo(){ // un aislador chico colgado de su alambre
    const g=new THREE.Group(),lo=cjLoza(),co=cjCobre(),pon=(geo,m,y)=>{const o=new THREE.Mesh(geo,m);o.position.y=y;o.castShadow=true;g.add(o);return o;};
    pon(new THREE.CylinderGeometry(0.0022,0.0022,0.05,6),co,-0.015);pon(new THREE.CylinderGeometry(0.0125,0.0125,0.082,10),lo,-0.082);[0.019,0.022,0.025].forEach((r,i)=>pon(new THREE.CylinderGeometry(r*0.5,r,0.013,14),lo,-0.062-i*0.024));
    const t=pon(new THREE.TorusGeometry(0.0135,0.0022,6,16),co,-0.046);t.rotation.x=Math.PI/2;return g;
  }
};
CAZ_TROFEO.suela="tendido";

/* ================= El Sudario ================= */
const cjPlastico=()=>cjMat("plastico",{color:0xbfc8c2,roughness:0.32,transparent:true,opacity:0.62,side:THREE.DoubleSide,depthWrite:false}),cjGoma=()=>cjMat("goma",{color:0x1d2022,roughness:0.75}),cjVidrio=()=>cjMat("vidrio",{color:0x7f9a8c,roughness:0.12,metalness:0.3});
// grasa arrastrada, con brillo
const cjGrasa=()=>cjCalco("grasa",(k,R)=>{
  for(let i=0;i<70;i++){const a=R()*6.283,d=190*Math.sqrt(R()),r=(20+R()*46)*(1-d/300),x=256+Math.cos(a)*d*0.62,y=256+Math.sin(a)*d,g=k.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,"rgba(38,40,30,.5)");g.addColorStop(0.7,"rgba(58,60,44,.25)");g.addColorStop(1,"rgba(70,72,54,0)");k.fillStyle=g;k.beginPath();k.arc(x,y,r,0,6.283);k.fill();}
  for(let i=0;i<26;i++){const x=170+R()*170;k.strokeStyle=`rgba(${R()<0.5?"20,21,16":"120,124,100"},${0.12+R()*0.2})`;k.lineWidth=2+R()*7;k.beginPath();k.moveTo(x,60+R()*90);k.quadraticCurveTo(x+(R()-0.5)*50,256,x+(R()-0.5)*40,340+R()*110);k.stroke();}
},{roughness:0.25,metalness:0.1});
// una tira arrugada que va por los puntos P; ancho en metros. Con caida cuelga de su primer borde
function cjTira(g,P,ancho,R){
  const c=new THREE.CatmullRomCurve3(P.map(q=>new THREE.Vector3(...q))),n=14,V=[],I=[],f=R()*6;
  for(let i=0;i<=n;i++){const p=c.getPoint(i/n),t=c.getTangent(i/n),l=Math.hypot(t.x,t.z)||1,lx=l>0.2?-t.z/l:1,lz=l>0.2?t.x/l:0,w=ancho*(0.6+0.3*Math.sin(i*1.7+f))*(i===n?0.35:1);
    for(const [s,h] of [[-0.5,0],[0,0.05+0.05*Math.sin(i*2.9+f)],[0.5,0]])V.push(p.x+lx*w*s,p.y+h,p.z+lz*w*s);if(i<n)for(const q of [0,1]){const a=i*3+q;I.push(a,a+3,a+1,a+1,a+3,a+4);}}
  const o=new THREE.BufferGeometry();o.setAttribute("position",new THREE.Float32BufferAttribute(V,3));o.setIndex(I);o.computeVertexNormals();const m=new THREE.Mesh(o,cjPlastico());m.receiveShadow=true;g.add(m);
}
// una máscara de gas botada
function cjCareta(g,x,z,s,giro){
  const o=new THREE.Group(),pon=(k,f,m,x,y,z)=>{const q=new THREE.Mesh(cjGeo(k,f),m);q.position.set(x,y,z);q.castShadow=true;o.add(q);return q;};
  pon("cara",()=>new THREE.SphereGeometry(0.12,16,12).scale(0.92,1.15,0.72),cjGoma(),0,0,0);for(const l of [-1,1]){const a=pon("aro",()=>new THREE.CylinderGeometry(0.042,0.046,0.03,16).rotateX(Math.PI/2),cjFierro(),l*0.048,0.035,0.078);a.rotation.y=l*0.35;const v=pon("ojo",()=>new THREE.CylinderGeometry(0.034,0.034,0.034,16).rotateX(Math.PI/2),cjVidrio(),l*0.05,0.035,0.081);v.rotation.y=l*0.35;}
  const f=pon("filtro",()=>new THREE.CylinderGeometry(0.045,0.045,0.08,16).rotateX(Math.PI/2),cjFierro(),0,-0.06,0.115);f.rotation.x=0.35;
  const c=new THREE.Mesh(cjGeo("correa",()=>new THREE.TorusGeometry(0.11,0.007,5,20,4.4)),cjGoma());c.position.set(0,0.02,-0.07);c.rotation.set(Math.PI/2,0,0.9);o.add(c);
  o.scale.setScalar(s);o.position.set(x,groundYAt(x,z,0.6)+0.085*s,z);o.rotation.set(-1.15,giro,0.2,"YXZ");g.add(o);
}
const cjJiron=(g,x,z,l,a,R)=>{const y=groundYAt(x,z,0.6)+0.05,c=Math.cos(a)*l/2,s=Math.sin(a)*l/2;cjTira(g,[[x-c,y,z-s],[x-c*0.3-s*0.2,y+0.05,z-s*0.3+c*0.2],[x+c*0.4+s*0.15,y+0.02,z+s*0.4-c*0.15],[x+c,y,z+s]],0.45,R);};
CAZV.sudario={
  trae:()=>sudarioTrae(),toma:"plastico",son:["plastico",0.5],
  huella([x,z,tipo]){
    const g=new THREE.Group(),R=aRand(Math.abs(x*7+z*13)|0),y=groundYAt(x,z,0.6);g.add(cjPiso(cjGrasa(),x,z,tipo===2?2.6:1.7,x+z));
    if(tipo===0){ // jirones enganchados en la pared, y los que cayeron
      const w=cjMuro(x,z);if(w)for(let i=0;i<4;i++){const l=(i-1.5)*0.7,a=w.x-w.dx*0.1-w.dz*l,b=w.z-w.dz*0.1+w.dx*l,h=2.7-0.35*(i%2);cjTira(g,[[a,y+h,b],[a-w.dx*0.12,y+h*0.66,b-w.dz*0.12],[a-w.dx*0.08,y+h*0.33,b-w.dz*0.08],[a-w.dx*0.3,y+0.12,b-w.dz*0.3]],0.42,R);}
      for(let i=0;i<4;i++)cjJiron(g,x+(R()-0.5)*2.2,z+(R()-0.5)*2.2,1.1+R()*0.8,R()*6,R);
    }else if(tipo===1){for(let i=0;i<4;i++){const a=i*1.7+x,d=i?0.7+i*0.15:0;cjCareta(g,x+Math.cos(a)*d,z+Math.sin(a)*d,1.15,R()*6);}cjJiron(g,x+0.8,z+0.6,1.4,x,R);}
    else{for(let i=0;i<3;i++)cjJiron(g,x+(i-1)*1.1,z+(R()-0.5)*1.2,1.6,x+i,R);cjCareta(g,x-0.4,z+0.9,1.15,z);}
    return g;
  },
  rastro(p,L){
    const g=new THREE.Group(),R=aRand(93+p.g),n=L.length-1;
    L.forEach(([x,z],i)=>{const q=L[Math.min(i+1,n)],o=L[Math.max(i-1,0)],a=Math.atan2(q[1]-o[1],q[0]-o[0]);g.add(cjPiso(cjGrasa(),x,z,i&&i<n?1.2:3.2,Math.PI/2-a));cjJiron(g,x+(R()-0.5)*0.6,z+(R()-0.5)*0.6,i&&i<n?1.3:2.2,a+(R()-0.5),R);if(i%4===2||i===n)cjCareta(g,x+0.7,z-0.5,1.15,a);});
    return g;
  },
  trofeo(){ // una careta chica, colgada de su correa con un jirón
    const g=new THREE.Group(),o=new THREE.Group();cjCareta(o,0,0,1,0);const m=o.children[0];m.scale.setScalar(0.3);m.position.set(0,-0.075,0.012);m.rotation.set(0.05,0,0);g.add(m);
    const t=new THREE.Mesh(new THREE.BoxGeometry(0.012,0.06,0.005),cjMat("cuero",{color:0x2b1d14,roughness:0.85}));t.position.y=-0.02;const j=new THREE.Mesh(new THREE.PlaneGeometry(0.035,0.11,2,4),cjPlastico());j.position.set(0.026,-0.13,0.006);j.rotation.set(0.05,0.25,0.12);g.add(t,j);return g;
  }
};
CAZ_TROFEO.velo="sudario";
