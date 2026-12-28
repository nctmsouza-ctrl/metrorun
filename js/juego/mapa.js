/* Metrorunners · js/juego/mapa.js — el minimapa y el mapa grande (M), con la planta del Maipú real.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa (después de todo js/mundo/). */
"use strict";
// colores de los dos mapas: los mismos de css/estilo.css
const MAPA={fondo:"#141615",calle:"#3b3e39",suelo:"#1f2220",senda:"#363c30",casa:"#2f3431",borde:"#5a5c53",plaza:"#2c3627",papel:"#ece6d6",polvo:"#b3af9f",ocre:"#d6a83c",oxido:"#e07a62"};
/* ---- la planta, una sola vez y en metros del juego: calles y parques de los datos reales (maipu-real-datos.js, maipu-lejos-datos.js)
   y las plantas de todo lo construido (mmShapes) ---- */
const MAPA_R=MAIPU_LEJOS.R; // [x0, x1, z0, z1] de la ciudad
const MAPA_P=(()=>{
  const verde=new Path2D(),sendas=new Path2D(),casas=new Path2D(),calles=new Map(),V=MAIPU_LEJOS.VIEJO,viejo=(x,z)=>x>V[0]&&x<V[1]&&z>V[2]&&z<V[3];
  const traza=(p,P,k)=>{for(let i=0;i<P.length;i+=2)i?p.lineTo(P[i]*k,P[i+1]*k):p.moveTo(P[i]*k,P[i+1]*k);};
  const calle=(w,P,k)=>{if(!calles.has(w))calles.set(w,new Path2D());traza(calles.get(w),P,k);};
  for(const P of MAIPU_REAL.parques){traza(verde,P,1);verde.closePath();}
  for(const [t,P] of MAIPU_LEJOS.areas)if((t===2||t===9)&&!viejo(P[0]/10,P[1]/10)){traza(verde,P,0.1);verde.closePath();}
  for(const [w,P] of MAIPU_REAL.senderos)if(w)traza(sendas,P,1);
  for(const [,P] of MAIPU_LEJOS.sendas)if(!viejo(P[0]/10,P[1]/10))traza(sendas,P,0.1);
  for(const [w,P] of MAIPU_REAL.calles)calle(w,P,1);
  for(const [w,,P] of MAIPU_LEJOS.calles)calle(w/10,P,0.1);
  for(const b of mmShapes)if(b.x0>MAPA_R[0]-20&&b.x1<MAPA_R[1]+20)casas.rect(b.x0,b.z0,b.x1-b.x0,b.z1-b.z0); // sin el túnel
  return {verde,sendas,casas,calles};
})();
// la planta en c, con S pixeles por metro y el metro (0, 0) en el pixel (ox, oz)
function mapaPlanta(c,S,ox,oz){
  c.save();c.setTransform(S,0,0,S,ox,oz);
  c.beginPath();c.rect(MAPA_R[0],MAPA_R[2],MAPA_R[1]-MAPA_R[0],MAPA_R[3]-MAPA_R[2]);c.clip();
  c.fillStyle=MAPA.suelo;c.fillRect(MAPA_R[0],MAPA_R[2],MAPA_R[1]-MAPA_R[0],MAPA_R[3]-MAPA_R[2]);
  c.fillStyle=MAPA.plaza;c.fill(MAPA_P.verde);
  c.lineJoin=c.lineCap="round";c.strokeStyle=MAPA.senda;c.lineWidth=Math.max(1.6,0.8/S);c.stroke(MAPA_P.sendas);
  c.strokeStyle=MAPA.calle;for(const [w,p] of MAPA_P.calles){c.lineWidth=Math.max(w,1.5/S);c.stroke(p);}
  c.fillStyle=MAPA.casa;c.fill(MAPA_P.casas);c.strokeStyle=MAPA.borde;c.lineWidth=0.9/S;c.stroke(MAPA_P.casas);
  c.restore();
}
/* ---- los signos ---- uno por cosa, iguales en el minimapa (u: 1) y en el mapa grande (u: 1.7). El ocre es solo de lo que toca ahora */
const mapaToca=id=>typeof TABV!=="undefined"&&(TABV.aqui||TABV.sigue)?.id===id;
const _disco=(c,x,z,r,k)=>{c.fillStyle=k;c.beginPath();c.arc(x,z,r,0,6.283);c.fill();};
function mapaMeta(c,x,z,u=1){if(u===1&&Math.hypot(x-70,z-70)>62)return;_disco(c,x,z,7.6*u,"#000");_disco(c,x,z,6.2*u,MAPA.ocre);_disco(c,x,z,4.2*u,"#000");_disco(c,x,z,2.6*u,MAPA.ocre);} // lo que toca; fuera del minimapa va la punta (tableroMapa)
function mapaOtra(c,x,z,u=1){_disco(c,x,z,4.4*u,"#000");_disco(c,x,z,3*u,MAPA.papel);} // otra misión, que puede esperar
// dónde andan las criaturas. Sin amarillo, que es de la misión: de tu nivel, un círculo pálido; más difíciles, cortado; las que te superan, rayado por dentro
const mapaFuerza=k=>{const d=k.lvl-prog.lvl;return k.temple||d>3?2:d>1?1:0;};
function mapaCriaturas(c,x,z,r,f,u=1){
  c.save();c.strokeStyle=f?MAPA.oxido:"#93a78f";
  if(f===2){c.globalAlpha=0.34;c.lineWidth=0.9*u;c.beginPath();const s=4.2*u;for(let t=-r+s*0.7;t<r;t+=s){const h=Math.sqrt(r*r-t*t)*0.7071,q=t*0.7071;c.moveTo(x+q-h,z+q+h);c.lineTo(x+q+h,z+q-h);}c.stroke();}
  c.globalAlpha=f?0.7:0.85;c.lineWidth=1.2*u;if(f===1)c.setLineDash([3.2*u,2.6*u]);c.beginPath();c.arc(x,z,r,0,6.283);c.stroke();c.restore();
}
function mapaTu(c,x,z,u=1,g=Math.PI){c.save();c.translate(x,z);c.rotate(g);c.fillStyle=MAPA.papel;c.strokeStyle="#000";c.lineWidth=1.5*u;c.beginPath();c.moveTo(0,10*u);c.lineTo(-7*u,-7*u);c.lineTo(7*u,-7*u);c.closePath();c.fill();c.stroke();c.restore();} // uno, hacia donde mira
function mapaPm(c,x,z,u=1){ // PM-01: la M del metro
  _disco(c,x,z,6.8*u,"#000");_disco(c,x,z,5.6*u,MAPA.papel);
  c.save();c.strokeStyle="#000";c.lineWidth=1.5*u;c.lineJoin="miter";c.beginPath();for(const [i,[a,b]] of [[-2.7,2.7],[-2.7,-2.4],[0,1],[2.7,-2.4],[2.7,2.7]].entries())c[i?"lineTo":"moveTo"](x+a*u,z+b*u);c.stroke();c.restore();
}
/* ---- minimapa ---- */
const mmc=$("mm").getContext("2d"),MM_S=0.85,MM_K=2; // unidades por metro (el dibujo mide 140) · píxeles por unidad, para que se vea nítido en 2K
$("mm").width=$("mm").height=140*MM_K;mmc.scale(MM_K,MM_K);
const mmBorde=(x,z)=>{const d=Math.hypot(x-70,z-70),k=d>62?62/d:1;return[70+(x-70)*k,70+(z-70)*k];}; // el minimapa es redondo: lo que queda lejos se pega al borde
let mmT=0,mmPlanta=null; // la planta ya dibujada a esa escala: en cada cuadro solo se corre
function drawMM(){const c=mmc,cx=70,cz=70;
  if(typeof escenas!=="undefined"&&escenas?.active?.minimap?.(c,cx,cz,st))return;
  if(!mmPlanta){
    mmPlanta=document.createElement("canvas");mmPlanta.width=Math.ceil((MAPA_R[1]-MAPA_R[0])*MM_S*MM_K);mmPlanta.height=Math.ceil((MAPA_R[3]-MAPA_R[2])*MM_S*MM_K);
    mapaPlanta(mmPlanta.getContext("2d"),MM_S*MM_K,-MAPA_R[0]*MM_S*MM_K,-MAPA_R[2]*MM_S*MM_K);
  }
  const S=MM_S,X=x=>cx+(x-st.x)*S,Z=z=>cz+(z-st.z)*S;
  c.fillStyle=MAPA.fondo;c.fillRect(0,0,140,140);
  c.drawImage(mmPlanta,X(MAPA_R[0]),Z(MAPA_R[2]),mmPlanta.width/MM_K,mmPlanta.height/MM_K);
  for(const k of CAMPS){
    if(Math.abs(k.x-st.x)>75||Math.abs(k.z-st.z)>75)continue;
    mapaCriaturas(c,X(k.x),Z(k.z),k.radius*S,mapaFuerza(k));
  }
  c.lineWidth=1;c.globalAlpha=1;
  const me=MAIPU_MAP.metroEntrance();mapaPm(c,X(me.x),Z(me.z));
  const ciega=nocheCiega();
  for(const e of enemies){
    if(Math.abs(e.x-st.x)>64||Math.abs(e.z-st.z)>64||ciega&&!comEnPaz(e))continue;
    if(e.isBoss){
      c.fillStyle=MAPA.papel;c.fillRect(X(e.x)-3,Z(e.z)-3,6,6);
      c.fillStyle=MAPA.oxido;c.fillRect(X(e.x)-1.8,Z(e.z)-1.8,3.6,3.6);
    }else{
      c.fillStyle=comEnPaz(e)?MAPA.polvo:MAPA.oxido;c.fillRect(X(e.x)-1.5,Z(e.z)-1.5,3,3);
    }
  }
  avanzadasMinimapa(c,X,Z);rescMapa(c,X,Z);calMapa(c,X,Z);tableroMapa(c,X,Z);
  if(enRed)for(const o of otros.values()){ // compañeros: punto blanco, pegado al borde si están lejos
    c.fillStyle=MAPA.papel;
    const [x,z]=mmBorde(X(o.pos.x),Z(o.pos.z));c.fillRect(x-2.5,z-2.5,5,5);
  }
  c.save();
  c.translate(cx,cz);
  c.rotate(-st.face+Math.PI);
  c.fillStyle=MAPA.papel; // el ocre queda para lo que toca hacer
  c.beginPath();
  c.moveTo(0,5);
  c.lineTo(-3.5,-3);
  c.lineTo(3.5,-3);
  c.closePath();
  c.fill();
  c.restore();
  }

