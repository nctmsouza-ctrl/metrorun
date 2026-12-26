/* Metrorunners · js/juego/rescates-rastro-vista.js — el rastro de Catalina en pantalla: los papeles que dejó, lo que dice Rubén y la zona del mapa. Reglas en rescates-rastro.js.
   No hay flechas ni nombres: los papeles se encuentran mirando. Solo navegador. Script clásico: va después de rescates-vista.js. */
"use strict";
const RASTV={g:null,mat:{}};
const rescPrueba=()=>/^(catalina|nacho)/.test(conPide()||""); // los atajos no guardan nada
function rescatesEmpezar(){ // la llama conductorEmpezar
  const q=conPide(),on=RESCV.p.on;
  RESCV.p=q&&conPruebaResc(q,enRed?null:ciclo.alijo)||nuevoRescate(!redAjena()&&!q&&!jefePide()?GS.load()?.resc:null);
  if(enRed)RESCV.p.on=on;
  MISR.resc=RESCV.p;
}
const rescRuben=t=>radio(t,t,"#ffcf8a","RUBÉN");
// lo último que saben, dicho de otra manera. n: cuántas veces lo ha repetido
function rescRepite(o,n=0){const C=RSC_.quienes[o],L=RESCV.p.r[o].vista?C.yaVista:C.otra[rescEtapa(RESCV.p,o)];rescRuben(L[n%L.length]);}
function rastroSuceso(e){
  const C=RSC_.quienes[e.o];
  if(e.t==="pista"){
    const q=C.pistas.find(q=>q.id===e.id),cerca=!st.pm&&Math.hypot(q.x-st.x,q.z-st.z)<12&&Math.abs(q.y-st.y)<3;
    if(e.mio){sfx("recoge",{v:0.5});reseNotaToma(q,C.pistas.indexOf(q));}
    if(e.mio||e.nueva&&cerca)radio(q.dice,q.dice,"#d8cfae",q.titulo);
    else if(e.nueva)rescRuben(q.ruben);
  }else if(e.t==="atasco"){if(!st.pm)rescRepite(e.o,e.n);}
  if(e.t!=="atasco"&&(e.nueva||e.t==="vista"))conductorGuardar();
}

