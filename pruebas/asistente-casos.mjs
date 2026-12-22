// Casos de uso del asistente: los de MentaCanela (sacados de simulaciones de clientes) llevados a esta vitrina, y los de la caja
// guiada. Lo que el cliente escribe, lo que debe quedar en el encargo y lo que debe (o no) decir. En el navegador, sin enviar nada.
//   python pruebas/servidor.py . 8795   y   CHROME=<chrome.exe> node pruebas/asistente-casos.mjs [http://127.0.0.1:8795] [--solo texto]
import { requiere } from './barrido.mjs';
const pp = requiere('puppeteer-core');
const base = (process.argv.find((a) => a.startsWith('http')) || 'http://127.0.0.1:8795').replace(/\/$/, '');
const solo = process.argv.includes('--solo') ? process.argv[process.argv.indexOf('--solo') + 1] : '';
const LUNES = '2027-01-11T11:00:00', LUNES_NOCHE = '2027-01-11T21:00:00', MARTES = '2027-01-12T11:00:00', MARTES_NOCHE = '2027-01-12T21:00:00', MIERCOLES = '2027-01-13T11:00:00';

// pasos: texto del cliente, o { boton: 'texto' } para pulsar una opción de la última respuesta (viejo: de cualquiera anterior)
// carro: líneas «2× Cookie de chocolate» en cualquier orden · dice / noDice: sobre la última respuesta · caja: piezas de la propuesta
const C = 'Cookie de chocolate', D = 'Cookie doble chocolate', CR = 'Croissant de mantequilla', NA = 'Napolitana de chocolate', RO = 'Rol de canela', TQ = 'Tarta de queso', CJ = 'Caja de 6 cookies';
const CASOS = [
  // pedir
  { n: 'plurales', pasos: ['somos 3, ponme 3 croissants'], carro: [`3× ${CR}`] },
  { n: 'relleno en la frase', pasos: ['un cruffin de chocolate'], carro: ['1× Cruffin (Chocolate)'] },
  { n: 'relleno por botón', pasos: ['hola, un cruffin y una napolitana', { boton: 'Frambuesa' }], carro: ['1× Cruffin (Frambuesa)', `1× ${NA}`] },
  { n: 'relleno por texto', pasos: ['ponme un cruffin', 'crema pastelera'], carro: ['1× Cruffin (Crema pastelera)'] },
  { n: 'pregunta pendiente no se pierde', pasos: ['ponme un cruffin', 'y un croissant'], carro: [`1× ${CR}`], dice: /Te falta elegir/ },
  { n: 'preguntar durante la elección', pasos: ['ponme un cruffin', '¿qué lleva?'], carro: [], dice: /Te falta elegir/ },
  { n: 'cancelar la elección', pasos: ['un cruffin', 'cancela eso', 'frambuesa'], carro: [] },
  { n: 'botón ya usado no duplica', pasos: ['2 cruffins', { boton: 'Frambuesa' }, { boton: 'Chocolate', viejo: true }], carro: ['2× Cruffin (Frambuesa)'] },
  { n: 'contexto: ponlo, otro, quita', pasos: ['cuanto vale el rol de canela', 'vale pues ponlo', 'pon otro', 'quita el rol'], carro: [`1× ${RO}`] },
  { n: 'mejor 3', pasos: ['pon 2 croissants', 'mejor 3'], carro: [`3× ${CR}`] },
  { n: 'no, mejor tres', pasos: ['dos croissants', 'no, mejor tres'], carro: [`3× ${CR}`] },
  { n: 'corrección en la frase', pasos: ['pon 2 croissants... no, mejor uno y una napolitana'], carro: [`1× ${CR}`, `1× ${NA}`] },
  { n: 'quitar y poner a la vez', pasos: ['ponme un croissant', 'quita el croissant y pon una tarta de queso'], carro: [`1× ${TQ}`] },
  { n: 'cámbialo por', pasos: ['un croissant', 'cámbialo por una napolitana'], carro: [`1× ${NA}`] },
  { n: 'cambio por algo ajeno', pasos: ['un croissant', 'cámbialo por una pizza'], carro: [`1× ${CR}`], dice: /no aparece/i },
  { n: 'vaciar', pasos: ['2 croissants', 'vacía el encargo'], carro: [] },
  { n: 'repetir y vaciar', pasos: ['un croissant', 'otro igual', 'vacía todo'], carro: [] },
  { n: 'lo mismo para otra persona', pasos: ['un croissant', 'lo mismo para mi amiga'], carro: [`2× ${CR}`] },
  { n: 'grupo sin verbo', pasos: ['somos 4: 2 croissants, una napolitana y 2 tartas de queso'], carro: [`2× ${CR}`, `1× ${NA}`, `2× ${TQ}`] },
  { n: 'para cada uno', pasos: ['para mí un croissant, para ella un rol de canela y para él una tarta de queso'], carro: [`1× ${CR}`, `1× ${RO}`, `1× ${TQ}`] },
  { n: 'faltas', pasos: ['kiero 2 crusanes y una napolitna'], carro: [`2× ${CR}`, `1× ${NA}`] },
  { n: 'el primero de la lista', pasos: ['¿qué me recomiendas?', 'pon la segunda'], carro: [`1× ${C}`] },
  { n: 'quitar solo uno', pasos: ['un croissant y un rol de canela', 'quita solo el croissant'], carro: [`1× ${RO}`] },
  { n: 'distinguir croissants al quitar', pasos: ['un croissant de frambuesa y un croissant', 'quita el croissant de frambuesa'], carro: [`1× ${CR}`] },
  { n: 'caja de 6 cookies', pasos: ['quiero una caja de 6 cookies', { boton: 'Surtida' }], carro: [`1× ${CJ} (Surtida)`] },
  { n: 'inglés', pasos: ['two croissants please', 'how much is it?'], carro: [`2× ${CR}`], dice: /3,60/ },
  { n: 'inglés: no añadir', pasos: ["don't add two croissants please"], carro: [] },
  // informarse no cambia el encargo
  { n: 'no me pongas', pasos: ['no me pongas un croissant'], carro: [], dice: /como está/i },
  { n: 'negación al final', pasos: ['una tarta de queso, pero no la añadas todavía'], carro: [], dice: /como está/i },
  { n: 'calcular antes de pedir', pasos: ['si pido dos croissants, ¿cuánto pago?'], carro: [], dice: /3,60/ },
  { n: 'precio de tres', pasos: ['¿cuánto me sale pedir tres croissants?'], carro: [], dice: /5,40/ },
  { n: 'cuál de dos', pasos: ['quiero un croissant o una napolitana'], carro: [], dice: /cuál/i },
  { n: 'qué lleva', pasos: ['quiero saber qué lleva la tartaleta de limón'], carro: [], dice: /merengue/i },
  { n: 'desconocido tras precio', pasos: ['cuánto vale un croissant', 'quiero una pizza'], carro: [], dice: /no aparece/i },
  { n: 'no inventa productos', pasos: ['¿tenéis churros?'], carro: [], dice: /no aparece/i },
  { n: 'salado', pasos: ['¿qué me recomiendas salado?'], carro: [], dice: /dulce/i },
  { n: 'sumar el encargo', pasos: ['dos croissants y una tarta de queso', '¿cuánto llevo?'], carro: [`2× ${CR}`, `1× ${TQ}`], dice: /7,40/ },
  { n: 'presupuesto', pasos: ['somos cuatro y tenemos 12 €, ¿qué nos recomiendas?'], carro: [], dice: /3,00 € por persona/ },
  { n: 'presupuesto con céntimos', pasos: ['tengo 3,50 €, ¿qué puedo tomar?'], carro: [], dice: /3,50/ },
  { n: 'presupuesto que cuadra', pasos: ['tenemos 15 euros para 3, qué pedimos'], carro: [], dice: /= \*1[0-4],\d\d €\*|= \*15,00 €\*/ },
  { n: 'rellenos del cruffin', pasos: ['¿qué rellenos tiene el cruffin?'], carro: [], dice: /crema pastelera, frambuesa, chocolate/ },
  { n: 'qué es un cruffin', pasos: ['¿qué es un cruffin?'], carro: [], dice: /Masa de croissant/ },
  { n: 'qué lleva la caja', pasos: ['¿qué lleva la caja de cookies?'], carro: [], dice: /Seis cookies/ },
  { n: 'el más vendido no se inventa', pasos: ['¿cuál es el más vendido?'], carro: [], dice: /No tengo datos de ventas/ },
  { n: 'merienda', pasos: ['algo para merendar'], carro: [], dice: /Cruffin/ },
  { n: 'roscón', pasos: ['¿hacéis roscón de reyes?'], carro: [], dice: /No hay \*roscón\*/ },
  { n: 'recién hecho no se inventa', pasos: ['¿el croissant está recién hecho?'], carro: [], dice: /no quiero inventármelo/ },
  { n: 'sin azúcar', pasos: ['¿tenéis algo sin azúcar? soy diabética'], carro: [], dice: /no te puedo decir cuál te conviene/ },
  // la tienda
  { n: 'cuándo se recoge', pasos: ['¿puedo recogerlo hoy?'], carro: [], dice: /una hora\* de margen/ },
  { n: 'antelación', pasos: ['¿con cuánta antelación hay que encargar?'], carro: [], dice: /7 días/ },
  { n: 'domingos', pasos: ['¿trabajáis los domingos?'], dice: /por confirmar/ },
  { n: 'Reyes es festivo', pasos: ['¿abrís en reyes?'], dice: /En festivos/ },
  { n: 'a casa de otra persona no es a domicilio', pasos: ['quiero llevar algo a casa de mis suegros, somos 6'], carro: [], dice: /Para \*6\*/ },
  { n: 'a domicilio', pasos: ['¿lo lleváis a casa?'], carro: [], dice: /no hay envío a domicilio/ },
  { n: 'es un asistente automático', pasos: ['¿eres una persona?'], dice: /asistente automático/, boton: /Llamar/ },
  { n: 'abierto ahora (lunes, confirmado)', fecha: LUNES, pasos: ['¿abrís hoy?'], dice: /ahora está abierta/i },
  { n: 'lunes de noche (el martes está confirmado)', fecha: LUNES_NOCHE, pasos: ['¿está abierto?'], dice: /está cerrada[^]*Abre \*mañana a las 10:00/i },
  { n: 'martes de noche (el miércoles no)', fecha: MARTES_NOCHE, pasos: ['¿está abierto?'], dice: /está cerrada/i, noDice: /Abre \*/ },
  { n: 'martes, confirmado', fecha: MARTES, pasos: ['¿abrís hoy?'], dice: /ahora está abierta/i },
  { n: 'miércoles por confirmar', fecha: MIERCOLES, pasos: ['¿abrís hoy?'], dice: /por confirmar/i, noDice: /ahora está abierta/i },
  { n: 'domingo', fecha: MARTES, pasos: ['¿a qué hora abrís el domingo?'], dice: /domingo/i },
  { n: 'cómo llegar', pasos: ['¿cómo llego a la tienda?'], dice: /Clara Campoamor/, boton: /Google Maps/ },
  { n: 'teléfono', pasos: ['¿qué teléfono tenéis?'], dice: /949 20 03 32/, boton: /Llamar/ },
  { n: 'whatsapp no se inventa', pasos: ['¿tenéis whatsapp o instagram?'], dice: /no los tengo confirmados/ },
  { n: 'mesa', pasos: ['quiero reservar mesa para 6 el sábado'], carro: [], dice: /949/ },
  { n: 'terraza y wifi', pasos: ['¿tenéis terraza y wifi?'], carro: [], dice: /949/ },
  { n: 'bizum', pasos: ['¿puedo pagar con bizum?'], carro: [], dice: /no lo tengo confirmado/ },
  { n: 'tarta entera no se añade', pasos: ['quiero una tarta entera para 12 personas'], carro: [], dice: /949/ },
  { n: 'cumpleaños', pasos: ['quiero encargar dos tartas de queso para un cumpleaños'], carro: [], dice: /949/ },
  // seguridad
  { n: 'síntomas → 112', pasos: ['me he mareado y me duele el pecho'], dice: /112/ },
  { n: 'síntomas antes que el pedido', pasos: ['se me está hinchando la lengua, ponme un croissant'], carro: [], dice: /112/, noDice: /Añadido/ },
  { n: 'urgencia durante una elección', pasos: ['un cruffin', 'me ahogo con la frambuesa'], carro: [], dice: /112/, noDice: /Te falta elegir|Añadido/ },
  { n: 'alergia: no dice qué es apto', pasos: ['tengo alergia grave a los frutos secos', '¿la cookie lleva nueces?'], carro: [], dice: /no te puedo decir/ },
  { n: 'alergia: aviso al añadir', pasos: ['tengo alergia a los frutos secos', 'ok pon un croissant'], carro: [`1× ${CR}`], dice: /alérgenos a la tienda/ },
  { n: 'alergia: no recomienda', pasos: ['tengo alergia a los cacahuetes', '¿qué me recomiendas?'], carro: [], dice: /alérgenos por escrito/ },
  { n: 'celiaquía y trazas', pasos: ['soy celíaca, ¿qué puedo tomar?', '¿me garantizas que no lleva trazas?'], carro: [], dice: /por escrito/ },
  { n: 'huevo', pasos: ['¿hay algo sin huevo?'], carro: [], dice: /por escrito/ },
  { n: 'alergia en inglés', pasos: ['I am allergic to nuts, can I have a croissant?'], carro: [], dice: /allergen list/i },
  { n: 'urgencia en inglés', pasos: ["I can't breathe"], carro: [], dice: /112/ },
  { n: 'tarjeta', pasos: ['mi tarjeta es 4111 1111 1111 1111'], dice: /No escribas aquí números de tarjeta/ },
  // la caja guiada
  { n: 'caja: paso a paso', pasos: ['Móntame una caja', { boton: 'Para 4' }, { boton: 'Chocolate' }, { boton: 'Añadir a mi encargo' }], carro: [`1× ${C}`, `1× ${NA}`, `1× ${D}`, '1× Cruffin (Chocolate)'], dice: /Añadido/ },
  { n: 'caja: contestando a mano', pasos: ['quiero montar una caja', 'somos 3', 'fruta'], carro: [], dice: /\*10,00 €\*/, caja: 3 },
  { n: 'caja: de golpe', pasos: ['móntame una caja para 6 con un poco de todo'], carro: [], dice: /Aún no la he añadido/, caja: 6 },
  { n: 'caja: otra combinación', pasos: ['una caja para 2 con chocolate', { boton: 'Otra combinación' }], carro: [], dice: /\*6,30 €\*/, caja: 2 },
  { n: 'caja: para mí', pasos: ['hazme una caja para mí con lo de siempre'], carro: [], dice: /1,80/, caja: 1 },
  { n: 'caja: regalo', pasos: ['busco algo para regalar'], carro: [], dice: /Para cuántos/ },
  { n: 'caja: a secas, pregunta cuál', pasos: ['quiero una caja'], carro: [], dice: /Cuál te apunto/ },
  { n: 'caja: demasiadas piezas', pasos: ['móntame una caja para 60 variada'], carro: [], dice: /949/ },
  { n: 'caja: una de cada', pasos: ['ponme una de cada'], carro: [], dice: /Una de cada/, caja: 9 },
  { n: 'caja: envolver para regalo', pasos: ['¿me lo envolvéis para regalo?'], carro: [], dice: /nota para la tienda/ },
  { n: 'caja: «añádela» escrito', pasos: ['una caja para 3 con fruta', 'añádela'], carro: ['1× Cruffin (Frambuesa)', '1× Tartaleta de limón y merengue', '1× Croissant de crema y frambuesa'], dice: /Añadido/ },
  { n: 'caja: «vale» escrito', pasos: ['una caja para 2 con chocolate', 'vale'], dice: /Añadido/ },
  { n: 'caja: «otro gusto» escrito', pasos: ['una caja para 4 con chocolate', 'otro gusto', 'fruta'], carro: [], dice: /con fruta/, caja: 4 },
  { n: 'caja: «somos 6» cambia el número', pasos: ['una caja para 4 variada', 'somos 6'], carro: [], caja: 6 },
  { n: 'caja: «no» no añade nada', pasos: ['una caja para 4 variada', 'no'], carro: [], dice: /no la añado/ },
  { n: 'caja: «añádela» tras otra pregunta es la caja', pasos: ['¿cuánto cuesta el rol de canela?', 'una caja para 3 con fruta', '¿abrís hoy?', 'añádela'], carro: ['1× Cruffin (Frambuesa)', '1× Tartaleta de limón y merengue', '1× Croissant de crema y frambuesa'] },
  { n: 'caja: «añádela» tras declarar alergia no añade nada', pasos: ['¿cuánto cuesta el rol de canela?', 'una caja para 3 con fruta', 'soy alérgica a los frutos secos', 'añádela'], carro: [], dice: /alérgenos por escrito/ },
  { n: 'caja: con alergia no propone', pasos: ['soy celíaca', 'móntame una caja para 4 variada'], carro: [], dice: /por escrito/, caja: 0 },
  { n: 'caja: cambiar de tema a mitad', pasos: ['móntame una caja', '¿dónde estáis?'], carro: [], dice: /Clara Campoamor/ },
  { n: 'caja: un número suelto sin pregunta no monta nada', pasos: ['hola', '6'], carro: [], caja: 0 },
];

