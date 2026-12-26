/* Metrorunners · js/juego/caceria-horapunta-vista.js — la cacería de La Hora Punta en pantalla (reglas en caceria-horapunta.js): zapatos, boletos y mochilas en fila donde pasa; y su final: el estuche con la
   guitarra en la entrada del metro, las monedas que marcan el ritmo, su voz, las cuerdas y las luces del pecho que se le prenden de a una.
   La canción es la misma que tararea en «Último turno» (BTV_CANCION, conductor-boca-vista.js), entera. Atajos: ?mision=caceria-horapunta, -pelea, -guarida y -final.
   Solo navegador. Script clásico: va después de caceria-final-vista.js y de conductor-boca-vista.js; el orden de carga de index.html importa. */
"use strict";

/* ================= lo que deja donde pasa ================= */
// el cuero: secciones de talón a punta [x, medio ancho, alto]; la suela, la misma huella un poco más ancha
const CH_HORMA=[[-0.142,0.012,0.05],[-0.135,0.03,0.1],[-0.11,0.036,0.122],[-0.06,0.034,0.118],[-0.02,0.034,0.094],[0.03,0.04,0.07],[0.08,0.046,0.056],[0.12,0.042,0.05],[0.145,0.026,0.038],[0.153,0.006,0.022]];
const chZapato=()=>cjGeo("zapato",()=>{
  const n=14,P=[],I=[];CH_HORMA.forEach(([x,w,h],i)=>{for(let k=0;k<=n;k++){const a=k/n*Math.PI,c=Math.cos(a),y=Math.sin(a)**0.62;P.push(x,0.014+h*y,w*c*(1-0.3*y*y*(h>0.08?1:0.4)));}if(i)for(let k=0;k<n;k++){const a=(i-1)*(n+1)+k,b=a+n+1;I.push(a,a+1,b,b,a+1,b+1);}});
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g;
}),chSuela=()=>cjGeo("suela",()=>{const s=new THREE.Shape(),L=CH_HORMA.map(([x,w])=>new THREE.Vector2(x*1.03,w+0.005)),M=[...L].reverse().map(q=>new THREE.Vector2(q.x,-q.y));s.moveTo(L[0].x,L[0].y);s.splineThru(L.slice(1));s.lineTo(M[0].x,M[0].y);s.splineThru(M.slice(1));return new THREE.ExtrudeGeometry(s,{depth:0.018,bevelEnabled:false,curveSegments:10}).rotateX(-Math.PI/2);}),
  chHueco=()=>cjGeo("hueco",()=>new THREE.CircleGeometry(1,16).rotateX(-Math.PI/2).scale(0.044,1,0.019)),chNudo=()=>cjGeo("nudo",()=>new THREE.CylinderGeometry(0.0028,0.0028,0.046,5).rotateX(Math.PI/2));
