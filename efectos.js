/* La Pâtisserie de Mónica · lo que se mueve.
   1. La escena: las piezas de la portada saltan a la caja al bajar, se le pone la etiqueta con la hora, se cierra, se ata y se sella.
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
  // un muelle: sigue a su meta con peso y se puede cambiar de idea a mitad (w = rapidez, z = freno; por debajo de 1 rebota)
  const muelle = (w, z, x = 0) => ({ x, v: 0, meta: x,
    pasa(dt) { const n = Math.ceil(dt / 0.008), h = dt / n; for (let i = 0; i < n; i++) { this.v += (w * w * (this.meta - this.x) - 2 * z * w * this.v) * h; this.x += this.v * h; }
      if (Math.abs(this.v) < 0.004 && Math.abs(this.meta - this.x) < 0.0006) { this.x = this.meta; this.v = 0; return false; } return true; } });

  /* ------------------------------------------------------------------ la escena */
  const escena = $('#escena'), lienzo = $('#lienzo'), como = $('#encargar');
  if (escena && raiz.classList.contains('viva')) {
    const fijo = $('.como-fijo', como), hueco = $('#hueco'), caja = $('#caja'), tapa = $('#tapa'), sello = $('#sello'), etiqueta = $('#etiqueta');
    const pasos = $$('#pasos > li'), cab = $('#cab');
    // sitio de cada pieza en la caja: columna, fila y giro
    const SITIO = {
      croissant: [0, 0, 2], 'cookie-doble': [1, 0, 14], 'tartaleta-limon': [2, 0, -8],
      'rol-canela': [0, 1, 30], cruffin: [1, 1, -12], 'cookie-chocolate': [2, 1, 40],
      'tarta-queso': [0, 2, 4], napolitana: [1, 2, 6], 'croissant-frambuesa': [2, 2, 12],
    };
    // en qué orden saltan a la caja: primero las que se quedan flotando a su lado, luego las que vienen de arriba
    const ORDEN = ['cookie-doble', 'napolitana', 'tartaleta-limon', 'croissant', 'cruffin', 'rol-canela', 'cookie-chocolate', 'croissant-frambuesa', 'tarta-queso'];
    // las redondas dan una vuelta en el aire; las alargadas solo se colocan
    const VUELTA = { 'cookie-doble': 360, 'rol-canela': -360, cruffin: 360, 'cookie-chocolate': -360, 'tartaleta-limon': 360 };
    const ps = $$('.pz', lienzo).map((el, i) => ({
      el, i, foto: $('.pz-foto', el), sombra: $('.pz-sombra', el), sitio: SITIO[el.dataset.abre], encima: 0, quiere: 0,
      n: ORDEN.indexOf(el.dataset.abre), vuelta: VUELTA[el.dataset.abre] || 0, salto: muelle(8.4, 0.74), golpe: muelle(24, 0.36), dentro: false,
    }));
    for (const p of ps) p.el.style.zIndex = p.sitio ? 1 + p.n : 10;     // la que cae pasa siempre por encima de las que ya están
    // la caja acusa cada golpe (tamaño e inclinación); la tapa, la cinta, el sello y la etiqueta van uno detrás de otro
    const bote = muelle(19, 0.32), ladea = muelle(15, 0.3), cierra = muelle(9.5, 0.6), ata = muelle(13, 1), sella = muelle(15, 0.62), pone = muelle(9, 0.72);
    const cintaV = $('.cinta-v', tapa), cintaH = $('.cinta-h', tapa);
    let cerrada = false, sellada = false;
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

    let coloca = true;            // al cargar o cambiar de tamaño, cada cosa aparece ya en su sitio, sin saltar
    function dibuja(t, dt) {
      // m: cuánto se ha bajado, en pantallas. 0–1 la portada se va; hasta 1,7 las piezas saltan; 1,8 la etiqueta; desde 2,5 se cierra.
      // El desplazamiento solo dice CUÁNDO salta cada cosa; el salto lo hace su muelle, a su velocidad, y es reversible.
      const m = y < M.inicio ? y / M.inicio : 1 + (y - M.inicio) / M.vh;
      const fin = 1 + M.largo / M.vh, e = (fin - 1) / 2.6;          // el recorrido no mide igual en todas las pantallas: se reparte
      const f = (x) => 1 + (x - 1) * e;
      const cy = M.cy + Math.max(0, M.inicio - y);
      cab.classList.toggle('bajando', m > 0.06);                    // fondo en la cabecera: las piezas pasan por debajo sin taparla
      let vivas = false;
      const anda = (s, meta) => { s.meta = meta; if (coloca) { s.x = meta; s.v = 0; } else if (s.pasa(dt)) vivas = true; return s.x; };

      const lado = M.lado * (1 + anda(bote, 0)), inc = anda(ladea, 0), rad = inc * Math.PI / 180, cs = Math.cos(rad), sn = Math.sin(rad);
      const x0 = M.cx - lado / 2, y0 = cy - lado / 2, esca = lado / M.lado;
      caja.style.transform = `translate3d(${(M.cx - M.lado / 2).toFixed(2)}px,${(cy - M.lado / 2).toFixed(2)}px,0) rotate(${inc.toFixed(3)}deg) scale(${esca.toFixed(4)})`;

      for (const p of ps) {
        const n = frena(lim((t - nace - 60 * p.i) / 1000)); if (n < 1) vivas = true;
        p.encima += (p.quiere - p.encima) * 0.16; if (Math.abs(p.quiere - p.encima) > 0.004) vivas = true;
        // en la portada: flota según su altura, sigue un poco al ratón y sube al bajar
        let x = p.x + qx * p.z * 26, yy = p.y + qy * p.z * 20 - Math.min(y, M.inicio) * (0.12 + 0.4 * p.z);
        let esc = 1 + p.encima * 0.06, giro = p.r + p.encima * 7 + qx * p.z * 3, alto = 0.35 + p.z * 0.65 + p.encima * 0.4;
        if (p.sitio) {
          // se va acercando con el desplazamiento y, al llegar su turno, se lanza sola
          const turno = mezcla(0.66, f(1.6), p.n / 8), s = anda(p.salto, m >= turno ? 1 : tramo(m, turno - 0.6, turno) * 0.14);
          const k = lim(s), kx = 1 - (1 - k) ** 1.6, ky = k ** 1.7, arco = Math.sin(Math.PI * k);
          if (!p.dentro && s > 0.93) {
            p.dentro = true;
            if (!coloca) { p.golpe.v = -3.6; bote.v -= 0.34; ladea.v += (p.sitio[0] - 1) * 13 + (p.sitio[1] - 1) * 4; vivas = true; }
          } else if (p.dentro && s < 0.8) p.dentro = false;
          const [c, fl, r1] = p.sitio, u = (0.275 * (c - 1)) * lado, v = (0.275 * (fl - 1)) * lado, g = anda(p.golpe, 0);
          x = mezcla(x, M.cx + u * cs - v * sn, kx);
          yy = mezcla(yy, cy + u * sn + v * cs, ky) - arco * M.vh * 0.1;
          esc = mezcla(esc, lado * 0.285 / p.w * (1 + p.encima * 0.06), k) * (1 + arco * 0.3 + g);
          giro = mezcla(giro, r1 + inc + p.vuelta, s); alto = mezcla(alto, p.encima * 0.4, k) + arco * 1.1;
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

      // la tapa: bisagra arriba, asoma con el desplazamiento y cae sola con un rebote corto. Después la cinta y el sello.
      const toca = m >= f(2.6), g = anda(cierra, toca ? 1 : tramo(m, f(2.42), f(2.6)) * 0.16), abre = Math.abs(1 - g);
      if (!cerrada && g > 0.97) { cerrada = true; if (!coloca) { bote.v -= 0.55; vivas = true; } } else if (cerrada && g < 0.8) cerrada = false;
      const c1 = anda(ata, toca && cerrada ? 1 : 0), se = anda(sella, toca && c1 > 0.9 ? 1 : 0);
      if (!sellada && se > 0.95) { sellada = true; if (!coloca) { bote.v -= 0.4; vivas = true; } } else if (sellada && se < 0.7) sellada = false;
      tapa.style.transform = `translate3d(${x0.toFixed(2)}px,${y0.toFixed(2)}px,0) scale(${esca.toFixed(4)}) perspective(${(M.lado * 2.4).toFixed(0)}px) rotateX(${(97 * abre).toFixed(2)}deg)`;
      tapa.style.opacity = g > 0.004 ? 1 : 0; tapa.style.setProperty('--luz', lim(0.55 * abre).toFixed(3));
      cintaV.style.transform = `scaleY(${lim(c1 * 1.7).toFixed(3)})`; cintaH.style.transform = `scaleX(${lim(c1 * 1.7 - 0.7).toFixed(3)})`;
      sello.style.opacity = lim(se * 3); sello.style.transform = `rotate(${(-140 * (1 - se)).toFixed(1)}deg) scale(${(1 + (1 - se) * 1.1).toFixed(3)})`;

      // la etiqueta asoma por la esquina; al cerrar se aparta y se posa sobre la tapa
      const a = anda(pone, m >= f(1.84) ? 1 : 0), b = lim(g * 3), c = lim(se);
      const ex = Math.min(x0 + lado * (0.62 + b * 0.12 - c * 0.12), M.vw - M.ew - 10) + (1 - a) * lado * 0.25;
      const ey = Math.min(y0 + lado * (0.83 + b * 0.1 - c * 0.12), M.vh - M.eh - 10) + (1 - a) * lado * 0.3;
      etiqueta.style.transform = `translate3d(${ex.toFixed(2)}px,${ey.toFixed(2)}px,0) rotate(${(-5 + (1 - a) * 22 + b * 6 - c * 4).toFixed(2)}deg)`;
      etiqueta.style.opacity = lim(a * 1.6);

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
      const vivas = dibuja(t, dt / 1000); coloca = false;
      if (vivas || y !== meta || Math.abs(px - qx) + Math.abs(py - qy) > 0.002) pide(); else antes = 0;
    }
    function pide() { if (!pedido && enVista) pedido = requestAnimationFrame(cuadro); }

    mide(); y = bajado();
    const arranca = () => { if (nace) return; nace = performance.now(); raiz.classList.add('motor'); [caja, tapa, etiqueta].forEach((x) => x.classList.add('lista')); pide(); };
    // las piezas entran cuando la primera foto ya está lista (o a los 700 ms, lo que llegue antes)
    Promise.race([ps[0].foto.decode ? ps[0].foto.decode().catch(() => {}) : Promise.resolve(), new Promise((r) => setTimeout(r, 700))]).then(arranca);

    addEventListener('scroll', pide, { passive: true });
    const remide = () => { mide(); y = bajado(); coloca = true; pide(); };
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
