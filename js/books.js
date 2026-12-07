// Generado desde jafs-web-generator/src/js/books.js: no editar aquí, el build lo sobrescribe.
// Terminal del refugio: visor de portada. La preferencia de idioma está en /js/lang.js.
(function () {
  // Visor de portada: el enlace abre el <dialog>; sin JS, el enlace lleva a la imagen grande.
  var ampliar = document.querySelector('[data-visor]');
  var visor = ampliar && document.getElementById(ampliar.getAttribute('data-visor'));
  if (visor && typeof visor.showModal === 'function') {
    ampliar.addEventListener('click', function (ev) { ev.preventDefault(); visor.showModal(); });
    visor.addEventListener('click', function (ev) { if (ev.target === visor) visor.close(); });
  }
})();