function chUno(i){ // el cuero, la suela, la boca y los cordones
  const g=new THREE.Group(),pon=(geo,m,x,y,z,r=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.z=r;o.castShadow=o.receiveShadow=true;g.add(o);};
  pon(chZapato(),chCuero(i),0,0,0);pon(chSuela(),cjMat("suela"+i%2,{color:i%2?0x8d8577:0x17130f,roughness:0.9}),0,0,0);pon(chHueco(),cjMat("hueco",{color:0x050404,roughness:1}),-0.082,0.1405,0,0.03);
  if(i%5!==4)for(let k=0;k<4;k++)pon(chNudo(),cjMat("cordon",{color:0xb9b2a0,roughness:0.95}),-0.02+k*0.022,0.111-k*0.0105,0,0);return g;
}
const CH_CUERO=[0x2a211c,0x4d3324,0x26304a,0x6b6358,0x5b1f1f],chCuero=i=>cjMat("zapato"+i%5,{color:CH_CUERO[i%5],roughness:0.62,side:THREE.DoubleSide});
function chPar(g,x,z,giro,i,uno){ // un par bien puesto, o uno solo volcado
  for(const l of uno?[1]:[-1,1]){const o=chUno(i);o.position.set(x-Math.sin(giro)*l*0.075,groundYAt(x,z,0.6),z+Math.cos(giro)*l*0.075);o.rotation.set(0,-giro,0);if(uno){o.rotation.set(1.45,-giro,0);o.position.y+=0.05;}g.add(o);}
}
const chBoleto=()=>cjMat("boleto",(()=>{const c=mkCanvas(128,80),k=c.getContext("2d");k.fillStyle="#d8d2bd";k.fillRect(0,0,128,80);k.fillStyle="#2f5f8f";k.fillRect(0,0,128,24);k.fillStyle="#efe9d6";k.font="700 17px sans-serif";k.fillText("METRO",8,18);k.fillStyle="#3a3a36";k.font="700 13px sans-serif";k.fillText("1 VIAJE",8,46);k.fillRect(8,58,112,9);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return{map:t,roughness:0.9,side:THREE.DoubleSide};})());
function chBoletos(g,x,z,n,r,R){for(let i=0;i<n;i++){const a=R()*6.283,d=r*Math.sqrt(R()),X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d,o=new THREE.Mesh(cjGeo("boleto",()=>new THREE.PlaneGeometry(0.11,0.07).rotateX(-Math.PI/2)),chBoleto());o.position.set(X,groundYAt(X,Z,0.6)+0.015+R()*0.01,Z);o.rotation.set((R()-0.5)*0.25,R()*6,(R()-0.5)*0.25);o.receiveShadow=true;g.add(o);}}
function chMochila(g,x,z,giro,i){
  const m=cjMat("mochila"+i%3,{color:[0x2c3f57,0x5a2f2a,0x37432f][i%3],roughness:0.9}),o=new THREE.Group(),pon=(geo,x,y,z)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;o.add(q);return q;};
  pon(cjGeo("mochA",()=>cajaBisel(0.29,0.41,0.16,0.055)),0,0.205,0);pon(cjGeo("mochB",()=>cajaBisel(0.23,0.17,0.07,0.028)),0,0.12,0.1);pon(cjGeo("mochD",()=>cajaBisel(0.3,0.1,0.18,0.045)),0,0.375,0.008);
  const cie=new THREE.Mesh(cjGeo("cierre",()=>new THREE.BoxGeometry(0.19,0.006,0.004)),cjMat("cordon",{color:0xb9b2a0,roughness:0.95}));cie.position.set(0,0.185,0.137);o.add(cie);
  for(const l of [-1,1])pon(cjGeo("mochC",()=>new THREE.TorusGeometry(0.13,0.011,5,18,3.2).scale(1,1,2.6).rotateZ(-1.6).rotateY(Math.PI/2)),l*0.085,0.22,-0.075);pon(cjGeo("mochE",()=>new THREE.TorusGeometry(0.035,0.008,5,12,3.14)),0,0.42,-0.04);
  o.position.set(x,groundYAt(x,z,0.6),z);o.rotation.set(-0.12,giro,0.06*(i%3-1));g.add(o);
}
CAZV.horapunta={
  trae:async()=>{},toma:"papel",oye:v=>PES_SFX.multitud(v*1.3),
  dice:{huella1:"SON DE LOS QUE CARGA · SE LE VAN CAYENDO",huella2:"ESTÁN TIBIOS · PASÓ RECIÉN",huella3:"SE OYE UN TREN · VIENE",huye:"SE HUNDIÓ, HERIDA · SIGAN LA FILA DE ZAPATOS",guarida:"AHÍ ESTÁ",muere:"LA VIVI DESCANSA",vuelve:"SE LES FUE · QUEDA EN EL TABLERO"},
  huella([x,z,tipo]){
    const g=new THREE.Group(),R=aRand(Math.abs(x*7+z*13)|0),a=x+z;
    if(tipo===0){for(let i=0;i<9;i++){const b=i*2.4,d=0.25+0.32*Math.sqrt(i);chPar(g,x+Math.cos(b)*d,z+Math.sin(b)*d,R()*6,i,i%3===2);}chBoletos(g,x,z,26,2,R);}
    else if(tipo===1){for(let i=0;i<6;i++){const d=(i-2.5)*0.75;chMochila(g,x+Math.cos(a)*d,z+Math.sin(a)*d,-a,i);chPar(g,x+Math.cos(a)*d-Math.sin(a)*0.55,z+Math.sin(a)*d+Math.cos(a)*0.55,a+Math.PI/2,i+1);}chBoletos(g,x,z,12,2.2,R);}
    else{g.add(cjPiso(cjGrieta(),x,z,2.4,a));for(let i=0;i<7;i++){const b=i*0.9+x;chPar(g,x+Math.cos(b)*1.9,z+Math.sin(b)*1.9,b+Math.PI,i,i===3);}chBoletos(g,x,z,18,2.4,R);}
    return g;
  },
  rastro(p,L){ // todos miran hacia donde ella se fue
    const g=new THREE.Group(),R=aRand(57+p.g),n=L.length-1;g.add(cjPiso(cjGrieta(),...L[0],3.2,1),cjPiso(cjGrieta(),...L[n],3.2,2));let q=0;
    for(let i=0;i<n;i++){const [x,z]=L[i],[u,v]=L[i+1],d=Math.hypot(u-x,v-z),a=Math.atan2(v-z,u-x);for(let s=1;s<d;s+=2.6,q++){const o=0.25*Math.sin(q*1.9);chPar(g,x+Math.cos(a)*s-Math.sin(a)*o,z+Math.sin(a)*s+Math.cos(a)*o,a,q,q%7===5);if(q%5===2)chBoletos(g,x+Math.cos(a)*s,z+Math.sin(a)*s,4,0.8,R);if(q%9===4)chMochila(g,x+Math.cos(a)*s+0.6,z+Math.sin(a)*s,R()*6,q);}}
    return g;
  }
};

