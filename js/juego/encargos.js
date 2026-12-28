/* Metrorunners · js/juego/encargos.js — reglas de los encargos de Catalina y Nacho (datos, lugares y números en js/config-encargos.js). Cada uno se consigue de otra forma:
     rastro     alguien se llevó la caja: se siguen las que se le fueron cayendo         letras     cuatro muebles por apellido; el equivocado se traba y chirría
     derrama    un bidón sin tapa, a dos manos (pzLleva): corriendo se vacía             corriente  tableros con luz que va y viene: se mete la mano cuando se apagan
     clavadas   tres criaturas con un arma clavada: hay que botarlas y recogerla
   Estado de cada quien pide (E = {medica, mecanico}): {n: cuál va, f: 0 falta algo · 1 está todo, falta entregarlo, k: lo propio del modo, L: las que salieron por esto, oye}
   Se entrega hablándole en PM-01 (entrega). Los cumplidos son de la sala (A.enc); lo que va a medias no se guarda. p.k viaja entero salvo lo que empieza con "_".
   Corre igual jugando solo y en el servidor. Lo que se ve, en encargos-vista.js. Script clásico: va después de pendientes-modos.js. */
"use strict";
const ENC_=CONFIG.encargos,EMO_=ENC_.modos,ENC_M={};
const nuevoEncargo=n=>({n,f:0,k:null,L:[],oye:null,sale:false});
const nuevosEncargos=()=>Object.fromEntries(Object.keys(ENC_.lista).map(o=>[o,nuevoEncargo(-1)]));
// el que pide o ahora; null si no está en PM-01 o ya no le falta nada
const encDe=(A,o)=>Object.hasOwn(ENC_.lista,o)&&hayOficio(A,o)&&encargoDe(A,o)||null;
const encModo=q=>ENC_M[q.modo];
const encPm=o=>({...OFI_[o],r:oficioR(o),pm:true});
// ¿j puede entregárselo ahora?
const encListo=(p,q,j)=>encModo(q).lista?encModo(q).lista(p,q,j):p.f===1;
// dónde hay que estar para cada cosa; null si ahora no se puede
function encLugar(p,q,que,id,j){
  const s=q&&p.k&&!p.f&&encModo(q).lugar(p,q,que,id,j);
  return s?{x:s.x,y:s.y,z:s.z,pm:!!s.pm,r:s.r||ENC_.r}:null;
}
function encTodo(p,ev){p.f=1;return ev;}
// j pide algo. dato: "medica:cuál". Devuelve lo que pasó, o null
function encUsar(E,A,j,que,dato){
  const [o,id]=String(dato).split(":"),q=encDe(A,o),p=q&&E[o];if(!p||p.n!==(A.enc[o]||0)||j.st.hp<=0||j.st.inmovil)return null;
  if(que==="acepta"||que==="entrega"){
    if(!zonaCerca(j,encPm(o)))return null;
    if(que==="acepta"){A.sigue="e:"+o;return{t:"acepta",j,o,n:p.n};}
    return encListo(p,q,j)?encEntrega(p,A,o,q,j):null;
  }
  const s=encLugar(p,q,que,id,j);if(!s||!zonaCerca(j,s))return null;
  const r=encModo(q).usa(p,q,j,que,id);return r&&{...r,j,o,n:p.n};
}
function encEntrega(p,A,o,q,j){
  const mas=encModo(q).paga?.(p,q)||{};if(mas.poca)return{t:"poca",j,o,n:p.n};
  const n=p.n;A.enc[o]=n+1;if(A.sigue==="e:"+o)A.sigue="";
  for(const da of [q.da,mas.da])for(const k in da){A.stock[k]=(A.stock[k]||0)+da[k];A.sacado+=alijoXP(k,da[k]);} // va directo al alijo; sacarlo y guardarlo no paga de nuevo
  Object.assign(p,nuevoEncargo(n+1));
  return{t:"cumple",j,o,n,...(mas.da?{mas:true}:{})};
}
const encSaca=(p,n,s,donde)=>{pendSaca(p,PEN_.tipos,pendNivel(n,players),s,donde);p.oye={x:s.x,z:s.z,t:PEN_.oyen};};
// un paso. Devuelve lo que pasó
function encPaso(E,A,dt,js){
  const ev=[];if(!js.length)return ev;
  for(const o in E){
    const q=encDe(A,o),p=E[o],n=A.enc[o]||0;if(!q)continue;
    if(p.n!==n||!p.k){Object.assign(p,nuevoEncargo(n));p.k=encModo(q).parte(p,q);}
    if(p.L.length)p.L=p.L.filter(e=>e.hp>0&&enemies.includes(e));
    zonaLlama(p,dt);
    const M=encModo(q),s=M.centro?M.centro(q):q.deja,m=Math.min(1e9,...pendPie(js).map(j=>pendDist(j,s)));
    if(!p.f&&M.sale&&!p.sale&&m<(M.llega||ENC_.llega)){p.sale=true;M.sale(p,q);}
    else if(p.sale&&m>ENC_.lejos){p.sale=false;p.oye=null;p.L.splice(0).forEach(removeEnemy);}
    if(!p.f&&M.paso){const L=[];M.paso(p,q,dt,js,L);for(const e of L)ev.push({...e,o,n});}
  }
  return ev;
}
const encFoto=E=>Object.fromEntries(Object.entries(E).map(([o,p])=>[o,{n:p.n,f:p.f,k:p.k&&encModo(ENC_.lista[o][p.n])?.foto?.(p.k)||pendFotoK(p.k)}]));

