/* Metrorunners · js/juego/dialogos-vista.js — las conversaciones en pantalla (reglas en dialogos.js): una línea abajo con lo que te dicen y hasta 3 respuestas con 1, 2 y 3
   (cruceta ←, ↑ y → en el mando), el voto de la sala y la tijera de rescate. Los que están cerca leen la charla de su compañero, sin respuestas.
   El mundo no se detiene y te puedes mover. Lo que no tiene vuelta atrás se elige manteniendo la tecla.
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
// d: lo que se ve {j, e, ci, de, n, op, texto, T: s que quedan en pantalla} · voto: {k, ci, j, si, no, n, t, mio} · man: la respuesta que se está manteniendo {i, t} · mando: contestó con el mando
const DLGV={d:null,voto:null,man:null,mando:false,prev:[],tijera:null};
const DLG_TECLA=["1","2","3"],DLG_CRUZ=[14,12,15],DLG_FLECHA=["←","↑","→"],DLG_MANTEN=0.8;
const charlaEl=document.createElement("div");charlaEl.id="charla";charlaEl.hidden=true;charlaEl.innerHTML="<b></b><p></p><ol></ol>";
const votoCom=document.createElement("div");votoCom.id="votoCom";votoCom.className="votoSala";votoCom.hidden=true;
votoCom.innerHTML="<h3></h3><p><b></b><span></span></p><p><b></b><span></span></p><small></small>";
stage.append(charlaEl,votoCom);
const [charlaQuien,charlaTx,charlaOp]=["b","p","ol"].map(q=>charlaEl.querySelector(q));
const dlgMia=()=>!!DLGV.d&&DLGV.d.mia&&DLGV.d.op.length>0;
const dlgPuedo=()=>started&&!paused&&$("backpack").hidden&&!MJ.g&&!st.inmovil;
const dlgVotando=()=>!!DLGV.voto&&DLGV.voto.mio===undefined&&!dlgMia();

/* ---- lo que llega ---- true si era de esto (comSuceso) */
const DLG_AVISO={
  pedido:"ANOTADO · LA TIJERA DE RESCATE ESTÁ EN EL ESTADIO",tijera:"TIENEN LA TIJERA DE RESCATE · LLÉVENSELA A OSVALDO",
  alianza:ci=>"SON ALIADOS DE "+comGente(ci).con.toUpperCase(),ruptura:ci=>"SE ROMPIÓ LA ALIANZA CON "+comGente(ci).con.toUpperCase(),
  guerra:ci=>"ESTÁN EN GUERRA CON "+comGente(ci).con.toUpperCase(),muerto:ci=>"MATARON A "+comNombre(ci,comLider(ci))[0].toUpperCase()+" · CON ELLOS YA NO HAY ALIANZA"
};
const dlgFrase=(de,n,v)=>{const q=DLG.gente[de].nodos[n]?.dice;return Array.isArray(q)?q[v]?.[1]||"":q||"";};
function dlgTexto(e){
  const ya=e.r?dlgOp(e.de,...e.r)?.r||"":"",cura=comLid(e.ci).cura;
  return [ya,e.n?dlgFrase(e.de,e.n,e.v):e.espera?"Convérsenlo. Yo espero.":""].filter(Boolean).join(" ").replace("{n}",cura?comNombre(e.ci,cura)[0].split(" ")[0]:"los míos");
}
function dlgSuceso(e){
  if(e.q==="dlg"){
    const mia=comMio(e);if(!mia&&(DLGV.d?.mia||st.pm||Math.hypot(e.x-st.x,e.z-st.z)>12))return true;
    const texto=dlgTexto(e);DLGV.man=null;if(!texto){if(mia)dlgCierra();return true;}
    DLGV.d={...e,mia,texto,T:e.op.length&&mia||e.espera?DLG.calla:texto.length/17+2};keys.Digit1=false;dlgDibuja();sfx("interact");return true;
  }
  if(e.q==="dlgfin"){
    if(e.k==="ocupado"){if(comMio(e))toast("YA ESTÁ CONVERSANDO CON OTRO","#ffb347",true);return true;}
    if(DLGV.d&&DLGV.d.j===e.j)dlgCierra();
    if(e.k==="trueque"&&comMio(e)){const q=enemies.find(o=>o.id===e.e&&o.hu);if(q&&comEnPaz(q))comAbre(q);}
    return true;
  }
  if(e.q==="voto"){
    const V=DLGV.voto;if(e.fin||e.n<2){DLGV.voto=null;DLGV.man=null;if(e.fin<0)toast("NO SE PUSIERON DE ACUERDO · TODO SIGUE IGUAL","#ffb347",true);}
    else DLGV.voto={...e,T:e.seg,mio:V?V.mio:comMio(e)?1:undefined};
    dlgVotoDibuja();return true;
  }
  if(e.q!=="lid")return false;
  const t=DLG_AVISO[e.k];toast(typeof t==="function"?t(e.ci):t,["pedido","tijera","alianza"].includes(e.k)?"#83ffd7":"#ff8a6a",true);
  if(e.k==="tijera"||e.k==="alianza")sfx("recoge");
  return true;
}