/* ================= sonido ================= */
// una cuerda pulsada (Karplus-Strong), calculada una vez por nota
const CH_CU={},chCuerda=(f,v)=>{
  if(!AC||AUD_MUTED||v<0.01)return;
  let b=CH_CU[f];if(!b){const sr=AC.sampleRate,n=sr*2.6|0,N=Math.round(sr/f),D=new Float32Array(n),R=aRand(Math.round(f)),L=new Float32Array(N);let u=0;for(let i=0;i<N;i++)L[i]=u=0.45*u+0.55*(R()*2-1);
    for(let i=0;i<n;i++){const k=i%N,x=L[k];L[k]=(x*0.52+L[(k+1)%N]*0.48)*0.9975;D[i]=x*Math.min(1,(n-i)/4000);}b=CH_CU[f]=AC.createBuffer(1,n,sr);b.copyToChannel(D,0);}
  const s=AC.createBufferSource(),c=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;c.type="peaking";c.frequency.value=210;c.Q.value=1.1;c.gain.value=7;g.gain.value=0.5*v;s.connect(c);c.connect(g);g.connect(audSale());s.start();
};
// a boca cerrada, con todos los que lleva adentro un poco atrás
const chVoz=(f,d,v)=>{
  if(!AC||AUD_MUTED||v<0.01)return;const t=AC.currentTime,g=AC.createGain(),l=AC.createBiquadFilter();l.type="lowpass";l.frequency.value=950;l.Q.value=2;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(0.075*v,t+0.09);g.gain.setValueAtTime(0.075*v,t+d*0.8);g.gain.linearRampToValueAtTime(0,t+d+0.18);l.connect(g);g.connect(audSale());
  for(const [m,q,tipo,o] of [[1,0,"triangle",1],[1,0.03,"sawtooth",0.16],[0.5,0.07,"sine",0.7],[1.006,0.1,"triangle",0.35],[0.4985,0.13,"triangle",0.3]]){const s=AC.createOscillator(),h=AC.createGain(),b=AC.createOscillator(),bg=AC.createGain();s.type=tipo;s.frequency.setValueAtTime(f*m*0.97,t+q);s.frequency.linearRampToValueAtTime(f*m,t+q+0.08);b.frequency.value=5.1+q*4;bg.gain.value=f*m*0.007;b.connect(bg);bg.connect(s.frequency);h.gain.value=o;s.connect(h);h.connect(l);s.start(t+q);b.start(t+q);s.stop(t+d+0.25);b.stop(t+d+0.25);}
};
const chVol=(x,z,k=60)=>clamp(1.2-Math.hypot(st.x-x,st.z-z)/k,0,1);
// la frase n; quien: "ella", "cuerda" o las dos
function chFrase(n,v,cuerda,voz){const f=CFN.horapunta.frases[n],N=CFN.horapunta.notas[n];f.forEach((s,i)=>audLuego(()=>{const d=Math.min(0.75,(f[i+1]??s+0.8)-s);if(voz)chVoz(N[i],d,v);if(cuerda){chCuerda(N[i],v);if(i===0||s>0.8)chCuerda(N[i]/2,v*0.6);}CH.mon=[n,i,CFV.t];},s*1000));}
const CH={mon:null,i:0,t0:0,ult:0}; // mon: la moneda que brilla · i, t0: cuántas notas llevo tocadas y cuándo partí