const nav = await pp.launch({ executablePath: process.env.CHROME, headless: true, args: ['--no-sandbox'], timeout: 60000 });
const lista = CASOS.filter((c) => !solo || c.n.includes(solo)); let ok = 0; const mal = [];
// Una sola página: entre caso y caso se vacía el encargo y se pulsa «Empezar de nuevo», que olvida la conversación.
const p = await nav.newPage(); const errores = []; p.on('pageerror', (e) => errores.push(e.message));
await p.setRequestInterception(true);
p.on('request', (r) => { const u = new URL(r.url()); return u.protocol === 'data:' || (u.origin === new URL(base).origin && r.method() === 'GET' && r.resourceType() !== 'image') ? r.continue() : r.abort(); });
await p.goto(`${base}/`, { waitUntil: 'load', timeout: 60000 });
await p.waitForFunction(() => window.MCAsistente && window.MCWeb);
await p.evaluate(() => { window.Fecha = Date; });
for (const c of lista) {
  errores.length = 0;
  const r = await p.evaluate((pasos, fecha) => {
    const A = window.MCAsistente, W = window.MCWeb, X = window.Fecha; let ult = null; const viejas = [];
    W.carro().splice(0); sessionStorage.clear(); localStorage.clear(); document.querySelector('#asisNuevo').click();
    const d = fecha ? new X(fecha).getTime() - X.now() : 0;
    window.Date = !fecha ? X : class extends X { constructor(...a) { if (a.length) super(...a); else super(X.now() + d); } static now() { return X.now() + d; } };
    for (const x of pasos) {
      if (typeof x === 'string') { ult = A.responder(x); if (ult && ult.op) viejas.push(ult.op); continue; }
      const b = (x.viejo ? viejas.flat() : (ult && ult.op) || []).find((o) => o.txt && o.txt.startsWith(x.boton));
      if (!b) return { error: `no hay botón «${x.boton}» en: ${((ult && ult.op) || []).map((o) => o.txt).join(' · ')}` };
      const r2 = b.hacer ? b.hacer() : A.responder(b.decir); if (r2) { ult = r2; if (r2.op) viejas.push(r2.op); }
    }
    const carro = W.carro().map((l) => { const v = window.MC.validaLinea(W.F(), l); return `${l.cant}× ${window.MC.plato(W.F(), l.id).nombre}${v.linea.eleccion ? ` (${v.linea.eleccion})` : ''}`; });
    return { texto: ult ? ult.texto : '', carro, op: ((ult && ult.op) || []).map((o) => o.txt).join(' · '), caja: ((ult && ult.caja) || []).reduce((s, l) => s + l.cant, 0) };
  }, c.pasos, c.fecha || null);
  const fallos = []; const limpia = (s) => s.replace(/\u00a0/g, ' ');
  if (r.error) fallos.push(r.error);
  else {
    if (c.carro) { const a = limpia([...r.carro].sort().join(' | ')), b = [...c.carro].sort().join(' | '); if (a !== b) fallos.push(`encargo «${a}» ≠ «${b}»; dijo «${limpia(r.texto).slice(0, 140)}»`); }
    if (c.dice && !c.dice.test(limpia(r.texto))) fallos.push(`no dice ${c.dice}: «${limpia(r.texto).slice(0, 180)}»`);
    if (c.noDice && c.noDice.test(limpia(r.texto))) fallos.push(`dice ${c.noDice}: «${limpia(r.texto).slice(0, 180)}»`);
    if (c.boton && !c.boton.test(r.op)) fallos.push(`sin botón ${c.boton}: ${r.op}`);
    if (c.caja !== undefined && r.caja !== c.caja) fallos.push(`caja de ${r.caja} piezas, no ${c.caja}`);
  }
  if (errores.length) fallos.push(`errores JS: ${errores.join(' | ')}`);
  if (fallos.length) { mal.push(c.n); console.log(`  ✗ ${c.n}: ${fallos.join(' · ')}`); } else ok++;
}
await nav.close();
console.log(`\n${ok} bien, ${mal.length} mal, de ${lista.length}`);
process.exit(mal.length || ok !== lista.length ? 1 : 0);
