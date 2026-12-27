/* Metrorunners · js/juego/comunidades-vista.js — lo que se ve de la memoria de las comunidades (reglas en comunidades.js): hablarles, vendar a sus heridos,
   la lista de trueque al lado de la mochila, lo que dicen y cómo te ven en el mapa grande. Solo navegador. Script clásico: el orden de carga importa. */
"use strict";
const COMV={e:null,uso:null,t:0,ruben:false};
const comNombre=(ci,cuerpo)=>(CONFIG.gente[COMUNIDADES[ci].cfg.id][cuerpo]||["Alguien",0,""]);
const comMio=e=>!enRed||e.j===red.id;
const comMalo=e=>e.hu.heri&&e.hp<e.max*0.95; // herido y todavía sin vendar
function comPide(accion,dato){if(enRed)misionPide("com",accion,dato);else{const j=players[0];j.arm=ARMI;comUsar(j,accion,dato);}}
// entrega de la mochila lo que cuesta y pide el cambio; si no se puede, vuelve (comSuceso "no")
function comPaga(L,accion,dato){
  if(Object.entries(L).some(([id,n])=>backpack.quantity(id)<n))return;
  for(const id in L)backpack.soltar(id,L[id]);
  comPide(accion,dato);inventario.refrescar();cicloGuardar();
}
// lo que llega a la mochila; lo que no cabe queda en el suelo
function comRecibe(L){
  let sobra=false;
  for(const [id,n] of Object.entries(L)){
    const k=backpack.add(id,n),r=n-k;
    if(id==="cartucho")for(let i=0;i<k;i++)ciclo.aire.repuestos.push(nuevoCartucho("basico"));
    if(r<=0)continue;
    sobra=true;
    if(bultoRed())for(let i=0;i<(id==="cartucho"?r:1);i++)misionPide("bulto","pon",id+":"+(id==="cartucho"?1:r)+":"+AIRE_.cartuchos.basico+":0");
    else{const B=bultoCerca().band;B.Q.set(id,(B.Q.get(id)||0)+r);B.ajusta();}
  }
  if(sobra)toast("NO TE CABE · QUEDÓ EN EL SUELO","#ffb347",true);
  inventario.refrescar();cicloGuardar();
}

/* ---- la lista ---- */
const comLinea=(L,accion,dato,o)=>({cost:L,puede:Object.entries(L).every(([id,n])=>backpack.quantity(id)>=n),hacer:()=>comPaga(L,accion,dato),...o});
function comLista(ci){
  if(!comPaz(ci))return [];
  const G=comGente(ci),n=comNivel(ci),L=[],uno=c=>Object.keys(c)[0];
  if(!comHoy(ci,"pedido")){const [i,q]=comPedido(ci);L.push(comLinea(q,"ofrece",ci+":"+i,{id:uno(q),nombre:"Lo que les falta hoy · "+nombreDe(q)}));}
  if(n>1&&!comHoy(ci,"regalo")){const q=comRegalo(ci);L.push(comLinea({},"regalo",String(ci),{id:uno(q),nombre:"Lo que te guardaron · "+nombreDe(q)}));}
  if(n>0)G.cambia.forEach((q,i)=>{if((n>1||!q.amigos)&&!yaLaTengo(q.da))L.push(comLinea(q.por,"cambia",ci+":"+i,{id:uno(q.da),nombre:nombreDe(q.da)}));});
  return L;
}
const COM_TRATO=["Los tienen por enemigos.","Todavía no los conocen. Lo que les lleves cuenta.","Ya los reconocen: cambian cosas y no les disparan.","Son de confianza: si los ven en apuros, van.","Son aliados. Aquí el aire es limpio, y si caen en la calle, los van a buscar."];
function comAbre(e){
  const ci=e.hu.ci,G=comGente(ci),[nombre,,oficio]=comNombre(ci,e.hu.cuerpo),n=comNivel(ci),t=n<1&&comEsLider(e.hu)?FAMA.dice.lider[0]:FAMA.dice.saluda[n+1];
  radio(t,t,"#d8cfae",nombre.toUpperCase());
  openBackpack(false,Object.assign(crearBandeja(nombre,{},{filas:1}),{nombre:G.nombre+" · "+oficio,rotulo:n>0?"Trueque":"Llevarles algo",sinCampo:true,verbo:"Mostrar",meter:()=>0,mejoras:()=>comLista(ci),
    get texto(){return COM_TRATO[comAliado(ci)?4:comNivel(ci)+1];}}));
}
function comHabla(){
  const e=COMV.e;if(!e||!enemies.includes(e)||!comEnPaz(e))return;
  if(!comMalo(e)){if(dlgMia())return;if(dlgInicio(players[0],e.hu))comPide("abre",e.id);else comAbre(e);return;}
  if(!backpack.quantity("venda")){toast("NECESITAS UNA VENDA","#ffb347",true);return;}
  comPaga({venda:1},"cura",e.id);
}