/* ================= la guitarra ================= */
function chGuitarra(){ // boca en el origen, mástil hacia -x, tapa hacia -z
  const g=new THREE.Group(),ta=cjMat("guitTapa",{color:0xc08a4a,roughness:0.42}),la=cjMat("guitLado",{color:0x5a2c17,roughness:0.4}),ne=cjMat("guitMastil",{color:0x2a1a12,roughness:0.5}),hu=cjMat("guitHueso",{color:0xe6dcc0,roughness:0.5}),B=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o;};
  const s=new THREE.Shape(),P=[[0.31,0],[0.3,0.12],[0.2,0.19],[0.08,0.165],[0.0,0.125],[-0.08,0.128],[-0.15,0.11],[-0.175,0.04],[-0.175,0]].map(q=>new THREE.Vector2(...q)),Q=P.slice(1,-1).reverse().map(q=>new THREE.Vector2(q.x,-q.y));s.moveTo(P[0].x,P[0].y);s.splineThru(P.slice(1));s.splineThru([...Q,P[0]]);
  const cuerpo=new THREE.ExtrudeGeometry(s,{depth:0.085,bevelEnabled:true,bevelThickness:0.004,bevelSize:0.004,bevelSegments:2,curveSegments:28});B(cuerpo,la,0,0,0);B(new THREE.ShapeGeometry(s,28).rotateY(Math.PI),ta,0,0,-0.006).scale.x=-1;
  B(new THREE.CircleGeometry(0.047,24).rotateY(Math.PI),cjMat("guitBoca",{color:0x0a0705,roughness:1}),0,0,-0.008);B(new THREE.TorusGeometry(0.054,0.004,6,28),ne,0,0,-0.008);
  B(new THREE.BoxGeometry(0.44,0.05,0.02),ne,-0.29,0,-0.012);B(new THREE.BoxGeometry(0.36,0.044,0.022),la,-0.35,0,0.006);B(new THREE.BoxGeometry(0.15,0.066,0.016),la,-0.58,0,0.004).rotation.y=0.16;for(let i=0;i<9;i++)B(new THREE.BoxGeometry(0.003,0.05,0.003),hu,-0.1-0.044*i*(1-i*0.012),0,-0.023);
  for(let i=0;i<6;i++){B(new THREE.CylinderGeometry(0.0011,0.0011,0.69,4).rotateZ(Math.PI/2),hu,-0.155,(i-2.5)*0.0078,-0.027).castShadow=false;B(new THREE.CylinderGeometry(0.007,0.007,0.02,8),hu,-0.545-0.032*(i%3),(i<3?-1:1)*0.042,0.006);}
  B(new THREE.BoxGeometry(0.018,0.16,0.012),ne,0.19,0,-0.012);
  const c=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.3,0,0.05],[0.24,0.3,0.12],[-0.1,0.42,0.16],[-0.3,0.2,0.09],[-0.36,0.03,0.03]].map(q=>new THREE.Vector3(...q))),24,0.008,5),cjMat("correaG",{color:0x3a4f6a,roughness:0.9}));c.visible=false;g.add(c);g.userData.correa=c;return g;
}