Object.assign(ENC_M,{
  rastro:{
    llega:EMO_.rastro.ve,centro:q=>q.iba,
    parte:()=>({v:0}), // v: 1 ya se sabe que se las llevaron
    // él sigue al lado de la cuna, de espaldas a la puerta. Si nadie lo toca, no hace nada
    sale(p,q){pendQuietas(p,[PEN_.persona],pendSitios({...q.cuna,giro:q.cuna.giro},1,1,2.6),pendHacia(q.cuna));},
    lugar:(p,q,que)=>que==="mira"&&!p.k.v?q.deja:que==="toma"?q.iba:null,
    usa(p,q,j,que){
      if(que==="mira"){p.k.v=1;return{t:"seFue"};}
      encSaca(p,EMO_.rastro.n,{x:j.st.x,z:j.st.z},[14,26]);return encTodo(p,{t:"todo"});
    }
  },
  letras:{
    centro:q=>q.muebles[1],
    parte(p,q){ // tres apellidos, de tres muebles distintos
      const M=q.nombres.map((_,i)=>i);for(let i=M.length-1;i>0;i--){const h=Math.floor(simRnd()*(i+1));[M[i],M[h]]=[M[h],M[i]];}
      return{q:M.slice(0,3).map(m=>[m,Math.floor(simRnd()*q.nombres[m].length)]),h:0,c:-1,t:0}; // q: [mueble, cuál apellido] · h: cuántas van · c: el cajón abierto · t: s que sigue trabado
    },
    cual:(k,q)=>{const s=k.q[Math.min(k.h,2)];return q.nombres[s[0]][s[1]];},
    lugar:(p,q,que,id)=>que==="abre"&&!p.k.t?q.muebles[id]||null:null,
    usa(p,q,j,que,id){
      const k=p.k,C=EMO_.letras,quien=this.cual(k,q);k.c=+id;
      if(+id===k.q[k.h][0]){k.h++;const e={t:"ficha",de:quien,h:k.h};return k.h>2?encTodo(p,{...e,t:"todo"}):e;}
      k.t=C.traba;const s=q.muebles[id];emitNoise(s.x,s.z,C.ruido,"world");encSaca(p,C.n,{x:j.st.x,z:j.st.z},[14,28]);return{t:"traba",c:+id};
    },
    paso(p,q,dt){const k=p.k;if(k.t>0){k.t=Math.max(0,k.t-dt);if(!k.t)k.c=-1;}}
  },
  derrama:{
    parte:()=>({e:0,j:null,x:0,y:0,z:0,pm:false,l:1,_aire:false}), // e: 0 en el taller · 1 en las manos · 2 en el suelo · l: cuánto queda, de 0 a 1
    lista:(p,q,j)=>!!p.k&&p.k.e===1&&p.k.j===misId(j),
    paga:(p,q)=>p.k.l<EMO_.derrama.pide?{poca:true}:p.k.l>=EMO_.derrama.lleno?{da:q.extra}:{},
    lugar(p,q,que,id,j){
      const k=p.k,mio=k.e===1&&k.j===misId(j);
      if(que==="levanta")return k.e===0?q.deja:k.e===2?k:null;
      if(que==="llena")return mio&&k.l<0.98?q.deja:null;
      return que==="deja"&&mio?{x:j.st.x,y:j.st.y,z:j.st.z,pm:enMetro(j)}:null;
    },
    usa(p,q,j,que){
      const k=p.k;
      if(que==="llena"){k.l=1;return{t:"llena"};}
      if(que==="deja"){k.e=2;k.j=null;Object.assign(k,pzDelante(j,Math.PI));return{t:"deja"};}
      if(misionCarga(j)||pzOcupado(j))return null;
      const primera=k.e===0;Object.assign(k,{e:1,j:misId(j),x:j.st.x,y:j.st.y,z:j.st.z,pm:enMetro(j),_aire:false});return{t:"levanta",primera};
    },
    paso(p,q,dt,js,ev){
      const k=p.k,C=EMO_.derrama;if(k.e!==1)return;
      const j=js.find(a=>misId(a)===k.j),s=j&&j.st;
      if(!j||j.ausente||s.hp<=0||s.inmovil){k.e=2;k.j=null;ev.push({t:"deja",j});return;}
      if(s.onGround&&s.trepa==null&&!enPozo(s.x,s.z,2))Object.assign(k,{x:s.x,y:s.y,z:s.z,pm:enMetro(j)});
      const v=pendVa(j),antes=k.l;let bota=Math.max(0,v-C.desde)*C.bota*dt;
      if(!s.onGround&&!k._aire&&s.vy>1)bota+=C.salto;k._aire=!s.onGround;
      k.l=Math.max(0,k.l-bota);
      if(antes>=C.avisa&&k.l<C.avisa)ev.push({t:"mitad",j});
      if(!k.l&&antes){Object.assign(k,this.parte());ev.push({t:"vacio",j});}
    }
  },
  corriente:{
    centro:q=>q.tableros[2],
    parte:(p,q)=>({v:q.tableros.map(()=>0),h:{},_t:q.tableros.map((_,i)=>i*1.35)}), // v de cada uno: 0 apagado · 1 con corriente · 2 chispea: está por volver · h: los ya sacados
    lugar:(p,q,que,id)=>que==="saca"&&!p.k.h[id]?q.tableros[id]||null:null,
    usa(p,q,j,que,id){
      const k=p.k,C=EMO_.corriente,i=+id,s=q.tableros[i];
      if(k.v[i]===1&&k._t[i]>C.gracia){hurt(C.dano,j);emitNoise(s.x,s.z,C.ruido,"world");return{t:"patada",i};}
      k.h[i]=1;const n=Object.keys(k.h).length;if(n%2===0)encSaca(p,C.n,{x:j.st.x,z:j.st.z},[14,28]);
      return n>=q.tableros.length?encTodo(p,{t:"todo"}):{t:"circuito",h:n,de:q.tableros.length,i};
    },
    paso(p,q,dt){ // cada tablero lleva su propia vuelta: con corriente, apagado, chispas
      const k=p.k,C=EMO_.corriente,T=C.viva+C.muerta+C.chispa;
      k._t.forEach((t,i)=>{const u=k._t[i]=(t+dt)%T;k.v[i]=u<C.viva?1:u<C.viva+C.muerta?0:2;});
    },
    foto:k=>({v:k.v.slice(),h:{...k.h}})
  },
  clavadas:{
    llega:60,
    parte:(p,q)=>({a:q.armas.map(()=>({s:0,e:0,x:0,y:0,z:0})),_E:[]}), // de cada arma: s 0 sigue clavada · 1 en el suelo · 2 recogida · e: el id de la que la lleva
    sale(p,q){
      const k=p.k,C=EMO_.clavadas;
      pendSaca(p,C.tipos,k.a.length,q.deja,[8,26]);const L=p.L.slice();let i=0;
      k.a.forEach((a,n)=>{k._E[n]=a.s?null:L[i++]||null;a.e=k._E[n]?.id||0;});
      for(const e of L.slice(i)){removeEnemy(e);p.L.splice(p.L.indexOf(e),1);} // las de las armas ya recogidas no vuelven
      pendSaca(p,PEN_.tipos,pendNivel(C.otras,players),q.deja,[10,30]);
      for(const e of p.L){e.prov=e.alert=0;e.home={x:q.deja.x,z:q.deja.z};} // andan por ahí: no saben que viene nadie
    },
    lugar:(p,q,que,id)=>que==="toma"&&p.k.a[id]?.s===1?p.k.a[id]:null,
    usa(p,q,j,que,id){p.k.a[id].s=2;const n=p.k.a.filter(a=>a.s===2).length;return n>=p.k.a.length?encTodo(p,{t:"todo"}):{t:"arma",h:n,de:p.k.a.length};},
    paso(p,q,dt,js,ev){
      const k=p.k;if(!p.sale){k._E=[];return;}
      k.a.forEach((a,i)=>{
        const e=k._E[i];if(a.s||!e){if(!a.s)a.e=0;return;}
        if(e.hp<=0){Object.assign(a,{s:1,e:0,x:red2(e.x),y:red2(groundYAt(e.x,e.z,e.y+0.5)),z:red2(e.z)});k._E[i]=null;ev.push({t:"suelta",i});}
        else if(!enemies.includes(e)){k._E[i]=null;p.sale=k._E.some(Boolean);} // se la llevó la distancia: vuelve a salir
      });
    }
  }
});

