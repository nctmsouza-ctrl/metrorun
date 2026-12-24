/* Metrorunners · js/core/audio-pasos.js — cada piso suena a lo que es: asfalto, baldosa, hormigón, pasto, tierra, madera, metal, alfombra y el balasto de la vía.
   De dónde sale el piso: la luz que rebota (rebote.js) ya lee todos los triángulos que rodean al jugador; de paso, los que miran hacia arriba quedan anotados aquí con su material.
   Al pisar se busca el que está bajo los pies. Sin esa luz (calidad baja) o si todavía no se lee el lugar, se decide por el sitio: bajo techo baldosa, vereda baldosa, calle asfalto.
   Los sonidos: 24 pisadas por piso de ElevenLabs (audio-eleven.js); si no están, los que grabó Matías (concreto, baldosa, tierra) y los libres pisa_<piso>_N.opus. Un material nuevo que no
   suene bien se agrega en PISO_DE. Números en CONFIG.oido.pasos. Script clásico: va después de audio-muestras.js. */
"use strict";
const PISO_CLASES=["","asfalto","baldosa","hormigon","pasto","tierra","madera","metal","alfombra","balasto"];
// material (nombre en MATB, AQM o el metro) → piso. Lo que no está no suena propio: pintura, papeles, muebles de plástico
const PISO_DE={
  asfalto:"PZ_ASF,LJ_ASF,asph,A",
  baldosa:"P,Q,PZ_BAL,PZ_PAR,PZ_AGR,PZ_ADO,VR_BAL,VR_SOL,cer,cerb,azu,marmol,shopfl,pybal,pygra,pyter,granito,tile,mosaic,mosaico,baldosa,terrazo",
  hormigon:"R,PZ_HOR,conc,pand,stuc,brick,hormigon,concrete,goma,memb,lino",
  pasto:"G,VR_PAS", tierra:"VR_TIE,PZ_TIE", madera:"parq,wood,wlat,pytab,caj,madera", metal:"PZ_MET,met,fierro,zinc,pycor,acero,metal,rejilla",
  alfombra:"alfombra,fab,cuero,fabric,PZ_LON,tela", balasto:"balasto,ballast,grava"
};
const PISO_K={};for(const k in PISO_DE)for(const m of PISO_DE[k].split(","))PISO_K[m]=PISO_CLASES.indexOf(k);
const PISO={G:new Map(),M:new WeakMap(),ult:0};

