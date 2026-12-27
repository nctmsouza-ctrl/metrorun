/* Metrorunners · js/juego/red-gestos.js — lo que un jugador hace con las manos, visto por los demás: golpes, lanzamientos, recargas, curas y las armas que lleva colgadas.
   Cada PC avisa solo cuando algo empieza o se corta (m.k); el servidor lo reparte sin mirarlo (e.k) y cada navegador lo dibuja con las mismas funciones que mueven el cuerpo propio.
   Se muestra en el momento del pasado en que se está dibujando a ese jugador, para que calce con sus pasos. Solo dibujo: el daño y la munición van por su lado (red-tiros.js).
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa (va después de red-otros.js). */
"use strict";
/* avisos: [1, golpe, fuerte, duración, momento en que pega] · [2, qué tiene en alto: 0 nada, 1 un lanzable, 2 un golpe cargado] · [3, duración] lanzó ·
   [4, duración, quedaba bala] recarga (cuándo parte y cuándo se corta lo dice s.recT, de red-comun.js) · [6, qué] se cura · [7] dejó de curarse · [8, principal, secundaria, cuerpo] lo que lleva ·
   [9, x, y, z, cómo] apoyó la mano en algo que se usa (manoCod) · [10] la sacó · [11, gesto] usó una habilidad (habilidades-gesto.js). Tiempos en centésimas de s */
const GR_GOLPES=Object.keys(PEG),GR_ARMAS=Object.keys(ARMAS),GR_CURA=["medkit","antidoto","venda"],GR_LLEVA=10; // s entre avisos de lo que lleva, para quien entró después
const GRY={golpeT:0,rec:null,recT:0,arriba:0,ges:"",gesT:0,lleva:"",cuando:0,mano:null,hab:-1}; // lo último que avisé
const GR_MANO=["palma","manilla","boton","cosa"];
// el punto que toca la mano, en cm desde sus pies, y en un solo número con qué mano y hacia dónde mira la superficie (48 rumbos, 5 alturas)
function manoCod(tipo,p,n,c){
  const cm=v=>clamp(Math.round(v*100),0,999),az=n?Math.round(Math.atan2(n.x,n.z)/6.28319*48+48)%48:0,el=n?clamp(Math.round(Math.asin(clamp(n.y,0,1))/1.5708*4),0,4):0;
  return[9,cm(p.x-c.x+4),cm(p.y-c.y+4),cm(p.z-c.z+4),Math.max(0,GR_MANO.indexOf(tipo))*240+el*48+az];
}
function manoDecod([,x,y,z,w],c){
  const k=w%240,az=k%48/48*6.28319,el=Math.floor(k/48)/4*1.5708;
  return{tipo:GR_MANO[Math.floor(w/240)]||"palma",p:new THREE.Vector3(c.x+x/100-4,c.y+y/100-4,c.z+z/100-4),n:new THREE.Vector3(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el))};
}
const _cs=t=>clamp(Math.round(t*100),0,999);

/* ---- lo que aviso ---- */
function gestosAdjunta(m){
  const L=[],a=armaInfo(),Y=GRY,arriba=AR.prep&&a.lanza?1:AR.carga>0?2:0,ahora=performance.now()/1000;
  if(AR.golpeT>Y.golpeT+0.03)L.push(a.lanza?[3,_cs(a.cad)]:[1,Math.max(0,GR_GOLPES.findIndex(k=>PEG[k]===AR.tipo)),AR.fuerte?1:0,_cs(AR.golpeD),_cs(AR.golpeP)]);
  else if(arriba!==Y.arriba)L.push([2,arriba]);
  Y.golpeT=AR.golpeT;Y.arriba=arriba;
  if(AR.rec&&(AR.rec!==Y.rec||AR.rec.t<Y.recT))L.push([4,_cs(AR.rec.dur),AR.rec.conBala?1:0]);
  Y.rec=AR.rec;Y.recT=AR.rec?AR.rec.t:0;
  if(GES.id&&(GES.id!==Y.ges||GES.t<Y.gesT))L.push([6,Math.max(0,GR_CURA.indexOf(GES.id))]);
  else if(!GES.id&&Y.ges&&Y.gesT<GES_[GES_TIPO[Y.ges]].fin-0.1)L.push([7]);
  Y.ges=GES.id;Y.gesT=GES.t;
  {const A=TOCA.aviso;TOCA.aviso=null;
    if(A){Y.mano=A.T;L.push(manoCod(A.T.tipo,A.p,A.n,st));}
    else if(Y.mano&&(Y.mano.suelta||CUERPO.toca!==Y.mano)){Y.mano=null;L.push([10]);}}
  const b=enMano(),l=ACC_R.map(r=>GR_ARMAS.indexOf(b?.ranura(r))+1),c=l.join();
  if(c!==Y.lleva||ahora-Y.cuando>GR_LLEVA){Y.lleva=c;Y.cuando=ahora;L.push([8,...l]);}
  if(Y.hab>=0){L.push([11,Y.hab]);Y.hab=-1;}
  if(L.length)m.k=L;
}

