/* Cyber-Vet · PM-01 — Plaza de Maipú, refugio habitado + estación terminal. */
"use strict";
window.createMetroBase=function({THREE,scene,group,block,sign,respawnAt,st,toast}){
  const origin={x:312,z:-68.4,floor:-12},levels={base:-12,mezz:-6,platform:-20};
  let built=false,zone="base",savedCamDist=null;
  const playerObj=scene?.children?.find(o=>o.type==="Group"&&o.children?.length===3&&Math.abs(o.position.x-24)<.1&&Math.abs(o.position.z-12)<.1);
  const surfaceObjects=scene?.children?.filter(o=>o!==group&&o!==playerObj&&!["AmbientLight","HemisphereLight","PointLight","PerspectiveCamera"].includes(o.type))||[];
  const savedVisibility=new Map();
  const underground=()=>{if(typeof P!=="undefined"&&savedCamDist===null){savedCamDist=P.camDist;P.camDist=Math.min(P.camDist,3.2);}for(const o of surfaceObjects){if(!savedVisibility.has(o))savedVisibility.set(o,o.visible);o.visible=false;}if(scene?.fog){scene.fog.density=.032;scene.fog.color.setHex(0x071018);}if(scene?.background)scene.background.setHex(0x071018);};
  const surface=()=>{if(typeof P!=="undefined"&&savedCamDist!==null){P.camDist=savedCamDist;savedCamDist=null;}for(const o of surfaceObjects)if(savedVisibility.has(o))o.visible=savedVisibility.get(o);if(scene?.fog){scene.fog.density=.0075;scene.fog.color.setHex(typeof FOG==="number"?FOG:0x0b1622);}if(scene?.background)scene.background.setHex(typeof FOG==="number"?FOG:0x0b1622);};
  const light=(x,y,z,c,i=1,d=24)=>{const l=new THREE.PointLight(c,i*.24,d);l.position.set(x,y,z);group.add(l);};
  const label=(t,x,y,z,c,w)=>sign(t,x,y,z,c,w);
  const wall=(x,y,z,w,h,d,c,solid=false)=>block(group,x,y,z,w,h,d,c,solid);
  function bunk(x,z,c){wall(x,-11.72,z,3.6,.18,1.9,0x6d5960);wall(x,-11.54,z+.62,3.25,.55,1.15,0x9b8d92);wall(x,-10.98,z+.62,3.15,.12,1.18,c);for(const dx of[-1.55,1.55])wall(x+dx,-12,z,.16,.7,1.6,0x3b4050,true);}
  function crate(x,z){wall(x,-11.7,z,1.2,.72,.9,0x4b4050,true);wall(x,-10.98,z,1.26,.08,.96,0xffae59,false);}
  function buildBase(){
    const X=origin.x,Z=origin.z,F=levels.base;
    wall(X,F,Z,52,.25,32,0x11151f,true);wall(X,F+.25,Z,44,.035,24,0x1c2430);
    for(const[a,b,w,d]of[[X-25,Z,.6,32],[X+25,Z,.6,32],[X,Z-15,52,.6],[X,Z+15,52,.6]])wall(a,F,b,w,6,d,0x31394a,true);
    wall(X,F+5.96,Z,50,.12,30,0x161b25);
    for(let x=X-21;x<=X+21;x+=7)wall(x,F+5.75,Z,.22,.22,30,0x566174);
    for(const x of[X-19,X-9,X+1,X+11,X+21]){wall(x,F+5.55,Z,1.05,.13,1.05,0xa9bdc4);light(x,F+5.25,Z,0xffd6a0,1.2,20);}
    wall(X,F+.3,Z,17,.08,8,0x2e3542);for(const x of[X-7.5,X+7.5])wall(x,F+.38,Z,2.3,.12,8,0x4b5665);
    for(const x of[X-20,X-15,X+15,X+20]){bunk(x,Z-10,x<X?0x4ac9c1:0xe58b62);bunk(x,Z+10,x<X?0x4ac9c1:0xe58b62);}
    label("DORMITORIO NORTE",X-17,F+2.9,Z-13.8,"#7fe8d1",5.4);label("DORMITORIO SUR",X+17,F+2.9,Z+13.8,"#ffac7c",5.4);
    wall(X-12,F+.3,Z-1,6,.95,1.35,0x604a4d,true);wall(X-12,F+1.27,Z-1,6.3,.14,1.55,0xb08767);label("INTERCAMBIO",X-12,F+3.05,Z-1,"#ffbe74",4.2);light(X-12,F+2.7,Z-1,0xffa45d,.8,12);crate(X-16,Z-3);crate(X-8,Z-3);
    wall(X+11,F+.3,Z-1,5.5,.9,1.3,0x465565,true);wall(X+11,F+1.24,Z-1,5.8,.15,1.5,0x9b704c);label("TALLER",X+11,F+3.05,Z-1,"#ffb55e",3.4);light(X+11,F+2.7,Z-1,0xff9a4d,.9,12);
    wall(X-11,F+.3,Z+7,5.2,1,2.8,0x536b73,true);wall(X-11,F+1.34,Z+7,5.5,.12,3,0x7ed7c1);label("ENFERMERÍA",X-11,F+3.05,Z+7,"#9fffe1",4.3);light(X-11,F+2.5,Z+7,0x69ffd0,.7,12);
    wall(X+10,F+.3,Z+7,3.6,1.7,1.25,0x263242,true);label("RADIO / MISIONES",X+10,F+3.5,Z+7,"#ffad76",4.8);light(X+10,F+2.8,Z+7,0xff8e59,.7,12);
    wall(X,F+.3,Z-14.2,9,4.6,.45,0x191d28,true);for(const x of[X-3.6,X-1.2,X+1.2,X+3.6])wall(x,F+.65,Z-13.9,.12,3.8,.12,0x83ffd7);label("TÚNEL CLAUSURADO",X,F+4.8,Z-13.5,"#83ffd7",6.8);
    for(let i=0;i<10;i++)wall(X+19,F+.35+i*1.15,Z+11-i*.72,3.4,.42,1.05,0x545d6b,true);
    label("SALIDA A PLAZA",X+19,F+3.8,Z+9.1,"#7ae8ff",5.8);light(X+19,F+2.5,Z+8,0x31d8ff,.85,13);label("BASE PM-01",X,F+5.35,Z,"#d6fff3",5.2);
  }
  function buildMezz(){
    const X=origin.x,Z=origin.z,F=levels.mezz;
    wall(X,F,Z,48,.22,22,0x555d68,true);wall(X,F+5.2,Z,48,.12,22,0x272e3a);
    wall(X-23.8,F+3.5,Z,.35,8,22,0x31394a);wall(X+23.8,F+3.5,Z,.35,8,22,0x31394a);
    wall(X,F+3.5,Z-10.8,48,8,.35,0x31394a);wall(X,F+3.5,Z+10.8,48,8,.35,0x31394a);
    for(const x of[X-21,X-14,X-7,X,X+7,X+14,X+21]){wall(x,F,Z-8,.18,5.1,.18,0x697481);wall(x,F+4.7,Z-8,1.1,.12,.8,0xd2d6d2);light(x,F+4.55,Z-8,0xeaf0e8,.42,15);}
    wall(X-17,F+.25,Z-2,7,1.4,1.6,0x384552,true);wall(X-17,F+1.7,Z-2,7,.12,1.75,0x9d405c);label("BOLETERÍA",X-17,F+3.1,Z-2,"#f2d7c2",4);
    for(let x=X-6;x<=X+6;x+=2)wall(x,F+.25,Z-1,.65,1.1,1.1,0x394752,true);
    label("GALERÍA PRINCIPAL",X,F+4.4,Z+8,"#83ffd7",6.4);
    wall(X+14,F+.25,Z-2,6,1.15,1.5,0x46515d,true);label("LOCAL / BIBLIOMETRO",X+14,F+2.8,Z-2,"#ffca8a",4.4);
    for(const x of[X-22,X+22]){wall(x,F+.3,Z+6,.12,4,.12,0x7ae8ff);wall(x,F+.3,Z+6,3.8,.05,.05,0x7ae8ff);}
    label("ANDÉN ↓",X+19,F+2.8,Z+7,"#7ae8ff",3.5);label("PLAZA DE MAIPÚ",X,F+4.65,Z-9,"#d6fff3",5.2);
  }
  function buildPlatform(){
    const X=origin.x,Z=origin.z,F=levels.platform;
    wall(X,F,Z-1,48,.25,18,0x242c36,true);wall(X,F+5.8,Z-1,47,.12,18,0x111820);
    wall(X-24,F+4,Z-1,.35,8,18,0x202a34);wall(X+24,F+4,Z-1,.35,8,18,0x202a34);
    wall(X,F+4,Z-9.7,48,8,.35,0x202a34);wall(X,F+4,Z+7.7,48,8,.35,0x202a34);
    for(const x of[X-18,X+18]){wall(x,F,Z-1,8,.18,5.2,0x5f6873);wall(x,F+.23,Z-1,8,.08,.2,0xd6ae3c);wall(x,F+.31,Z-3.6,8,.04,.45,0xd6ae3c);}
    for(const x of[X-18,X-10,X-2,X+6,X+14]){wall(x,F+.45,Z-5.3,1.2,.28,.8,0xd6ae3c);wall(x,F+.2,Z-4.8,.08,1.05,.08,0x29313b);}
    for(const x of[X-21,X-14,X-7,X,X+7,X+14,X+21]){wall(x,F+5,Z-1,.18,5,.18,0x65717c);wall(x,F+5.15,Z-1,1.2,.08,.9,0xaeb6ba);light(x,F+4.85,Z-1,0xe8f0ed,.5,18);}
    for(const x of[X-15,X-5,X+5,X+15]){wall(x,F+.3,Z+6,3.5,.9,.55,0xc19d32);wall(x,F+.3,Z+6,3.5,.05,.08,0x252b34);}
    // Tren detenido, con puertas abiertas y un vagón explorables visualmente.
    wall(X,F+.45,Z-1,35,3.4,2.8,0x344752);wall(X,F+1.25,Z-2.43,35,1.75,.08,0x7ba0a2);
    for(const x of[X-14,X-7,X,X+7,X+14]){wall(x,F+1.2,Z-2.5,2.4,1.8,.12,0x17242d);wall(x,F+.48,Z-2.51,.12,2.8,.12,0xe0b43f);}
    wall(X,F+.1,Z-10,10,.08,.08,0xffc54d);label("ANDÉN TERMINAL",X,F+4.4,Z+7,"#d6fff3",6);label("TÚNEL / MANIOBRAS",X,F+4.4,Z-9,"#ff9a78",5.6);
  }
  function build(){if(built)return;built=true;buildBase();buildMezz();buildPlatform();}
  function enterBase(){underground();zone="base";respawnAt(origin.x,levels.base+.3,origin.z+5,0);st.invuln=2;toast("BASE PM-01 · REFUGIO SEGURO","#83ffd7");}
  function enterMezz(){underground();zone="mezz";respawnAt(origin.x+8,levels.mezz+.3,origin.z+5,0);st.invuln=2;toast("GALERÍA PRINCIPAL · ZONA HABITADA","#d6fff3");}
  function enterPlatform(){underground();zone="platform";respawnAt(origin.x+18,levels.platform+.3,origin.z+5,0);st.invuln=2;toast("ANDÉN TERMINAL · ACCESO RESTRINGIDO","#7ae8ff");}
  function exit(){surface();zone="surface";respawnAt(origin.x,.02,origin.z,Math.PI);st.invuln=2;toast("PLAZA DE MAIPÚ · RADIO DE EXPLORACIÓN","#7ae8ff");}
  return {
    origin,levels,build,enterBase,enterMezz,enterPlatform,exit,get zone(){return zone;},
    basePoint(){return{x:origin.x+19,y:levels.base+.3,z:origin.z+5,r:4,height:2.5,color:0x7ae8ff,txt:"Salir a Plaza de Maipú",fn:exit};},
    mezzPoint(){return{x:origin.x+8,y:levels.base+.3,z:origin.z+5,r:3,height:2.5,color:0xd6fff3,txt:"Subir a la galería",fn:enterMezz};},
    platformPoint(){return{x:origin.x+19,y:levels.mezz+.3,z:origin.z+5,r:3,height:2.5,color:0x7ae8ff,txt:"Bajar al andén",fn:enterPlatform};},
    backMezzPoint(){return{x:origin.x+18,y:levels.platform+.3,z:origin.z+5,r:3,height:2.5,color:0xd6fff3,txt:"Volver a la galería",fn:enterMezz};},
    surfacePoint(){return{x:origin.x,y:.02,z:origin.z,r:4,height:2.5,color:0x83ffd7,txt:"Entrar al refugio PM-01",fn:enterBase};}
  };
};