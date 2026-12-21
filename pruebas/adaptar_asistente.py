"""Crea asistente.js de la pastelería a partir del de MentaCanela (una sola vez; queda como registro de qué se cambió).
Cada reemplazo es exacto y debe aparecer UNA vez (W0023)."""
import pathlib, re, sys

ORIGEN = pathlib.Path(__file__).resolve().parents[3] / 'MentaCanela' / 'WEB_mentacanela' / 'asistente.js'
DESTINO = pathlib.Path(__file__).resolve().parents[1] / 'asistente.js'
s = ORIGEN.read_text(encoding='utf-8')


def r(a, b, n=1):
    global s
    c = s.count(a)
    if c != n:
        sys.exit(f'Se esperaban {n} y hay {c}: {a[:90]!r}')
    s = s.replace(a, b)


def rx(patron, b):
    global s
    m = re.findall(patron, s, flags=re.S)
    if len(m) != 1:
        sys.exit(f'Patrón con {len(m)} coincidencias: {patron[:90]!r}')
    s = re.sub(patron, lambda _: b, s, flags=re.S)


# ---------------------------------------------------------------- cabecera
rx(r'^/\* MentaCanela · asistente.*?\*/', '''/* La Pâtisserie de Mónica · asistente de la vitrina (en el navegador, sin IA externa: responde con los datos de ficha.json).
   Sale del asistente de MentaCanela (86 conversaciones probadas) y aplica la Memoria general: primero el 112 ante una reacción
   (P01), nada de alérgenos ni «sin gluten» asegurados (P02), nunca inventar (P03: tartas por encargo, envío, café → «no lo
   tengo»), todas las preguntas del mensaje con su precio y total (P05, P06), «¿y qué lleva?» sobre el último (P08), negaciones
   antes de añadir (P13), aquí no se cobra nada y «ya he pagado» no se da por hecho (P18, P19), quejas con disculpa y persona
   (P22, P23), pedir una persona va antes que nada (W0080) y el texto del visitante siempre como texto (W0006).
   Diferencia con MentaCanela: no hay mesas ni desayunos; lo que se pide va a un encargo para recoger en la tienda. */''')

# ---------------------------------------------------------------- vocabulario
r("const NO_CARTA = /^(tortilla\\w*|patata\\w*|churro\\w*|porra\\w*|pizza\\w*|hamburguesa\\w*|ensalada\\w*|paella\\w*|bocadillo\\w*|pincho\\w*|tapa\\w*|racion\\w*|caldo\\w*|sopa\\w*|cocido\\w*|menu\\w*|torrija\\w*|magdalena\\w*|donut\\w*|napolitana\\w*|palmera\\w*|tortita\\w*)$/;",
  "const NO_CARTA = /^(tortilla\\w*|patata\\w*|churro\\w*|porra\\w*|pizza\\w*|hamburguesa\\w*|ensalada\\w*|paella\\w*|bocadillo\\w*|sandwich\\w*|pincho\\w*|tapa\\w*|racion\\w*|menu\\w*|torrija\\w*|magdalena\\w*|donut\\w*|roscon\\w*|empanada\\w*|brownie\\w*|muffin\\w*|bizcocho\\w*|macaron\\w*|tortita\\w*|gofre\\w*|crepe\\w*|helado\\w*)$/;")
rx(r"const INGLES = \[.*?\];\n", "const INGLES = [[/\\bhow much is (it|that|everything|all|the total)\\b/g, 'cuanto es todo'], [/\\bchocolate chip cookies?\\b/g, 'cookie de chocolate'], [/\\bdouble chocolate\\b/g, 'doble chocolate'], [/\\bcinnamon rolls?\\b/g, 'rol de canela'], [/\\bcheesecakes?\\b/g, 'tarta de queso'], [/\\blemon (tart|pie)s?\\b/g, 'tartaleta de limon'], [/\\bbox of (six|6) cookies\\b/g, 'caja de 6 cookies'], [/\\b(i want|i would like|i d like|id like|can i have|can i get|could i have|we want|we would like)\\b/g, 'quiero'], [/\\bhow much\\b/g, 'cuanto'], [/\\bdo you have\\b/g, 'teneis'], [/\\bcookies\\b/g, 'cookie'], [/\\bcroissants\\b/g, 'croissant'], [/\\bplease\\b/g, 'por favor'], [/\\bwith\\b/g, 'con'], [/\\bwithout\\b/g, 'sin'], [/\\bone\\b/g, 'un'], [/\\btwo\\b/g, 'dos'], [/\\bthree\\b/g, 'tres'], [/\\band\\b/g, 'y']];\n")
r("const esIngles = (t) => (t.match(/\\b(the|please|with|coffee|tea|how|much|i want|i would|do you|can i|have|and|one|two|milk|bill|thanks|thank you|is|it|what|is it)\\b/g) || []).length >= 2;",
  "const esIngles = (t) => (t.match(/\\b(the|please|with|how|much|i want|i would|do you|can i|have|and|one|two|thanks|thank you|is|it|what|is it|box|pick up)\\b/g) || []).length >= 2;")
r("if (esIngles(t) || /\\b(coffees?|please|can i|could i|i d like|carrot cake|do you have)\\b/.test(t)) {",
  "if (esIngles(t) || /\\b(please|can i|could i|i d like|cinnamon roll|cheesecake|do you have)\\b/.test(t)) {")
r("hora horas personas gente amigos total todo todos todas venga claro perfecto genial bueno buena mesa llevar lleva llevan precio precios euros recomiendas recomienda tenéis hacéis'",
  "hora horas personas gente amigos total todo todos todas venga claro perfecto genial bueno buena llevar lleva llevan precio precios euros recomiendas recomienda encargo encargar encargos recoger recogida reservar apartar tienda'")

# ---------------------------------------------------------------- respuestas base
r("const INICIO = () => [btn('¿Qué tartas tenéis?'), btn('¿Qué me recomiendas?'), btn('Desayunos'), btn('Opciones sin gluten', 'sin gluten'), btn('¿Abrís hoy?'), btn('¿Cómo pido desde la mesa?')];",
  "const INICIO = () => [btn('¿Qué me recomiendas?'), btn('¿Qué cookies tenéis?'), btn('¿Cómo encargo?'), btn('¿Abrís hoy?'), btn('Opciones sin gluten', 'sin gluten'), btn('Hablar con una persona')];")
