/* Metrorunners · js/juego/calle.js — los eventos al azar de la calle (reglas), de día y de noche y a lo más uno a la vez. Números y frases: js/config-calle.js.
     auxilio    alguien de una comunidad pide ayuda por radio: hay que botar a las que lo cercan, y se le puede acompañar hasta el metro
     sinaire    a otro se le acabó el filtro: se le regala uno de repuesto, o se ahoga y se levanta como Pesadilla
                (al que se ayuda se para, da las gracias y se va corriendo por la calle hasta perderse de vista; las criaturas lo persiguen como a cualquiera)
     trampa     la misma llamada, pero es una cinta: al llegar se cierran. Un tiro de lejos la hace saltar antes
     cerco      golpes de fierro a los dos lados de la calle, y salen por delante y por detrás
     grabacion  la voz de alguien que dejó un bolso; hay que buscarlo dentro de un círculo del mapa
     manada     un grupo grande cruza cerca: conviene esconderse y dejarlo pasar
   Todos salen antes de repetirse alguno, y la trampa nunca antes del primer auxilio. No salen en el mapa de prueba, en un duelo, en la intro ni con un jefe o una misión encima.
   No se guardan: al cargar una partida se parte de cero. Corre igual jugando solo y en el servidor (dentro de redEnMundo); lo que se ve está en calle-vista.js.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const CAL=CONFIG.calle,CAL_F={llama:0,pelea:1,libre:2,sigue:3,cae:4,fin:5,va:6}; // fin: ya terminó, falta que se alejen · va: se marcha por su cuenta
// f: s que llevan en la calle · prox: a los cuántos sale el que viene · bolsa: los tipos que faltan de esta vuelta · sobra: Pesadillas por recoger · vistos y lugares: para no repetir · va: el próximo por la fuerza (?calle=)
const calleNueva=()=>({off:false,f:0,prox:null,bolsa:[],n:{},ids:0,ev:null,sobra:[],vistos:[],lugares:[],p:0,va:null});
const CAL_SOLO=calleNueva(),calW=()=>redMundo?redMundo.mis.calle:CAL_SOLO;
const calPie=()=>players.filter(j=>!jugadorFuera(j)&&!j.st.inmovil&&j.st.y>-4); // en el metro no cuentan
const calAfuera=()=>players.filter(j=>!j.st.pm&&j.st.hp>0&&!j.st.inmovil&&j.st.y<9&&j.st.y>-2); // en la Plaza, que es zona segura, los llamados también se oyen
const calCerca=(x,z,r)=>calPie().filter(j=>Math.hypot(j.st.x-x,j.st.z-z)<r);
const calGente=ev=>CONFIG.gente[COMUNIDADES[ev.ci].cfg.id][ev.cu];
const calViva=e=>e.hp>0&&enemies.includes(e);

/* ---- avisos y premios ---- */
function calAvisa(ev,q,mas){
  const e={q,id:ev.id,tipo:ev.tipo,x:red2(ev.x),z:red2(ev.z),...(ev.cu?{ci:ev.ci,cu:ev.cu}:{}),...mas};
  if(redMundo)redMundo.mis.ev.push(["calle",e]);else if(!SIN_DIBUJO)calSuceso({...e,mio:e.j===undefined||e.j===players[0].id});
}
const calDice=(ev,k,mas)=>calAvisa(ev,"dice",{k,i:simRnd()*CAL.dice[k].length|0,...mas});
// XP para los que están cerca del evento
function calXP(ev,n){
  if(redMundo)calAvisa(ev,"xp",{xp:misionXP(ev,n,players)});
  else if(calCerca(ev.x,ev.z,MIS_.premio).length)calAvisa(ev,"xp",{xp:n});
}
const calFama=(ev,causa)=>comSuma(ev.ci,causa,FAMA.gana[causa]);

