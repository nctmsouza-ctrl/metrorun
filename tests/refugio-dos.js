// Dos personas en PM-01 pidiendo lo mismo al mismo tiempo: no se cobra de más, no se pierde nada y al que llegó tarde se le dice por qué. Sin navegador, con el mapa real.
process.argv[2] = '2';
const { evaluar } = require('./partida-nodo');
evaluar(`
  // un paso del refugio: lo que se le cuenta a cada uno, "suceso:jugador:cosa o motivo:cuánto"
  var paso = () => { redPasoCiclo(W, J, 0.05); return M().ev.splice(0).map(([, e]) => [e.t, e.j, e.por || e.id || e.que || '', e.n ?? ''].join(':')).join(' '); };
  var bajo = (q = { x: PMR.pasos[0].a[0], y: PMR.pasos[0].a[1], z: PMR.pasos[0].a[2] }) => { abre(); for (const j of J) { en(j, q.x, q.y, q.z); j.st.pm = true; j.arm = armNueva(); } paso(); return W.alijo; };
  var ambos = (...u) => { for (const j of J) j.usos.push(u); };
`);
let fallas = 0;
const pasos = [
['los dos agrandan el alijo: sube un nivel y queda lo del siguiente', `const A=bajo(),[,a,b]=CONFIG.base.alijoCuesta;for(const c of [a,b])for(const k in c)A.stock[k]=(A.stock[k]||0)+c[k];ambos('alijo','mejora','almacen:0');const e=paso();return{ok:A.nivel===1&&Object.keys(b).every(k=>A.stock[k]===b[k])&&e==='mejora:1:almacen:1 nohay:2:ya:'&&!JSON.stringify(A).includes('ultimo'),e,nivel:A.nivel};`],
['doble clic en agrandar: se cobra una vez y no reta', `const A=bajo(),c=CONFIG.inventario.mochilas[1].cuesta,a=CONFIG.base.alijoCuesta[1];for(const q of [c,c,a,a])for(const k in q)A.stock[k]=(A.stock[k]||0)+q[k];for(const u of ['mochila:0','mochila:0','almacen:0','almacen:0'])J[0].usos.push(['alijo','mejora',u]);const e=paso(),q={};for(const z of [c,a])for(const k in z)q[k]=(q[k]||0)+z[k];return{ok:e==='mejora:1:mochila:1 mejora:1:almacen:1'&&Object.keys(q).every(k=>A.stock[k]===q[k]),e};`],
['la mochila siguiente sí se puede', `const A=bajo(),M=CONFIG.inventario.mochilas;for(const n of [1,2])for(const k in M[n].cuesta)A.stock[k]=(A.stock[k]||0)+M[n].cuesta[k];J[0].usos.push(['alijo','mejora','mochila:0']);const a=paso();J[0].usos.push(['alijo','mejora','mochila:1']);const b=paso();return{ok:b==='mejora:1:mochila:2',a,b};`],
['los dos sacan lo mismo', `const A=bajo();A.stock.venda=2;ambos('alijo','saca','venda:2');const a=paso();J[0].usos.push(['alijo','saca','venda:1']);const b=paso();return{ok:a==='saca:1:venda:2 nohay:2:saco:'&&b==='',a,b};`],
['doble clic en el taller y en la enfermería: no reta', `const A=bajo({x:TAL_.x,y:TAL_.y,z:TAL_.z}),i=TAL_.hace.findIndex(r=>r.id==='machete');Object.assign(A.stock,TAL_.hace[i].cuesta);J[0].arm.g.pistol=TAL_.dura.pistol;for(const u of [['hace',i],['hace',i],['repara','pistol'],['repara','pistol']])J[0].usos.push(['taller',...u]);const e=paso();return{ok:e==='saca:1:machete:1 repara:1::',e};`],
['lo último se gastó fabricando: no culpa al que sacó antes', `const A=bajo({x:TAL_.x,y:TAL_.y,z:TAL_.z}),i=TAL_.hace.findIndex(r=>r.id==='machete');A.stock.scrap=TAL_.hace[i].cuesta.scrap+1;J[1].usos.push(['alijo','saca','scrap:1']);paso();J[0].usos.push(['taller','hace',i],['alijo','saca','scrap:1']);const e=paso();return{ok:e==='saca:1:machete:1',e};`],
['los dos fabrican con lo último', `const A=bajo({x:ENF_.x,y:ENF_.y,z:ENF_.z});A.enf=1;Object.assign(A.stock,ENF_.fabrica.cuesta);ambos('enfermeria','fabrica');const e=paso();return{ok:e.endsWith('nohay:2:falta:')&&!Object.keys(A.stock).length,e};`],
['los dos en el taller', `const A=bajo({x:TAL_.x,y:TAL_.y,z:TAL_.z}),i=TAL_.hace.findIndex(r=>r.id==='machete');Object.assign(A.stock,TAL_.hace[i].cuesta);ambos('taller','hace',i);const a=paso();for(const j of J)j.arm.g.pistol=Math.round(TAL_.dura.pistol*0.4);A.stock.pistol=1;ambos('taller','repara','pistol:pistol');const b=paso();return{ok:a==='saca:1:machete:1 nohay:2:falta:'&&b==='repara:1:: nohay:2:falta:'&&!A.stock.pistol,a,b};`],
['lo que no cabe o no alcanza a guardar vuelve, y su pantalla se corrige', `const A=bajo();const k=cicloKilos('scrap');A.stock.scrap=Math.floor(alijoTope(A)/k);const ve=()=>{misionesFoto(M(),A,W.bultos||[],null);const r=misionesVer(M(),J[0],W.suelo||sueloNuevo());return !!(r&&r.alijo);};ve();const quieto=ve();J[0].usos.push(['alijo','pon','scrap:3']);const a=paso(),va=ve();J[0].st.pm=false;J[0].usos.push(['alijo','pon','venda:2']);const b=paso(),vb=ve();return{ok:!quieto&&a==='sobra:1:scrap:3'&&va&&b==='sobra:1:venda:2'&&vb&&!A.stock.venda,quieto,a,va,b,vb};`],
];
for (const [n, f] of pasos) { let r; try { r = evaluar(`(() => {${f}})()`); } catch (e) { r = { ok: false, error: e.stack.slice(0, 300) }; } if (!r.ok) fallas++; console.log(`${r.ok ? '✔' : '✗'} refugio-dos.${n} ${JSON.stringify(r)}`); }
console.log(fallas ? `${fallas} fallaron` : 'refugio-dos OK');
process.exit(fallas ? 1 : 0);
