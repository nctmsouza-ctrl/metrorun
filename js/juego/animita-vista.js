/* Metrorunners · js/juego/animita-vista.js — la animita de la escalera de PM-01: una casita de lata sobre una repisa, con una vela prendida por cada historia de «Lo pendiente» que la sala cerró
   (alijo.pend) y su nombre en un papel. Se pasa por delante al salir y al volver. Cambia solo cuando nadie está cerca, para que nada aparezca de golpe.
   No suma luces ni choca: va pegada al muro. Números en CONFIG.volver.animita. Solo navegador. Script clásico: va después de porton-vista.js. */
"use strict";
const ANI={g:null,velas:[],lava:null,dentro:null,n:-1,cv:null,tex:null};
const aniLuz=k=>Math.min(1,Math.sqrt(k/6)); // cuánto alumbra con k velas
// dónde va cada vela en la repisa: [x, z, alto]. Las doce primeras caben sin tocarse; siempre las mismas, para que las de antes no se muevan
const ANI_SITIOS=(()=>{const a=azarDe(1973);return[[-0.33,0.17],[0.36,0.19],[-0.5,0.11],[0.52,0.1],[-0.43,0.2],[0.46,0.21],[-0.6,0.19],[0.62,0.2],[-0.16,0.225],[0.17,0.225],[0,0.23],[-0.69,0.1]].map(([x,z])=>[x,z,0.05+a()*0.085]);})();
function aniVela(alto,i){ // cera con su chorreado y el pabilo negro
  const a=azarDe(40+i),P=[[0,0],[0.03,0],[0.027,0.006],[0.0195,0.012],[0.018,alto*0.5],[0.0188,alto*0.86],[0.0172,alto],[0.012,alto-0.004],[0,alto-0.007]].map(([x,y])=>new THREE.Vector2(x,y)),g=new THREE.LatheGeometry(P,14),q=g.attributes.position;
  for(let k=0;k<q.count;k++){const x=q.getX(k),z=q.getZ(k),r=1+0.13*Math.sin(Math.atan2(z,x)*3+i)*(q.getY(k)/alto);q.setX(k,x*r);q.setZ(k,z*r);}g.computeVertexNormals();
  const G=new THREE.Group(),m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:[0xb9a983,0xa8946a,0xb3a290][i%3],roughness:0.55,emissive:0xff8a30,emissiveIntensity:0.2})),h=new THREE.Mesh(new THREE.CylinderGeometry(0.0013,0.0016,0.012,5),new THREE.MeshBasicMaterial({color:0x15100c}));
  const f=new THREE.Mesh(new THREE.SphereGeometry(0.0085,8,10).scale(1,2.7,1).translate(0,0.019,0),new THREE.MeshBasicMaterial({color:new THREE.Color(0xffc873).multiplyScalar(4.5)})),l=glow(0xffa040,0.2,0.2,0.6);
  h.position.y=alto;f.position.y=alto+0.005;l.position.y=alto+0.022;m.castShadow=true;G.add(m,h,f,l);G.rotation.y=a()*6;G.userData={f,l,fase:a()*20};return G;
}
function aniCasa(g){ // lata doblada, techo a dos aguas, y adentro una estampa que el agua ya borró
  const lata=new THREE.MeshStandardMaterial({color:0x5f7478,roughness:0.7,metalness:0.35}),oxido=new THREE.MeshStandardMaterial({color:0x6e4a34,roughness:0.9,metalness:0.2}),palo=new THREE.MeshStandardMaterial({color:0x5c4a36,roughness:0.95}),hondo=new THREE.MeshStandardMaterial({color:0x2a201a,roughness:1});
  const pon=(w,h,d,x,y,z,m,r=0)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.z=r;o.castShadow=o.receiveShadow=true;g.add(o);return o;};
  pon(1.5,0.032,0.27,0,-0.016,0.135,palo);pon(1.5,0.05,0.022,0,-0.05,0.26,palo);for(const x of [-0.58,0.58]){pon(0.035,0.2,0.03,x,-0.13,0.016,oxido);const e=pon(0.028,0.26,0.02,x,-0.125,0.115,oxido);e.rotation.x=0.82;}
  pon(0.36,0.3,0.012,0,0.15,0.012,hondo);for(const s of [-1,1])pon(0.012,0.3,0.17,s*0.18,0.15,0.09,lata);pon(0.36,0.012,0.17,0,0.006,0.09,lata);
  for(const s of [-1,1])pon(0.255,0.009,0.23,s*0.105,0.352,0.112,s>0?lata:oxido,-s*0.52);
  const frente=new THREE.Shape([[-0.186,0.3],[0.186,0.3],[0,0.405]].map(q=>new THREE.Vector2(...q))),t=new THREE.Mesh(new THREE.ShapeGeometry(frente),lata.clone());t.material.side=THREE.DoubleSide;t.position.z=0.172;g.add(t);
  for(const [w,h,y] of [[0.016,0.17,0.47],[0.1,0.016,0.505]])pon(w,h,0.014,0,y,0.112,palo); // la cruz
  const e=mkCanvas(128,160),c=e.getContext("2d"),b=azarDe(9),q=c.createRadialGradient(64,62,6,64,80,92);q.addColorStop(0,"#b9a47e");q.addColorStop(0.45,"#8d7a5c");q.addColorStop(1,"#d6c9a8");c.fillStyle="#d6c9a8";c.fillRect(0,0,128,160);c.fillStyle=q;c.fillRect(9,9,110,142);
  for(let i=0;i<60;i++){c.fillStyle=i%2?"rgba(60,45,30,.12)":"rgba(240,228,200,.14)";const y=b()*160;c.fillRect(b()*128,y,2+b()*5,160-y);}
  const T=new THREE.CanvasTexture(e);T.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Mesh(new THREE.PlaneGeometry(0.13,0.165),new THREE.MeshStandardMaterial({map:T,roughness:0.9}));s.position.set(0.012,0.1,0.034);s.rotation.set(-0.12,0,-0.05);g.add(s);
  const v=ANI.dentro=portonLava(0.34,0.32,1.6);v.position.set(0,0.12,0.045);g.add(v);
  // flores de plástico descoloridas a los lados
  const a=azarDe(62),tallo=new THREE.MeshStandardMaterial({color:0x6f8a55,roughness:0.9}),petalo=new THREE.SphereGeometry(0.013,7,5).scale(1,0.45,0.75).translate(0.014,0,0);
  for(const [cx,n] of [[-0.255,5],[0.262,4]]){const tarro=new THREE.Mesh(new THREE.CylinderGeometry(0.034,0.03,0.085,14,1,true),oxido.clone());tarro.material.side=THREE.DoubleSide;tarro.position.set(cx,0.043,0.07);tarro.castShadow=true;g.add(tarro);
    for(let i=0;i<n;i++){const h=0.13+a()*0.1,dx=(a()-0.5)*0.11,dz=a()*0.07,c=new THREE.CatmullRomCurve3([[cx,0.03,0.07],[cx+dx*0.3,h*0.6,0.07+dz*0.3],[cx+dx,h,0.07+dz]].map(q=>new THREE.Vector3(...q)));g.add(new THREE.Mesh(new THREE.TubeGeometry(c,6,0.0036,5),tallo));
      const M=new THREE.MeshStandardMaterial({color:[0xa8606a,0xc4b088,0x8d7fa0,0xb9b4a6][(i+(cx>0?2:0))%4],roughness:0.8}),F=new THREE.Group();for(let k=0;k<6;k++){const p=new THREE.Mesh(petalo,M);p.rotation.set(0,k*Math.PI/3,0.35);F.add(p);}F.position.set(cx+dx,h,0.07+dz);F.rotation.set(0.9+a()*0.4,0,(a()-0.5)*0.8);g.add(F);}}
}
function aniPapeles(L){ // un papelito por nombre, clavado en el canto de la repisa
  const c=ANI.cv.getContext("2d"),W=2048,H=150,a=azarDe(303);c.clearRect(0,0,W,H);c.textAlign="center";c.textBaseline="middle";
  L.forEach((q,i)=>{const w=W/6-22,x=(i%6+0.5)*W/6,y=i<6?40:110;c.save();c.translate(x,y);c.rotate((a()-0.5)*0.05);c.fillStyle=["#ddd3bb","#d3c7a8","#e2dccb"][i%3];c.fillRect(-w/2,-31,w,62);c.fillStyle="rgba(90,60,30,.12)";c.fillRect(-w/2,12+a()*8,w,8);c.fillStyle="#241c15";c.font="700 40px "+RAV.letra;c.fillText(q.nombre,0,1,w-24);c.restore();});
  ANI.tex.needsUpdate=true;
}
function animitaInstalar(){ // una vez, al salir por primera vez
  const [x,y,z,giro]=CONFIG.volver.animita.sitio,g=ANI.g=new THREE.Group();g.name="animita";aniCasa(g);
  ANI.velas=ANI_SITIOS.map(([x,z,h],i)=>{const v=aniVela(h,i);v.position.set(x,0,z);v.visible=false;g.add(v);return v;});
  ANI.cv=mkCanvas(2048,150);ANI.tex=new THREE.CanvasTexture(ANI.cv);ANI.tex.colorSpace=THREE.SRGBColorSpace;ANI.tex.anisotropy=8;
  const p=new THREE.Mesh(new THREE.PlaneGeometry(1.46,0.107),new THREE.MeshStandardMaterial({map:ANI.tex,transparent:true,roughness:1,emissive:0xffc27a,emissiveMap:ANI.tex,emissiveIntensity:0.18}));p.position.set(0,-0.052,0.2725);g.add(p);
  // la luz sale de las velas: un resplandor en el muro detrás de cada grupo y otro sobre la tabla; bajo la repisa, su sombra
  const L=ANI.lava=new THREE.Group(),luz=(w,h,k,x,y,z,r=0)=>{const m=portonLava(w,h,k);m.position.set(x,y,z);m.rotation.x=r;L.add(m);};
  for(const s of [-1,1]){luz(1.5,1.25,1.9,s*0.44,0.17,0.008);luz(0.75,0.36,1.7,s*0.47,0.002,0.15,-Math.PI/2);}luz(3,2.4,0.7,0,0.3,0.006);g.add(L);
  const c=mkCanvas(64,64),d=c.getContext("2d"),q=d.createLinearGradient(0,0,0,64);q.addColorStop(0,"rgba(0,0,0,.8)");q.addColorStop(0.35,"rgba(0,0,0,.42)");q.addColorStop(1,"rgba(0,0,0,0)");d.fillStyle=q;d.fillRect(0,0,64,64);d.globalCompositeOperation="destination-in";const e=d.createLinearGradient(0,0,64,0);for(const [t,k] of [[0,0],[0.1,1],[0.9,1],[1,0]])e.addColorStop(t,`rgba(0,0,0,${k})`);d.fillStyle=e;d.fillRect(0,0,64,64);
  const b=new THREE.Mesh(new THREE.PlaneGeometry(1.66,0.5),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));b.position.set(0,-0.27,0.007);g.add(b);
  g.scale.setScalar(CONFIG.volver.animita.talla);g.position.set(x,y,z);g.rotation.y=giro;juntarGrupo(g,[...ANI.velas,ANI.lava,ANI.dentro],true);scene.add(g);
}
function updAnimita(){
  const [x,y,z]=CONFIG.volver.animita.sitio,d=Math.hypot(x-st.x,z-st.z),ver=ciclo.on&&CIERRE.on&&!st.pm&&!red.duelo&&d<45;if(ver&&!ANI.g)animitaInstalar();const g=ANI.g;if(!g)return;g.visible=ver;
  const L=(ciclo.alijo.pend||[]).map(id=>pendDe(id)).filter(Boolean);if(L.length!==ANI.n&&(ANI.n<0||d>CONFIG.volver.animita.lejos)){ANI.n=L.length;ANI.velas.forEach((v,i)=>{v.visible=i<L.length;});aniPapeles(L);}
  if(!ver)return;const t=performance.now()/1000,k=aniLuz(ANI.n);let s=0;
  ANI.velas.forEach((v,i)=>{if(!v.visible)return;const {f,l,fase}=v.userData,q=0.86+0.09*Math.sin(t*7.3+fase)+0.05*Math.sin(t*17.1+fase*2);f.scale.set(1,q,1);f.rotation.z=0.12*Math.sin(t*2.1+fase);l.material.opacity=0.6*q;s+=q;});
  ANI.lava.visible=ANI.dentro.visible=ANI.n>0;ANI.dentro.material.opacity=0.6*k;for(const m of ANI.lava.children)m.material.opacity=0.55*k*(ANI.n?s/ANI.n:0);
}