/* ---- dónde ---- */
const calVale=(x,z)=>!inSafe(x,z)&&!avenidaClara(x,z,LUZ_.avenida.calma);
function calLugar(C,j,a,b){
  const L=CALLE_LUGARES.filter(q=>{const d=Math.hypot(q[0]-j.st.x,q[1]-j.st.z);return d>=a&&d<=b&&!C.lugares.includes(q)&&distJugadores(q[0],q[1])>=CAL.otros&&calVale(q[0],q[1]);});
  return L.length?L[simRnd()*L.length|0]:null;
}
const calEn=(C,q)=>{C.lugares.push(q);if(C.lugares.length>CAL.recuerda)C.lugares.shift();return{x:q[0],y:groundYAt(q[0],q[1]),z:q[1]};};
// ¿nadie la vería aparecer ahí?
const calOculto=(x,y,z)=>players.every(j=>j.st.pm||tapado(j.st.x,j.st.y+1.6,j.st.z,x,y+1.3,z));
// el muro más cercano a (x,z) hasta donde se llega derecho: ahí se arrima, de espaldas. Nadie pide ayuda sentado en medio de la calle
function calPared(x,z){
  const y=groundYAt(x,z),R=CAL.pared,yo=(r,h)=>({r,h,y,paso:0.3});let m=null;
  for(let k=0;k<16;k++){
    const a=k*0.3927,c=Math.cos(a),s=Math.sin(a);
    for(let d=0.5;d<(m?m.d:R);d+=0.25){
      const px=x+c*d,pz=z+s*d;if(!calVale(px,pz)||Math.abs(groundYAt(px,pz)-y)>0.35)break;
      const b=eOverlap(yo(0.45,1.7),px,pz);if(!b)continue;
      const qx=px-c*0.25,qz=pz-s*0.25;if(b.y1-y>1.6&&!b.pu&&!MAIPU_MAP.interiorAt(qx,0.5,qz))m={d,x:qx,z:qz,g:Math.atan2(c,s)};break;
    }
  }
  return m||{x,z,g:simRR(0,6.283)};
}
// n Pesadillas alrededor de (x,z), entre r0 y r1 m y donde nadie las vea salir; si no hay dónde, a más de 30 m. eje: solo hacia ese lado (rad), abierto en "abre"
function calSaca(tipos,n,x,z,[r0,r1],lejos,{eje=null,abre=0,lvl}={}){
  const L=[],c=nocheFocoCerca(x,z);lvl=lvl||c&&c.lvl||players[0].prog.lvl;
  n=Math.min(n,nocheTope()+CAL.demas-enemies.reduce((k,e)=>k+!e.hu,0));
  for(let i=0;i<n;i++)for(let k=0;k<64;k++){
    const a=eje===null?simRR(0,6.283):eje+simRR(-abre,abre),r=simRR(r0,r1)+(k>24?k-24:0),px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;
    if(px<WX0+12||px>WX1-12||pz<WZ0+12||pz>WZ1-12||!calVale(px,pz)||MAIPU_MAP.interiorAt(px,0.5,pz))continue;
    const y=groundYAt(px,pz),d=distJugadores(px,pz);
    if(y<-2||y>1.5||d<lejos||d<(k>24?30:1e9)&&!calOculto(px,y,pz)||eOverlap({r:1.1,h:2.2,y},px,pz))continue;
    const e=spawnZombieAt(pesTurno(tipos[i%tipos.length],i),px,pz,{lvl});
    if(e){e.home={x,z};e.leash=140;L.push(e);break;}
  }
  return L;
}
// saca del mundo las de L que no persiguen a nadie y que nadie puede ver; devuelve cuántas
function calGuarda(ev,L){
  const S=L.filter(e=>calViva(e)&&!(e.prov>0)&&distJugadores(e.x,e.z)>20&&calOculto(e.x,e.y,e.z));
  S.forEach(removeEnemy);ev.L=ev.L.filter(e=>!S.includes(e));return S.length;
}
// todas saben dónde está lo que buscan
function calLlama(L,x,z,t=4){for(const e of L)if(calViva(e)){e.prov=Math.max(e.prov,t);e.alert=Math.max(e.alert,t);e.ret=false;if(!e.obj||!e.obj.npc&&jugadorOculto(e.obj)||Math.hypot(e.obj.st.x-e.x,e.obj.st.z-e.z)>e.vision){e.lastX=x;e.lastZ=z;}}}

