/* Metrorunners · js/juego/zonas-modos-vista.js — lo que se hace mientras se defiende algo, en pantalla: el panel con lo que falta, las teclas, los sonidos y el tablero de luz;
   y lo que hacen las piezas al llevarlas: el frío que queda, el aire limpio y el parlante que se ensucia. Las reglas están en zonas-modos.js y piezas.js.
   Solo navegador. Script clásico: va después de piezas-vista.js. */
"use strict";
const ZMV={mano:null,g:{},t:0,radio:0,frio:false,el:document.createElement("div")};
ZMV.el.id="zonaModo";ZMV.el.className="votoSala";ZMV.el.hidden=true;ZMV.el.innerHTML="<h3></h3><div><i></i></div><p><b></b><span></span></p><small></small>";stage.append(ZMV.el);
const [zmTit,zmBarra,zmQue,zmVa,zmNota]=["h3","i","b","span","small"].map(q=>ZMV.el.querySelector(q));
const zmFrase=t=>t[0]+t.slice(1).toLowerCase(); // los nombres van en mayúsculas en el mapa; en el cuadro, como los demás títulos
const zmCero=(k,n)=>"●".repeat(k)+"○".repeat(Math.max(0,n-k));
function zmInstalar(){ // una vez, después de piezasInstalar
  for(const z in ZON_.misiones)ZON_.misiones[z].forEach((M,i)=>M.pasos.forEach((s,n)=>{
    if(!s.modo)return;
    const m=z+":"+i,o=s.tablero||s,que=s.modo==="mano"?"mano":"mueve",u={x:o.x,y:o.y+0.3,z:o.z,r:2,height:2.2,propia:true,mision:true,txt:(que==="mano"?"MANTENER · ":"")+s.hace,
      si:()=>{const p=ZONV.p;return p.m===m&&p.paso===n&&!st.pm&&!!zmLugar(p,s,que);},fn:()=>{zonaHace(que);if(que==="mano")ZMV.mano=u;}};
    USE.push(u);
    if(s.tablero)ZMV.g[m+":"+n]=zonaPunto(s.tablero);
  }));
}
// lo que pasó; true si era de aquí (la llama zonaSuceso)
const ZM_DICE={purga:["fuga","BOTASTE PRESIÓN"],luz:["clang","VOLVIÓ LA LUZ"],revienta:["boom","REVENTÓ LA VÁLVULA · SE PERDIÓ PRESIÓN","#ff5060"],corte:["clava","SE CORTÓ LA LUZ · SUBE EL AUTOMÁTICO EN EL TABLERO","#ffb347"],pierde:["radio","SE PERDIÓ LA SEÑAL · GIRA LA ANTENA","#ffb347"]};
function zmSuceso(e){
  if(e.t==="gira"){audEn(zonaPasoDe(ZONV.p)||st,45,v=>{sfx("clava",{v:0.5*v});tone(260+e.s*110,280+e.s*120,0.22,"sine",(0.03+0.012*e.s)*v);});return true;}
  const q=ZM_DICE[e.t];if(!q)return false;
  const s=zonaPasoDe(ZONV.p),D=e.t==="corte"&&s?.tablero||s||st;if(q[0]==="fuga")audEn(D,45,v=>_noiseBurst(0.9,2600,"highpass",0.8,0.12*v,900));else if(q[0]==="radio")sfx("radio");else sfxEn(q[0],D,45);
  if(q[2]||e.mio)toast(q[1],q[2]||"#83ffd7",true);return true;
}
// qué dice el panel: [qué se mide, cómo va, qué hacer]
function zmTexto(p,s){
  const q=p.q;
  if(s.modo==="mano")return[s.calla?"Ruido":"Bomba",q.u?s.calla?"Se oye en toda la cuadra":"Subiendo":s.calla?"En silencio":"Se está devolviendo",q.u?s.calla?"El ruido las llama. Suelta E para parar":"No sueltes E":"Mantén E para seguir"];
  if(s.modo==="presion"){const n=Math.min(10,Math.floor(q.v*10));return["Presión",zmCero(n,10),q.v>=ZMO_.presion.bota?q.v>0.82?"¡Bota la presión ya, con E!":"Bota la presión con E":"Espera a que suba para botarla con E"];}
  if(s.modo==="fusible")return["Luz",q.f?"Cortada: se está entibiando":"Enfriando",q.f?"Sube el automático en el tablero de luz":"No te alejes hasta que enfríe"];
  const n=ZMO_.gira.rumbos/2;return["Señal",zmCero(q.s,n),q.s===n?"Se oye limpio. No la toques y cuídala":"Gira la antena con E, de a poco"];
}
// un cuadro (lo llama updZonasPM)
function updModos(dt,t){
  const p=ZONV.p,s=zonaPasoDe(p),va=!!(s&&s.modo&&p.on&&p.q),M=ZMV.mano;
  // mantener la tecla: al soltarla, o al alejarse, se avisa
  if(M&&(paused||useCur!==M||!(keys.KeyE||gpPrev[12]))){ZMV.mano=null;zonaHace("suelta");}
  for(const k in ZMV.g){const o=ZMV.g[k],mia=!!s&&k===p.m+":"+p.paso;o.g.visible=mia;if(mia)o.luz.visible=va&&p.q.f&&t%0.4<0.2;}
  updCosasZona(dt,p);
  const cerca=va&&!st.pm&&!red.duelo&&Math.hypot(st.x-s.x,st.z-s.z)<s.r+6,z=p.z,D=z&&PZA_.lista[z.id],frio=!!(D&&D.fria&&z.e)&&!st.pm;
  if(ZMV.el.hidden===(cerca||frio))ZMV.el.hidden=!(cerca||frio);
  if(cerca){
    const [a,b,c]=zmTexto(p,s);wT(zmTit,zmFrase(s.nombre));wS(zmBarra,"width",pct(clamp(p.t/s.dura*100,0,100)));wT(zmQue,a);wT(zmVa,b);wT(zmNota,c);
    if((ZMV.t-=dt)<0)audDesde(s,()=>{
      ZMV.t=s.modo==="presion"?Math.max(0.16,0.9-0.75*p.q.v):0.5;
      if(s.modo==="mano"&&p.q.u)s.calla?_noiseBurst(0.5,3400,"bandpass",2.2,0.07,2900):sfx("clava",{v:0.35});
      else if(s.modo==="presion"&&p.q.v>0.4)tone(520+300*p.q.v,520+300*p.q.v,0.05,"square",0.012+0.02*p.q.v);
      else if(s.modo==="gira")p.q.s===ZMO_.gira.rumbos/2?tone(740,740,0.12,"sine",0.03):_noiseBurst(0.35,1800,"bandpass",0.8,0.045,1500);
    });
  }else if(frio){
    wT(zmTit,zmFrase(D.nombre));wS(zmBarra,"width",pct(z.fr/D.fria.seg*100));wT(zmQue,"Frío");wT(zmVa,z.fr>0?"Quedan "+Math.ceil(z.fr)+" s":"Se entibió");wT(zmNota,tabRuta(st,{...tabPm(),lugar:"el refugio"},z.fr>0?"Llega antes de que se entibie":"Tibia sirve igual, pero rinde menos","Baja a la enfermería, por la boca del metro"));
  }
  // la radio de largo alcance: el parlante se ensucia más rápido mientras más cerca anda una
  if(D&&D.oye&&z.e===1&&z.j===misId(players[0])&&!st.pm&&(ZMV.radio-=dt)<0){
    let m=D.oye;for(const e of enemies)if(e.hp>0&&!e.hu)m=Math.min(m,Math.hypot(e.x-st.x,e.z-st.z));
    ZMV.radio=m<D.oye?0.18+1.5*m/D.oye:0.4;if(m<D.oye)_noiseBurst(0.12,1500,"bandpass",1.4,0.03+0.07*(1-m/D.oye),900);
  }
}