/* ================= su final ================= */
CFV_DE.horapunta={
  arma(g){
    const ne=cjMat("estuche",{color:0x15161a,roughness:0.7}),fo=cjMat("felpa",{color:0x5c1626,roughness:1}),fi=cjFierro(),B=(geo,m,x,y,z,p=g)=>cfvPon(p,geo,m,x,y,z);
    // el estuche abierto, con la tapa parada hacia ella
    const E=new THREE.Group();E.position.set(0.55,0,0);g.add(E);const caja=(w,q)=>{B(new THREE.BoxGeometry(0.46,0.02,1.16),ne,0,0.01,0,q);for(const l of [-1,1]){B(new THREE.BoxGeometry(0.46,w,0.02),ne,0,w/2,l*0.57,q);B(new THREE.BoxGeometry(0.02,w,1.16),ne,l*0.22,w/2,0,q);}B(new THREE.BoxGeometry(0.42,0.012,1.12),fo,0,0.028,0,q);};
    caja(0.13,E);const T=new THREE.Group();T.position.set(0.23,0.13,0);T.rotation.z=-1.25;const T2=new THREE.Group();T2.position.x=0.23;T.add(T2);caja(0.05,T2);E.add(T);
    const gui=chGuitarra();gui.position.set(0.02,0.12,-0.02);gui.rotation.set(Math.PI/2,0,Math.PI/2);E.add(gui);
    // las monedas de la frase, una por nota, en el borde de adelante; más las que le tiraron
    const oro=()=>new THREE.MeshStandardMaterial({color:0xc9a24a,roughness:0.3,metalness:0.9,emissive:0xffc46a,emissiveIntensity:0}),geo=new THREE.CylinderGeometry(0.045,0.045,0.008,20),mon=[0,1,2,3,4].map(()=>{const m=oro(),o=B(geo,m,-0.1,0.012,0),h=cfvBrillo(0xffc46a,0.42,0);h.position.y=0.06;o.add(h);return{o,m,h,w:0};});
    const R=aRand(77),pl=cjMat("moneda",{color:0xa9a69a,roughness:0.35,metalness:0.9});for(let i=0;i<22;i++){const o=B(cjGeo("monedita",()=>new THREE.CylinderGeometry(0.014,0.014,0.003,12)),pl,0.4+R()*0.3,0.04+R()*0.012,(R()-0.5)*0.9);o.rotation.set((R()-0.5)*0.4,0,(R()-0.5)*0.4);}
    // el parlante a pilas, el piso plegable y el cartel
    B(new THREE.BoxGeometry(0.3,0.42,0.36),ne,0.15,0.22,1.25);const re=B(new THREE.CircleGeometry(0.13,24),cjMat("rejaP",{color:0x3a3c40,roughness:0.6,metalness:0.5}),-0.005,0.2,1.25);re.rotation.y=-Math.PI/2;const pi=cfvBrillo(0xff5a3a,0.12,0.8);pi.position.set(-0.02,0.39,1.13);g.add(pi);
    B(new THREE.CylinderGeometry(0.19,0.19,0.035,20),cjMat("asiento",{color:0x6e2f2a,roughness:0.8}),0.1,0.46,-1.2);for(const [a,b] of [[-0.12,0.35],[0.12,-0.35]]){const p=B(new THREE.CylinderGeometry(0.012,0.012,0.56,8),fi,0.1+a,0.23,-1.2);p.rotation.z=b;const q=p.clone();p.position.z-=0.1;q.position.z+=0.1;g.add(q);}
    const c=cfvLetras(["LA VIVI","CANCIONES A LA GORRA"],0.92,0.4,"#2a2320","#b89a6c");c.position.set(-0.02,0.3,-0.0);c.rotation.set(0,-Math.PI/2,0);const cg=new THREE.Group();cg.position.set(0.95,0,1.02);cg.rotation.z=-0.2;cg.rotation.y=-0.35;cg.add(c);g.add(cg);
    const charco=[0,1,2,3].map(i=>cfvCharco(g,[0.6,-0.6,1.2,-0.2][i],[0,1.8,-2.2,-0.4][i],[2.4,2.8,3.2,5][i],0xffb060));
    return{E,gui,mon,charco,w:[0,0,0,0],n:0};
  },
  quita(o){o.gui.parent?.remove(o.gui);},
  pinta(o,ci,dt,e){
    const C=CFN.horapunta;if(ci)o.n=Math.max(o.n,ci.n);const n=Math.min(o.n,3),f=C.frases[n],t=CFV.t,M=CH.mon;
    o.mon.forEach((q,i)=>{const ve=i<f.length&&CFV.vk===1;q.o.visible=ve;q.o.position.z=-0.62+f[Math.min(i,f.length-1)]*0.6;const va=M&&M[0]===n&&M[1]===i&&t-M[2]<0.28?1:i<CH.i?0.45:0;q.w+=(va-q.w)*(1-Math.exp(-(va>q.w?30:7)*dt));q.m.emissiveIntensity=1.8*q.w;q.h.material.opacity=0.8*q.w;});
    o.charco.forEach((c,i)=>{const va=i<o.n?1:0;o.w[i]+=(va-o.w[i])*(1-Math.exp(-1.6*dt));c.material.opacity=o.w[i]*(0.24+0.03*Math.sin(t*1.7+i));});
    if(CH.i&&t-CH.ult>2.4)CH.i=0;
    // la guitarra: en las manos del que toca, o en su estuche
    let K=null;if(ci&&CAZ.p.fase===CAZ_F.final)for(const id of ci.at.keys()){K=id===0||id===cfvYo()?CUERPO:otros.get(id)?.K;if(K)break;}
    const en=K&&K.chest||o.E;if(o.gui.parent!==en){en.add(o.gui);const m=en!==o.E;o.gui.userData.correa.visible=m;if(m){o.gui.position.set(0.05,-0.03,-0.175);o.gui.rotation.set(0.1,0.1,-0.34);}else{o.gui.position.set(0.02,0.12,-0.02);o.gui.rotation.set(Math.PI/2,0,Math.PI/2);}}
  },
  postura(s,u){const k=CFV.vk===2?Math.abs(Math.sin(u*2.4)):Math.max(0,1-(CFV.t-CH.ult)*4);return{spRX:-0.06,chRX:-0.05,hdRX:-0.3,hdRZ:0.08*Math.sin(u*0.8),shLX:0.72,shLZ:0.34,elL:1.35,shRX:0.42+0.05*k,shRZ:0.16,elR:1.5+0.22*k,thLX:0.18,knL:0.2};},
  mira:si=>cfinPunto(si,6),
  uso:ci=>{if(CFV.vk!==1)return null;const {f,canta,u}=cfhFrase(ci,CFN.horapunta);return u<canta-0.2?"ESCUCHA LA FRASE · "+(ci.n+1)+" DE 4":"TOCAR LA FRASE · "+f.map((_,i)=>i<CH.i?"●":"○").join(" ");},
  toca(ci){ // la nota suena aquí mismo; la regla decide si iba a tiempo
    const C=CFN.horapunta,{f,canta,u}=cfhFrase(ci,C);if(u<canta-0.3){toast("ESPERA A QUE TERMINE LA FRASE","#ffb347");return;}
    if(CH.i>=f.length||CFV.t-CH.ult>2.2)CH.i=0;if(!CH.i)CH.t0=CFV.t;const i=CH.i++,d=i?+(CFV.t-CH.t0).toFixed(3):0;CH.ult=CFV.t;chCuerda(C.notas[ci.n][i],1);CH.mon=[ci.n,i,CFV.t];cfvHace("toca",d);
  },
  suceso(e,mio,nom,si){
    const v=chVol(si.x,si.z);
    switch(e.que){
      case"cede":toast("YA NO PELEA · SE HUNDE","#ffe2a8",true);break;
      case"boca":toast("LA MÚSICA VIENE DE LA ENTRADA DEL METRO","#ffe2a8",true);CH.i=0;break;
      case"canta":CH.i=0;chFrase(e.n,v,false,true);break;
      case"oye":if(!CFV.dijo){CFV.dijo=1;toast("TÓCALE LO MISMO, CON EL MISMO RITMO","#ffe2a8",true);}break;
      case"calla":if(mio&&enRed)toast("ESPERA A QUE TERMINE LA FRASE","#ffb347");break;
      case"desafina":if(mio)CH.i=0;audLuego(()=>{chCuerda(233,v*0.7);chCuerda(247,v*0.7);},90);if(mio)toast("ESE NO ERA EL RITMO · ESCÚCHALA DE NUEVO","#ffb347",true);break;
      case"nota":if(!mio)chCuerda(CFN.horapunta.notas[e.n][e.i],v);break;
      case"frase":case"cancion":CH.i=0;if(!mio)chCuerda(CFN.horapunta.notas[e.n-1][e.i],v);btvTimbre(v*0.7,3);audLuego(()=>PES_SFX.multitud(v*1.2),500);
        toast(["","SE BAJARON LOS DEL PRIMER CARRO","SE BAJARON LOS DEL SEGUNDO CARRO","SE BAJARON LOS DEL TERCER CARRO","NO QUEDA NADIE ARRIBA · AHORA, ENTERA"][e.n],"#ffe2a8",true);
        if(e.que==="cancion"){let s=1.3;for(let q=0;q<4;q++){audLuego(()=>chFrase(q,v,true,true),s*1000);s+=CFN.horapunta.frases[q].at(-1)+0.55;}}break;
    }
  }
};

