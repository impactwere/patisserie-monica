/* La Pâtisserie de Mónica · plantillas de la vitrina. Las usa construir.py (con node, para la versión
   estática de index.html) y web.js: así las dos pintan exactamente lo mismo (W0067). Todo dato pasa por esc() (W0006). */
(function (raiz) {
  'use strict';
  const MC = raiz.MC || (typeof require !== 'undefined' ? require('./nucleo.js') : null);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ICO_MAS = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>';
  const foto = (f) => `img/fotos/${encodeURIComponent(f)}.webp`;
  // la misma pieza recortada y vista desde arriba: es la que cae en la caja (portada, «Mi encargo» y confirmación)
  const recorte = (f) => `img/piezas/${encodeURIComponent(f)}.webp`;
  // iconos dibujados por GPT para la propuesta (img/iconos): los 14 alérgenos de la UE, solo si la tienda los marca
  const ALERGENOS = [
    ['gluten', 'Gluten'], ['crustaceos', 'Crustáceos'], ['huevos', 'Huevos'], ['pescado', 'Pescado'], ['cacahuetes', 'Cacahuetes'],
    ['soja', 'Soja'], ['lacteos', 'Lácteos'], ['frutos-cascara', 'Frutos de cáscara'], ['apio', 'Apio'], ['mostaza', 'Mostaza'],
    ['sesamo', 'Sésamo'], ['sulfitos', 'Sulfitos'], ['altramuces', 'Altramuces'], ['moluscos', 'Moluscos'],
  ];
  const NOMBRE_AL = Object.fromEntries(ALERGENOS);
  const icoAl = (id) => `img/iconos/al-${encodeURIComponent(id)}.webp`;
  /** Alérgenos que el local ha marcado en el producto (desde el panel). Sin marcar: no se pinta nada (P02: no se inventa). */
  function alergIcos(p, tam = 20) {
    const l = (p.alergenos || []).filter((a) => NOMBRE_AL[a]);
    if (!l.length) return '';
    return `<span class="alergs" aria-label="Alérgenos: ${esc(l.map((a) => NOMBRE_AL[a]).join(', '))}">${l.map((a) => `<img src="${icoAl(a)}" alt="" title="${esc(NOMBRE_AL[a])}" width="${tam}" height="${tam}" loading="lazy" decoding="async">`).join('')}</span>`;
  }

  function precioTxt(F, p) {
    const d = MC.desde(F, p);
    return `${MC.tieneSuplementos(F, p) ? '<small>desde</small> ' : ''}${esc(MC.euros(d))}`;
  }
  function etiquetas(F, p, max = 2) {
    const l = (p.etiquetas || []).filter((e) => F.etiquetas && F.etiquetas[e] && e !== 'alcohol').slice(0, max);
    return l.length ? `<p class="etqs">${l.map((e) => `<span class="etq etq-${esc(e)}">${esc(F.etiquetas[e].txt)}</span>`).join('')}</p>` : '';
  }
  function estadoPlato(p) { return p.agotado ? '<span class="agotado">Agotado</span>' : ''; }

  function tarjeta(F, p, ancho = 4) {
    const n = p.corto || p.nombre;
    return `<article class="plato a${ancho}${p.agotado ? ' es-agotado' : ''}" id="p-${esc(p.id)}" data-id="${esc(p.id)}">`
      + `<button class="plato-abre" type="button" data-abre="${esc(p.id)}" aria-label="Ver ${esc(n)}">`
      + `<img src="${foto(p.foto)}" alt="" width="800" height="800" loading="lazy" decoding="async"></button>`
      + `<div class="plato-txt"><h4 class="plato-n">${esc(n)}</h4>${p.desc ? `<p class="plato-d">${esc(p.desc)}</p>` : ''}${alergIcos(p)}</div>`
      + `<div class="plato-pie"><span class="pr"${F.preciosConfirmados ? '' : ' data-assumed'}>${precioTxt(F, p)}</span>${estadoPlato(p)}`
      + `<button class="mas" type="button" data-anade="${esc(p.id)}" aria-label="Añadir ${esc(n)}"${p.agotado ? ' disabled' : ''}>${ICO_MAS}</button></div></article>`;
  }
  // Ancho de cada pieza en una rejilla de 12 columnas: cada parte de la vitrina tiene su ritmo, no tres tarjetas iguales.
  const RITMO = { 1: [12], 2: [7, 5], 3: [3, 3, 6], 4: [7, 5, 5, 7], 5: [5, 7, 4, 4, 4] };
  function fila(F, p) {
    const n = p.corto || p.nombre;
    return `<li class="fila${p.agotado ? ' es-agotado' : ''}" id="p-${esc(p.id)}" data-id="${esc(p.id)}">`
      + `<button class="fila-abre" type="button" data-abre="${esc(p.id)}"><span class="fila-n">${esc(n)}</span>${p.desc ? `<span class="fila-d">${esc(p.desc)}</span>` : ''}${etiquetas(F, p, 1)}${alergIcos(p, 18)}</button>`
      + `<span class="pr"${F.preciosConfirmados ? "" : " data-assumed"}>${precioTxt(F, p)}</span>${estadoPlato(p)}`
      + `<button class="mas" type="button" data-anade="${esc(p.id)}" aria-label="Añadir ${esc(n)}"${p.agotado ? ' disabled' : ''}>${ICO_MAS}</button></li>`;
  }
  function cartaHTML(F) {
    return F.secciones.map((s) => {
      const vis = s.platos.filter((p) => !p.oculto);
      if (!vis.length) return '';
      const conFoto = vis.filter((p) => p.foto), sinFoto = vis.filter((p) => !p.foto);
      return `<section class="bloque" id="s-${esc(s.id)}" data-sec="${esc(s.id)}" aria-labelledby="t-${esc(s.id)}">`
        + `<div class="bloque-cab"><h3 class="bloque-t" id="t-${esc(s.id)}">${esc(s.nombre)}</h3>`
        + `${s.soloHasta ? `<span class="hasta" data-hasta="${esc(s.soloHasta)}">Hasta las ${esc(s.soloHasta)}</span>` : ''}`
        + `${s.intro ? `<p class="bloque-intro">${esc(s.intro)}</p>` : ''}</div>`
        + `${conFoto.length ? `<div class="tarjetas">${conFoto.map((p, i) => tarjeta(F, p, (RITMO[conFoto.length] || [])[i] || 4)).join('')}</div>` : ''}`
        + `${sinFoto.length ? `<ul class="filas">${sinFoto.map((p) => fila(F, p)).join('')}</ul>` : ''}</section>`;
    }).join('');
  }
  function saltosHTML(F) {
    return F.secciones.filter((s) => s.platos.some((p) => !p.oculto)).map((s) => `<a href="#s-${esc(s.id)}">${esc(s.salto || s.corto || s.nombre)}</a>`).join('');
  }
  // El cartel de la puerta: los días seguidos con las mismas horas van en una fila («Lunes y martes»). Lo que no está
  // comprobado lo dice con palabras (no se inventa un horario). La línea del día de hoy la pinta web.js.
  const DESDE = 9 * 60, HASTA = 20 * 60;
  const enX = (m) => Math.round((Math.min(HASTA, Math.max(DESDE, m)) - DESDE) / (HASTA - DESDE) * 1000) / 10;
  function horarioHTML(F) {
    const conf = (i) => !!(F.horarioConfirmado || (F.diasConfirmados || []).includes(i));
    const grupos = [];
    F.horario.forEach((h, i) => {
      const clave = JSON.stringify([h.tramos || [], conf(i)]), g = grupos[grupos.length - 1];
      if (g && g.clave === clave) g.dias.push(i); else grupos.push({ clave, dias: [i], tramos: h.tramos || [], ok: conf(i) });
    });
    const cols = Math.max(1, ...grupos.map((g) => g.tramos.length));
    return `<tbody>${grupos.map((g) => {
      const n = g.dias.map((i) => F.horario[i].dia), u = n[n.length - 1].toLowerCase();
      const dias = n.length === 1 ? n[0] : `${n[0]} ${n.length === 2 ? 'y' : 'a'} ${u}`;
      const horas = g.tramos.length
        ? g.tramos.map(([a, c], i) => `<td${i === g.tramos.length - 1 && g.tramos.length < cols ? ` colspan="${cols - i}"` : ''}>${esc(a)}–${esc(c)}</td>`).join('')
        : `<td colspan="${cols}">Cerrado</td>`;
      return `<tr data-dias="${g.dias.join(' ')}"${g.ok ? '' : ' data-assumed'}><th scope="row">${esc(dias)}${g.ok ? '' : '<small>por confirmar</small>'}</th>${horas}</tr>`;
    }).join('')}</tbody>`;
  }
  // Lo que conviene saber antes de encargar (textos propios de la web; no se importan reseñas de nadie).
  function consejosHTML(F) {
    return (F.consejos || []).map((r) => `<div${r.id ? ` id="${esc(r.id)}"` : ''}><dt>${esc(r.nombre)}</dt><dd>${esc(r.texto)}</dd></div>`).join('');
  }
  const api = { esc, foto, recorte, cartaHTML, saltosHTML, consejosHTML, horarioHTML, precioTxt, enX, ALERGENOS, NOMBRE_AL, icoAl, alergIcos };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.MCPlantillas = api;
})(typeof window !== 'undefined' ? window : globalThis);
