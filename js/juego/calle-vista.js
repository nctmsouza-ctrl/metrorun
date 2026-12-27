/* Metrorunners · js/juego/calle-vista.js — los eventos de la calle en pantalla (reglas en calle.js): los llamados por radio, la persona, el bulto, los golpes de fierro y la marca
   en el mapa. Todo se arma con la foto del evento: jugando solo sale de aquí mismo y en red la manda el servidor, así el que entra después ve lo mismo.
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
// f: la foto · q: la persona {x, y, z, g, va} · K, s: su cuerpo y su estado · caja: de qué evento es el bulto puesto · da: el cartucho que se entregó y aún no aceptan · fierro: golpes que faltan
const CALV={f:null,q:null,K:null,s:null,caja:0,da:null,fierro:null};
const calPide=()=>{const q=new URLSearchParams(location.search).get("calle");return CAL_TIPOS.includes(q)?q:null;}; // ?calle=<tipo>: a los pocos segundos en la calle, y se repite
const calNombre=f=>comNombre(f.ci,f.cu)[0],calCorto=f=>calNombre(f).split(" ")[0].toUpperCase();
const calDe=ci=>("de "+comGente(ci).con).replace("de el ","del ");
const calSale=()=>escenas.current==="superficie"&&!st.pm; // en el refugio no llegan estos llamados

/* ---- la persona y el bulto ---- */
function calleInstalar(){ // una vez, al crear las escenas
  CAL_SOLO.off=!!(conPide()||jefePide()||pesPide()||luzPide()); // en las pruebas de una misión o de un enemigo no salen
  CAL_SOLO.va=calPide();
  USE.push({get x(){return CALV.q?CALV.q.x:1e6;},get y(){return CALV.q?CALV.q.y:0;},get z(){return CALV.q?CALV.q.z:1e6;},r:2.4,height:2.5,propia:true,get txt(){return calAccion()?.[1]||"";},
    si:()=>ciclo.on&&!!CALV.q&&!!CALV.f?.p&&!st.pm&&!st.inmovil&&!!calAccion(),fn:calToca});
}
// lo que se puede hacer con ella: [acción, letrero]
function calAccion(){
  const f=CALV.f,F=CAL_F;if(!f||!f.p)return null;const N=calCorto(f);
  if(f.f===F.cae)return f.p[6]?null:["levanta","LEVANTAR A "+N];
  if(f.tipo==="sinaire")return f.f===F.llama&&!CALV.da?["aire","DARLE UN CARTUCHO A "+N]:null;
  return f.f===F.libre||f.f===F.va?["sigue","ACOMPAÑAR AL METRO A "+N]:
    f.f===F.sigue?["sigue",(f.p[5]===(enRed?red.id:players[0].id)?"PEDIRLE QUE ESPERE · ":"PEDIRLE QUE TE SIGA · ")+N]:null;
}
function calPideRegla(accion,id){if(enRed)misionPide("calle",accion,id);else calUsar(players[0],accion,id);}
function calToca(){
  const f=CALV.f,q=calAccion();if(!q)return;
  if(q[0]==="aire"){ // el cartucho sale de la mochila ahora; si no lo aceptan, vuelve el mismo
    const R=ciclo.aire.repuestos,i=R.findLastIndex(c=>c.seg>0);
    if(i<0){toast("NECESITAS UN CARTUCHO DE REPUESTO","#ffb347",true);return;}
    CALV.da=R.splice(i,1)[0];mochilaCantidad("cartucho",R.length);sfx("filtro");inventario.refrescar();cicloGuardar();
  }
  calPideRegla(q[0],f.id);
}
function calCuerpoFuera(){if(CALV.K)scene.remove(CALV.K.player);CALV.K=CALV.s=CALV.q=null;}
const calCajaDe=tipo=>b=>{
  const C=CAL.caja[tipo],r=botinViaje(b,1,0.3);
  for(const L of [C.da,nocheTira(C.tabla,C.tiradas,simRnd,esDeCaja,0)])for(const id in L)r[id]=(r[id]||0)+L[id];
  return r;
};
// una foto nueva. En red llega solo cuando algo cambia
function calRed(f){
  const v=CALV.f,otro=!f||!v||f.id!==v.id||f.tipo!==v.tipo;
  if(otro){calCuerpoFuera();if(CALV.caja){nocheVe({fin:"c"+CALV.caja});CALV.caja=0;}}
  CALV.f=f;if(!f)return;
  if(f.caja&&!CALV.caja){
    const [x,y,z]=f.caja,g=f.tipo==="grabacion";CALV.caja=f.id;
    nocheCajaPone({id:"c"+f.id,x,y,z,que:g?{rotulo:"Bolso",txt:"ABRIR EL BOLSO",modelo:"prop_bolso",columna:false,saca:calCajaDe(f.tipo),abre:()=>calPideRegla("abre",f.id)}:
      {rotulo:"Lo que dejaron los de antes",txt:"REVISAR LAS COSAS",modelo:"prop_radio",columna:false,saca:calCajaDe(f.tipo)}});
  }
  if(!f.p){calCuerpoFuera();return;}
  const [x,y,z,g]=f.p;
  if(!CALV.q)CALV.q={x,y,z,g};
  CALV.q.g=g;if(enRed)rescAnota(CALV.q,x,y,z);else Object.assign(CALV.q,{x,y,z});
}
function calCuerpo(dt){
  const f=CALV.f,q=CALV.q;if(!f||!q)return;
  if(q.va)rescAlcanza(q);
  const d=Math.hypot(q.x-st.x,q.z-st.z),ve=escenas.current==="superficie"&&d<(CALV.K?.player.visible?125:110);
  if(CALV.K)CALV.K.player.visible=ve;
  if(!ve)return;
  if(!CALV.K){
    const K=CALV.K=iniciarPose(crearCuerpo(f.cu));CALV.s=Object.assign(nuevoEstado(),{onGround:true,x:q.x,y:q.y,z:q.z,face:q.g,pface:q.g});
    trajePone(K,1);scene.add(K.player);return;
  }
  if(dt<=0)return;
  const s=CALV.s,k=Math.min(1,dt*10),salto=Math.hypot(q.x-s.x,q.z-s.z)>3,vx=salto?0:(q.x-s.x)/dt,vz=salto?0:(q.z-s.z)/dt;
  s.vx+=(vx-s.vx)*k;s.vz+=(vz-s.vz)*k;s.x=q.x;s.y=q.y;s.z=q.z;
  let g=q.g-s.face;while(g>Math.PI)g-=6.2832;while(g<-Math.PI)g+=6.2832;s.face+=g*k;
  s.inmovil=f.p[4]===2;s.sigilo=f.p[4]===1;
  animarCuerpo(s,CALV.K,Math.min(dt,0.1),{ix:0,iz:Math.hypot(s.vx,s.vz)>0.5?1:0},s,false);
}

