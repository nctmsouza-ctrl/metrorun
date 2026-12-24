/* Metrorunners · js/juego/llegadas.js — por dónde llegan las Pesadillas de un rescate (rescates.js) o de una misión (zonas.js).
   Cada lugar trae sus entradas en "sale" ([x,z] o [x,z,y]): puntos desde los que se llega caminando y que no se ven desde ahí (tests/llegadas.js lo revisa con el mapa real).
   Al salir se descartan las que alguien está mirando o tiene cerca, y ninguna queda al otro lado de un muro respecto de su entrada. Números: CONFIG.llegadas.
   Corre igual solo y en el servidor. Script clásico: va antes de rescates.js. */
"use strict";
const LLE_=CONFIG.llegadas;
const llegaDeFrente=(x,z,y)=>!players.some(j=>j.st.hp>0&&!j.st.pm&&(Math.hypot(j.st.x-x,j.st.z-z)<LLE_.cerca||Math.hypot(j.st.x-x,j.st.z-z)<LLE_.ve&&!tapado(j.st.x,j.st.y+1.5,j.st.z,x,y+1.2,z)));
// las entradas que sirven ahora; si las están mirando todas, la que queda más lejos de la gente
function llegaEntradas(sale){
  const Y=s=>s[2]??groundYAt(s[0],s[1],0.5),L=sale.filter(s=>llegaDeFrente(s[0],s[1],Y(s)));if(L.length)return L;
  const d=s=>Math.min(...players.map(j=>Math.hypot(j.st.x-s[0],j.st.z-s[1])));return[sale.slice().sort((a,b)=>d(b)-d(a))[0]];
}
// tipos: una por cada criatura · sale: entradas · o: {lvl, leash, m: cuánto se reparten}. Devuelve las que salieron
function llegaOla(tipos,sale,o){
  const S=llegaEntradas(sale),R=[],m=o.m||LLE_.reparte;
  tipos.forEach((t,i)=>{
    const [x,z,y]=S[i%S.length],p=y??groundYAt(x,z,0.5);
    for(let k=0;k<14;k++){
      const a=x+simRR(-m,m),b=z+simRR(-m,m);if(tapado(x,p+0.6,z,a,p+0.6,b)||tapado(x,p+1.5,z,a,p+1.5,b))continue;
      const e=spawnZombieAt(t,a,b,{lvl:o.lvl,y});if(e){e.leash=o.leash;R.push(e);break;}
    }
  });
  return R;
}
const llegaTipos=(tipos,n)=>Array.from({length:n},(_,i)=>tipos[i%tipos.length]);
