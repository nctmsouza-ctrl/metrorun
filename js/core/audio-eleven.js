/* Metrorunners · js/core/audio-eleven.js — lo grabado con ElevenLabs: unas 25 voces por criatura, 24 pisadas por piso, nueve temas de música
   y unas 290 tomas de armas y golpes (tools/sonidos_eleven.py).
   Vive en modelos/sonidos-eleven/ y NO va al repositorio, que es público. Si falta, quedan los sonidos libres de modelos/sonidos-libres/ y el juego sigue igual.
   sonidos.bin trae todo comprimido. Las pisadas, las armas y los golpes se abren al empezar (unos 60 MB, abiertos); las voces de una criatura, la primera vez que esa criatura aparece (unos 12 MB cada una, abiertas).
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
function eleComunes(){for(const k in ELE.I)if(!ELE_VOCES.includes(k.split("_")[0])&&!k.startsWith("mus_"))eleAbre(k);}

/* ---- armas y golpes ---- todo lo de aquí devuelve true si sonó; si no hay toma, sigue lo de antes (mueArma, audio-muestras.js, y después el sonido por código)
   tiro: [toma, volumen, tono, qué hace el arma después, a los cuántos s, vaina a los s]. De menos a más fuerte: .22, 9 mm, .38, 5,56, calibre 12, .308 */
const ELE_TIRO={
  carabina:["tiro_carabina",0.1,1,,,0.5],subfusil:["tiro_subfusil",0.125,1,,,0.5],pistol:["tiro_pistol",0.16,1,,,0.5],revolver:["tiro_revolver",0.23,1],fusil:["tiro_fusil",0.36,1,,,0.5],
  bombeo:["tiro_bombeo",0.42,1,"bombea",0.38,0.8],recortada:["tiro_recortada",0.45,1],cerrojo:["tiro_cerrojo",0.58,1,"cerrojo",0.52,1],
  arco:["tiro_arco",0.16,1],ballesta:["tiro_ballesta",0.2,1],clavadora:["tiro_clavadora",0.15,1],dardosCorta:["tiro_dardos",0.12,1.06],dardosLarga:["tiro_dardos",0.15,0.86],pistBengala:["tiro_pistBengala",0.24,1],marcadora:["tiro_marcadora",0.12,1]
};
const ELE_BAJO=0.55; // cuánto del golpe grave por código va debajo de cada tiro: es el que se siente en el pecho
// recarga, por paso (saca · mete · cierra): [toma, tono]
const ELE_CARGA={
  pistol:[["corta_saca",1],["corta_mete",1],["corta_cierra",1]],subfusil:[["corta_saca",0.9],["corta_mete",0.9],["corta_cierra",0.9]],carabina:[["corta_saca",1.08],["corta_mete",1.08],["corta_cierra",1.08]],
  fusil:[["larga_saca",1],["larga_mete",1],["larga_cierra",1]],clavadora:[["larga_saca",1.12],["larga_mete",1.12],["corta_cierra",0.86]],bombeo:[,["cartucho",0.95]],cerrojo:[,["cartucho",1.06]],revolver:[,["tamborMete",1]],
  recortada:[["larga_saca",0.84],["cartucho",0.86],["larga_cierra",0.84]],pistBengala:[["corta_saca",0.84],["cartucho",0.82],["corta_cierra",0.84]],
  dardosCorta:[["corta_saca",1.1],["cartucho",1.1],["corta_cierra",1.1]],dardosLarga:[["larga_saca",1.08],["cartucho",1],["larga_cierra",1.08]]
};
const ELE_CIERRA={bombeo:"bombea",cerrojo:"cerrojo",revolver:"tamborCierra"};
// fierros: [volumen al pegar en carne, tono contra lo duro, golpe pesado]
const ELE_FIERRO={tubo:[0.42,1.05],machete:[0.38,1.25],baston:[0.36,1.15],hacha:[0.52,0.95,1],barra:[0.52,1.05,1],almadena:[0.62,0.85,1]};
const ELE_CAE={molotov:["cae_molotov",0.42],humo:["cae_humo",0.24],bengalaMano:["cae_bengala",0.2],pistBengala:["cae_bengala",0.24]};
function elePaso(id,k){const C=ELE.I&&ELE_CARGA[id]?.[k];return !!C&&mueToca(C[0],0.2,0.04,audSale(),C[1]);}
function eleArma(id,accion,vol,sordo,destino){
  if(!ELE.I)return false;
  const F=ELE_FIERRO[id],s=audSale();
  if(accion==="tiro"){
    if(F||ARMAS[id].lanza){const g=F?.[2]&&MUE.B.aire_pesado;return mueToca(g?"aire_pesado":"aire_leve",(g?0.2:F?0.15:0.1)*vol,0.08,s,1,0,g?Math.max(0,ARMAS[id].golpe-0.26):0);} // el soplido termina cuando el golpe llega
    const T=ELE_TIRO[id];if(!T||!destino)return false;
    const K=SFX_CAL[ARMAS[id].mun]?.bajo;
    if(!(sordo?mueToca("tiro_sordo",0.17*vol,0.05,destino):mueToca(T[0],T[1]*vol,0.035,destino,T[2])))return false;
    if(K&&!sordo)_armCapas([["t",0,K[0],K[1],K[2],"sine",K[3]*ELE_BAJO]],vol,1,destino);
    if(T[3])mueToca(T[3],0.22*vol,0.03,destino,1,0,T[4]);
    if(vol>=1&&T[5]&&AC.currentTime>(MUE.sig.vainas||0)){MUE.sig.vainas=AC.currentTime+0.35;mueToca("vainas",0.045,0.1,s,1,0,T[5]);}
    return true;
  }
  if(accion==="pega"&&F)return MUE.duro?mueToca(F[2]?"duro_pesado":"duro",F[0]*0.9*vol,0.05,s,F[1]):mueToca("pega_"+id,F[0]*vol,0.06,s);
  if(accion==="cierra")return !!ELE_CIERRA[id]&&mueToca(ELE_CIERRA[id],0.2*vol,0.03,s);
  if(accion==="seco")return mueToca("seco",0.2*vol,0.05,s);
  if(accion==="saca")return !ARMAS[id].lanza&&mueToca(F?"saca_fierro":"saca_arma",0.16*vol,0.06,s);
  if(accion==="cae"&&ELE_CAE[id])return mueToca(ELE_CAE[id][0],ELE_CAE[id][1]*vol,0.06,s);
  return accion==="estalla"&&mueToca("estalla_fuegos",0.5*vol,0.08,s);
}
