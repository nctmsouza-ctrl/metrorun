// Registro de fallas: lo que se cayó jugando, en el servidor o en el navegador de cualquiera de los que juegan, queda en fallas.log (no va al repositorio).
// La misma falla se anota la 1.ª vez, la 10.ª, la 100.ª…: una que se repite en cada paso no llena el disco. Sin nombres ni direcciones de nadie.
const fs = require('fs'), path = require('path');
const { escenaChica } = require('./cargar-mundo');
const TOPE = 1e6, POR_MINUTO = 60, DISTINTAS = 500;
const limpio = (s, n) => String(s ?? '').replace(/[\x00-\x1f\x7f]+/g, ' ').slice(0, n);
const redonda = n => /^10*$/.test(String(n));

// estricto (las pruebas con la escena chica): la falla no se perdona, para que la prueba la vea
function crearRegistro({ archivo = process.env.FALLAS_LOG || path.join(__dirname, '..', 'fallas.log'), log = console.error, estricto = escenaChica() !== undefined } = {}) {
  // cada origen con su cupo: lo que manden desde afuera no tapa las del servidor. Cada hora se empieza a contar de nuevo
  const nuevoCupo = () => ({ veces: new Map(), hora: 0, minuto: 0, van: 0 }), CUPO = { servidor: nuevoCupo(), navegador: nuevoCupo() };
  function anota(origen, que, detalle = '') {
    const C = CUPO[origen === 'navegador' ? 'navegador' : 'servidor'], hora = Math.floor(Date.now() / 3600e3); if (hora !== C.hora) { C.hora = hora; C.veces.clear(); }
    const veces = C.veces, linea = `${limpio(origen, 80)} · ${limpio(que, 400)}`, n = (veces.get(linea) || 0) + 1;
    if (n === 1 && veces.size >= DISTINTAS) return false;
    veces.set(linea, n);
    if (!redonda(n)) return false;
    const m = Math.floor(Date.now() / 60000); if (m !== C.minuto) { C.minuto = m; C.van = 0; }
    if (++C.van > POR_MINUTO) return false;
    const texto = `${new Date().toISOString()} ${n > 1 ? `[${n} veces] ` : ''}${linea}${detalle ? ' · ' + limpio(detalle, 1200) : ''}\n`;
    try { if (fs.existsSync(archivo) && fs.statSync(archivo).size > TOPE) fs.renameSync(archivo, archivo + '.anterior'); fs.appendFileSync(archivo, texto); } catch (e) { log('No se pudo escribir ' + archivo + ': ' + e.message); }
    if (n === 1) log('Falla: ' + linea);
    return true;
  }
  const error = (origen, e) => anota(origen, e && e.message || e, e && e.stack ? String(e.stack).split('\n').slice(1, 6).map(s => s.trim()).join(' < ') : '');
  // corre una parte del juego: si se cae, queda anotada y el resto sigue
  const cuida = (origen, f) => { try { return f(); } catch (e) { error(origen, e); if (estricto) throw e; } };
  // lo que avisa un navegador (js/core/fallas.js): texto de afuera, así que solo se guarda recortado
  function deNavegador(m) {
    if (!m || typeof m !== 'object' || typeof m.que !== 'string' || !m.que) return false;
    return anota('navegador', m.que, [m.donde, m.lugar, m.tarjeta].filter(s => typeof s === 'string' && s).map(s => limpio(s, 600)).join(' · '));
  }
  return { anota, error, cuida, deNavegador, archivo };
}
module.exports = { crearRegistro };