/* ---- su cuerpo ---- canta: agachada sobre la guitarra, con las manos a los lados · suena: se endereza, se mece, y al final baja la cabeza */
{const f=PES_POSE.horapunta;PES_POSE.horapunta=(e,a,m,g,t,u,k,fz)=>{
  f(e,a,m,g,t,u,k,fz);if(a.acc!=="canta"&&a.acc!=="suena")return;
  const su=a.acc==="suena",s=su?1:_ps(u/2.4),q=su?_ps(u/2.6)*(1-_ps((u-9.2)/2.4)):0,b=Math.sin(t*3.74)*(su?1:0.55),dobla=(v,w=v)=>{for(const d of ["tr0","tr1","tr2","tr3"])g(d,v,0,b*0.012);g("cr1",w);g("cr2",w,0,b*0.05);};
  dobla((-0.15+0.13*q)*s,(-0.2+0.24*q)*s);m.o[2]-=1.2*s*(1-q);m.o[1]-=(2+0.12*Math.sin(t*1.87))*s*(1-0.7*q);g("puL",0,1.5*s);g("puR",0,-1.5*s);
  const x=lerp(4,4.9,q),y=lerp(0.7,2.9+0.5*b,q),z=lerp(-5.2,-3.4,q);m.man[0]=[s,-x,y,z];m.man[1]=[s,x,y+(q?-b:0),z];m.rap=4;
};
const fo=PES_FORMA.horapunta;PES_FORMA.horapunta=(a,m,h,c,e)=>{
  const fin=a.acc==="canta"||a.acc==="suena"||a.acc==="sale"&&!(a.x[1]&7);if(fin)m.yaL=0;fo(a,m,h,c,e);if(!fin||!m.bri)return; // aquí no se le rompen: se le habían apagado
  for(let i=0;i<3;i++){const v=!!(a.x[1]&1<<i);m.bri[i].material.color.setHex(0xffe0a6);if(v){m.bri[i].material.opacity=0.85+0.12*Math.sin(performance.now()/420+i);m.bri[i].scale.setScalar(2.4);}}
};}
PES_SON.horapunta.canta=[["fierros",0.7]];