/* ---- mapa grande (M) ---- */
const BM={on:false,zoom:1,ox:0,oz:0,drag:false,t:0};
const bmEl=$("bigmap"),bmCv=$("bm"),bmx=bmCv.getContext("2d");
// nombres de las calles: [rótulo, x, z, corre de norte a sur]
const MAPA_CALLES=[["AV. LOS PAJARITOS",3,-270,1],["AV. LOS PAJARITOS",3,215,1],["AV. 5 DE ABRIL",-300,10],["AV. 5 DE ABRIL",250,6],["AV. 5 DE ABRIL",580,-10],["CHACABUCO",-190,-167],
["CHACABUCO",100,-164],["MONUMENTO",-137,-280,1],["MANUEL RODRÍGUEZ",-236,-90,1],["HERMANOS CARRERA",-396,-90,1],["EL CARMEN",-530,80,1],["CARMEN LUISA CORREA",-215,135],["LA COLONIA",-190,232],
["ALBERTO LLONA",170,-80,1],["ESQUINA BLANCA",160,210,1],["PRIMERA TRANSVERSAL",410,-180,1]];
// por dónde pasa la calle a lo largo de su eje: se la sigue desde su rótulo, de a 8 m, por los trazos de la planta. sur: corre de norte a sur
function mapaSigue([,x,z,sur],hasta){
  const e=sur?1:0,T=MAPA_TRAZOS||(MAPA_TRAZOS=[...MAIPU_REAL.calles.map(([w,P])=>[w,P,1]),...MAIPU_LEJOS.calles.map(([w,,P])=>[w/10,P,0.1])].filter(q=>q[0]>=5));
  let a=sur?z:x,b=sur?x:z;const corta=a=>{let m=9,r=null;for(const [,P,k] of T)for(let i=0;i+3<P.length;i+=2){const p=P[i+e]*k,q=P[i+2+e]*k;if((p-a)*(q-a)>0||p===q)continue;const u=P[i+1-e]*k,v=P[i+3-e]*k;if(Math.abs(v-u)>Math.abs(q-p))continue;const y=u+(v-u)*(a-p)/(q-p),d=Math.abs(y-b);if(d<m){m=d;r=y;}}return r;};
  const n=Math.ceil(Math.abs(hasta-a)/8),da=n?(hasta-a)/n:0;let r=corta(a);for(let i=0;i<n;i++){if(r!=null)b=r;a+=da;r=corta(a);}return r;
}
let MAPA_TRAZOS=null;
// los nombres de las calles que cruzan un pedazo de mapa de w por h, donde no tapen lo marcado. X, Z: de metros a px · libre(x, z): px hasta lo marcado
function mapaNombres(c,X,Z,S,w,h,px,libre){
  const L=[],ya=new Set();c.save();c.font="600 "+px+"px 'Barlow Condensed',Bahnschrift,sans-serif";c.textAlign="center";c.lineJoin="round";c.lineWidth=3;c.strokeStyle="#000";c.fillStyle=MAPA.papel;
  for(const q of MAPA_CALLES){
    const sur=q[3],largo=sur?h:w,m=t=>c.measureText(t).width,t=[q[0],q[0].replace(/^AV\. (LOS )?/,"")].find(t=>m(t)<largo-10);if(!t||ya.has(q[0]))continue;
    let mejor=null;for(const f of [0.5,0.25,0.75,0.1,0.9]){
      const l=m(t)/2+5,a=l+(largo-2*l)*f,b=mapaSigue(q,((a-(sur?Z(0):X(0)))/S));if(b==null)continue;const x=sur?X(b):a,z=sur?a:Z(b);if((sur?x:z)<px*0.7||(sur?x:z)>(sur?w:h)-px*0.7)continue;
      const d=Math.min(...[-1,-0.5,0,0.5,1].map(k=>libre(x+(sur?0:l*k),z+(sur?l*k:0))));if(d>px*1.6&&(!mejor||d>mejor[2]+12))mejor=[x,z,d];
    }
    if(!mejor||L.some(p=>Math.hypot(p[0]-mejor[0],p[1]-mejor[1])<m(t)/2+px))continue;ya.add(q[0]);L.push([...mejor.slice(0,2),t]);
    c.save();c.translate(mejor[0],mejor[1]);if(sur)c.rotate(-Math.PI/2);c.strokeText(t,0,px*0.34);c.fillText(t,0,px*0.34);c.restore();
  }
  c.restore();return L;
}
function bmScale(){return Math.min(bmCv.width/(MAPA_R[1]-MAPA_R[0]+60),bmCv.height/(MAPA_R[3]-MAPA_R[2]+60))*BM.zoom;}
function bmX(x){return bmCv.width/2+(x-BM.ox)*bmScale();}function bmZ(z){return bmCv.height/2+(z-BM.oz)*bmScale();}
function drawBigMap(){if(!BM.on)return;
const dpr=window.devicePixelRatio||1,w=bmEl.clientWidth*dpr,h=bmEl.clientHeight*dpr;
if(bmCv.width!==w||bmCv.height!==h){bmCv.width=w;
bmCv.height=h;
}
  const c=bmx,S=bmScale();
  c.setTransform(1,0,0,1,0,0);
  c.fillStyle=MAPA.fondo;
  c.fillRect(0,0,w,h);
  mapaPlanta(c,S,bmX(0),bmZ(0));
  for(const k of CAMPS)mapaCriaturas(c,bmX(k.x),bmZ(k.z),Math.max(5,k.radius*S),mapaFuerza(k),1.4*dpr); // de fondo: que no le ganen a lo que toca
  c.lineWidth=1;
  c.fillStyle=MAPA.oxido;for(const f of FIRES)c.fillRect(bmX(f.x)-1.5,bmZ(f.z)-1.5,3,3);
  const letra=(px,peso)=>`${peso} ${Math.round(px*dpr)}px 'Barlow Condensed',Bahnschrift,sans-serif`;
  c.textAlign="center";c.strokeStyle="#000";c.lineJoin="round";
  // cada rótulo va encima de su punto; si ahí hay otro, debajo, y si tampoco cabe, no va hasta acercarse. Mandan los primeros de la lista
  const puestos=[],cabe=(x,z,w,h)=>{const q=[x-w/2,z-h/2,x+w/2,z+h/2];if(puestos.some(p=>q[0]<p[2]&&q[2]>p[0]&&q[1]<p[3]&&q[3]>p[1]))return false;puestos.push(q);return true;};
  const punto=l=>l.door?[bmX(l.door.x),bmZ(l.door.z)]:[bmX(l.center.x),bmZ(l.center.z)],rotulos=[];
  const avisos=q=>{rescMapa(q,bmX,bmZ,true);calMapa(q,bmX,bmZ,true);tableroMapa(q,bmX,bmZ,true);comMapa(q,bmX,bmZ);};
  c.font=letra(15,600);
  // los de las misiones van siempre: una pasada en falso anota dónde caen y los lugares se acomodan alrededor
  // si no cabe donde siempre, el nombre va al lado de su marca, al otro lado o corrido (corre: cuánto, por rótulo)
  const corre=new Map(),dichos=[],falso=F=>avisos(new Proxy({},{get:(o,k)=>k in F?F[k]:k==="measureText"?t=>c.measureText(t):k in o?o[k]:()=>{},set:(o,k,v)=>{o[k]=v;return true;}}));
  const marca=(x,z,r)=>{if(r<16*dpr)puestos.push([x-r*0.85,z-r*0.85,x+r*0.85,z+r*0.85]);}; // ningún rótulo tapa una marca
  falso({arc:marca,strokeRect:(x,z,w,h)=>marca(x+w/2,z+h/2,w/2),fillText:t=>dichos.push(t)});
  // la que toca se acomoda primero, y si otro aviso marca el mismo punto no se repite el nombre
  marca(bmX(st.x),bmZ(st.z),10*dpr); // ni la flecha de uno, ni la M de PM-01
  {const l=MAIPU_MAP.landmarks.find(l=>l.id==="metro-pm01");if(l)marca(...punto(l),12*dpr);}
  const lista=[];falso({fillText:(t,x,z)=>lista.push([t,x,z])});const toca=lista.find(q=>q[0].startsWith("AHORA"));
  if(toca){lista.splice(lista.indexOf(toca),1);lista.unshift(toca);}
  lista.forEach(([t,x,z])=>{if(toca&&t!==toca[0]&&Math.hypot(x-toca[1],z+44-toca[2])<14){corre.set(t+x+"|"+z,null);return;}const w=c.measureText(t).width+8*dpr,es=t===toca?.[0],l=w/2+(es?16:9)*dpr,v=es?-25:23,[a,b]=[[0,0],[-l,v],[l,v],[0,es?-46:39],[-w/2,0],[w/2,0],[-w/2,-17],[w/2,-17],[0,-17]].find(([a,b])=>cabe(x+a,z+(b-5)*dpr,w,16*dpr))||(es?[0,0]:[]);corre.set(t+x+"|"+z,b==null?null:[a,b*dpr]);}); // si no cabe en ningún lado, queda la marca sola hasta acercarse
  for(const l of MAIPU_MAP.landmarks){
    if(dichos.some(t=>t.includes(l.name)))continue; // ya lo nombra una misión
    const [x,z]=punto(l),w=c.measureText(l.name).width+8*dpr,dz=(l.id==="metro-pm01"?[-19,22]:[-14,16]).find(d=>cabe(x,z+d*dpr,w,15*dpr));
    if(dz)rotulos.push([l.name,x,z+(dz+4.5)*dpr]);
  }
  c.font=letra(13,500);c.fillStyle=MAPA.polvo;c.lineWidth=2.5*dpr;
  for(const [t,x,z,sur] of MAPA_CALLES){
    const w=c.measureText(t).width+6*dpr,h=13*dpr;if(!cabe(bmX(x),bmZ(z),sur?h:w,sur?w:h))continue;
    c.save();c.translate(bmX(x),bmZ(z));if(sur)c.rotate(-Math.PI/2);c.strokeText(t,0,4*dpr);c.fillText(t,0,4*dpr);c.restore();
  }
  c.font=letra(15,600);c.lineWidth=3*dpr;
  for(const l of MAIPU_MAP.landmarks){const [x,z]=punto(l);if(l.id==="metro-pm01"){mapaPm(c,x,z,1.7*dpr);continue;}_disco(c,x,z,3*dpr,MAPA.polvo);}
  c.fillStyle=MAPA.papel;for(const [t,x,z] of rotulos){c.strokeText(t,x,z);c.fillText(t,x,z);}
  c.lineWidth=3;
  const pon=k=>(t,x,z)=>{const q=corre.get(t+x+"|"+z);if(q===null)return;const [a,b]=q||[0,0];c[k](t,x+a,z+b);};
  avisos(new Proxy(c,{get:(o,k)=>k==="fillText"||k==="strokeText"?pon(k):typeof o[k]==="function"?o[k].bind(o):o[k],set:(o,k,v)=>{o[k]=v;return true;}}));c.lineWidth=1;
  mapaTu(c,bmX(st.x),bmZ(st.z),dpr,-st.face+Math.PI);
  // qué es cada marca, arriba a la izquierda
  c.font=letra(15,500);c.textAlign="left";let lx=24*dpr;const lz=48*dpr;
  for(const [t,f] of [["TÚ",(c,x,z)=>mapaTu(c,x,z,0.8*dpr)],["LO QUE TOCA AHORA",mapaMeta],["PM-01",mapaPm],["OTRA MISIÓN",mapaOtra],...(datoHay()<0?[]:[["EL DATO DE RUBÉN",datoSigno]])]){f(c,lx,lz-5*dpr,1.15*dpr);c.fillStyle=MAPA.papel;c.fillText(t,lx+14*dpr,lz);lx+=c.measureText(t).width+40*dpr;}
  for(const [t,col,cuadro] of [["CRIATURAS DE TU NIVEL",0],["MÁS DIFÍCILES",1],["TE SUPERAN",2],["LO QUE TE FALTA",MAPA.papel,1]]){
    if(cuadro&&!SAL.lugares.length)continue;
    if(cuadro){c.strokeStyle=col;c.lineWidth=2.5*dpr;c.strokeRect(lx-5*dpr,lz-10*dpr,10*dpr,10*dpr);}else mapaCriaturas(c,lx,lz-5*dpr,7*dpr,col,1.3*dpr);
    c.fillStyle=MAPA.papel;c.fillText(t,lx+13*dpr,lz);lx+=c.measureText(t).width+38*dpr;
  }
  ahoraMapa(c,24*dpr+8*dpr,lz+24*dpr,dpr,letra);
  }