rx(r"  function horarioDe\(t\) \{.*?\n  \}\n  function lista", '''  function horarioDe(t) {
    const f = F(); const e = MC.estado(f); const H = f.horario;
    const conf = (d) => f.horarioConfirmado || (f.diasConfirmados || []).includes(d);
    const nota = (d) => (conf(d) ? '' : `\\n\\n(Ese día está *por confirmar*: solo el lunes está comprobado. Antes de ir, llama al *${tel()}*.)`);
    if (/\\b(festivo|festivos|navidad|nochebuena|nochevieja|ano nuevo|reyes|puente|semana santa|fiestas|vacaciones|agosto)\\b/.test(t)) return R(`En festivos el horario puede cambiar y no lo tengo confirmado. Llama al *${tel()}* y te lo dicen al momento.`, { op: [lnk(`Llamar al ${tel()}`, telHref())] });
    let d = MC.DIAS.findIndex((x) => new RegExp(`\\\\b${x}\\\\b`).test(t));
    if (/\\bmanana\\b/.test(t) && !/\\bpor la manana\\b/.test(t)) d = (e.dia + 1) % 7;
    if (/\\b(completo|semana|todos los dias|horarios)\\b/.test(t)) return R(`🕐 Horario:\\n${H.map((h, i) => `${h.dia}: *${MC.tramosTxt(h.tramos)}*${conf(i) ? '' : ' (por confirmar)'}`).join('\\n')}${f.horarioConfirmado ? '' : `\\n\\nSolo el lunes está comprobado en su ficha de Google. Si vas otro día, llama antes al *${tel()}*.`}`);
    if (d >= 0 && d !== e.dia) { const h = H[d]; return R(h.tramos.length ? `El *${h.dia.toLowerCase()}* abren de *${MC.tramosTxt(h.tramos)}*.${nota(d)}` : `El *${h.dia.toLowerCase()}* está *cerrado*.${nota(d)}`, { op: [btn('Ver todo el horario', 'horario completo')] }); }
    const h = H[e.dia];
    if (!conf(e.dia)) return R(`Hoy (${h.dia.toLowerCase()}) el horario de ejemplo es *${MC.tramosTxt(h.tramos)}*, pero ese día *está por confirmar*. Para no llevarte un chasco, llama al *${tel()}*.`, { op: [lnk(`Llamar al ${tel()}`, telHref()), btn('Ver todo el horario', 'horario completo')] });
    if (e.abierto) return R(`Sí, *ahora está abierta* ✅ Hoy (${h.dia.toLowerCase()}): ${MC.tramosTxt(h.tramos)}.`, { op: [btn('¿Dónde estáis?'), btn('¿Qué me recomiendas?')] });
    return R(`Ahora mismo *está cerrada*.${e.abre ? ` Abre *${e.abre}*.` : ''}${h.tramos.length ? ` Hoy (${h.dia.toLowerCase()}): ${MC.tramosTxt(h.tramos)}.` : ''}`, { op: [btn('Ver todo el horario', 'horario completo')] });
  }
  function lista''')
r("return `🛒 Añadido a tu pedido:\\n${hechos.map((l) => `• ${l.cant} × *${l.nombre}*${l.eleccion ? ` (${l.eleccion})` : ''}${l.nota ? ` · «${l.nota}»` : ''}: ${euros(l.importe)}`).join('\\n')}\\n\\nTotal del pedido: *${euros(w.totalCarro())}* · aún no se ha enviado (se envía desde «Mi pedido»).`;",
  "return `🌸 Añadido a tu encargo:\\n${hechos.map((l) => `• ${l.cant} × *${l.nombre}*${l.eleccion ? ` (${l.eleccion})` : ''}${l.nota ? ` · «${l.nota}»` : ''}: ${euros(l.importe)}`).join('\\n')}\\n\\nTotal del encargo: *${euros(w.totalCarro())}* · aún no se ha enviado: en «Mi encargo» eliges día y hora de recogida.`;")
rx(r"  // Fuera de la hora del desayuno:.*?const BEBIDA_DES = \{[^\n]*\n", '')
rx(r"  /\*\* Por la mañana, un café.*?\n  function juntaDesayunos\(hits, t\) \{.*?\n  \}\n", "  // En la pastelería no hay desayunos que juntar: se deja la función vacía para no tocar el resto del motor.\n  function juntaDesayunos(hits) { return { hits, juntos: [] }; }\n")
r("const w = W(); if (!w) return R(`Ahora mismo no puedo tocar el pedido. Pídelo al camarero o llama al *${tel()}*.`);",
  "const w = W(); if (!w) return R(`Ahora mismo no puedo tocar el encargo. Llama al *${tel()}* y te lo apuntan.`);")
rx(r"    const propios = hits\.map\(\(h\) => \(\{ \.\.\.h, platos: h\.platos\.map\(\(p\) => \{.*?\}\) \}\)\);\n", "    const propios = hits;\n")
r("const avisoDes = juntos.length ? `☕ Te lo pongo como *desayuno* (bebida + ${juntos.length > 1 ? 'tostadas' : juntos[0].p.id.includes('croissant') ? 'croissant' : 'tostada'}), que hasta las ${F().desayunosHasta} sale más barato que por separado.` : '';", "const avisoDes = '';")
r("      const variedad = p.id === 'te' && !/^(te|tes|infusion|infusione|infusiones|te e infusione)$/.test(h.clave) ? h.clave : '';\n      return { p, cant: h.cant, sel: deduceSel(p, t, h.i, h.j, h.fin).sel, nota: variedad };",
  "      return { p, cant: h.cant, sel: deduceSel(p, t, h.i, h.j, h.fin).sel, nota: '' };")
r("if (fh) { fallos.push(`${p.corto || p.nombre}: ${fh.toLowerCase()}`); (ALTERNATIVA[p.id] || []).map(P).filter((a) => a && !a.agotado).forEach((a) => { if (!alternativas.some((q) => q.id === a.id)) alternativas.push({ ...a, _cant: x.cant }); }); continue; }",
  "if (fh) { fallos.push(`${p.corto || p.nombre}: ${fh.toLowerCase()}`); continue; }")
r("${x.varios.slice(0, 5).map((p) => `• *${p.corto || p.nombre}*: ${euros(MC.desde(F(), p))}${p.sec === 'desayunos' ? ' (desayuno con bebida)' : ''}`).join('\\n')}",
  "${x.varios.slice(0, 5).map((p) => `• *${p.corto || p.nombre}*: ${euros(MC.desde(F(), p))}`).join('\\n')}")
r("*confírmalo con el camarero antes de que te lo sirvan*. Yo no puedo garantizar ingredientes ni trazas.`);",
  "*pide los alérgenos a la tienda antes de recogerlo*. Yo no puedo garantizar ingredientes ni trazas.`);")
r("return R(partes.join('\\n\\n') || 'Dime qué quieres y lo añado 🙂'", "return R(partes.join('\\n\\n') || 'Dime qué te apetece y lo añado a tu encargo 🙂'")
r("const precisaLinea = () => R('Hay varias opciones en tu pedido. Dime cuál quieres cambiar o elígela en «Mi pedido».', { op: [verPedido()] });",
  "const precisaLinea = () => R('Hay varias opciones en tu encargo. Dime cuál quieres cambiar o elígela en «Mi encargo».', { op: [verPedido()] });")