/* ---- lo que hacen los demás ---- */
// L: [[quién, su último comando, ...aviso]...]
function gestosRecibe(L){for(const [id,ack,...a] of L||[]){const o=otros.get(id);if(o){(o.avisos||(o.avisos=[])).push([ack*FIX,a]);if(o.avisos.length>40)o.avisos.shift();}}}
const gestoOtro=()=>({golpe:null,arriba:0,sube:0,carga:null,bota:0,mano:false});
function gestoEmpieza(o,H,a){
  const K=o.K,[que,x=0,y=0,z=0,w=0]=a;
  if(que===1){H.golpe={t:0,d:Math.max(0.1,z/100),p:clamp(w/100,0.05,0.9),q:PEG[GR_GOLPES[x]]||PEG.derecha,fuerte:!!y};H.arriba=0;}
  else if(que===2){H.arriba=x;H.sube=0;}
  else if(que===3){H.golpe={t:0,d:Math.max(0.1,x/100),lanza:true};H.arriba=0;}
  else if(que===4)H.carga={arma:K.arma,dur:Math.max(0.1,x/100),conBala:!!y};
  else if(que===6)gesParte(K.ges,GR_CURA[x]||GR_CURA[0],K.arma,true);
  else if(que===7)K.ges.id="";
  else if(que===9&&w>=0){const q=manoDecod(a,o.s);H.mano=true;if(q.tipo==="cosa")tocaCosa(K,q.p.x,q.p.y,q.p.z);else tocaApoya(K,q.p,q.n,q.tipo,()=>H.mano);}
  else if(que===10)H.mano=false;
  else if(que===11)habGestoParte(K,HAG_IDS[x]);
  else if(que===8){const L=K.lleva||(K.lleva={});ACC_R.forEach((r,i)=>{const id=GR_ARMAS[a[i+1]-1];L[r]=id&&ARMAS[id].ranura===r?id:null;});}
}
// cada cuadro, antes de animar su cuerpo. t: el momento de él que se está dibujando
function gestosOtro(o,t,dt){
  const K=o.K,H=o.hace||(o.hace=gestoOtro()),A=o.avisos,s=o.s,a=ARMAS[K.arma];
  if(!K.rv){K.rv=recNuevo();K.ges=gesNuevo();}
  while(A&&A.length&&A[0][0]<=t+0.001)gestoEmpieza(o,H,A.shift()[1]);
  accEquipo(K,false);if(!a)return;
  const botado=s.inmovil||s.trepa!=null||!!K.bulto||K.caeW>0;if(botado){H.golpe=null;H.arriba=0;}
  if(H.arma!==K.arma){H.arma=K.arma;if(H.golpe&&!H.golpe.lanza)H.golpe=null;H.bota=0;}
  // golpes y lanzamientos: el mismo avance que avanceGolpe
  const G=H.golpe;let u=0;K.golpeArriba=H.arriba===2;K.golpeQ=null;
  if(G){
    G.t+=dt;
    if(G.lanza){u=a.lanza?0.27+G.t/G.d:1;if(u>0.59&&!G.solto){G.solto=true;H.bota=0.45;}}
    else{const v=G.t/G.d;u=v<G.p?0.3*(G.fuerte?0.9+0.1*v/G.p:v/G.p):0.3+0.7*(v-G.p)/(1-G.p);K.golpeQ=G.q;}
    if(u>=1){H.golpe=null;u=0;}
  }else if(H.arriba){H.sube+=dt;u=H.arriba===2?0.27*suave(Math.min(1,H.sube*3)):a.lanza?0.27:0;if(H.arriba===2)K.golpeQ=PEG.remate;}
  if(!a.lanza&&a.ranura!=="cuerpo")u=0;
  K.golpeK=u>0?Math.max(0.001,u):0;
  if(H.bota>0&&(H.bota-=dt)<0.22&&!H.saca&&!K.cambio&&a.lanza){H.saca=true;K.cambio={de:K.arma,a:K.arma,t:0};}
  if(!(H.bota>0))H.saca=false;
  if(K.armaG?.children[0]&&K.manoVacia!==H.bota>0){K.manoVacia=H.bota>0;K.armaG.children[0].visible=!K.manoVacia;}
  const r=recOtro(K,botado?0:s.recT||0,dt,H.carga,o.vocacion);
  // cura: la corta lo mismo que a mí, y también su propio aviso
  gesAvanza(K.ges,dt,!!K.ges.id&&(botado||!!r||s.aimT>0||K.golpeK>0||K.ges.arma!==K.arma),K,false);
}
/* la recarga de otro: recT dice cuánto lleva recargando y con eso se mueve lo mismo que en uno (recEstado). info: {arma, dur, conBala} de su aviso;
   sin él (quien entró después) se usa el tiempo normal del arma */