function pisoClase(m){ // número de piso de un material, 0 si no tiene
  if(!m)return 0;let c=PISO.M.get(m);if(c!==undefined)return c;
  let n=m.userData.piso||"";if(!n)for(const T of [MATB,AQM]){for(const k in T)if(T[k]===m){n=k;break;}if(n)break;}
  if(!n&&typeof floor!=="undefined"&&floor.material===m)n="PZ_ASF";
  c=PISO_K[n]||PISO_K[n.replace(/[#|].*$/,"")]||0;PISO.M.set(m,c);return c;
}
/* ---- lo llama reboteLee() ---- trozos de 8 m, con la misma llave que usa la luz */
function pisoZona(Z){PISO.Z=new Map();for(const k of Z.k)PISO.Z.set(k,[]);}
function pisoPon(T,c){ // T: los tres vértices en el mundo
  const ux=T[3]-T[0],uy=T[4]-T[1],uz=T[5]-T[2],vx=T[6]-T[0],vy=T[7]-T[1],vz=T[8]-T[2],nx=uy*vz-uz*vy,ny=Math.abs(uz*vx-ux*vz),nz=ux*vy-uy*vx;
  if(ny<0.12||ny*ny<3*(nx*nx+nz*nz))return; // muy chico, o más parado que 30°
  const a=Math.floor(Math.min(T[0],T[3],T[6])/8),b=Math.floor(Math.max(T[0],T[3],T[6])/8),d=Math.floor(Math.min(T[1],T[4],T[7])/8),e=Math.floor(Math.max(T[1],T[4],T[7])/8),f=Math.floor(Math.min(T[2],T[5],T[8])/8),g=Math.floor(Math.max(T[2],T[5],T[8])/8);
  if((b-a+1)*(e-d+1)*(g-f+1)<=PISO.Z.size){for(let y=d;y<=e;y++)for(let z=f;z<=g;z++)for(let x=a;x<=b;x++){const L=PISO.Z.get(x+","+y+","+z);if(L)L.push(T[0],T[1],T[2],T[3],T[4],T[5],T[6],T[7],T[8],c);}}
  else for(const [k,L] of PISO.Z){const [x,y,z]=k.split(",");if(+x>=a&&+x<=b&&+y>=d&&+y<=e&&+z>=f&&+z<=g)L.push(T[0],T[1],T[2],T[3],T[4],T[5],T[6],T[7],T[8],c);}
}
function pisoListo(){for(const [k,L] of PISO.Z)PISO.G.set(k,L);PISO.Z=null;}
const pisoSuelta=k=>{for(const q of k)PISO.G.delete(q);};
function pisoLee(x,y,z){ // el piso dibujado bajo ese punto: el más alto entre 35 cm abajo y 12 cm arriba de los pies. 0: no se sabe
  let c=0,m=-1e9;const X=Math.floor(x/8),Z=Math.floor(z/8),a=Math.floor((y-0.35)/8),b=Math.floor((y+0.12)/8);
  for(let Y=a;Y<=b;Y++){const L=PISO.G.get(X+","+Y+","+Z);if(!L)continue;
    for(let i=0;i<L.length;i+=10){const x0=L[i],z0=L[i+2],ux=L[i+3]-x0,uz=L[i+5]-z0,vx=L[i+6]-x0,vz=L[i+8]-z0,D=ux*vz-uz*vx,s=((x-x0)*vz-(z-z0)*vx)/D,t=(ux*(z-z0)-uz*(x-x0))/D;
      if(s<-0.001||t<-0.001||s+t>1.001)continue;const h=L[i+1]+(L[i+4]-L[i+1])*s+(L[i+7]-L[i+1])*t;if(h>y-0.35&&h<y+0.12&&h>m){m=h;c=L[i+9];}}}
  return c;
}
function pisoPisa(x,y,z){
  const c=pisoLee(x,y,z);if(c)return PISO_CLASES[c];
  if(typeof escenas!=="undefined"&&escenas?.current==="metro-pm01")return"baldosa";
  if(TORMENTA.k>0.35)return"tierra";
  if(inInt)return"baldosa";
  return y>0.6?"hormigon":y<-0.5||losaEn(x,z)>0.05?"baldosa":"asfalto";
}

/* ---- pisar ---- */
const PASO_SUYO={asfalto:"concreto",hormigon:"concreto",baldosa:"baldosa",tierra:"tierra"}; // los que Matías tiene grabados
function muePaso(o){
  const C=CONFIG.oido.pasos,p=o.piso||pisoPisa(st.x,st.y,st.z),corre=(o.sprint||0)>0.25||(o.v||0)>0.8,fz=Math.max(0.35,Math.min(1,o.v||0.6))*(1+0.25*Math.min(1,o.sprint||0))*(o.suave??1);PISO.ult=p;
  const suyo=PASO_SUYO[p]&&"paso_"+PASO_SUYO[p]+"_"+(corre?"correr":"caminar"),sale=ecoSale(C.eco);
  if(inInt&&p==="baldosa"&&Math.random()<0.05)mueToca("paso_vidrio_caminar",0.12*fz,0.07,sale); // un vidrio que cruje
  if(suyo&&!eleHay("pisa_"+p)&&MUE.B[suyo]&&!MUE.libre[suyo])return mueToca(suyo,0.2*fz,0.07,sale);
  return mueToca("pisa_"+p,C.vol*(C.de[p]||1)*fz*(0.88+Math.random()*0.24),0.07,sale,corre?1:0.94);
}
// caer: el golpe de siempre más el piso donde se cae
function mueCae(o){const C=CONFIG.oido.pasos;mueToca("pisa_"+pisoPisa(st.x,st.y,st.z),C.vol*1.7*Math.min(1.2,Math.max(0.3,(o.imp||6)/11)),0.05,ecoSale(C.eco*1.3),0.82);}
