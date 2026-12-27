/* Metrorunners · js/juego/avanzadas-ascensor.js — el ascensor de la torre médica en pantalla: el número que baja solo, las hojas de la cabina, lo que se oye cuando viene lleno y la tranca.
   Las reglas están en avanzadas.js (avzAscPaso); los textos, en CONFIG.avanzadas.ascensor. Solo navegador. Script clásico: va después de avanzadas-vista.js. */
"use strict";
const ASC={g:null,abre:0,n:-1,zumba:0,golpe:4,tiembla:0}; // abre: cuánto están corridas las hojas (0 a 1) · n: el número escrito · golpe: s para el próximo golpe desde adentro
const ascQ=AVZ.C.ascensor,ascOye=(r,y=1.5)=>ascQ&&!st.pm?clamp(1.05-Math.hypot(ascQ.x-st.x,ascQ.z-st.z,(st.y-y)*0.7)/r,0,1):0;
function ascArma(){
  const g=ASC.g=new THREE.Group(),{w,alto,x,z}=ascQ,ac=new THREE.MeshStandardMaterial({color:0xa4abaf,roughness:0.38,metalness:0.75}),ne=new THREE.MeshStandardMaterial({color:0x17191a,roughness:0.6});g.position.set(x,0.15,z);
  const caja=(p,a,b,c,m,X,Y,Z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(a,b,c),m);o.position.set(X,Y,Z);o.castShadow=o.receiveShadow=true;p.add(o);return o;};
  ASC.h=[-1,1].map(s=>{const p=new THREE.Group();caja(p,w/2-0.005,alto,0.035,ac,s*w/4,alto/2,-0.02);caja(p,0.012,alto,0.04,ne,s*0.008,alto/2,-0.02);g.add(p);return p;});
  // el número del piso, sobre la puerta: una pantallita ámbar chica, apagada mientras no hay corriente
  const c=mkCanvas(128,96),t=ASC.tex=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;ASC.c=c;caja(g,0.36,0.24,0.05,ne,0,alto+0.2,0.05);
  const n=new THREE.Mesh(new THREE.PlaneGeometry(0.3,0.19),new THREE.MeshBasicMaterial({map:t}));n.position.set(0,alto+0.2,0.08);g.add(n);
  // la tranca: dos tablones cruzados y un fierro en las hojas
  const m=ASC.tr=new THREE.Group(),ma=new THREE.MeshStandardMaterial({color:0x6d5236,roughness:0.95}),fi=new THREE.MeshStandardMaterial({color:0x4a5054,roughness:0.6,metalness:0.6});
  caja(m,w+0.5,0.16,0.045,ma,0,0.85,0.06).rotation.z=0.1;caja(m,w+0.4,0.15,0.045,ma,0,1.35,0.07).rotation.z=-0.14;caja(m,0.05,1.15,0.05,fi,0.03,1.05,0.11).rotation.z=0.06;g.add(m);
  LS.push(ASC.luz={x,y:2.2,z:ascQ.dentro,col:0xe2ecdf,k:0.75,in:true,off:true});ASC.cab=glow(0xe6f0e4,1.6,0.9,0.35);ASC.cab.position.set(0,alto-0.05,ascQ.dentro-z);g.add(ASC.cab);
  scene.add(g);
}
function ascNumero(n){ // -1: apagado
  if(ASC.n===n)return;ASC.n=n;const k=ASC.c.getContext("2d");k.fillStyle="#0a0705";k.fillRect(0,0,128,96);
  if(n>=0){k.fillStyle="#ffab4a";k.font="700 78px monospace";k.textAlign="center";k.textBaseline="middle";k.fillText(n||"PB",64,52,112);}ASC.tex.needsUpdate=true;
}
const ASC_Q=ascQ&&{x:ascQ.x,y:1.5,z:ascQ.z}; // de dónde suena
const ascGolpe=v=>{if(v<0.02)return;_noiseBurst(0.16,170,"lowpass",1.2,0.35*v,70);tone(92,48,0.17,"sine",0.22*v);};
// lo que pasó. Devuelve true si era del ascensor
function ascSuceso(e){
  const E=AVZ_.ascensor;
  if(e.t==="piso"){
    audEn(ASC_Q,60,v=>tone(880,874,0.7,"sine",0.05*v)); // la campanilla de cada piso
    if(e.n===MT.NF-1){radio(E.baja,E.baja,"#ff5060","RUBÉN");radio(E.altavoz,E.altavoz,"#ff5060","ALTAVOZ DE LA TORRE");} // rojo: pasan antes que lo que esté en la cola
    return true;
  }
  if(e.t==="abre"){audEn(ASC_Q,50,v=>{tone(880,874,0.4,"sine",0.07*v);audLuego(()=>tone(698,692,0.9,"sine",0.07*v),260);audLuego(()=>_noiseBurst(0.9,520,"bandpass",1.4,0.12*v,300),420);});
    ASC.espera=0.7;RADIO.cola=RADIO.cola.filter(m=>m.texto!==E.altavoz);radio(E.abre,E.abre,"#ff5060","RUBÉN");return true;}
  if(e.t==="tranca"){sfxEn("clang",ASC_Q,40);ASC.tiembla=1;ASC.golpes=[...E.golpes];RADIO.cola=RADIO.cola.filter(m=>m.texto!==E.altavoz);radio(E.tranca,E.tranca,"#ff5060","RUBÉN");return true;}
  if(e.t==="desenchufa"){const q=AVZ.a.escondites[e.id];if(q&&Math.hypot(q.x-st.x,q.z-st.z)<30&&Math.abs(q.y-st.y)<4){audEn(q,30,v=>tone(1050,120,1.3,"triangle",0.05*v));const t=AVZ_.despierta.dice;radio(t,t,"#ffcf8a","RUBÉN");}return true;}
  return false;
}
if(ascQ){
  // nadie se mete al hueco mientras baja, ni con los que venían adentro todavía en la puerta
  for(const u of USE)if(/PLANTA BAJA$/.test(u.txt)&&Math.hypot(u.x-ascQ.x,u.z-ascQ.z)<3)u.si=()=>avzAscPiso(AVZ.a)===null&&!enemies.some(e=>e.hp>0&&e.y<3&&Math.hypot(e.x-ascQ.x,e.z-ascQ.z)<4);
  const a=()=>AVZ.a,uso=(o,fn,si,txt)=>{const u={y:0.17,z:ascQ.z+0.9,x:ascQ.x,r:2.4,propia:true,mision:true,fn,si};Object.defineProperty(u,"txt",{get:txt});AVZ.usos.push(Object.assign(u,o));};
  uso({},()=>avzUsar("ascensor","puerta"),()=>avzAscPiso(a())>0&&!a().cargas.has(0),()=>"TRANCAR EL ASCENSOR · VIENE EN EL "+avzAscPiso(a()));
  uso({z:ascQ.dentro,r:1.5},()=>{const b=enMano(),L=b?darBotin(b,AVZ_.ascensor.da):[];if(!L.length){toast("NO TE CABE · DEJA ALGO EN LA MOCHILA (I)","#ffb347",true);return;}
    a().cabina=true;toast(L.join(" · ").toUpperCase(),"#9dffc9",true);sfx("recoge");avanzadasGuardar();},()=>a().asc==="abre"&&!a().cabina&&ASC.abre>0.9,()=>"REVISAR LA CABINA");
}
// un cuadro (lo llama updAvanzadas)
function updAscensor(dt){
  if(!ascQ)return;if(!ASC.g){if(Math.hypot(ascQ.x-st.x,ascQ.z-st.z)>90)return;ascArma();}
  const a=AVZ.a,on=AVZ.on&&escenas.current==="superficie"&&Math.hypot(ascQ.x-st.x,ascQ.z-st.z)<70&&st.y<9,k=avzAscPiso(a),va=a.asc==="abre";
  ASC.g.visible=on;ASC.luz.off=!on||ASC.abre<0.05;
  if(ASC.espera>0)ASC.espera-=dt;else ASC.abre=clamp(ASC.abre+(va?dt:-dt)/0.9,0,1);
  if(!on){ASC.golpes=null;return;} // si uno se va, al volver ya se rindieron
  if(k>0&&(ASC.zumba-=dt)<=0){ASC.zumba=0.45;const u=1.1-k/MT.NF;audEn(ASC_Q,26,v=>{v*=u;tone(58,61,0.5,"sawtooth",0.05*v);if(k<4)ascGolpe(0.35*v);});} // el motor, y los de adentro
  // recién trancado, los de adentro golpean la puerta: cada vez más espaciado y más débil, hasta que se rinden. Después no suena nada
  if(a.asc!=="tranca")ASC.golpes=null;
  else if(ASC.golpes?.length&&!paused&&(ASC.golpes[0]-=dt)<=0){ASC.golpes.shift();const u=0.45+0.55*ASC.golpes.length/AVZ_.ascensor.golpes.length;audEn(ASC_Q,20,v=>ascGolpe(v*u));ASC.tiembla=u;}
  ASC.tiembla=Math.max(0,ASC.tiembla-dt*1.6);const u=suave(ASC.abre),W=ascQ.w,s=ASC.tiembla*0.012*Math.sin(performance.now()/17);
  ASC.h.forEach((h,i)=>{h.scale.x=1-0.94*u;h.position.x=(i?1:-1)*W/2*0.94*u+s;});ASC.tr.visible=a.asc==="tranca";ASC.tr.position.z=s;
  ASC.cab.visible=ASC.abre>0.05;ascNumero(k!==null?k:a.asc?0:-1);
}