r("const verPedido = () => accion('Ver mi pedido',", "const verPedido = () => accion('Ver mi encargo',")
r("todo el pedido|cancela\\w* (el|todo el) pedido)\\b/", "todo el (?:pedido|encargo)|cancela\\w* (el|todo el) (?:pedido|encargo))\\b/")
r("R(olvida ? 'Vale, olvidado 🙂 ¿Te apetece otra cosa?' : 'Tu pedido está vacío: no hay nada que quitar.'", "R(olvida ? 'Vale, olvidado 🙂 ¿Te apetece otra cosa?' : 'Tu encargo está vacío: no hay nada que quitar.'")
r("return R('Hecho: he vaciado tu pedido. ¿Empezamos de nuevo?'", "return R('Hecho: he vaciado tu encargo. ¿Empezamos de nuevo?'", 2)
r("return R('Vale, olvidado 🙂 Tu pedido sigue como estaba.'", "return R('Vale, olvidado 🙂 Tu encargo sigue como estaba.'")
r("` : 'Eso no lo veo'} en tu pedido. Ahora llevas:", "` : 'Eso no lo veo'} en tu encargo. Ahora llevas:")
r("\\n\\nTotal del pedido: *${euros(w.totalCarro())}*.", "\\n\\nTotal del encargo: *${euros(w.totalCarro())}*.", 4)
r("const noHay0 = () => R(`*${p.corto || p.nombre}* no tiene esa opción en la carta.${/avena|soja|vegetal|lactosa/.test(t) ? ' La bebida de avena solo aparece en los desayunos y en los batidos.' : ''} Si lo quieres así, pregúntalo al camarero.`, { op: [verPedido()] });",
  "const noHay0 = () => R(`*${p.corto || p.nombre}* no tiene esa opción en la vitrina. Si lo quieres así, pregúntalo en la tienda al *${tel()}*.`, { op: [verPedido()] });")
rx(r"  const FAMILIAS = \[\n.*?\n  \];\n  const ZONAS = \[\n.*?\n  \];\n", '''  const FAMILIAS = [
    [/\\b(cookie\\w*|galleta\\w*)\\b/, '🍪 *Cookies*', (p) => p.sec === 'cookies'],
    [/\\b(croissant\\w*|cruasan\\w*|bolleria|bollo\\w*|hojaldre\\w*)\\b/, '🥐 *Croissants y bollería*', (p) => p.sec === 'bolleria'],
    [/\\b(tarta\\w*|porcion\\w*|tartaleta\\w*)\\b/, '🍰 *Tartas por porción*', (p) => p.sec === 'tartas'],
    [/\\b(cruffin\\w*|crufin\\w*)\\b/, '🧁 *Cruffins*', (p) => p.id === 'cruffin'],
  ];
  const ZONAS = [
    [/\\b(alerg\\w*|gluten|celiac\\w*|lactosa|intoleran\\w*|trazas|vegan\\w*|vegetarian\\w*)\\b/, 'alergenos'],
    [/\\b(horario\\w*|abr\\w+|abierto|abierta|cerrad\\w*|a que hora|hoy|manana|domingo|lunes|martes|miercoles|jueves|viernes|sabado|festivo\\w*)\\b/, 'visitanos'],
    [/\\b(donde|direccion|llegar|ubicacion|ubicad\\w*|mapa|aparcar|parking|calle|telefono|llamar)\\b/, 'visitanos'],
    [/\\b(como encargo|como se encarga|encarg\\w*|recog\\w*|pagar|pago|bizum|tarjeta|efectivo)\\b/, 'encargar'],
    [/\\b(recomiend\\w*|aconsej\\w*|sugier\\w*|lo mejor|especialidad|primera vez)\\b/, 'vitrina'],
    [/\\b(cookie\\w*|galleta\\w*)\\b/, 's-cookies'], [/\\b(croissant\\w*|bolleria|napolitana\\w*|cruffin\\w*|canela)\\b/, 's-bolleria'],
    [/\\b(tarta\\w*|tartaleta\\w*|porcion\\w*|queso|limon)\\b/, 's-tartas'],
  ];
''')

# ---------------------------------------------------------------- responder0
r("return R('Call *112* now. Alert the café staff immediately.', { op: [lnk('Call 112', 'tel:112')] });",
  "return R('Call *112* now. Do not wait to see if it passes.', { op: [lnk('Call 112', 'tel:112')] });")
r("Avisa también al personal del local ahora mismo (o al *${tel()}*). Desde aquí no puedo valorar síntomas.`, { op: [lnk('Llamar al 112', 'tel:112'), lnk('Llamar al local', telHref())] });",
  "Si estás en la tienda, avisa también al personal (o llama al *${tel()}*). Desde aquí no puedo valorar síntomas.`, { op: [lnk('Llamar al 112', 'tel:112'), lnk('Llamar a la tienda', telHref())] });")
r("if (/https?:\\/\\/|www\\.|bit\\.ly/i.test(crudo)) return R('Por seguridad no abro enlaces. ¿Te ayudo con la carta o el horario?', { op: INICIO().slice(0, 3) });",
  "if (/https?:\\/\\/|www\\.|bit\\.ly/i.test(crudo)) return R('Por seguridad no abro enlaces. ¿Te ayudo con la vitrina o el horario?', { op: INICIO().slice(0, 3) });\n    // pedir una persona va antes que cualquier búsqueda en la vitrina (W0080)\n    if (/\\b(hablar con (una persona|alguien|una humana|un humano|monica|la duena|la encargada|el encargado)|persona real|humano|humana|no quiero (un|una|hablar con un|hablar con una) (bot|maquina|robot)|encargad[ao] de la tienda|atencion al cliente)\\b/.test(t) || /^(una )?persona$/.test(t)) {\n      return R(`Claro. En la tienda te atienden en el *${tel()}* (en su horario) o en persona en ${f.direccion}.`, { op: [lnk(`Llamar al ${tel()}`, telHref()), lnk('Cómo llegar', f.mapa)] });\n    }")
r("if (/\\b(?:\\d[ -]?){13,19}\\b/.test(crudo) || /\\bES\\d{2}[ \\d]{10,}/i.test(crudo)) return R('No escribas aquí números de tarjeta ni de cuenta. El pago con el móvil en esta demostración es simulado.');",
  "if (/\\b(?:\\d[ -]?){13,19}\\b/.test(crudo) || /\\bES\\d{2}[ \\d]{10,}/i.test(crudo)) return R('No escribas aquí números de tarjeta ni de cuenta. Por la web no se paga nada: se paga al recoger en la tienda.');")
r("return R('Please ask the staff for the *allergen menu* before ordering. I can’t confirm ingredients or rule out traces.', { op: [lnk('Call the café', telHref())] });",
  "return R('Please ask the shop for the *allergen list* before ordering. I can’t confirm ingredients or rule out traces.', { op: [lnk('Call the shop', telHref())] });")
