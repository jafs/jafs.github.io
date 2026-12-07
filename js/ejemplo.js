// Generado desde jafs-web-generator/src/js/ejemplo.js: no editar aquí, el build lo sobrescribe.
// Ejemplos ejecutables. Solo lo cargan los artículos que tienen alguno (lo añade el plugin
// scripts/plugins/ejemplo.js), detrás de main.js: así arranca después del resaltado de código.

// Ejemplos ejecutables de los artículos ([data-ejemplo], plugin scripts/plugins/ejemplo.js): pestañas
// con el código (editable), «run» con botón o escribiéndolo en su línea de órdenes, y una consola que
// recoge console.log/warn/error. El código corre en un iframe con sandbox (sin acceso a esta página)
// y solo cuando se pide.
function ejemplosEjecutables() {
  var cajas = document.querySelectorAll('[data-ejemplo]');
  if (!cajas.length) return;
  var en = (document.documentElement.getAttribute('lang') || 'es').indexOf('en') === 0;
  var t = en
    ? { sello: 'sandbox', run: '[ ▶ run ]', reset: '[ reset ]', orden: 'Command for the example', resultado: 'Result of the example',
        pista: 'Type <b>run</b> or press the button. You can edit the code; <b>reset</b> puts it back.',
        ayuda: 'commands: <b>run</b> runs the code · <b>reset</b> restores it · <b>clear</b> clears this console',
        restaurado: 'Code restored.', noEncontrada: ': command not found. Try «help».', ejecutando: 'running…' }
    : { sello: 'zona de pruebas', run: '[ ▶ run ]', reset: '[ reset ]', orden: 'Orden para el ejemplo', resultado: 'Resultado del ejemplo',
        pista: 'Escribe <b>run</b> o pulsa el botón. Puedes tocar el código; <b>reset</b> lo deja como estaba.',
        ayuda: 'órdenes: <b>run</b> ejecuta el código · <b>reset</b> lo restaura · <b>clear</b> limpia esta consola',
        restaurado: 'Código restaurado.', noEncontrada: ': orden no encontrada. Prueba «help».', ejecutando: 'ejecutando…' };
  var esc = function (s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); };
  var marcos = [];

  // Lo que se inyecta en el iframe antes del código: reenvía la consola, los errores y la altura.
  var PUENTE = '<script>(function(){' +
    'function enviar(tipo,args){try{parent.postMessage({ejemplo:1,tipo:tipo,texto:[].map.call(args,function(a){' +
    'if(typeof a==="string")return a;if(a instanceof Error)return a.name+": "+a.message;' +
    'try{return JSON.stringify(a)}catch(e){return String(a)}}).join(" ")},"*")}catch(e){}}' +
    '["log","info","warn","error"].forEach(function(m){var o=console[m];console[m]=function(){enviar(m,arguments);o.apply(console,arguments)}});' +
    'addEventListener("error",function(e){enviar("error",[e.message])});' +
    'addEventListener("unhandledrejection",function(e){enviar("error",[String(e.reason)])});' +
    'function alto(){parent.postMessage({ejemplo:1,alto:document.documentElement.scrollHeight},"*")}' +
    'addEventListener("load",function(){alto();if(window.ResizeObserver)new ResizeObserver(alto).observe(document.body)});' +
    '})();<\/script>';

  // Estilo base del resultado, para que se parezca a la web sin que cada ejemplo cargue con sus
  // fondos y colores. Va antes del CSS del ejemplo y con :where() (especificidad cero), así que
  // cualquier regla del ejemplo gana. Las variables se leen al ejecutar: siguen el tema y el tipo
  // de letra elegidos en [ aA ], y el ejemplo puede usarlas (var(--fosforo), var(--relleno)…).
  var VARIABLES = ['fondo', 'panel', 'relleno', 'fosforo', 'fosforo-vivo', 'fosforo-tenue', 'linea', 'linea-viva', 'ambar', 'alerta', 'mono'];
  function estiloBase() {
    var raiz = getComputedStyle(document.documentElement);
    var parrafo = document.querySelector('.articulo p');
    var letra = parrafo ? getComputedStyle(parrafo).fontFamily : 'var(--mono)';
    var vars = VARIABLES.map(function (v) { return '--' + v + ':' + raiz.getPropertyValue('--' + v).trim(); }).join(';');
    return '<style>:root{' + vars + ';color-scheme:' + (raiz.colorScheme || 'dark') + '}' +
      ':where(html){color:var(--fosforo);font-family:' + letra + ';font-size:15px;line-height:1.5;accent-color:var(--fosforo-vivo)}' +
      ':where(body){margin:12px;background:var(--panel)}' +
      ':where(a,b,strong,h1,h2,h3,h4,h5,h6,code,kbd){color:var(--fosforo-vivo)}' +
      ':where(code,kbd,pre,samp){font-family:var(--mono)}' +
      ':where(hr){border:0;border-top:1px solid var(--linea)}' +
      ':where(button,input,select,textarea){font:inherit;color:var(--fosforo-vivo);background:var(--fondo);border:1px solid var(--linea-viva);border-radius:3px;padding:3px 8px}' +
      ':where(button){background:var(--relleno);padding:4px 12px;cursor:pointer}' +
      ':where(button:hover){border-color:var(--fosforo);background:var(--linea)}' +
      ':where(input[type=checkbox],input[type=radio],input[type=range]){padding:0;border:0;background:none}' +
      '</style>';
  }

  window.addEventListener('message', function (ev) {
    var d = ev.data;
    if (!d || d.ejemplo !== 1) return;
    marcos.forEach(function (m) {
      if (m.marco && ev.source === m.marco.contentWindow) {
        if ('alto' in d) { if (d.alto) m.marco.style.height = Math.min(Math.max(d.alto, 60), 480) + 'px'; }
        else m.linea(esc(d.texto), d.tipo);
      }
    });
  });

  Array.prototype.forEach.call(cajas, function (caja) {
    var panes = Array.prototype.slice.call(caja.querySelectorAll('pre[data-tipo]'));
    var originales = panes.map(function (p) { return p.querySelector('code').innerHTML; });
    var barra = caja.querySelector('.ejemplo-barra');
    caja.classList.add('con-js');

    // Pestañas
    var pestanas = document.createElement('div');
    pestanas.className = 'ejemplo-pestanas';
    pestanas.setAttribute('role', 'tablist');
    function activar(i) {
      panes.forEach(function (p, j) {
        p.hidden = i !== j;
        pestanas.children[j].setAttribute('aria-selected', String(i === j));
      });
    }
    panes.forEach(function (p, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.textContent = p.getAttribute('data-tipo');
      b.addEventListener('click', function () { activar(i); });
      pestanas.appendChild(b);
      var code = p.querySelector('code');
      code.setAttribute('contenteditable', 'plaintext-only');
      code.setAttribute('spellcheck', 'false');
    });
    var inicial = panes.findIndex(function (p) { return p.hasAttribute('data-activo'); });
    activar(inicial < 0 ? 0 : inicial);

    var botonRun = document.createElement('button');
    botonRun.type = 'button';
    botonRun.className = 'enlace ejemplo-run';
    botonRun.textContent = t.run;
    var botonReset = document.createElement('button');
    botonReset.type = 'button';
    botonReset.className = 'enlace';
    botonReset.textContent = t.reset;
    var acciones = document.createElement('span');
    acciones.className = 'ejemplo-acciones';
    acciones.appendChild(botonReset);
    acciones.appendChild(botonRun);
    barra.appendChild(acciones);
    var sello = document.createElement('span');
    sello.className = 'ejemplo-sello';
    sello.textContent = t.sello;
    var nombre = barra.querySelector('.ejemplo-nombre');
    if (nombre) nombre.parentNode.insertBefore(sello, nombre);
    barra.insertAdjacentElement('afterend', pestanas);

    // Consola y resultado
    var consola = document.createElement('div');
    consola.className = 'ejemplo-consola';
    consola.innerHTML = '<div class="ejemplo-resultado" hidden></div><div class="ejemplo-salida" aria-live="polite"><p class="tenue">' + t.pista + '</p></div>' +
      '<label class="ejemplo-linea"><span class="ps">jafs@refugio:~$</span><input type="text" aria-label="' + t.orden + '" autocomplete="off" spellcheck="false" autocapitalize="off" enterkeyhint="send"></label>';
    caja.appendChild(consola);
    var salida = consola.querySelector('.ejemplo-salida');
    var resultado = consola.querySelector('.ejemplo-resultado');
    var campo = consola.querySelector('input');
    var estado = { marco: null, linea: function (html, clase) {
      var p = document.createElement('p');
      if (clase) p.className = clase;
      p.innerHTML = html;
      salida.appendChild(p);
      salida.scrollTop = salida.scrollHeight;
    } };
    marcos.push(estado);

    function codigo(tipo) {
      var p = panes.filter(function (x) { return x.getAttribute('data-tipo') === tipo; })[0];
      return p ? p.querySelector('code').innerText : '';
    }
    function ejecutar() {
      estado.linea(t.ejecutando, 'tenue');
      var js = codigo('js').replace(/<\/script/gi, '<\\/script');
      var doc = '<!doctype html><html><head><meta charset="utf-8">' + PUENTE + estiloBase() + '<style>' + codigo('css') + '</style></head><body>' +
        codigo('html') + '<script>' + js + '<\/script></body></html>';
      if (estado.marco) estado.marco.remove();
      var marco = document.createElement('iframe');
      marco.setAttribute('sandbox', 'allow-scripts');
      marco.setAttribute('title', t.resultado);
      marco.srcdoc = doc;
      estado.marco = marco;
      resultado.hidden = false;
      resultado.appendChild(marco);
    }
    function restaurar() {
      panes.forEach(function (p, i) { p.querySelector('code').innerHTML = originales[i]; });
      estado.linea(t.restaurado, 'tenue');
    }
    var ordenes = {
      run: ejecutar,
      reset: restaurar,
      clear: function () { salida.innerHTML = ''; },
      help: function () { estado.linea(t.ayuda); },
    };
    botonRun.addEventListener('click', ejecutar);
    botonReset.addEventListener('click', restaurar);
    campo.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter') return;
      var valor = campo.value.trim();
      campo.value = '';
      estado.linea('<span class="ps">jafs@refugio:~$</span> ' + esc(valor));
      if (!valor) return;
      var orden = valor.split(/\s+/)[0].toLowerCase();
      if (ordenes[orden]) ordenes[orden]();
      else estado.linea(esc(orden) + t.noEncontrada, 'error');
    });
  });
}

document.addEventListener('DOMContentLoaded', ejemplosEjecutables);
