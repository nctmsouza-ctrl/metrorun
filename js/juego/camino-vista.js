/* Metrorunners · js/juego/camino-vista.js — el poste de caminos, a unos pasos del portón de PM-01: una tabla por lugar, clavada hacia donde de verdad queda, con su nombre y sus metros; y, para el que vuelve, «CASA».
   El palo choca (cierreAcopio, js/mundo/cierre-pm01.js). No suma luces. Números en CONFIG.volver.camino. Solo navegador. Script clásico: va después de acopio-vista.js. */
"use strict";
const CMN={g:null,L:[]};
// hacia dónde y a cuántos metros (de 10 en 10) queda cada lugar de la lista desde el poste. giro: el que deja la punta de la tabla (+x) mirando para allá
function caminoLugares(){
  const {sitio:[x,z],lugares}=CONFIG.volver.camino;return lugares.map(id=>{const l=MAIPU_MAP.landmarks.find(q=>q.id===id),b=l.bounds,cx=l.center?.x??(b.x0+b.x1)/2,cz=l.center?.z??(b.z0+b.z1)/2;return {id,dice:l.name.replace(/^LA /,""),m:Math.round(Math.hypot(cx-x,cz-z)/10)*10,giro:Math.atan2(-(cz-z),cx-x)};});
}
// letras a pincel sobre tabla vieja: la pintura se fue de los cantos y de las vetas
function caminoLetra(txt,m,semilla,flecha,W=896){
  const H=128,cv=mkCanvas(W,H),c=cv.getContext("2d"),t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  const pinta=()=>{const a=azarDe(semilla);c.globalCompositeOperation="source-over";c.clearRect(0,0,W,H);c.textBaseline="middle";c.fillStyle="#d8cba8";c.save();c.translate(0,H/2+4);c.rotate((a()-0.5)*0.012);c.font="700 88px 'Barlow Condensed',sans-serif";
    if(m){c.textAlign="left";c.fillText(txt,flecha<0?104:88,0,W*0.55);c.textAlign="right";c.font="700 84px 'Barlow Condensed',sans-serif";c.fillStyle="#d9a13a";c.fillText(m+" m",flecha<0?W-88:W-104,0,W*0.23);}else{c.textAlign="center";c.fillText(txt,W/2,0,W*0.86);}
    c.restore();c.globalCompositeOperation="destination-out";for(let i=0;i<420;i++){c.fillStyle="rgba(0,0,0,"+a()*0.6+")";c.fillRect(a()*W,a()*H,12+a()*70,0.6+a()*1.8);}for(let i=0;i<26;i++){c.fillStyle="rgba(0,0,0,.8)";c.beginPath();c.ellipse(a()*W,a()*H,2+a()*9,1+a()*4,0,0,6.3);c.fill();}t.needsUpdate=true;};
  pinta();document.fonts?.load("700 88px 'Barlow Condensed'").then(pinta,()=>{});return t;
}
function caminoTabla(largo,alto,punta,semilla,mat){ // la tabla, con el canto astillado y en punta si apunta a algo
  const a=azarDe(semilla),s=new THREE.Shape(),h=alto/2,q=()=>(a()-0.5)*0.012;s.moveTo(-0.16,-h);s.lineTo(largo*0.4,-h+q());s.lineTo(largo-punta,-h+q());if(punta)s.lineTo(largo,q()*2);s.lineTo(largo-punta,h+q());s.lineTo(largo*0.3,h+q());s.lineTo(-0.16,h+q());s.lineTo(-0.175+q(),h*0.35);s.lineTo(-0.155,q());s.lineTo(-0.18,-h*0.4);
  const g=new THREE.ExtrudeGeometry(s,{depth:0.02,bevelEnabled:true,bevelSize:0.003,bevelThickness:0.003,bevelSegments:1}),p=g.attributes.position,u=g.attributes.uv;g.translate(0,0,-0.01);for(let i=0;i<p.count;i++)u.setXY(i,(p.getY(i)+h)/alto*0.9+0.05,0.2+p.getX(i)*0.42+semilla%7*0.03);
  const m=new THREE.Mesh(g,mat);m.castShadow=m.receiveShadow=true;return m;
}
function caminoInstalar(){
  const C=CONFIG.volver.camino,[x,z]=C.sitio,Y=C.piso,g=CMN.g=new THREE.Group(),veta=guirnaldaPalo(),palo=new THREE.MeshStandardMaterial({map:veta,roughness:0.95});g.name="camino";
  const p=new THREE.Mesh(new THREE.BoxGeometry(0.1,C.alto+0.4,0.1),palo);p.position.set(x,Y+(C.alto-0.4)/2,z);p.rotation.set(0.012,0.5,-0.018);p.castShadow=p.receiveShadow=true;g.add(p);
  const letra=(k,w,h,X,Z,giro)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:k,transparent:true,roughness:0.9,depthWrite:false,emissive:0xffd9a8,emissiveMap:k,emissiveIntensity:0.3,polygonOffset:true,polygonOffsetFactor:-4}));m.position.set(X,0,Z);m.rotation.y=giro;return m;},clavo=new THREE.CylinderGeometry(0.008,0.008,0.012,8).rotateX(Math.PI/2),fierro=new THREE.MeshStandardMaterial({color:0x4b4a45,roughness:0.6,metalness:0.7});
  CMN.L=caminoLugares();CMN.L.forEach((l,i)=>{const t=new THREE.Group(),L=C.tabla[0],h=C.tabla[1],mat=new THREE.MeshStandardMaterial({map:veta,roughness:0.95,color:new THREE.Color(["#d8c6a4","#a8a08e","#c9ad84","#b6a890","#dbcaa8"][i%5]).multiplyScalar(1.5)});
    t.add(caminoTabla(L,h,0.1,900+i,mat));const w=L-0.02,cx=(L-0.1)/2+0.01;t.add(letra(caminoLetra(l.dice,l.m,920+i,1),w,h*0.92,cx,0.0145,0),letra(caminoLetra(l.dice,l.m,940+i,-1),w,h*0.92,cx,-0.0145,Math.PI));
    for(const Z of [-0.016,0.016])for(const Y2 of [-0.035,0.035]){const k=new THREE.Mesh(clavo,fierro);k.position.set(-0.02+Y2*0.4,Y2,Z);t.add(k);}
    t.position.set(x+Math.sin(l.giro)*0.066,Y+C.alto-0.17-i*C.paso,z+Math.cos(l.giro)*0.066);t.rotation.set(0,l.giro,(i%2?1:-1)*0.025,"YXZ");g.add(t);});
  // de vuelta: una tabla de frente a las gradas
  const c=new THREE.Group(),mat=new THREE.MeshStandardMaterial({map:veta,roughness:0.95,color:0xd8c6a4}),b=caminoTabla(0.72,0.29,0,960,mat);b.position.x=-0.27;const dice=letra(caminoLetra("CASA",0,961,0,380),0.82,0.275,0,0.0145,0),lava=portonLava(1.1,0.8,0.9);dice.material.emissiveIntensity=0.85;lava.position.set(-0.1,-0.05,0.02);c.add(b,dice,lava);c.position.set(x,Y+C.casa,z+0.07);c.rotation.set(0,C.mira,0.03,"YXZ");g.add(c);
  const f=rubenFarol(),[fx,fy,fz]=C.farol;f.userData.mancha.visible=false;f.traverse(o=>{o.castShadow=false;});f.position.set(x+fx,Y+fy,z+fz);g.add(f);portonAlambre(g,[x+fx,Y+fy+0.32,z+fz],[x+fx,Y+C.brazo,z+fz]);
  const br=new THREE.Mesh(new THREE.BoxGeometry(Math.abs(fx)+0.12,0.045,0.045),palo),pie=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.03,0.03),palo);br.position.set(x+fx/2,Y+C.brazo+0.02,z+fz);pie.position.set(x+fx*0.38,Y+C.brazo-0.09,z+fz);pie.rotation.z=Math.sign(fx)*0.75;for(const k of [br,pie]){k.castShadow=true;g.add(k);}
  // al pie, los pedazos de vereda con que lo afirmaron y la tierra que sacaron
  const a=azarDe(977),piedra=new THREE.MeshStandardMaterial({color:0x4d483f,roughness:1,flatShading:true}),tierra=new THREE.Mesh(new THREE.SphereGeometry(0.42,18,8),new THREE.MeshStandardMaterial({color:0x3a2f24,roughness:1}));tierra.scale.set(1,0.17,0.9);tierra.position.set(x,Y,z);tierra.receiveShadow=true;g.add(tierra);
  for(let i=0;i<11;i++){const t=i/11*6.283+a()*0.4,d=0.13+a()*0.24,s=0.07+a()*0.09,k=new THREE.Mesh(new THREE.DodecahedronGeometry(s,0),piedra);k.scale.set(1+a()*0.7,0.5+a()*0.35,1);k.position.set(x+Math.cos(t)*d,Y+0.03+(0.37-d)*0.18+s*0.12,z+Math.sin(t)*d);k.rotation.set(a()*0.5,a()*3,a()*0.5);k.castShadow=k.receiveShadow=true;g.add(k);}
  g.add(portonCharco(x,Y+0.2,z,2.8,1.6));juntarGrupo(g,[lava],true);scene.add(g);
}
function updCamino(){
  const [x,z]=CONFIG.volver.camino.sitio,ver=ciclo.on&&CIERRE.on&&!st.pm&&Math.hypot(x-st.x,z-st.z)<90;if(ver&&!CMN.g&&ciclo.fuera)caminoInstalar();if(CMN.g)CMN.g.visible=ver;
}