function recOtro(K,recT,dt,info,voc){
  const a=ARMAS[K.arma];if(!K.rv)K.rv=recNuevo();if(!a)return null;
  const I=info&&info.arma===K.arma?info:null,P=a.pasos;let r=K.recO;
  if(!(recT>0)||!P)r=null;
  else{
    const dur=I?I.dur:a.recarga,v=r&&r.arma===K.arma?(Math.abs(recT-r.va-dt)>0.12?recT:r.va+dt):recT,t=a.modo==="uno"?v%dur:Math.min(v,dur);
    if(!r||r.arma!==K.arma||t<r.t-0.05)r={arma:K.arma,t:0}; // otra recarga, u otra bala
    const t0=r.t;r.va=v;r.t=t;r.dur=dur;r.conBala=!!I?.conBala;
    for(let k=0;k<P.length;k++)if((P[k]>t0||!t0&&!P[k])&&P[k]<=t&&!(k===2&&r.conBala))accRecarga(K,k);
  }
  K.recO=r;K.recargando=r?clamp(r.t/r.dur,0.001,1):0;
  recEstado(K.rv,dt,K.arma,a,r,voc,9,K);if(K.rv.mano>0.4)recMano(K,K.rv);
  gestoPiezas(K,r);return r;
}
function gestoPiezas(K,rec){
  const g=K.armaG,p=g?.userData.piezas,R=K.rv;if(g&&R.id==="ballesta"){ARMAS3D.tensar(g,!rec,R);recPiezas(g,R,rec);return;} // sin piezas: la cuerda y el virote
  if(!p||g.userData.id!==R.id)return;
  if(p.palanca)p.palanca.position.z=0;
  if(p.tambor){p.tambor.rotation.z=0;p.tambor.position.set(0,0,0);}
  if(p.guardamano)p.guardamano.position.z=PZ.BOMBEO*R.bomba;
  if(p.perno)p.perno.position.z=PZ.BOMBEO*0.75*R.bomba;
  if(p.manija){const v=Math.min(1,R.abre*2),h=_suave(R.abre*2-1);_giraZ(p.manija,1.08*v,0,0.052);p.manija.position.z=PZ.CERROJO*h;if(p.cuerpo){p.cuerpo.visible=h>0.02;p.cuerpo.position.z=PZ.CERROJO*h;}}
  recPiezas(g,R,rec);
}
