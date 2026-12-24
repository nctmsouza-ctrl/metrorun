# Tester con Claude

`node tools/tester/tester.js` juega 20 minutos y deja el informe en `tests/out/tester/<fecha>/` (fuera de git). Una vez: `npm i` en esta carpeta y la clave en `METRO_TESTER_KEY` (variable de Windows; nunca en el repo). Con `--seco` recorre sin gastar. Opciones, al inicio de `tester.js`.

`mesa.js` (con `pies.js` y `nav.js`): jugar una partida entera sin tarjeta de video ni clave, con fotos. Cómo se usa, arriba del archivo.

`catalina.js`: guion listo para `mesa.js` que camina la primera salida hasta Catalina. Con `window.MANO=NOVATO` el bot juega como alguien que recién empieza (demora en ver, gira a su ritmo, erra): así se mide el peligro. Sin eso apunta perfecto y todo parece fácil.
