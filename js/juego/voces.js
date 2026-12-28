/* Metrorunners · js/juego/voces.js — la voz de la gente: suena la grabación de cada frase, desde quien la dice o por la radio, y se sabe cómo lleva la boca en cada momento.
   Todo parte de la ventanita (radio.js): radioAbrir avisa a vozParte(m), y updRadio llama a updVoces(). La cinemática usa vozCine().
   Las grabaciones viven en modelos/voces/ y NO van al repositorio, que es público: se rehacen con tools/voces/. Si faltan, el juego sigue con el texto y la boca se mueve igual.
   vozSuena(): ¿hay alguien hablando con voz? (para bajar lo demás) · la boca llega a cada cuerpo en K.habla {a: abertura, r: labios, g: golpe de voz, w: cuánto habla}, que leen piel-ojos.js y habla.js.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const VOZ_ALFA="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_",VOZ_={get C(){return CONFIG.habla;}};
const VOZ={hay:null,crudo:{},listo:{},orden:[],va:null,antes:0,ultimo:null,curva:null};
// la misma cuenta que clave() de tools/voces/arma.py: sin las palabras que no tienen minúsculas (teclas, horas, PM-01), sin tildes ni signos
function vozClave(t){
  const s=t.split(/\s+/).filter(p=>/[a-záéíóúñü]/.test(p)).join("").toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g,"");let h=2166136261;
  for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;
  return h.toString(16).padStart(8,"0");
}
const vozDe=t=>VOZ_T[vozClave(t)]||null;
const vozSuena=()=>!!(VOZ.va&&VOZ.va.src);

/* ---- el archivo ---- un solo paquete con todas (3 MB): [largo del índice, 4 bytes][índice {id:[desde, largo]}][los .opus seguidos]. Cada una se abre cuando toca decirla */
function vozTrae(){
  if(VOZ.hay)return;VOZ.hay=new Set();if(!VOZ_.C.voz||!/^http/.test(location.protocol))return;
  setInterval(vozVigila,150);
  fetch("modelos/voces/voces.bin").then(r=>r.ok?r.arrayBuffer():null).then(b=>{
    if(!b)return;const n=new DataView(b).getUint32(0,true),I=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));
    for(const id in I){VOZ.crudo[id]=[b,4+n+I[id][0],I[id][1]];VOZ.hay.add(id);}
  }).catch(e=>console.warn("voces: "+e.message));
}
function vozAbre(id){
  if(!VOZ.listo[id]){VOZ.listo[id]=Promise.resolve(VOZ.crudo[id]).then(([b,a,n])=>AC.decodeAudioData(b.slice(a,a+n)));VOZ.orden.push(id);if(VOZ.orden.length>VOZ_.C.guarda)delete VOZ.listo[VOZ.orden.shift()];}
  return VOZ.listo[id];
}

/* ---- quién habla y desde dónde ---- */
const VOZ_V=new THREE.Vector3();
// el cuerpo de quien habla, si está aquí mismo: {o, K} o {ruben}. null: habla por radio, o no se ve
function vozCuerpo(quien){
  if(quien==="RUBÉN")return rubenAqui()&&RUBEN.raiz?{o:"ruben",ruben:true}:null;
  if(quien===HER_NOMBRE)return HERV.K&&HERV.K.player.visible?{o:"hernan",K:HERV.K}:null;
  const o=Object.keys(OFI_).find(k=>OFI_[k].nombre.toUpperCase()===quien);if(!o){const v=vecinoDe(quien);return v&&{o:v.id,K:v.K};}
  const v=enMetro(players[0])?OFIV[o]:RESCV.c[o];return v&&v.K&&v.K.player.visible&&Math.hypot(v.s.x-st.x,v.s.z-st.z)<40?{o,K:v.K}:null;
}
function vozDonde(c){return c.ruben?RUBEN.raiz.getWorldPosition(VOZ_V):c.K.player.getWorldPosition(VOZ_V);}