/* ---- quién ---- uno que no haya salido, de una comunidad que quede lejos: así no hay dos iguales a la vista */
function calQuien(C,x,z){ // los que mandan no andan solos por la calle: se les habla en su refugio
  const L=[];
  COMUNIDADES.forEach((c,ci)=>{if(comGente(ci)&&Math.hypot(c.cfg.x-x,c.cfg.z-z)>250)for(const cu in CONFIG.gente[c.cfg.id])if(!C.vistos.includes(cu)&&cu!==comLider(ci))L.push([ci,cu]);});
  if(!L.length){if(!C.vistos.length)return null;C.vistos.length=0;return calQuien(C,x,z);}
  const [ci,cu]=L[simRnd()*L.length|0],p=calPared(x,z);C.vistos.push(cu);x=p.x;z=p.z;
  return{ci,cu,x,y:groundYAt(x,z),z,max:CAL.auxilio.vida,
    q:{f:RESC_FASE.sigue,x,y:groundYAt(x,z),z,g:p.g,de:null,rastro:[],ola:[],t:0,solo:0,miedo:0,calma:0,agacha:true}, // la misma forma que los rescates: rescSigue lo mueve
    yo:{id:-8,npc:true,aliado:true,humano:{hp:CAL.auxilio.vida},inv:0,st:Object.assign(nuevoEstado(),{x,y:groundYAt(x,z),z,onGround:true})}};
}
// las Pesadillas lo persiguen como a un jugador (aliados, conductor.js) siempre que haya alguien cerca para defenderlo o se esté yendo
const calAliado=()=>{const ev=calW()?.ev,F=CAL_F;return ev&&ev.yo&&ev.yo.humano.hp>0&&(ev.f===F.pelea||ev.f===F.libre||ev.f===F.sigue||ev.f===F.va||ev.f===F.llama&&ev.vio)?ev.yo:null;};
const calVida=(ev,lvl)=>{ev.max=ev.yo.humano.hp=CAL.auxilio.vida*pesDano({lvl},100)/pesDano({lvl:1},100);}; // aguanta lo mismo en cualquier nivel
// lo botaron: hay "cae" s para levantarlo, y después sigue en lo que estaba. true mientras está en el suelo
function calCae(ev){
  if(ev.f===CAL_F.cae)return true;
  if(ev.yo.humano.hp>0)return false;
  ev.antes=ev.f;ev.f=CAL_F.cae;ev.t=0;ev.q.rastro=[];return true;
}
function calSuelo(ev){if(ev.t>=CAL.auxilio.cae){calDice(ev,"f_muere");ev.f=CAL_F.fin;ev.muerto=true;}return false;}

/* ---- irse ---- corre por la calle, lejos de lo que lo persigue, y desaparece cuando ya nadie lo ve */
const calAmenaza=(ev,r)=>enemies.filter(e=>!e.hu&&e.hp>0&&Math.hypot(e.x-ev.q.x,e.z-ev.q.z)<r);
function calSeVa(ev,espera=0){ev.f=CAL_F.va;ev.t=0;ev.espera=espera;ev.R=null;ev.q.de=null;ev.q.rastro=[];ev.q.agacha=false;}
// a dónde: el lugar de la calle que más lo aleja de las criaturas y de los que miran. La ruta la busca el mismo buscador de las Pesadillas, por partes
function calHuye(ev){
  if(RUT.pide)return;
  const q=ev.q,A=calAmenaza(ev,35);let m=null,mk=-1e9;
  for(const p of CALLE_LUGARES){
    const dx=p[0]-q.x,dz=p[1]-q.z,d=Math.hypot(dx,dz);if(d<25||d>85||p===ev.fue||!calVale(p[0],p[1]))continue;
    let k=simRR(0,0.6)+Math.min(1,distJugadores(p[0],p[1])/60);
    for(const e of A){const ex=e.x-q.x,ez=e.z-q.z,l=Math.hypot(ex,ez)||1;k-=(dx*ex+dz*ez)/(d*l)*Math.min(1,8/l);}
    if(k>mk){mk=k;m=p;}
  }
  if(!m)return;
  ev.fue=m;ev.R={L:null,busca:true};
  rutPide({r:0.36,h:1.7,x:q.x,y:q.y,z:q.z,hp:1,prov:0,id:0,variant:"calle",pes:true},m[0],m[1],ev.R);
}
function calCorre(ev,dt){
  const q=ev.q,V=CAL.va;
  if((ev.espera-=dt)>0)return;
  if(!ev.R||!ev.R.busca&&!(ev.R.L&&ev.R.L.length)){if((ev.otra=(ev.otra||0)-dt)<=0){ev.otra=0.3;calHuye(ev);}return;}
  if(ev.R.busca){if((ev.R.t=(ev.R.t||0)+dt)>6)ev.R=null;return;}
  if((ev.mira=(ev.mira||0)-dt)<=0){ev.mira=0.5;ev.prisa=calAmenaza(ev,V.amenaza).length>0;}
  let paso=(ev.prisa?V.corre:V.trota)*dt;const L=ev.R.L;
  while(paso>1e-4&&L.length){
    const dx=L[0][0]-q.x,dz=L[0][1]-q.z,l=Math.hypot(dx,dz),k=Math.min(1,paso/(l||1));
    if(l>0.05)q.g=Math.atan2(-dx,-dz);
    q.x+=dx*k;q.z+=dz*k;if(k>=1)L.shift();paso-=l*k;
  }
  q.y=groundYAt(q.x,q.z,q.y);
}
// en cada paso, no cuatro veces por segundo: si no, camina a tirones
function calAnda(ev,dt){
  const q=ev.q,F=CAL_F;if(!q||ev.f!==F.sigue&&ev.f!==F.va||calCae(ev))return;
  if(ev.f===F.va)calCorre(ev,dt);
  else{q.calma=1;rescSigue(q,ev.cu,dt,players,ev.S||(ev.S=[]));q.agacha=q.de===null;} // con una encima no se queda agachado como los otros rescates: corre detrás de su guía
  const s=ev.yo.st;s.vx=(q.x-ev.x)/dt;s.vz=(q.z-ev.z)/dt;ev.x=s.x=q.x;ev.y=s.y=q.y;ev.z=s.z=q.z;
}
const calSeFue=ev=>{const d=distJugadores(ev.x,ev.z);return d>CAL.va.lejos||d>CAL.va.perdido&&calOculto(ev.x,ev.y,ev.z);};

