// Portada: máquina de escribir bajo el nombre y terminal del refugio. Solo la carga la portada
// (template-home.js), detrás de main.js.

// Máquina de escribir de la portada ([data-frases], de src/index.md): deja la primera frase un rato,
// la borra y escribe la siguiente, en bucle, a un ritmo algo irregular. Con reducción de movimiento,
// o con una sola frase, se queda la primera fija.
function maquinaDeEscribir() {
  var el = document.querySelector('[data-frases]');
  if (!el || document.documentElement.getAttribute('data-efectos') === 'off') return;
  var frases;
  try { frases = JSON.parse(el.getAttribute('data-frases')); } catch (e) { return; }
  if (!frases || frases.length < 2) return;
  var i = 0, n = frases[0].length, borrando = true;
  function paso() {
    if (borrando) {
      el.textContent = frases[i].slice(0, --n);
      if (n > 0) return setTimeout(paso, 30);
      borrando = false;
      i = (i + 1) % frases.length;
      return setTimeout(paso, 400);
    }
    el.textContent = frases[i].slice(0, ++n);
    if (n < frases[i].length) return setTimeout(paso, 50 + Math.random() * 80);
    borrando = true;
    setTimeout(paso, 2200);
  }
  setTimeout(paso, 2200);
}

// Terminal interactiva de la portada ([data-terminal]). Los datos (artículos, libros y temas) los deja
// el build en #datos-terminal; no hace ninguna llamada. «zombi» lanza la alerta del pie (alertaZombi).
function terminalDelRefugio() {
  var caja = document.querySelector('[data-terminal]');
  var fuente = document.getElementById('datos-terminal');
  if (!caja || !fuente) return;
  var datos;
  try { datos = JSON.parse(fuente.textContent); } catch (e) { return; }
  caja.hidden = false;
  var cuerpo = caja.querySelector('.terminal-cuerpo');
  var salida = caja.querySelector('.terminal-salida');
  var campo = caja.querySelector('input');
  var articulos = datos.a || [], libros = datos.l || [], temas = datos.temas || {};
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
  var ESTADO = { published: '<span class="ok">● publicado</span>', 'in-progress': '<span class="amb">◌ en preparación</span>', translation: '<span class="amb">◌ traducción en curso</span>' };
  var ordenes = {
    help: function () {
      linea('Órdenes disponibles:\n' +
        '  <b>whoami</b>        quién vive en este refugio\n' +
        '  <b>ls</b>            últimos artículos\n' +
        '  <b>open</b> &lt;n&gt;      abrir el artículo n de «ls»\n' +
        '  <b>grep</b> &lt;texto&gt;  buscar artículos\n' +
        '  <b>temas</b>         de qué escribo\n' +
        '  <b>libros</b>        la saga zombi\n' +
        '  <b>zombi</b>         …mejor no\n' +
        '  <b>clear</b>         limpiar la pantalla');
    },
    whoami: function () {
      linea('José Antonio Fuentes Santiago: desarrollador de software y escritor.\n' +
        'Escribe sobre programación, arquitectura e IA, y enseña a programar en mitad de un apocalipsis zombi.\n' +
        '→ ' + enlace('/about.html', 'sobre mí'));
    },
    ls: function () {
      articulos.slice(0, 6).forEach(function (a, i) {
        linea('<span class="amb">[' + (i + 1) + ']</span> ' + esc(a.f) + '  ' + enlace(a.u, a.t));
      });
      if (articulos.length > 6) linea('<span class="tenue">… y ' + (articulos.length - 6) + ' más. Usa «open 1» o «grep &lt;texto&gt;».</span>');
    },
    open: function (arg) {
      var a = articulos[(parseInt(arg, 10) || 1) - 1];
      if (!a || parseInt(arg, 10) > 6) return linea('open: elige un número de «ls» (1-6)', 'err');
      linea('Abriendo «' + esc(a.t) + '»…');
      setTimeout(function () { location.href = a.u; }, 400);
    },
    grep: function (arg) {
      if (!arg) return linea('uso: grep &lt;texto&gt;', 'err');
      var q = normalizar(arg);
      var r = articulos.filter(function (a) {
        return normalizar(a.t + ' ' + (a.c || []).map(function (c) { return temas[c] || c; }).join(' ')).indexOf(q) > -1;
      });
      if (!r.length) return linea('grep: «' + esc(arg) + '»: sin coincidencias', 'err');
      r.slice(0, 8).forEach(function (a) { linea('→ ' + esc(a.f) + '  ' + enlace(a.u, a.t)); });
      if (r.length > 8) linea('<span class="tenue">(' + (r.length - 8) + ' más: ' + enlace('/search.html?q=' + encodeURIComponent(arg), 'ver todos') + ')</span>');
    },
    temas: function () {
      var n = {};
      articulos.forEach(function (a) { (a.c || []).forEach(function (c) { n[c] = (n[c] || 0) + 1; }); });
      linea(Object.keys(n).filter(function (c) { return n[c] >= 2; })
        .sort(function (x, y) { return n[y] - n[x]; })
        .map(function (c) { return enlace('/articles/#tema-' + c, temas[c] || c) + ' <span class="tenue">' + n[c] + '</span>'; })
        .join('  ·  '));
    },
    libros: function () {
      libros.forEach(function (l, i) {
        linea('<span class="amb">[00' + (i + 1) + ']</span> ' + enlace(l.u, l.t) + '  ' + (ESTADO[l.s] || ''));
      });
      linea('→ ' + enlace('/books/', 'abrir el archivo'));
    },
    zombi: function () {
      linea('⚠ ALERTA: horda detectada en el perímetro norte.', 'err');
      linea('Cerrando compuertas… <span class="ok">ok</span>\nActivando generador… <span class="ok">ok</span>\nTodo en orden. Por ahora.', 'amb');
      if (window.alertaZombi) window.alertaZombi();
    },
    sudo: function () { linea('Buen intento. Aquí el único root es el que cultiva patatas en el invernadero.', 'err'); },
    clear: function () { salida.innerHTML = ''; },
  };
  ordenes.ayuda = ordenes.help;
  ordenes.cls = ordenes.clear;
  ordenes.zombie = ordenes.zombi;
  var visibles = ['help', 'whoami', 'ls', 'open', 'grep', 'temas', 'libros', 'zombi', 'clear'];

  campo.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter') {
      var valor = campo.value.trim();
      campo.value = '';
      linea('<span class="ps">jafs@refugio:~$</span> ' + esc(valor));
      if (valor) {
        historial.push(valor);
        h = historial.length;
        var partes = valor.split(/\s+/);
        var orden = partes.shift().toLowerCase();
        if (ordenes[orden]) ordenes[orden](partes.join(' '));
        else linea(esc(orden) + ': orden no encontrada. Escribe «help».', 'err');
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
  maquinaDeEscribir();
  terminalDelRefugio();
});
