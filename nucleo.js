/* La Pâtisserie de Mónica · núcleo común de la web y el asistente (sin dependencias).
   Sale del núcleo de MentaCanela: una sola forma de calcular precios, validar un encargo y saber si está abierto, para que web,
   asistente y (más adelante) panel digan lo mismo (Memoria general P04). En producción el servidor repetirá este cálculo (P21):
   el navegador nunca decide lo que se cobra. Aquí no hay mesas: el encargo se recoge en la tienda a una hora elegida. */
(function (raiz) {
  'use strict';
  const euros = (x) => `${(Math.round(Number(x) * 100) / 100).toFixed(2).replace('.', ',')}\u00a0€`;
  const norm = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const redondea = (x) => Math.round(Number(x) * 100) / 100;
  const DIAS = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  // ------------------------------------------------------------ hora de Madrid (reloj inyectable para las pruebas)
  let relojFijo = null;
  function ahora(en) {
    const d = en != null ? new Date(en) : relojFijo ? new Date(relojFijo) : new Date();
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map((x) => [x.type, x.value]));
    return { dia: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(p.weekday), min: Number(p.hour) * 60 + Number(p.minute), fecha: `${p.year}-${p.month}-${p.day}` };
  }
  const aMin = (h) => { const [a, b] = String(h).split(':').map(Number); return a * 60 + (b || 0); };
  const aHora = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const horaTxt = (h) => h;
  const tramosTxt = (t) => (t && t.length ? t.map(([a, c]) => `${a}–${c}`).join(' y ') : 'cerrado');
  /** Día de la semana (0 = lunes) de una fecha AAAA-MM-DD. */
  const diaDe = (fecha) => { const [y, m, d] = fecha.split('-').map(Number); return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7; };
  const sumaDias = (fecha, n) => { const [y, m, d] = fecha.split('-').map(Number); const x = new Date(Date.UTC(y, m - 1, d + n)); return x.toISOString().slice(0, 10); };
  /** «hoy», «mañana» o «el jueves 24 de diciembre» */
  function fechaTxt(fecha, t = ahora()) {
    if (fecha === t.fecha) return 'hoy';
    if (fecha === sumaDias(t.fecha, 1)) return 'mañana';
    const [, m, d] = fecha.split('-').map(Number);
    return `el ${['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'][diaDe(fecha)]} ${d} de ${MESES[m - 1]}`;
  }

  /** ¿Abierto ahora? { abierto, dia, hasta } o { abierto:false, dia, abre:'hoy a las 16:00' | 'el martes a las 10:00' } */
  function estado(F, t = ahora()) {
    const H = F.horario || [];
    const tr = (H[t.dia] && H[t.dia].tramos) || [];
    for (const [a, c] of tr) if (t.min >= aMin(a) && t.min < aMin(c)) return { abierto: true, dia: t.dia, hasta: c };
    const luego = tr.find(([a]) => aMin(a) > t.min);
    if (luego) return { abierto: false, dia: t.dia, abre: `hoy a las ${luego[0]}` };
    for (let i = 1; i <= 7; i++) {
      const d = (t.dia + i) % 7; const x = (H[d] && H[d].tramos) || [];
      if (x.length) return { abierto: false, dia: t.dia, abre: `${i === 1 ? 'mañana' : `el ${String(H[d].dia).toLowerCase()}`} a las ${x[0][0]}`, diaAbre: d };
    }
    return { abierto: false, dia: t.dia, abre: null };
  }

  // ------------------------------------------------------------ recogida: días y horas que se pueden elegir
  /** Horas de recogida de una fecha: cada `paso` minutos dentro de cada tramo (la última, media hora antes de cerrar), y si es
      hoy, a partir de ahora + margen. */
  function horasDe(F, fecha, t = ahora()) {
    const E = F.encargo || {}; const paso = E.paso || 30; const margen = E.margenMin ?? 60;
    const tr = ((F.horario || [])[diaDe(fecha)] || {}).tramos || [];
    const desde = fecha === t.fecha ? t.min + margen : -1;
    const v = [];
    for (const [a, c] of tr) for (let m = aMin(a); m <= aMin(c) - paso; m += paso) if (m >= desde) v.push(aHora(m));
    return v;
  }
  /** Días con alguna hora libre en los próximos `diasVista` días: [{ fecha, txt, horas }] */
  function diasRecogida(F, t = ahora()) {
    const n = (F.encargo || {}).diasVista || 7; const v = [];
    for (let i = 0; i < n; i++) { const fecha = sumaDias(t.fecha, i); const horas = horasDe(F, fecha, t); if (horas.length) v.push({ fecha, txt: fechaTxt(fecha, t), horas }); }
    return v;
  }

  // ------------------------------------------------------------ carta
  function platos(F) { const v = []; for (const s of F.secciones || []) for (const p of s.platos || []) v.push(Object.assign({}, p, { sec: s.id, secNombre: s.nombre })); return v; }
  function plato(F, id) { for (const s of F.secciones || []) for (const p of s.platos || []) if (p.id === id) return Object.assign({}, p, { sec: s.id, secNombre: s.nombre }); return null; }
  function grupo(F, id) { return (F.grupos || {})[id] || null; }
  function fotoSel(p) { return (p && p.foto) || ''; }
  /** En una pastelería todo se puede encargar a cualquier hora: se deja la función para el asistente heredado. */
  function fueraDeHora() { return null; }
  function desde(F, p) {
    let x = Number(p.precio) || 0;
    for (const gid of p.grupos || []) { const g = grupo(F, gid); if (!g || !g.obligatorio || g.tipo !== 'uno') continue; x += Math.min(...g.items.map((i) => Number(i.precio) || 0)); }
    return redondea(x);
  }
  const tieneSuplementos = (F, p) => (p.grupos || []).some((gid) => { const g = grupo(F, gid); return g && g.tipo === 'uno' && g.items.some((i) => Number(i.precio) > 0); });
  function precioUnidad(F, p, sel) {
    let x = Number(p.precio) || 0;
    for (const gid of p.grupos || []) { const g = grupo(F, gid); if (!g) continue; for (const iid of (sel && sel[gid]) || []) { const it = g.items.find((i) => i.id === iid); if (it) x += Number(it.precio) || 0; } }
    return redondea(x);
  }
  function eleccionTxt(F, p, sel) {
    const v = [];
    for (const gid of p.grupos || []) { const g = grupo(F, gid); if (!g) continue; for (const iid of (sel && sel[gid]) || []) { const it = g.items.find((i) => i.id === iid); if (it) v.push(`${it.nombre}${Number(it.precio) > 0 ? ` (+${euros(it.precio)})` : ''}`); } }
    return v.join(' · ');
  }
  const limpia = (s, n) => String(s || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
  /** Valida una línea { id, cant, sel, nota }. Devuelve { ok, error, linea } con el precio calculado aquí. */
  function validaLinea(F, l) {
    if (!l || typeof l !== 'object') return { ok: false, error: 'Línea vacía' };
    const p = plato(F, String(l.id || ''));
    if (!p) return { ok: false, error: 'Ese producto ya no está en la vitrina' };
    if (p.oculto) return { ok: false, error: `${p.nombre} ya no está en la vitrina` };
    if (p.agotado) return { ok: false, error: `${p.nombre} está agotado` };
    const max = (F.encargo || {}).maxUnidades || 30;
    const cant = Math.floor(Number(l.cant));
    if (!(cant >= 1 && cant <= max)) return { ok: false, error: `Cantidad entre 1 y ${max}` };
    const sel = {};
    for (const gid of p.grupos || []) {
      const g = grupo(F, gid); if (!g) continue;
      const elegidos = [...new Set(((l.sel && l.sel[gid]) || []).map(String))].filter((iid) => g.items.some((i) => i.id === iid));
      const min = g.tipo === 'uno' ? (g.obligatorio ? 1 : 0) : (g.min || 0);
      const mx = g.tipo === 'uno' ? 1 : (g.max || g.items.length);
      if (elegidos.length < min) return { ok: false, error: `${p.corto || p.nombre}: elige ${g.tipo === 'uno' ? 'una opción' : `${min}`} en «${g.nombre.replace(/[¿?]/g, '')}»` };
      if (elegidos.length > mx) return { ok: false, error: `${p.corto || p.nombre}: como mucho ${mx} en «${g.nombre}»` };
      if (elegidos.length) sel[gid] = elegidos;
    }
    const nota = limpia(l.nota, 140);
    const unidad = precioUnidad(F, p, sel);
    return { ok: true, linea: { id: p.id, nombre: p.corto || p.nombre, cant, sel, eleccion: eleccionTxt(F, p, sel), nota, unidad, importe: redondea(unidad * cant) } };
  }
  const TEL = /^(?:\+?34)?[6789]\d{8}$/;
  /** Valida un encargo entero y recalcula el total.
      enc = { lineas, recogida: { fecha:'AAAA-MM-DD', hora:'HH:MM' }, nombre, telefono, nota } */
  function validaEncargo(F, enc, t = ahora()) {
    const lineas = []; const errores = []; const campos = {};
    if (!enc || !Array.isArray(enc.lineas) || !enc.lineas.length) return { ok: false, errores: ['Tu encargo está vacío'], campos };
    if (enc.lineas.length > 40) return { ok: false, errores: ['Demasiadas líneas en un encargo'], campos };
    for (const l of enc.lineas) { const r = validaLinea(F, l); if (r.ok) lineas.push(r.linea); else errores.push(r.error); }
    const rec = enc.recogida || {};
    const fecha = /^\d{4}-\d{2}-\d{2}$/.test(rec.fecha || '') ? rec.fecha : '';
    const hora = /^\d{2}:\d{2}$/.test(rec.hora || '') ? rec.hora : '';
    if (!fecha) { errores.push('Elige el día de recogida'); campos.fecha = 'Elige un día'; }
    else if (!diasRecogida(F, t).some((d) => d.fecha === fecha)) { errores.push('Ese día no se puede recoger'); campos.fecha = 'Ese día la tienda no abre o ya no da tiempo'; }
    if (fecha && !hora) { errores.push('Elige la hora de recogida'); campos.hora = 'Elige una hora'; }
    else if (fecha && hora && !horasDe(F, fecha, t).includes(hora)) { errores.push('A esa hora no se puede recoger'); campos.hora = 'Esa hora ya no está libre'; }
    const nombre = limpia(enc.nombre, 60);
    if (nombre.length < 2) { errores.push('Escribe tu nombre'); campos.nombre = 'Escribe tu nombre para que lo tengan preparado'; }
    const telefono = String(enc.telefono || '').replace(/[\s.-]/g, '');
    if (!TEL.test(telefono)) { errores.push('Escribe un teléfono válido'); campos.telefono = 'Un teléfono de 9 cifras, por si hay que avisarte'; }
    if (errores.length) return { ok: false, errores, campos };
    const total = redondea(lineas.reduce((s, l) => s + l.importe, 0));
    return { ok: true, encargo: { recogida: { fecha, hora }, nombre, telefono, lineas, total, nota: limpia(enc.nota, 200) } };
  }
  function codigo() { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; const r = new Uint32Array(5); (raiz.crypto || require('crypto').webcrypto).getRandomValues(r); return [...r].map((x) => A[x % A.length]).join(''); }
  const ESTADOS = { nuevo: 'Recibido', preparando: 'Preparando', listo: 'Listo para recoger', recogido: 'Recogido', cancelado: 'Anulado' };
  function cartaValida(F) {
    try {
      if (!F || !Array.isArray(F.secciones) || !F.secciones.length || F.secciones.length > 30) return false;
      let n = 0;
      for (const s of F.secciones) {
        if (!s || typeof s.id !== 'string' || typeof s.nombre !== 'string' || !Array.isArray(s.platos)) return false;
        for (const p of s.platos) { n++; if (!p || typeof p.id !== 'string' || typeof p.nombre !== 'string' || !(Number(p.precio) > 0) || Number(p.precio) > 500) return false; }
      }
      return n > 0 && n <= 400 && Array.isArray(F.horario) && F.horario.length === 7;
    } catch (_) { return false; }
  }
  const api = { euros, norm, redondea, DIAS, ahora, aMin, aHora, horaTxt, tramosTxt, diaDe, sumaDias, fechaTxt, estado, horasDe, diasRecogida, platos, plato, grupo, fotoSel, fueraDeHora, desde, tieneSuplementos, precioUnidad, eleccionTxt, validaLinea, validaEncargo, codigo, ESTADOS, cartaValida,
    fijaReloj(x) { relojFijo = x; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.MC = api;
})(typeof window !== 'undefined' ? window : globalThis);