/* ---- suena ---- */
function vozParte(m){vozCorta();if(!m)return;vozTrae();const e=vozDe(m.texto);
  if(m.cine)vozGritoFin(m.quien);const c=m.cine?vozRunner(m.quien):vozCuerpo(m.quien);if(!e&&!c)return; // un aviso de la radio, o alguien que no se ve y no tiene voz
  const va=VOZ.va={e,c,texto:m.texto,quien:m.quien,t:0,dura:e?e[1]:m.texto.length/VOZ_.C.letras,src:null,pide:false,med:0};
  if(e)vozToca(va);
}
// lo que se dice en la cinemática, que no pasa por la ventanita: "RUBÉN: «...»" por la radio de Elisa; los cinco runners, desde donde están. Sin nombre es Elisa
function vozCine(f){if(!f)return;const m=/^([A-ZÁÉÍÓÚÑ]+): «(.+)»$/.exec(f),quien=m?m[1]:"ELISA";vozParte({texto:m?m[2]:f,quien,cine:quien!=="RUBÉN"});}
// el cuerpo de un runner de la cinemática. cine: se oye desde la cámara y solo mueve la boca, porque las manos las lleva la escena
function vozRunner(quien){const G=INT.g,i=introElenco().cuatro.findIndex(v=>INT_RUNNER[v][0]===quien),c=G&&(i<0?G.el:G["cua"+i]);return c?{o:"runner",K:c.K,cine:true}:null;}
// un grito suelto de la cinemática: no corta a los demás, solo lo que él mismo venía diciendo. n: cuál de los suyos ("manuel grito1", tools/voces/guion.js)
const VOZ_GRITOS=new Set();
function vozGrito(quien,n){
  const texto=quien.toLowerCase()+" grito"+n,e=vozDe(texto),c=vozRunner(quien);vozTrae();if(!e||!c||!AC||!AUD_MASTER||!VOZ_.C.voz||!VOZ.hay.has(e[0]))return;
  if(VOZ.va?.quien===quien)vozCorta();vozGritoFin(quien);const va={e,c,texto,quien,t:0,dura:e[1],src:null,med:0};VOZ_GRITOS.add(va);
  vozAbre(e[0]).then(b=>{if(VOZ_GRITOS.has(va))vozConecta(va,b);}).catch(()=>VOZ_GRITOS.delete(va));
}
function vozGritoFin(quien){for(const va of VOZ_GRITOS)if(!quien||va.quien===quien){vozCalla(va);const H=va.c.K.habla;if(H)H.a=H.r=0;VOZ_GRITOS.delete(va);}}
function updGritos(dt){
  for(const va of VOZ_GRITOS){if(!va.src&&!va.t)continue;va.t+=dt;if(va.t>=va.dura){vozGritoFin(va.quien);continue;}
    if(va.src)vozLugar(va);const H=va.c.K.habla||(va.c.K.habla={a:0,r:0,g:0,w:0,t:0}),[a,r]=vozBoca(va),k=1-Math.exp(-45*dt);H.a+=(a-H.a)*k;H.r+=(r-H.r)*k;}
}
// s que la ventanita espera a la voz; 0 si no suena
const vozDura=m=>{const v=VOZ.va;return v&&v.e&&v.texto===m.texto&&(v.src||v.pide)?v.dura+VOZ_.C.cola:0;};
const vozFalta=()=>vozSuena()?Math.max(0,VOZ.va.dura-VOZ.va.t):0; // s que le quedan al que está hablando
function vozToca(va){
  if(!AC||!AUD_MASTER||!VOZ_.C.voz||!VOZ.hay.has(va.e[0]))return;
  va.pide=true;vozAbre(va.e[0]).then(b=>{va.pide=false;if(VOZ.va!==va||va.t>=b.duration-0.1)return;vozConecta(va,b);}).catch(()=>{va.pide=false;});
}
function vozConecta(va,b){
  const C=VOZ_.C,R=C.radio,s=AC.createBufferSource(),g=AC.createGain(),N=[g];s.buffer=b;let u=s;const une=n=>{u.connect(n);N.push(u=n);return n;},filtro=(tipo,f,q)=>{const n=AC.createBiquadFilter();n.type=tipo;n.frequency.value=f;n.Q.value=q;return une(n);};
  if(va.c){va.lp=filtro("lowpass",18000,0.4);if(AC.createStereoPanner)va.pan=une(AC.createStereoPanner());}
  else{
    filtro("highpass",R.hp,0.8);filtro("highpass",R.hp,0.6);const w=AC.createWaveShaper();if(!VOZ.curva){VOZ.curva=new Float32Array(257);for(let i=0;i<257;i++){const x=i/128-1;VOZ.curva[i]=Math.tanh(x*R.sucia)/Math.tanh(R.sucia);}}w.curve=VOZ.curva;une(w);
    filtro("peaking",1500,0.8).gain.value=5;filtro("lowpass",R.lp,0.9);
    if(AUD_NOISE){const r=AC.createBufferSource(),q=AC.createGain(),h=AC.createBiquadFilter();r.buffer=AUD_NOISE;r.loop=true;h.type="bandpass";h.frequency.value=1900;h.Q.value=0.5;q.gain.value=R.ruido;r.connect(h);h.connect(q);q.connect(g);r.start();va.ruido=r;N.push(q,h);}
  }
  u.connect(g);g.connect(INT.sordoV&&INT.sordo?INT.sordoV:AUD_MASTER);if(va.c){const q=AC.createGain();q.gain.value=C.eco;g.connect(q);q.connect(ecoEntra());ecoPone();N.push(q);} // en persona, con el eco del lugar
  va.g=g;va.src=s;va.nodos=N;vozLugar(va,true);
  s.start(0,Math.max(0,va.t));va.t0=AC.currentTime-va.t;s.onended=()=>{if(va.src===s)vozCalla(va);};
  if(typeof audBaja==="function")audBaja(C.fondo,Math.max(0.2,va.dura-va.t));
}
// volumen, lado y opacidad según dónde está quien habla
function vozLugar(va,ya){
  const C=VOZ_.C,t=AC.currentTime,pon=(p,v)=>ya?p.setValueAtTime(v,t):p.setTargetAtTime(v,t,0.05);
  if(!va.c){pon(va.g.gain,C.radio.vol);return;}
  const p=vozDonde(va.c),E=camera.matrixWorld.elements,ci=va.c.cine,dx=p.x-(ci?E[12]:st.x),dz=p.z-(ci?E[14]:st.z),d=Math.hypot(dx,dz),k=clamp((d-0.4)/2,0,1),s=Math.sin(cam.yaw),q=Math.cos(cam.yaw),lado=d<0.01?0:ci?(dx*E[0]+dz*E[2])/d:(dx*q-dz*s)/d;
  pon(va.g.gain,C.vol*Math.max(ci?C.cine.piso:C.piso,Math.min(1,C.cerca/Math.max(d,0.1))));pon(va.lp.frequency,Math.max(2400,18000*Math.exp(-Math.max(0,d-C.cerca)/16)));if(va.pan)pon(va.pan.pan,lado*k*0.7);
}
function vozCalla(va){
  const s=va.src;if(!s)return;va.src=null;const t=AC.currentTime,g=va.g;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,0.025);
  setTimeout(()=>{for(const n of [s,va.ruido])if(n){try{n.stop();}catch(e){}n.disconnect();}for(const n of va.nodos)n.disconnect();},160);
}
function vozCorta(){const v=VOZ.va;if(!v)return;vozCalla(v);VOZ.va=null;if(v.src||v.t<v.dura-0.3){if(typeof audBaja==="function"&&AC)audBaja(1,0.01);}}

