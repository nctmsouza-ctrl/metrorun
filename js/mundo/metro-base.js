/* Cyber-Vet · Base PM-01 — Metro Plaza de Maipú. */
"use strict";
window.createMetroBase=function({THREE,group,block,sign,colliders,respawnAt,st,toast}){
  const origin={x:312,z:-68.4,floor:-12};
  let built=false;
  function light(x,y,z,color,intensity=1.15,distance=24){
    const l=new THREE.PointLight(color,intensity*.28,distance);l.position.set(x,y,z);group.add(l);return l;
  }
  function label(t,x,y,z,c,w){return sign(t,x,y,z,c,w);}
  function bunk(x,z,c){
    block(group,x,-11.72,z,3.6,.18,1.9,0x6d5960);
    block(group,x,-11.54,z+.62,3.25,.55,1.15,0x9b8d92);
    block(group,x,-10.98,z+.62,3.15,.12,1.18,c);
    for(const dx of [-1.55,1.55])block(group,x+dx,-12,z,.16,.7,1.6,0x3b4050,true);
    block(group,x,-11.05,z-.57,3.25,.6,.08,0x394050);
  }
  function crate(x,z,w=1.2,d=.9){
    block(group,x,-11.7,z,w,.72,d,0x4b4050,true);
    block(group,x,-10.98,z,w+.06,.08,d+.06,0xffae59,false,true);
    block(group,x,-11.35,z-d/2-.03,w*.72,.06,.06,0x8f6b56);
  }
  function build(){
    if(built)return;built=true;
    const X=origin.x,Z=origin.z,F=origin.floor;
    block(group,X,F,Z,52,.25,32,0x11151f,true);
    block(group,X,F+.25,Z,44,.035,24,0x1c2430);
    for(const [x,z,w,d] of [[X-25,Z,.6,32],[X+25,Z,.6,32],[X,Z-15,52,.6],[X,Z+15,52,.6]])
      block(group,x,F,z,w,6,d,0x31394a,true);
    block(group,X,F+5.96,Z,50,.12,30,0x161b25);
    for(let x=X-21;x<=X+21;x+=7)block(group,x,F+5.75,Z,.22,.22,30,0x566174);
    for(let z=Z-11;z<=Z+11;z+=5.5)block(group,X,F+5.98,z,48,.12,.16,0x1b202c);
    for(const x of [X-19,X-9,X+1,X+11,X+21]){
      block(group,x,F+5.55,Z,1.05,.13,1.05,0xa9bdc4,false,true);
      light(x,F+5.25,Z,0xffd6a0,1.25,20);
    }
    block(group,X,F+.29,Z,17,.08,8,0x2e3542);
    for(const x of [X-7.5,X+7.5])block(group,x,F+.38,Z,2.3,.12,8,0x4b5665);
    for(const x of [X-7.5,X+7.5])for(const z of [Z-3.2,Z+3.2])
      block(group,x,F+.5,z,.08,.75,.08,0x2b303e);
    for(const x of [X-20,X-15,X+15,X+20]){
      bunk(x,Z-10,x<X?0x4ac9c1:0xe58b62);
      bunk(x,Z+10,x<X?0x4ac9c1:0xe58b62);
    }
    label("DORMITORIO NORTE",X-17,F+2.9,Z-13.8,"#7fe8d1",5.4);
    label("DORMITORIO SUR",X+17,F+2.9,Z+13.8,"#ffac7c",5.4);
    block(group,X-12,F+.3,Z-1,6,.95,1.35,0x604a4d,true);
    block(group,X-12,F+1.27,Z-1,6.3,.14,1.55,0xb08767);
    block(group,X-12,F+1.43,Z-1,5.5,.04,1.15,0xffb35c,false,true);
    label("INTERCAMBIO",X-12,F+3.05,Z-1,"#ffbe74",4.2);light(X-12,F+2.7,Z-1,0xffa45d,.8,12);
    for(const x of [X-16,X-8])crate(x,Z-3,1.25,.9);
    block(group,X+11,F+.3,Z-1,5.5,.9,1.3,0x465565,true);
    block(group,X+11,F+1.24,Z-1,5.8,.15,1.5,0x9b704c);
    block(group,X+11,F+1.42,Z-1,.9,.23,.55,0xffb55e,false,true);
    label("TALLER",X+11,F+3.05,Z-1,"#ffb55e",3.4);light(X+11,F+2.7,Z-1,0xff9a4d,.9,12);
    block(group,X-11,F+.3,Z+7,5.2,1,2.8,0x536b73,true);
    block(group,X-11,F+1.34,Z+7,5.5,.12,3,0x7ed7c1);
    label("ENFERMERÍA",X-11,F+3.05,Z+7,"#9fffe1",4.3);light(X-11,F+2.5,Z+7,0x69ffd0,.7,12);
    block(group,X+10,F+.3,Z+7,3.6,1.7,1.25,0x263242,true);
    block(group,X+10,F+2.05,Z+7,.16,1.3,.16,0xff9a5d,false,true);
    for(const dx of [-.45,0,.45])block(group,X+10+dx,F+2.42,Z+7,.12,.12,.12,0x67ffc0,false,true);
    label("RADIO / MISIONES",X+10,F+3.5,Z+7,"#ffad76",4.8);light(X+10,F+2.8,Z+7,0xff8e59,.7,12);
    block(group,X,F+.3,Z-14.2,9,4.6,.45,0x191d28,true);
    for(const x of [X-3.6,X-1.2,X+1.2,X+3.6])block(group,x,F+.65,Z-13.9,.12,3.8,.12,0x83ffd7,false,true);
    label("TÚNEL CLAUSURADO · PRÓXIMA LÍNEA",X,F+4.8,Z-13.5,"#83ffd7",8.5);
    for(let i=0;i<10;i++){const y=F+.35+i*1.15,z=Z+11-i*.72;block(group,X+19,y,z,3.4,.42,1.05,0x545d6b,true);}
    block(group,X+19,F+5.5,Z+4.2,4.4,.18,8.5,0x25303e);
    label("SALIDA A PLAZA DE MAIPÚ",X+19,F+3.8,Z+9.1,"#7ae8ff",5.8);
    for(const z of [Z+8,Z+11])light(X+19,F+2.5,z,0x31d8ff,.85,13);
    label("BASE PM-01",X,F+5.35,Z,"#d6fff3",5.2);
  }
  function enter(){respawnAt(origin.x,origin.floor+.3,origin.z+5,0);st.invuln=2;toast("BASE PM-01 · REFUGIO DE PLAZA DE MAIPÚ","#83ffd7");}
  function exit(){respawnAt(origin.x,.02,origin.z,Math.PI);st.invuln=2;toast("PLAZA DE MAIPÚ · RADIO DE EXPLORACIÓN","#7ae8ff");}
  return {
    origin,build,enter,exit,
    basePoint(){return {x:origin.x+19,y:origin.floor+.3,z:origin.z+5,r:4,height:2.5,color:0x7ae8ff,txt:"Salir a Plaza de Maipú",fn:exit};},
    surfacePoint(){return {x:origin.x,y:.02,z:origin.z,r:4,height:2.5,color:0x83ffd7,txt:"Entrar al refugio PM-01",fn:enter};}
  };
};