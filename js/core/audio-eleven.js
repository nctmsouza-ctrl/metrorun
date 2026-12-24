/* Metrorunners · js/core/audio-eleven.js — lo grabado con ElevenLabs: unas 25 voces por criatura, 24 pisadas por piso y nueve temas de música (tools/sonidos_eleven.py).
   Vive en modelos/sonidos-eleven/ y NO va al repositorio, que es público. Si falta, quedan los sonidos libres de modelos/sonidos-libres/ y el juego sigue igual.
   sonidos.bin trae todo comprimido. Las pisadas se abren al empezar; las voces de una criatura, la primera vez que esa criatura aparece (unos 12 MB cada una, abiertas).
   Para que nada se repita: mueTurno() baraja las variantes de cada sonido y no vuelve a una hasta que sonaron todas. Script clásico: va después de audio-muestras.js. */
"use strict";
const ELE={I:null,b:null,desde:0,abre:{},bolsa:{}},ELE_VOCES=["voz","caza","ataca","dolor","muere"];
function eleCarga(){ // la llama mueCarga() antes de pedir los libres
  return fetch("modelos/sonidos-eleven/sonidos.bin").then(r=>r.ok?r.arrayBuffer():null).then(b=>{
    if(!b)return;const n=new DataView(b).getUint32(0,true);ELE.I=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));ELE.b=b;ELE.desde=4+n;
  }).catch(e=>console.warn("sonidos-eleven: "+e.message));
}
const eleHay=k=>!!(ELE.I&&ELE.I[k]);
function eleAbre(k){ // cada variante entra a MUE.B[k] apenas está lista
  if(!eleHay(k)||!ELE.b||!AC)return null;
  return ELE.abre[k]||(ELE.abre[k]=Promise.all(ELE.I[k].map(([a,n])=>AC.decodeAudioData(ELE.b.slice(ELE.desde+a,ELE.desde+a+n)).then(b=>{(MUE.B[k]||(MUE.B[k]=[])).push(b);}).catch(e=>console.warn("audio "+k+": "+e.message)))));
}
function eleCriatura(t){if(ELE.I)for(const q of ELE_VOCES)eleAbre(q+"_"+t);}
// qué variante toca ahora: se reparten como naipes, y la primera de una mano nunca es la última de la anterior
function mueTurno(k,n){
  let B=ELE.bolsa[k];
  if(!B||!B.L.length||B.n!==n){const u=B?B.u:-1,L=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.random()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]];}if(n>1&&L[n-1]===u)[L[0],L[n-1]]=[L[n-1],L[0]];B=ELE.bolsa[k]={L,n,u};}
  return B.u=B.L.pop();
}
