/* Metrorunners · js/juego/anden-vista.js — la pelea por el andén en pantalla: el carro de Los Topos con su foco, el cambio de vía, la luz por el hueco del derrumbe y lo que se dice y se oye
   (reglas en anden.js, el lugar en tunel-l5.js). Probar directo: ?mision=conductor-refugio (desde el derrumbe) o conductor-anden (recién sacado). Solo navegador. Script clásico: va antes de conductor-vista.js. */
"use strict";
const ANV={g:null,son:{},mot:0,luz:0};

// un letrero de estación de la Línea 5
function anvLetrero(t,w,h){
  const c=document.createElement("canvas"),k=c.getContext("2d"),R=aRand(t.length*31);c.width=512;c.height=Math.round(512*h/w);const H=c.height;k.fillStyle="#2f6cb0";k.fillRect(0,0,512,H);k.fillStyle="#e9ebe4";k.fillRect(0,H*0.86,512,H*0.05);
  k.font="600 "+Math.round(H*0.5)+"px 'Barlow Condensed',Arial,sans-serif";k.textAlign="center";k.textBaseline="middle";k.fillText(t,256,H*0.46);
  for(let i=0;i<24;i++){k.fillStyle="rgba("+(R()<0.5?"40,34,28":"120,96,70")+","+(0.08+R()*0.3)+")";k.beginPath();k.arc(R()*512,R()*H,2+R()*R()*22,0,7);k.fill();}
  const x=new THREE.CanvasTexture(c);x.colorSpace=THREE.SRGBColorSpace;return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:x,color:0xffffff,roughness:1,metalness:0,envMapIntensity:0,side:THREE.DoubleSide}));
}

