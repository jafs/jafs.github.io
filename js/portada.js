// Generado desde jafs-web-generator/src/js/portada.js: no editar aquí, el build lo sobrescribe.
// Portada: teletipo de temas y terminal del refugio. Solo la carga la portada
// (template-home.js), detrás de main.js.

// Terminal interactiva de la portada ([data-terminal]). Los datos (artículos, libros, temas y rutas del
// idioma) los deja el build en #datos-terminal; no hace ninguna llamada. «zombi» lanza la alerta del pie
// (alertaZombi). Los textos salen del idioma de la página (<html lang>): portada española o inglesa.
var TEXTOS_TERMINAL = {
  es: {
    ayuda: 'Órdenes disponibles:\n' +
      '  <b>whoami</b>        quién vive en este refugio\n' +
      '  <b>ls</b>            últimos artículos\n' +
      '  <b>open</b> &lt;n&gt;      abrir el artículo n de «ls»\n' +
      '  <b>grep</b> &lt;texto&gt;  buscar artículos\n' +
      '  <b>temas</b>         de qué escribo\n' +
      '  <b>libros</b>        la saga zombi\n' +
      '  <b>zombi</b>         …mejor no\n' +
      '  <b>clear</b>         limpiar la pantalla',
    whoami: 'José Antonio Fuentes Santiago: desarrollador de software y escritor.\n' +
      'Escribe sobre programación, arquitectura e IA, y enseña a programar en mitad de un apocalipsis zombi.',
    sobre: 'sobre mí',
    mas: function (n) { return '… y ' + n + ' más. Usa «open 1» o «grep &lt;texto&gt;».'; },
    openError: 'open: elige un número de «ls» (1-6)',
    abriendo: function (t) { return 'Abriendo «' + t + '»…'; },
    grepUso: 'uso: grep &lt;texto&gt;',
    sinCoincidencias: function (q) { return 'grep: «' + q + '»: sin coincidencias'; },
    masResultados: function (n, enlace) { return '(' + n + ' más: ' + enlace + ')'; },
    verTodos: 'ver todos',
    abrirArchivo: 'abrir el archivo',
    estados: { published: '<span class="ok">● publicado</span>', 'in-progress': '<span class="amb">◌ en preparación</span>', translation: '<span class="amb">◌ traducción en curso</span>' },
    alerta: '⚠ ALERTA: horda detectada en el perímetro norte.',
    alertaOk: 'Cerrando compuertas… <span class="ok">ok</span>\nActivando generador… <span class="ok">ok</span>\nTodo en orden. Por ahora.',
    sudo: 'Buen intento. Aquí el único root es el que cultiva patatas en el invernadero.',
    noEncontrada: function (o) { return o + ': orden no encontrada. Escribe «help».'; },
    visibles: ['help', 'whoami', 'ls', 'open', 'grep', 'temas', 'libros', 'zombi', 'clear'],
  },
  en: {
    ayuda: 'Available commands:\n' +
      '  <b>whoami</b>        who lives in this shelter\n' +
      '  <b>ls</b>            latest articles\n' +
      '  <b>open</b> &lt;n&gt;      open article n from “ls”\n' +
      '  <b>grep</b> &lt;text&gt;   search articles\n' +
      '  <b>topics</b>        what I write about\n' +
      '  <b>books</b>         the zombie series\n' +
      '  <b>zombie</b>        …better not\n' +
      '  <b>clear</b>         clear the screen',
    whoami: 'José Antonio Fuentes Santiago: software developer and writer.\n' +
      'Writes about programming, architecture, and AI, and teaches people to code in the middle of a zombie apocalypse.',
    sobre: 'about me',
    mas: function (n) { return '… and ' + n + ' more. Try “open 1” or “grep &lt;text&gt;”.'; },
    openError: 'open: pick a number from “ls” (1-6)',
    abriendo: function (t) { return 'Opening “' + t + '”…'; },
    grepUso: 'usage: grep &lt;text&gt;',
    sinCoincidencias: function (q) { return 'grep: “' + q + '”: no matches'; },
    masResultados: function (n, enlace) { return '(' + n + ' more: ' + enlace + ')'; },
    verTodos: 'see all',
    abrirArchivo: 'open the archive',
    estados: { published: '<span class="ok">● published</span>', 'in-progress': '<span class="amb">◌ in the works</span>', translation: '<span class="amb">◌ translation in progress</span>' },
    alerta: '⚠ ALERT: horde detected at the north perimeter.',
    alertaOk: 'Sealing gates… <span class="ok">ok</span>\nStarting generator… <span class="ok">ok</span>\nAll clear. For now.',
    sudo: 'Nice try. The only root around here is the one growing potatoes in the greenhouse.',
    noEncontrada: function (o) { return o + ': command not found. Type “help”.'; },
    visibles: ['help', 'whoami', 'ls', 'open', 'grep', 'topics', 'books', 'zombie', 'clear'],
  },
};

