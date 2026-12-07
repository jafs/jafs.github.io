// Generado desde jafs-web-generator/src/js/reproductor.js: no editar aquí, el build lo sobrescribe.
// Reproductor de audio de consola (relatos con audio). Solo lo cargan las páginas que tienen alguno.
// Usa el <audio> nativo por debajo y lo oculta: sin JS se queda el del navegador.
//   > play tokens.mp3
//   [ ▶ ]  ▓▓▓▓▓░░░░░  12:04 / 39:09  [ 1× ]
// Teclado en la barra: flechas ±10 s, RePág/AvPág ±1 min, Inicio/Fin y espacio para pausar.
(function () {
  'use strict';

  const TEXTOS = {
    es: { play: 'Reproducir', pausa: 'Pausar', barra: 'Posición del audio', de: 'de', velocidad: 'Velocidad' },
    en: { play: 'Play', pausa: 'Pause', barra: 'Audio position', de: 'of', velocidad: 'Speed' },
  };
  const t = TEXTOS[(document.documentElement.lang || 'es').slice(0, 2)] || TEXTOS.es;
  const VELOCIDADES = [1, 1.25, 1.5, 2, 0.75];

  function reloj(s) {
    if (!isFinite(s)) return '--:--';
    s = Math.floor(s);
    const h = Math.floor(s / 3600);
    const mm = String(Math.floor(s / 60) % 60).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
  }

  function crear(caja) {
    const audio = caja.querySelector('audio');
    if (!audio) return;

    const controles = document.createElement('div');
    controles.className = 'reproductor-controles';
    controles.innerHTML =
      '<button type="button" class="reproductor-play"></button>' +
      '<div class="reproductor-barra" role="slider" tabindex="0" aria-valuemin="0"><div class="reproductor-lleno"></div></div>' +
      '<span class="reproductor-tiempo"></span>' +
      '<button type="button" class="reproductor-velocidad"></button>';
    audio.after(controles);
    audio.hidden = true;
    caja.classList.add('con-js');

    const play = controles.querySelector('.reproductor-play');
    const barra = controles.querySelector('.reproductor-barra');
    const lleno = controles.querySelector('.reproductor-lleno');
    const tiempo = controles.querySelector('.reproductor-tiempo');
    const velocidad = controles.querySelector('.reproductor-velocidad');
    barra.setAttribute('aria-label', t.barra);

    function pintar() {
      const dur = audio.duration;
      const pos = audio.currentTime;
      const pct = isFinite(dur) && dur > 0 ? (pos / dur) * 100 : 0;
      lleno.style.width = pct + '%';
      tiempo.textContent = `${reloj(pos)} / ${reloj(dur)}`;
      barra.setAttribute('aria-valuemax', isFinite(dur) ? Math.floor(dur) : 0);
      barra.setAttribute('aria-valuenow', Math.floor(pos));
      barra.setAttribute('aria-valuetext', `${reloj(pos)} ${t.de} ${reloj(dur)}`);
    }

    function pintarPlay() {
      const sonando = !audio.paused;
      play.textContent = sonando ? '[ ❚❚ ]' : '[ ▶ ]';
      play.setAttribute('aria-label', sonando ? t.pausa : t.play);
      caja.toggleAttribute('data-sonando', sonando);
    }

    function pintarVelocidad() {
      const v = audio.playbackRate;
      const txt = String(v).replace('.', t === TEXTOS.es ? ',' : '.') + '×';
      velocidad.textContent = `[ ${txt} ]`;
      velocidad.setAttribute('aria-label', `${t.velocidad}: ${txt}`);
    }

    function alternar() {
      if (audio.paused) audio.play(); else audio.pause();
    }

    function saltar(s) {
      if (!isFinite(audio.duration)) return;
      audio.currentTime = Math.min(Math.max(s, 0), audio.duration);
      pintar();
    }

    function desdePuntero(e) {
      const r = barra.getBoundingClientRect();
      saltar(((e.clientX - r.left) / r.width) * audio.duration);
    }

    play.addEventListener('click', alternar);
    velocidad.addEventListener('click', () => {
      const i = VELOCIDADES.indexOf(audio.playbackRate);
      audio.playbackRate = VELOCIDADES[(i + 1) % VELOCIDADES.length];
    });

    barra.addEventListener('pointerdown', (e) => {
      barra.setPointerCapture(e.pointerId);
      desdePuntero(e);
    });
    barra.addEventListener('pointermove', (e) => {
      if (barra.hasPointerCapture(e.pointerId)) desdePuntero(e);
    });
    barra.addEventListener('keydown', (e) => {
      const pasos = { ArrowRight: 10, ArrowUp: 10, ArrowLeft: -10, ArrowDown: -10, PageUp: 60, PageDown: -60 };
      if (e.key in pasos) saltar(audio.currentTime + pasos[e.key]);
      else if (e.key === 'Home') saltar(0);
      else if (e.key === 'End') saltar(audio.duration);
      else if (e.key === ' ' || e.key === 'Enter') alternar();
      else return;
      e.preventDefault();
    });

    audio.addEventListener('timeupdate', pintar);
    audio.addEventListener('loadedmetadata', pintar);
    audio.addEventListener('durationchange', pintar);
    audio.addEventListener('play', pintarPlay);
    audio.addEventListener('pause', pintarPlay);
    audio.addEventListener('ended', pintarPlay);
    audio.addEventListener('ratechange', pintarVelocidad);

    pintar();
    pintarPlay();
    pintarVelocidad();
  }

  document.querySelectorAll('[data-reproductor]').forEach(crear);
})();
