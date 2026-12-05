document.addEventListener('DOMContentLoaded', function(){
  try{
    var links = document.querySelectorAll('nav a');
    links.forEach(function(a){
      if(location.pathname === a.getAttribute('href')) a.classList.add('active');
    });
  } catch(e) { /* no-op */ }

  if (window.hljs) {
    window.hljs.highlightAll();
  }

  visorDeImagenes();
  indiceDelArticulo();
  barrasDeCodigo();
  progresoDeLectura();
  filtroPorTema();
  maquinaDeEscribir();
  terminalDelRefugio();
});

// Máquina de escribir de la portada ([data-frases], de src/index.md): deja la primera frase un rato,
// la borra y escribe la siguiente, en bucle, a un ritmo algo irregular. Con reducción de movimiento,
// o con una sola frase, se queda la primera fija.
function maquinaDeEscribir() {
  var el = document.querySelector('[data-frases]');
  if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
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

// Filtro por tema del índice de artículos (scripts/build/topics.js): muestra solo las entradas del
// tema elegido, oculta los años que se quedan vacíos (en la lista y en el árbol) y deja el tema en la
// URL (#tema-ddd).
function filtroPorTema() {
  var grupo = document.querySelector('.temas');
  if (!grupo) return;
  var botones = Array.prototype.slice.call(grupo.querySelectorAll('.tema'));
  var entradas = Array.prototype.slice.call(document.querySelectorAll('.anio .entradas > li'));
  var anios = Array.prototype.slice.call(document.querySelectorAll('.anio'));
  var ramas = Array.prototype.slice.call(document.querySelectorAll('.arbol .anios li'));
  var en = (document.documentElement.getAttribute('lang') || 'es').indexOf('en') === 0;
  var plural = function (n) { return n + (en ? (n === 1 ? ' article' : ' articles') : (n === 1 ? ' artículo' : ' artículos')); };
  grupo.hidden = false;

  function elegir(tema, cambiarUrl) {
    botones.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-tema') === tema ? 'true' : 'false'); });
    entradas.forEach(function (li) {
      var temas = (li.getAttribute('data-temas') || '').split(' ');
      li.hidden = !!tema && temas.indexOf(tema) < 0;
    });
    anios.forEach(function (anio) {
      var visibles = anio.querySelectorAll('.entradas > li:not([hidden])').length;
      anio.hidden = visibles === 0;
      var cuenta = anio.querySelector('.anio-titulo span');
      if (cuenta) cuenta.textContent = plural(visibles);
      var rama = document.querySelector('.arbol .anios li[data-anio="' + anio.getAttribute('data-anio') + '"]');
      if (rama) {
        rama.hidden = visibles === 0;
        rama.querySelector('.n').textContent = visibles;
      }
    });
    // La última rama visible del árbol se dibuja con └──.
    var visiblesArbol = ramas.filter(function (r) { return !r.hidden; });
    ramas.forEach(function (r) { r.classList.toggle('ultimo', r === visiblesArbol[visiblesArbol.length - 1]); });
    if (cambiarUrl) {
      try { history.replaceState(null, '', tema ? '#tema-' + tema : location.pathname + location.search); } catch (e) { /* no-op */ }
    }
  }

  function desdeUrl() {
    var m = location.hash.match(/^#tema-([\w-]+)$/);
    var tema = m && botones.some(function (b) { return b.getAttribute('data-tema') === m[1]; }) ? m[1] : '';
    elegir(tema, false);
  }

  grupo.addEventListener('click', function (ev) {
    var b = ev.target.closest('.tema');
    if (!b) return;
    elegir(b.getAttribute('data-tema'), true);
    // En móvil el árbol es un desplegable encima de la lista: se cierra para ver el resultado.
    var desplegable = grupo.closest('details');
    if (desplegable && !window.matchMedia('(min-width: 1000px)').matches) desplegable.open = false;
  });
  window.addEventListener('hashchange', desdeUrl);
  desdeUrl();
}

// Barra de progreso de lectura, solo en los artículos: se llena desde que empieza el texto
// hasta que el final del artículo llega al pie de la pantalla. Con los minutos que pone el build
// (data-minutos), cuenta también lo que queda: en la cabecera del índice lateral si se ve, y si no
// en el botón de subir.
function progresoDeLectura() {
  var articulo = document.querySelector('.articulo');
  if (!articulo || !articulo.querySelector('.fecha-articulo')) return;
  var barra = document.createElement('div');
  barra.className = 'progreso-lectura';
  barra.setAttribute('aria-hidden', 'true');
  document.body.appendChild(barra);

  var minutos = Number(articulo.getAttribute('data-minutos')) || 0;
  var en = (document.documentElement.getAttribute('lang') || 'es').indexOf('en') === 0;
  var resumen = document.querySelector('.indice summary');
  var quedanIndice = null;
  if (resumen && minutos) {
    quedanIndice = document.createElement('span');
    quedanIndice.className = 'quedan';
    resumen.appendChild(quedanIndice);
  }
  var subir = document.querySelector('.subir');
  var indiceLateral = window.matchMedia('(min-width: 1000px)');

  function contar(p) {
    var quedan = p < 0.98 ? Math.max(1, Math.ceil(minutos * (1 - p))) : 0;
    var enIndice = !!quedanIndice && indiceLateral.matches;
    if (quedanIndice) quedanIndice.textContent = enIndice && quedan ? ' · ' + (en ? quedan + ' min left' : 'quedan ' + quedan + ' min') : '';
    if (subir) subir.textContent = !enIndice && quedan ? '[ ↑ ' + quedan + ' min ]' : '[ ↑ ]';
  }

  var pendiente = false;
  function medir() {
    pendiente = false;
    var caja = articulo.getBoundingClientRect();
    var recorrido = caja.height - window.innerHeight;
    var p = Math.min(1, Math.max(0, recorrido > 0 ? -caja.top / recorrido : 1));
    barra.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    if (minutos) contar(p);
  }
  function pedir() { if (!pendiente) { pendiente = true; requestAnimationFrame(medir); } }
  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', pedir);
  medir();
}

// Barra encima de cada bloque de código del artículo: el lenguaje a la izquierda y [ copiar ] a la
// derecha. Los diagramas Mermaid (<pre class="mermaid">, sin <code>) no la llevan.
function barrasDeCodigo() {
  var bloques = document.querySelectorAll('.articulo pre > code');
  if (!bloques.length) return;
  var en = (document.documentElement.getAttribute('lang') || 'es').indexOf('en') === 0;
  var t = en
    ? { copiar: '[ copy ]', copiado: '[ copied ]', error: '[ error ]', aria: 'Copy code' }
    : { copiar: '[ copiar ]', copiado: '[ copiado ]', error: '[ error ]', aria: 'Copiar el código' };
  var nombres = { vb: 'vb.net', cpp: 'c++', csharp: 'c#', js: 'javascript', ts: 'typescript', sh: 'bash' };

  function copiar(texto) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(texto);
    return new Promise(function (ok, mal) {
      var area = document.createElement('textarea');
      area.value = texto;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try { document.execCommand('copy') ? ok() : mal(); } catch (e) { mal(e); }
      area.remove();
    });
  }

  Array.prototype.forEach.call(bloques, function (code) {
    var pre = code.parentNode;
    var lenguaje = ((code.className.match(/language-([\w+#-]+)/) || [])[1] || '').toLowerCase();
    if (lenguaje === 'text' || lenguaje === 'plaintext') lenguaje = '';

    var caja = document.createElement('div');
    caja.className = 'codigo';
    var barra = document.createElement('div');
    barra.className = 'codigo-barra';
    var etiqueta = document.createElement('span');
    etiqueta.textContent = nombres[lenguaje] || lenguaje;
    var boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'enlace';
    boton.textContent = t.copiar;
    boton.setAttribute('aria-label', t.aria);
    barra.appendChild(etiqueta);
    barra.appendChild(boton);

    pre.parentNode.insertBefore(caja, pre);
    caja.appendChild(barra);
    caja.appendChild(pre);

    var espera;
    boton.addEventListener('click', function () {
      copiar(code.innerText).then(function () { boton.textContent = t.copiado; }, function () { boton.textContent = t.error; });
      clearTimeout(espera);
      espera = setTimeout(function () { boton.textContent = t.copiar; }, 2000);
    });
  });
}

// Índice del artículo (scripts/build/toc.js): en pantallas anchas se queda abierto junto al texto
// y marca la sección que se está leyendo; en las estrechas es un desplegable cerrado.
function indiceDelArticulo() {
  var indice = document.querySelector('.indice');
  if (!indice) return;
  var details = indice.querySelector('details');
  var ancho = window.matchMedia('(min-width: 1000px)');
  function ajustar() { details.open = ancho.matches; }
  ajustar();
  if (ancho.addEventListener) ancho.addEventListener('change', ajustar);

  // En móvil, al elegir una sección se cierra el desplegable.
  indice.addEventListener('click', function (ev) {
    if (ev.target.closest('a') && !ancho.matches) details.open = false;
  });

  if (!('IntersectionObserver' in window)) return;
  var enlaces = Array.prototype.slice.call(indice.querySelectorAll('a'));
  var titulos = enlaces.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); }).filter(Boolean);

  // La sección activa es el último título que ya ha pasado por la parte de arriba de la pantalla.
  function marcar() {
    var actual = null;
    for (var i = 0; i < titulos.length; i++) {
      if (titulos[i].offsetParent === null) continue;  // oculto (p. ej. un año vacío con el filtro)
      if (titulos[i].getBoundingClientRect().top <= 120) actual = titulos[i]; else break;
    }
    enlaces.forEach(function (a) {
      var activo = !!actual && a.getAttribute('href') === '#' + actual.id;
      a.classList.toggle('activo', activo);
      if (activo) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  var observador = new IntersectionObserver(marcar, { rootMargin: '-120px 0px 0px 0px', threshold: [0, 1] });
  titulos.forEach(function (t) { observador.observe(t); });
  marcar();
}

// Visor de imágenes de los artículos: clic en una imagen para verla en grande, con flechas para
// pasar a las demás. Usa el mismo <dialog class="visor"> que las portadas de los libros.
function visorDeImagenes() {
  var imagenes = Array.prototype.filter.call(document.querySelectorAll('.articulo img'), function (img) {
    // Si la imagen es un enlace, manda el enlace; en una tabla son iconos o sprites, no se amplían.
    return !img.closest('a, td, th');
  });
  var prueba = document.createElement('dialog');
  if (!imagenes.length || typeof prueba.showModal !== 'function') return;

  var en = (document.documentElement.getAttribute('lang') || 'es').indexOf('en') === 0;
  var t = en
    ? { visor: 'Image viewer', cerrar: '[ close ]', anterior: 'Previous image', siguiente: 'Next image', pista: 'Esc or click outside to close', pasar: '← → to browse · ' }
    : { visor: 'Visor de imágenes', cerrar: '[ cerrar ]', anterior: 'Imagen anterior', siguiente: 'Imagen siguiente', pista: 'Esc o clic fuera para cerrar', pasar: '← → para pasar · ' };
  var varias = imagenes.length > 1;

  var visor = document.createElement('dialog');
  visor.className = 'visor';
  visor.setAttribute('aria-label', t.visor);
  visor.innerHTML =
    '<form method="dialog" class="visor-marco">' +
      '<div class="cabecera-caja">' +
        '<p class="prompt"></p>' +
        '<div class="visor-mandos">' +
          (varias
            ? '<button class="enlace" type="button" data-paso="-1" aria-label="' + t.anterior + '">[ &lt; ]</button>' +
              '<button class="enlace" type="button" data-paso="1" aria-label="' + t.siguiente + '">[ &gt; ]</button>'
            : '') +
          '<button class="enlace" type="submit" autofocus>' + t.cerrar + '</button>' +
        '</div>' +
      '</div>' +
      '<img alt="">' +
      '<p class="visor-pie"></p>' +
      '<p class="pista">' + (varias ? t.pasar : '') + t.pista + '</p>' +
    '</form>';
  document.body.appendChild(visor);

  var grande = visor.querySelector('img');
  var prompt = visor.querySelector('.prompt');
  var pie = visor.querySelector('.visor-pie');
  var actual = 0;

  function mostrar(i) {
    actual = (i + imagenes.length) % imagenes.length;
    var img = imagenes[actual];
    grande.src = img.currentSrc || img.src;
    grande.alt = img.alt || '';
    pie.textContent = img.alt || '';
    prompt.textContent = 'view_image --n=' + (actual + 1) + '/' + imagenes.length;
  }

  function abrir(i) {
    mostrar(i);
    visor.showModal();
  }

  imagenes.forEach(function (img, i) {
    img.classList.add('ampliable');
    img.setAttribute('tabindex', '0');
    img.setAttribute('role', 'button');
    img.addEventListener('click', function () { abrir(i); });
    img.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); abrir(i); }
    });
  });

  visor.addEventListener('click', function (ev) {
    if (ev.target === visor) { visor.close(); return; }
    var paso = ev.target.closest && ev.target.closest('[data-paso]');
    if (paso) mostrar(actual + Number(paso.getAttribute('data-paso')));
  });

  visor.addEventListener('keydown', function (ev) {
    if (!varias) return;
    if (ev.key === 'ArrowLeft') { ev.preventDefault(); mostrar(actual - 1); }
    if (ev.key === 'ArrowRight') { ev.preventDefault(); mostrar(actual + 1); }
  });

  // En móvil, deslizar el dedo a los lados pasa de imagen.
  var inicio = null;
  visor.addEventListener('touchstart', function (ev) {
    inicio = ev.touches.length === 1 ? { x: ev.touches[0].clientX, y: ev.touches[0].clientY } : null;
  }, { passive: true });
  visor.addEventListener('touchend', function (ev) {
    if (!inicio || !varias) return;
    var dx = ev.changedTouches[0].clientX - inicio.x;
    var dy = ev.changedTouches[0].clientY - inicio.y;
    inicio = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) mostrar(actual + (dx < 0 ? 1 : -1));
  });

  // Al cerrar, el foco vuelve a la imagen que se está viendo, sin mover la página.
  visor.addEventListener('close', function () {
    try { imagenes[actual].focus({ preventScroll: true }); } catch (e) { /* no-op */ }
  });
}
