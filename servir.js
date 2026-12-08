// Servidor local para probar en el celular (misma red Wi-Fi). Uso: node servir.js  → http://<IP-del-PC>:8080
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os');
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.json':'application/json','.css':'text/css','.gif':'image/gif','.mp4':'video/mp4','.md':'text/plain; charset=utf-8'};
const root=__dirname;
http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,path.normalize(u));
  if(!f.startsWith(root)){r.writeHead(403);return r.end();}
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end('no encontrado');}r.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});r.end(d);});
}).listen(8080,'0.0.0.0',()=>{for(const l of Object.values(os.networkInterfaces()).flat())if(l&&l.family==='IPv4'&&!l.internal)console.log('Abre en el celu: http://'+l.address+':8080');});