/* ---- los eventos ---- nace(C,j): lo que trae, o null si aquí no se puede · paso(ev,dt): devuelve true cuando terminó */
const CAL_EV={
  auxilio:{
    nace(C,j){
      const l=calLugar(C,j,...CAL.a),o=l&&calQuien(C,...l);if(!o)return null;
      return{...calEn(C,l),...o,L:[],solo:0,calma:0,vio:false};
    },
    llama:true,
    paso(ev,dt){
      const E=CAL.auxilio,F=CAL_F,q=ev.q;ev.yo.inv-=dt;ev.yo.st.sigilo=q.agacha;
      if(ev.f!==F.fin&&calCae(ev))return calSuelo(ev);
      if(ev.f===F.llama){
        if(ev.t>E.espera){calDice(ev,"f_calla");return true;}
        if((ev.espera=(ev.espera||0)-dt)>0||!calCerca(ev.x,ev.z,E.llega).length)return false;
        ev.espera=1;
        ev.L=calSaca(E.tipos,E.n+CAL.porJugador*(players.length-1),ev.x,ev.z,E.sale,24);
        if(ev.L.length<2){ev.L.forEach(removeEnemy);ev.L=[];if(calCerca(ev.x,ev.z,18).length)calLibre(ev);return false;} // no hubo por dónde: se prueba de nuevo mientras se acercan
        calVida(ev,ev.L[0].lvl);
        ev.f=F.pelea;ev.t=0;calLlama(ev.L,ev.x,ev.z,8);return false;
      }
      if(ev.f===F.pelea){
        ev.L=ev.L.filter(calViva);
        ev.solo=calCerca(ev.x,ev.z,E.llega+25).length?0:ev.solo+dt;
        if(ev.solo>E.solo){calDice(ev,"f_calla");return true;}
        if(ev.solo)return false;
        if((ev.llT=(ev.llT||0)-dt)<=0){ev.llT=1;calLlama(ev.L,ev.x,ev.z);}
        ev.calma=enemies.some(e=>!e.hu&&e.hp>0&&Math.hypot(e.x-ev.x,e.z-ev.z)<E.libre)?0:ev.calma+dt;
        if(ev.calma>=E.calma||!ev.L.length&&ev.calma>0||ev.t>E.dura)calLibre(ev);
        return false;
      }
      if(ev.f===F.va)return calSeFue(ev);
      if(ev.f===F.libre||ev.f===F.sigue){
        for(const s of ev.S?ev.S.splice(0):[]){
          if(s.t==="queda")calAvisa(ev,"queda");
          else if(s.t==="llega"){
            calFama(ev,"lleva");calDice(ev,"llega");calXP(ev,E.xpLleva);
            for(const j of players)if(Math.hypot(j.st.x-ev.x,j.st.z-ev.z)<40)calAvisa(ev,"da",{j:j.id,L:comRegalo(ev.ci)});
            return true;
          }
        }
        ev.solo=q.de===null?ev.solo+dt:0;
        if(ev.solo>E.quieto||ev.f===F.libre&&ev.solo>2&&calAmenaza(ev,CAL.va.amenaza).length){calDice(ev,"solo",{cerca:1});calSeVa(ev);} // nadie lo acompaña, o vienen más: no se queda parado en la calle
      }
      return false;
    }
  },
  sinaire:{
    nace(C,j){const l=calLugar(C,j,...CAL.a),o=l&&calQuien(C,...l);return o?{...calEn(C,l),...o,L:[],aire:CAL.sinaire.aguanta,vio:false}:null;},
    llama:true,
    paso(ev,dt){
      const E=CAL.sinaire,F=CAL_F;ev.yo.inv-=dt;ev.yo.st.sigilo=ev.q.agacha;
      if(ev.ahoga){if(ev.t<E.cambia)return false;}
      else if(ev.f!==F.fin&&calCae(ev))return calSuelo(ev);
      if(ev.f===F.va)return calSeFue(ev);
      if(ev.f===F.llama){
        const hay=calCerca(ev.x,ev.z,E.ve).length>0;if(hay&&!ev.vio){ev.vio=true;const c=nocheFocoCerca(ev.x,ev.z);calVida(ev,c?c.lvl:1);}
        if(ev.vio){const a=ev.aire;ev.aire-=dt;if(a>E.ahogo&&ev.aire<=E.ahogo)calDice(ev,"ahogo",{cerca:1});}
        if(ev.aire>0&&(ev.vio||ev.t<E.espera))return false;
        if(!hay){calDice(ev,"f_calla");return true;}
        ev.f=F.cae;ev.ahoga=true;ev.t=0;return false;
      }
      if(ev.ahoga&&ev.f===F.cae){
        const c=nocheFocoCerca(ev.x,ev.z),e=spawnZombieAt(E.criatura,ev.x,ev.z,{lvl:(c?c.lvl:1)+1,forzar:true});
        e.home={x:ev.x,z:ev.z};e.leash=140;ev.L=[e];calLlama(ev.L,ev.x,ev.z,3);
        ev.f=F.fin;ev.sinCuerpo=true;calDice(ev,"f_cambia");
      }
      return false;
    }
  },
  trampa:{
    nace(C,j){const l=calLugar(C,j,...CAL.a);return l?{...calEn(C,l),L:[],caja:1}:null;},
    llama:true,
    paso(ev,dt){
      const E=CAL.trampa,F=CAL_F;
      if(ev.f===F.llama){
        if(ev.t>E.espera&&!calCerca(ev.x,ev.z,CAL.olvida).length)return true;
        const j=calCerca(ev.x,ev.z,E.salta)[0],tiro=!j&&NOISES.some(n=>n.type==="shot"&&Math.hypot(n.x-ev.x,n.z-ev.z)<E.tiro);
        if(!j&&!tiro)return false;
        const G=E.grupos[simRnd()*E.grupos.length|0];
        ev.L=calSaca(G,G.length+CAL.porJugador*(players.length-1),ev.x,ev.z,E.sale,E.lejos);calLlama(ev.L,ev.x,ev.z,8);
        calDice(ev,"salta",{cerca:1});ev.f=F.pelea;ev.t=0;ev.L=enemies.filter(e=>ev.L.includes(e)||ev.L.includes(e.owner));return false; // con la manada que trae cada jauría
      }
      if(ev.f===F.pelea){
        ev.L=ev.L.filter(calViva);if(ev.L.length&&ev.t<E.dura)return false;
        ev.f=F.fin;if(!ev.L.length&&calCerca(ev.x,ev.z,CAL.olvida).length){calDice(ev,"f_trampa");calXP(ev,E.xp);}
      }
      return false;
    }
  },
  cerco:{
    nace(C,j){
      const s=j.st;if(s.y>1.5||MAIPU_MAP.interiorAt(s.x,s.y+0.5,s.z)||!calVale(s.x,s.z))return null;
      const E=CAL.cerco,v=Math.hypot(s.vx,s.vz),a=v>1?Math.atan2(s.vz,s.vx):Math.atan2(-Math.cos(s.face),-Math.sin(s.face)),n=E.n+(players.length-1),L=[];
      // ya están ahí cuando suenan los golpes: los dan ellas (calle-vista.js)
      for(const g of [0,Math.PI])L.push(...calSaca(E.tipos,n,s.x,s.z,E.sale,24,{eje:a+g,abre:E.abre}));
      if(L.length<3){L.forEach(removeEnemy);return null;}
      return{x:s.x,y:s.y,z:s.z,a,L,quien:j.id};
    },
    paso(ev,dt){
      const E=CAL.cerco,F=CAL_F;
      if(ev.f===F.llama){
        const j=players.find(k=>k.id===ev.quien);if(!j||jugadorFuera(j)){calGuarda(ev,ev.L);return true;} // se metió al refugio: las que nadie vio se van
        if(ev.t<E.aviso)return false;
        ev.x=j.st.x;ev.z=j.st.z;
        for(const g of [0,Math.PI]){ // corrió y las dejó a todas atrás: la mitad de las que nadie ha visto le sale por el lado que quedó vacío
          const c=Math.cos(ev.a+g),s=Math.sin(ev.a+g),hay=ev.L.filter(calViva);if(!hay.length||hay.some(e=>(e.x-ev.x)*c+(e.z-ev.z)*s>0))continue;
          const n=calGuarda(ev,hay.slice(0,Math.ceil(hay.length/2)));ev.L.push(...calSaca(E.tipos,n,ev.x,ev.z,E.sale,24,{eje:ev.a+g,abre:E.abre}));
        }
        calLlama(ev.L,ev.x,ev.z,10);ev.f=F.pelea;ev.t=0;return false;
      }
      ev.L=ev.L.filter(calViva);
      if(!ev.L.length){if(calCerca(ev.x,ev.z,E.lejos).length){calDice(ev,"f_cerco");calXP(ev,E.xp);}return true;}
      return ev.t>E.dura||!calCerca(ev.x,ev.z,E.lejos).length;
    }
  },
  grabacion:{
    nace(C,j){
      const E=CAL.grabacion,l=calLugar(C,j,...CAL.a);if(!l)return null;
      const a=simRR(0,6.283),r=simRR(0.3,1)*E.corre,ev={...calEn(C,l),caja:1,zona:[Math.round(l[0]+Math.cos(a)*r),Math.round(l[1]+Math.sin(a)*r),E.zona]};
      ev.L=calSaca(E.tipos,E.n,ev.x,ev.z,[8,16],40);return ev;
    },
    llama:true,
    paso(ev){if(ev.f===CAL_F.llama&&ev.abierta)ev.f=CAL_F.fin;return ev.f===CAL_F.llama&&ev.t>CAL.grabacion.espera&&!calCerca(ev.x,ev.z,CAL.olvida).length;}
  },
  manada:{
    nace(C,j){
      if(jugadorFuera(j))return null;
      const E=CAL.manada,d=(q,r)=>{const v=Math.hypot(q[0]-j.st.x,q[1]-j.st.z);return v>=r[0]&&v<=r[1]&&calVale(q[0],q[1]);},A=CALLE_LUGARES.filter(q=>d(q,E.inicio)&&(Math.hypot(q[0]-j.st.x,q[1]-j.st.z)>70||calOculto(q[0],groundYAt(q[0],q[1]),q[1]))),B=CALLE_LUGARES.filter(q=>d(q,E.fin)),P=[];
      for(const a of A)for(const b of B){
        const ux=b[0]-a[0],uz=b[1]-a[1],l=Math.hypot(ux,uz);if(l<E.largo)continue;
        const t=((j.st.x-a[0])*ux+(j.st.z-a[1])*uz)/(l*l);if(t<0.15||t>0.85)continue;
        const m=Math.hypot(a[0]+ux*t-j.st.x,a[1]+uz*t-j.st.z);if(m>=E.pasa[0]&&m<=E.pasa[1])P.push([a,b]);
      }
      if(!P.length)return null;
      const [a,b]=P[simRnd()*P.length|0],L=calSaca(E.tipos,E.n,a[0],a[1],[0,9],40);
      if(L.length<5){L.forEach(removeEnemy);return null;}
      return{x:a[0],y:groundYAt(...a),z:a[1],a:b,L};
    },
    llama:true,
    paso(ev,dt){
      const E=CAL.manada,F=CAL_F;ev.L=ev.L.filter(calViva);
      let x=0,z=0,van=0,pelea=!ev.L.length;
      ev.L.forEach((e,i)=>{
        x+=e.x;z+=e.z;if(Math.hypot(e.x-ev.a[0],e.z-ev.a[1])>E.llega+4)van++;
        if(e.prov>0||e.hp<e.max)pelea=true;
        else{e.home={x:e.x,z:e.z};e.ret=false;e.wt=3;e.tx=ev.a[0]+Math.cos(i*2.4)*Math.sqrt(i)*1.6;e.tz=ev.a[1]+Math.sin(i*2.4)*Math.sqrt(i)*1.6;}
      });
      if(ev.L.length){ev.x=x/ev.L.length;ev.z=z/ev.L.length;}
      if(calCerca(ev.x,ev.z,E.cerca).length)ev.cerca=true;
      if(pelea){for(const e of ev.L)e.home={x:e.x,z:e.z};return true;} // las vieron, o las oyeron: ya es una pelea como cualquiera
      if(van>ev.L.length/3&&ev.t<E.dura)return false; // con que llegue el grueso basta
      if(ev.cerca){calDice(ev,"f_manada");calXP(ev,E.xp);}
      return true;
    }
  }
};
const CAL_TIPOS=Object.keys(CAL_EV);
function calLibre(ev){
  ev.f=CAL_F.libre;ev.t=ev.solo=0;ev.q.agacha=false;calDice(ev,"gracias",{cerca:1});calFama(ev,"auxilio");calXP(ev,CAL.auxilio.xp);
  const j=calCerca(ev.x,ev.z,40).sort((a,b)=>Math.hypot(a.st.x-ev.x,a.st.z-ev.z)-Math.hypot(b.st.x-ev.x,b.st.z-ev.z))[0];if(j)ev.q.g=Math.atan2(-(j.st.x-ev.x),-(j.st.z-ev.z));
}

