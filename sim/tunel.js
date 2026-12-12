// Túnel rápido de Cloudflare: da un enlace https público que llega al servidor de este PC, sin cuenta ni abrir puertos del router.
// Lo usa server.js con --tunel (npm run tunel). El enlace cambia cada vez y deja de servir al cerrar la ventana.
// CLOUDFLARED: ruta al programa, si no está en un lugar conocido (la usa tests/tunel.js para poner uno simulado).
const { spawn, spawnSync } = require('child_process');
const fs = require('fs'), path = require('path');

function buscar() {
  if (process.env.CLOUDFLARED) return process.env.CLOUDFLARED;
  // recién instalado, la ventana abierta todavía no lo conoce por su nombre: se mira también donde lo deja el instalador
  const sitios = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles].filter(Boolean).map(d => path.join(d, 'cloudflared', 'cloudflared.exe'));
  return sitios.find(f => fs.existsSync(f)) || (spawnSync('cloudflared', ['--version'], { windowsHide: true }).error ? null : 'cloudflared');
}
// enlace(url) avisa cuando ya se puede usar, y enlace(null) si el túnel se cae
function abrirTunel({ puerto, enlace, log = console.log }) {
  const exe = buscar();
  if (!exe) {
    log('\nFalta el programa cloudflared, que hace el túnel. Para instalarlo:\n\n  winget install --id Cloudflare.cloudflared\n\nDespués vuelve a ejecutar: npm run tunel\nMientras tanto la partida funciona en la red local, Hamachi y Tailscale.\n');
    return null;
  }
  const args = ['tunnel', '--no-autoupdate', '--url', `http://127.0.0.1:${puerto}`];
  const p = /\.js$/.test(exe) ? spawn(process.execPath, [exe, ...args]) : spawn(exe, args, { windowsHide: true });
  let url = null, listo = false, texto = '', cerrando = false;
  const leer = d => {
    if (listo) return;
    texto = (texto + d).slice(-8000);
    url = url || (texto.match(/https:\/\/(?!api\.)[a-z0-9-]+\.trycloudflare\.com/) || [])[0];
    if (url && /Registered tunnel connection/.test(texto)) { listo = true; enlace(url); } // antes de esto el enlace existe, pero no lleva a ninguna parte
  };
  p.stdout.on('data', leer); p.stderr.on('data', leer);
  p.on('error', e => log('No se pudo abrir el túnel: ' + e.message));
  p.on('exit', () => {
    if (cerrando) return;
    log(listo ? 'El túnel de Cloudflare se cerró. Para un enlace nuevo, cierra esta ventana y repite npm run tunel.'
      : /status 429/.test(texto) ? 'Cloudflare está recibiendo demasiados pedidos y no dio un enlace. Espera unos 10 minutos, cierra esta ventana y repite npm run tunel.\nMientras tanto la partida funciona en la red local, Hamachi y Tailscale.'
      : 'Cloudflare no dio un enlace. Esto dijo:\n' + texto.slice(-600));
    enlace(null);
  });
  const cerrar = () => { cerrando = true; p.kill(); };
  process.on('exit', cerrar);
  for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => process.exit(0));
  return { cerrar };
}
module.exports = { abrirTunel };
