const { chromium } = require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});const logs=[];p.on('pageerror',e=>logs.push('ERR '+e.message));
await p.goto('file://'+path.resolve(__dirname,'..',process.argv[2]||'index.html'));await p.waitForFunction(()=>window.__cv,null,{timeout:60000});await p.waitForTimeout(2500);await p.click('#start');
for(const [x,z] of [[24,12],[24,40],[-81,40],[94,-248]]){await p.evaluate(([x,z])=>{const s=__cv.st;s.x=x;s.z=z;s.y=0.16;__cv.cam.fx=x;__cv.cam.fz=z;},[x,z]);await p.waitForTimeout(9000);
 const r=await p.evaluate(()=>new Promise(res=>{let n=0;const t0=performance.now();const f=()=>{if(++n<60)requestAnimationFrame(f);else res({fps:(60000/(performance.now()-t0)).toFixed(1),du:__cv.DUS?__cv.DUS.filter(u=>u.st===2).length:0,vis:(()=>{let c=0;__cv.scene.traverseVisible(o=>{if(o.isMesh)c++;});return c;})(),gen:__cv.DUS?__cv.DUS.filter(u=>u.st===1).length:0,tri:__cv.renderer.info.render.triangles,heap:performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6):0});};requestAnimationFrame(f);}));
 console.log(x,z,JSON.stringify(r));}
console.log(logs.join('\n')||'sin errores');await b.close();})();
