// Prueba de controles táctiles en un celular emulado (horizontal). Uso: node tests/movil.js
const { chromium } = require('playwright');const path=require('path'),fs=require('fs');
(async()=>{const out=path.join(__dirname,'out');fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:844,height:390},deviceScaleFactor:2,isMobile:true,hasTouch:true});
const p=await ctx.newPage();const logs=[];p.on('pageerror',e=>logs.push('ERR '+e.message));p.on('console',m=>{if(m.type()==='error')logs.push('CON '+m.text());});
await p.goto('file://'+path.resolve(__dirname,'..','index.html'));await p.waitForFunction(()=>window.__cv,null,{timeout:60000});await p.waitForTimeout(2500);
await p.screenshot({path:path.join(out,'movil0-inicio.png')});
await p.tap('#start');await p.waitForTimeout(1500);
const ev=(sel,type,x,y,id)=>p.evaluate(([sel,type,x,y,id])=>{const el=document.querySelector(sel);el.dispatchEvent(new PointerEvent(type,{pointerId:id,pointerType:'touch',clientX:x,clientY:y,bubbles:true,cancelable:true,isPrimary:id===1}));},[sel,type,x,y,id]);
const s0=await p.evaluate(()=>({x:__cv.st.x,z:__cv.st.z,yaw:__cv.cam.yaw,touch:document.body.classList.contains('touch'),res:[__cv.renderer.domElement.width,__cv.renderer.domElement.height]}));
// joystick: dedo izquierdo empuja hacia arriba
await ev('#tlook','pointerdown',150,280,1);await ev('#tlook','pointermove',150,200,1);
// cámara: dedo derecho arrastra
await ev('#tlook','pointerdown',500,150,2);for(let i=1;i<=5;i++)await ev('#tlook','pointermove',500+i*12,150,2);await ev('#tlook','pointerup',560,150,2);
await p.waitForTimeout(1500);await p.screenshot({path:path.join(out,'movil1-caminando.png')});
const s1=await p.evaluate(()=>({x:__cv.st.x,z:__cv.st.z,yaw:__cv.cam.yaw}));
await ev('#tlook','pointerup',150,200,1);
await ev('#tbJ','pointerdown',780,300,3);await p.waitForTimeout(150);const yj=await p.evaluate(()=>__cv.st.y);await ev('#tbJ','pointerup',780,300,3);
await p.waitForTimeout(800);
await ev('#tbM','pointerdown',800,60,4);await p.waitForTimeout(800);await p.screenshot({path:path.join(out,'movil2-mapa.png')});await ev('#tbM','pointerdown',800,60,4);
await p.evaluate(()=>document.fullscreenElement&&document.exitFullscreen());await p.waitForTimeout(400);await p.setViewportSize({width:390,height:844});await p.waitForTimeout(800);await p.screenshot({path:path.join(out,'movil3-vertical.png')});
console.log(JSON.stringify({s0,s1,saltoY:yj}));console.log(logs.join('\n')||'sin errores');await b.close();})();
