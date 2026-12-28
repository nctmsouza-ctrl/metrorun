/* Metrorunners · js/mundo/ciclo-dia.js — hora del juego y lo que cambia con ella: sol, luna, luz, niebla y brillos.
   Los números están en CONFIG.cielo. El dibujo del cielo está en cielo.js.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const CICLO=(function(){
  const C=CONFIG.cielo;
  const suave=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
  const unit=(x,y,z)=>{const l=Math.hypot(x,y,z)||1;return [x/l,y/l,z/l];};

  // Todo sale de la hora (0 a 24). alto: altura del sol (-1 a 1) · dia: 0 noche, 1 día · tarde: resplandor del
  // amanecer y del atardecer · noche: estrellas y luna · sombra: desde dónde viene la luz que hace sombras
  function en(h){
    h=((h%24)+24)%24;
    const largo=C.atardece-C.amanece,td=((h-C.amanece+24)%24)/largo,tn=((h-C.atardece+24)%24)/(24-largo);
    const deDia=td<=1,alto=deDia?Math.sin(Math.PI*td):-Math.sin(Math.PI*tn);
    // el sol sale por la cordillera (+x), pasa por el norte (-z) y se pone al poniente
    const sol=unit(deDia?Math.cos(Math.PI*td):-Math.cos(Math.PI*tn),alto*0.82,-0.42);
    const luna=unit(deDia?0.5:Math.cos(Math.PI*tn),deDia?-0.4:0.18+0.45*Math.sin(Math.PI*tn),0.45);
    const dia=suave(-0.12,0.34,alto),tarde=Math.exp(-((alto/0.24)**2)),noche=1-suave(-0.24,0.04,alto);
    const s=alto>0?sol:luna;
    // cerca del horizonte la luz baja casi a cero: ahí se pasa de la sombra del sol a la de la luna sin salto
    const fuerza=0.25+0.75*suave(0,0.16,Math.abs(alto));
    return {h,alto,dia,tarde,noche,sol,luna,amanecer:h<12?tarde:0,sombra:unit(s[0],Math.max(alto>0?0.5:0.65,s[1]),s[2]),fuerza};
  }

  let fija=null;
  if(typeof location!=="undefined"){const m=/[?&]hora=(noche|dia|[\d.]+)/.exec(location.search||"");if(m)fija=m[1]==="noche"?23.5:m[1]==="dia"?12:+m[1];}
  const pedida=fija; // la de la dirección: si ese PC crea una partida en red, vale para toda la sala
  let t0=null;
  const ahora=()=>{
    if(fija!=null)return fija;
    const t=performance.now()/1000;if(t0==null)t0=t;
    return horaEn(t-t0);
  };
  const horaEn=s=>C.horaInicio+s*24/(C.diaMinutos*60); // s: segundos desde que partió la partida
  // en red manda el reloj de la partida: para todos es de noche a la vez. ?hora= en la dirección sigue mandando en ese PC
  function sincroniza(h,quieta){if(fija==null){if(quieta)fija=h;else t0=performance.now()/1000-(h-C.horaInicio)*C.diaMinutos*60/24;}}

  // lo contrario de sincroniza(h,1): el reloj vuelve a andar desde h (linea-vista.js)
  function suelta(h){if(fija!=null&&pedida==null){fija=null;sincroniza(h);}}

  const col=a=>new THREE.Color(a[0],a[1],a[2]);
  const tmp=new THREE.Color();
  const NIEBLA_NOCHE=col(C.color.nieblaNoche),AMB_NOCHE=col(C.color.ambienteNoche),NIEBLA_DIA=col(C.color.nieblaDia),NIEBLA_TARDE=col(C.color.nieblaTarde),
    AMB_DIA=col(C.color.ambienteDia),AMB_TARDE=col(C.color.ambienteTarde),
    CIELO_DIA=col(C.color.hemiCieloDia),SUELO_DIA=col(C.color.hemiSueloDia),
    SOL_DIA=col(C.color.solDia),SOL_TARDE=col(C.color.solTarde),LUNA=col(C.color.luna);
  let estado=en(fija!=null?fija:C.horaInicio),brilloAntes=-1;

  // recintos con lucarna o ventanales (su registro en INTR trae dia(x,y,z), de 0 a 1): de día, adentro se ve sin linterna
  let claro=0,tClaro=0;
  function luzDeDia(ci){
    const t=performance.now()/1000,dt=Math.min(0.1,t-tClaro);tClaro=t;let m=0;
    if(ci>0.01)for(const r of INTR)if(r.dia&&st.x>r.x0&&st.x<r.x1&&st.z>r.z0&&st.z<r.z1&&st.y>=r.y0&&st.y<r.y1)m=Math.max(m,r.dia(st.x,st.y,st.z));
    return claro+=(m-claro)*(1-Math.exp(-2.4*dt));
  }
  // luz pareja de la hora sobre la del barrio (zA, zH, zG: updZone), estando adentro (ci 1) o afuera (0)
  function parejaDe(ci,adentro,a,h){const E=estado,fuera=1-ci+adentro,d=E.dia*fuera,t=E.tarde*fuera,n=E.noche*fuera,L=C.luz;
    a.color.copy(zA).lerp(AMB_NOCHE,0.6*n).lerp(AMB_DIA,d).lerp(AMB_TARDE,0.6*t);a.intensity=lerp(0.95,0.28,ci)+L.ambienteNoche*n+(L.ambienteDia-0.95)*d+(L.ambienteAdentro*E.dia+L.nocheAdentro*E.noche)*adentro;
    h.color.copy(zH).lerp(CIELO_DIA,d);h.groundColor.copy(zG).lerp(SUELO_DIA,d);h.intensity=lerp(0.5,0.14,ci)+(L.cieloDia-0.5)*d+L.cieloAdentro*E.dia*adentro;}
  const pA={color:new THREE.Color(),intensity:0},pH={color:new THREE.Color(),groundColor:new THREE.Color(),intensity:0},rgb=(c,k)=>[c.r*k,c.g*k,c.b*k];
  const pareja=(ci,c=claro)=>{parejaDe(ci,ci*c,pA,pH);return [rgb(pA.color,pA.intensity),rgb(pH.color,pH.intensity),rgb(pH.groundColor,pH.intensity)];}; // pareja, del cielo y del suelo
  const solAfuera=()=>lerp(0.72*(1+C.luz.lunaExtra*estado.noche),C.luz.solDia,estado.dia)*estado.fuerza;
  // corre después de updLights y updZone: ellos dejan los valores de noche del barrio y aquí se mueven según la hora
  function aplicar(ci){
    const E=estado=en(ahora()),adentro=ci*luzDeDia(ci),fuera=1-ci+adentro,d=E.dia*fuera,t=E.tarde*fuera,n=E.noche*fuera,L=C.luz,ciS=reboteAndando()?ci*(1-CONFIG.mundo.rebote.sol):ci; // ciS: con la luz que rebota, el sol que entra por la ventana no se apaga
    scene.fog.color.lerp(NIEBLA_NOCHE,0.7*n);sunL.intensity=lerp(0.72,0.1,ciS)*(1+L.lunaExtra*n); // noche: bruma azul y luna fría, con algo del color del barrio
    scene.fog.color.lerp(NIEBLA_DIA,0.9*d).lerp(NIEBLA_TARDE,0.75*t);
    scene.background.copy(scene.fog.color);
    const dens=lerp(CONFIG.mundo.densidadNiebla,L.nieblaDia,d)+(L.brumaAmanecer*E.amanecer+L.brumaNoche*E.noche)*fuera;
    scene.fog.density=dens;
    if(typeof GFU!=="undefined")GFU.fogD.value=dens; // el vidrio lejano lleva su propia copia
    parejaDe(ci,adentro,ambL,hemiL);
    tmp.copy(LUNA).lerp(SOL_DIA,E.dia).lerp(SOL_TARDE,E.alto>-0.04?E.tarde:0);sunL.color.copy(tmp);
    sunL.intensity=lerp(sunL.intensity,L.solDia*(1-ciS+(ciS<ci?0:adentro))+0.1*ciS,E.dia)*lerp(E.fuerza,1,ciS);
    if(typeof NUBES!=="undefined"){const N=C.nubes,s=performance.now()/1000;NUBES.u[0]=N.viento[0]*s;NUBES.u[1]=N.viento[1]*s;NUBES.u[2]=N.tapa*E.dia;}
    // la sombra se mueve a saltos de 1°: moviéndola en cada cuadro, sus bordes hierven
    const paso=Math.PI/180,az=Math.round(Math.atan2(E.sombra[2],E.sombra[0])/paso)*paso,el=Math.round(Math.asin(E.sombra[1])/paso)*paso;
    LUZ_DIR.set(Math.cos(el)*Math.cos(az),Math.sin(el),Math.cos(el)*Math.sin(az)).multiplyScalar(80);
    // de día los faroles, sus haces y charcos de luz casi no se notan
    if(typeof LP!=="undefined")for(const p of LP){if(!(p.src&&p.src.in))p.l.intensity*=(1-0.65*d)*lerp(1,L.farolNoche,n);else if(p.src.noche)p.l.intensity*=E.noche;} // noche: la que entra por una ventana, solo a esa hora
    if(typeof linAmbiente==="function")linAmbiente(ci); // los once segundos de «La línea»
    const brillo=Math.round((1-0.75*d)*50)/50;
    if(brillo!==brilloAntes&&typeof MATB!=="undefined"){
      brilloAntes=brillo;
      for(const k in MATB){
        if(k[0]!=="x"&&k[0]!=="c")continue;
        const m=MATB[k];if(m.userData.opNoche==null)m.userData.opNoche=m.opacity;
        m.opacity=m.userData.opNoche*brillo;
      }
    }
  }
  return {en,aplicar,pareja,solAfuera,claro:()=>claro,ahora,horaEn,sincroniza,suelta,pedida,get estado(){return estado;},ponerHora(h){fija=h;}};
})();
