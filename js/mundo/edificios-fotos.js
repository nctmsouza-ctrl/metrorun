/* Metrorunners · js/mundo/edificios-fotos.js — texturas de fotos para los edificios desarrollados (Poly Haven, CC0; ver img/tex/edificios/CREDITOS.md).
   amat() (arquitectura.js) llama a edificioFoto() con cada material, menos los de las casas simplificadas (ASIMPLE). Mientras la foto abre se ve la
   textura hecha por código. Las arma tools/texturas/edificios.py. ?sinfotos=1 muestra el acabado anterior. Script clásico. */
"use strict";
// material: [imagen, metros que cubre la foto, fuerza del relieve]
const EDF={stuc:["estuco",4,1.6],conc:["hormigon",2.7,1.5],zinc:["zinc",2,1],memb:["membrana",2.2,1],brick:["ladrillo",1.4,1.1],pint:["pintura",2,0.8],pycor:["cortina",2,1],pytab:["cortina",3,0.9]},
  EDF_IM={},EDF_NO=SIN_DIBUJO||!_isHttp||/[?&]sinfotos/.test(location.search);
function edfImagen(n,f){const j=EDF_IM[n]||(EDF_IM[n]={al:[],im:null});if(j.im)return f(j.im);j.al.push(f);if(j.al.length>1)return;
  const im=new Image();im.onload=()=>{j.im=im;j.al.splice(0).forEach(g=>g(im));};im.onerror=()=>console.warn("edificios-fotos: falta "+n);im.src="img/tex/edificios/"+n+".jpg";}
const EDF_T={}; // una textura por imagen y escala, compartida entre la versión de lejos y la de cerca
function edfTextura(n,k,f){const q=n+"|"+k;edfImagen(n,im=>{let t=EDF_T[q];if(!t){t=EDF_T[q]=smoothT(new THREE.Texture(im));t.needsUpdate=true;}f(t);});}
// la escala va en la textura: el UV de los edificios viene hecho para ATS[k] metros
function edificioFoto(m,k){const e=EDF[k];if(!e||EDF_NO)return;const [n,metros,ns]=e,r=ATS[k]/metros;
  edfTextura(n,k,t=>{t.repeat.set(r,r);m.map=t;});
  edfTextura(n+"-relieve",k,t=>{m.normalMap=t;m.normalScale.set(ns,ns);});
  edfTextura(n+"-rugosidad",k,t=>{m.roughnessMap=t;});}
// suma el grano de una foto sobre una textura ya pintada que tiene su propio dibujo de juntas (los sillares del Templo); n: cuántas veces cabe
function edificioGrano(t,n,veces,fuerza){if(EDF_NO)return;edfImagen(n,im=>{const c=t.image,x=c.getContext("2d"),s=c.width/veces;x.save();x.globalCompositeOperation="overlay";x.globalAlpha=fuerza;
  for(let i=0;i<veces;i++)for(let j=0;j<veces;j++)x.drawImage(im,i*s,j*s,s,s);x.restore();t.needsUpdate=true;});}
