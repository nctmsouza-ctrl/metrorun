/* Metrorunners · js/juego/pesadillas-ovillo.js — reglas de El Ovillo. Se hizo un ovillo para esperar que pasara, y sigue esperando: anda encogido, con las manos en la nuca y los ojos apretados.
   Abierto camina en dos piernas y le duelen la cara y el pecho. Cerrado es una rueda de placas de 1,2 m, y las balas casi no le entran.
   Cada ataque se contesta distinto, y ninguno pinta el piso (pesadillas-ovillo-vista.js):
     brazada  abre los brazos con el pecho a la vista y los cierra hacia adelante. Se retrocede un paso, o se aprovecha para darle al pecho
     enrolla  se cierra y sale rodando (rueda) en zigzag, de muro a muro. El lugar bueno es junto al muro que acaba de golpear. Al llegar al fondo se devuelve una vez; después
              queda panza arriba, mareado (aturdido), con la cara y el pecho a la vista
     bota     cerrado, da tres saltos y cada caída sacude el piso alrededor. Se salta justo cuando cae; el compás cambia de un salto a otro
     eriza    separa las placas y las suelta de golpe hacia todos lados. Hay que alejarse, o dispararle a la luz que se ve entre ellas hasta quebrarlo (dolida)
   Si le duele mucho estando abierto, se cierra solo (cierra) y se eriza.
   Corre igual jugando solo y en el servidor. Script clásico: va después de pesadillas-tabique.js. */
"use strict";
PES_T.ovillo={vida:5.6,vel:2.7,anda:0.75,giro:3.4,r:0.5,h:1.75,blanco:0.55,xp:5,kb:0.06,debil:2.4,ver:26,pausa:[0.5,1.2],
  bola:[0.56,1.2],                // medio ancho y alto cerrado (m)
  duro:0.1,lomo:0.35,cara:1.7,    // cuánto entra cerrado, por las placas del lomo y en la cara
  brazada:1,llega:2.15,golpea:1.5,tras:0.6,
  enrolla:1.05,rueda:5.5,ruedaVel:8.2,sesgo:0.52,arrolla:1.9,pasillo:3.7,rebotes:6,pasa:3.5, // sesgo: cuánto se desvía del largo del pasillo (rad) · pasillo: m de muro a muro para que haga zigzag · pasa: m que sigue después de pasarte
  bota:3,compas:[0.8,1.05,1.4],suelta:0.42,salto:1.05,sacude:3.1,remece:1.2,arrima:1.7, // s de cada salto · parte del salto en que está agachado · m de alto · m que alcanza la sacudida · daño · m/s
  eriza:1.35,abren:0.4,pua:2.45,clava:1.8,quiebra:0.08,erizado:0.55, // s hasta que las suelta · s en que ya se ve la luz · m · daño · parte de su vida que hay que quitarle por la luz · s después
  harto:0.1,cierra:0.55,otra:7,   // parte de su vida que aguanta abierto antes de cerrarse · s cerrándose · s antes de volver a hacerlo
  aturdido:2.5,dolida:3.1,levanta:0.85,calma:5,callados:2.6,cadaCalma:18};
