/* La Pâtisserie de Mónica · lo que se mueve.
   1. La escena: las piezas de la portada caen en la caja al bajar, se le pone la etiqueta con la hora, se cierra y se sella.
   2. La pieza que vuela a «Mi encargo» al añadirla.
   Todo es decoración (aria-hidden): sin JavaScript o con «reducir movimiento» la página se ve entera y quieta. Solo se tocan
   transform y opacity, y no se dibuja nada si la escena no está en pantalla o ya está en reposo (W0026, W0052). */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const raiz = document.documentElement;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const movil = matchMedia('(max-width: 720px)');
  const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const mezcla = (a, b, k) => a + (b - a) * k;
  const tramo = (x, a, b) => lim((x - a) / (b - a));
  const suave = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
  const frena = (k) => 1 - (1 - k) ** 4;

  /* ------------------------------------------------------------------ la escena */
  const escena = $('#escena'), lienzo = $('#lienzo'), como = $('#encargar');
  if (escena && raiz.classList.contains('viva')) {
    const fijo = $('.como-fijo', como), hueco = $('#hueco'), caja = $('#caja'), tapa = $('#tapa'), sello = $('#sello'), etiqueta = $('#etiqueta');
    const pasos = $$('#pasos > li');
    // sitio de cada pieza en la caja: columna, fila y giro
    const SITIO = {
      croissant: [0, 0, 2], 'cookie-doble': [1, 0, 14], 'tartaleta-limon': [2, 0, -8],
      'rol-canela': [0, 1, 30], cruffin: [1, 1, -12], 'cookie-chocolate': [2, 1, 40],
      'tarta-queso': [0, 2, 4], napolitana: [1, 2, 6], 'croissant-frambuesa': [2, 2, 12],
    };
    const ps = $$('.pz', lienzo).map((el, i) => ({
      el, i, foto: $('.pz-foto', el), sombra: $('.pz-sombra', el), sitio: SITIO[el.dataset.abre], encima: 0, quiere: 0,
    }));
    const titular = $('.portada h1'), pie = $('.portada-pie');
    // el nombre y el precio de la pieza que señala el ratón, en un papelito como el de la caja
    const nombre = document.createElement('span'); nombre.className = 'pz-nombre'; lienzo.append(nombre); let senala = null;
    const M = {};
    function mide() {
      M.vw = lienzo.clientWidth; M.vh = lienzo.clientHeight; M.inicio = como.offsetTop; M.largo = Math.max(1, como.offsetHeight - M.vh);
      const f = fijo.getBoundingClientRect(), h = hueco.getBoundingClientRect();
      M.ew = etiqueta.offsetWidth; M.eh = etiqueta.offsetHeight; M.lado = h.width; M.cx = h.left - f.left + h.width / 2; M.cy = h.top - f.top + h.height / 2;
      for (const x of [caja, tapa]) { x.style.width = `${M.lado}px`; x.style.height = `${M.lado}px`; }
      for (const p of ps) {
        const c = getComputedStyle(p.el); const n = (k) => parseFloat(c.getPropertyValue(k)) || 0;
        p.x = n('--x') / 100 * M.vw; p.y = n('--y') * (n('--ky') || 1) / 100 * M.vh; p.r = n('--r'); p.z = n('--z'); p.w = p.el.offsetWidth;
      }
    }

    let y = 0, px = 0, py = 0, qx = 0, qy = 0, antes = 0, pedido = 0, nace = 0, paso = -1, enVista = true;
    const bajado = () => Math.max(0, -escena.getBoundingClientRect().top);

    function dibuja(t) {
      // m: cuánto se ha bajado, en pantallas. 0–1 la portada se va; 1–1,8 las piezas caen; 1,8–2,5 la etiqueta; desde 2,5 se cierra.
      const m = y < M.inicio ? y / M.inicio : 1 + (y - M.inicio) / M.vh;
      const fin = 1 + M.largo / M.vh, e = (fin - 1) / 2.6;          // en el móvil el recorrido es más corto: se reparte igual
      const f = (x) => 1 + (x - 1) * e;
      const cy = M.cy + Math.max(0, M.inicio - y), x0 = M.cx - M.lado / 2, y0 = cy - M.lado / 2;
      caja.style.transform = `translate3d(${x0}px,${y0}px,0)`;

      let vivas = false;
      for (const p of ps) {
        const n = frena(lim((t - nace - 60 * p.i) / 1000)); if (n < 1) vivas = true;
        p.encima += (p.quiere - p.encima) * 0.16; if (Math.abs(p.quiere - p.encima) > 0.004) vivas = true;
        // en la portada: flota según su altura, sigue un poco al ratón y sube al bajar
        let x = p.x + qx * p.z * 26, yy = p.y + qy * p.z * 20 - Math.min(y, M.inicio) * (0.12 + 0.4 * p.z);
        let esc = 1 + p.encima * 0.06, giro = p.r + p.encima * 7 + qx * p.z * 3, alto = 0.35 + p.z * 0.65 + p.encima * 0.4;
        if (p.sitio) {
          const k = suave(tramo(m, 0.12 + p.i * 0.03, f(1.02 + p.i * 0.085)));
          const [c, fl, r1] = p.sitio, arco = Math.sin(Math.PI * k);
          x = mezcla(x, x0 + M.lado * (0.225 + 0.275 * c), k);
          yy = mezcla(yy, y0 + M.lado * (0.225 + 0.275 * fl), k) - arco * M.vh * 0.07;
          esc = mezcla(esc, M.lado * 0.285 / p.w * (1 + p.encima * 0.06), k) * (1 + arco * 0.08);
          giro = mezcla(giro, r1, k); alto = mezcla(alto, p.encima * 0.4, k) + arco * 0.5;
        } else yy -= y * (0.5 + p.z * 0.5);
        alto += (1 - n) * 1.4; esc *= 1 + (1 - n) * 0.45; giro -= (1 - n) * 40;
        p.el.style.opacity = lim(n * 2.2);
        p.el.style.transform = `translate3d(${(x - p.w / 2).toFixed(2)}px,${(yy - p.w / 2).toFixed(2)}px,0) scale(${esc.toFixed(4)})`;
        p.foto.style.transform = `rotate(${giro.toFixed(2)}deg)`;
        p.sombra.style.transform = `translate(${(1.6 + alto * 4.8).toFixed(2)}%,${(2.4 + alto * 8.8).toFixed(2)}%) rotate(${giro.toFixed(2)}deg) scale(${(1.02 + alto * 0.1).toFixed(3)})`;
        p.sombra.style.opacity = lim(0.72 - alto * 0.26).toFixed(3);
      }

      if (senala) {
        const r = senala.el.getBoundingClientRect(), b = lienzo.getBoundingClientRect(), an = nombre.offsetWidth;
        nombre.style.transform = `translate3d(${lim(r.left + r.width / 2 - an / 2, 12, M.vw - an - 12)}px,${Math.min(r.bottom - b.top - r.height * 0.16, M.vh - 60)}px,0) rotate(-3deg)`;
      }
      // el nombre y la entradilla se van antes de cruzarse con la cabecera y con las piezas que caen
      titular.style.opacity = 1 - tramo(m, 0.2, 0.42); pie.style.opacity = 1 - tramo(m, 0.16, 0.4);

      // la etiqueta asoma por la esquina; al cerrar se aparta y se posa sobre la tapa
      const a = suave(tramo(m, f(1.82), f(2.15))), b = suave(tramo(m, f(2.45), f(2.62))), c = suave(tramo(m, f(2.9), f(3.12)));
      const ex = Math.min(x0 + M.lado * (0.62 + b * 0.12 - c * 0.18), M.vw - M.ew - 10) + (1 - a) * M.lado * 0.25;
      const ey = Math.min(y0 + M.lado * (0.83 + b * 0.1 - c * 0.16), M.vh - M.eh - 10) + (1 - a) * M.lado * 0.3;
      etiqueta.style.transform = `translate3d(${ex}px,${ey}px,0) rotate(${(-5 + (1 - a) * 16 + b * 6 - c * 4).toFixed(2)}deg)`;
      etiqueta.style.opacity = a;

      // la tapa: bisagra arriba, de canto a cerrada
      const g = suave(tramo(m, f(2.5), f(2.92)));
      const ang = 97 * (1 - g);
      tapa.style.transform = `translate3d(${x0}px,${y0}px,0) perspective(${M.lado * 2.4}px) rotateX(${ang.toFixed(2)}deg)`;
      tapa.style.opacity = g > 0 ? 1 : 0; tapa.style.setProperty('--luz', (0.55 * (1 - g)).toFixed(3));
      const s = tramo(m, f(2.94), f(3.12)), se = frena(s);
      sello.style.opacity = lim(s * 2.5); sello.style.transform = `rotate(${(-140 * (1 - se)).toFixed(1)}deg) scale(${(1 + (1 - se) * 1.1).toFixed(3)})`;

      const ahora = m < f(1.8) ? 0 : m < f(2.48) ? 1 : 2;
      if (ahora !== paso) { paso = ahora; pasos.forEach((li, i) => li.classList.toggle('activo', i === ahora)); lienzo.classList.toggle('cerrada', ahora === 2); }
      const cortes = [f(1), f(1.8), f(2.48), f(3.2)];
      pasos.forEach((li, i) => li.style.setProperty('--avance', tramo(m, cortes[i], cortes[i + 1]).toFixed(3)));
      return vivas;
    }

    function cuadro(t) {
      pedido = 0; const dt = Math.min(50, t - antes || 16); antes = t;
      const meta = bajado(), k = 1 - Math.exp(-dt / 70);
      y += (meta - y) * k; if (Math.abs(meta - y) < 0.3) y = meta;
      qx += (px - qx) * k * 0.5; qy += (py - qy) * k * 0.5;
      const vivas = dibuja(t);
      if (vivas || y !== meta || Math.abs(px - qx) + Math.abs(py - qy) > 0.002) pide(); else antes = 0;
    }
    function pide() { if (!pedido && enVista) pedido = requestAnimationFrame(cuadro); }

    mide(); y = bajado();
    const arranca = () => { if (nace) return; nace = performance.now(); raiz.classList.add('motor'); [caja, tapa, etiqueta].forEach((x) => x.classList.add('lista')); pide(); };
    // las piezas entran cuando la primera foto ya está lista (o a los 700 ms, lo que llegue antes)
    Promise.race([ps[0].foto.decode ? ps[0].foto.decode().catch(() => {}) : Promise.resolve(), new Promise((r) => setTimeout(r, 700))]).then(arranca);

    addEventListener('scroll', pide, { passive: true });
    const remide = () => { mide(); y = bajado(); pide(); };
    addEventListener('resize', remide); if (document.fonts) document.fonts.ready.then(remide);
    addEventListener('pageshow', remide);
    new IntersectionObserver(([x]) => { enVista = x.isIntersecting; pide(); }).observe(escena);
    escena.addEventListener('pointermove', (ev) => {
      if (ev.pointerType !== 'mouse') return;
      px = ev.clientX / innerWidth * 2 - 1; py = ev.clientY / innerHeight * 2 - 1; pide();
    }, { passive: true });
    escena.addEventListener('pointerleave', () => { px = 0; py = 0; pide(); });
    for (const p of ps) if (p.sitio) {
      p.el.addEventListener('pointerenter', (ev) => { if (ev.pointerType !== 'mouse') return;
        const f = window.MC && window.MC.plato(window.FICHA, p.el.dataset.abre); p.quiere = 1; senala = p;
        if (f) { nombre.textContent = `${f.nombre}, ${window.MCPlantillas.precioTxt(window.FICHA, f).replace(/<[^>]*>/g, '')}`; nombre.classList.add('visible'); } pide();
      });
      p.el.addEventListener('pointerleave', () => { p.quiere = 0; if (senala === p) nombre.classList.remove('visible'); pide(); });
    }
  }

  /* ------------------------------------------------------------------ la pieza vuela a «Mi encargo» */
  // Dos animaciones a la vez (una lleva la x y otra la y) para que haga una curva de verdad, como algo que se lanza.
  document.addEventListener('mc:anadido', (e) => {
    if (quieto.matches) return;
    const { foto, origen } = e.detail || {};
    const barra = $('#barraBtn'), destino = movil.matches && barra.getClientRects().length ? barra : $('#btnPedido');
    if (!foto || !origen || !document.contains(origen)) return;
    const marco = origen.closest('.plato'), sale = (marco && $('.plato-abre', marco)) || origen;
    const a = sale.getBoundingClientRect(), b = destino.getBoundingClientRect();
    if (!a.width || a.bottom < 0 || a.top > innerHeight) return;
    const lado = Math.min(170, a.width * 0.6);
    const el = document.createElement('div'); el.className = 'vuela'; el.setAttribute('aria-hidden', 'true');
    const im = document.createElement('img'); im.src = `img/piezas/${encodeURIComponent(foto)}.webp`; im.alt = ''; im.width = lado; im.height = lado;
    el.style.cssText = `left:${a.left + a.width / 2 - lado / 2}px;top:${a.top + a.height / 2 - lado / 2}px;width:${lado}px;height:${lado}px`;
    el.append(im); document.body.append(el);
    const dx = b.left + (movil.matches ? b.width / 2 : 28) - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const sube = Math.min(-70, dy * 0.12 - 50), ms = lim(520 + Math.hypot(dx, dy) * 0.28, 560, 860);
    el.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${dx}px)` }], { duration: ms, easing: 'cubic-bezier(.4,0,.7,1)', fill: 'forwards' });
    const an = im.animate([
      { transform: 'translateY(0) rotate(0) scale(.7)', opacity: 0, easing: 'cubic-bezier(.2,.7,.4,1)' },
      { transform: `translateY(${sube}px) rotate(50deg) scale(1.05)`, opacity: 1, offset: 0.32, easing: 'cubic-bezier(.55,0,.75,.8)' },
      { transform: `translateY(${dy}px) rotate(210deg) scale(.16)`, opacity: 1 },
    ], { duration: ms, fill: 'forwards' });
    an.onfinish = () => { el.remove(); destino.classList.remove('recibe'); void destino.offsetWidth; destino.classList.add('recibe'); setTimeout(() => destino.classList.remove('recibe'), 600); };
    an.oncancel = () => el.remove();
  });
})();
