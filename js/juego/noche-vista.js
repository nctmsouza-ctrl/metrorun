/* Metrorunners · js/juego/noche-vista.js — lo que se ve y se oye de los eventos de la noche (reglas en noche.js): el bulto con su luz, la alarma y
   una línea de radio. El bulto es de cada jugador, como los muebles. Solo navegador. Script clásico: el orden de carga de index.html importa. */
"use strict";
const NOCV={cajas:[],alarma:null};
const NOCHE_DICE={
  horda:()=>"Suena una alarma cerca. Van todas para allá.",
  suministro:q=>"Cayó un bulto por "+q.lugar+". Va a estar vigilado.",
  herido:q=>"Hay gente herida cerca de "+({bomberos:"los Bomberos",instituto:"el Instituto",estadio:"el Estadio"}[q.lugar]||q.lugar)+". Una venda y no se olvidan de ti."
};
// callado: se entró con el evento ya andando
function nocheVe(q,callado){
  if(q.fin){for(const c of NOCV.cajas)if(c.id===q.fin)c.fin=true;if(NOCV.alarma?.id===q.fin)NOCV.alarma=null;return;}
  if(q.caja)nocheCajaPone(q);
  if(q.tipo==="horda"&&!callado)NOCV.alarma={...q,queda:NOC.eventos.horda.suena,t:0};
  if(!callado&&escenas.current==="superficie")radio("RUBÉN",NOCHE_DICE[q.tipo](q),"#ffcf8a","RUBÉN");
}
// q.que: otra caja con las mismas maneras (calle-vista.js): {rotulo, txt, modelo, columna: false para que no se vea de lejos, saca(b): lo que trae, abre(): al abrirla}
function nocheCajaPone(q){
  const Q={rotulo:"Bulto",txt:"ABRIR BULTO",modelo:"prop_municiones",columna:true,saca:nocheCaja,...q.que};
  const hay=hasModel(Q.modelo),g=new THREE.Group();
  const m=new THREE.Mesh(...(hay?muebleGLB(Q.modelo):[new THREE.BoxGeometry(1.1,0.6,0.6).translate(0,0.3,0),new THREE.MeshStandardMaterial({color:0x4d5a3c,roughness:0.85})])),luz=glow(0xffa04a,1.8,1.8,0.8);
  m.castShadow=m.receiveShadow=true;luz.position.y=0.9;g.add(m,luz);if(Q.columna)g.add(columnaLuz(0xffa04a,0.1,12,0.35));g.position.set(q.x,q.y,q.z);scene.add(g);
  const c={id:q.id,rotulo:Q.rotulo,abre:0,g,luz};
  c.uso={x:q.x,y:q.y,z:q.z,r:2.2,txt:Q.txt,propia:true,fn(){
    const b=enMano();if(!b)return;
    if(c.band&&c.band.vacia){toast("ESTÁ VACÍO","#ffad95",true);return;}
    if(!c.band&&q.tipo==="herido")comPide("roba",q.id); // si nadie los ayudó, es un robo (comunidades.js)
    if(!c.band){c.band=crearBandeja(c.rotulo,Q.saca(b),{busca:true});Q.abre?.();}
    openBackpack(false,c.band);
  }};
  USE.push(c.uso);NOCV.cajas.push(c);
}
function nocheCajaQuita(c){scene.remove(c.g);USE.splice(USE.indexOf(c.uso),1);NOCV.cajas.splice(NOCV.cajas.indexOf(c),1);}
function updNoche(dt){
  const br=(1-(1-NOC.pantalla)*Math.round(NOC.k*10)/10).toFixed(3);if(br!==NOCV.br)$("stage").style.setProperty("--noche",NOCV.br=br); // de noche la pantalla no es lo más brillante (css/hud.css)
  nocheMide(); // en red los enemigos los lleva el servidor, pero el botín se saca aquí
  for(const c of NOCV.cajas.slice()){
    const d=Math.hypot(c.uso.x-st.x,c.uso.z-st.z);
    c.g.visible=d<260;for(const o of c.g.children)if(o!==c.g.children[0])o.visible=!(c.band&&c.band.vacia);
    if(c.fin&&d>30)nocheCajaQuita(c);
  }
  const a=NOCV.alarma;if(!a)return;
  if((a.queda-=dt)<=0){NOCV.alarma=null;return;}
  if((a.t-=dt)<=0){a.t=0.9;audEn(a,130,v=>tone(760,560,0.4,"square",0.05*v));}
}
