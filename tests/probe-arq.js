const { chromium } = require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:640,height:360}});const logs=[];p.on('pageerror',e=>logs.push('ERR '+e.message));p.on('console',m=>{if(m.type()==='error')logs.push('CON '+m.text());});
await p.goto('file://'+path.resolve(__dirname,'..','index.html'));await p.waitForFunction(()=>window.__cv,null,{timeout:60000});
const r=await p.evaluate(()=>{const D=__cv.DUS;const ks={};const ex={};for(const u of D){for(const bb of (u.blds||[])){ks[bb.kind]=(ks[bb.kind]||0)+1;if(!ex[bb.kind]||Math.hypot(bb.cx,bb.cz)<Math.hypot(ex[bb.kind].cx,ex[bb.kind].cz))ex[bb.kind]={cx:bb.cx,cz:bb.cz,face:bb.face,W:bb.W,D:bb.D};}}
 return {n:D.length,keys:Object.keys(D[0]||{}),ks,ex,lod:__cv.ALODM.length,yawProbe:__cv.cam.yaw};});
console.log(JSON.stringify(r,null,1));console.log(logs.join('\n')||'sin errores');await b.close();})();
