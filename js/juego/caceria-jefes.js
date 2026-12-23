/* Metrorunners · js/juego/caceria-jefes.js — las cacerías de los demás jefes: dónde se rastrean, por dónde escapan, dónde tienen la guarida, qué sueltan y cómo hace todo eso su cuerpo.
   Se abren con la torre médica ganada. Las reglas comunes están en caceria.js; los ganchos en cada cuerpo, en su jefe-*.js; lo que se ve, en caceria-jefes-vista.js.
     El Ariete   avenida Pajaritos, al poniente de la torre médica. Escapa corriendo, rompe el pavimento y se hunde. En la guarida no llama a la horda
   Los lugares están revisados con el mapa real en tests/caceria-jefes.js: suelo abierto, a menos de 330 m a pie de PM-01 y lejos de focos y comunidades.
   Script clásico: va después de caceria.js y de los jefes. */
"use strict";
Object.assign(CAZ_.jefes,{
  ariete:{
    nombre:"Cacería del Ariete",restos:"Restos del Ariete",id:"caceria-ariete",
    pide:"El Ariete no era uno solo. Hay otro por Pajaritos, al poniente de la torre, abriendo muros a cabezazos. Ese hueso para los golpes: a Nacho le sirve.",
    donde:"por Pajaritos, al poniente de la torre médica",rompe:"los dos sacos de la espalda",sigue:"Sigan el pavimento roto hasta donde se esconde.",paga:"si le rompen los dos sacos",
    suelta:{comun:["hueso",2],rara:["saco",1]},
    huellas:[[[-44,-18],[36,4],[10,6],[-66,2],[60,-2],[-101,73]],[[-108,28],[-98,-2],[-132,48],[-172,26],[-182,4]],[[-138,-18],[-120,32],[-156,-14],[-154,26],[-128,14]]],
    sale:[[-136,6],[-118,6],[-154,6],[-172,6],[-142,21],[-184,-4]], // donde aparece y hacia donde corre al escapar
    corre:{vel:9.5,seg:6,hunde:1.7},  // m/s, s como máximo, y s que tarda en hundirse
    guaridas:[
      {x:-64,z:109,camino:[[-136,8],[-134,20],[-133,31],[-125,41],[-119,51],[-109,57],[-103,67],[-102,79],[-92,86],[-81,90],[-73,100]]},
      {x:-82,z:178,camino:[[-136,11],[-134,22],[-131,33],[-125,43],[-117,51],[-108,59],[-102,69],[-100,81],[-90,86],[-80,91],[-80,103],[-80,115],[-74,125],[-67,135],[-67,147],[-67,159],[-73,169]]},
      {x:-131,z:104,camino:[[-136,8],[-134,20],[-135,32],[-134,44],[-133,56],[-133,68],[-133,80],[-133,92]]}
    ]}
});
if(CAZ_.chico)for(const q in CAZ_.jefes)if(q!=="ahogado")Object.assign(CAZ_.jefes[q],CAZ_.chico,{sale:CAZ_.chico.huellas.flat()}); // en el mapa de prueba, los mismos lugares que El Ahogado
const cazTorre=m=>avzGanada(m.torre),CAZ_TORRE="Primero, la torre médica.";
// de una lista de lugares, el que caiga más cerca sin quedar encima de nadie. null si no cabe en ninguno
function cazSitioSale(L,cuerpo,min=22){
  const A=L.filter(([x,z])=>!ariTopa(cuerpo,x,z)).map(q=>[q,distJugadores(q[0],q[1])]).sort((a,b)=>(a[1]<min)-(b[1]<min)||(a[1]<min?b[1]-a[1]:a[1]-b[1]));
  return A.length?A[0][0]:null;
}
// de una lista de lugares cerca de e, el más lejos de los jugadores
function cazSitioHuye(L,e,max=60){
  const A=L.filter(q=>{const d=Math.hypot(q[0]-e.x,q[1]-e.z);return d>8&&d<max&&!ariTopa(e,q[0],q[1]);}).sort((a,b)=>distJugadores(b[0],b[1])-distJugadores(a[0],a[1]));
  return A[0]||null;
}

// los demás jefes que anden sueltos se van cuando aparece el que cazan: no se pelea contra dos
function cazDespeja(q){
  for(const e of enemies.slice()){
    if(!(e.hp>0)||e.intro||e.sen||cazQuien(e)===q)continue;
    if(e.aho)CAZ_JEFE.ahogado.echa(e);else if(e.sud&&e.sud.acc!=="seva")sudSuelta(e,"seva");else if(e.ten&&e.ten.acc!=="seva")tenSuelta(e,"seva");
  }
}

/* ---- El Ariete ---- */
CAZ_JEFE.ariete={
  abre:cazTorre,antes:CAZ_TORRE,
  echa(){}, // solo sale en la torre, y ya la ganaron
  sale(p){const q=cazSitioSale(CAZ_.jefes.ariete.sale,{r:ARI.radio,h:ARI.alto,pisa:ARI.pisa});return q&&this.nace({x:q[0],z:q[1]});},
  nace(G){const e=arieteNace(G,jefGente());e.g.rotation.y=simRnd()*6.283;arietePoner(e,"entra");return e;},
  guarda:e=>({tq:[...e.ari.tq],tqMax:e.ari.tqMax}),
  guarida(e,pie){const j=pie[0];if(j)e.g.rotation.y=-Math.atan2(j.st.z-e.z,j.st.x-e.x)-Math.PI/2;},
  espera(){},
  corre(e,dt){
    const a=e.ari,C=CAZ_.jefes.ariete.corre;
    if(!a.va){a.va=true;a.tm=0;arietePoner(e,"anda");a.meta=cazSitioHuye(CAZ_.jefes.ariete.sale,e);}
    a.tm+=dt;
    if(a.acc!=="hunde"){
      if(a.meta&&a.tm<C.seg&&Math.hypot(a.meta[0]-e.x,a.meta[1]-e.z)>2)return ariCamina(e,a.meta[0],a.meta[1],C.vel,dt);
      arietePoner(e,"hunde");
    }
    if(a.t>=C.hunde)cazHuyo(e);
    return 0;
  }
};

/* ---- atajos ---- ?mision=caceria-ariete, -pelea y -guarida */
{
  const con={fase:7,trato:"cambio"},seca={fase:3,destino:"refugio"};
  for(const quien in CAZ_.jefes){
    if(quien==="ahogado")continue;
    const D=CAZ_.jefes[quien],en=(q,dx=0)=>()=>[q[0]+dx,groundYAt(q[0]+dx,q[1])+0.05,q[1],Math.PI/2],C=D.guaridas[0].camino;
    Object.assign(CON_PRUEBA,{[D.id]:[con,en(D.huellas[0][0],-4),seca,,,,{quien}],[D.id+"-pelea"]:[con,en(D.huellas[2][0]),seca,,,,{quien,fase:CAZ_F.pelea,n:3}],
      [D.id+"-guarida"]:[con,en(C[Math.max(0,C.length-4)]),seca,,,,{quien,fase:CAZ_F.huye,n:3,sale:C[0]}]});
  }
  CON_PRUEBAS.splice(0,CON_PRUEBAS.length,...Object.keys(CON_PRUEBA));
}
