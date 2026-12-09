/* Cyber-Vet · PM-01 — acabado final de Metro Plaza de Maipú. */
"use strict";
window.createMetroBase=function({THREE,scene,group,block,sign,respawnAt,st,toast}){
  const origin={x:312,z:-68.4,floor:-12},levels={base:-12,mezz:-6,platform:-20};
  let built=false,zone="base",savedCamDist=null;
  const M=new Map(),V=new THREE.Vector3(),Y=new THREE.Vector3(0,1,0);
  const material=(c,e=0)=>{const k=c+":"+e;if(!M.has(k))M.set(k,new THREE.MeshLambertMaterial({color:c,emissive:e,emissiveIntensity:e?0.28:0}));return M.get(k);};
  const mesh=(g,c,e=0,x=0,y=0,z=0)=>{const m=new THREE.Mesh(g,material(c,e));m.position.set(x,y,z);group.add(m);return m;};
  const dbox=(x,y,z,w,h,d,c,e=0)=>mesh(new THREE.BoxGeometry(w,h,d),c,e,x,y+h/2,z);
  const cyl=(x,y,z,r,h,c,seg=12,e=0)=>mesh(new THREE.CylinderGeometry(r,r,h,seg),c,e,x,y+h/2,z);
  const sph=(x,y,z,r,c,e=0)=>mesh(new THREE.SphereGeometry(r,12,8),c,e,x,y,z);
  const bar=(a,b,r,c,e=0)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),D=B.clone().sub(A),m=mesh(new THREE.CylinderGeometry(r,r,D.length,10),c,e);m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(Y,D.normalize());return m;};
  const light=(x,y,z,c,i=1,d=24)=>{const l=new THREE.PointLight(c,i*.11,d);l.position.set(x,y,z);group.add(l);};
  const label=(t,x,y,z,c,w)=>sign(t,x,y,z,c,w);
  const wall=(x,y,z,w,h,d,c,solid=false)=>block(group,x,y,z,w,h,d,c,solid);
  const floorTiles=(cx,cy,cz,w,d,c1=0x4d5965,c2=0x38424e)=>{
    for(let x=-w/2+1;x<w/2;x+=2)for(let z=-d/2+1;z<d/2;z+=2)wall(cx+x,cy,cz+z,1.92,.025,1.92,((Math.round(x+z))%4===0)?c2:c1);
  };
  const mosaic=(cx,cz,w,z0,rows=3)=>{
    const cols=[0x193b68,0x275b91,0x356f9f,0xb9c3c9,0x2d5683,0xe2c65c];
    for(let r=0;r<rows;r++)for(let i=0;i<Math.ceil(w/2);i++){const c=cols[(i+r*2)%cols.length];wall(cx-w/2+1+i*2,z0+r*.72,cz,.1,.66,1.9,c);}
  };
  function pillow(x,y,z,rot=0){const p=sph(x,y,z,.42,0xe2ded2);p.scale.set(1.35,.42,.65);p.rotation.z=rot;return p;}
  function bunk(x,z,c){
    for(const dx of[-1.55,1.55]){cyl(x+dx,-12,z,.08,.72,0x323b46);cyl(x+dx,-12,z+.95,.08,.72,0x323b46);}
    dbox(x,-11.72,z,3.6,.18,1.9,0x555f6a);dbox(x,-11.54,z+.18,3.25,.48,1.15,0xc6c1b9);
    dbox(x,-11.02,z+.5,3.12,.10,1.18,c);pillow(x-1.05,-10.94,z+.48,-.08);pillow(x+1.05,-10.94,z+.48,.08);
    dbox(x,-11.25,z-.62,3.2,.55,.08,0x3e4855);
  }
  function crate(x,z,c=0x6d4c3c){dbox(x,-11.7,z,1.2,.72,.9,c);dbox(x,-10.98,z,1.26,.08,.96,0xd39b48,0xffae59);bar([x-.45,-11.55,z-.47],[x+.45,-11.55,z-.47],.035,0x2b3038);}
  function bench(x,y,z){dbox(x,y,z,3.6,.18,.65,0xe3b52f);dbox(x,y+.2,z+.22,3.6,1.15,.12,0x707a82);for(const dx of[-1.45,1.45]){cyl(x+dx,y-.05,z,.07,.55,0x303944);bar([x+dx,y+.35,z-.22],[x+dx,y+.35,z+.22],.055,0x303944);}}
  function ticketDesk(x,z){dbox(x,-5.72,z,7,.95,1.4,0x394552);dbox(x,-4.72,z,7.2,.12,1.55,0xb1a18c);dbox(x,-4.56,z,6.6,.04,1.2,0x6d263b,0xe36b55);for(const dx of[-2.2,0,2.2]){dbox(x+dx,-4.5,z-.73,.9,.7,.05,0x1d2730);dbox(x+dx,-4.1,z-.76,.35,.22,.03,0x7b9a9b);}}
  function turnstile(x,z){cyl(x,-5.9,z,.09,1.05,0x59656d);cyl(x,-5.9,z,.2,.08,0x8ea2a5);for(const a of[0,2.094,4.188])bar([x,-5.35,z],[x+Math.cos(a)*.8,-5.35,z+Math.sin(a)*.8],.035,0xd7a927);}
  function shelf(x,z,books=8){for(const dx of[-1.6,1.6])dbox(x+dx,-5.9,z,.12,3.5,.42,0x5c4034);for(const y of[-5.8,-4.7,-3.6])dbox(x,y,z,3.35,.1,.5,0x724b38);for(let i=0;i<books;i++){const h=.5+(i%3)*.13;dbox(x-1.35+i*.38,-5.7,z-.25,.24,h,.28,[0x2b6788,0xb35b48,0x4e8d62,0xd7a747][i%4]);}}
  function lamp(x,y,z,c=0xf3e5b6){cyl(x,y,z,.07,.5,0x3c4852);sph(x,y+.56,z,.18,c,c);light(x,y+.4,z,c,.5,12);}
  function baseBuild(){
    const X=origin.x,Z=origin.z,F=levels.base;
    wall(X,F,Z,52,.25,32,0x11151f,true);floorTiles(X,F+.25,Z,44,24,0x34404d,0x27313c);
    for(const[a,b,w,d]of[[X-25,Z,.6,32],[X+25,Z,.6,32],[X,Z-15,52,.6],[X,Z+15,52,.6]])wall(a,F,b,w,6,d,0x31394a,true);
    wall(X,F+5.96,Z,50,.12,30,0x161b25);for(let x=X-21;x<=X+21;x+=7)wall(x,F+5.75,Z,.22,.22,30,0x566174);
    for(const x of[X-19,X-9,X+1,X+11,X+21]){dbox(x,F+5.55,Z,1.05,.13,1.05,0xa9bdc4,0xeaf0e8);light(x,F+5.25,Z,0xffd6a0,1.2,20);}
    for(const x of[X-20,X-15,X+15,X+20]){bunk(x,Z-10,x<X?0x4ac9c1:0xe58b62);bunk(x,Z+10,x<X?0x4ac9c1:0xe58b62);}
    label("DORMITORIO NORTE",X-17,F+2.9,Z-13.8,"#7fe8d1",5.4);label("DORMITORIO SUR",X+17,F+2.9,Z+13.8,"#ffac7c",5.4);
    wall(X-12,F+.3,Z-1,6,.95,1.35,0x604a4d,true);dbox(X-12,F+1.27,Z-1,6.3,.14,1.55,0xb08767);label("INTERCAMBIO",X-12,F+3.05,Z-1,"#ffbe74",4.2);light(X-12,F+2.7,Z-1,0xffa45d,.8,12);crate(X-16,Z-3,0x6a4b3c);crate(X-8,Z-3,0x435b55);
    wall(X+11,F+.3,Z-1,5.5,.9,1.3,0x465565,true);dbox(X+11,F+1.24,Z-1,5.8,.15,1.5,0x9b704c);label("TALLER",X+11,F+3.05,Z-1,"#ffb55e",3.4);light(X+11,F+2.7,Z-1,0xff9a4d,.9,12);shelf(X+11,Z-2,6);
    wall(X-11,F+.3,Z+7,5.2,1,2.8,0x536b73,true);dbox(X-11,F+1.34,Z+7,5.5,.12,3,0x7ed7c1);label("ENFERMERÍA",X-11,F+3.05,Z+7,"#9fffe1",4.3);bench(X-11,F+1.6,Z+7);lamp(X-12,F+2.1,Z+6.2,0x9fffe1);
    wall(X+10,F+.3,Z+7,3.6,1.7,1.25,0x263242,true);label("RADIO / MISIONES",X+10,F+3.5,Z+7,"#ffad76",4.8);dbox(X+10,F+2.05,Z+7,.16,1.3,.16,0xff9a5d,0xff9a5d);lamp(X+10,F+2.5,Z+7,0xffad76);
    wall(X,F+.3,Z-14.2,9,4.6,.45,0x191d28,true);for(const x of[X-3.6,X-1.2,X+1.2,X+3.6])wall(x,F+.65,Z-13.9,.12,3.8,.12,0x83ffd7);label("TÚNEL CLAUSURADO",X,F+4.8,Z-13.5,"#83ffd7",6.8);
    for(let i=0;i<10;i++)wall(X+19,F+.35+i*1.15,Z+11-i*.72,3.4,.42,1.05,0x545d6b,true);label("SALIDA A PLAZA",X+19,F+3.8,Z+9.1,"#7ae8ff",5.8);light(X+19,F+2.5,Z+8,0x31d8ff,.85,13);label("BASE PM-01",X,F+5.35,Z,"#d6fff3",5.2);
  }
  function mezzBuild(){
    const X=origin.x,Z=origin.z,F=levels.mezz;
    wall(X,F,Z,48,.22,22,0x555d68,true);floorTiles(X,F+.25,Z,44,18,0x727b81,0x59636b);
    wall(X,F+5.2,Z,48,.12,22,0x272e3a);for(const x of[X-21,X-14,X-7,X,X+7,X+14,X+21]){wall(x,F,Z-8,.18,5.1,.18,0x697481);dbox(x,F+4.7,Z-8,1.1,.12,.8,0xe0e5df,0xeaf0e8);light(x,F+4.55,Z-8,0xeaf0e8,.42,15);}
    wall(X-23.8,F+3.5,Z,.35,8,22,0x31394a);wall(X+23.8,F+3.5,Z,.35,8,22,0x31394a);wall(X,F+3.5,Z-10.8,48,8,.35,0x31394a);wall(X,F+3.5,Z+10.8,48,8,.35,0x31394a);
    ticketDesk(X-17,Z-2);label("BOLETERÍA",X-17,F+3.1,Z-2,"#f2d7c2",4);for(let x=X-6;x<=X+6;x+=2)turnstile(x,Z-1);label("GALERÍA PRINCIPAL",X,F+4.4,Z+8,"#83ffd7",6.4);
    wall(X+14,F+.25,Z-2,6,1.15,1.5,0x46515d,true);shelf(X+14,Z-2,9);label("BIBLIOMETRO",X+14,F+3.2,Z-2,"#ffca8a",4.4);
    for(const x of[X-20,X+1,X+20])bench(x,F+.5,Z+6);label("PLAZA DE MAIPÚ",X,F+4.65,Z-9,"#d6fff3",5.2);label("ANDÉN ↓",X+19,F+2.8,Z+7,"#7ae8ff",3.5);
  }
  function platformBuild(){
    const X=origin.x,Z=origin.z,F=levels.platform;
    wall(X,F,Z-1,48,.25,18,0x242c36,true);floorTiles(X,F+.25,Z-1,44,16,0x3d464f,0x29313a);
    wall(X-24,F+4,Z-1,.35,8,18,0x202a34);wall(X+24,F+4,Z-1,.35,8,18,0x202a34);wall(X,F+4,Z-9.7,48,8,.35,0x202a34);wall(X,F+4,Z+7.7,48,8,.35,0x202a34);wall(X,F+5.8,Z-1,47,.12,18,0x111820);
    mosaic(X,Z-9.45,44,F+1.1,4);for(const x of[X-18,X-10,X-2,X+6,X+14]){dbox(x,F+.45,Z-5.3,1.2,.28,.8,0xe3b52f);cyl(x-0.45,F+.2,Z-5.3,.06,.45,0x303944);cyl(x+.45,F+.2,Z-5.3,.06,.45,0x303944);}
    dbox(X,F+.45,Z-1,35,3.4,2.8,0x344752);dbox(X,F+1.25,Z-2.43,35,1.75,.08,0x1d2932);for(const x of[X-14,X-7,X,X+7,X+14]){dbox(x,F+1.2,Z-2.5,2.4,1.8,.12,0x101a23);dbox(x,F+.48,Z-2.51,.12,2.8,.12,0xe0b43f);}
    // Vías y señalética: rieles, traviesas y paneles de seguridad.
    for(const x of[X-2.5,X+2.5])bar([x,F+.08,Z-9],[x,F+.08,Z+7],.08,0x171d24);for(let z=Z-9;z<Z+7;z+=.8)wall(X,F+.02,z,.18,.08,0.35,0x59616a);
    for(const x of[X-18,X-6,X+6,X+18]){dbox(x,F+4.8,Z-1,.18,.08,1.1,0xdbe0dc,0xeef1e8);light(x,F+4.5,Z-1,0xe8f0ed,.5,18);}
    label("ANDÉN TERMINAL",X,F+4.4,Z+7,"#d6fff3",6);label("TÚNEL / MANIOBRAS",X,F+4.4,Z-8.8,"#ff9a78",5.6);
  }
  function build(){if(built)return;built=true;baseBuild();mezzBuild();platformBuild();}
  const playerObj=scene?.children?.find(o=>o.type==="Group"&&o.children?.length===3&&Math.abs(o.position.x-24)<.1&&Math.abs(o.position.z-12)<.1);
  const surfaceObjects=scene?.children?.filter(o=>o!==group&&o!==playerObj&&!["AmbientLight","HemisphereLight","PointLight","PerspectiveCamera"].includes(o.type))||[];
  const savedVisibility=new Map();
  const underground=()=>{if(typeof P!=="undefined"&&savedCamDist===null){savedCamDist=P.camDist;P.camDist=Math.min(P.camDist,3.2);}for(const o of surfaceObjects){if(!savedVisibility.has(o))savedVisibility.set(o,o.visible);o.visible=false;}if(scene?.fog){scene.fog.density=.032;scene.fog.color.setHex(0x071018);}if(scene?.background)scene.background.setHex(0x071018);};
  const surface=()=>{if(typeof P!=="undefined"&&savedCamDist!==null){P.camDist=savedCamDist;savedCamDist=null;}for(const o of surfaceObjects)if(savedVisibility.has(o))o.visible=savedVisibility.get(o);if(scene?.fog){scene.fog.density=.0075;scene.fog.color.setHex(typeof FOG==="number"?FOG:0x0b1622);}if(scene?.background)scene.background.setHex(typeof FOG==="number"?FOG:0x0b1622);};
  function enterBase(){underground();zone="base";respawnAt(origin.x,levels.base+.3,origin.z+5,0);st.invuln=2;toast("BASE PM-01 · REFUGIO SEGURO","#83ffd7");}
  function enterMezz(){underground();zone="mezz";respawnAt(origin.x+8,levels.mezz+.3,origin.z+5,0);st.invuln=2;toast("GALERÍA PRINCIPAL · ZONA HABITADA","#d6fff3");}
  function enterPlatform(){underground();zone="platform";respawnAt(origin.x+18,levels.platform+.3,origin.z+5,0);st.invuln=2;toast("ANDÉN TERMINAL · ACCESO RESTRINGIDO","#7ae8ff");}
  function exit(){surface();zone="surface";respawnAt(origin.x,.02,origin.z,Math.PI);st.invuln=2;toast("PLAZA DE MAIPÚ · RADIO DE EXPLORACIÓN","#7ae8ff");}
  return {origin,levels,build,enterBase,enterMezz,enterPlatform,exit,get zone(){return zone;},
    basePoint(){return{x:origin.x+19,y:levels.base+.3,z:origin.z+5,r:4,height:2.5,color:0x7ae8ff,txt:"Salir a Plaza de Maipú",fn:exit};},
    mezzPoint(){return{x:origin.x+8,y:levels.base+.3,z:origin.z+5,r:3,height:2.5,color:0xd6fff3,txt:"Subir a la galería",fn:enterMezz};},
    platformPoint(){return{x:origin.x+19,y:levels.mezz+.3,z:origin.z+5,r:3,height:2.5,color:0x7ae8ff,txt:"Bajar al andén",fn:enterPlatform};},
    backMezzPoint(){return{x:origin.x+18,y:levels.platform+.3,z:origin.z+5,r:3,height:2.5,color:0xd6fff3,txt:"Volver a la galería",fn:enterMezz};},
    surfacePoint(){return{x:origin.x,y:.02,z:origin.z,r:4,height:2.5,color:0x83ffd7,txt:"Entrar al refugio PM-01",fn:enterBase};}
  };
};