r("if (/\\b(book|reserve|reservation|whole cake|birthday cake)\\b/.test(t)) {\n      return R('I can’t book tables or take special orders here. Please call *'+tel()+'* to ask the café.', { op: [lnk('Call the café', telHref())] });",
  "if (/\\b(whole cake|birthday cake|custom cake|delivery)\\b/.test(t)) {\n      return R('Whole or custom cakes and delivery are not on this site. Please call *'+tel()+'* to ask the shop.', { op: [lnk('Call the shop', telHref())] });")
r("return R(`Hi! We’re at ${f.direccion}, ${f.ciudad}. Scan the QR code at your table to order. Breakfast is available until ${f.desayunosHasta}. Please call *${tel()}* to check opening hours.`, { op: [lnk('Google Maps', f.mapa), btn('Menu', 'que hay en la carta')] });",
  "return R(`Hi! We’re a pastry shop at ${f.direccion}, ${f.ciudad}. Add cookies, croissants or cruffins to your order and pick a time to collect them; you pay at the shop. Please call *${tel()}* to check opening hours.`, { op: [lnk('Google Maps', f.mapa), btn('Menu', 'que hay en la vitrina')] });")
r("const mesaReservada = /\\b(guard\\w*|apart\\w*|cog\\w*|prepar\\w*) (una |la |mi )?mesa\\b/.test(t);\n    if (mesaReservada || /\\breserv\\w*\\b/.test(t)) return R(`Por el chat no se reservan mesas. Llama al *${tel()}* para consultar si hay sitio.`, { op: [lnk('Llamar al local', telHref())] });",
  "if (/\\b(mesa|mesas|sentarse|sitio para sentar\\w*)\\b/.test(t) && /\\b(reserv\\w*|guard\\w*|hay|teneis|tienen)\\b/.test(t)) return R(`Si tienen mesas para tomar algo allí no lo tengo confirmado. Pregúntalo al *${tel()}*.`, { op: [lnk('Llamar a la tienda', telHref())] });")
r("return R('Antes de elegir, pide la *carta de alérgenos* y consúltalo con el camarero. No puedo garantizar ingredientes ni descartar trazas.', { op: [lnk('Llamar al local', telHref())] });",
  "return R('Antes de elegir, pide a la tienda los *alérgenos por escrito*. No puedo garantizar ingredientes ni descartar trazas.', { op: [lnk('Llamar a la tienda', telHref())] });")
rx(r"    const bebidaVegetal = .*?\n    if \(bebidaVegetal && .*?\n      const avena = .*?\n      return R\(.*?\n    \}\n", "    if (/\\b(cafe\\w*|te|tes|infusion\\w*|bebida\\w*|zumo\\w*|refresco\\w*|chocolate caliente|leche)\\b/.test(t) && !/\\b(alerg\\w*|intoleran\\w*|trazas|chocolate (negro|blanco|con leche))\\b/.test(t) && !buscaPlatos(t).length) {\n      return R(`En esta web solo está la vitrina dulce. Si tienen café u otras bebidas no lo sé: pregúntalo al *${tel()}*.`, { op: [lnk(`Llamar al ${tel()}`, telHref()), btn('¿Qué me recomiendas?')] });\n    }\n")
r("if (vegano && !tipoAl && !/alerg|intoleran|trazas/.test(t)) return R('La carta no identifica las opciones veganas o vegetarianas. Pregunta en barra qué pueden prepararte.', { op: [lnk('Llamar al local', telHref())] });",
  "if (vegano && !tipoAl && !/alerg|intoleran|trazas/.test(t)) return R(`La vitrina no dice qué piezas son veganas. Casi toda la bollería lleva mantequilla y huevo, pero confírmalo con la tienda al *${tel()}*.`, { op: [lnk('Llamar a la tienda', telHref())] });")
r("if (tipoAl === 'gluten') base = `${sg.length ? `En la carta vienen marcados *sin gluten*: ${sg.map((p) => `*${p.corto || p.nombre}*`).join(' y ')}.` : 'En la carta no hay productos marcados sin gluten.'} Lo que no te puedo asegurar es que algo esté libre de trazas.`;\n      else base = `En la carta no viene qué productos llevan ${tipoAl || 'cada alérgeno'}, así que *no te puedo decir qué es apto* ni recomendarte nada como seguro.`;",
  "if (tipoAl === 'gluten') base = `${sg.length ? `En la vitrina vienen marcados *sin gluten*: ${sg.map((p) => `*${p.corto || p.nombre}*`).join(' y ')}.` : 'En la vitrina no hay piezas marcadas sin gluten: la bollería y las cookies llevan harina de trigo.'} Lo que no te puedo asegurar es que algo esté libre de trazas.`;\n      else base = `En la vitrina no viene qué piezas llevan ${tipoAl || 'cada alérgeno'}, así que *no te puedo decir qué es apto* ni recomendarte nada como seguro.`;")
r("return R(`${base}\\n\\n⚠️ Tienen *carta de alérgenos* en el local: pídela y *avisa al camarero de tu ${tipoAl ? `alergia o intolerancia (${tipoAl})` : 'alergia'}* antes de pedir. Con una alergia grave, confírmalo siempre con el personal.`",
  "return R(`${base}\\n\\n⚠️ Pide a la tienda los *alérgenos por escrito* y *avísales de tu ${tipoAl ? `alergia o intolerancia (${tipoAl})` : 'alergia'}* antes de encargar. Con una alergia grave, confírmalo siempre con el personal.`")
rx(r"    // reservas, encargos, tartas enteras, wifi…: no está en la información; nunca se añade al pedido\n.*?\n    \}\n    // quejas", '''    // tartas enteras, de cumpleaños o personalizadas, envío a domicilio…: no están en la información; nunca se añade al encargo
    if (/\\b(tarta entera|tartas enteras|tarta grande|tarta de cumpleanos|cumpleanos|cumple|personalizad\\w*|con nombre|con foto|boda|comunion|bautizo|catering|evento\\w*|domicilio|a casa|envio\\w*|enviais|glovo|just eat|uber eats|terraza|wifi)\\b/.test(t) || (/\\btarta\\b/.test(t) && /\\b(para \\d+|para (seis|siete|ocho|nueve|diez|doce|quince|veinte) personas|entera)\\b/.test(t))) {
      const que = /\\b(domicilio|a casa|envio\\w*|enviais|glovo|just eat|uber eats)\\b/.test(t) ? 'En esta web no hay envío a domicilio: los encargos se recogen en la tienda' : /\\b(terraza|wifi)\\b/.test(t) ? 'Eso no lo tengo en la información de la tienda' : 'En la vitrina solo hay tartas por porción; si hacen tartas enteras o personalizadas no lo sé';
      return R(`${que}. Pregúntalo al *${tel()}* y te lo dicen al momento.`, { op: [lnk(`Llamar al ${tel()}`, telHref()), btn('¿Qué tartas tenéis?')] });
    }
    // quejas''')
