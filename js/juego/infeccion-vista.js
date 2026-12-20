/* Metrorunners · js/juego/infeccion-vista.js — la infección y la enfermería, lado del navegador: ícono chico con la etapa, vista distorsionada
   (uniforme "inf" de postproceso.js), antídoto y el punto de uso en PM-01. Las reglas están en infeccion.js y enfermeria.js y las aplica el servidor.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const INFV={el:document.createElement("div"),dicho:false};
INFV.el.id="infec";INFV.el.hidden=true;
INFV.el.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1v22M1 12h22M4.2 4.2l15.6 15.6M19.8 4.2L4.2 19.8"/><circle cx="12" cy="12" r="6.5"/></svg><i></i><i></i><i></i>';
stage.append(INFV.el);
// h: lo que manda el servidor sobre mí: [vida, caídas, etapa, avance, freno]; sin infección vienen solo los dos primeros
function infeccionRecibe(h){
  const e=h[2]||0,antes=st.inf||0,fr=h[4]||0;
  st.inf=e;ciclo.inf=e?[h[3],fr]:null;
  if(e!==antes){INFV.el.hidden=!e;INFV.el.dataset.e=e;INFV.el.setAttribute("aria-label","Infección, etapa "+e);}
  INFV.el.classList.toggle("frenada",fr>0);
  if(e&&!antes&&!INFV.dicho){INFV.dicho=true;radio("INFECCIÓN","Esa herida se infectó. Un antídoto la frena; curarla, solo en la enfermería.","#ffcf8a","RUBÉN");}
}
// un cuadro (lo llama updCiclo): la distorsión entra y sale de a poco
function updInfeccion(dt){
  const u=matFinal.uniforms.inf,va=INF_.vista[st.inf||0]*(ciclo.inf&&ciclo.inf[1]>0?INF_.vistaFrenada:1);
  u.value=Math.abs(va-u.value)<0.002?va:u.value+(va-u.value)*Math.min(1,0.8*dt);
}
// la llama la mochila (backpack.js): true si se gasta
function antidotoUsar(){
  const no=!enRed||!st.inf?"NO ESTÁS INFECTADO":ciclo.inf[1]>0?"EL ANTÍDOTO SIGUE HACIENDO EFECTO":st.inmovil?"AHORA NO PUEDES":"";
  if(no){toast(no,"#ffb347",true);return false;}
  misionPide("enfermeria","antidoto");ciclo.inf[1]=INF_.frena;return true;
}

/* ---- la enfermería ---- */
function enfermeriaFabrica(){
  const falta=Object.entries(ENF_.fabrica.cuesta).filter(([id,n])=>(ciclo.alijo.stock[id]||0)<n);
  if(falta.length)toast("FALTA EN EL ALIJO · "+falta.map(([id,n])=>backpack.items[id].name.toUpperCase()+" "+(ciclo.alijo.stock[id]||0)+"/"+n).join(" · "),"#ffb347",true);
  else misionPide("enfermeria","fabrica");
}
function enfermeriaInstalar(){ // una vez, al crear las escenas
  if(!escenas.metroBase.real)return;
  const n=()=>enfermeriaNivel(ciclo.alijo);
  escenas.get("metro-pm01").interactables.push({
    x:ENF_.x,y:ENF_.y+0.3,z:ENF_.z,r:ENF_.r,height:2.5,propia:true,si:()=>enRed&&!red.duelo,
    get txt(){
      const q=n()>=ENF_.revive.nivel&&CIC.caidos.find(c=>c[0]!==red.id);
      return "ENFERMERÍA"+(q?" · TRAER AL "+misNombre(q[0]):"")+(n()>=ENF_.fabrica.nivel?"   ·   Q · FABRICAR BOTIQUÍN Y VENDAS":"");
    },
    fn:()=>misionPide("enfermeria","atiende"),
    get alt(){return n()>=ENF_.fabrica.nivel?enfermeriaFabrica:undefined;}
  });
}
// true si el suceso era de aquí (lo llama cicloSuceso)
function enfermeriaSuceso(e,mio){
  if(e.t==="camilla"){
    if(mio){
      Object.assign(ciclo.aire,{cartucho:nuevoCartucho("base",filtroLleno()),ahogo:0,desmayo:0,caido:0,muerto:0,levantar:0});
      CIC.pide=false;ciclo.fuera=false; // no cuenta como un regreso con botín
      toast("TE TRAJERON A LA ENFERMERÍA","#83ffd7",true);
    }else if(e.q===red.id)toast(misNombre(e.j)+" ESTÁ DE VUELTA","#83ffd7",true);
    return true;
  }
  if(e.t!=="atiende")return false;
  if(!mio)return true;
  if(e.n>0||e.cura)sfx("recoge");
  if(e.cura)toast("INFECCIÓN CURADA","#83ffd7",true);
  else if(e.espera)toast("LA CAMILLA ESTARÁ LISTA EN "+e.espera+" s","#ffb347",true);
  else if(st.inf)toast("LA INFECCIÓN SE CURA CON LA ENFERMERÍA EN NIVEL "+enfInfeccion(ciclo.alijo),"#ffb347",true);
  else if(!e.n)toast(st.hp<hpMax()-1?"AQUÍ NO PUEDEN CURARTE MÁS":"ESTÁS BIEN","#83ffd7",true);
  return true;
}
