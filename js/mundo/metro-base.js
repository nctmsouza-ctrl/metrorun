/* Cyber-Vet · PM-01 — estación Plaza de Maipú, refugio seguro con acabado arquitectónico. */
"use strict";
window.createMetroBase=function({THREE,scene,group,block,sign,respawnAt,st,toast,setMetroMode}){
  const origin={x:312,z:-68.4,floor:-12},levels={base:-12,mezz:-6,platform:-20};
  let built=false,zone="base",savedCamDist=null;
  const M=new Map(),Y=new THREE.Vector3(0,1,0);
  const C={ink:0x0b1119,conc:0x69747b,conc2:0x879198,white:0xe3e7e5,blue:0x2b6091,blue2:0x183b64,cyan:0x73e5e5,amber:0xe6b52c,metal:0x87939a,darkmetal:0x28323a,wood:0x694d3b,rubber:0x20262b,red:0x8b3044,green:0x4e8b78,glass:0x9cc6d0};
  function tex(kind){
    const k="t:"+kind;if(M.has(k))return M.get(k);
    const s=128,c=document.createElement("canvas");c.width=c.height=s;const x=c.getContext("2d");
    const n=(a,b)=>a+Math.random()*(b-a);
    if(kind==="tile"){x.fillStyle="#d7dcda";x.fillRect(0,0,s,s);for(let y=2;y<s;y+=32)for(let z=2;z<s;z+=32){const v=205+n(0,28);x.fillStyle="rgb("+v+","+Math.min(235,v+7)+","+Math.min(235,v+9)+")";x.fillRect(z,y,28,28);x.fillStyle="rgba(255,255,255,.22)";x.fillRect(z,y,28,2);x.fillStyle="rgba(0,0,0,.14)";x.fillRect(z,y+26,28,2);}}
    else if(kind==="mosaic"){x.fillStyle="#274e78";x.fillRect(0,0,s,s);const p=["#173b68","#2a5d91","#3d79a6","#c6d2d4","#e5be45","#31587d"];for(let y=0;y<s;y+=14)for(let z=0;z<s;z+=32){x.fillStyle=p[(z/32+y/14|0)%p.length];x.fillRect(z+1,y+1,30,12);}}
    else if(kind==="concrete"){x.fillStyle="#778087";x.fillRect(0,0,s,s);for(let i=0;i<500;i++){const v=n(70,190)|0;x.fillStyle="rgba("+v+","+v+","+v+",.14)";x.fillRect(n(0,s),n(0,s),n(1,3),n(1,3));}x.fillStyle="rgba(20,25,28,.18)";x.fillRect(0,63,s,2);}
    else if(kind==="metal"){x.fillStyle="#8e989c";x.fillRect(0,0,s,s);for(let i=0;i<180;i++){x.fillStyle="rgba(255,255,255,"+n(.04,.16)+")";x.fillRect(0,n(0,s),s,n(.3,1));}}
    else if(kind==="wood"){x.fillStyle="#6d4d39";x.fillRect(0,0,s,s);for(let i=0;i<18;i++){x.strokeStyle="rgba(35,18,12,"+n(.18,.4)+")";x.lineWidth=n(.3,1.3);x.beginPath();x.moveTo(0,n(0,s));x.bezierCurveTo(40,n(0,s),90,n(0,s),s,n(0,s));x.stroke();}}
    else {x.fillStyle="#20272e";x.fillRect(0,0,s,s);}
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;t.needsUpdate=true;M.set(k,t);return t;
  }
  function material(kind,color=0xffffff,rough=.72,metal=0,em=0){
    const k="m:"+kind+":"+color+":"+rough+":"+metal+":"+em;if(M.has(k))return M.get(k);
    const m=new THREE.MeshStandardMaterial({color,map:tex(kind),roughness:rough,metalness:metal,emissive:em?color:0,emissiveIntensity:em?0.65:0});
    M.set(k,m);return m;
  }
  const mesh=(g,kind,color=0xffffff,x=0,y=0,z=0,opts={})=>{const m=new THREE.Mesh(g,material(kind,color,opts.rough??.72,opts.metal??0,opts.em??0));m.position.set(x,y,z);if(opts.scale)m.scale.set(...opts.scale);if(opts.rot)m.rotation.set(...opts.rot);group.add(m);return m;};
  const box=(x,y,z,w,h,d,kind="concrete",color=0xffffff,opts={})=>mesh(new THREE.BoxGeometry(w,h,d),kind,color,x,y+h/2,z,opts);
  const cyl=(x,y,z,r,h,kind="metal",color=0xffffff,seg=16,opts={})=>mesh(new THREE.CylinderGeometry(r,r,h,seg),kind,color,x,y+h/2,z,opts);
  const sphere=(x,y,z,r,kind,color,opts={})=>mesh(new THREE.SphereGeometry(r,16,10),kind,color,x,y,z,opts);
  const bar=(a,b,r,kind="metal",color=0xffffff,opts={})=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),D=B.clone().sub(A),m=mesh(new THREE.CylinderGeometry(r,r,D.length(),12),kind,color);m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(Y,D.normalize());return m;};
  const wall=(x,y,z,w,h,d,kind="concrete",color=0xffffff,solid=false)=>block(group,x,y,z,w,h,d,color,solid);
  const light=(x,y,z,color=0xf3e4bd,intensity=.75,distance=18)=>{const l=new THREE.PointLight(color,intensity*.21,distance);l.position.set(x,y,z);group.add(l);};
  const label=(t,x,y,z,color="#d6fff3",w=5)=>sign(t,x,y,z,color,w);
  function floor(cx,cy,cz,w,d,kind="tile",color=0xffffff,step=2){for(let x=-w/2+step/2;x<w/2;x+=step)for(let z=-d/2+step/2;z<d/2;z+=step)box(cx+x,cy,cz+z,step-.035,.035,step-.035,kind,color,{rough:.45});}
  function ceiling(cx,y,cz,w,d){box(cx,y,cz,w,.14,d,"concrete",0x39434a,{rough:.9});for(let x=cx-w/2+2;x<cx+w/2;x+=2){box(x,y-.04,cz,.09,.28,d-.4,"metal",0x59666e,{metal:.6});}for(let x=cx-w/2+4;x<cx+w/2;x+=8){box(x,y-.2,cz,1.1,.06,d-1.2,"metal",0xaeb9b6,{metal:.5});box(x,y-.25,cz,0.22,.04,d-1.5,"metal",0xf1e6bd,{metal:.15,em:.35});light(x,y-.28,cz,0xffe5b1,.8,18);}}
  function ribbedWall(x,y,z,w,h,d){wall(x,y,z,w,h,d,"concrete",0x65727a,true);for(let i=-w/2+1;i<w/2;i+=1.5)box(x+i,y+.25,z-d/2-.06,.08,h-.5,.12,"metal",0x8a969a,{metal:.55});}
  function mosaicWall(x,y,z,w,h,rot=0){const rows=Math.ceil(h/.7),cols=Math.ceil(w/1.45);for(let r=0;r<rows;r++)for(let i=0;i<cols;i++){const p=["blue","blue","blue2","white","blue","blue2","amber"][(i+r*2)%7];const col=p==="white"?C.white:p==="amber"?C.amber:p==="blue2"?C.blue2:C.blue;const m=box(x-w/2+.72+i*1.45,y+r*.7,z,.05,.66,1.88,"mosaic",col);m.rotation.y=rot;}}
  function signPanel(t,x,y,z,w=3.8,col=C.white){box(x,y,z,w,.72,.08,"metal",0x17232b,{metal:.35});label(t,x,y+.18,z-.08,typeof col==="string"?col:"#d6fff3",w*.78);}
  function lamp(x,y,z,col=0xffe4ad){cyl(x,y,z,.055,.42,"metal",C.darkmetal,10);sphere(x,y+.52,z,.17,"metal",col,{em:.45});light(x,y+.42,z,col,.8,14);}
  function pillow(x,y,z,sx=1){sphere(x,y,z,.3,"wood",0xe2ddd3,{scale:[sx,.35,.7]});}
  function bunk(x,z,accent){for(const dx of[-1.5,1.5]){cyl(x+dx,-12,z,.055,1.35,"metal",C.darkmetal,12);bar([x+dx,-10.7,z-.85],[x+dx,-10.7,z+.85],.045,"metal",C.darkmetal);}box(x,-11.82,z,3.35,.16,1.65,"metal",C.darkmetal,{metal:.55});box(x,-11.65,z,3.1,.38,1.28,"fabric",0xc8c0b3,{rough:.95});box(x,-11.29,z+.05,3.0,.1,1.2,"fabric",accent,{rough:.94});pillow(x-1,-11.14,z+.35);pillow(x+1,-11.14,z+.35);box(x,-11.35,z-.78,3.05,.65,.08,"wood",C.wood);}
  function locker(x,z,c=0x3c5962){box(x,-12,z,.75,1.9,.55,"metal",c,{metal:.45});box(x-.18,-11.35,z-.3,.04,.1,.02,"metal",C.metal,{metal:.8});box(x+.18,-11.35,z-.3,.04,.1,.02,"metal",C.metal,{metal:.8});for(let y=-11.6;y>-10.45;y+=.27)box(x,y,z-.3,.36,.025,.025,"metal",0x17232b,{metal:.6});}
  function table(x,z){cyl(x,-12,z,.58,.08,"metal",C.metal,18,{metal:.6});for(const a of[0,1.57,3.14,4.71])cyl(x+Math.cos(a)*.38,-12.75,z+Math.sin(a)*.38,.05,.75,"metal",C.darkmetal,10);cyl(x,-12.75,z,.07,.75,"metal",C.darkmetal,10);}
  function chair(x,z){box(x,-12,z,.58,.08,.58,"fabric",0x394f57,{rough:.9});for(const a of[0,1.57,3.14,4.71])cyl(x+Math.cos(a)*.2,-12.7,z+Math.sin(a)*.2,.035,.68,"metal",C.darkmetal,8);box(x,-11.5,z+.22,.58,.6,.08,"fabric",0x394f57);}
  function baseBuild(){
    const X=origin.x,Z=origin.z,F=levels.base;wall(X,F,Z,52,.28,32,"concrete",C.ink,true);floor(X,F+.28,Z,46,26,"tile",0x68747a);
    for(const[a,b,w,d]of[[X-25,Z,.65,32],[X+25,Z,.65,32],[X,Z-15,52,.65],[X,Z+15,52,.65]])ribbedWall(a,F,b,w,6,d);
    ceiling(X,F+6,Z,50,30);
    box(X,F+.3,Z-13.7,10,4.8,.42,"metal",C.ink,{metal:.25});for(let x=X-4;x<=X+4;x+=2)box(x,F+.65,Z-13.42,.12,3.8,.15,"metal",C.cyan,{em:.28});signPanel("TUNEL CLAUSURADO",X,F+4.3,Z-13.5,10,"#83ffd7");
    for(const x of[X-20,X-14,X+14,X+20]){bunk(x,Z-9,x<X?0x4ac9c1:0xe58b62);bunk(x,Z+8,x<X?0x4ac9c1:0xe58b62);locker(x+(x<X?-2.1:2.1),Z+5,x<X?0x3e5d69:0x5b424b);}
    signPanel("DORMITORIO NORTE",X-17,F+4.25,Z-12.7,9,"#7fe8d1");signPanel("DORMITORIO SUR",X+17,F+4.25,Z+11.8,9,"#ffac7c");
    box(X-11,F+.3,Z-1,6,.9,1.5,"wood",C.wood);box(X-11,F+1.2,Z-1,6.2,.12,1.55,"metal",0xb8a88e,{metal:.25});label("INTERCAMBIO",X-11,F+2.85,Z-1,"#ffbe74",4.4);for(const x of[X-13,X-11,X-9])chair(x,Z-3);
    box(X+10,F+.3,Z-1,6,.95,1.5,"wood",C.wood);box(X+10,F+1.25,Z-1,6.2,.12,1.55,"metal",0xb8a88e,{metal:.25});label("TALLER",X+10,F+2.9,Z-1,"#ffb55e",3.7);for(const x of[X+7,X+9,X+11,X+13])locker(x,Z-3,0x465a5d);
    box(X-11,F+.3,Z+7,5.5,.9,2.8,"metal",0x50626a,{metal:.3});box(X-11,F+1.25,Z+7,5.7,.12,3,"fabric",0x8fd8c5);label("ENFERMERÍA",X-11,F+2.9,Z+7,"#9fffe1",4.3);for(const x of[X-13,X-11,X-9])chair(x,Z+9);lamp(X-12,F+2.2,Z+6.1,0x9fffe1);
    box(X+10,F+.3,Z+7,4.6,1.4,1.2,"wood",C.wood);label("RADIO / MISIONES",X+10,F+3.3,Z+7,"#ffad76",4.8);lamp(X+10,F+2.4,Z+7,0xffad76);table(X+10,Z+9);chair(X+10,Z+9);
    for(let i=0;i<6;i++){box(X-20+i*3.3,F+.3,Z+12,2.7,.65,1.1,"wood",i%2?0x4f6a58:0x6b4b39);box(X-20+i*3.3,F+1,Z+11.7,2.4,.08,1.3,"metal",C.metal,{metal:.55});}
    signPanel("BASE PM-01 · REFUGIO SEGURO",X,F+5.1,Z,16,"#d6fff3");
    light(X-18,F+4.8,Z-7,0x9fffe1,1.1,18);light(X+18,F+4.8,Z+7,0xffc48a,1.1,18);light(X,F+4.2,Z,0x9fc9d8,1.2,24);
  }
  function ticketDesk(x,z){box(x,-5.72,z,8,.95,1.3,"wood",C.wood);box(x,-4.77,z,8.2,.14,1.48,"metal",0xc6bca9,{metal:.25});box(x,-4.6,z-.68,7.4,.75,.06,"glass",C.glass,{rough:.08,metal:.1});for(const dx of[-2.5,0,2.5]){box(x+dx,-4.45,z-.71,1.2,.55,.08,"metal",C.red,{em:.15});box(x+dx,-3.9,z-.74,.05,.2,.02,"metal",C.cyan,{em:.8});}}
  function turnstile(x,z){cyl(x,-5.98,z,.08,1.05,"metal",C.metal,16,{metal:.8});for(const a of[0,2.09,4.18])bar([x,-5.43,z],[x+Math.cos(a)*.8,-5.43,z+Math.sin(a)*.8],.035,"metal",C.amber,{metal:.4});box(x,-5.15,z,.3,.06,.3,"metal",C.cyan,{em:.7});}
  function shelf(x,z){box(x,-5.92,z,.15,3.5,.48,"wood",C.wood);box(x+3.2,-5.92,z,.15,3.5,.48,"wood",C.wood);for(const y of[-5.75,-4.65,-3.55])box(x+1.6,y,z,3.35,.1,.52,"wood",0x805c43);for(let i=0;i<9;i++){const h=.5+(i%3)*.13;box(x+.35+i*.32,-5.7,z-.28,.2,h,.25,"wood",[0x2b6788,0xb35b48,0x4e8d62,0xd7a747][i%4]);}}
  function mezzBuild(){
    const X=origin.x,Z=origin.z,F=levels.mezz;wall(X,F,Z,48,.25,22,"concrete",0x303940,true);floor(X,F+.25,Z,44,18,"tile",0x626d70);
    wall(X,F+4.95,Z,48,.14,22,"concrete",0x252c32,true);for(const x of[X-21,X-14,X-7,X,X+7,X+14,X+21]){box(x,F,Z-8,.24,5,.24,"metal",C.metal,{metal:.65});box(x,F+4.65,Z-8,1.15,.13,.8,"metal",C.white,{em:.45});light(x,F+4.5,Z-8,0xffe5b2,.75,16);}
    for(const x of[X-21,X-14,X-7,X,X+7,X+14,X+21])box(x,F+.25,Z-8,.045,4.7,.045,"metal",0x5a6670,{metal:.8});
    ticketDesk(X-17,Z-2);signPanel("BOLETERÍA · PM-01",X-17,F+3.05,Z-2,9,"#f2d7c2");for(let x=X-6;x<=X+6;x+=2)turnstile(x,Z-1);
    box(X+14,F+.25,Z-2,6.2,.9,1.6,"wood",C.wood);shelf(X+12.4,Z-2);label("BIBLIOMETRO",X+14,F+3.2,Z-2,"#ffca8a",4.4);
    for(const x of[X-20,X+1,X+20]){box(x,F+.28,Z+6,3.8,.12,.72,"wood",0xd19f39,{metal:.15});bar([x-1.55,F+.42,Z+5.75],[x-1.55,F+1.35,Z+5.75],.055,"metal",C.darkmetal);bar([x+1.55,F+.42,Z+5.75],[x+1.55,F+1.35,Z+5.75],.055,"metal",C.darkmetal);}
    signPanel("PLAZA DE MAIPÚ",X,F+4.48,Z-9,8,"#d6fff3");signPanel("ANDÉN ↓",X+19,F+2.75,Z+7,5,"#7ae8ff");light(X-17,F+3.6,Z-2,0xffc48a,1.1,14);light(X+14,F+3.6,Z-2,0xffc48a,.8,14);
  }
  function platformBuild(){
    const X=origin.x,Z=origin.z,F=levels.platform;wall(X,F,Z-1,48,.25,18,"concrete",C.ink,true);floor(X,F+.25,Z-1,44,16,"tile",0x596368);
    wall(X-24,F+3.9,Z-1,.4,8,18,"concrete",0x202a34,true);wall(X+24,F+3.9,Z-1,.4,8,18,"concrete",0x202a34,true);mosaicWall(X,F+1.1,Z-9.55,44,3.5);
    box(X,F+5.75,Z-1,47,.14,18,"concrete",0x1a2228,{rough:.95});for(const x of[X-20,X-12,X-4,X+4,X+12,X+20]){box(x,F+5.48,Z-1,.18,.1,14,"metal",C.metal,{metal:.6});box(x,F+5.25,Z-1,1.1,.06,13.5,"metal",0xf2e7b5,{em:.8});light(x,F+5.2,Z-1,0xffe1a4,.9,18);}
    // Escala humana: andén 2 m, tren 3.5 m, túnel al fondo y franja táctil continua.
    box(X,F+.28,Z-5.8,44,.04,.42,"tile",C.amber,{rough:.55});for(let x=X-21;x<X+21;x+=.4)box(x,F+.32,Z-5.8,.18,.015,.36,"metal",0xd6b12c,{metal:.2});
    const trainZ=Z-1.2;box(X,F+.35,trainZ,34,3.45,2.45,"metal",0x304b57,{metal:.55});box(X,F+3.65,trainZ,34,.18,2.5,"metal",0x1b252b,{metal:.65});
    for(const x of[X-14,X-7,X,X+7,X+14]){box(x,F+1.4,trainZ-1.27,2.65,1.75,.05,"glass",C.glass,{rough:.06,metal:.2});box(x,F+.45,trainZ-1.3,2.65,.1,.08,"metal",C.amber,{metal:.45});box(x,F+.52,trainZ-1.34,.08,2.55,.08,"metal",C.metal,{metal:.65});}
    for(const x of[X-10.5,X-3.5,X+3.5,X+10.5]){box(x,F+.4,trainZ-1.3,1.65,2.7,.08,"metal",0x172128,{metal:.65});box(x,F+1.55,trainZ-1.36,1.15,1.05,.03,"glass",0x9cc6d0,{rough:.05,metal:.1});}
    for(const x of[X-2.5,X+2.5])bar([x,F+.08,Z+2],[x,F+.08,Z+8],.08,"metal",0x171d24,{metal:.8});for(let z=Z+2;z<Z+8;z+=.8)box(X,F+.02,z,.18,.08,.35,"wood",0x59616a);
    light(X,F+3.2,Z-1,0x88b9d0,.95,24);signPanel("ANDÉN TERMINAL",X,F+4.45,Z+6.7,8,"#d6fff3");signPanel("TÚNEL / MANIOBRAS",X,F+4.45,Z-8.7,10,"#ff9a78");light(X,F+3.8,Z+5,0x9edfff,.8,15);
  }
  function build(){if(built)return;built=true;baseBuild();mezzBuild();platformBuild();}
  const playerObj=scene?.children?.find(o=>o.type==="Group"&&o.children?.length===3&&Math.abs(o.position.x-24)<.1&&Math.abs(o.position.z-12)<.1);
  const surfaceObjects=scene?.children?.filter(o=>o!==group&&o!==playerObj&&!["AmbientLight","HemisphereLight","PointLight","PerspectiveCamera"].includes(o.type))||[];
  const savedVisibility=new Map();
  const underground=()=>{if(typeof P!=="undefined"&&savedCamDist===null){savedCamDist=P.camDist;P.camDist=Math.min(P.camDist,3.2);}for(const o of surfaceObjects){if(!savedVisibility.has(o))savedVisibility.set(o,o.visible);o.visible=false;}if(scene?.fog){scene.fog.density=.028;scene.fog.color.setHex(0x071018);}if(scene?.background)scene.background.setHex(0x071018);};
  const surface=()=>{if(typeof P!=="undefined"&&savedCamDist!==null){P.camDist=savedCamDist;savedCamDist=null;}for(const o of surfaceObjects)if(savedVisibility.has(o))o.visible=savedVisibility.get(o);if(scene?.fog){scene.fog.density=.0075;scene.fog.color.setHex(typeof FOG==="number"?FOG:0x0b1622);}if(scene?.background)scene.background.setHex(typeof FOG==="number"?FOG:0x0b1622);};
  function enterBase(){setMetroMode(true);underground();zone="base";respawnAt(origin.x,levels.base+.46,origin.z+5,0);st.invuln=2;toast("BASE PM-01 · REFUGIO SEGURO","#83ffd7");}
  function enterMezz(){setMetroMode(true);underground();zone="mezz";respawnAt(origin.x+8,levels.mezz+.46,origin.z+5,0);st.invuln=2;toast("GALERÍA PRINCIPAL · ZONA HABITADA","#d6fff3");}
  function enterPlatform(){setMetroMode(true);underground();zone="platform";respawnAt(origin.x+18,levels.platform+.46,origin.z+5,0);st.invuln=2;toast("ANDÉN TERMINAL · ACCESO RESTRINGIDO","#7ae8ff");}
  function exit(){setMetroMode(false);surface();zone="surface";respawnAt(origin.x,.02,origin.z,Math.PI);st.invuln=2;toast("PLAZA DE MAIPÚ · RADIO DE EXPLORACIÓN","#7ae8ff");}
  return {origin,levels,build,enterBase,enterMezz,enterPlatform,exit,get zone(){return zone;},
    basePoint(){return{x:origin.x+19,y:levels.base+.3,z:origin.z+5,r:4,height:2.5,color:0x7ae8ff,txt:"Salir a Plaza de Maipú",fn:exit};},
    mezzPoint(){return{x:origin.x+8,y:levels.base+.3,z:origin.z+5,r:3,height:2.5,color:0xd6fff3,txt:"Subir a la galería",fn:enterMezz};},
    platformPoint(){return{x:origin.x+19,y:levels.mezz+.3,z:origin.z+5,r:3,height:2.5,color:0x7ae8ff,txt:"Bajar al andén",fn:enterPlatform};},
    backMezzPoint(){return{x:origin.x+18,y:levels.platform+.3,z:origin.z+5,r:3,height:2.5,color:0xd6fff3,txt:"Volver a la galería",fn:enterMezz};},
    surfacePoint(){return{x:origin.x,y:.02,z:origin.z,r:4,height:2.5,color:0x83ffd7,txt:"Entrar al refugio PM-01",fn:enterBase};}
  };
};