/* ---- lo que pasa ---- */
const COM_URGE=["corre","ataca","agrede","traicion","roba"];
const COM_NIVEL={baja:{"-1":"AHORA LOS BUSCAN",0:"YA NO CONFÍAN EN USTEDES",1:"LES PERDIERON CONFIANZA"},sube:{0:"DEJARON DE BUSCARLOS",1:"YA LOS RECONOCEN · HÁBLALES PARA CAMBIAR COSAS",2:"AHORA LOS AYUDAN"}};
function comSuceso(e){
  if(dlgSuceso(e))return;
  if(e.q==="dice"){
    if(e.j!==undefined&&!comMio(e)||st.pm||Math.hypot(e.x-st.x,e.z-st.z)>50)return;
    const t=FAMA.dice[e.k][e.i];radio(t,t,COM_URGE.includes(e.k)?"#ff5060":"#d8cfae",comNombre(e.ci,e.de)[0].toUpperCase());
    if(e.k==="alto"&&!COMV.ruben){COMV.ruben=true;rubenComenta("Esa gente no le dispara al que llega caminando. Háblales. Si les llevas lo que les falta, se acuerdan.");}
  }else if(e.q==="nivel")toast(comGente(e.ci).nombre.toUpperCase()+" · "+COM_NIVEL[e.sube?"sube":"baja"][e.n],e.sube?"#83ffd7":"#ff8a6a",true);
  else if(!comMio(e))return;
  else if(e.q==="da"){comRecibe(e.L);sfx("recoge");}
  else if(e.q==="no"){comRecibe(e.L);toast("NO SE PUDO · TE LO DEVUELVEN","#ffb347",true);}
}
// cómo te ven, en el mapa grande y solo si ya pasó algo con ellos
function comMapa(c,X,Z){
  for(let ci=0;ci<COMUNIDADES.length;ci++){
    if(!comGente(ci)||!comFama(ci))continue;const ali=comAliado(ci);
    const C=COMUNIDADES[ci].cfg,n=comNivel(ci),t=comGente(ci).nombre.toUpperCase()+" · "+(ali?"ALIADOS":["LOS BUSCAN","DESCONFÍAN","LOS RECONOCEN","LOS AYUDAN"][n+1]);
    c.fillStyle=n<0?MAPA.oxido:n>0?MAPA.papel:MAPA.polvo;c.strokeText(t,X(C.x),Z(C.z)+16);c.fillText(t,X(C.x),Z(C.z)+16);
  }
  c.fillStyle=MAPA.papel;dlgMapa(c,X,Z);
}
// un cuadro (lo llama el bucle): a quién se le puede hablar. Un solo punto de uso que se muda a la persona más cercana
function updComunidades(dt){
  if(!COMV.uso){COMV.uso={x:0,y:0,z:0,r:FAMA.habla,height:2.5,propia:true,txt:"",si:()=>!!COMV.e,fn:comHabla};USE.push(COMV.uso);}
  if((COMV.t-=dt)>0&&!COMV.e)return;
  if(COMV.t<=0){
    COMV.t=0.2;COMV.e=null;let m=FAMA.habla;
    if(escenas.current==="superficie"&&!st.inmovil&&!(enRed&&red.duelo))for(const e of enemies){
      if(!e.hu||e.hp<=0||e.prov>0.9||e.hu.heri&&!comMalo(e))continue;
      const d=Math.hypot(e.x-st.x,e.z-st.z);if(d<m&&Math.abs(e.y-st.y)<2.5&&comEnPaz(e)){m=d;COMV.e=e;}
    }
    if(COMV.e){const e=COMV.e;COMV.uso.txt=(comMalo(e)?"VENDAR A ":"HABLAR CON ")+comNombre(e.hu.ci,e.hu.cuerpo)[0].split(" ")[0].toUpperCase();}
  }
  const e=COMV.e;if(e){COMV.uso.x=e.x;COMV.uso.y=e.y;COMV.uso.z=e.z;}
}