/* ---- el carro ---- un carro de vía con planchas de persiana, señales y puertas de vagón soldadas al frente; un foco de tren y un generador atrás */
function anvCarro(){
  const C=PEA_CA,g=new THREE.Group(),k=new THREE.Group();g.add(k);const m=(c,r=0.8,t=0.35,e=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:t,emissive:e,emissiveIntensity:1});
  const oxido=m(0x6b4028,0.9),fierro=m(0x4c4f50,0.6,0.6),azul=m(0x2f5f98,0.75),blanco=m(0xb9bab2,0.75),negro=m(0x17191b),madera=m(0x5d4630,0.95,0),lona=m(0x57533c,1,0);
  const pon=(w,h,d,M,x,y,z,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(cajaBisel(w,h,d,Math.min(w,h,d)*0.18),M);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;k.add(o);return o;};
  // plataforma, ruedas en la trocha (0,72) y tope
  pon(1.9,0.16,C.largo,madera,0,0.62,0);for(const s of [-1,1]){pon(0.12,0.2,C.largo,fierro,s*0.8,0.5,0);for(const z of [-0.95,0.95]){const r=new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.3,0.1,20).rotateZ(Math.PI/2),fierro);r.position.set(s*0.72,0.42,z);r.castShadow=true;k.add(r);const p=new THREE.Mesh(new THREE.CylinderGeometry(0.36,0.36,0.03,20).rotateZ(Math.PI/2),negro);p.position.set(s*0.65,0.42,z);k.add(p);}}
  // el blindaje: dos hojas de puerta de vagón, un paño de persiana doblado y una señal; ninguno calza con el otro
  const f=C.largo/2;
  pon(0.86,1.55,0.07,azul,-0.56,1.34,f-0.08,-0.09,0.05,0.03);pon(0.5,0.62,0.02,negro,-0.56,1.6,f-0.02,-0.09,0.05,0.03);
  pon(0.9,1.42,0.07,blanco,0.38,1.24,f-0.12,-0.07,-0.04,-0.05);pon(0.92,0.2,0.03,azul,0.38,1.0,f-0.07,-0.07,-0.04,-0.05);
  for(let i=0;i<9;i++)pon(0.5,0.13,0.035,i%3?fierro:oxido,0.86,0.72+i*0.135,f-0.02+Math.sin(i*1.3)*0.015,0,-0.28,0.02);
  for(let i=0;i<5;i++)for(const s of [-1,1])pon(0.05,1.1-(i%2)*0.16,0.42,i%2?oxido:fierro,s*(0.98+(i%2)*0.03),1.2,f-0.4-i*0.46,0,0,s*0.03);
  for(const x of [-0.7,-0.1,0.6])pon(0.07,1.3,0.07,oxido,x,1.2,f-0.3,0.35);
  // generador, bidón, sacos y un cable
  pon(0.72,0.5,0.62,m(0x8d2f22,0.7),-0.4,0.97,-0.95);pon(0.8,0.07,0.7,negro,-0.4,1.26,-0.95);const e=new THREE.Mesh(new THREE.CylinderGeometry(0.045,0.045,0.7,10),oxido);e.position.set(-0.7,1.5,-1.1);k.add(e);
  const b=new THREE.Mesh(new THREE.CylinderGeometry(0.24,0.24,0.62,18),m(0x3d5a48,0.7));b.position.set(0.5,1.01,-1);b.castShadow=true;k.add(b);
  for(let i=0;i<3;i++)pon(0.62,0.24,0.36,lona,0.25-i*0.12,0.82+i*0.2,0.35,0,0.3*i,0);
  // el foco: uno de tren, amarrado arriba
  const aro=new THREE.Mesh(new THREE.CylinderGeometry(0.27,0.2,0.3,24).rotateX(Math.PI/2),negro);aro.position.set(0.06,2.02,f-0.12);k.add(aro);
  const vid=ANV.vid=new THREE.Mesh(new THREE.CircleGeometry(0.235,24),new THREE.MeshStandardMaterial({color:0x1a1a18,emissive:0xffe9b8,emissiveIntensity:3}));vid.position.set(0.06,2.02,f+0.035);k.add(vid);
  // su luz: un charco largo sobre la vía y un haz. Sin luces de three: cuesta lo mismo con y sin carro
  const cv=document.createElement("canvas"),q=cv.getContext("2d");cv.width=128;cv.height=256;const I=q.createImageData(128,256);
  for(let y=0;y<256;y++)for(let x=0;x<128;x++){const v=1-y/255,an=0.1+0.42*v,u=(x/127-0.5)/an,n=(y*128+x)*4;I.data[n]=255;I.data[n+1]=228;I.data[n+2]=176;I.data[n+3]=255*Math.exp(-u*u*3.2)*Math.min(1,v*14+0.25)*(1-v)**1.6;}q.putImageData(I,0,0); // nace angosto abajo, se abre y se apaga a lo lejos
  const lu=(o)=>new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,...o});
  const ch=new THREE.Mesh(new THREE.PlaneGeometry(7,19).rotateX(-Math.PI/2).rotateY(Math.PI),lu({opacity:0.75}));ch.position.set(0,0.2,f+9.8);
  const hz=new THREE.Group();for(const r of [0,Math.PI/2]){const h=new THREE.Mesh(new THREE.PlaneGeometry(4.2,15).rotateX(-Math.PI/2).rotateY(Math.PI).rotateZ(r),lu({opacity:0.3,side:THREE.DoubleSide}));h.position.z=7.6;hz.add(h);}hz.position.set(0.06,1.95,f);hz.rotation.x=0.07;
  const rc=document.createElement("canvas"),rq=rc.getContext("2d");rc.width=rc.height=64;const RG=rq.createRadialGradient(32,32,0,32,32,32);RG.addColorStop(0,"rgba(255,240,205,1)");RG.addColorStop(0.25,"rgba(255,226,170,.4)");RG.addColorStop(1,"rgba(255,226,170,0)");rq.fillStyle=RG;rq.fillRect(0,0,64,64);
  const br=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(rc),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,opacity:0.9}));br.scale.setScalar(2.6);br.position.set(0.06,2.02,f+0.12);
  const le=anvLetrero("SAN PABLO",1.05,0.24);le.position.set(-0.2,0.86,f+0.05);le.rotation.set(-0.07,0.03,-0.09);k.add(le); // vienen de allá: el letrero de su estación, amarrado al frente
  g.add(ch,hz,br);g.visible=false;scene.add(g);return{g,k,luces:[ch,hz,br]};
}
// el cambio: la palanca con su contrapeso y los rieles que cruzan de una vía a la otra
function anvCambio(){
  const K=PEA.cambio,g=new THREE.Group(),f=new THREE.MeshStandardMaterial({color:0x77706a,roughness:0.55,metalness:0.7}),a=new THREE.MeshStandardMaterial({color:0xd9a520,roughness:0.6,metalness:0.2,emissive:0x5a3c00,emissiveIntensity:0.6}),n=new THREE.MeshStandardMaterial({color:0x1b1c1d,roughness:0.7,metalness:0.4});
  const caja=(p,w,h,d,M,x,y,z)=>{const o=new THREE.Mesh(cajaBisel(w,h,d,0.02),M);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o;};
  caja(g,0.5,0.22,0.7,n,0,0.11,0);const p=new THREE.Group();p.position.y=0.2;g.add(p);caja(p,0.06,1.15,0.06,f,0,0.58,0);caja(p,0.09,0.3,0.09,a,0,1.12,0);const c=new THREE.Mesh(new THREE.CylinderGeometry(0.17,0.17,0.1,20).rotateX(Math.PI/2),a);c.position.set(0,0.32,0);p.add(c);
  g.position.set(conX(K.lado),0,conZ(K.d));scene.add(g);
  const N=26,R=new THREE.InstancedMesh(new THREE.BoxGeometry(0.08,0.15,0.62),f,N*2),m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),L=PEA_CA.lado;
  const en=u=>[lerp(L,-L,suave(u)),lerp(K.pasa,K.cae,u)];
  for(let i=0;i<N;i++){const [l0,d0]=en(i/N),[l1,d1]=en((i+1)/N),y=Math.atan2(l1-l0,-(d1-d0)*-1);for(const [s,b] of [[-0.72,0],[0.72,1]])R.setMatrixAt(i*2+b,m.compose(new THREE.Vector3(conX((l0+l1)/2+s),0.09,conZ((d0+d1)/2)),q.setFromEuler(e.set(0,Math.atan2(l1-l0,d0-d1),0)),new THREE.Vector3(1,1,1)));}
  R.computeBoundingSphere();R.receiveShadow=true;scene.add(R);
  return{g,p,R};
}
function andenInstalar(uso){ // la llama conductorInstalar
  for(const d of [9.5,25]){const o=anvLetrero("PLAZA DE MAIPÚ",3,0.44);o.position.set(conX(CN_.medio-0.15),CN_.puntaAnden.alto+0.74,conZ(d));o.rotation.y=-Math.PI/2;scene.add(o);}
  ANV.g={ca:anvCarro(),cam:anvCambio()};
  uso(USE,"toma","cambio","",()=>"MANTENER · DESVIAR EL CARRO · "+Math.round(CON.p.cam*100)+" %");
}