/* ---- los papeles ---- */
// una hoja escrita a mano. cual: 0, receta · 1, credencial · 2, hoja pegada con cinta
function rastroHoja(cual){
  if(RASTV.mat[cual])return RASTV.mat[cual];
  const c=mkCanvas(512,680),k=c.getContext("2d"),R=aRand(431+cual*17),papel=RSC_.quienes.medica.pistas[cual].papel;k.scale(2,2);
  k.fillStyle=["#d9d6c6","#cfd6d6","#d6cfb8"][cual];k.fillRect(0,0,256,340);
  if(cual===0){k.fillStyle="#54706a";k.fillRect(0,0,256,34);k.fillRect(18,300,90,3);}
  if(cual===1){k.fillStyle="#3f6d78";k.fillRect(0,0,256,70);k.fillStyle="#8b8379";k.fillRect(24,92,84,104);k.fillStyle="#3a2c26";k.beginPath();k.arc(66,132,22,0,6.283);k.fill();k.fillRect(38,158,56,38);}
  // de su puño y letra, apurada: cada renglón queda un poco torcido y ocupa lo que cabe
  k.fillStyle="#1d2636";const y0=cual===1?222:70,paso=(cual===1?112:236)/papel.length;
  papel.forEach((t,i)=>{let n=Math.min(paso*0.98,46);const f=()=>{k.font="600 "+n+"px 'Segoe Print','Bradley Hand','Ink Free','Comic Sans MS',cursive";};f();while(k.measureText(t).width>216&&n>12){n--;f();}
    k.save();k.translate(18+R()*8,y0+i*paso+paso*0.62);k.rotate(-0.03+R()*0.03);k.fillText(t,0,0);k.restore();});
  for(let i=0;i<5;i++){k.fillStyle="rgba("+(cual===1?"92,30,22,":"96,78,48,")+(0.1+R()*0.16)+")";k.beginPath();k.arc(R()*256,R()*340,10+R()*34,0,6.283);k.fill();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  return RASTV.mat[cual]=new THREE.MeshStandardMaterial({map:t,roughness:0.92,side:THREE.DoubleSide});
}
function rastroArma(){
  const G=RASTV.g=new THREE.Group(),m=(c,r=0.9)=>new THREE.MeshStandardMaterial({color:c,roughness:r}),pon=(g,geo,mat,x,y,z,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o;};
  // la linterna de examen que dejó prendida al lado de cada papel: resplandor frío, sin sumar luces a la escena
  const brillo=(c,o)=>({map:glowTex,color:c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:o,fog:false}),halo=new THREE.SpriteMaterial(brillo(0xcfe4ff,0.6)),charco=new THREE.MeshBasicMaterial(brillo(0xcfe4ff,0.4)),foco=new THREE.MeshStandardMaterial({color:0x222222,emissive:0xdcebff,emissiveIntensity:1.6}),negro=m(0x1c1f22,0.5);
  const linterna=(g,x,y,z)=>{pon(g,new THREE.CylinderGeometry(0.022,0.026,0.13,12),negro,x,y+0.065,z);const f=pon(g,new THREE.SphereGeometry(0.03,12,8),foco,x,y+0.145,z);f.castShadow=false;const s=new THREE.Sprite(halo);s.position.set(x,y+0.16,z+0.03);s.scale.setScalar(0.9);g.add(s);};
  const plano=(g,w,x,y,z,rx)=>{const o=pon(g,new THREE.PlaneGeometry(w,w),charco,x,y,z,rx);o.castShadow=o.receiveShadow=false;};
  // gotas de sangre en el piso, más juntas donde se detuvo
  const R=aRand(977),gotas=[],o=new THREE.Object3D();o.rotation.x=-Math.PI/2;
  for(const {sangre:L} of RSC_.quienes.medica.pistas)if(L)for(let i=1;i<L.length;i++){const [a,y,b]=L[i-1],[c,,d]=L[i],n=Math.ceil(Math.hypot(c-a,d-b)/0.55);
    for(let k=0;k<n;k++){const t=k/n,w=0.018+R()*R()*0.05;o.position.set(lerp(a,c,t)+(R()-0.5)*0.3,y+0.025+k%3*0.002,lerp(b,d,t)+(R()-0.5)*0.3);o.scale.set(w,w*(1+R()),1);o.updateMatrix();gotas.push(o.matrix.clone());}}
  const sangre=new THREE.InstancedMesh(new THREE.CircleGeometry(1,10),m(0x35100c,0.4),gotas.length);gotas.forEach((q,i)=>sangre.setMatrixAt(i,q));sangre.receiveShadow=true;sangre.frustumCulled=false;G.add(sangre);
  RSC_.quienes.medica.pistas.forEach((q,i)=>{
    const g=new THREE.Group(),h=new THREE.PlaneGeometry(i===1?0.13:0.3,i===1?0.175:0.4);g.position.set(q.x,q.y,q.z);g.rotation.y=q.giro;G.add(g);
    if(q.muro){pon(g,h,rastroHoja(2),0,0,0.006,0,0,0.05);const c=m(0xb8b09a);for(const [x,y] of [[-0.08,0.13],[0.08,0.125]])pon(g,new THREE.PlaneGeometry(0.09,0.03),c,x*1.5,y*1.48,0.009,0,0,x*6);plano(g,0.9,0,0,0.012,0);linterna(g,0.32,-q.y+0.15,0.12);return;}
    pon(g,h,rastroHoja(i),0,0.012,0,-Math.PI/2,0,0.2);linterna(g,i?0.24:-0.2,0,-0.06);plano(g,0.8,0,0.02,0,-Math.PI/2);
    if(i===0){const v=m(0xb9c4c0,0.25);for(let k=0;k<3;k++)pon(g,new THREE.CylinderGeometry(0.011,0.011,0.06,10),v,0.17+k*0.035,0.012,-0.06+k*0.05,Math.PI/2,0,k*0.7);pon(g,new THREE.CylinderGeometry(0.005,0.005,0.14,8),m(0x23324a,0.5),-0.02,0.018,0.1,Math.PI/2,0,1.1);}
    else{const b=m(0xb5a994),s=m(0x5c2018);for(let k=0;k<3;k++){pon(g,new THREE.TorusGeometry(0.06+k*0.008,0.024,8,18),b,-0.17-k*0.03,0.018,-0.05+k*0.06,Math.PI/2,0,0);if(k<2)pon(g,new THREE.CircleGeometry(0.05,12),s,-0.13-k*0.05,0.037,-0.02+k*0.05,-Math.PI/2);}pon(g,new THREE.BoxGeometry(0.4,0.008,0.05),b,-0.02,0.006,-0.14,0,0.3);}
  });
  scene.add(G);
}
function rastroInstalar(){ // la llama rescInstalar
  for(const o in RESCV.p.r)for(const q of RSC_.quienes[o].pistas)
    USE.push({x:q.x,y:q.y,z:q.z,r:2.1,height:2.5,propia:true,txt:q.txt,si:()=>ciclo.on&&!red.duelo&&!st.pm&&!!rescLugar(RESCV.p,"pista",q.id),fn:()=>{
      if(enRed){misionPide("resc","pista",q.id);return;}
      const r=rescUsar(RESCV.p,players[0],"pista",q.id);if(r)rescSuceso({...r,mio:true});}});
}
function rastroPaso(){const C=RSC_.quienes.medica;if(!RASTV.g){if(C.pistas.some(q=>Math.hypot(q.x-st.x,q.z-st.z)<70))rastroArma();return;}RASTV.g.visible=escenas.current==="superficie";}
// mientras no la vean, el mapa muestra por dónde buscar, no dónde está
function rastroMapa(c,X,Z,grande,o){
  const [zx,zz,zr]=RSC_.quienes[o].zona,x=X(zx),z=Z(zz),r=Math.abs(X(zx+zr)-x);
  c.save();c.fillStyle=MAPA.papel;c.globalAlpha=0.09;c.beginPath();c.arc(x,z,r,0,6.283);c.fill();
  c.globalAlpha=0.7;c.strokeStyle=MAPA.papel;c.lineWidth=grande?2:1.2;c.setLineDash(grande?[9,7]:[4,4]);c.stroke();c.restore();
}
// en los atajos de arriba, el edificio tiene que estar armado antes de pararse ahí
function rescPisoListo(a){if(a[1]<3||!CITYPOINT)return;st.x=a[0];st.z=a[2];for(let i=0;i<80&&DUS.some(u=>u.st!==2&&duDist(u,a[0],a[2])<30);i++)updArq(0,true);}
