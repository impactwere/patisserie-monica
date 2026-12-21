/* La Pâtisserie de Mónica · la página: encargo (vitrina «− 1 +», hoja, recogida, confirmación) y lo que necesita el asistente.
   La vitrina ya viene pintada desde construir.py: aquí solo se le da vida. Precios y validación, siempre en nucleo.js (P04).
   Es una propuesta: el encargo se guarda en este navegador y no se envía a nadie (CHECKLIST §4, sin efectos reales). */
(() => {
  'use strict';
  const MC = window.MC, F = window.FICHA;
  if (!MC || !F) return;
  document.documentElement.classList.remove('no-js');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const euros = MC.euros;
  const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GUARDA = 'pm-encargo', ENVIADOS = 'pm-enviados';

  // ---------------------------------------------------------------- estado del encargo (en sessionStorage: solo esta pestaña)
  let carro = [];
  try { carro = (JSON.parse(sessionStorage.getItem(GUARDA) || '[]') || []).filter((l) => MC.validaLinea(F, l).ok); } catch (_) { carro = []; }
  const guarda = () => { try { sessionStorage.setItem(GUARDA, JSON.stringify(carro)); } catch (_) { /* sin almacenamiento: sigue en memoria */ } };
  const mismaSel = (a, b) => JSON.stringify(a || {}) === JSON.stringify(b || {});
  const cuantos = () => carro.reduce((s, l) => s + l.cant, 0);
  const totalCarro = () => MC.redondea(carro.reduce((s, l) => { const r = MC.validaLinea(F, l); return s + (r.ok ? r.linea.importe : 0); }, 0));
  const piezas = (n) => `${n} ${n === 1 ? 'pieza' : 'piezas'}`;

  /** Añade una línea (o suma a la que ya hay igual). Devuelve true si entra. */
  function anadeLinea(l) {
    const r = MC.validaLinea(F, l); if (!r.ok) return false;
    const i = carro.findIndex((x) => x.id === l.id && mismaSel(x.sel, r.linea.sel) && (x.nota || '') === (r.linea.nota || ''));
    if (i >= 0) { const n = carro[i].cant + r.linea.cant; if (n > ((F.encargo || {}).maxUnidades || 30)) return false; carro[i].cant = n; }
    else carro.push({ id: l.id, cant: r.linea.cant, sel: r.linea.sel, nota: r.linea.nota || '' });
    guarda(); pinta(); gira();
    return true;
  }
  /** Cambia o quita (null) la línea k. */
  function fijaLinea(k, l) {
    if (k < 0 || k >= carro.length) return false;
    if (l === null) { carro.splice(k, 1); guarda(); pinta(); return true; }
    const r = MC.validaLinea(F, l); if (!r.ok) return false;
    carro[k] = { id: l.id, cant: r.linea.cant, sel: r.linea.sel, nota: r.linea.nota || '' }; guarda(); pinta(); return true;
  }
  function quitaUno(id) {
    for (let k = carro.length - 1; k >= 0; k--) if (carro[k].id === id) { const l = carro[k]; return fijaLinea(k, l.cant > 1 ? Object.assign({}, l, { cant: l.cant - 1 }) : null); }
    return false;
  }

  // ---------------------------------------------------------------- la flor: gira un pétalo cada vez que entra algo
  let giro = 0;
  function gira() { if (quieto()) return; giro += 72; $$('.flor-contador').forEach((f) => { f.style.transform = `rotate(${giro}deg)`; }); }

  // ---------------------------------------------------------------- pintar contadores, barra y hoja
  const P = (id) => MC.plato(F, id);
  const sinFoto = () => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('aria-hidden', 'true'); const u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', '#flor'); s.append(u); return s; };
  function foto(p, clase, lado) {
    if (p && p.foto) { const i = document.createElement('img'); i.src = `img/fotos/${p.foto}.webp`; i.alt = ''; i.width = lado; i.height = lado; i.loading = 'lazy'; i.className = clase; return i; }
    const d = document.createElement('span'); d.className = clase; d.append(sinFoto()); return d;
  }
  function boton(clase, icono, etiqueta) {
    const b = document.createElement('button'); b.type = 'button'; b.className = clase; b.setAttribute('aria-label', etiqueta);
    b.innerHTML = `<svg aria-hidden="true"><use href="#${icono}"/></svg>`; return b;
  }
  let totalAntes = null;
  function pinta() {
    const n = cuantos(), total = totalCarro();
    $('#cuenta').textContent = n ? String(n) : '';
    $('#abreEncargo').setAttribute('aria-label', n ? `Mi encargo: ${piezas(n)}, ${euros(total).replace('\u00a0', ' ')}` : 'Mi encargo, vacío');
    // contadores de la vitrina: unidades de ese producto, con cualquier opción
    $$('.prod').forEach((art) => {
      const id = art.dataset.id; const c = carro.filter((l) => l.id === id).reduce((s, l) => s + l.cant, 0);
      const caja = $('.cant', art); if (!caja) return;
      caja.dataset.cant = String(c); $('.cant-n', caja).textContent = String(c); $('.cant-menos', caja).disabled = c === 0;
    });
    // barra del móvil
    const barra = $('#barraMovil'); barra.hidden = !n; document.body.classList.toggle('con-barra', !!n);
    $('#barraResumen').textContent = n ? `${piezas(n)} · ${euros(total)}` : '';
    // hoja
    const hoja = $('#hojaEncargo');
    hoja.classList.toggle('vacia', !n);
    $('#vacio').hidden = !!n;
    $('#hojaSub').textContent = n ? `${piezas(n)} · para recoger en la tienda` : '';
    const ul = $('#lineas'); ul.textContent = '';
    carro.forEach((l, k) => {
      const p = P(l.id); const r = MC.validaLinea(F, l); if (!p || !r.ok) return;
      const li = document.createElement('li'); li.className = 'linea';
      const nom = document.createElement('span'); nom.className = 'linea-nombre'; nom.textContent = p.nombre;
      if (r.linea.eleccion) { const s = document.createElement('span'); s.className = 'linea-elec'; s.textContent = r.linea.eleccion; nom.append(s); }
      if (r.linea.nota) { const s = document.createElement('span'); s.className = 'linea-elec'; s.textContent = `«${r.linea.nota}»`; nom.append(s); }
      const imp = document.createElement('span'); imp.className = 'linea-imp'; imp.textContent = euros(r.linea.importe);
      const caja = document.createElement('div'); caja.className = 'cant'; caja.dataset.cant = String(l.cant);
      const menos = boton('cant-menos', l.cant === 1 ? 'i-papelera' : 'i-menos', l.cant === 1 ? `Quitar ${p.corto || p.nombre} del encargo` : `Quitar un ${p.corto || p.nombre}`);
      const out = document.createElement('output'); out.className = 'cant-n'; out.textContent = String(l.cant);
      const mas = boton('cant-mas', 'i-mas', `Añadir otro ${p.corto || p.nombre}`);
      menos.addEventListener('click', () => {
        if (l.cant === 1 && !quieto()) { li.classList.add('saliendo'); setTimeout(() => { fijaLinea(k, null); enfoca(); }, 240); }
        else { fijaLinea(k, l.cant > 1 ? Object.assign({}, l, { cant: l.cant - 1 }) : null); enfoca(); }
      });
      mas.addEventListener('click', () => { if (fijaLinea(k, Object.assign({}, l, { cant: l.cant + 1 }))) { gira(); enfoca('.cant-mas', k); } });
      caja.append(menos, out, mas);
      li.append(foto(p, 'linea-foto', 56), nom, imp, caja); ul.append(li);
    });
    const cifra = $('#totalCifra'); cifra.textContent = euros(total);
    if (totalAntes !== null && totalAntes !== total && !quieto()) { cifra.classList.remove('cambia'); void cifra.offsetWidth; cifra.classList.add('cambia'); }
    totalAntes = total;
  }
  // tras repintar, el foco vuelve a un sitio razonable dentro de la hoja
  function enfoca(sel, k) {
    const hoja = $('#hojaEncargo'); if (!hoja.open) return;
    const li = $$('#lineas .linea')[k ?? -1];
    (sel && li ? $(sel, li) : null)?.focus() || (carro.length ? $('#fDia') : $('#irVitrina'))?.focus();
  }

  // ---------------------------------------------------------------- vitrina: «− 1 +» y opciones
  const opc = $('#hojaOpciones');
  function pideOpciones(p, alAceptar) {
    const fs = $('#opcGrupos'); fs.textContent = '';
    $('#t-opc').textContent = p.nombre;
    for (const gid of p.grupos || []) {
      const g = MC.grupo(F, gid); if (!g) continue;
      const lg = document.createElement('legend'); lg.textContent = g.nombre; fs.append(lg);
      g.items.forEach((it, n) => {
        const lab = document.createElement('label'); lab.className = 'opc-item';
        const inp = document.createElement('input'); inp.type = 'radio'; inp.name = gid; inp.value = it.id; inp.required = true; if (n === 0) inp.checked = true;
        lab.append(inp, document.createTextNode(`${it.nombre}${Number(it.precio) ? ` (+${euros(it.precio)})` : ''}`)); fs.append(lab);
      });
    }
    opc.returnValue = '';
    opc.onclose = () => {
      if (opc.returnValue !== 'si') return;
      const sel = {}; for (const gid of p.grupos || []) { const v = $(`input[name="${gid}"]:checked`, opc); if (v) sel[gid] = [v.value]; }
      alAceptar(sel);
    };
    opc.showModal();
  }
  function anadir(id, origen) {
    const p = P(id); if (!p) return false;
    if ((p.grupos || []).length) { pideOpciones(p, (sel) => { anadeLinea({ id, cant: 1, sel, nota: '' }); origen && origen.focus && origen.focus(); }); return true; }
    return anadeLinea({ id, cant: 1, sel: {}, nota: '' });
  }
  $$('.prod').forEach((art) => {
    const id = art.dataset.id;
    $('.cant-mas', art)?.addEventListener('click', (ev) => anadir(id, ev.currentTarget));
    $('.cant-menos', art)?.addEventListener('click', (ev) => { quitaUno(id); if (ev.currentTarget.disabled) $('.cant-mas', art).focus(); });
  });

  // ---------------------------------------------------------------- hoja del encargo
  const hoja = $('#hojaEncargo');
  let devolverA = null;
  function abrePedido() {
    if (hoja.open) return;
    devolverA = document.activeElement;
    vista('encargo'); rellenaDias(); pinta();
    hoja.showModal();
    (carro.length ? $('#t-hoja') : $('#irVitrina')).focus?.();
  }
  $('#t-hoja').tabIndex = -1;
  const cierraHoja = () => hoja.close();
  hoja.addEventListener('close', () => { if (devolverA && document.contains(devolverA)) devolverA.focus({ preventScroll: true }); });
  hoja.addEventListener('click', (e) => { if (e.target === hoja) cierraHoja(); });
  $('#cierraEncargo').addEventListener('click', cierraHoja);
  $('#abreEncargo').addEventListener('click', abrePedido);
  $$('[data-abre-encargo]').forEach((b) => b.addEventListener('click', abrePedido));
  $('#irVitrina').addEventListener('click', () => { cierraHoja(); $('#vitrina').scrollIntoView({ behavior: quieto() ? 'auto' : 'smooth' }); });
  function vista(cual) {
    $('#vistaEncargo').hidden = cual !== 'encargo'; $('#vistaHecho').hidden = cual !== 'hecho';
    hoja.classList.toggle('terminado', cual === 'hecho');
    $('#t-hoja').textContent = 'Tu encargo';
    if (cual === 'hecho') $('#hojaSub').textContent = 'Demostración: no se ha enviado';
  }

  // ---------------------------------------------------------------- recogida: día y hora
  const fDia = $('#fDia'), fHora = $('#fHora');
  const GF = 'pm-datos'; // lo escrito en el formulario, solo en esta pestaña (W0042)
  function rellenaDias() {
    const dias = MC.diasRecogida(F); const previo = fDia.value || (JSON.parse(sessionStorage.getItem(GF) || '{}').fecha || '');
    fDia.textContent = '';
    const o0 = new Option('Elige un día', ''); fDia.append(o0);
    for (const d of dias) fDia.append(new Option(d.txt.charAt(0).toUpperCase() + d.txt.slice(1), d.fecha));
    if (dias.some((d) => d.fecha === previo)) fDia.value = previo;
    rellenaHoras();
  }
  function rellenaHoras() {
    const previo = fHora.value || (JSON.parse(sessionStorage.getItem(GF) || '{}').hora || '');
    fHora.textContent = '';
    if (!fDia.value) { fHora.append(new Option('Primero elige el día', '')); fHora.disabled = true; return; }
    fHora.disabled = false;
    fHora.append(new Option('Elige una hora', ''));
    for (const h of MC.horasDe(F, fDia.value)) fHora.append(new Option(h, h));
    if ([...fHora.options].some((o) => o.value === previo)) fHora.value = previo;
  }
  fDia.addEventListener('change', () => { rellenaHoras(); limpiaError('fecha'); guardaDatos(); });
  fHora.addEventListener('change', () => { limpiaError('hora'); guardaDatos(); });
  const CAMPO = { fecha: ['#fDia', '#eDia'], hora: ['#fHora', '#eHora'], nombre: ['#fNombre', '#eNombre'], telefono: ['#fTel', '#eTel'] };
  function limpiaError(c) { const [i, e] = CAMPO[c]; $(i).removeAttribute('aria-invalid'); $(e).textContent = ''; }
  ['nombre', 'telefono'].forEach((c) => $(CAMPO[c][0]).addEventListener('input', () => { limpiaError(c); guardaDatos(); }));
  $('#fNota').addEventListener('input', guardaDatos);
  function guardaDatos() { try { sessionStorage.setItem(GF, JSON.stringify({ fecha: fDia.value, hora: fHora.value, nombre: $('#fNombre').value, telefono: $('#fTel').value, nota: $('#fNota').value })); } catch (_) { /* nada */ } }
  try { const d = JSON.parse(sessionStorage.getItem(GF) || '{}'); $('#fNombre').value = d.nombre || ''; $('#fTel').value = d.telefono || ''; $('#fNota').value = d.nota || ''; } catch (_) { /* nada */ }

  // ---------------------------------------------------------------- enviar (demostración: se guarda aquí y se confirma)
  let ultimo = null;
  try { const v = JSON.parse(localStorage.getItem(ENVIADOS) || '[]'); ultimo = v[v.length - 1] || null; } catch (_) { ultimo = null; }
  const form = $('#formEncargo'), envia = $('#enviaEncargo'), aviso = $('#avisoForm');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    aviso.textContent = '';
    Object.keys(CAMPO).forEach(limpiaError);
    if (form.elements._honey.value) return; // trampa para robots (W0007)
    const enc = { lineas: carro, recogida: { fecha: fDia.value, hora: fHora.value }, nombre: $('#fNombre').value, telefono: $('#fTel').value, nota: $('#fNota').value };
    const r = MC.validaEncargo(F, enc);
    if (!r.ok) {
      const campos = Object.keys(r.campos || {});
      for (const c of campos) { const [i, er] = CAMPO[c]; $(i).setAttribute('aria-invalid', 'true'); $(er).textContent = r.campos[c]; }
      const otros = r.errores.filter((x) => !campos.length || !/día|hora|nombre|teléfono/i.test(x));
      aviso.textContent = otros.length ? otros.join('. ') : 'Revisa los campos marcados.';
      if (campos.length) $(CAMPO[campos[0]][0]).focus(); else if (fHora.options.length <= 1 && fDia.value) fDia.focus();
      return;
    }
    envia.disabled = true; envia.textContent = 'Enviando…';
    setTimeout(() => {
      try {
        ultimo = Object.assign({ codigo: MC.codigo(), creado: new Date().toISOString() }, r.encargo);
        try { const v = JSON.parse(localStorage.getItem(ENVIADOS) || '[]'); v.push(ultimo); localStorage.setItem(ENVIADOS, JSON.stringify(v.slice(-5))); } catch (_) { /* nada */ }
        carro = []; guarda(); pinta();
        try { const d = JSON.parse(sessionStorage.getItem(GF) || '{}'); delete d.fecha; delete d.hora; delete d.nota; sessionStorage.setItem(GF, JSON.stringify(d)); } catch (_) { /* nada */ }
        $('#fNota').value = '';
        abreConfirmacion();
      } finally { envia.disabled = false; envia.textContent = 'Enviar encargo'; }
    }, quieto() ? 0 : 650);
  });
  function abreConfirmacion() {
    if (!ultimo) return false;
    if (!hoja.open) { devolverA = document.activeElement; hoja.showModal(); }
    vista('hecho');
    const u = ultimo;
    $('#hechoCuando').textContent = `A nombre de ${u.nombre}. Recógelo ${MC.fechaTxt(u.recogida.fecha)} a las ${u.recogida.hora} en ${F.direccion}. Código ${u.codigo}.`;
    const ul = $('#hechoLineas'); ul.textContent = '';
    for (const l of u.lineas) { const li = document.createElement('li'); const a = document.createElement('span'); a.textContent = `${l.cant} × ${l.nombre}${l.eleccion ? ` (${l.eleccion})` : ''}`; const b = document.createElement('span'); b.textContent = euros(l.importe); li.append(a, b); ul.append(li); }
    $('#hechoTotal').textContent = `Total: ${euros(u.total)} · pagas al recogerlo`;
    const v = $('#vistaHecho'); v.focus({ preventScroll: true }); $('#hojaCuerpo').scrollTop = 0;
    return true;
  }
  $('#otroEncargo').addEventListener('click', () => { vista('encargo'); rellenaDias(); pinta(); $('#t-hoja').focus(); });
  $('#copiaEncargo').addEventListener('click', async (e) => {
    if (!ultimo) return; const u = ultimo;
    const txt = `Encargo ${u.codigo} · ${F.nombre}\nRecogida: ${MC.fechaTxt(u.recogida.fecha)} a las ${u.recogida.hora}\nA nombre de: ${u.nombre}\n${u.lineas.map((l) => `${l.cant} × ${l.nombre}${l.eleccion ? ` (${l.eleccion})` : ''}`).join('\n')}\nTotal: ${euros(u.total).replace('\u00a0', ' ')}`;
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText(txt); b.textContent = 'Copiado'; } catch (_) { b.textContent = 'No se ha podido copiar'; }
    setTimeout(() => { b.textContent = 'Copiar el encargo'; }, 2200);
  });

  // ---------------------------------------------------------------- detalles de la página
  // «Hoy» en el héroe: solo si el día de hoy está comprobado (nada de «abierto ahora» sacado de un horario supuesto)
  (() => {
    const t = MC.ahora(); const conf = F.horarioConfirmado || (F.diasConfirmados || []).includes(t.dia);
    const h = F.horario[t.dia]; const p = $('#hoy');
    const fila = $(`.horario tr[data-dia="${t.dia}"]`); if (fila) fila.classList.add('hoy');
    if (!p) return;
    if (conf) { p.textContent = ''; const b = document.createElement('b'); b.textContent = 'Hoy'; p.append(b, ` · ${h.tramos.length ? MC.tramosTxt(h.tramos) : 'cerrado'}`); }
    else p.textContent = 'Horario en «Visítanos» (por confirmar con la tienda)';
  })();
  // borde de la cabecera al bajar y saltos de la vitrina marcados
  const cab = $('#cab');
  const enPortada = () => document.body.classList.toggle('en-portada', scrollY < innerHeight * 0.6);
  addEventListener('scroll', () => { cab.classList.toggle('con-borde', scrollY > 8); enPortada(); }, { passive: true }); enPortada();
  const saltos = $$('.saltos a');
  if ('IntersectionObserver' in window && saltos.length) {
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) saltos.forEach((a) => a.setAttribute('aria-current', a.getAttribute('href') === `#${e.target.id}` ? 'true' : 'false'));
    }, { rootMargin: '-40% 0px -55% 0px' });
    $$('.parte').forEach((s) => io.observe(s));
  }

  pinta();
  window.MCWeb = { anadir, anadeLinea, quitaUno, fijaLinea, abreFicha: (id) => { const el = document.getElementById(`p-${id}`); if (el) { el.scrollIntoView({ behavior: quieto() ? 'auto' : 'smooth', block: 'center' }); el.classList.remove('resalta'); void el.offsetWidth; el.classList.add('resalta'); } }, abrePedido, abreConfirmacion, ultimo: () => ultimo, F: () => F, carro: () => carro, totalCarro, cuantos };
})();
