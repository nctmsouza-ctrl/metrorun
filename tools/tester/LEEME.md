# Tester con Claude

`node tools/tester/tester.js` juega 20 minutos y deja el informe en `tests/out/tester/<fecha>/` (fuera de git). Una vez: `npm i` en esta carpeta y la clave en `METRO_TESTER_KEY` (variable de Windows; nunca en el repo). Con `--seco` recorre sin gastar. Opciones, al inicio de `tester.js`.

`mesa.js` (con `pies.js` y `nav.js`): jugar una partida entera sin tarjeta de video ni clave, con fotos. Cómo se usa, arriba del archivo.

`catalina.js`: guion listo para `mesa.js` que camina la primera salida hasta Catalina. Con `window.MANO=NOVATO` el bot juega como alguien que recién empieza (demora en ver, gira a su ritmo, erra): así se mide el peligro. Sin eso apunta perfecto y todo parece fácil.

`hora.js` (con `escala.js`, `pies.js`, `nav.js` y `hora-pagina.js`): la primera hora entera, de la intro a la torre con luz, contra el servidor de verdad, solo o de a dos, con el reloj tres veces más rápido. `CHROMIUM=<ruta> node tools/tester/hora.js --veces 10 --jugadores 2 --dir <carpeta>`. Juega solo con teclas y manos de novato; morir no es falla, trabarse sí. Unos 8 a 14 minutos por pasada; una a la vez, porque con la máquina cargada el bot juega peor.

`jefes.js`: cuántos segundos aguanta cada jefe con cada arma, solo y de a dos, con las reglas de verdad y sin navegador. No juega: mide solo el lado del daño.