r("return R(`Siento mucho lo que ha pasado. Díselo directamente al personal del local para que lo solucionen ahora, o llama al *${tel()}*.`",
  "return R(`Siento mucho lo que ha pasado. Cuéntaselo a la tienda para que lo solucionen: en persona o al *${tel()}*.`")
r("if (/\\b(queja\\w*|reclama\\w*|fatal|tardan|tarda mucho|no me han traido|frio|mal servido|cobrado (dos|2) veces|cobrado de mas|vergonzoso|hoja de reclamaciones)\\b/.test(t)) {",
  "if (/\\b(queja\\w*|reclama\\w*|fatal|no estaba listo|no estaba preparado|duro|estaba malo|cobrado (dos|2) veces|cobrado de mas|vergonzoso|hoja de reclamaciones)\\b/.test(t)) {")
r("if (/\\b(camarero|camarera|persona|humano|alguien del local|atiend\\w*)\\b/.test(t) && !hits.length) {\n      return R(`Si estás en el local, haz una seña al camarero o pídelo en barra: enseguida te atienden. Por teléfono: *${tel()}*.`, { op: [lnk(`Llamar al ${tel()}`, telHref())] });",
  "if (/\\b(persona|alguien de la tienda|dependient\\w*|atiend\\w*)\\b/.test(t) && !hits.length) {\n      return R(`En la tienda te atienden en el *${tel()}* o en persona en ${f.direccion}.`, { op: [lnk(`Llamar al ${tel()}`, telHref())] });")
r("if (/\\b(la cuenta|cobrar|cobra\\w*|pagar ya)\\b/.test(t) && !hits.length) return R('Para la cuenta, pídesela al camarero o en barra. Si pagaste *con el móvil* al enviar el pedido, ya no tienes que hacer nada más.');",
  "if (/\\b(la cuenta|cobrar|cobra\\w*|pagar ya|pagar por adelantado|pago por adelantado|pagar online|pagar aqui)\\b/.test(t) && !hits.length) return R('Por la web no se paga nada: *pagas al recoger* el encargo en la tienda. Las formas de pago que aceptan te las confirman allí.');")
r("if (/\\b(ya (he|hemos) pagado|ya pague|he hecho (el|un) bizum|te he pagado)\\b/.test(t)) return R('El pago lo confirma el banco o el local, no este chat. Si algo no cuadra, díselo al camarero.', { op: [accion('Ver mi último pedido', () => { W() && W().abreConfirmacion(); return null; })] });",
  "if (/\\b(ya (he|hemos) pagado|ya pague|he hecho (el|un) bizum|te he pagado)\\b/.test(t)) return R(`Por esta web no se cobra nada, así que no consta ningún pago: el encargo se paga al recogerlo. Si te han cobrado algo, llama a la tienda al *${tel()}*.`, { op: [accion('Ver mi último encargo', () => { W() && W().abreConfirmacion(); return null; })] });")
r("if (/\\b(mi pedido|como va|cuanto tarda|estado del pedido|donde esta mi|ha llegado)\\b/.test(t) && !hits.length) {\n      const u = W() && W().ultimo();\n      if (!u) return R('Aún no has enviado ningún pedido desde este móvil. Añade lo que quieras y envíalo desde «Mi pedido».', { op: [accion('Ver mi pedido', () => { W() && W().abrePedido(); return null; }, true)] });\n      return R(`Tu pedido *${u.codigo}* ya está en la barra: en cuanto esté listo te lo llevan${u.mesa === 'barra' ? '' : ` a la mesa ${u.mesa}`}. Si tarda, avisa al camarero.`, { op: [accion('Ver mi pedido enviado', () => { W() && W().abreConfirmacion(); return null; }, true)] });",
  "if (/\\b(mi pedido|mi encargo|como va|esta listo|estado del (pedido|encargo)|donde esta mi|cuando lo recojo|a que hora lo recojo)\\b/.test(t) && !hits.length) {\n      const u = W() && W().ultimo();\n      if (!u) return R('Aún no has enviado ningún encargo desde este navegador. Añade lo que quieras y envíalo desde «Mi encargo».', { op: [accion('Ver mi encargo', () => { W() && W().abrePedido(); return null; }, true)] });\n      return R(`Tu encargo *${u.codigo}* es para recoger *${MC.fechaTxt(u.recogida.fecha)} a las ${u.recogida.hora}*, a nombre de ${u.nombre}.\\n\\n(Demostración: en la web real lo tendría la tienda en su panel; aquí no se ha enviado.)`, { op: [accion('Ver mi encargo enviado', () => { W() && W().abreConfirmacion(); return null; }, true)] });")
r("return R('Eso no aparece en la carta. Tu pedido sigue igual. ¿Quieres ver lo que hay?', { op: [btn('Ver la carta', 'carta')] });",
  "return R('Eso no aparece en la vitrina. Tu encargo sigue igual. ¿Quieres ver lo que hay?', { op: [btn('Ver la vitrina', 'vitrina')] });")