function terminalDelRefugio() {
  var caja = document.querySelector('[data-terminal]');
  var fuente = document.getElementById('datos-terminal');
  if (!caja || !fuente) return;
  var datos;
  try { datos = JSON.parse(fuente.textContent); } catch (e) { return; }
  caja.hidden = false;
  var tx = TEXTOS_TERMINAL[(document.documentElement.getAttribute('lang') || 'es').indexOf('en') === 0 ? 'en' : 'es'];
  var cuerpo = caja.querySelector('.terminal-cuerpo');
  var salida = caja.querySelector('.terminal-salida');
  var campo = caja.querySelector('input');
  var ps = (caja.querySelector('.ps') || {}).textContent || '$';
  var articulos = datos.a || [], libros = datos.l || [], temas = datos.temas || {};
  var rutas = datos.rutas || { articulos: '/articles/', libros: '/books/', sobre: '/about.html', buscar: '/search.html' };
  var historial = [], h = 0;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var normalizar = function (s) { return String(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(); };
  var enlace = function (url, texto) { return '<a href="' + esc(url) + '">' + esc(texto) + '</a>'; };
  function linea(html, clase) {
    var p = document.createElement('p');
    if (clase) p.className = clase;
    p.innerHTML = html;
    salida.appendChild(p);
  }
  var ordenes = {
    help: function () { linea(tx.ayuda); },
    whoami: function () { linea(tx.whoami + '\n→ ' + enlace(rutas.sobre, tx.sobre)); },
    ls: function () {
      articulos.slice(0, 6).forEach(function (a, i) {
        linea('<span class="amb">[' + (i + 1) + ']</span> ' + esc(a.f) + '  ' + enlace(a.u, a.t));
      });
      if (articulos.length > 6) linea('<span class="tenue">' + tx.mas(articulos.length - 6) + '</span>');
    },
    open: function (arg) {
      var a = articulos[(parseInt(arg, 10) || 1) - 1];
      if (!a || parseInt(arg, 10) > 6) return linea(tx.openError, 'err');
      linea(tx.abriendo(esc(a.t)));
      setTimeout(function () { location.href = a.u; }, 400);
    },
    grep: function (arg) {
      if (!arg) return linea(tx.grepUso, 'err');
      var q = normalizar(arg);
      var r = articulos.filter(function (a) {
        return normalizar(a.t + ' ' + (a.c || []).map(function (c) { return temas[c] || c; }).join(' ')).indexOf(q) > -1;
      });
      if (!r.length) return linea(tx.sinCoincidencias(esc(arg)), 'err');
      r.slice(0, 8).forEach(function (a) { linea('→ ' + esc(a.f) + '  ' + enlace(a.u, a.t)); });
      // Más de 8: al buscador (solo en español); en inglés, al índice de artículos.
      var todos = rutas.buscar ? rutas.buscar + '?q=' + encodeURIComponent(arg) : rutas.articulos;
      if (r.length > 8) linea('<span class="tenue">' + tx.masResultados(r.length - 8, enlace(todos, tx.verTodos)) + '</span>');
    },
    temas: function () {
      var n = {};
      articulos.forEach(function (a) { (a.c || []).forEach(function (c) { n[c] = (n[c] || 0) + 1; }); });
      linea(Object.keys(n).filter(function (c) { return n[c] >= 2; })
        .sort(function (x, y) { return n[y] - n[x]; })
        .map(function (c) { return enlace(rutas.articulos + '#tema-' + c, temas[c] || c) + ' <span class="tenue">' + n[c] + '</span>'; })
        .join('  ·  '));
    },
    libros: function () {
      libros.forEach(function (l, i) {
        linea('<span class="amb">[00' + (i + 1) + ']</span> ' + enlace(l.u, l.t) + '  ' + (tx.estados[l.s] || ''));
      });
      linea('→ ' + enlace(rutas.libros, tx.abrirArchivo));
    },
    zombi: function () {
      linea(tx.alerta, 'err');
      linea(tx.alertaOk, 'amb');
      if (window.alertaZombi) window.alertaZombi();
    },
    sudo: function () { linea(tx.sudo, 'err'); },
    clear: function () { salida.innerHTML = ''; },
  };
  // Las órdenes valen en los dos idiomas, se enseñen o no en la ayuda.
  ordenes.ayuda = ordenes.help;
  ordenes.cls = ordenes.clear;
  ordenes.zombie = ordenes.zombi;
  ordenes.topics = ordenes.temas;
  ordenes.books = ordenes.libros;
  var visibles = tx.visibles;

  campo.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter') {
      var valor = campo.value.trim();
      campo.value = '';
      linea('<span class="ps">' + esc(ps) + '</span> ' + esc(valor));
      if (valor) {
        historial.push(valor);
        h = historial.length;
        var partes = valor.split(/\s+/);
        var orden = partes.shift().toLowerCase();
        if (ordenes[orden]) ordenes[orden](partes.join(' '));
        else linea(tx.noEncontrada(esc(orden)), 'err');
      }
      cuerpo.scrollTop = cuerpo.scrollHeight;
    } else if (ev.key === 'ArrowUp' && historial.length) {
      ev.preventDefault();
      h = Math.max(0, h - 1);
      campo.value = historial[h];
    } else if (ev.key === 'ArrowDown' && historial.length) {
      ev.preventDefault();
      h = Math.min(historial.length, h + 1);
      campo.value = historial[h] || '';
    } else if (ev.key === 'Tab' && campo.value && campo.value.indexOf(' ') < 0) {
      var opciones = visibles.filter(function (k) { return k.indexOf(campo.value.toLowerCase()) === 0; });
      if (opciones.length === 1) { ev.preventDefault(); campo.value = opciones[0] + ' '; }
    }
  });
  // Un clic en la pantalla (que no sea un enlace ni una selección) lleva al campo.
  cuerpo.addEventListener('click', function (ev) {
    if (!ev.target.closest('a') && !String(window.getSelection())) campo.focus({ preventScroll: true });
  });
}

// Teletipo de temas: duplica la lista (copia oculta y sin foco) para que la cinta dé la vuelta sin saltos.
// Con efectos apagados no arranca; si se apagan después, el CSS lo vuelve a dejar quieto.
function teletipo() {
  const caja = document.querySelector('[data-teletipo]');
  if (!caja || document.documentElement.getAttribute('data-efectos') === 'off') return;
  const cinta = caja.querySelector('.teletipo-cinta');
  const pista = cinta.querySelector('.teletipo-pista');
  const copia = pista.cloneNode(true);
  copia.setAttribute('aria-hidden', 'true');
  copia.querySelectorAll('a').forEach(a => a.setAttribute('tabindex', '-1'));
  cinta.appendChild(copia);
  caja.classList.add('en-marcha');
  // Velocidad constante sea cual sea el número de temas: unos 30 px por segundo.
  cinta.style.setProperty('--duracion', Math.max(20, Math.round(pista.offsetWidth / 30)) + 's');
}

document.addEventListener('DOMContentLoaded', function () {
  teletipo();
  terminalDelRefugio();
});