function toggleBigMap(){
  if(!$("backpack").hidden||panel.classList.contains("on")||OFICIO.abierto||TABLERO.abierto)return;
  BM.on=!BM.on;
  document.body.classList.toggle("bmo",BM.on);
  bmEl.style.display=BM.on?"block":"none";
  if(BM.on){
    paused=true;
    mouseL=false;mouseDrag=false;
    for(const k in keys)keys[k]=false;
    for(const k in pressedK)delete pressedK[k];
    if(document.pointerLockElement)document.exitPointerLock();
    BM.zoom=1;
    BM.ox=(MAPA_R[0]+MAPA_R[1])/2;
    BM.oz=(MAPA_R[2]+MAPA_R[3])/2;
    BM.dirty=true;
  }else{paused=false;if(started)lockPtr();}
}
bmCv.addEventListener("wheel",e=>{
  e.preventDefault();
  BM.zoom=Math.max(0.6,Math.min(8,BM.zoom*(e.deltaY<0?1.2:1/1.2)));
  BM.dirty=true;
},{passive:false});
bmCv.addEventListener("mousedown",e=>{BM.drag=true;BM.lx=e.clientX;BM.ly=e.clientY;});addEventListener("mouseup",()=>{BM.drag=false;});
addEventListener("mousemove",e=>{
  if(BM.on&&BM.drag){
    const S=bmScale()/(window.devicePixelRatio||1);
    BM.ox-=(e.clientX-BM.lx)/S;
    BM.oz-=(e.clientY-BM.ly)/S;
    BM.lx=e.clientX;
    BM.ly=e.clientY;
    BM.dirty=true;
  }
});
addEventListener("keydown",e=>{
  if(!started||e.repeat)return;
  if(e.code==="KeyM"){toggleBigMap();
  }else if(BM.on&&e.code==="KeyC"){BM.ox=st.x;
  BM.oz=st.z;
  BM.dirty=true;
  }else if(BM.on&&e.code==="Escape"){toggleBigMap();
  }
});