r("return R('No tengo claro el cambio. Tu pedido sigue igual.', { op: [verPedido()] });", "return R('No tengo claro el cambio. Tu encargo sigue igual.', { op: [verPedido()] });")
r("return R('No he podido hacer ese cambio. Revisa las opciones en la carta. Tu pedido sigue igual.', { op: [verPedido()] });", "return R('No he podido hacer ese cambio. Revisa las opciones en la vitrina. Tu encargo sigue igual.', { op: [verPedido()] });")
r("if (sueltas.length && !(r.op || []).some((o) => !/^(Ver mi pedido|Añadir )/.test(o.txt))) {", "if (sueltas.length && !(r.op || []).some((o) => !/^(Ver mi encargo|Añadir )/.test(o.txt))) {")
r("En la carta no viene el detalle de ingredientes: pregúntalo al personal.'}${alergia ? '\\n\\n⚠️ Con tu alergia, *no te fíes de esta descripción*: pide la carta de alérgenos y confírmalo con el camarero.' : ''}", "En la vitrina no viene el detalle de ingredientes: pregúntalo a la tienda.'}${alergia ? '\\n\\n⚠️ Con tu alergia, *no te fíes de esta descripción*: pide los alérgenos por escrito a la tienda.' : ''}")
r("\\n\\nAlérgenos: pide la carta de alérgenos en el local.`, { cards: [tarjeta(p)] });", "\\n\\nAlérgenos: pídelos a la tienda por escrito.`, { cards: [tarjeta(p)] });")
rx(r"      const opciones = PLATOS\.filter\(\(p\) => !p\.agotado && !MC\.fueraDeHora\(p, ahora\).*?\n    if \(gente >= 2 && !hits\.length.*?\n    \}\n", '''      const opciones = PLATOS.filter((p) => !p.agotado && MC.desde(f, p) <= porCab + 1e-6).sort((a, b) => MC.desde(f, b) - MC.desde(f, a));
      const top = opciones.slice(0, 5);
      if (!top.length) return R(`Con ${euros(euro)}${n > 1 ? ` para ${n}` : ''} no encuentro una pieza para cada persona dentro del presupuesto.`);
      // una propuesta que suma de verdad: una cookie de chocolate por persona y croissants con lo que sobre
      const ck = P('cookie-chocolate'), cr = P('croissant'); let plan = '', idea = [];
      if (ck && !ck.agotado && n * ck.precio <= euro + 1e-6) {
        const k = cr && !cr.agotado ? Math.min(n, Math.floor((euro - n * ck.precio + 1e-6) / cr.precio)) : 0; const tot = MC.redondea(n * ck.precio + k * (cr ? cr.precio : 0));
        plan = `Una idea que cuadra: *${n} × ${ck.corto}*${k > 0 ? ` + *${k} × ${cr.corto}*` : ''} = *${euros(tot)}*${euro - tot > 0.009 ? ` (te sobran ${euros(euro - tot)})` : ''}.\\n\\n`;
        idea = [{ i: 0, j: 0, fin: 0, platos: [ck], cant: n, clave: '' }, ...(k > 0 ? [{ i: 0, j: 0, fin: 0, platos: [cr], cant: k, clave: '' }] : [])];
      }
      return R(`Con ${euros(euro)}${n > 1 ? ` para ${n} (${euros(porCab)} por persona)` : ''}:\\n\\n${plan}${n > 1 ? 'Cada uno puede tomar *una* de estas sin pasarse:' : 'Te da para cualquiera de estas:'}\\n${top.map((p) => `• *${p.corto || p.nombre}*: ${euros(MC.desde(f, p))}`).join('\\n')}`, { cards: top.slice(0, 3).map((p) => tarjeta(p)), op: idea.length ? [accion('Encargar esa idea', () => pide(idea, ''), true)] : [] });
    }
    if (gente >= 2 && !hits.length && !/\\b(reserv\\w*|mesa)\\b/.test(t)) {
      const caja = P('caja-cookies'), cr = P('croissant');
      if (!caja && !cr) return R(`Para ${gente}, mejor pregunta en la tienda qué hay hoy en la vitrina.`);
      const cajas = caja ? Math.max(1, Math.ceil(gente / 6)) : 0;
      return R(`Para *${gente}*, lo más práctico:\\n${caja ? `• ${cajas} × *${caja.nombre}* (${euros(caja.precio)}${cajas > 1 ? ` cada una, ${euros(cajas * caja.precio)}` : ''})\\n` : ''}${cr ? `• o ${gente} × *${cr.corto}* (${euros(gente * cr.precio)} en total)` : ''}`, { cards: [caja, cr].filter(Boolean).map((p) => tarjeta(p)) });
    }
''')
r("if (/\\b(horario\\w*|abierto|abiertos|abris|abre|abren|abrir|cerrado|cerrais|cierra|cierran|hora|hoy|manana|lunes|martes|miercoles|jueves|viernes|sabado|domingo|festivo\\w*|navidad|nochebuena|nochevieja|reyes)\\b/.test(t) && !hits.length && !/\\bdesayun\\w*\\b/.test(t)) return horarioDe(t);",
  "if (/\\b(horario\\w*|abierto|abierta|abiertos|abris|abre|abren|abrir|cerrado|cerrada|cerrais|cierra|cierran|hora|hoy|manana|lunes|martes|miercoles|jueves|viernes|sabado|domingo|festivo\\w*|navidad|nochebuena|nochevieja|reyes)\\b/.test(t) && !hits.length && !/\\b(encarg\\w*|recog\\w*)\\b/.test(t)) return horarioDe(t);")
r("return R(`📍 *${f.direccion}*, ${f.ciudad} (${f.zona}).${/\\b(aparcar|aparcamiento|parking)\\b/.test(t) ? '\\n\\nSobre aparcamiento no tengo datos del local.' : ''}`, { op: [lnk('Abrir en Google Maps', f.mapa), btn('¿Abrís hoy?')], ir: 'visita' });",
  "return R(`📍 *${f.direccion}*, ${f.ciudad}. Tiene acceso en silla de ruedas.${/\\b(aparcar|aparcamiento|parking)\\b/.test(t) ? '\\n\\nSobre aparcamiento no tengo datos de la tienda.' : ''}`, { op: [lnk('Abrir en Google Maps', f.mapa), btn('¿Abrís hoy?')], ir: 'visitanos' });")
r("if (/\\b(telefono|llamar|contacto|numero|whatsapp|wasap|facebook|instagram|redes)\\b/.test(t)) return R(`📞 *${tel()}*\\n📍 ${f.direccion}, ${f.ciudad}${/\\binstagram\\b/.test(t) ? '\\n\\nInstagram no lo tengo confirmado; su página de Facebook sí.' : ''}`, { op: [lnk('Llamar', telHref()), lnk('Facebook', f.facebook)] });",
  "if (/\\b(telefono|llamar|contacto|numero|whatsapp|wasap|facebook|instagram|redes|correo|email)\\b/.test(t)) return R(`📞 *${tel()}*\\n📍 ${f.direccion}, ${f.ciudad}${/\\b(whatsapp|wasap|instagram|facebook|redes|correo|email)\\b/.test(t) ? '\\n\\nWhatsApp, correo o redes no los tengo confirmados: el teléfono sí.' : ''}`, { op: [lnk('Llamar', telHref())] });")
r("if (/\\b(como pido|pedir desde la mesa|qr|codigo|escanear|pedir en mesa)\\b/.test(t)) return R('Escanea el *QR de tu mesa*: se abre esta carta sabiendo en qué mesa estás. Añades lo que quieras, eliges si pagas *en efectivo* al camarero o *con el móvil*, y el pedido llega a barra al momento con el número de mesa.\\n\\n(En esta demostración el pago con el móvil es simulado.)', { op: [btn('¿Qué me recomiendas?'), accion('Ver mi pedido', () => { W() && W().abrePedido(); return null; })] });",
  "if (/\\b(como (encargo|se encarga|pido|reservo|aparto|funciona)|encargar|hacer un encargo|apartar|reservar|guardar\\w*|recoger|recogida|para llevar)\\b/.test(t) && !hits.length) return R('Así de fácil:\\n1. Añade piezas con «+» en la vitrina (o dímelo: «2 cookies y un cruffin de frambuesa»).\\n2. En *Mi encargo* eliges *día y hora* de recogida (solo salen horas con la tienda abierta y al menos una hora de margen), tu nombre y teléfono.\\n3. Pasas por la tienda y *pagas allí*.\\n\\n(En esta propuesta el encargo no llega a la tienda: es una demostración.)', { op: [btn('¿Qué me recomiendas?'), accion('Ver mi encargo', () => { W() && W().abrePedido(); return null; })], ir: 'encargar' });")