/* ---- dibujo ---- */
function dlgCierra(){DLGV.d=null;DLGV.man=null;charlaEl.hidden=true;}
function dlgDibuja(){
  const d=DLGV.d;charlaEl.hidden=!d;if(!d)return;
  charlaQuien.textContent=comNombre(d.ci,d.de)[0].toUpperCase();charlaTx.textContent=d.texto;charlaOp.textContent="";
  if(!d.mia)return;
  d.op.forEach((i,k)=>{
    const o=dlgOp(d.de,d.n,i),li=document.createElement("li"),b=document.createElement("kbd"),s=document.createElement("span"),falta=o.pide&&Object.entries(o.pide).some(([id,n])=>backpack.quantity(id)<n);
    b.textContent=DLGV.mando?DLG_FLECHA[k]:DLG_TECLA[k];s.textContent=o.t;
    if(o.pide||o.manten){const m=document.createElement("small");m.textContent=[o.pide&&(falta?"Te falta: ":"Entregas: ")+nombreDe(o.pide),o.manten&&"Mantén"].filter(Boolean).join(" · ");s.append(m);}
    if(falta)li.className="no";li.append(document.createElement("i"),b,s);charlaOp.append(li);
  });
}
const DLG_VOTO={alianza:"QUIERE ALIARSE CON",ruptura:"QUIERE ROMPER CON",guerra:"QUIERE LA GUERRA CON"};
function dlgVotoDibuja(){
  const V=DLGV.voto;votoCom.hidden=!V;if(!V)return;
  const [a,b]=votoCom.querySelectorAll("b"),[c,d]=votoCom.querySelectorAll("span"),T=DLGV.mando?DLG_FLECHA:DLG_TECLA;
  wT(votoCom.querySelector("h3"),misNombre(V.j)+" "+DLG_VOTO[V.k]+" "+comGente(V.ci).con.toUpperCase());
  wT(a,T[0]+" · SÍ");wT(c,V.si);wT(b,T[1]+" · NO");wT(d,V.no);
  wT(votoCom.querySelector("small"),(V.mio===undefined?"MANTÉN LA TECLA PARA VOTAR":"YA VOTASTE")+" · "+Math.max(0,Math.ceil(V.T))+" S · SI EMPATAN, NADA CAMBIA");
}

/* ---- contestar ---- */
function dlgContesta(k){
  if(dlgMia()){
    const d=DLGV.d,i=d.op[k],o=dlgOp(d.de,d.n,i),dato=d.de+":"+d.n+":"+i;if(!o)return;
    if(o.pide){if(Object.entries(o.pide).some(([id,n])=>backpack.quantity(id)<n)){toast("TE FALTA "+nombreDe(o.pide).toUpperCase(),"#ffb347",true);return;}comPaga(o.pide,"di",dato);}
    else comPide("di",dato);
  }else if(dlgVotando()&&k<2){DLGV.voto.mio=k?0:1;comPide("vota",k?0:1);dlgVotoDibuja();}
}
function dlgAprieta(k,mando){
  const cambia=DLGV.mando!==mando;DLGV.mando=mando;if(cambia){dlgDibuja();dlgVotoDibuja();}
  if(dlgMia()){const d=DLGV.d;if(k>=d.op.length)return;if(!dlgOp(d.de,d.n,d.op[k]).manten){dlgContesta(k);return;}}else if(k>1)return;
  DLGV.man={k,t:0};
}
function dlgSuelta(k){if(DLGV.man&&DLGV.man.k===k){DLGV.man=null;dlgAvance(0);}}
function dlgAvance(q){const k=DLGV.man?DLGV.man.k:-1;[...charlaOp.children].forEach((li,i)=>wS(li.firstChild,"width",pct(i===k?q*100:0)));}
addEventListener("keydown",e=>{
  const k=DLG_TECLA.indexOf(e.key);if(k<0||!dlgMia()&&!dlgVotando()||!dlgPuedo()||e.target?.type==="text"||e.target?.tagName==="TEXTAREA")return;
  e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)dlgAprieta(k,false);
},true);
addEventListener("keyup",e=>{const k=DLG_TECLA.indexOf(e.key);if(k>=0)dlgSuelta(k);},true);
addEventListener("blur",()=>{DLGV.man=null;});
// lo llama el bucle apenas lee la entrada: con una respuesta pendiente, la cruceta contesta en vez de usar, curar o cambiar de arma
function dlgEntrada(inp,dt){
  let gp=null;try{gp=gpId!==null&&[...navigator.getGamepads()].find(p=>p&&p.index===gpId);}catch(e){/* sin mando */}
  const b=gp?gp.buttons.map(x=>x.pressed):[],va=(dlgMia()||dlgVotando())&&dlgPuedo();
  if(va){DLG_CRUZ.forEach((n,k)=>{if(b[n]&&!DLGV.prev[n])dlgAprieta(k,true);else if(!b[n]&&DLGV.prev[n])dlgSuelta(k);});if(gp){inp.usePressed=inp.usePressed&&!b[12];if(b[14])inp.s3=false;if(b[15])inp.cambia=false;}}
  else if(gp&&chaOp()&&dlgPuedo()){DLG_CRUZ.forEach((n,k)=>{if(b[n]&&!DLGV.prev[n]){DLGV.mando=true;chaContesta(k);}});inp.usePressed=inp.usePressed&&!b[12];if(b[14])inp.s3=false;}
  DLGV.prev=b;
  const m=DLGV.man;if(!m)return;
  if(!va){DLGV.man=null;return;}
  m.t+=dt;dlgAvance(Math.min(1,m.t/DLG_MANTEN));if(m.t>=DLG_MANTEN){DLGV.man=null;dlgContesta(m.k);}
}

