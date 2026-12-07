// Generado desde jafs-web-generator/src/js/lector.js: no editar aquí, el build lo sobrescribe.
// Lector en voz alta de los artículos («say articulo.txt»): lee el texto con las voces del dispositivo
// (Web Speech API, speechSynthesis), sin servidor. Lo cargan solo los artículos (template-post.js).
//   > say articulo.txt
//   [ ▶ escuchar ]  ▓▓▓▓░░░░░░  § 3/42  [ 1× ]  [ ■ ]  voz: [ Elvira ▾ ]
// Lee títulos, párrafos, listas, citas y cajas (diciendo su título). No lee código, ejemplos ejecutables,
// tablas, imágenes, índice, caja del libro, avisos ni anterior/siguiente. Va párrafo a párrafo (y los
// largos, por frases), porque algunas voces se cortan con textos largos, y resalta lo que está leyendo.
// Con la lectura en marcha o en pausa, al pasar el ratón por un párrafo sale un altavoz en el margen que
// salta a leer desde ahí (solo con ratón: en táctil está la barra).
// Sin speechSynthesis o sin ninguna voz del idioma de la página, no aparece.
(function () {
  'use strict';
  if (!('speechSynthesis' in window) || !window.SpeechSynthesisUtterance) return;
  const articulo = document.querySelector('.articulo');
  const fecha = articulo && articulo.querySelector('.fecha-articulo');
  if (!fecha) return;

  const lang = (document.documentElement.lang || 'es').slice(0, 2) === 'en' ? 'en' : 'es';
  const TEXTOS = {
    es: {
      prompt: 'say articulo.txt', escuchar: '[ ▶ escuchar ]', seguir: '[ ▶ seguir ]', pausa: '[ ❚❚ pausa ]',
      parar: 'Parar', velocidad: 'Velocidad de lectura', voz: 'voz', barra: 'Progreso de la lectura',
      parrafo: (n, t) => `párrafo ${n} de ${t}`, aqui: 'Leer desde aquí',
      pista: 'Lo lee la voz de tu dispositivo, así que puede sonar algo robótica.',
    },
    en: {
      prompt: 'say article.txt', escuchar: '[ ▶ listen ]', seguir: '[ ▶ resume ]', pausa: '[ ❚❚ pause ]',
      parar: 'Stop', velocidad: 'Reading speed', voz: 'voice', barra: 'Reading progress',
      parrafo: (n, t) => `paragraph ${n} of ${t}`, aqui: 'Read from here',
      pista: 'It uses your device’s voice, so it may sound a bit robotic.',
    },
  };
  const t = TEXTOS[lang];
  const VELOCIDADES = [1, 1.25, 1.5, 0.8];
  const CLAVE = 'lector';
  const sintetizador = window.speechSynthesis;

  // ---- Qué se lee ----------------------------------------------------------------------------------
  const NO_LEER = 'pre, table, figure, .ejemplo, .indice, .vecinos, .caja-libro, .aviso-idioma, .aviso-traduccion, .fecha-articulo, .lector, script, style';
  const CAJA = 'div.rounded-md';

  // Texto visible de un elemento, sin anclas «##», iconos ni listas anidadas (se leen aparte).
  function texto(el, sinListas) {
    const copia = el.cloneNode(true);
    copia.querySelectorAll('.ancla, svg, sup, ' + (sinListas ? 'ul, ol, ' : '') + NO_LEER).forEach(n => n.remove());
    return copia.textContent.replace(/\s+/g, ' ').trim();
  }
  // «NOTA EN LA CABAÑA» → «Nota en la cabaña.» (algunas voces deletrean las mayúsculas).
  function frase(s) {
    if (s && s === s.toUpperCase() && /\p{L}/u.test(s)) s = s.charAt(0) + s.slice(1).toLowerCase();
    return s && !/[.:!?…]$/.test(s) ? s + '.' : s;
  }

  const bloques = [];
  articulo.querySelectorAll('h1, h2, h3, h4, p, li, blockquote, cite, ' + CAJA).forEach(el => {
    if (el.closest(NO_LEER) || el.classList.contains('caja-libro')) return;
    let s = '';
    const tag = el.tagName;
    if (el.matches(CAJA)) {
      // Caja de una línea: el título es el <strong> suelto del principio (el cuerpo va en sus <p>).
      const titulo = Array.prototype.find.call(el.children, c => c.tagName === 'STRONG');
      s = titulo ? frase(titulo.textContent.trim()) : '';
    } else if (tag === 'LI') {
      if (el.querySelector(':scope > p')) return;
      s = texto(el, true);
    } else if (tag === 'BLOCKQUOTE') {
      if (el.querySelector('p')) return;
      s = texto(el);
    } else {
      s = texto(el);
      if (/^H\d$/.test(tag) || (el.children.length === 1 && el.firstElementChild.tagName === 'STRONG' && s === el.firstElementChild.textContent.trim())) s = frase(s);
    }
    if (s) bloques.push({ el, s });
  });
  if (!bloques.length) return;

  // Trozos de unas 220 letras como mucho, cortando por frases.
  function trocear(s) {
    const frases = s.match(/[^.!?…]+[.!?…]+["»”)]*\s*|[^.!?…]+$/g) || [s];
    const trozos = [];
    let actual = '';
    frases.forEach(f => {
      if ((actual + f).length > 220 && actual) { trozos.push(actual.trim()); actual = ''; }
      actual += f;
    });
    if (actual.trim()) trozos.push(actual.trim());
    return trozos;
  }

  // ---- Preferencias y voces --------------------------------------------------------------------------
  let prefs = {};
  try { prefs = JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { /* sin memoria */ }
  function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(prefs)); } catch (e) { /* nada */ } }
  let velocidad = VELOCIDADES.indexOf(prefs.velocidad) >= 0 ? prefs.velocidad : 1;

  let voces = [];
  function cargarVoces() {
    const prefijo = lang === 'en' ? 'en' : 'es';
    const preferida = lang === 'en' ? 'en-us' : 'es-es';
    voces = sintetizador.getVoices().filter(v => (v.lang || '').toLowerCase().replace('_', '-').indexOf(prefijo) === 0);
    // Primero las del país de la web (es-ES, en-US), después las demás.
    voces.sort((a, b) => (b.lang.toLowerCase().replace('_', '-') === preferida) - (a.lang.toLowerCase().replace('_', '-') === preferida));
    return voces.length > 0;
  }
  function vozElegida() {
    return voces.find(v => v.voiceURI === prefs[lang]) || voces[0] || null;
  }

  // ---- Interfaz -------------------------------------------------------------------------------------
  let caja, play, barra, lleno, cuenta, botonVelocidad, parar, selector;
  function montar() {
    caja = document.createElement('div');
    caja.className = 'reproductor lector not-prose';
    caja.innerHTML =
      `<p class="prompt">${t.prompt}</p>` +
      '<div class="reproductor-controles">' +
      `<button type="button" class="reproductor-play lector-play" title="${t.pista}"></button>` +
      `<div class="reproductor-barra" role="slider" tabindex="0" aria-label="${t.barra}" aria-valuemin="1" aria-valuemax="${bloques.length}"><div class="reproductor-lleno"></div></div>` +
      '<span class="reproductor-tiempo"></span>' +
      `<button type="button" class="reproductor-velocidad" aria-label="${t.velocidad}"></button>` +
      `<button type="button" class="lector-parar" aria-label="${t.parar}" title="${t.parar}" hidden>[ ■ ]</button>` +
      '</div>';
    fecha.after(caja);
    play = caja.querySelector('.lector-play');
    barra = caja.querySelector('.reproductor-barra');
    lleno = caja.querySelector('.reproductor-lleno');
    cuenta = caja.querySelector('.reproductor-tiempo');
    botonVelocidad = caja.querySelector('.reproductor-velocidad');
    parar = caja.querySelector('.lector-parar');

    if (voces.length > 1) {
      const etiqueta = document.createElement('label');
      etiqueta.className = 'lector-voz';
      etiqueta.innerHTML = `<span>${t.voz}:</span><select></select>`;
      selector = etiqueta.querySelector('select');
      voces.forEach(v => {
        const o = document.createElement('option');
        o.value = v.voiceURI;
        // «Microsoft Helena - Spanish (Spain)» → «Helena (es-ES)»; «Google español» → «español (es-ES)».
        const nombre = v.name.replace(/^(Microsoft|Google)\s+/, '').split(/\s+-\s+/)[0].replace(/\s+Online\s*\(Natural\)/, '');
        o.textContent = `${nombre} (${v.lang})`;
        selector.appendChild(o);
      });
      selector.value = (vozElegida() || {}).voiceURI || '';
      selector.addEventListener('change', () => {
        prefs[lang] = selector.value;
        guardar();
        if (estado === 'leyendo') { sintetizador.cancel(); decir(); }
      });
      caja.querySelector('.reproductor-controles').appendChild(etiqueta);
    }

    play.addEventListener('click', () => (estado === 'leyendo' ? pausar() : leer()));
    parar.addEventListener('click', detener);
    botonVelocidad.addEventListener('click', () => {
      velocidad = VELOCIDADES[(VELOCIDADES.indexOf(velocidad) + 1) % VELOCIDADES.length];
      prefs.velocidad = velocidad;
      guardar();
      pintar();
      if (estado === 'leyendo') { sintetizador.cancel(); decir(); }
    });
    // Clic o teclado en la barra: saltar a otro párrafo.
    barra.addEventListener('click', ev => {
      const r = barra.getBoundingClientRect();
      saltar(Math.floor(((ev.clientX - r.left) / r.width) * bloques.length));
    });
    barra.addEventListener('keydown', ev => {
      const pasos = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, PageDown: 5, PageUp: -5 };
      if (ev.key in pasos) { ev.preventDefault(); saltar(actual + pasos[ev.key]); }
      else if (ev.key === 'Home') { ev.preventDefault(); saltar(0); }
      else if (ev.key === 'End') { ev.preventDefault(); saltar(bloques.length - 1); }
      else if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); play.click(); }
    });
    pintar();
  }

  // Las voces locales de Microsoft (SAPI, en Windows) apenas notan `rate`: medido con Helena, rate 1,5 solo
  // acelera un 11 % y rate 3, un 54 %. Para ellas se traduce la velocidad pedida con esta curva
  // (velocidad que se oye → rate que hay que pedir). Las demás (Google, Apple, «Online (Natural)») son lineales.
  const CURVA_SAPI = [[0.72, 0.5], [0.9, 0.7], [1, 1], [1.11, 1.5], [1.38, 2], [1.54, 3], [1.91, 4]];
  function tasa(v, voz) {
    if (!voz || !voz.localService || !/^Microsoft/.test(voz.name) || /Online/.test(voz.name)) return v;
    for (let i = 1; i < CURVA_SAPI.length; i++) {
      const [x0, y0] = CURVA_SAPI[i - 1], [x1, y1] = CURVA_SAPI[i];
      if (v <= x1) return y0 + ((Math.max(v, x0) - x0) / (x1 - x0)) * (y1 - y0);
    }
    return CURVA_SAPI[CURVA_SAPI.length - 1][1];
  }

  // ---- Lectura --------------------------------------------------------------------------------------
  // Pausar es cancelar y recordar dónde iba: pause()/resume() fallan con varias voces de Chrome.
  let estado = 'parado'; // parado | leyendo | pausa
  let actual = 0, trozo = 0, turno = 0;

  function pintar() {
    play.textContent = estado === 'leyendo' ? t.pausa : estado === 'pausa' ? t.seguir : t.escuchar;
    parar.hidden = estado === 'parado';
    botonVelocidad.textContent = `[ ${String(velocidad).replace('.', lang === 'es' ? ',' : '.')}× ]`;
    const n = estado === 'parado' ? 0 : actual + 1;
    lleno.style.width = (n / bloques.length) * 100 + '%';
    cuenta.textContent = `§ ${n}/${bloques.length}`;
    barra.setAttribute('aria-valuenow', Math.max(1, n));
    barra.setAttribute('aria-valuetext', t.parrafo(Math.max(1, n), bloques.length));
    caja.toggleAttribute('data-sonando', estado === 'leyendo');
    // Mientras lee o está en pausa, se queda fijo arriba (CSS) para poder pararlo sin volver al principio.
    caja.toggleAttribute('data-activo', estado !== 'parado');
    if (altavoz && estado === 'parado') altavoz.hidden = true;
  }

  // Saltar a otro párrafo; `leerYa` lo pone a leer aunque estuviera en pausa (el altavoz del margen).
  function saltar(n, leerYa) {
    actual = Math.max(0, Math.min(bloques.length - 1, n));
    trozo = 0;
    if (leerYa) estado = 'leyendo';
    if (estado === 'leyendo') { turno++; sintetizador.cancel(); decir(); } else { estado = 'pausa'; marcar(); pintar(); }
  }

  // Altavoz del margen: un solo botón que se coloca junto al bloque que tiene el ratón encima.
  const indice = new Map(bloques.map((b, i) => [b.el, i]));
  let altavoz = null, apuntado = -1;
  function montarAltavoz() {
    if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    altavoz = document.createElement('button');
    altavoz.type = 'button';
    altavoz.className = 'lector-aqui';
    altavoz.hidden = true;
    altavoz.setAttribute('aria-label', t.aqui);
    altavoz.title = t.aqui;
    altavoz.innerHTML = '<svg viewBox="0 0 12 12" aria-hidden="true"><rect x="0" y="4" width="3" height="4"/><rect x="3" y="3" width="1" height="6"/><rect x="4" y="2" width="1" height="8"/><rect x="5" y="1" width="1" height="10"/><rect x="7" y="5" width="1" height="2"/><rect x="8" y="3" width="1" height="1"/><rect x="8" y="8" width="1" height="1"/><rect x="9" y="4" width="1" height="4"/><rect x="10" y="1" width="1" height="2"/><rect x="10" y="9" width="1" height="2"/><rect x="11" y="3" width="1" height="6"/></svg>';
    articulo.appendChild(altavoz);
    altavoz.addEventListener('click', () => { if (apuntado >= 0) saltar(apuntado, true); altavoz.hidden = true; });
    articulo.addEventListener('mouseover', ev => {
      if (estado === 'parado' || altavoz.contains(ev.target)) return;
      let el = ev.target;
      while (el && el !== articulo && !indice.has(el)) el = el.parentElement;
      // Fuera de un bloque (el margen, camino del altavoz) se queda donde estaba.
      if (!el || el === articulo) return;
      apuntado = indice.get(el);
      const a = articulo.getBoundingClientRect(), r = el.getBoundingClientRect();
      altavoz.style.top = (r.top - a.top) + 'px';
      altavoz.style.left = Math.max(2, r.left - a.left - 26) + 'px';
      altavoz.hidden = false;
    });
    articulo.addEventListener('mouseleave', () => { altavoz.hidden = true; });
  }

  function marcar() {
    articulo.querySelectorAll('.leyendo').forEach(el => el.classList.remove('leyendo'));
    if (estado === 'parado') return;
    const el = bloques[actual].el;
    el.classList.add('leyendo');
    const r = el.getBoundingClientRect();
    const tapa = caja.getBoundingClientRect().bottom + 10;
    if (estado === 'leyendo' && (r.top < tapa || r.bottom > window.innerHeight - 40)) {
      const suave = document.documentElement.getAttribute('data-efectos') !== 'off';
      el.scrollIntoView({ block: 'center', behavior: suave ? 'smooth' : 'auto' });
    }
  }

  function decir() {
    const mio = ++turno;
    if (actual >= bloques.length) { detener(); return; }
    const trozos = trocear(bloques[actual].s);
    if (trozo >= trozos.length) { actual++; trozo = 0; decir(); return; }
    marcar();
    pintar();
    const u = new SpeechSynthesisUtterance(trozos[trozo]);
    const voz = vozElegida();
    if (voz) u.voice = voz;
    u.lang = voz ? voz.lang : (lang === 'en' ? 'en-US' : 'es-ES');
    u.rate = tasa(velocidad, voz);
    u.onend = () => { if (mio === turno && estado === 'leyendo') { trozo++; decir(); } };
    u.onerror = ev => { if (mio === turno && ev.error !== 'interrupted' && ev.error !== 'canceled') detener(); };
    sintetizador.speak(u);
  }

  function leer() {
    if (estado === 'parado') { actual = 0; trozo = 0; }
    estado = 'leyendo';
    sintetizador.cancel();
    decir();
  }
  function pausar() {
    estado = 'pausa';
    turno++;
    sintetizador.cancel();
    pintar();
  }
  function detener() {
    estado = 'parado';
    turno++;
    sintetizador.cancel();
    actual = 0; trozo = 0;
    marcar();
    pintar();
  }
  // Al irse de la página, que no siga hablando.
  window.addEventListener('pagehide', () => sintetizador.cancel());

  // Las voces llegan tarde en algunos navegadores (voiceschanged); si no hay ninguna del idioma, no se monta.
  let montado = false;
  function intentar() {
    if (montado || !cargarVoces()) return;
    montado = true;
    montar();
    montarAltavoz();
  }
  intentar();
  if (!montado) {
    sintetizador.addEventListener('voiceschanged', intentar);
    setTimeout(intentar, 1500);
  }
})();