r("if (/\\b(bizum|tarjeta|efectivo|datafono|pagar|pago|apple pay|google pay)\\b/.test(t)) return R(`Puedes pagar *en efectivo* al camarero cuando te lo traigan o *con el móvil* al enviar el pedido (tarjeta, Apple Pay, Google Pay o Bizum).\\n\\nEn esta demostración el pago con el móvil es *simulado*: no se cobra nada.`);",
  "if (/\\b(bizum|tarjeta|efectivo|datafono|pagar|pago|apple pay|google pay)\\b/.test(t)) return R(`El encargo se *paga al recogerlo* en la tienda; por la web no se cobra nada. Qué formas de pago aceptan (tarjeta, Bizum…) no lo tengo confirmado: pregúntalo al *${tel()}*.`);")
r("if (/\\b(reserv\\w*|terraza|wifi|internet|bano|aseo|trona|carrito|accesib\\w*|silla de ruedas|perro\\w*|mascota\\w*|cumpleanos|encargar una tarta|tarta entera|catering|domicilio|a casa|glovo|just eat|para llevar)\\b/.test(t)) return R(`Eso no lo tengo en la información del local y no quiero inventármelo. Te lo resuelven al momento en el *${tel()}* o en barra.`, { op: [lnk(`Llamar al ${tel()}`, telHref())] });",
  "if (/\\b(accesib\\w*|silla de ruedas|carrito)\\b/.test(t)) return R('Sí: en su ficha de Google figura con *acceso en silla de ruedas*.', { ir: 'visitanos' });\n    if (/\\b(terraza|wifi|internet|bano|aseo|perro\\w*|mascota\\w*)\\b/.test(t)) return R(`Eso no lo tengo en la información de la tienda y no quiero inventármelo. Te lo resuelven al momento en el *${tel()}*.`, { op: [lnk(`Llamar al ${tel()}`, telHref())] });")
rx(r"    // temas de la casa\n.*?\n    if \(/\\b\(recomiend", '''    // temas de la casa
    if (/\\b(tarta|tartas|pastel\\w*|postre\\w*|merienda|merendar)\\b/.test(t) && !unicos.length) {
      const tartas = sec('tartas');
      if (!tartas.length) return R(`Ahora mismo no hay tartas en la vitrina. Pregunta en la tienda al *${tel()}*.`);
      return lista('🍰 *Tartas por porción*', tartas, 'Tartas enteras o personalizadas: pregúntalo a la tienda.');
    }
    if (/\\b(recomiend''')
r("const l = ['red-velvet', 'tarta-zanahoria', 'te', 'batido-galleta', 'gofre'].map(P).filter((p) => p && !p.agotado);\n      return l.length ? lista('Para merendar, ¿te apetece una porción de tarta o algo de beber?', l.slice(0, 4), 'Dime cuál te apetece o toca el plato para verlo.') : R('Pregunta en barra qué queda hoy.');",
  "const l = ['cruffin', 'cookie-chocolate', 'croissant-frambuesa', 'rol-canela'].map(P).filter((p) => p && !p.agotado);\n      return l.length ? lista('Si es tu primera vez, empieza por lo que más sale de su obrador:', l.slice(0, 4), 'Dime cuál te apetece y te lo añado al encargo.') : R(`Pregunta en la tienda qué queda hoy: *${tel()}*.`);")
r("      if (/\\b(salado\\w*|salada\\w*|sin dulce\\w*)\\b/.test(t)) {\n        const opciones = sec('salados').filter((p) => !p.agotado && !MC.fueraDeHora(p));\n        return opciones.length ? lista('¿Algo salado? Puedes elegir entre estas opciones.', opciones.slice(0, 4), '') : R('Pregunta en barra qué opciones saladas quedan hoy.');\n      }\n",
  "      if (/\\b(salado\\w*|salada\\w*|sin dulce\\w*)\\b/.test(t)) return R(`En la vitrina de esta web todo es dulce. Si tienen algo salado, te lo dicen en el *${tel()}*.`);\n")
r("if (/\\b(oferta\\w*|promo\\w*|descuento\\w*)\\b/.test(t)) return R(`En la carta no hay ofertas aparte. Lo que sí tiene precio especial son los *desayunos* hasta las ${f.desayunosHasta} (por ejemplo, café con tostada de tomate a ${euros((P('d-tostada-tomate') || { precio: 2.7 }).precio)}).`);",
  "if (/\\b(oferta\\w*|promo\\w*|descuento\\w*|too good to go)\\b/.test(t)) return R(`En esta web no hay ofertas ni descuentos. Si tienen alguna promoción, te la cuentan en la tienda.`);")
r("if (!hits.length && /^(y )?(teneis|tienes|tienen|hay|haceis|hay algo de|venden|vendeis)\\b/.test(t) && !FAMILIAS.some(([re]) => re.test(t)) && !/\\b(wifi|terraza|mesa|sitio|hora|abierto|bano|aseo)\\b/.test(t)) {",
  "if (!hits.length && /^(y )?(teneis|tienes|tienen|hay|haceis|hay algo de|venden|vendeis)\\b/.test(t) && !FAMILIAS.some(([re]) => re.test(t)) && !/\\b(wifi|terraza|mesa|sitio|hora|abierto|abierta|bano|aseo)\\b/.test(t)) {")
r("if (que && que.split(' ').length <= 5) return R(`*${que.charAt(0).toUpperCase() + que.slice(1)}* no aparece en la carta 🙏 Si quieres, pregúntalo en barra por si lo tienen fuera de carta.\\n\\nLo que sí hay:`, { op: [btn('¿Qué salados tenéis?'), btn('¿Qué tartas tenéis?'), btn('¿Qué me recomiendas?')] });",
  "if (que && que.split(' ').length <= 5) return R(`*${que.charAt(0).toUpperCase() + que.slice(1)}* no aparece en la vitrina de esta web 🙏 Pregúntalo al *${tel()}* por si lo tienen.\\n\\nLo que sí hay:`, { op: [btn('¿Qué cookies tenéis?'), btn('¿Qué tartas tenéis?'), btn('¿Qué me recomiendas?')] });")
r("if (l.length) { const r = lista(`${fam[1]}:`, l.slice(0, 12), l.some((p) => MC.fueraDeHora(p)) ? `Los de desayuno, hasta las ${f.desayunosHasta}.` : '', [btn(`Pon ${/cerveza/.test(fam[1].toLowerCase()) ? 'una caña' : 'uno'}`, `pon ${l[0].corto || l[0].nombre}`)]); ultimo = l.length === 1 ? l[0] : null; return r; }",
  "if (l.length) { const r = lista(`${fam[1]}:`, l.slice(0, 12), '', [btn(`Añade ${l[0].corto || l[0].nombre}`, `pon ${l[0].corto || l[0].nombre}`)]); ultimo = l.length === 1 ? l[0] : null; return r; }")