/* ---- cuándo ---- */
// que nadie esté en medio de algo: una misión que pelea en la calle, un jefe cerca, un evento de la noche
function calTranquila(j){
  const R=redMundo?redMundo.mis.resc:RESCV.p,T=CAL.tranquilo,c=MISR.caceria,s=j.st;
  if(nocW().ev||MISR.torre?.fase===1||c&&(c.fase===CAZ_F.pelea||c.fase===CAZ_F.guarida)||MISR.filtro&&MISR.filtro.fase!==FIL_F.rastro&&MISR.filtro.fase!==FIL_F.hecha)return false;
  if(R.on&&Object.values(R.q).some(q=>q.f===RESC_FASE.ola||q.f===RESC_FASE.adios||q.f===RESC_FASE.sigue&&q.de!==null))return false;
  if(R.on&&R.q.medica?.f===RESC_FASE.espera&&(R.r.medica.vista||R.r.medica.pistas.length))return false; // van siguiendo el rastro de Catalina: que nada les cambie el tema
  return!enemies.some(e=>{if(e.hp<=0)return false;const d=Math.hypot(e.x-s.x,e.z-s.z);return e.isBoss?d<T.jefe:e.prov>0&&d<T.pelea;});
}
function calTocan(C){
  if(!C.bolsa.length){C.bolsa=CAL_TIPOS.slice();for(let i=C.bolsa.length-1;i>0;i--){const k=simRnd()*(i+1)|0;[C.bolsa[i],C.bolsa[k]]=[C.bolsa[k],C.bolsa[i]];}}
  const L=C.bolsa.filter(t=>t!==C.ultimo&&(t!=="trampa"||C.n.auxilio));return L.length?L:C.bolsa.filter(t=>t!=="trampa"||C.n.auxilio);
}
// saca uno alrededor de j; false si aquí no hay dónde
function calEmpieza(C,j,tipo){
  for(const t of tipo?[tipo]:calTocan(C)){
    const ev=CAL_EV[t].nace(C,j);if(!ev)continue;
    Object.assign(ev,{id:++C.ids,tipo:t,f:CAL_F.llama,t:0});C.ev=ev;C.ultimo=t;C.n[t]=(C.n[t]||0)+1;
    const i=C.bolsa.indexOf(t);if(i>=0)C.bolsa.splice(i,1);
    if(CAL_EV[t].llama)calDice(ev,t);else calAvisa(ev,t,{a:red2(ev.a),L:ev.L.map(e=>e.id)});
    return true;
  }
  return false;
}
function calCierra(C){C.sobra.push(...C.ev.L);C.ev=null;C.prox=C.f+simRR(...CAL.cada);}
function callePaso(dt){ // una vez por paso; piensa cuatro veces por segundo
  const C=calW();if(!MAIPU_REAL_ON||C.off||redMundo&&redMundo.prueba)return;
  if(C.ev)calAnda(C.ev,dt);
  if((C.p+=dt)<0.25)return;dt=C.p;C.p=0;
  if(C.sobra.length)C.sobra=C.sobra.filter(e=>{if(!calViva(e))return false;if(distJugadores(e.x,e.z)<CAL.olvida)return true;removeEnemy(e);return false;}); // se van cuando nadie las ve
  const ev=C.ev;
  if(ev){
    ev.t+=dt;
    if(CAL_EV[ev.tipo].paso(ev,dt)||ev.f===CAL_F.fin&&!calCerca(ev.x,ev.z,CAL.olvida).length)calCierra(C);
    return;
  }
  const J=calAfuera();if(!J.length)return;
  C.f+=dt;if(C.f<CAL.primero[0]&&!C.va)return;
  if(C.prox===null)C.prox=C.va?C.f+3:C.f+simRnd()*(CAL.primero[1]-CAL.primero[0]);
  if(C.f<C.prox)return;
  const j=J[simRnd()*J.length|0];if(!calTranquila(j)||!calEmpieza(C,j,C.va))C.prox=C.f+(C.va?3:10); // ocupados, o aquí no hay dónde: más rato
}
JEFX.atrasado.noche=callePaso; // una vez por paso

