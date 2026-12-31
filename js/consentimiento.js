/* Único JavaScript del sitio: aviso de cookies + Google Tag Manager (Consent Mode v2).
   El contenedor NO se descarga hasta que la persona pulsa «Aceptar».
   Al editar este archivo, sube ?v= en los HTML. */
(function () {
  'use strict';

  var ID_GTM = 'GTM-TZN7RP75';
  var ID_GA4 = 'G-S57H9PPH2Q'; // propiedad que activa el contenedor; solo se usa para apagarla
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
    gtag('consent', 'update', { analytics_storage: 'granted' }); // la publicidad sigue denegada
    if (cargado) return;
    cargado = true;
    gtag('js', new Date());
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + ID_GTM;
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
    if (cargado) location.reload(); // descarga de memoria el contenedor ya activo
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
