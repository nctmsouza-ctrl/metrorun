// Metrorunners · tools/tester/mesa.js — mesa de juego: un navegador con el juego abierto, jugando solo, y un reloj propio que avanza cuando se le pide. Sirve para jugar de verdad sin tarjeta
// de video (3 a 4 veces más rápido que en vivo) y sacar fotos con la luz completa. Recibe guiones por HTTP y devuelve lo que respondan.
// Uso: node tools/tester/mesa.js 7001 '?prueba=real&solo&intro=no&hora=23.5' [carpeta del juego] [ancho]      (CHROMIUM=ruta si no está el de Playwright)
//      curl --data-binary @guion.js http://127.0.0.1:7001/      en el guion: p (la página), foto(ruta), fs · en la página: corre(s, porCuadro)
// Caminar y pelear: p.addScriptTag con pies.js y luego nav.js; después, viaja(x, y, z, {s, r, corre, pelea}).
// Ojo: siempre por http. Abierto como archivo, el juego apaga el rebote de luz y las fotos de los edificios, y todo se ve peor de lo que es.
const { chromium } = require('playwright'),http=require('http'),fs=require('fs');
const PORT=+process.argv[2],Q=process.argv[3]||'?prueba=real',RAIZ=process.argv[4]||require('path').resolve(__dirname,'../..'),W=+(process.argv[5]||1280),H=W*9/16;
const log=[];const L=(...a)=>{const s=a.join(' ');log.push(s);console.log(s);};
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--use-angle=swiftshader','--mute-audio']});
 const p=await b.newPage({viewport:{width:W,height:H}});p.setDefaultTimeout(280000);
 p.on('pageerror',e=>L('ERR',(e.stack||e.message).slice(0,500)));p.on('console',m=>m.type()==='error'&&!/ERR_FILE_NOT_FOUND/.test(m.text())&&L('CON',m.text().slice(0,300)));p.on('requestfailed',r=>L('FALTA',r.url().slice(-70)));
 await p.addInitScript(()=>{
  const real=performance.now.bind(performance),d0=Date.now(),sT=window.setTimeout.bind(window),cT=window.clearTimeout.bind(window),rD=Date.now.bind(Date);let v=null,Qr=null,ids=1e6;const TT=new Map();
  performance.now=()=>v===null?real():v;Date.now=()=>v===null?rD():Math.round(d0+v);
  window.requestAnimationFrame=f=>{if(Qr){Qr.push(f);return 1;}return sT(()=>f(real()),200);};
  const sI=window.setInterval.bind(window),cI=window.clearInterval.bind(window);const vivos=new Map();
  window.setInterval=(f,ms,...a)=>{if(v===null){const id=sI(f,ms,...a);vivos.set(id,[f,ms,a]);return id;}const id=ids++;TT.set(id,{t:v+(ms||0),f:()=>f(...a),cada:ms||1});return id;};
  window.setTimeout=(f,ms,...a)=>{if(v===null||typeof f!=='function')return sT(f,ms,...a);const id=ids++;TT.set(id,{t:v+(ms||0),f:()=>f(...a)});return id;};
  window.clearTimeout=window.clearInterval=id=>{if(TT.has(id))TT.delete(id);else{cT(id);cI(id);vivos.delete(id);}};
  window.__real=ms=>new Promise(r=>sT(r,ms));
  window.__congela=()=>{v=real();Qr=[];for(const [id,[f,ms,a]] of vivos){cI(id);TT.set(id,{t:v+ms,f:()=>f(...a),cada:ms||1});}vivos.clear();};
  window.__paso=ms=>{v+=ms;for(const [id,q] of [...TT])if(TT.has(id)&&q.t<=v){if(q.cada)q.t=Math.max(v,q.t+q.cada);else TT.delete(id);try{q.f();}catch(e){sT(()=>{throw e;});}}const L=Qr;Qr=[];for(const f of L)try{f(v);}catch(e){sT(()=>{throw e;});}};
 });
 const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json'},path=require('path');
 const S=http.createServer((q,r)=>{const f=path.join(RAIZ,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(RAIZ))return r.end();fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});r.end(d);});}).listen(0,'127.0.0.1');await new Promise(r=>S.once('listening',r));
 await p.goto('http://127.0.0.1:'+S.address().port+'/index.html'+Q,{waitUntil:'commit'});await p.waitForFunction(()=>window.__cv&&typeof introCine==='function');
 await p.evaluate(()=>{window.__rp=renderPost;window.__dib=false;renderPost=(dt)=>{window.__dt=dt;if(window.__dib)__rp(dt);};__congela();
  // corre s segundos de juego; cada: función por cuadro que puede devolver true para parar
  window.corre=async(s,cada)=>{let n=0;const N=Math.round(s*30);for(let i=0;i<N;i++){__paso(1000/30);if(cada&&cada(i/30)===true)return i/30;if(++n%4===0)await __real(0);}return s;};});
 const foto=async n=>{await p.evaluate(async()=>{const m=escenas.current==='metro-pm01';if(typeof rebotePrepara==='function'&&started)for(let i=0;i<45;i++){rebotePrepara(0.1,m);await __real(i<8?120:45);}__dib=true;__paso(1000/30);__dib=false;renderer.getContext().finish();});await p.screenshot({path:n,type:'jpeg',quality:88,animations:'allow'});return n;};
 L('listo');
 http.createServer((q,r)=>{let s='';q.on('data',d=>s+=d).on('end',async()=>{const t=Date.now(),n0=log.length;let o;try{o=await (new Function('p','foto','fs','return (async()=>{'+s+'\n})()'))(p,foto,fs);}catch(e){o={error:e.message.slice(0,1500)};}r.end(JSON.stringify(o,null,0)+'\n'+log.slice(n0).join('\n')+'\n['+((Date.now()-t)/1000).toFixed(1)+' s]\n');});}).listen(PORT,'127.0.0.1');
})();