/* ---- lo que pasó ---- (lo llama conSuceso). Devuelve true si era de aquí */
function andenSuceso(e){
  switch(e.t){
    case"hueco":sfxEn("rompe",{x:conX(0),y:1,z:conZ(CN_.derrumbes[0])},90,0.8);ANV.luz=1;donDice("Oigan. Esos golpes no son míos. Al otro lado hay gente picando.");topoDice("¡Se ve luz! ¡Cabros, se ve el andén!");break;
    case"asalto":sfxEn("tren",{x:conX(PEA_CA.lado),y:0.8,z:conZ(PEA_CA.d)},140,0.9);topoDice("Venimos desde San Pablo por esta estación. Suban la escalera y nadie sale herido.",true);toast("LOS TOPOS ENTRAN · DEFIENDAN EL ANDÉN","#ffcf8a",true);break;
    case"cambia":sfxEn("clang",ANV.g?.cam.g.position,60);toast("CAMBIO DE VÍA LISTO","#83ffd7",true);break;
    case"vuelca":{const [d,l]=[PEA.cambio.cae,-PEA_CA.lado],x=conX(l),z=conZ(d);arieteOye("boom",x,z,1.3);arieteOye("escombro",x,z,1.4);sfxEn("clang",{x,y:0.6,z},80);st.shake=Math.max(st.shake||0,0.6*clamp(1.3-Math.hypot(st.x-x,st.z-z)/30,0,1));for(let i=0;i<10;i++)puff(x+simRR(-1.6,1.6),0.3+Math.random()*1.4,z+simRR(-1.6,1.6),8,i%3?0x8d867a:0xffb45a,5,2.4,8,1);toast("EL CARRO SE VOLCÓ","#83ffd7",true);break;}
    case"llegaCarro":sfxEn("clang",ANV.g?.ca.g.position,80);topoDice("¡Abajo! ¡Abajo todos!",true);toast("EL CARRO LLEGÓ AL ANDÉN · SE BAJAN MÁS","#ff8a6a",true);break;
    case"rinden":topoDice("¡Ya, ya! ¡No disparen! Nos vamos. Hay cabros chicos esperándonos allá atrás.");toast("SE RINDEN · PUEDEN DEJARLOS IR","#ffe2a8",true);break;
    case"sana":topoDice("¡Si ya nos íbamos!",true);break;
    case"anden":sfx("recoge");toast(e.deja?"EL ANDÉN ES DE USTEDES · LOS DEJARON IR":"EL ANDÉN ES DE USTEDES","#83ffd7",true);donDice(CON.p.puesta?"La vía quedó libre. Ya podemos probar el tren.":"La vía quedó libre. Falta la zapata, y la única que conozco está en la subestación del fondo, donde viven ellos.");conductorGuardar();break;
    default:return false;
  }
  return true;
}

