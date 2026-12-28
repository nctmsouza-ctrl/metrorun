/* Metrorunners · js/juego/niveles-cosas.js — lo que aparece en PM-01 al subir de nivel una zona y se mira de cerca: el tablero de la línea que lleva don Washington, la lámpara del taller, y la radio y
   las tazas de las habitaciones. Van colgados de los grupos de metro-niveles.js, que aparecen con el nivel. También, lo que queda andando después de instalarlo (nvAnda, lo usa piezas-vista.js).
   No agrega choques ni luces. Medidas en metros. Solo dibujo. Script clásico: va después de zonas-vivas.js. */
"use strict";
const nvGrupo=(z,n,x,y,Z,g=0)=>{const o=new THREE.Group();o.position.set(x,y,Z);o.rotation.y=g;window.ZONAS_NIVEL[z].g[n].add(o);return o;};
const NV_LINEA=["Plaza de Maipú","Santiago Bueras","Del Sol","Monte Tabor","Las Parcelas","Laguna Sur","Barrancas","Pudahuel","Lo Prado","San Pablo"];
// el tablero: chapa esmaltada con la línea y sus estaciones, saltada en los bordes, y lo que él anota encima
function nvLinea(g){
  const f=pcMat(0x5d6664,0.5,0.5),t=pcMat(0xb9bcb8,0.35,0.7),W=2.3,H=0.7;
  pcCaja(g,W,H,0.02,0,0,0,f);for(const s of [-1,1]){pcCaja(g,W+0.05,0.028,0.036,0,s*(H/2),0.008,f);pcCaja(g,0.028,H+0.05,0.036,s*(W/2),0,0.008,f);for(const k of [-1,0,1])pcTubo(g,0.009,0.008,k*(W/2-0.05),s*(H/2-0.045),0.014,t,Math.PI/2,0,0,12);}
  pcPlano(g,W-0.03,H-0.03,0,0,0.0112,pcCara(2048,620,(c,w,h)=>{
    c.fillStyle="#d9d4c2";c.fillRect(0,0,w,h);const r=i=>{const v=Math.sin(i*91.7+3.1)*43758.5453;return v-Math.floor(v);};
    for(let i=0;i<26;i++){const x=r(i)*w,y=r(i+40)*h,R=60+r(i+80)*190,q=c.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,`rgba(96,76,46,${0.05+r(i+9)*0.1})`);q.addColorStop(1,"rgba(96,76,46,0)");c.fillStyle=q;c.fillRect(x-R,y-R,2*R,2*R);}
    pcLetra(c,"LÍNEA 5 · A SAN PABLO",70,92,58,"#2a3330",PC_IMP);const x0=110,dx=(w-420)/9,y=350;
    c.fillStyle="#2f7d58";c.fillRect(x0,y-15,dx*9,30);
    NV_LINEA.forEach((n,i)=>{const x=x0+i*dx;c.beginPath();c.arc(x,y,27,0,6.3);c.fillStyle="#2f7d58";c.fill();c.beginPath();c.arc(x,y,16,0,6.3);c.fillStyle="#ece7d6";c.fill();c.save();c.translate(x+4,y-46);c.rotate(-0.52);pcLetra(c,n,0,0,42,"#2a3330",PC_IMP);c.restore();});
    // a plumón: dónde estamos, hasta dónde ha llegado, y lo que no sabe
    const rojo="#a3281c";c.strokeStyle=rojo;c.lineWidth=8;c.lineCap="round";c.beginPath();c.ellipse(x0,y,50,46,0.2,0.3,6.5);c.stroke();pcLetra(c,"aquí",x0-44,y+116,58,rojo);
    c.beginPath();c.moveTo(x0+58,y+52);c.quadraticCurveTo(x0+dx,y+84,x0+2*dx-22,y+50);c.stroke();c.beginPath();c.moveTo(x0+2*dx-52,y+44);c.lineTo(x0+2*dx-20,y+49);c.lineTo(x0+2*dx-42,y+76);c.stroke();pcLetra(c,"hasta aquí llego",x0+dx+30,y+138,54,rojo);
    pcLetra(c,"¿ y después ?",x0+5.1*dx,y+124,56,"#2b3a63");c.strokeStyle="#2b3a63";c.lineWidth=5;c.setLineDash([22,20]);c.beginPath();c.moveTo(x0+3*dx,y+58);c.lineTo(x0+9*dx,y+58);c.stroke();c.setLineDash([]);
    for(let i=0;i<34;i++){const x=i%2?r(i+200)*w:(i%4?w-r(i+200)*26:r(i+200)*26),q=i%2?(i%3?h-r(i+240)*16:r(i+240)*16):r(i+240)*h,R=5+r(i+280)*17;c.fillStyle="#5a3b26";c.beginPath();for(let k=0;k<7;k++){const a=k*0.9,z=R*(0.6+r(i*7+k)*0.7);c.lineTo(x+Math.cos(a)*z,q+Math.sin(a)*z);}c.fill();c.strokeStyle="rgba(120,74,40,.35)";c.lineWidth=3;c.beginPath();c.moveTo(x,q);c.lineTo(x+2,q+30+r(i)*70);c.stroke();}
  },{roughness:0.5,metalness:0.1}),0).castShadow=false;
}
// el cajón de herramientas de don Washington, en el asiento
function nvCajon(g){
  const m=pcMat(0x8a6a44,0.85),o=pcMat(0x5e452b,0.9),a=pcMat(0x9a9c98,0.4,0.65);
  pcCaja(g,0.42,0.014,0.24,0,0.012,0,o);for(const s of [-1,1]){pcCaja(g,0.42,0.13,0.014,0,0.075,s*0.12,m);pcCaja(g,0.014,0.13,0.226,s*0.203,0.075,0,m);pcCaja(g,0.014,0.115,0.09,s*0.203,0.19,0,m);}
  pcTubo(g,0.013,0.42,0,0.225,0,o,0,0,Math.PI/2);pcTubo(g,0.011,0.36,0,0.13,-0.05,a,0,0.1,Math.PI/2);pcCaja(g,0.05,0.035,0.022,0.17,0.13,-0.067,a);pcTubo(g,0.017,0.22,-0.05,0.13,0.045,pcMat(0x9c3326,0.6),0,-0.15,Math.PI/2);pcCaja(g,0.09,0.05,0.05,0.1,0.125,0.05,pcMat(0x2c4660,0.7),0,0.3,0);
}
// la lámpara del banco del taller, que ya está en el modelo, se prende: ampolleta y fondo claro adentro de su pantalla
function nvLampara(g){
  const e=new THREE.Vector3(0.32,0.85,-0.42).normalize(),P=new THREE.Group();P.position.set(0.8825,1.622,-0.001).addScaledVector(e,-0.0085);P.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),e.clone().negate());g.add(P);
  const f=pcCara(128,128,(c,w,h)=>{const q=c.createRadialGradient(w/2,h/2,6,w/2,h/2,w/2);q.addColorStop(0,"#fff3d2");q.addColorStop(0.55,"#e8b468");q.addColorStop(1,"#6a4a26");c.fillStyle=q;c.fillRect(0,0,w,h);},{emissive:0xffffff,emissiveIntensity:0.9});f.emissiveMap=f.map;
  pcPone(P,new THREE.CircleGeometry(0.072,30),f,0,0,0,Math.PI/2).castShadow=false;
  pcPone(P,new THREE.SphereGeometry(0.022,18,12),new THREE.MeshStandardMaterial({color:0xffe6b8,emissive:0xffcf88,emissiveIntensity:0.9,roughness:0.4}),0,-0.008,0).castShadow=false;
  const h=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffc878,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0.2,fog:false}));h.scale.setScalar(0.3);h.position.set(0,-0.03,0);P.add(h);
  nvBrillo(g,1.2,0.94,0.7,1.42,-0.452,0xffb868,0.5,glowTex);const m=nvBrillo(g,1.5,0.86,0.68,0.9245,-0.04,0xffb868,0.36,glowTex);m.rotation.x=-Math.PI/2; // la luz que cae en el tablero y en la mesa
}
// radio de velador, de madera, con su dial prendido
function nvRadio(g){
  const m=pcMat(0x6d4326,0.5),o=pcMat(0x3b2414,0.6),d=pcMat(0xc2a25a,0.35,0.7);
  pcCaja(g,0.36,0.215,0.15,0,0.12,0,m);pcCaja(g,0.33,0.185,0.006,0,0.12,0.076,o);for(const x of [-0.14,0.14])for(const z of [-0.05,0.05])pcTubo(g,0.01,0.013,x,0.0065,z,o);
  pcPlano(g,0.16,0.155,-0.078,0.122,0.0797,pcCara(320,310,(c,w,h)=>{c.fillStyle="#8d7a55";c.fillRect(0,0,w,h);for(let y=0;y<h;y+=5)for(let x=(y/5%2)*3;x<w;x+=6){c.fillStyle=(x+y)%4?"rgba(48,34,18,.55)":"rgba(222,200,150,.4)";c.fillRect(x,y,3,3);}const q=c.createRadialGradient(w/2,h/2,40,w/2,h/2,210);q.addColorStop(0,"rgba(30,18,8,0)");q.addColorStop(1,"rgba(30,18,8,.55)");c.fillStyle=q;c.fillRect(0,0,w,h);}),0).castShadow=false;
  const l=pcCara(300,140,(c,w,h)=>{c.fillStyle="#f0d9a0";c.fillRect(0,0,w,h);c.fillStyle="#4a3216";for(let i=0;i<=24;i++)c.fillRect(16+i*11,i%4?56:42,3,i%4?16:30);c.textAlign="center";["54","70","90","120","160"].forEach((t,i)=>pcLetra(c,t,32+i*59,30,26,"#4a3216",PC_IMP));pcLetra(c,"AM",w/2,120,30,"#4a3216",PC_IMP);c.fillStyle="#b3261a";c.fillRect(178,34,5,58);},{emissive:0xffffff,emissiveIntensity:0.75});l.emissiveMap=l.map;
  pcPlano(g,0.135,0.063,0.084,0.165,0.0799,l,0).castShadow=false;for(const x of [0.045,0.123]){pcTubo(g,0.021,0.02,x,0.077,0.087,o,Math.PI/2,0,0,24);pcTubo(g,0.0145,0.024,x,0.077,0.089,d,Math.PI/2,0,0,24);}
  const as=pcPone(g,new THREE.TorusGeometry(0.075,0.0055,8,28,Math.PI),d,0,0.226,0);as.scale.y=0.42;
}
function nivelesCosas(){ // una vez (la llama piezasInstalar)
  if(!window.ZONAS_NIVEL)return;const F=-6.85,P=CONFIG.oficios.maquinista.y,Q=Math.PI/2,junta=g=>{juntarGrupo(g,g.children.filter(o=>o.isGroup||o.isSprite),true);for(const h of g.children)if(h.isGroup)juntarGrupo(h,h.children.filter(o=>o.isSprite),true);};
  for(const [f,...d] of [[nvLinea,"anden",0,1.86,P+1.7,-101.8,Q],[nvCajon,"anden",0,2.3,P+0.45,-100.6,Q+0.12],[nvLampara,"taller",1,56,F,-44.6,-Q],[nvRadio,"habitaciones",1,51.5,F+0.822,-95.6,0.12]]){const g=nvGrupo(...d);f(g);junta(g);}
  for(const [x,z,r] of [[52.12,-95.98,0.6],[51.95,-95.36,-2.1]]){const g=nvGrupo("habitaciones",1,x,F+0.822,z,r);g.add(tazaMalla());junta(g);}
}
/* lo instalado queda andando. o: la malla de la pieza. Devuelve lo que la prende y la apaga, o nada si no alumbra */
function nvBrillo(o,w,h,x,y,z,c,op,mapa){const m=pcPlano(o,w,h,x,y,z,new THREE.MeshBasicMaterial({map:mapa||null,color:c,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending}),0);m.castShadow=m.receiveShadow=false;return m;}
function nvAnda(o,prop){
  const L=[],pon=(...a)=>{const m=nvBrillo(o,...a);L.push(m);return m;};
  if(prop==="genchico"){const m=zvGenerador(null,o).luz,f=si=>{m.emissiveIntensity=si?1.6:0;};f(true);return f;}
  if(prop==="radiobase"){pon(0.24,0.046,-0.069,0.257,zvFrente(o,-0.069,0.257,0.21)+0.003,0xd8862c,0.6);pon(0.09,0.046,0.196,0.262,zvFrente(o,0.196,0.262,0.21)+0.003,0xd8862c,0.5);}
  else if(prop==="estufapar"){pon(0.4,0.42,-0.03,0.27,0.1,0xff7a26,1,glowTex);pon(0.15,0.24,-0.03,0.27,0.09,0xffb45a,0.8,glowTex);
    const p=pon(1.5,1.1,0,0.034,0.45,0xff7a2a,0.6,glowTex);p.rotation.x=-Math.PI/2;}
  return L.length?si=>{for(const m of L)m.visible=si;}:null;
}
