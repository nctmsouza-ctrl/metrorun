/* Metrorunners · js/juego/pendientes-vista.js — «Lo pendiente» en pantalla: lo que se recoge y se deja, lo que se lee, la marca del mapa y la pizarra de PM-01
   con los que ya descansan y los palotes de la racha. Las reglas están en pendientes.js: en red las aplica el servidor (red-misiones.js).
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const PENV={p:nuevoPend(),g:{},cv:null,tex:null,pinto:"",dicho:""}; // g: "id:toma" o "id:cierra" -> {g, luz} · dicho: el último que nombró Rubén
function pendHace(que){
  if(enRed){misionPide("pend",que);return;}
  const r=pendUsar(PENV.p,ciclo.alijo,players[0],que);if(r)pendSuceso({...r,mio:true});
}
function pendInstalar(){ // una vez, al crear las escenas
  if(!escenas.metroBase.real)return;
  for(const q of PEN_.lista)for(const [que,s] of [["toma",q.deja],["cierra",q.iba]]){
    PENV.g[q.id+":"+que]=zonaPunto(s);
    USE.push({x:s.x,y:s.y+0.3,z:s.z,r:2,height:2.2,propia:true,mision:true,txt:(que==="toma"?"TOMAR · ":"")+s.nombre,
      si:()=>ciclo.on&&!red.duelo&&!st.pm&&pendCual(ciclo.alijo)===q&&!!pendLugar(PENV.p,ciclo.alijo,que),fn:()=>pendHace(que)});
  }
  pendPizarra();
}
const pendLee=(q,t)=>radio(t,t,"#d8cfae",q.nombre.toUpperCase());
function pendSuceso(e){
  const q=pendDe(e.id);
  if(e.t==="toma"){sfx("recoge");toast(q.deja.nombre+" · LLÉVALO A SU LUGAR","#83ffd7",true);pendLee(q,q.halla);return;}
  for(const [x,y,z] of e.polvo)puff(x,y+0.8,z,22,0xb8ad96,1.6,1.4);
  sfx("clava");tone(196,98,1.8,"sine",0.05);
  pendLee(q,q.fin);toast(q.nombre.toUpperCase()+" DESCANSA · +"+PEN_.xp+" XP","#83ffd7",true);
  recogido(Object.entries(q.da).map(([id,n])=>backpack.items[id].name+(n>1?" ×"+n:"")+" · al alijo"));addXP(PEN_.xp);
  if(e.hito){const t="Van "+e.n+". Dejé algo en el alijo: "+nombreDe(e.hito)+". Y si siguen volviendo enteros, la racha ahora aguanta "+rachaTope({pend:Array(e.n)})+".";radio(t,t,"#ffcf8a","RUBÉN");}
  if(!enRed){inventario.refrescar();cicloGuardar();}
}
// un rombo; en el mapa grande, con el nombre
function pendMapa(c,X,Z,grande){
  const q=ciclo.on&&!red.duelo&&pendCual(ciclo.alijo);if(!q||introActiva(INT.p))return;
  const s=PENV.p.id===q.id&&PENV.p.f?q.iba:q.deja,x=X(s.x),z=Z(s.z),r=grande?8:4.5;
  for(const [k,d] of [["#000",r+2],[MAPA.papel,r]]){c.fillStyle=k;c.beginPath();c.moveTo(x,z-d);c.lineTo(x+d,z);c.lineTo(x,z+d);c.lineTo(x-d,z);c.fill();}
  if(grande){const t="LO PENDIENTE DE "+q.nombre.toUpperCase();c.strokeText(t,x,z-14);c.fillText(t,x,z-14);}
}
// un cuadro (lo llama el bucle)
function updPend(dt){
  if(!started||!ciclo.on)return;
  const p=PENV.p,A=ciclo.alijo;if(!enRed&&!paused)pendPaso(p,A,dt,players);
  const q=pendCual(A),va=q&&!red.duelo?q.id+":"+(p.id===q.id&&p.f?"cierra":"toma"):"",t=performance.now()/1000;
  for(const k in PENV.g){const o=PENV.g[k];o.g.visible=k===va;if(o.g.visible)o.luz.visible=t%1.2<0.7;}
  // Rubén lo nombra una vez, ya en la calle y sin nada encima
  if(q&&PENV.dicho!==q.id&&!p.f&&ciclo.fuera&&!paused&&!red.duelo&&!RADIO.va&&!introActiva(INT.p)&&(ciclo.salida?.t||0)>PEN_.avisa&&calTranquila(players[0])){PENV.dicho=q.id;radio(q.pide,q.pide,"#ffcf8a","RUBÉN");}
}
/* ---- la pizarra, en el mando de PM-01 ---- */
function pendPizarra(){
  const T=VOL_.pizarra,cv=PENV.cv=document.createElement("canvas"),tex=PENV.tex=new THREE.CanvasTexture(cv),g=new THREE.Group();cv.width=1024;cv.height=600;tex.anisotropy=8;tex.colorSpace=THREE.SRGBColorSpace;
  const m=c=>new THREE.MeshStandardMaterial({color:c,roughness:0.85}),caja=(w,h,d,x,y,z,M)=>{const o=new THREE.Mesh(cajaBisel(w,h,d),M);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);},fi=m(0x4b4a45);
  for(const x of [-0.85,0.85]){caja(0.05,1.95,0.05,x,0.975,0,fi);caja(0.05,0.04,0.55,x,0.02,0,fi);}
  caja(1.76,1.06,0.035,0,1.36,0,m(0x2a251e));
  const f=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1),new THREE.MeshStandardMaterial({map:tex,roughness:0.95,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:0.32}));f.position.set(0,1.36,0.021);g.add(f);
  g.position.set(T.x,T.y,T.z);g.rotation.y=T.giro;escenas.metroScene.add(g);
}
// con tiza: los nombres que ya descansan, el que falta y un palote por cada salida seguida (lo llama updTablero, cada medio segundo)
function pendPinta(){
  const A=ciclo.alijo,L=A.pend||[],q=pendCual(A),S=prog.sal,k=L.join()+"|"+q?.id+"|"+S.r+"|"+S.m+"|"+S.n;if(!PENV.cv||k===PENV.pinto)return;PENV.pinto=k;
  const C=PENV.cv.getContext("2d"),tiza=(t,x,y,n,c,w)=>{C.font="600 "+n+"px 'Segoe Print','Bradley Hand','Comic Sans MS',cursive";C.fillStyle=c;C.fillText(t,x,y,w);};
  C.fillStyle="#22302a";C.fillRect(0,0,1024,600);C.fillStyle="rgba(225,230,215,.035)";for(let i=0;i<40;i++)C.fillRect((i*197)%1000,(i*83)%590,170,16);
  C.strokeStyle="#4a3a28";C.lineWidth=20;C.strokeRect(10,10,1004,580);C.textAlign="left";
  tiza("Ya descansan",50,78,40,"#e9e6d6",420);
  PEN_.lista.forEach((d,i)=>{const x=50+(i>5?290:0),y=140+(i%6)*62,si=L.includes(d.id);
    if(si)tiza(d.nombre,x,y,33,"#e4e1d0",275);else{C.strokeStyle="rgba(220,217,200,.28)";C.lineWidth=2;C.beginPath();C.moveTo(x,y+2);C.lineTo(x+230,y+2);C.stroke();}});
  if(q)tiza("Falta: "+q.nombre,50,548,36,"#d6a83c",560);
  C.strokeStyle="rgba(220,217,200,.3)";C.lineWidth=3;C.beginPath();C.moveTo(640,50);C.lineTo(640,550);C.stroke();
  tiza("Seguidas",680,78,40,"#e9e6d6",300);C.strokeStyle="#e9e6d6";C.lineWidth=9;C.lineCap="round";
  for(let i=0;i<S.r;i++){const x=700+(i%5)*44,y=125+(i/5|0)*130;C.beginPath();if(i%5===4){C.moveTo(684,y+82);C.lineTo(858,y+18);}else{C.moveTo(x,y);C.lineTo(x-4+(i*7)%9,y+100);}C.stroke();}
  if(!S.r)tiza("ninguna",690,170,34,"rgba(220,217,200,.55)",280);
  tiza("La mejor: "+S.m,680,470,36,"#dcd9c8",300);tiza("Salidas: "+S.n,680,530,36,"#dcd9c8",300);
  PENV.tex.needsUpdate=true;
}
