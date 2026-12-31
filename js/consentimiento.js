/* Único JavaScript del sitio: aviso de cookies + Google Analytics 4 (Consent Mode v2).
   gtag.js NO se descarga hasta que la persona pulsa «Aceptar». */
(function () {
  'use strict';

  var ID_GA4 = '[[ID_GA4_G_XXXXXXXXXX]]';
  var CLAVE = 'vc-consentimiento';
  var CADUCIDAD = 1000 * 60 * 60 * 24 * 730; // 24 meses
  var aviso = document.getElementById('vc-aviso-cookies');
  var cargado = false;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied'
  });

  function leer() {
    try {
      var dato = JSON.parse(localStorage.getItem(CLAVE));
      return dato && Date.now() - dato.fecha < CADUCIDAD ? dato : null;
    } catch (e) { return null; }
  }

  function guardar(analitica) {
    try { localStorage.setItem(CLAVE, JSON.stringify({ analitica: analitica, fecha: Date.now() })); } catch (e) {}
  }

  function activar() {
    if (!/^G-[A-Z0-9]+$/.test(ID_GA4)) return; // sin ID real no se carga nada
    window['ga-disable-' + ID_GA4] = false;
    gtag('consent', 'update', { analytics_storage: 'granted' }); // la publicidad sigue denegada
    if (cargado) return;
    cargado = true;
    gtag('js', new Date());
    gtag('config', ID_GA4);
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID_GA4;
    document.head.appendChild(s);
  }

  function desactivar() {
    gtag('consent', 'update', { analytics_storage: 'denied' });
    window['ga-disable-' + ID_GA4] = true;
    var dominio = location.hostname.replace(/^www\./, '');
    document.cookie.split(';').forEach(function (c) {
      var nombre = c.split('=')[0].trim();
      if (nombre.indexOf('_ga') !== 0) return;
      ['', '; domain=' + dominio, '; domain=.' + dominio].forEach(function (d) {
        document.cookie = nombre + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
      });
    });
  }

  document.addEventListener('click', function (e) {
    var accion = e.target.closest('[data-vc-cookies]');
    if (accion) {
      var valor = accion.getAttribute('data-vc-cookies');
      if (valor === 'configurar') {
        aviso.hidden = false;
        aviso.focus();
        return;
      }
      guardar(valor === 'aceptar');
      aviso.hidden = true;
      if (valor === 'aceptar') activar(); else desactivar();
      return;
    }
    // Conversión: clic en un enlace tel:. Solo se mide si hay consentimiento.
    var llamada = e.target.closest('a[href^="tel:"]');
    if (llamada && cargado) gtag('event', 'clic_llamada', { ubicacion: llamada.getAttribute('data-vc-origen') || 'texto' });
  });

  var previo = leer();
  if (!previo) aviso.hidden = false;
  else if (previo.analitica) activar();
})();