/* ---- cada cuadro ---- */
function vozBoca(va){ // {a, r} en este instante
  const e=va.e;
  if(e){const x=va.t/0.04,i=Math.floor(x),f=x-i,A=VOZ_ALFA.indexOf(e[2][i]),B=VOZ_ALFA.indexOf(e[2][i+1]);if(A<0)return[0,0];const b=B<0?0:B;return[lerp(A>>3,b>>3,f)/7,lerp(A&7,b&7,f)/3.5-1];}
  // sin grabación: la va leyendo. Cada vocal abre a su manera, las consonantes cierran y los puntos la dejan callada
  const c=(va.texto[Math.floor(va.t*VOZ_.C.letras)]||" ").toLowerCase().normalize("NFD")[0],V={a:[0.8,0],e:[0.5,-0.6],i:[0.25,-0.9],o:[0.55,0.8],u:[0.25,1]}[c];
  return V||(/[bmp]/.test(c)?[0,0]:/[a-z]/.test(c)?[0.18,-0.1]:[0,0]);
}
function updVoces(){
  const ahora=performance.now()/1000,dt=Math.min(0.25,ahora-VOZ.antes),va=VOZ.va;VOZ.antes=ahora;
  let K=null;updGritos(dt);
  if(va){
    va.t+=dt;
    if(va.src){const real=AC.currentTime-va.t0;if(AC.state==="running"&&Math.abs(real-va.t)>0.12)va.t=real;vozLugar(va);}
    else if(va.pausa&&va.t<va.dura-0.3){va.pausa=false;vozToca(va);} // vuelve de la pausa: sigue donde iba
    const c=va.c;
    if(c){const H=c.ruben?(RUBEN.habla||(RUBEN.habla={a:0,r:0,g:0,w:0,t:0})):(c.K.habla||(c.K.habla={a:0,r:0,g:0,w:0,t:0})),[a,r]=va.t<va.dura?vozBoca(va):[0,0],k=1-Math.exp(-(va.e?45:22)*dt);
      H.a+=(a-H.a)*k;H.r+=(r-H.r)*k;va.med+=(a-va.med)*(1-Math.exp(-2.5*dt));H.g+=(Math.max(0,a-va.med)*1.6-H.g)*(1-Math.exp(-14*dt));H.va=va.t<va.dura;H.t=va.t;H.o=c.o;H.texto=va.texto;H.dura=va.dura;K=H;}
  }
  if(VOZ.ultimo&&VOZ.ultimo!==K)VOZ.cierra=(VOZ.cierra||new Set()).add(VOZ.ultimo);
  if(K)VOZ.cierra?.delete(K);VOZ.ultimo=K;
  // los que dejaron de hablar cierran la boca y bajan las manos de a poco
  for(const H of VOZ.cierra||[]){const k=Math.exp(-12*dt);H.va=false;H.a*=k;H.r*=k;H.g*=k;H.w=Math.max(0,H.w-dt/0.6);if(H.w<=0&&H.a<0.004){H.a=0;VOZ.cierra.delete(H);}}
  if(K&&!va?.c?.cine)K.w=clamp(K.w+(K.va?dt/0.35:-dt/0.6),0,1);
}
// en pausa nadie llama a updVoces: la voz se calla y después retoma donde iba (lo revisa un reloj aparte, que parte con la primera frase)
function vozVigila(){if(VOZ_GRITOS.size&&performance.now()/1000-VOZ.antes>0.35)vozGritoFin();const v=VOZ.va;if(v&&v.src&&performance.now()/1000-VOZ.antes>0.35){v.t=AC.currentTime-v.t0;vozCalla(v);v.pausa=true;}}
