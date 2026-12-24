// Metrorunners · tools/tester/catalina.js — guion para mesa.js: la primera salida a pie, de la farmacia hasta Catalina en lo alto de City Point. Unos 2 minutos sin tarjeta de video.
// Uso, desde la carpeta del juego: 1) node tools/tester/mesa.js 7001 '?prueba=real&solo&intro=no&hora=23.5'   2) esperar "listo"
//      3) curl --data-binary @tools/tester/catalina.js http://127.0.0.1:7001/      (cada llamada juega unos 50 s y sigue donde quedó: repetir hasta que diga "junto a Catalina")
// Después, otro guion puede hablarle y pelear la oleada: TESTER.toque('KeyE') y viaja(-41,19.9,-122.2,{s:20,r:.01,lejos:20}).
// Devuelve por tramo: [número, cómo terminó, segundos de juego, vida, golpes recibidos, nivel]. Fotos: foto('ruta.jpg') en cualquier momento.
if(!await p.evaluate(()=>!!window.RUTA_CAT)){
  await p.evaluate(()=>$('irSolo').click());await p.evaluate(()=>corre(1));
  await p.evaluate(()=>{const b=$('eligeEntrar');if(b)b.click();});await p.evaluate(()=>corre(3));
  for(const f of ['pies','nav'])await p.addScriptTag({path:process.cwd()+'/tools/tester/'+f+'.js'});
  await p.evaluate(()=>{TESTER.modo='nada';window.RUTA_I=0;window.RUTA_CAT=[[60.8,.15,-184],[18.8,0,-111.5],[-16.6,.15,-160],[-29,.15,-104],
    [-28,4.9,-97.5],[-33,7.1,-97.5],[-28,9.4,-97.5],[-33,11.1,-97.5],[-28,12.9,-97.5],[-33,14.6,-97.5],[-28,16.4,-97.5],[-28,16.4,-119],[-45,16.4,-119],[-66,16.4,-117.5],
    [-55.5,16.4,-112],[-56.8,16.4,-109.9],[-63.6,19.9,-109.9],[-66,19.9,-112],[-66,19.9,-119.5],[-49.5,19.9,-120.5],[-41.2,19.9,-122.8]];});
}
const R=[],T0=Date.now();let fallos=0;
while(Date.now()-T0<50000){
  const x=await p.evaluate(async()=>{if(RUTA_I>=RUTA_CAT.length)return null;const v=await viaja(...RUTA_CAT[RUTA_I],{s:12,r:1.3,corre:false});return [RUTA_I,v.fin,v.seg,v.hp,v.golpes,prog.lvl];});
  if(!x)return {R,fin:'junto a Catalina'};
  R.push(x);
  if(x[1]==='caído')return {R,fin:'caído'};
  if(x[1]==='llegué'||++fallos>2){await p.evaluate(()=>{RUTA_I++;});fallos=0;}
}
return {R,fin:'sigue'};