/* ---- lo que usa el resto ---- */
// lo que lleva j con las dos manos por un encargo, con la misma forma que una pieza (pzLleva), o null
function encCarga(j){const E=MISR.enca;if(!E)return null;for(const o in E){const k=E[o].k;if(k&&k.e===1&&k.j===misId(j))return ENC_.lista[o][E[o].n]?.peso||null;}return null;}
const encPorId=id=>Object.values(ENC_.lista).flat().find(q=>q.id===id);
// ¿ya se empezó? (el tablero)
const encVa=p=>p.f===1||!!(p.k&&(p.k.v===1||p.k.h>0||p.k.e||p.k.h&&Object.keys(p.k.h).length||p.k.a?.some(a=>a.s)));
// lo que falta ahora, para el mapa y el tablero: {x,z,nombre}; con r, la zona donde buscar; con pm, está en PM-01
function encMetas(p,q,o){
  const k=p.k||{},N=OFI_[o].nombre.toUpperCase(),pm=[{...tabPm(),nombre:"LLEVAR A "+N+", EN PM-01"}];
  if(p.f===1||k.e===1||k.e===2&&k.pm)return pm;
  if(q.modo==="rastro"&&k.v){const L=q.cajas,m=L[L.length>>1];return[{x:m[0],y:q.iba.y,z:m[1],r:EMO_.rastro.zona,nombre:"SE LAS LLEVARON POR AQUÍ"}];}
  if(q.modo==="letras")return[{...q.muebles[1],nombre:"FICHAS"}];
  if(q.modo==="derrama"&&k.e===2)return[{x:k.x,y:k.y,z:k.z,nombre:q.deja.nombre}];
  if(q.modo==="corriente")return q.tableros.filter(s=>!k.h?.[s.id]).map(s=>({...s,nombre:"TABLEROS"}));
  if(q.modo==="clavadas"){const L=(k.a||[]).filter(a=>a.s===1);return L.length?L.map(a=>({x:a.x,y:a.y,z:a.z,nombre:"ARMA EN EL SUELO"})):[{...q.deja,r:EMO_.clavadas.zona}];}
  return[q.deja];
}
// para probarlos sin jugar lo anterior: ?mision=encargo-antibioticos, encargo-fichas… parte cerca del lugar, con los de antes ya cumplidos. No guardan
for(const o in ENC_.lista)ENC_.lista[o].forEach((q,i)=>PZ_PRUEBA["encargo-"+q.id]=[()=>_zmFrente(encModo(q).centro&&q.modo!=="rastro"?encModo(q).centro(q):q.modo==="clavadas"?{...q.deja,z:q.deja.z+42}:q.deja),A=>{A.gente=["medica","mecanico"];A.enc={[o]:i};A.sigue="e:"+o;}]);
