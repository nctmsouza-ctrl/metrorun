/* Metrorunners · js/juego/recibe-vista.js — quién te espera al volver: uno de los que viven en PM-01 (OFI_) está en la compuerta, al lado de un farol, te dice algo de cómo llegaste
   y después se va caminando a su puesto. Dónde se para, su camino y sus frases, en CONFIG.volver.recibe. Cada pantalla ve su propia vuelta, como con la mirada (oficioDonde).
   Solo navegador. Script clásico: va después de racha-vista.js. */
"use strict";
const RCB_=CONFIG.volver.recibe;
const RCA={luces:[],farol:null,k:1,vec:null,mesa:null,trajo:false,lata:null}; // las luces pintadas de la entrada: [malla, su color], cuánto queda de las tibias y qué vecino salió a esperarte (recibe-animo.js)
const RECV={}; // quién espera -> {va, i, t, x, z, dice, saluda} · va: s que le quedan ahí · i: tramo del camino · t: última hora vista, en s · dice: lo que falta decir · saluda: s hasta levantar la mano · g, sonrie: con qué gesto y cuánto sonríe (si vienes de morir, nadie celebra)
const RES_=CONFIG.volver.reservas,RESV={}; // lo guardado que se ve en el alijo, por mueble
const datoPremio=()=>datoPara()?.t||backpack.items[Object.keys(datoDe(ciclo.alijo).da)[0]].name; // lo que pide la gente o, si no falta nada, la primera cosa del dato
const datoMetros=q=>Math.round(Math.hypot(q.x-RESC_PM.x,q.z-RESC_PM.z)/10)*10; // desde PM-01
// cambia solo cuando no se está mirando: nada aparece de golpe. ya: con el alijo abierto, que tapa la vista
function updReservas(ya,dt=0){
  updDespensa(ya===true||Math.hypot(st.x-RES_.despensa.sitio[0],st.z-RES_.despensa.sitio[2])>=RES_.lejos,dt);
  if(ya!==true&&!ciclo.fuera&&Math.hypot(st.x-RES_.hay[2][1],st.z-RES_.z)<RES_.lejos)return;
  const A=ciclo.alijo.stock;for(const [id,,n,L] of RES_.hay)if(RESV[id])RESV[id].visible=Object.keys(A).reduce((t,k)=>t+(L.includes(k)||L[0]==="balas"&&CONFIG.municion[k]?A[k]:0),0)>=n;
}
const recibePuede=o=>oficioEsta(o)&&!(o==="mecanico"&&linNachoFuera());
function recibeInstalar(){const [x,y,z]=RCB_.farol,f=rubenFarol();f.position.set(x,y,z);f.name="farol_entrada";RCA.farol=f;escenas.metroScene.add(f);
  // de afuera entra frío por la junta de la compuerta; las reservas y la gente, en luz tibia. Resplandores pintados, sin sumar luces
  for(const [c,w,h,k,p,r] of RCB_.luces){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:glowTex,color:c,transparent:true,opacity:0.5,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,polygonOffset:!r[1],polygonOffsetFactor:-4}));m.position.set(...p);m.rotation.set(...r);m.material.color.multiplyScalar(2*k);m.name="luz_entrada";m.userData.tibia=c>>16>(c&255);RCA.luces.push([m,m.material.color.clone()]);escenas.metroScene.add(m);}
  for(const [id,rx,,,dy,t] of RES_.hay)if(hasModel("prop_"+id)){const m=RESV[id]=new THREE.Mesh(...muebleGLB("prop_"+id));m.position.set(rx,RES_.y+dy,RES_.z);m.scale.setScalar(t);m.rotation.y=Math.PI;m.name="reserva_"+id;m.castShadow=m.receiveShadow=true;m.visible=false;escenas.metroScene.add(conLOD(m));}
  const ia=escenas.get("metro-pm01").interactables.find(q=>q.id==="salir"),txt=ia?.txt;if(ia)Object.defineProperty(ia,"txt",{get:()=>perdidaHay()?"COMPUERTA · Salir a buscar tu mochila":datoHay()>=0&&!(SAL.t>0&&SAL.luto&&!datoPara())?"COMPUERTA · Salir a buscar: "+datoPremio()+(datoPara()?" "+datoPara().va:""):txt}); // la puerta nombra el premio
  hazInstalar();hojaInstalar();mesaInstalar();
} // una vez, al crear las escenas
// la franja en el piso, que se abre y se apaga al alejarse, y tres hojas de aire iluminado que salen de la junta
function hazInstalar(){
  const H=RCB_.haz,g=new THREE.Group(),pon=(P,k)=>{const q=new THREE.BufferGeometry(),n=P.length/2,v=[],c=[],ix=[],C=new THREE.Color(H.color);
    P.forEach(([x,y,z,w])=>{v.push(x,y,z);c.push(C.r*k*w,C.g*k*w,C.b*k*w);});for(let i=0;i<n-1;i++)ix.push(2*i,2*i+1,2*i+2,2*i+2,2*i+1,2*i+3);
    q.setAttribute("position",new THREE.Float32BufferAttribute(v,3));q.setAttribute("color",new THREE.Float32BufferAttribute(c,3));q.setIndex(ix);
    g.add(new THREE.Mesh(q,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,side:THREE.DoubleSide})));};
  const N=12,cae=u=>Math.pow(1-u,1.7);
  // el piso: borde, centro, borde
  for(const s of [-1,1]){const P=[];for(let i=0;i<=N;i++){const u=i/N;P.push([-u*H.sale,0,s*(0.03+u*H.abre),0],[-u*H.sale,0,0,cae(u)]);}pon(P,H.piso);}
  // el aire: hojas verticales, más tenues hacia arriba; cortas, para no velarle la vista al que está adentro
  for(const s of [-0.16,-0.05,0.06,0.17])for(const [a,b,wa,wb] of [[0.02,0.75,0.5,1],[0.75,H.alto,1,0.25]]){const P=[];for(let i=0;i<=N;i++){const u=i/N,x=-u*1.3,z=x*-s;P.push([x,a,z,wa*cae(u)],[x,b,z,wb*cae(u)]);}pon(P,H.aire);}
  juntarGrupo(g,[],true);g.position.set(...H.sitio);g.name="haz_junta";escenas.metroScene.add(g);
}
/* ---- el cartón de la compuerta: la foto del lugar, el premio y a cuántos metros, a plumón ---- */
const HOJ={g:null,cv:null,tex:null,clave:""};
function hojaInstalar(){
  const T=RCB_.hoja,g=HOJ.g=new THREE.Group(),cv=HOJ.cv=document.createElement("canvas"),f=rubenFarol(),h=T.ancho*0.7;cv.width=1024;cv.height=717;
  HOJ.tex=new THREE.CanvasTexture(cv);HOJ.tex.colorSpace=THREE.SRGBColorSpace;HOJ.tex.anisotropy=8;
  const m=new THREE.Mesh(new THREE.BoxGeometry(T.ancho,h,0.006),Array.from({length:6},(_,i)=>new THREE.MeshStandardMaterial(i===4?{map:HOJ.tex,roughness:0.95}:{color:0x92754c,roughness:0.95})));m.rotation.z=0.025;m.castShadow=m.receiveShadow=true;
  const l=new THREE.Mesh(new THREE.PlaneGeometry(2.6,2.6),new THREE.MeshBasicMaterial({map:glowTex,color:0xff9a3c,transparent:true,opacity:0.3,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));l.position.set(0,-0.6,-0.01);
  g.add(m,l);g.position.set(...T.sitio);g.rotation.y=T.giro;g.name="hoja_dato";f.position.set(...T.farol);g.visible=f.visible=false;HOJ.f=f;escenas.metroScene.add(g,f);
}
const hojaMira=()=>{const [x,,z]=RCB_.hoja.sitio;return HOJ.g?.visible&&Math.hypot(x-st.x,z-st.z)<5&&-Math.sin(cam.yaw)>0.5;}; // está frente a la compuerta
// se escribe de nuevo cuando cambia el dato; las dos imágenes son las mismas del cierre
function updHoja(){
  const g=HOJ.g,b=perdidaHay(),i=datoHay();if(!g)return;const k=b?"b"+b.x+":"+b.stock.length:i<0?"":datoClave()+i+hojaNota();if(k===HOJ.clave)return;HOJ.clave=k;
  if(!k){g.visible=HOJ.f.visible=false;return;}
  const D=b?null:datoDe(ciclo.alijo),q=b||CAJAS[i],id=b?perdidaCosas(b)[0]?.[0]:Object.keys(datoDa(ciclo.alijo,0))[0],lugar=b?perdidaLugar(b)||"Donde caíste":q.rotulo[0]+q.rotulo.slice(1).toLowerCase(),abre=u=>new Promise(r=>{if(!_isHttp)return r(null);const o=new Image();o.onload=()=>r(o);o.onerror=()=>r(null);o.src=u;}); // abierto como archivo, el navegador no deja usar fotos en un lienzo: queda solo lo escrito
  Promise.all([b?hojaPlano(b):abre("img/datos/"+D.id+".webp"),abre("img/objetos/"+id+".webp"),!b&&hojaMia()?abre("img/objetos/"+Object.keys(D.da)[0]+".webp"):null]).then(([foto,cosa,mia])=>{
    if(HOJ.clave!==k)return;hojaPinta(foto,cosa,b?"Tu mochila":datoPremio(),lugar,datoMetros(q)+" m",!b,b?"":hojaNota(),mia);g.visible=HOJ.f.visible=true;
  });
}
// el camino a la mochila, a mano: la compuerta abajo, las cuadras y una cruz roja donde quedó. Norte arriba
function hojaPlano(b){
  const o=mkCanvas(536,306),c=o.getContext("2d"),dx=b.x-RESC_PM.x,dz=b.z-RESC_PM.z,e=Math.min(200/Math.max(Math.abs(dx),1),104/Math.max(Math.abs(dz),1)),m=[268-dx*e/2,153-dz*e/2],f=[268+dx*e/2,153+dz*e/2],azar=azarDe(31);
  c.fillStyle="#e4dcc6";c.fillRect(0,0,536,306);c.strokeStyle="rgba(60,48,34,.28)";c.lineWidth=7;for(let i=1;i<7;i++){const x=i*80+azar()*14;c.beginPath();c.moveTo(x,0);c.lineTo(x+azar()*16-8,306);c.stroke();}for(let i=1;i<4;i++){const y=i*78+azar()*12;c.beginPath();c.moveTo(0,y);c.lineTo(536,y+azar()*14-7);c.stroke();}
  c.strokeStyle="#1d1812";c.lineWidth=7;c.lineCap="round";c.setLineDash([16,15]);c.beginPath();c.moveTo(...m);c.lineTo(f[0],m[1]);c.lineTo(...f);c.stroke();c.setLineDash([]);
  c.fillStyle="#1d1812";c.beginPath();c.arc(...m,13,0,6.3);c.fill();c.font="700 34px "+RAV.letra;c.fillText("PM-01",clamp(m[0]-50,8,400),m[1]+(dz>0?-24:48));
  c.strokeStyle="#b3271a";c.lineWidth=13;for(const s of [-1,1]){c.beginPath();c.moveTo(f[0]-24,f[1]-24*s);c.lineTo(f[0]+24,f[1]+24*s);c.stroke();}
  return o;
}
// lo que falta aquí abajo, con las palabras de la pizarra del comedor. Si el dato trae comida y queda para menos de CONFIG.volver.gente.pocos días; si no apura, lo que hay ahí para ti
const hojaNota=()=>["conservas","reserva"].includes(ciclo.alijo.dat?.q)&&VECV.v&&comidaDias(VECV.v,ciclo.alijo)<VOL_.gente.pocos?comidaTexto(VECV.v,ciclo.alijo).pie:datoPara()?"Y para ti: "+backpack.items[Object.keys(datoDe(ciclo.alijo).da)[0]].name:"";
const hojaMia=()=>hojaNota().startsWith("Y para ti: ");
// mia: la foto de tu premio, si la nota lo nombra
function hojaPinta(foto,cosa,premio,lugar,lejos,oscura=true,nota="",mia=null){
  const c=HOJ.cv.getContext("2d"),W=1024,H=717,tinta="#1d1812",azar=azarDe(77);c.setTransform(1,0,0,1,0,0);
  c.fillStyle="#cdb48c";c.fillRect(0,0,W,H);for(let i=0;i<230;i++){c.fillStyle=i%2?"rgba(70,48,22,.07)":"rgba(255,236,200,.07)";c.fillRect(0,azar()*H,W,1+azar()*4);}
  for(let i=0;i<9;i++){const x=azar()*W,y=azar()*H,r=50+azar()*150,g=c.createRadialGradient(x,y,r*0.2,x,y,r);g.addColorStop(0,"rgba(74,46,18,.2)");g.addColorStop(0.85,"rgba(74,46,18,.13)");g.addColorStop(1,"rgba(74,46,18,0)");c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);} // manchas de grasa y humedad
  for(let i=0;i<150;i++){const l=azar()*4|0,a=azar(),n=5+azar()**4*46,w=14+azar()*60,x=l<2?a*W:l>2?W:0,y=l<2?(l?H:0):a*H;c.fillStyle=i%5?"rgba(52,32,14,.15)":"rgba(238,218,180,.28)";c.beginPath();c.ellipse(x,y,l<2?w:n,l<2?n:w,(azar()-0.5)*0.12,0,6.3);c.fill();} // los cantos, sobados
  for(const [x,k] of [[612,1],[330,0.5]]){c.fillStyle=`rgba(44,26,10,${0.34*k})`;c.fillRect(x,0,5,H);c.fillStyle=`rgba(255,238,205,${0.3*k})`;c.fillRect(x+5,0,4,H);} // donde estuvo doblado
  const papel=(o,x,y,w,h,r,llena)=>{if(!o)return;c.save();c.translate(x+w/2,y+h/2);c.rotate(r);c.fillStyle="rgba(30,18,8,.4)";c.fillRect(-w/2+7,-h/2+9,w,h);c.fillStyle="#e8e2d2";c.fillRect(-w/2,-h/2,w,h);
    const a=w-24,b=h-24,k=(llena?Math.max:Math.min)(a/o.width,b/o.height);c.beginPath();c.rect(-a/2,-b/2,a,b);c.clip();c.filter=llena&&oscura?"brightness(1.7)":"none";c.drawImage(o,-o.width*k/2,-o.height*k/2,o.width*k,o.height*k);c.restore();
    c.fillStyle="rgba(214,204,170,.82)";c.save();c.translate(x+w/2,y+4);c.rotate(r-0.06);c.fillRect(-58,-19,116,38);c.restore();}; // con cinta
  papel(foto,44,40,560,330,-0.02,true);papel(cosa,640,52,336,300,0.035,false);
  if(oscura){c.save();c.translate(150,352);c.rotate(-0.05);c.fillStyle="#e8e2d2";c.fillRect(-122,-38,244,76);c.fillStyle="#8c2a1c";c.font="700 58px "+RAV.letra;c.textAlign="center";c.textBaseline="middle";c.fillText("De paso",0,2,216);c.restore();} // la misión sigue siendo lo primero
  c.fillStyle=tinta;c.font="700 132px "+RAV.letra;c.textBaseline="alphabetic";c.fillText(premio,48,488,mia?W-470:nota?W-490:W-96);
  c.font="700 98px "+RAV.letra;c.fillText(lugar,50,598,mia||nota?W-490:W-96);c.fillStyle="#8c2a1c";c.fillText("a "+lejos,50,690,330);c.fillStyle=tinta;c.font="600 50px "+RAV.letra;c.fillText("— Rubén",mia?390:W-270,mia?684:672,210);
  c.strokeStyle=tinta;c.lineWidth=9;c.lineCap="round";c.beginPath();c.moveTo(50,514);c.quadraticCurveTo(W*0.4,504,mia||nota?W-440:W-90,518);c.stroke();
  if(mia){ // la foto de lo tuyo, con el nombre a mano
    const k=Math.min(300/mia.width,168/mia.height),w=mia.width*k,h=mia.height*k;papel(mkCanvas(8,8),622,372,376,322,0.03,false);c.save();c.translate(810,533);c.rotate(0.03);c.drawImage(mia,-w/2,-h/2-2,w,h);c.fillStyle=tinta;c.textAlign="center";c.font="700 60px "+RAV.letra;c.fillText("Y para ti:",0,-96,340);c.font="700 66px "+RAV.letra;c.fillText(nota.slice(11),0,142,346);c.restore();
  }else if(nota){ // el papel pegado encima: en rojo si falta comida; si no, lo tuyo
    const mio=nota.startsWith("Y para ti: "),P=mio?["Y para ti:",nota.slice(11)]:nota.split(" "),m=mio?1:Math.ceil(P.length/2),L=[P.slice(0,m).join(" "),P.slice(m).join(" ")];
    c.save();c.translate(800,446);c.rotate(0.05);c.fillStyle="rgba(30,18,8,.4)";c.fillRect(-190,-104,400,226);c.fillStyle="#f0e9d6";c.fillRect(-200,-114,400,226);c.fillStyle="rgba(214,204,170,.9)";c.fillRect(-56,-134,112,40);
    c.fillStyle=mio?tinta:"#b3271a";c.textAlign="center";c.font="700 "+(mio?54:78)+"px "+RAV.letra;c.fillText(L[0],0,mio?-28:-18,372);c.font="700 78px "+RAV.letra;c.fillText(L[1],0,72,372);c.restore();}
  HOJ.tex.needsUpdate=true;
}
// lo que dice: primero lo que se te nota (herido, infectado), después lo que lograste y lo que traes
function recibeFrase(o,d){
  const q=OFI_[o],F=RCB_.quienes[o],de=L=>L[prog.sal.n%L.length];
  const g=d.gente;if(g&&g.que)return de(F[g.que]).replace("%",VEC_.gente[g.id].nombre.split(" ")[0]); // la gente, antes que lo que traes
  if(d.cae)return de(F[d.cae]);
  if(q.infectado&&st.inf>0)return q.infectado;
  if(q.herido&&st.hp<hpMax()*0.5)return q.herido;
  if(d.sube&&d.r>=RCB_.racha)return de(F.racha).replace("%",d.r);
  if(d.trae.length)return de(F.trae).replace("%",backpack.items[d.trae[0][0]].name.toLowerCase());
  return de(F.vuelve);
}
// d: lo mismo que muestra el cierre (salidaCierra). Se turnan los que ya viven en la base
function recibeLlega(d){
  d.gente=genteAhora();SAL.aviso=d.gente?.que?d.gente.que+d.gente.id:"";const luto=d.gente?.que==="luto"||d.gente?.que==="grave";
  const L=Object.keys(RCB_.quienes).filter(recibePuede);for(const o in RECV)delete RECV[o];recibeLuz("",null,null);
  const n=prog.sal.n%(L.length||1),bien=d.gente?.que==="mejor",sube=(prog.lvl>d.lvl||bien)&&!luto;SAL.bien=bien;recibeVecino(d.gente,d.trae);
  [...L.slice(n),...L.slice(0,n)].slice(0,sube?2:1).forEach((o,k)=>{const [x,z]=k?RCB_.sitio2:RCB_.sitio,G=k||!luto?null:recibeLleva(o,d.gente.id,x,z); // si se subió de nivel o alguien se mejoró, vienen los dos; habla uno solo
    RECV[o]={va:G?RCB_.lleva.espera:RCB_.espera+k,C:G||recibeCamino(o,k),guia:!!G,falta:RCB_.lleva.aguanta,mesa:null,k,i:0,t:0,x,z,dice:k?"":recibeFrase(o,d),saluda:RCB_.habla+k*0.7,g:luto?"asiente":d.gente?.que==="mejor"?"celebra":d.cae?"saluda":RCB_.quienes[o].gesto,pena:luto,sonrie:luto?-RCB_.animo.cara:d.cae?0:d.gente?.que==="mejor"?1:RCB_.sonrie};OFIV.dicho.add(o);if(!k)recibeCarga(o,G?[]:d.trae);}); // ya se saludaron
}
// de la compuerta a la mesa del comedor y de ahí a su puesto. El tercer número: s que se queda, mirando la mesa
function recibeCamino(o,k){const M=RCB_.mesa,[x,z]=M.sitios[k];return[...M.camino,[x,M.antes],[x,z,M.queda],[x,M.antes],...M.camino.slice(1).reverse(),...RCB_.quienes[o].camino.slice(1)];}
// el farol que le dejan prendido a quien está grave: se ve desde el pasillo. L: null lo apaga (quien murió ya tiene su vela)
function recibeLuz(id,q,L){
  let g=RECL.g;if(!L){if(g)g.visible=false;return;}
  if(!g){g=RECL.g=new THREE.Group();const f=rubenFarol(),h=RECL.h=glow(0xff9238,2.4,1.7,L[2]);f.userData.prende(true);h.position.set(0,0.45,0);g.add(f,h);g.name="farol_grave";escenas.metroScene.add(g);}
  g.position.set(q[0]-Math.sin(q[2])*L[0],VEV_.piso,q[1]+q[5]*L[1]);g.visible=true;RECL.id=id;
}
// de la compuerta al lado de la cama de id y de ahí a su puesto; null si no hay por dónde. El cuarto número: hacia dónde mira
const RECL={g:null,h:null,id:""};
function recibeLleva(o,id,x,z){
  const k=VEC_.gente[id].cama*2,q=VEC_.sitios.cama[k/2],G=VCAM.g||vcamArma(PMR.cajas),ronda=RCB_.quienes[o].camino.slice(2),L=RCB_.lleva,muerto=!!VECV.v.g[id].muere;
  let [X,Z,giro]=VEC_.sitios.velar[k],va=vcamBusca(G,[x,z],[X,Z]);if(!va)return null;recibeLuz(id,q,muerto?null:L.luz);
  if(muerto){ // te deja entrar solo
    const P=[[x,z],...va];let n=P.length-1;while(n>1&&Math.hypot(P[n-1][0]-X,P[n-1][1]-Z)<L.afuera)n--;
    const [a,b]=P[n-1],[c,d]=P[n],l=Math.hypot(c-a,d-b)||1,ux=(c-a)/l,uz=(d-b)/l;let t=l;while(t>0&&Math.hypot(a+ux*t-X,b+uz*t-Z)<L.afuera)t-=0.1;
    const e=[0.85,-0.85,0].map(m=>[a+ux*t-uz*m,b+uz*t+ux*m]).find(p=>vcamLibre(G,...p))||[a,b];va=[...P.slice(1,n),e];giro=Math.atan2(e[0]-q[0],e[1]-q[1]);[X,Z]=e;
  }
  const vuelve=vcamBusca(G,[X,Z],ronda[0]);return vuelve&&[...va.slice(0,-1),[X,Z,L.queda,giro],...vuelve,...ronda.slice(1)];
}
// un paso del que recibe; r: dónde estaría por su ronda, que es donde termina
function recibePaso(o,t,r){
  const R=RECV[o];if(!R)return r;
  const K=OFIV[o]?.K;if(K)K.sonrie=!ciclo.fuera&&(R.pena||R.va>0&&R.saluda==null)?R.sonrie:0; // la sonrisa, desde que saluda hasta que se va (caras.js)
  if(ciclo.fuera){delete RECV[o];return r;}
  const dt=clamp(t-(R.t||t),0,0.1);R.t=t;
  if(R.va>0){
    const V=K?.vivo;if(V){V.ve=true;V.tM=1;if(recibeMiraVecino(V,OFIV[o].s));else if(RCJ.o===o&&RCJ.puesto)recibeMiraCaja(V,R.va);if(R.saluda!=null&&(R.saluda-=dt)<0){R.saluda=null;Object.assign(V,{g:R.g,u:0,d:RCB_.saluda,l:1});}else if(R.saluda==null&&!R.asiente&&!V.g){R.asiente=true;Object.assign(V,{g:"asiente",u:0,d:1.5});}} // no te quita la vista de encima, y al hablar levanta la mano (personajes-reposo.js)
    if(R.dice&&R.va<(R.guia?RCB_.lleva.espera:RCB_.espera)-RCB_.habla){oficioDice(o,R.dice,true);R.dice="";}
    R.va=!R.dice&&Math.hypot(st.x-R.x,st.z-R.z)>RCB_.lejos?0:R.va-dt;
    return{x:R.x,z:R.z,face:Math.atan2(R.x-st.x,R.z-st.z),vel:0};
  }
  if(R.guia&&!R.mesa&&R.falta>0){ // te va mostrando el camino: si te quedas atrás, se da vuelta y te espera
    const l=Math.hypot(st.x-R.x,st.z-R.z);R.para=l>RCB_.lleva.lejos-(R.para?2:0);
    if(R.para){R.falta-=dt;const V=K?.vivo;if(V){V.ve=true;V.tM=1;}return{x:R.x,z:R.z,face:Math.atan2(R.x-st.x,R.z-st.z),vel:0};}
  }
  const C=R.C,[x,z,queda,mira=RCB_.mesa.mira]=C[R.i]||[r.x,r.z],dx=x-R.x,dz=z-R.z,d=Math.hypot(dx,dz),p=RCB_.vel*dt;
  if(d<=0.02&&queda&&(R.mesa=(R.mesa||0)+dt)<queda){const V=K?.vivo;if(V){V.ve=R.guia?R.mesa%14>10:R.mesa>3;V.tM=1;if(!V.ve&&R.guia){V.tx=0;V.ty=-0.5;V.tG=9;}}return{x,z,face:mira,vel:0};} // en la mesa: primero lo que deja, después te sigue con la vista
  if(d<=Math.max(p,0.02)){R.x=x;R.z=z;if(queda&&!(R.mesa>=queda))return{x,z,face:mira,vel:0};if(R.i++>=C.length){delete RECV[o];return r;}}
  else{R.x+=dx/d*p;R.z+=dz/d*p;}
  return{x:R.x,z:R.z,face:d>0.02?Math.atan2(-dx,-dz):r.face,vel:RCB_.vel};
}