/* ---- un cuadro ---- desde updConductor */
function updAnden(p,aca,dt){
  const G=ANV.g;if(!G)return;const c=p.ca,g=G.ca.g,K=PEA.cambio;
  G.cam.g.visible=G.cam.R.visible=aca;if(aca){const o=G.cam.p,r=lerp(-0.75,0.75,p.cam);o.rotation.z+=(r-o.rotation.z)*Math.min(1,10*dt);}
  g.visible=aca&&!!c;if(!g.visible){ANV.l=null;return;}
  // entre dos mensajes sigue rodando a su paso
  const [d,l,k]=c,v=k===0?PEA_CA.vel:k===1?PEA_CA.vel*2.2:0,V=ANV.l||(ANV.l={d,l,cae:0});V.d+=(d-V.d)*Math.min(1,8*dt)-(enRed?v*dt*0.5:0);V.l+=(l-V.l)*Math.min(1,8*dt);
  const x=conX(V.l),z=conZ(V.d),cuesta=k===1?Math.atan2(-2*PEA_CA.lado,K.pasa-K.cae)*Math.sin(Math.PI*clamp((K.pasa-V.d)/(K.pasa-K.cae),0,1))*1.2:0,t=performance.now()/1000;
  V.cae=k===2?Math.min(1,V.cae+dt*2.6):0;const u=V.cae*V.cae;
  g.position.set(x,0,z);g.rotation.y=cuesta;G.ca.k.rotation.z=-u*1.62;G.ca.k.position.set(u*0.95,u*1.02+(v?Math.abs(Math.sin(V.d*4.2))*0.012:0),0);
  const pren=k<2||k===3;for(const o of G.ca.luces)o.visible=pren;ANV.vid.material.emissiveIntensity=pren?2.6+Math.sin(t*31)*0.35:0.05;
  if(v&&(ANV.mot-=dt)<=0){ANV.mot=0.16;audEn(Object.assign(ANV.son,{x,y:0.6,z}),60,w=>{_noiseBurst(0.09,170,"lowpass",1.2,0.22*w,90);tone(46,40,0.1,"sawtooth",0.05*w);});if(Math.random()<0.3)puff(x-0.7,1.9,z-1.1,1,0x3c3a36,0.6,1.6,6,1.4);}
}