/* ---- la tijera, en la carpa del estadio ---- */
function dlgTijeraArma(){
  const T=DLG.tijera,g=new THREE.Group(),mat=(c,m,r)=>new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r}),rojo=mat(0x7d2a1c,0.25,0.6),fierro=mat(0x8b9094,0.7,0.42),goma=mat(0x17181a,0.05,0.9);
  const pon=(geo,m,x,y,z,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o;};
  pon(new THREE.CylinderGeometry(0.075,0.085,0.42,20),rojo,0,0.1,0,Math.PI/2);pon(new THREE.CylinderGeometry(0.09,0.09,0.05,20),fierro,0,0.1,0.2,Math.PI/2);pon(new THREE.CylinderGeometry(0.05,0.07,0.1,16),goma,0,0.1,-0.26,Math.PI/2);
  pon(new THREE.TorusGeometry(0.1,0.016,10,20,Math.PI),goma,0,0.16,0.05,0,Math.PI/2,0);pon(new THREE.BoxGeometry(0.13,0.07,0.12),fierro,0,0.1,0.28);
  const hoja=new THREE.Shape();hoja.moveTo(-0.03,0);hoja.quadraticCurveTo(0.09,0.12,0.035,0.36);hoja.lineTo(0.005,0.38);hoja.quadraticCurveTo(0.03,0.16,-0.05,0.05);
  const H=new THREE.ExtrudeGeometry(hoja,{depth:0.03,bevelEnabled:true,bevelThickness:0.004,bevelSize:0.004,bevelSegments:2,curveSegments:10});
  for(const s of [1,-1]){const o=pon(H,fierro,s*0.02,0.085+(s>0?0:0.03),0.3,Math.PI/2);o.scale.x=s;}
  const cable=new THREE.CatmullRomCurve3([[0,0.1,-0.3],[0.12,0.05,-0.42],[0.32,0.03,-0.3],[0.3,0.03,-0.05],[0.42,0.03,0.12]].map(p=>new THREE.Vector3(...p)));pon(new THREE.TubeGeometry(cable,28,0.013,8),goma,0,0,0);
  g.position.set(T.x,T.y,T.z);g.rotation.y=0.7;scene.add(g);
  return{g,uso:{x:T.x,y:T.y,z:T.z,r:2,height:2.5,propia:true,mision:true,txt:"TOMAR LA TIJERA DE RESCATE",si:()=>ciclo.on&&!comMemoria().tij&&!!comLid(comDeId("bomberos")).pedido&&!st.pm&&!st.inmovil,fn:()=>comPide("tijera")}};
}
// dónde está, en el mapa grande, mientras la buscan
function dlgMapa(c,X,Z){
  if(!COMUNIDADES.length||comDeId("bomberos")<0||!comLid(comDeId("bomberos")).pedido||comMemoria().tij)return;
  const T=DLG.tijera,t="TIJERA DE RESCATE";c.fillStyle=MAPA.papel;c.strokeText(t,X(T.x),Z(T.z)-10);c.fillText(t,X(T.x),Z(T.z)-10);c.fillStyle=MAPA.papel;
}

/* ---- un cuadro (lo llama el bucle) ---- */
function updDialogos(dt){
  if(MAIPU_REAL_ON){if(!DLGV.tijera){DLGV.tijera=dlgTijeraArma();USE.push(DLGV.tijera.uso);}DLGV.tijera.g.visible=!comMemoria().tij&&Math.hypot(st.x-DLG.tijera.x,st.z-DLG.tijera.z)<60;}
  const d=DLGV.d;if(d&&((d.T-=dt)<=0||st.pm||!d.mia&&Math.hypot(d.x-st.x,d.z-st.z)>16))dlgCierra();
  const V=DLGV.voto;if(V){V.T-=dt;if(V.T<-3)DLGV.voto=null;dlgVotoDibuja();}
}
