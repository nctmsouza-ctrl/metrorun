// Metrorunners · tools/templo-armar.js — arma el Templo Votivo en Node, sin navegador, para templo-chequeo.js y templo-solido.js
"use strict";
module.exports = function armar(sinSolido) {
const fs = require("fs"), vm = require("vm"), path = require("path"), W = path.join(__dirname, "..", "js", "mundo") + "/";
const rd = f => fs.readFileSync(W + f, "utf8");
const fn = (src, n) => { const i = src.indexOf("function " + n + "("); if (i < 0) throw Error("falta " + n); let d = 0, j = src.indexOf("{", src.indexOf(")", i)); for (;; j++) { if (src[j] === "{") d++; else if (src[j] === "}" && --d === 0) break; } return src.slice(i, j + 1); };
const g = vm.createContext({ console, performance, setTimeout, atob }); g.self = g.window = g;
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "vendor", "three.min.js"), "utf8"), g);
vm.runInContext(`"use strict";var SIN_DIBUJO=false,boxes=[],INTR=[],ARB=[],CONFIG={botin:{cajas:[]}},MATB={},scene={add(){}},camera={position:{x:0,y:0,z:0}};
const hx=c=>"0x"+c.toString(16).padStart(6,"0"),pzCol=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
function addBox(x,y,z,w,h,d,tag){const b={x0:x-w/2,x1:x+w/2,y0:y,y1:y+h,z0:z-d/2,z1:z+d/2,tag:tag||""};if(!(w>0&&h>0&&d>0)||!Number.isFinite(x+y+z+w+h+d))MAL.push(new Error("caja "+[x,y,z,w,h,d].join()).stack);boxes.push(b);return b;}
var MAL=[];function lightAt(){}var HOJAS=0;function leafCard3D(){HOJAS++;}function pzArbol(x,z,h,t,y){ARB.push([x,z,h,y]);addBox(x,y,z,0.6,h*0.4,0.6,"b");}function pzPalma(x,z,h,y){ARB.push([x,z,h,y]);addBox(x,y,z,0.9,h,0.9,"b");}function pzConifera(x,z,h,y){ARB.push([x,z,h,y]);addBox(x,y,z,0.7,h*0.5,0.7,"b");}function losaEn(){return 0.15;}`, g);
vm.runInContext(fn(rd("arquitectura.js"), "aRand") + "\n" + fn(rd("maipu-real.js"), "mrFranjas") + "\n" + fn(rd("maipu-plaza-metro.js"), "pzFilas"), g);
const orden = [...fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8").matchAll(/js\/mundo\/(maipu-templo[^"]*\.js)/g)].map(m => m[1]);
for (const f of orden) vm.runInContext(rd(f), g, { filename: f });
// sin lienzo: los materiales no hacen falta; las mallas quedan en TVB para contarlas
if (sinSolido) vm.runInContext("tvSolido=()=>{};", g);
vm.runInContext("tvMateriales=()=>{};tvMallas=()=>{};TVREG=[];maipuTemplo();", g);
const R = vm.runInContext("({TVB,TVREG,boxes,MAL,ARB,cajas:CONFIG.botin.cajas,lug:typeof TV_LUGARES==='undefined'?[]:TV_LUGARES})", g);
return R;
};