/* ---- lo que pasa ---- */
const CAL_GENTE="#d8cfae",CAL_VOZ={trampa:"SEÑAL SIN NOMBRE",grabacion:"GRABACIÓN"};
const calRuben=(L,e)=>{const q=rubenLugar(e.x,e.z,15);rubenComenta(rubenElige(L),false,{d:(q?q.en+", ":"")+rubenDonde(e.x,e.z)});};
function calSuceso(e){
  if(e.q==="dice"){calHabla(e);return;}
  if(e.q==="cerco"){if(calSale()&&Math.hypot(e.x-st.x,e.z-st.z)<60)CALV.fierro={a:e.a,L:e.L||[],n:0,t:0.4};return;}
  if(e.q==="queda"){if(Math.hypot(e.x-st.x,e.z-st.z)<60)toast(calCorto(e)+" SE QUEDÓ ATRÁS","#ffb347");return;}
  if(e.q==="xp"){if(e.xp)addXP(e.xp);return;}
  if(!e.mio)return;
  if(e.q==="da"){CALV.da=null;comRecibe(e.L);sfx("recoge");}
  else if(e.q==="no"&&CALV.da){
    const c=CALV.da;CALV.da=null;
    if(backpack.add("cartucho",1))ciclo.aire.repuestos.push(c);else comRecibe({cartucho:1}); // si justo se llenó la mochila, queda en el suelo
    inventario.refrescar();cicloGuardar();toast("NO SE PUDO · TE LO DEVUELVEN","#ffb347",true);
  }
}
function calHabla(e){
  if(!calSale())return;
  const L=CAL.dice[e.k],t=L[e.i],d=Math.hypot(e.x-st.x,e.z-st.z);
  if(e.cerca){if(d<45)radio(t,t,e.k==="salta"?"#ff5060":CAL_GENTE,e.cu?calNombre(e).toUpperCase():CAL_VOZ[e.tipo]);return;}
  if(e.k==="llega"){if(d<60)radio(t,t,CAL_GENTE,calNombre(e).toUpperCase());return;}
  if(e.k==="manada"){calRuben([t],e);return;}
  if(e.k.startsWith("f_")){if(d<260)rubenComenta(t);return;}
  const q=e.cu?t.replace("{n}",calNombre(e)).replace("{g}",calDe(e.ci)):t; // un llamado: la voz y después Rubén, que dice de dónde sale
  radio(q,q,CAL_GENTE,CAL_VOZ[e.k]||calNombre(e).toUpperCase());calRuben(CAL.dice["r_"+e.k],e);
}
// golpes de fierro contra fierro, por turnos a cada lado de la calle: los da la más cercana de ese lado, de las que vienen (L: sus números). Sin nadie ahí, no suena
function calFierro(dt){
  const F=CALV.fierro,E=CAL.cerco;if(!F||(F.t-=dt)>0)return;
  const V=enemies.filter(e=>e.hp>0&&F.L.includes(e.id));if(!V.length){F.t=0.1;if((F.esp=(F.esp||0)+1)>15)CALV.fierro=null;return;} // en red pueden tardar un momento en llegar
  const a=F.a+(F.n%2?Math.PI:0),q=V.filter(e=>(e.x-st.x)*Math.cos(a)+(e.z-st.z)*Math.sin(a)>0).sort((a,b)=>Math.hypot(a.x-st.x,a.z-st.z)-Math.hypot(b.x-st.x,b.z-st.z))[0];
  if(q)audEn(q,110,v=>{for(const [f,g,s,k] of [[1340,1180,0.5,1],[2110,1990,0.32,0.5],[420,300,0.16,2],[210,150,0.2,1.6]])tone(f*(F.n%2?0.86:1),g*(F.n%2?0.86:1),s,"triangle",0.12*v*k);sfx("clang",{v:0.8*v});});
  F.t=(E.aviso-0.8)/E.golpes*(0.8+Math.random()*0.4);if(++F.n>=E.golpes)CALV.fierro=null;
}
// un cuadro (lo llama el bucle)
function updCalle(dt){
  if(!started||!ciclo.on)return;
  if(!enRed)calRed(calFoto(CAL_SOLO));
  calCuerpo(paused&&!enRed?0:dt);if(!paused||enRed)calFierro(dt);
}
// la marca en los mapas: el lugar de la señal, o el círculo donde hay que buscar
function calMapa(c,X,Z,grande){
  const f=CALV.f;if(!f||f.f===CAL_F.fin||f.f===CAL_F.va||red.duelo)return;
  c.save();
  if(f.zona){
    const [zx,zz,zr]=f.zona,x=X(zx),z=Z(zz),r=Math.abs(X(zx+zr)-x);
    c.fillStyle=MAPA.ocre;c.globalAlpha=0.1;c.beginPath();c.arc(x,z,r,0,6.283);c.fill();
    c.globalAlpha=0.75;c.strokeStyle=MAPA.ocre;c.lineWidth=grande?2:1.2;c.setLineDash(grande?[9,7]:[4,4]);c.stroke();
  }else{
    const [wx,wz]=f.p?[CALV.q.x,CALV.q.z]:[f.caja[0],f.caja[2]],x=X(wx),z=Z(wz),r=grande?6:3.5;
    c.fillStyle="#000";c.beginPath();c.arc(x,z,r+1.5,0,6.283);c.fill();c.fillStyle=MAPA.ocre;c.beginPath();c.arc(x,z,r,0,6.283);c.fill();
    if(grande){const t=f.p?calNombre(f).toUpperCase():"SEÑAL SIN NOMBRE";c.strokeText(t,x,z-12);c.fillText(t,x,z-12);}
  }
  c.restore();
}