/* ---- lo que hace un jugador ---- ["calle", acción, número del evento]. El filtro ya salió de la mochila de quien lo da; si no sirve, vuelve */
function calUsar(j,accion,dato){
  const ev=calW().ev,s=j.st,no=()=>{if(accion==="aire")calAvisa(ev||{id:0,tipo:"",x:s.x,z:s.z},"no",{j:j.id});};
  if(!ev||ev.id!==dato||s.pm||s.inmovil||s.hp<=0||Math.hypot(ev.x-s.x,ev.z-s.z)>2.4+MIS_.cerca||Math.abs(ev.y-s.y)>MIS_.alto){no();return;}
  const F=CAL_F;
  if(accion==="abre"){if(ev.caja&&ev.tipo==="grabacion")ev.abierta=true;return;}
  if(accion==="aire"){
    if(ev.tipo!=="sinaire"||ev.f!==F.llama){no();return;}
    ev.q.g=Math.atan2(-(s.x-ev.x),-(s.z-ev.z));calSeVa(ev,calAmenaza(ev,CAL.va.amenaza).length?CAL.va.apuro:CAL.va.saluda);
    calFama(ev,"aire");calDice(ev,"aire",{cerca:1});calXP(ev,CAL.sinaire.xp);calAvisa(ev,"da",{j:j.id,L:comRegalo(ev.ci)});return;
  }
  if(accion==="levanta"&&ev.f===F.cae&&!ev.ahoga){
    ev.yo.humano.hp=ev.max*CAL.auxilio.levanta;ev.yo.inv=3;ev.L=ev.L.filter(calViva);ev.calma=ev.solo=0;ev.t=0;ev.f=ev.antes;ev.R=null;calDice(ev,"levanta",{cerca:1});
  }else if(ev.tipo==="auxilio"&&accion==="sigue"&&(ev.f===F.libre||ev.f===F.sigue||ev.f===F.va)){
    if(ev.f!==F.sigue)calDice(ev,"vamos",{cerca:1});
    ev.f=F.sigue;if(ev.q.de===j.id){ev.q.de=null;ev.q.rastro=[];}else rescGuia(ev.q,j);
  }
}

/* ---- lo que viaja por la red ---- null si no hay nada que ver */
// p: la persona [x, y, z, giro, 0 de pie · 1 agachada · 2 en el suelo, quién la guía (-1: nadie), 1 si se ahogó y ya no se puede levantar]
function calFoto(C){
  const ev=C&&C.ev;if(!ev||ev.tipo==="cerco"||ev.tipo==="manada")return null;
  const q=ev.q,F=CAL_F,r={id:ev.id,tipo:ev.tipo,f:ev.f};
  if(ev.caja)r.caja=[red2(ev.x),red2(ev.y),red2(ev.z)];
  if(ev.zona&&ev.f===F.llama)r.zona=ev.zona;
  if(q){r.ci=ev.ci;r.cu=ev.cu;if(!ev.sinCuerpo)r.p=[...[q.x,q.y,q.z,q.g].map(red2),ev.f===F.cae||ev.muerto?2:ev.f===F.llama||ev.f===F.pelea||q.agacha?1:0,q.de??-1,...(ev.ahoga?[1]:[])];}
  return r;
}
