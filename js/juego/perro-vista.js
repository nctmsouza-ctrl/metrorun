/* Metrorunners · js/juego/perro-vista.js — el perro del veterinario en pantalla: el propio y el de los compañeros, con la misma pose y los mismos ladridos.
   En red llega su posición con la de los enemigos (perrosRecibe) y se dibuja con el mismo atraso, así la mordida cae donde se ve; sin servidor se dibuja el de
   perro.js. Solo en el navegador. Script clásico: el orden de carga de index.html importa. */
"use strict";
const PERV=new Map(); // de quién -> {id,g:grupo,c:cuerpo,q:lo que lleva la pose,B:posiciones recibidas,visto}
const perroPose0=()=>({ph:0,sp:0,px:0,pz:0,py:0,vy:0,t:0,idle:0,sit:0,yr:0,pyaw:0,aire:0,grounded:true,que:0,ladra:0});
function perroCrea(id){
  const mio=id===(enRed?red.id:players[0].id),g=mio?dog:new THREE.Group(),o={id,mio,g,c:mio?{dB,dHeadG,dTailG,dL}:perroCuerpo(g),q:mio?Object.assign(dg,perroPose0()):perroPose0(),B:[],visto:0};
  g.visible=false;if(!mio)scene.add(g);PERV.set(id,o);return o;
}
function perroQuita(o){
  PERV.delete(o.id);o.g.visible=false;
  if(!o.mio){o.g.parent?.remove(o.g);o.g.traverse(m=>{if(m.skeleton)m.skeleton.dispose();});} // la malla y el material los comparten todos
}
function perrosRecibe(m){
  if(!m.z)return; // viaja junto con los enemigos
  const t=m.k*FIX,L=m.pe||[],ya=new Set();
  for(let i=0;i<L.length;i+=6){
    const [id,x,y,z,f,que]=L.slice(i,i+6),o=PERV.get(id)||perroCrea(id);ya.add(id);
    o.B.push({t,x,y,z,f,que});if(o.B.length>14)o.B.shift();
  }
  for(const o of PERV.values())if(!ya.has(o.id))perroQuita(o);
}
// una orden nueva: ladra, y si volvía de morder, suena la mordida
function perroSuena(o,que){
  const q=o.q,antes=q.que,p=o.g.position;q.que=que;
  if(que===antes||!o.g.visible)return;
  if(que===PQ.muerde||que===PQ.guardia||que===PQ.distrae||que===PQ.levanta&&antes!==PQ.lame)audDesde({x:p.x,y:p.y+0.5,z:p.z},()=>sfx("dog"));
  if(que===PQ.vuelve&&(antes===PQ.muerde||antes===PQ.guardia)&&enemies.some(e=>e.hp>0&&Math.hypot(e.x-p.x,e.z-p.z)<e.r+2)){
    const a=o.g.rotation.y,x=p.x-Math.sin(a)*0.6,z=p.z-Math.cos(a)*0.6;puff(x,p.y+0.6,z,12,0x7c2a26,3.2,2.2);audDesde({x,y:p.y+0.5,z},()=>sfx("hit",{}));
  }
}
function perroPone(o,x,y,z,f,dt){
  const g=o.g,va=(o.mio?st.pm:otros.get(o.id)?.s.pm)?escenas.metroScene:scene;
  if(enRed&&g.parent!==va)va.add(g);
  const salta=!g.visible||Math.hypot(x-g.position.x,z-g.position.z)>4;
  if(salta){Object.assign(o.q,{px:x,pz:z,py:y,pyaw:f});if(g.visible||o.visto)puff(x,y+0.4,z,6,0x8f8a80,1.5,1);}
  g.visible=o.visto=true;g.position.set(x,y,z);g.rotation.y=f;
  perroPose(o,dt);
}
function perrosDibuja(dt){
  if(!enRed){
    const c=started?players[0].can:null,o=PERV.get(players[0].id);
    if(!c){if(prog.voc!=="veterinario"){if(o)perroQuita(o);dog.visible=false;}return;}
    const v=o||perroCrea(players[0].id);if(!paused){perroSuena(v,c.que);perroPone(v,c.x,c.y,c.z,c.f,dt);}
    return;
  }
  if(ZR.reloj===null)return;
  const t=performance.now()/1000+ZR.reloj-ZR.atraso;
  for(const o of PERV.values()){
    const B=o.B;if(!B.length)continue;
    while(B.length>2&&B[1].t<=t)B.shift();
    const p=B[0],q=B[1]||p,u=q===p||Math.hypot(q.x-p.x,q.z-p.z)>4?t>=q.t?1:0:clamp((t-p.t)/(q.t-p.t||1),0,1);
    perroSuena(o,(u>=1?q:p).que);
    perroPone(o,lerp(p.x,q.x,u),lerp(p.y,q.y,u),lerp(p.z,q.z,u),p.f+giroCorto(q.f-p.f)*u,dt);
  }
}
// patas, lomo, cabeza y cola según cómo se movió
function perroPose(o,dt){
  const g=o.g,q=o.q,{dB,dHeadG,dTailG,dL}=o.c,p=g.position,dx=p.x-q.px,dz=p.z-q.pz,dy=p.y-q.py,T=Math.max(dt,0.001);q.px=p.x;q.pz=p.z;q.py=p.y;q.t+=dt;
  q.sp+=(Math.min(Math.hypot(dx,dz)/T,40)-q.sp)*Math.min(1,12*dt);q.vy+=(dy/T-q.vy)*Math.min(1,14*dt);const sp=q.sp;
  q.yr+=(giroCorto(g.rotation.y-q.pyaw)/T-q.yr)*Math.min(1,10*dt);q.pyaw=g.rotation.y;
  const lame=q.que===PQ.lame,ladra=q.que===PQ.distrae&&sp<3;
  if(sp<0.5&&!lame&&!ladra)q.idle+=dt;else q.idle=0;q.sit+=((q.idle>2.5?1:0)-q.sit)*Math.min(1,4*dt);
  const a=clamp(sp/9,0,1.4),G=clamp((sp-5)/3,0,1),mv=sp>0.6?1:0,aire=Math.abs(q.vy)>2.6&&sp>1.5,sit=q.sit;q.grounded=!aire;
  if(mv)q.ph+=dt*(6+sp*2);
  const ph=q.ph,P4=[ph,ph+lerp(Math.PI,0.3,G),ph+lerp(Math.PI,2.83,G),ph+lerp(0,3.13,G)],k=Math.min(1,16*dt),echa=lame||ladra; // echa: baja el pecho y deja la cola arriba
  dL.forEach((l,i)=>{const front=i<2,s=P4[i];let up,lo;
    if(aire){up=front?0.7:-0.5;lo=front?-0.5:-1.0;}
    else if(mv){const amp=0.3+0.55*a;up=(front?-0.05:0.25)+amp*Math.sin(s);lo=-((front?0.15:0.5)+(0.2+0.9*a)*Math.max(0,Math.cos(s)));}
    else if(echa){up=front?0.62:0.12;lo=front?-0.95:-0.25;}
    else{up=front?0:0.18;lo=front?0:-0.4;}
    if(sit>0&&!front){up=lerp(up,1.15,sit);lo=lerp(lo,-1.8,sit);}else if(sit>0){up=lerp(up,-0.3,sit);}
    l.up.rotation.x+=(up-l.up.rotation.x)*k;l.lo.rotation.x+=(lo-l.lo.rotation.x)*k;});
  const bob=mv&&!aire?0.035*a*Math.abs(Math.sin(ph*(G>0.5?1:2)+0.4)):0,gua=ladra?Math.max(0,Math.sin(q.t*11)):0;
  dB.position.y+=(bob-0.07*sit-(echa&&!mv?0.05:0)+Math.sin(q.t*2.2)*0.004-dB.position.y)*Math.min(1,18*dt);
  const pitch=(mv&&!aire?0.07*G*Math.sin(ph+0.6):0)+(aire?clamp(q.vy*0.05,-0.3,0.3):0)+0.38*sit-0.05*a-(echa&&!mv?0.2:0);
  dB.rotation.x+=(pitch-dB.rotation.x)*Math.min(1,14*dt);
  dB.rotation.z+=(clamp(-q.yr*sp*0.012,-0.35,0.35)-dB.rotation.z)*Math.min(1,10*dt);
  dHeadG.rotation.x+=(-pitch*0.6+(mv?0.05*Math.sin(ph*2):0)-0.1*a+(lame?-0.62+0.16*Math.sin(q.t*13):0)+gua*0.35-dHeadG.rotation.x)*Math.min(1,(echa?22:12)*dt);
  dHeadG.rotation.y+=((sp<0.6&&!ladra?(lame?0.2*Math.sin(q.t*3.1):0.45*Math.sin(q.t*0.7)):0)-dHeadG.rotation.y)*Math.min(1,5*dt);
  dTailG.rotation.x+=((-0.7+0.45*a-0.2*sit+(echa?-0.25:0))-dTailG.rotation.x)*Math.min(1,8*dt);
  dTailG.rotation.y=Math.sin(q.t*(lame?14:sp<0.6?8:5+sp*0.4))*(sp<0.6?0.6:0.25);
  if(!aire&&sp>7&&Math.random()<dt*6)puff(p.x,p.y+0.03,p.z,1,0xa39b8c,0.6,0.7);
  if(ladra&&(q.ladra-=dt)<=0){q.ladra=0.55+Math.random()*0.5;audDesde({x:p.x,y:p.y+0.5,z:p.z},()=>sfx("dog"));}
}
