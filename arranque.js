// Elige la versión según el navegador. Este archivo tiene que entenderlo cualquiera.
(function () {
  var u = navigator.userAgent, tv = /Web0S|webOS|SMART-TV|SmartTV|Tizen|BRAVIA|AFT[A-Z]|CrKey|HbbTV|NetCast/i.test(u), nuevo = false;
  try { nuevo = !!(window.CSS && CSS.supports && CSS.supports('container-type', 'size') && CSS.supports('selector(:has(a))') && [].findLast && window.CompressionStream); } catch (e) { nuevo = false; }
  var pide = /[#&](jugador|director|reserva)/.test(location.hash), tele = !nuevo || (tv && !pide), v = tele ? 'tele' : 'app';
  var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = v + '.css'; document.head.appendChild(l);
  var r = document.getElementById('raiz');
  window.addEventListener('error', function (e) { if (r && !r.firstChild) { r.style.cssText = 'color:#fff;font:24px sans-serif;padding:40px'; r.textContent = 'No se ha podido abrir en este navegador. ' + (e.message || '') + ' · ' + u; } });
  var s = document.createElement('script'); if (!tele) s.type = 'module'; s.src = v + '.js'; document.body.appendChild(s);
})();
