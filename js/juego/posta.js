/* Metrorunners · js/juego/posta.js — reglas de la cadena de frío: sacar la conservadora de la cámara y llevarla a la posta
   antes de que se descongele. En el suelo se descongela más rápido; las hieleras de los puestos la enfrían.
   Aquí no hay pantalla ni sonido: cada regla corre igual en Node. Lo que se ve, en posta-vista.js; los números, en CONFIG.posta.
   Script clásico: el orden de carga de index.html importa. */
"use strict";
const POS_=CONFIG.posta,POSTA_FASE={lista:0,llevando:1,espera:2};
const nuevaPosta=()=>({fase:0,frio:0,usadas:{},espera:0,hp:0,suelo:false});
function postaTomar(p,j){
  if(p.fase!==0)return false;
  p.fase=1;p.frio=POS_.frio;p.usadas={};p.hp=j.st.hp;p.suelo=false;return true;
}
function postaHielo(p,id){
  if(p.fase!==1||p.usadas[id])return false;
  p.usadas[id]=true;p.frio=Math.min(POS_.frio,p.frio+POS_.hielo);return true;
}
// devuelve null si no hay nada que entregar, o {entera}: llegó con más de la mitad del frío
function postaEntregar(p){
  if(p.fase!==1)return null;
  const entera=p.frio>POS_.frio/2;p.fase=2;p.espera=POS_.espera;return{entera};
}
// en el suelo de la feria (no sobre un toldo, una caja ni fuera de ella)
const postaEnSuelo=s=>s.onGround&&s.y<0.3&&s.x>FERIA.x0&&s.x<FERIA.x1&&s.z>FERIA.z0&&s.z<FERIA.z1;
// un paso de simulación; devuelve lo que pasó: "pisa" (acaba de tocar el suelo), "golpe", "perdida", "lista"
function postaPaso(p,j,dt){
  const ev=[],s=j.st;
  if(p.fase===2){p.espera-=dt;if(p.espera<=0){p.fase=0;ev.push("lista");}return ev;}
  if(p.fase!==1)return ev;
  const suelo=postaEnSuelo(s);
  if(suelo&&!p.suelo)ev.push("pisa");
  p.suelo=suelo;
  p.frio-=dt*(suelo?POS_.suelo:1);
  if(s.hp<p.hp){p.frio-=POS_.golpe;ev.push("golpe");}
  p.hp=s.hp;
  if(p.frio<=0||s.hp<=0||s.inmovil){p.fase=0;p.frio=0;ev.push("perdida");}
  return ev;
}