r("if (!c.length) return R('Tu pedido aún está vacío. Dime qué te apetece y te lo apunto 🙂', { op: INICIO().slice(0, 3) });\n      return R(`Tu pedido ahora:",
  "if (!c.length) return R('Tu encargo aún está vacío. Dime qué te apetece y te lo apunto 🙂', { op: INICIO().slice(0, 3) });\n      return R(`Tu encargo ahora:")
r("if (/\\b(carta|menu|precio|precios|cuanto|que teneis|que hay)\\b/.test(t)) return R(`La carta tiene *desayunos* (hasta las ${f.desayunosHasta}), *cafés y tés*, *zumos naturales*, *batidos*, *salados y crepes*, cosas *para picar*, *tartas caseras y dulces* y bebidas. ¿Qué te enseño?`, { op: [btn('Desayunos'), btn('Tartas', 'que tartas teneis'), btn('Batidos', 'batidos'), btn('Salados', 'crepes salados')], ir: 'carta' });",
  "if (/\\b(carta|menu|vitrina|precio|precios|cuanto|que teneis|que hay|que vendeis)\\b/.test(t)) return R(`En la vitrina hay *cookies* (también en caja de 6), *croissants y bollería* (croissant, napolitana, cruffin, rol de canela) y *tartas por porción*. Los precios son de ejemplo hasta que los confirme la tienda. ¿Qué te enseño?`, { op: [btn('Cookies', 'que cookies teneis'), btn('Croissants', 'que croissants teneis'), btn('Tartas', 'que tartas teneis')], ir: 'vitrina' });")
r("if (/^(hola|buenas|hey|buenos dias|buenas tardes|buenas noches|que tal)\\b/.test(t)) return R(`¡Hola! 👋 Soy el asistente automático de *MentaCanela*. Te digo qué hay y cuánto cuesta, y si quieres te lo añado al pedido: prueba con «pon 2 cafés con leche y una Red Velvet».`, { op: INICIO() });",
  "if (/^(hola|buenas|hey|buenos dias|buenas tardes|buenas noches|que tal)\\b/.test(t)) return R(`¡Hola! 👋 Soy el asistente automático de *La Pâtisserie de Mónica*. Te digo qué hay y cuánto cuesta, y si quieres te lo añado a tu encargo: prueba con «2 cookies y un cruffin de frambuesa».`, { op: INICIO() });")
r("if (/\\b(gracias|genial|perfecto|vale|ok|guay|adios|hasta luego)\\b/.test(t)) return R('¡A ti! Que disfrutes tu rato 🍃');", "if (/\\b(gracias|genial|perfecto|vale|ok|guay|adios|hasta luego)\\b/.test(t)) return R('¡A ti! Que lo disfrutes 🌸');")
r("return R(`Eso no lo sé responder con la información de la carta 🙏 Puedo ayudarte con lo que hay, los precios, el horario o tu pedido. Si es otra cosa, pregúntalo en barra o al *${tel()}*.`",
  "return R(`Eso no lo sé responder con la información de esta web 🙏 Puedo ayudarte con la vitrina, los precios, el horario o tu encargo. Si es otra cosa, pregúntalo en la tienda al *${tel()}*.`")
r("r = R(`Se me ha liado algo 😅 Pregúntalo en barra o al *${tel()}*.`);", "r = R(`Se me ha liado algo 😅 Pregúntalo en la tienda al *${tel()}*.`);")

r("lineas.push('En la carta solo figura el nombre. Pregunta en barra por los ingredientes antes de pedir.');", "lineas.push('En la vitrina solo figura el nombre. Pregunta en la tienda por los ingredientes antes de encargar.');")
r("return R('Lo dejamos aquí. Tu pedido sigue como estaba.', { op: [verPedido()] });", "return R('Lo dejamos aquí. Tu encargo sigue como estaba.', { op: [verPedido()] });")
r("if (antes && /^(?:vacia|borra|cancela|quita)\\w* (?:todo|el pedido)/.test(norm(crudo))) pendiente = null;", "if (antes && /^(?:vacia|borra|cancela|quita)\\w* (?:todo|el pedido|el encargo)/.test(norm(crudo))) pendiente = null;")
# P05: «¿abrís el sábado y cuánto vale el croissant?» contesta las dos cosas (el horario solo salta sin piezas nombradas)
r("    const r = responder0(crudo);\n    // si queda", """    const r = responder0(crudo);
    { const t = norm(crudo);
      if (r && /\\b(abris|abre|abren|abierto|abierta|cerrais|cierra|cierran|horario)\\b/.test(t) && !/\\b(encarg\\w*|recog\\w*)\\b/.test(t) && buscaPlatos(t).length && !/🕐|abren|abierta|cerrad/.test(r.texto)) {
        const h = horarioDe(t); r.texto = `${h.texto}\\n\\n${r.texto}`;
      } }
    // si queda""")
# ---------------------------------------------------------------- interfaz
r("const GUARDA = 'mc-chat';", "const GUARDA = 'pm-chat';")
r("const NOMBRE_ZONA = { visita: 'el horario y cómo llegar', como: 'cómo pedir en mesa', alergenos: 'los alérgenos', destacados: 'lo recomendado', carta: 'la carta' };",
  "const NOMBRE_ZONA = { visitanos: 'el horario y cómo llegar', encargar: 'cómo encargar', alergenos: 'los alérgenos', vitrina: 'la vitrina' };")
r("i.src = window.MCPlantillas.foto(x.foto);", "i.src = `img/fotos/${x.foto}.webp`;")
r("n.textContent = 'Demostración: en el local de verdad, una pregunta así la contestaría el personal (en barra o por teléfono).';",
  "n.textContent = 'Demostración: en la tienda de verdad, una pregunta así la contestaría el personal por teléfono o en persona.';")
r("function bienvenida() { responde(R(`¡Hola! 👋 Soy el asistente automático de *MentaCanela*. Te digo qué hay, qué lleva y cuánto cuesta, y te lo añado al pedido.\\n\\nPrueba con «pon 2 cafés con leche y una Red Velvet».`, { op: INICIO() })); }",
  "function bienvenida() { responde(R(`¡Hola! 👋 Soy el *asistente automático* de La Pâtisserie de Mónica (no soy una persona). Te digo qué hay, qué lleva y cuánto cuesta, y te lo añado a tu encargo.\\n\\nPrueba con «2 cookies y un cruffin de frambuesa». Si prefieres hablar con la tienda: *${tel()}*.`, { op: INICIO() })); }")

# quedan restos de MentaCanela?
for resto in ['MentaCanela', 'camarero', 'barra', 'desayunosHasta', 'mesa ', 'facebook', 'MCPlantillas']:
    if resto in s:
        lineas = [i + 1 for i, l in enumerate(s.splitlines()) if resto in l]
        print(f'aviso: queda «{resto}» en las líneas {lineas[:12]}')
DESTINO.write_text(s, encoding='utf-8', newline='\n')
print('asistente.js escrito:', len(s), 'caracteres')
