/* La Pâtisserie de Mónica · efectos de la página (los de MentaCanela): atajos que se apartan, carrusel de consejos,
   apariciones al bajar, la foto que se enfoca al cargar y la pieza que vuela a «Mi encargo».
   Todo es decoración: sin JavaScript la página se ve entera y quieta. Con «reducir movimiento» no se mueve nada.
   Nada de esto toca la vitrina ni el encargo. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const movil = matchMedia('(max-width: 720px)');
  const raiz = document.documentElement;
  raiz.classList.add('fx');

  /* ------------------------------------------------------------------ atajos flotantes que se apartan */
  // En «Visítanos» y en el pie ya hay botones de Maps y teléfono; en el móvil, además, tapaban el texto de la portada y el
  // «+» de los productos de la carta. Allí se esconden (queda el del asistente) y vuelven a entrar al seguir bajando.
  {
    const zonas = new Set();
    const portada = $('.portada'), carta = $('#vitrina');
    const aplica = () => {
      const enPortada = movil.matches && portada && portada.getBoundingClientRect().bottom > innerHeight * 0.55;
      const enCarta = movil.matches && carta && zonas.has(carta);   // en el móvil tapaban el «+» de los productos
      document.body.classList.toggle('atajos-fuera', enPortada || enCarta || [...zonas].some((z) => z !== carta));
      document.body.classList.toggle('flot-portada', !!enPortada);   // en la portada del móvil, ni el del asistente: tapaba el texto
    };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((xs) => { xs.forEach((x) => x.isIntersecting ? zonas.add(x.target) : zonas.delete(x.target)); aplica(); }, { rootMargin: '0px 0px -12% 0px' });
      ['#visitanos', '.pie', '#vitrina'].forEach((s) => { const e = $(s); if (e) io.observe(e); });
    }
    addEventListener('scroll', aplica, { passive: true }); movil.addEventListener('change', aplica); aplica();

    // En el móvil todos los flotantes (también el del asistente) se apartan mientras bajas leyendo, para no tapar el «+» de
    // los productos, y vuelven al subir un poco o al pararte un momento.
    let ultimo = scrollY, quieto2 = 0;
    const fl = $('#flotantes');
    addEventListener('scroll', () => {
      if (!fl || !movil.matches) return;
      const y = scrollY, d = y - ultimo; ultimo = y;
      if (d > 6 && y > 120) fl.classList.add('aparta'); else if (d < -6) fl.classList.remove('aparta');
      clearTimeout(quieto2); quieto2 = setTimeout(() => fl.classList.remove('aparta'), 1400);
    }, { passive: true });
  }

  /* ------------------------------------------------------------------ carrusel de consejos */
  // La lista ya se desliza sola con el dedo (scroll-snap). Aquí se añaden puntos, flechas y el paso automático cada 6 s,
  // que se para al tocar, pasar el ratón o enfocar, fuera de pantalla, con la pestaña oculta y con «reducir movimiento».
  const lista = $('#resenasLista');
  const items = lista ? $$('.resena', lista) : [];
  if (items.length > 1) {
    const caja = $('#resenas'), puntos = $('#resenasPuntos'), flechas = $('.resenas-flechas', caja);
    let actual = 0, parado = false, enPantalla = false, reloj = 0;
    // los puntos solo indican por dónde vas (se pasa con las flechas, el teclado o el dedo)
    puntos.setAttribute('aria-hidden', 'true');
    puntos.innerHTML = items.map(() => '<span class="resenas-punto"></span>').join('');
    const botones = $$('.resenas-punto', puntos);
    puntos.hidden = false; flechas.hidden = false;
    items.forEach((li, i) => { li.setAttribute('aria-roledescription', 'consejo'); li.setAttribute('aria-label', `${i + 1} de ${items.length}`); });
    const marca = (i) => { actual = i; botones.forEach((b, k) => b.setAttribute('aria-current', k === i ? 'true' : 'false')); };
    const ve = (i, suave = true) => {
      const n = (i + items.length) % items.length;
      lista.scrollTo({ left: items[n].offsetLeft - lista.offsetLeft - parseFloat(getComputedStyle(lista).paddingLeft || 0), behavior: suave && !quieto.matches ? 'smooth' : 'auto' });
      marca(n);
    };
    // qué tarjeta se ve: la más cercana al borde izquierdo de la lista
    let espera = 0;
    lista.addEventListener('scroll', () => { cancelAnimationFrame(espera); espera = requestAnimationFrame(() => {
      const x = lista.scrollLeft; let mejor = 0, d = Infinity;
      items.forEach((li, i) => { const dd = Math.abs(li.offsetLeft - lista.offsetLeft - x); if (dd < d) { d = dd; mejor = i; } });
      marca(mejor);
    }); }, { passive: true });
    $$('.resenas-flecha', caja).forEach((b) => b.addEventListener('click', () => { ve(actual + Number(b.dataset.paso)); para(8000); }));
    lista.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); ve(actual + (e.key === 'ArrowRight' ? 1 : -1)); } });
    const sigue = () => { clearInterval(reloj); reloj = 0; if (!parado && enPantalla && !document.hidden && !quieto.matches) reloj = setInterval(() => ve(actual + 1), 6000); };
    let vuelta = 0;
    function para(ms) { parado = true; sigue(); clearTimeout(vuelta); if (ms) vuelta = setTimeout(() => { parado = false; sigue(); }, ms); }
    caja.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') para(); });
    caja.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { parado = false; sigue(); } });
    caja.addEventListener('touchstart', () => para(9000), { passive: true });
    caja.addEventListener('focusin', () => para());
    caja.addEventListener('focusout', (e) => { if (!caja.contains(e.relatedTarget)) { parado = false; sigue(); } });
    document.addEventListener('visibilitychange', sigue);
    if ('IntersectionObserver' in window) new IntersectionObserver(([x]) => { enPantalla = x.isIntersecting; sigue(); }, { threshold: 0.4 }).observe(lista);
    marca(0);
  }

  /* ------------------------------------------------------------------ apariciones al bajar */
  if (!quieto.matches && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((xs) => xs.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('rv-in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
    // Primero se leen todas las posiciones y después se escribe: leer y escribir alternando obligaba al navegador a
    // recalcular la página entera (unos 100 elementos) una vez por elemento y bloqueaba el móvil al cargar.
    const cands = [];
    $$('.titulo, main .antetitulo:not(.portada .antetitulo), .como-foto, .visita-tarjeta, .horario, .bloque-cab, .alerg-cab').forEach((el) => cands.push([el, 0]));
    $$('.pasos, .dest-rejilla, .tarjetas, .alerg-lista').forEach((g) => [...g.children].forEach((el, i) => cands.push([el, i])));
    const limite = innerHeight * 0.9;
    // Si su sección entera empieza más abajo, no hace falta medir cada tarjeta.
    const bajo = (el) => { const b = el.closest('.bloque'); return (b && b.getBoundingClientRect().top >= limite) || el.getBoundingClientRect().top >= limite; };
    cands.filter(([el]) => bajo(el))
      .forEach(([el, i]) => { el.classList.add('rv'); el.style.setProperty('--rv', `${Math.min(i, 6) * 70}ms`); io.observe(el); });
  }

  /* ------------------------------------------------------------------ la comida entra enfocándose */
  // Las fotos que aún no han llegado empiezan desenfocadas y se enfocan al cargarse (sin JavaScript se ven normales).
  function decora() {
    if (quieto.matches) return;
    $$('.plato:not([data-fx])').forEach((p) => {
      p.dataset.fx = '1';
      const img = p.querySelector('.plato-abre img');
      if (!img || img.complete) return;
      img.classList.add('enfoca');
      const fin = () => requestAnimationFrame(() => requestAnimationFrame(() => img.classList.toggle('enfoca', false)));
      img.addEventListener('load', fin, { once: true }); img.addEventListener('error', fin, { once: true });
    });
  }
  decora();
  let pendiente = 0;
  new MutationObserver(() => { if (!pendiente) pendiente = requestAnimationFrame(() => { pendiente = 0; decora(); }); })
    .observe(document.querySelector('main') || document.body, { childList: true, subtree: true });

  /* ------------------------------------------------------------------ el producto vuela al pedido */
  document.addEventListener('mc:anadido', (e) => {
    if (quieto.matches) return;
    const { foto, origen } = e.detail || {};
    const barra = $('#barraPedido'); const destino = barra && !barra.hidden && movil.matches ? $('#barraBtn') : $('#btnPedido');
    if (!destino || !origen || !document.contains(origen)) return;
    const a = origen.getBoundingClientRect(), b = destino.getBoundingClientRect();
    if (!a.width || a.bottom < 0 || a.top > innerHeight) return;
    const el = document.createElement(foto ? 'img' : 'span'); el.className = 'vuela'; el.setAttribute('aria-hidden', 'true');
    if (foto) { el.width = 48; el.height = 48; el.decoding = 'async'; el.src = `img/fotos/${encodeURIComponent(foto)}.webp`; el.alt = ''; }
    const tam = 46; el.style.cssText = `left:${a.left + a.width / 2 - tam / 2}px;top:${a.top + a.height / 2 - tam / 2}px;width:${tam}px;height:${tam}px`;
    document.body.append(el);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const anim = el.animate([
      { transform: 'translate(0,0) scale(.6)', opacity: 0 },
      { transform: `translate(${dx * 0.35}px, ${dy * 0.35 - 90}px) scale(1.15)`, opacity: 1, offset: 0.35 },
      { transform: `translate(${dx}px, ${dy}px) scale(.3)`, opacity: 0.2 },
    ], { duration: 720, easing: 'cubic-bezier(.45,.05,.35,1)' });
    // al llegar, el botón «recibe» el producto con un pequeño empujón (así se ve dónde ha ido)
    anim.onfinish = () => { el.remove(); destino.classList.remove('recibe'); void destino.offsetWidth; destino.classList.add('recibe'); }; anim.oncancel = () => el.remove();
  });
})();
