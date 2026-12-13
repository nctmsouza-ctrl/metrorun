/* Metrorunners · js/juego/saqueo.js — de dónde salen chatarra, circuitos, cartuchos de aire y energía: enemigos, armarios y
   cajas de saqueo. Cantidades y lugares en CONFIG.botin; las tablas, en botin.js. En red el botín es compartido: lo que deja un
   enemigo le llega igual a todos los que están cerca, y cada jugador abre su propia caja (propia:true), así nadie le quita a otro.
   Se carga también en el servidor (la lista USE tiene que ser la misma). Script clásico: el orden de carga de index.html importa. */
"use strict";
const BOT=CONFIG.botin,CAJAS=[];
const esSuministro=i=>i.kind==="material"||i.kind==="supply";
// suma {id:cantidad} a la mochila b; devuelve los nombres de lo que cupo
function darBotin(b,cosas){
  const L=[];
  for(const id in cosas){const n=b.add(id,cosas[id]);if(n)L.push(b.items[id].name+(n>1?" ×"+n:""));}
  return L;
}
// n tiradas de la tabla, solo materiales y suministros (las armas salen de los armarios)
function tirarBotin(tabla,n,rand){
  const c={};
  for(let i=0;i<n;i++){const x=rollLoot(tabla,rand,esSuministro);c[x.id]=(c[x.id]||0)+x.qty;}
  return c;
}
// azar fijo por enemigo: en red todos los navegadores sacan lo mismo del mismo enemigo
function azarDe(id){
  let n=0;
  return()=>{let t=Math.imul(id*31+(++n),0x85ebca6b);t^=t>>>13;t=Math.imul(t,0xc2b2ae35);return((t^(t>>>16))>>>0)/4294967296;};
}
function sueltaBotin(e){
  const b=enMano();if(!b)return;
  const azar=e.id?azarDe(e.id):simRnd;
  if(!e.isBoss&&azar()>BOT.enemigoProb)return;
  const L=darBotin(b,tirarBotin(MAIPU_MAP.lootTableAt(e.x,e.z),e.isBoss?BOT.jefeTiradas:1,azar));
  if(!L.length)return;
  popup("+ "+L.join(" · ").toUpperCase(),e.x,e.y+0.9,e.z,"#9dffc9");sfx("recoge");
}
function abrirCaja(c){
  const b=enMano();if(!b)return;
  const s=abreEn(c);
  if(s){toast("YA LA REVISASTE · VUELVE EN "+(s>90?Math.ceil(s/60)+" MIN":s+" S"),"#ffad95",true);return;}
  const L=[...darBotin(b,c.da),...darBotin(b,tirarBotin(c.tabla,c.tiradas||BOT.cajaTiradas,simRnd))];
  if(!L.length){toast("NO TE CABE NADA · GUARDA EN EL ALIJO O DEJA ALGO (I)","#ffb347",true);return;}
  c.abre=performance.now()+BOT.reponer*1000;
  toast(L.join(" · ").toUpperCase()+" → MOCHILA","#9dffc9");sfx("recoge");
  if(typeof saveSession==="function")saveSession();
}
for(const q of BOT.cajas){
  const c={...q,abre:0,g:null,luz:null};
  CAJAS.push(c);
  USE.push({x:q.x,y:q.y||0,z:q.z,r:2.2,txt:"SAQUEAR · "+q.rotulo,propia:true,fn:()=>abrirCaja(c)});
  if(SIN_DIBUJO)continue;
  // cajón de suministros sin choque (no estorba al correr), con su rótulo y una luz verde mientras tenga algo
  const g=new THREE.Group(),cuerpo=new THREE.MeshStandardMaterial({color:0x3f4a36,roughness:0.75,metalness:0.3}),fleje=new THREE.MeshStandardMaterial({color:0x9dbb8a,roughness:0.5,metalness:0.5});
  const pieza=(w,h,d,m,x,y)=>{const r=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);r.position.set(x,y,0);r.castShadow=r.receiveShadow=true;g.add(r);};
  pieza(0.95,0.45,0.6,cuerpo,0,0.23);pieza(1,0.09,0.65,cuerpo,0,0.5);pieza(0.08,0.57,0.67,fleje,-0.28,0.285);pieza(0.08,0.57,0.67,fleje,0.28,0.285);
  const cv=mkCanvas(512,96),x=cv.getContext("2d");
  x.fillStyle="#141c17";x.fillRect(0,0,512,96);x.strokeStyle="#9dffc9";x.lineWidth=5;x.strokeRect(7,7,498,82);
  x.fillStyle="#d8ffe8";x.font="bold 52px ui-monospace,Consolas,monospace";x.textAlign="center";x.textBaseline="middle";x.fillText(q.rotulo,256,50);
  const pl=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),depthWrite:false}));
  pl.scale.set(1.5,0.28,1);pl.position.y=1.25;g.add(pl);
  c.luz=glow(0x6dffb0,1.5,1.5,0.55);c.luz.position.y=0.75;g.add(c.luz);
  g.position.set(q.x,q.y||0,q.z);scene.add(g);c.g=g;
}
function updCajas(){
  for(const c of CAJAS)if(c.g){
    c.g.visible=Math.hypot(c.x-st.x,c.z-st.z)<110;
    c.luz.visible=!abreEn(c);
  }
}
