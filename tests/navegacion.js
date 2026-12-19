// Mide cómo llegan mobs y jefes a un punto al azar del Maipú real: % que llega, segundos trabado y costo en el servidor. Uso: node tests/navegacion.js [casos] [centro]
const NN=+(process.argv[2]||40),CENTRO=process.argv[3]==='centro';process.env.MAPA_PRUEBA='real';
const {evaluar}=require('../sim/cargar-mundo').cargarMundo();
const r=evaluar(`(()=>{
const DT=1/30,J=players[0],out={};simSemilla(99);
for(const c of CAMPS){c.active=false;c.slots=[];}
let s0=12345;const rnd=()=>(s0=(s0*1103515245+12345)&0x7fffffff)/0x7fffffff;
// oráculo: inundación desde la meta con celdas de 0,5 m en una ventana de 160 m, con el cuerpo de e y su propia regla de choque
const mide=(e,topa,x0,z0,x1,z1)=>{const c=0.5,W=320,ox=(x0+x1)/2-80,oz=(z0+z1)/2-80,v=new Int32Array(W*W),q=[],id=(x,z)=>Math.floor((z-oz)/c)*W+Math.floor((x-ox)/c);
  const a=id(x0,z0),b=id(x1,z1);v[a]=1;q.push(a);let h=0;while(h<q.length){const k=q[h++];if(Math.hypot(k%W-b%W,(k/W|0)-(b/W|0))*c<e.r+1.2&&!tapado(ox+(k%W+.5)*c,0.9,oz+((k/W|0)+.5)*c,x1,0.9,z1))return v[k]*c;const i=k%W,j=k/W|0;for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const p=i+di,t=j+dj;if(p<0||t<0||p>=W||t>=W)continue;const o=t*W+p;if(v[o])continue;v[o]=topa(e,ox+(p+.5)*c,oz+(t+.5)*c)?-1:v[k]+1;if(v[o]>0)q.push(o);}}return 0;};
const zonas=CAMPS.map(c=>[c.x,c.z]).filter(c=>!${CENTRO}||Math.abs(c[0])<150&&Math.abs(c[1])<150);
const corre=(nom,crea,anda,topa,vel,lim,dentro)=>{let n=0,ok=0,pega=0,ms=0,pasos=0,peor=0,rel=0;const mal=[];let intentos=0;
  while(n<${NN}&&intentos++<4000){for(const e of enemies.slice())removeEnemy(e);const c=zonas[(rnd()*zonas.length)|0],g=rnd()*6.283,d=15+rnd()*35,ta=rnd()*6.283,tr=rnd()*25;
    const tx=c[0]+Math.cos(ta)*tr,tz=c[1]+Math.sin(ta)*tr,x=tx+Math.cos(g)*d,z=tz+Math.sin(g)*d;
    if(x<WX0+20||x>WX1-20||z<WZ0+20||z>WZ1-20||groundYAt(x,z)>1||groundYAt(tx,tz)>1)continue;
    const e=crea(x,z);if(!e)continue;if(topa(e,x,z)||topa({r:0.35,h:1.7,y:0.15,pisa:e.pisa},tx,tz))continue;
    const L=mide(e,topa,x,z,tx,tz);if(!L)continue; // no hay por dónde: no cuenta
    n++;RUT.cel.clear();let t=0,pg=0,llego=false;const T=lim+L/vel*2.2;
    for(;t<T;t+=DT){const px=e.x,pz=e.z,q=performance.now();pesRutaPaso(DT);e.prov=e.alert=9;anda(e,tx,tz,vel,DT,t);const w=performance.now()-q;ms+=w;peor=Math.max(peor,w);pasos++;
      if(Math.hypot(e.x-px,e.z-pz)<vel*DT*0.2)pg+=DT;{const f=Math.hypot(e.x-tx,e.z-tz);if(f<e.r+1.8||f<e.r+2.6&&!tapado(e.x,0.9,e.z,tx,0.9,tz)){llego=true;break;}}}
    ok+=llego;pega+=pg;if(llego)rel+=t/(L/vel);else mal.push([x,z,tx,tz,L,e.x,e.z].map(v=>Math.round(v)));}
  out[nom]={n,llega:+(ok/n*100).toFixed(0)+'%',quietoS:+(pega/n).toFixed(1),tRel:+(rel/ok).toFixed(2),msPaso:+(ms/pasos).toFixed(3),peorMs:+peor.toFixed(1),mal:mal.slice(0,4)};};
const eo=(e,x,z)=>!!eOverlap({r:e.r,h:e.h,y:groundYAt(x,z)},x,z),ar=(e,x,z)=>!!ariTopa(e,x,z);
const nace=k=>(x,z)=>{const e=spawnZombieAt(k,x,z,{lvl:1,forzar:true});if(e)e.leash=999;return e;};
const pes=(e,x,z,v,dt)=>{e.state='x';pesCamina(e,x,z,v,dt);};
for(const k of ['apretados','jauria','balon','horapunta','recorrido'])corre(k,nace(k),pes,eo,PES_T[k].vel,3);
for(const k of ['ariete','ahogado','sudario'])corre(k,nace(k),(e,x,z,v,dt)=>ariCamina(e,x,z,v,dt),ar,k==='ariete'?ARI.vel:3,4);
return JSON.stringify(out);})()`);
const o=JSON.parse(r);for(const k in o)console.log(k.padEnd(10),JSON.stringify(o[k]));
console.log('rss',Math.round(process.memoryUsage().rss/1e6),'MB');
