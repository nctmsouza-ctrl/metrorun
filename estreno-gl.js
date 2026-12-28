// node -r ./estreno-gl.js tests/caminata.js --entrada : anota cuánto detiene a la tarjeta la PRIMERA vez que se dibuja cada programa con cada juego de atributos (Direct3D arma otra versión si los tipos no calzan),
// cada enlace y cada imagen. Va más lento que lo normal: espera a la tarjeta antes y después de cada estreno. Al cerrar escribe ESTRENO_SALIDA (json) y un resumen.
const Module=require('module'),fs=require('fs'),carga=Module._load;
const enPagina=()=>{
  const G=WebGL2RenderingContext.prototype,E=window.__es={dibujos:[],otros:[],n:0,suma:0},N=new WeakMap();let np=0;const prog=new WeakMap(),visto=new Set(),tipo={5120:'i8',5121:'u8',5122:'i16',5123:'u16',5124:'i32',5125:'u32',5126:'f',5131:'h',36255:'2101'};
  const lee=G.getError,vap=G.vertexAttribPointer,use=G.useProgram;let cur=new WeakMap();
  G.useProgram=function(p){cur.set(this,p);return use.call(this,p);};
  const T=new WeakMap(),base={};let vaos=new WeakMap();const bind=G.bindVertexArray;let vao=null;
  G.bindVertexArray=function(v){vao=v;return bind.call(this,v);};
  const at=()=>{const k=vao||base;let m=T.get(k);if(!m)T.set(k,m={});return m;};
  G.vertexAttribPointer=function(i,s,t,n,st,o){at()[i]=(tipo[t]||t)+s+(n?'n':'');return vap.apply(this,arguments);};
  const ip=G.vertexAttribIPointer;G.vertexAttribIPointer=function(i,s,t){at()[i]=(tipo[t]||t)+s+'I';return ip.apply(this,arguments);};
  const fb=G.bindFramebuffer;let F=null,nf=new WeakMap(),cf=0;G.bindFramebuffer=function(t,f){if(t!==36008)F=f;return fb.apply(this,arguments);};
  const datos=new WeakMap();
  const info=(gl,p)=>{let d=datos.get(p);if(d)return d;d={id:++np,at:{}};datos.set(p,d);const n=gl.getProgramParameter(p,35721);for(let i=0;i<n;i++){const a=gl.getActiveAttrib(p,i);if(a)d.at[gl.getAttribLocation(p,a.name)]=a.name;}
    const s=gl.getAttachedShaders(p)||[];let q='';for(const h of s){const m=(gl.getShaderSource(h)||'').match(/#define SHADER_NAME ([^\n]*)/);if(m)q=m[1];d.largo=(d.largo||0)+(gl.getShaderSource(h)||'').length;}d.nom=q;return d;};
  const vistoP=new WeakMap();
  for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','drawRangeElements']){const f=G[k];G[k]=function(){
    const p=cur.get(this);if(!p)return f.apply(this,arguments);const m=T.get(vao||base)||{};let id=0;if(F){id=nf.get(F);if(!id)nf.set(F,id=++cf);}
    const firma=Object.values(m).join()+'|'+id+'|'+arguments[0];let s=vistoP.get(p);if(!s)vistoP.set(p,s=new Set());if(s.has(firma))return f.apply(this,arguments);s.add(firma);
    const d=info(this,p);lee.call(this);const t=performance.now();const r=f.apply(this,arguments);lee.call(this);const ms=performance.now()-t;E.n++;E.suma+=ms;
    if(ms>4)E.dibujos.push({t:Math.round(t),ms:+ms.toFixed(1),p:d.id,nom:d.nom,largo:d.largo,fb:id,vez:s.size,at:Object.entries(d.at).map(([i,n])=>n+':'+(m[i]||'-')).join(' ')});return r;};}
  for(const k of ['texImage2D','texSubImage2D','texStorage2D','generateMipmap','linkProgram','compileShader','getProgramInfoLog','bufferData','compressedTexSubImage2D']){const f=G[k];if(!f)continue;G[k]=function(){const mide=k!=='linkProgram'&&k!=='compileShader'&&k!=='bufferData';const t=performance.now(),r=f.apply(this,arguments);if(k==='generateMipmap'||k==='texSubImage2D'||k==='texImage2D')lee.call(this);const ms=performance.now()-t;if(ms>8)E.otros.push({t:Math.round(t),ms:+ms.toFixed(1),k});return r;};}
};
Module._load=function(n,...r){const m=carga.call(this,n,...r);if((n==='playwright'||n==='playwright-core'||n==='@playwright/test')&&!m.__es){m.__es=1;const c=m.chromium,l=c.launch.bind(c);c.launch=async o=>{const b=await l(o),np=b.newPage.bind(b),nc=b.newContext.bind(b),L=[];const pon=async p=>{await p.addInitScript(enPagina);L.push(p);return p;};
  b.newPage=async(...a)=>pon(await np(...a));b.newContext=async(...a)=>{const x=await nc(...a),q=x.newPage.bind(x);x.newPage=async(...z)=>pon(await q(...z));return x;};
  const ci=b.close.bind(b);b.close=async(...a)=>{for(const p of L)try{const E=await p.evaluate(()=>window.__es);const S=process.env.ESTRENO_SALIDA||'estreno.json';fs.writeFileSync(S,JSON.stringify(E));
    console.log('ESTRENOS: '+E.n+' dibujos nuevos, '+Math.round(E.suma)+' ms en total; '+E.dibujos.length+' de más de 4 ms');E.dibujos.sort((a,b)=>b.ms-a.ms).slice(0,40).forEach(d=>console.log(JSON.stringify(d)));const O={};for(const o of E.otros){const q=O[o.k]||(O[o.k]=[0,0,0]);q[0]++;q[1]+=o.ms;q[2]=Math.max(q[2],o.ms);}console.log('OTROS (veces, ms, peor):',JSON.stringify(O));}catch(e){console.log('estreno: '+e.message);}return ci(...a);};return b;};}return m;};