PES.angosto.cuales.push("ovillo");PES.corta.push("brazada","enrolla","eriza","cierra");
PES_ACC.push("brazada","bota","eriza","calma");PES_CALMA.add("calma");
const OVI_CERRADO=new Set(["rueda","bota","eriza"]),OVI_PANZA=new Set(["aturdido","dolida"]);
const oviPanza=a=>OVI_PANZA.has(a.acc)&&a.t>0.25||a.acc==="levanta"&&a.t<PES_T.ovillo.levanta*0.4;
// ¿tiene las placas separadas, con la luz a la vista?
const oviLuz=a=>a.acc==="eriza"&&a.t>PES_T.ovillo.abren&&a.t<PES_T.ovillo.eriza;
// cuántos m va en el aire. x[1]: qué salto es (0 a 2) + 4 × compás
const oviCompas=a=>PES_T.ovillo.compas[a.x[1]>>2&3]||1;
function oviAlto(a){if(a.acc!=="bota")return 0;const C=PES_T.ovillo,u=(a.t/oviCompas(a)-C.suelta)/(1-C.suelta);return u<=0||u>=1?0:4*u*(1-u)*C.salto;}
function oviMide(e,C){const a=e.pes,c=a.x[0],p=oviPanza(a);e.h=c?C.bola[1]:p?0.95:C.h;e.blanco=c?C.bola[0]:p?0.75:C.blanco;e.air=oviAlto(a);}
PES_PLAN.ovillo=[["brazada",0,2.4,3],["eriza",0,2.6,1.6],["bota",1.6,7,2.6],["enrolla",3,17,3.6,pesLibreA]];
const oviQuieto=(e,r)=>{let n=0;for(const j of players){if(!pesSirve(j)||pesD(j.st,e)>r)continue;if(!j.st.sigilo||j.st.sprinting||Math.abs(j.st.y-e.y)>2)return false;n++;}return n>0;};
PES_ES.ovillo={
  nace(e,a){a.x=[0,0];a.dol=0;a.otraT=0;a.calT=0;a.cal=0;},
  paso(e,C,a,dt){
    const c=a.ancho||OVI_CERRADO.has(a.acc)||a.acc==="enrolla"&&a.t>C.enrolla*0.55||a.acc==="cierra"&&a.t>C.cierra*0.6?1:0;if(a.x[0]!==c)a.x=[c,a.x[1]]; // por una puerta angosta solo pasa cerrado
    a.otraT-=dt;a.calT-=dt;a.dol=Math.max(0,a.dol-e.max*C.harto*0.1*dt);oviMide(e,C);
    // si todos los que están cerca se agachan y esperan, él también cree que ya pasó
    a.cal=a.acc==="anda"&&!a.ancho&&a.calT<=0&&oviQuieto(e,9)?a.cal+dt:0;if(a.cal>C.callados){a.cal=0;a.calT=C.cadaCalma;pesPoner(e,"calma");}
    else if(a.cal>0)a.pausa=Math.max(a.pausa,0.3);
  },
  ataca(e,a,j,d,C){const r=pesEscoge(e,a,j,d,C);if(r&&a.acc==="bota"){a.dura=null;a.x=[1,(simRnd()*3|0)*4];}return r;},
  golpe(e,a,dmg,z,j,C){
    a.cal=0;
    if(oviLuz(a)&&z===2){dmg*=C.debil;if((a.luz=(a.luz||0)+dmg)>e.max*C.quiebra){a.luz=0;pesPoner(e,"dolida");}return dmg;}
    if(a.x[0])return dmg*C.duro;
    dmg*=z===1?C.cara:z===3?C.debil:!oviPanza(a)&&j&&pesRel(e,j.st.x,j.st.z)[0]<0?C.lomo:1;
    if(a.acc==="calma"&&a.t>0.6){a.t=Math.max(a.t,C.calma-0.5);return dmg*1.3;}
    if((a.acc==="anda"||a.acc==="brazada")&&(a.dol+=dmg)>e.max*C.harto&&a.otraT<=0){a.dol=0;a.otraT=C.otra;pesPoner(e,"cierra");}
    return dmg;
  },zona:true
};
// ¿se acaba el piso hacia allá? Rodando no se detiene solo: un borde o una escala lo devuelven como un muro
const oviBorde=(e,g,d)=>cuerpoSuelo(e.x+Math.cos(g)*d,e.z+Math.sin(g)*d,e.y,cuerpoPie(e),cuerpoClase(e).paso)<e.y-0.6;
// hacia dónde rueda: en un pasillo, sesgado respecto de su largo para ir de muro a muro; en lo abierto, derecho a su presa
function oviRumbo(e,a,C,g){
  const q=Math.round(g/(Math.PI/2))*Math.PI/2,c=Math.cos(q),s=Math.sin(q),lado=l=>{let m=4;for(const k of[0,1.6,3.2,4.8])if(!pointInBox(e.x+c*k,e.y+0.9,e.z+s*k,0.05))m=Math.min(m,rayoMuro(e.x+c*k,e.y+0.9,e.z+s*k,-s*l,0,c*l,4));return m;},i=lado(-1),d=lado(1);a.eje=null;
  if(Math.abs(q-g)>0.6||i+d>C.pasillo)return g;a.eje=q;a.va=d>i?1:-1;a.bor=[-Math.max(0.1,i-0.4),Math.max(0.1,d-0.4)];a.lat=0;return q+a.va*C.sesgo; // bor: hasta dónde puede irse a cada lado, aunque ahí haya una puerta abierta
}
PES_HACE.ovillo={
  brazada(e,a,dt,C){
    const T=pesDura(a,C,"brazada"),g=CP_FRENTE(e);if(e.obj&&a.t<T*0.78)a.dir=pesHacia(e,e.obj.st);if(a.dir!=null)ariEncara(e,a.dir,a.t<T*0.78?3.6:0.5,dt);
    const v=a.t>T-0.16&&a.t<T+0.12&&!pesAlFrente(e,g,0.8,0.6).length?3.4:0;pesMueve(e,Math.cos(g)*v,Math.sin(g)*v,dt);
    if(a.t>=T&&!a.ya){a.ya=1;for(const j of pesAlFrente(e,g,C.llega,1.05))pesPega(e,j,C.golpea,7,3);}
    if(a.t>=T+C.tras)pesListo(e);return v;
  },
  enrolla(e,a,dt,C){
    const T=pesDura(a,C,"enrolla");if(e.obj&&a.t<T*0.7)a.dir=oviRumbo(e,a,C,pesHacia(e,e.obj.st));pesQuieta(e,dt,a.dir,6);
    if(a.t>=T){a.reb=0;a.vuelto=0;a.x=[1,0];pesPoner(e,"rueda");a.ya=new Set();}return 0;
  },
  rueda(e,a,dt,C){ // x[1]: cuántas veces ha chocado
    const V=Math.min(C.ruedaVel,2.5+a.t*15),c=Math.cos(a.dir),s=Math.sin(a.dir),x=e.x,z=e.z,bx=oviBorde(e,c<0?Math.PI:0,0.75),bz=oviBorde(e,s<0?-Math.PI/2:Math.PI/2,0.75);pesMueve(e,bx?0:c*V,bz?0:s*V,dt);ariEncara(e,a.dir,16,dt);const ya=a.ya||(a.ya=new Set());
    for(const j of pesBlancos(e.x,e.z,0.92))if(!ya.has(j)&&Math.abs(j.st.y-e.y)<1.1&&pesPega(e,j,C.arrolla,10,4.5))ya.add(j);
    const tx=Math.abs(c)>0.15&&Math.abs(e.x-x)<Math.abs(c)*V*dt*0.3,tz=Math.abs(s)>0.15&&Math.abs(e.z-z)<Math.abs(s)*V*dt*0.3,st=e.obj&&e.obj.st;if(a.eje!=null)a.lat+=(e.z-z)*Math.cos(a.eje)-(e.x-x)*Math.sin(a.eje); // contra qué lado chocó
    const fin=()=>{if(!a.vuelto&&st&&pesSirve(e.obj)&&pesD(st,e)<13&&Math.abs(st.y-e.y)<1.5){a.vuelto=1;ya.clear();a.t=Math.min(a.t,0.4);if(a.eje!=null){a.eje+=Math.PI;a.bor=[-a.bor[1],-a.bor[0]];a.lat=-a.lat;a.va=-a.va;a.dir=a.eje+a.va*C.sesgo;}else a.dir=pesHacia(e,st);}else pesPoner(e,"aturdido");};
    if(a.t>0.1&&(tx||tz)&&!(a.choT>a.t-0.09&&a.choT<=a.t)){
      a.choT=a.t;a.x=[1,a.x[1]+1&255];const largo=a.eje!=null&&(Math.abs(Math.cos(a.eje))>0.7?tx:tz);
      if(largo){a.choT=0;fin();return V;}
      if(a.eje!=null){a.va=-a.va;a.dir=a.eje+a.va*C.sesgo;}
      else{let g=Math.atan2(tz?-s:s,tx?-c:c);if(++a.reb>=C.rebotes){pesPoner(e,"aturdido");return 0;}
        if(st){const h=pesHacia(e,st);if(Math.abs(ariGiro(g,h))<1.3&&pesRecta(e,e.x,e.z,e.x+Math.cos(h)*1.4,e.z+Math.sin(h)*1.4)){g=h;ya.clear();}}a.dir=g;} // en lo abierto, al rebotar busca de nuevo a su presa
    }else if(a.eje!=null&&(a.va>0?a.lat>a.bor[1]:a.lat<a.bor[0])){a.va=-a.va;a.dir=a.eje+a.va*C.sesgo;} // frente a una puerta abierta no hay muro: igual se devuelve
    else if(a.eje!=null&&st&&a.t>0.5&&(e.x-st.x)*Math.cos(a.eje)+(e.z-st.z)*Math.sin(a.eje)>C.pasa){fin();return V;}
    if(a.t>=C.rueda)pesPoner(e,"aturdido");return V;
  },
  bota(e,a,dt,C){ // un salto por vez: cada uno es una acción nueva, así todas las pantallas lo ven caer a la vez
    const T=oviCompas(a),i=a.x[1]&3,j=e.obj,aire=oviAlto(a)>0;if(j&&a.t<T*0.5)a.dir=pesHacia(e,j.st);if(a.dir!=null)ariEncara(e,a.dir,3,dt);
    const v=aire&&j&&pesD(j.st,e)>1.3&&!oviBorde(e,a.dir,0.8)?C.arrima:0;pesMueve(e,Math.cos(a.dir||0)*v,Math.sin(a.dir||0)*v,dt);
    if(a.t>=T){for(const q of pesBlancos(e.x,e.z,C.sacude))if(q.st.y-e.y<0.28&&q.st.y-e.y>-0.6)pesPega(e,q,C.remece,3,5);
      if(i<2){const t=a.x[1]>>2&3;a.x=[1,i+1+4*((t+1+(simRnd()*2|0))%3)];pesPoner(e,"bota");}else pesPoner(e,"aturdido");}
    return v;
  },
  eriza(e,a,dt,C){
    pesQuieta(e,dt);if(a.t<0.1)a.luz=0;
    if(a.t>=C.eriza&&!a.ya){a.ya=1;for(const j of pesBlancos(e.x,e.z,C.pua))if(Math.abs(j.st.y-e.y)<1.6)pesPega(e,j,C.clava,9,3.5);}
    if(a.t>=C.eriza+C.erizado)pesListo(e);return 0;
  },
  cierra(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.cierra)pesPoner(e,"eriza");return 0;},
  aturdido(e,a,dt,C){const V=oviBorde(e,a.dir||0,0.8)?0:Math.max(0,2.2*(1-a.t/0.45));pesMueve(e,Math.cos(a.dir||0)*V,Math.sin(a.dir||0)*V,dt);if(a.t>=C.aturdido)pesPoner(e,"levanta");return V;},
  dolida(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.dolida)pesPoner(e,"levanta");return 0;},
  levanta(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.levanta)pesListo(e);return 0;},
  calma(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.calma||a.t>0.8&&a.t<C.calma-0.5&&!oviQuieto(e,9))pesListo(e);return 0;}
};
pesEnchufa("ovillo");
