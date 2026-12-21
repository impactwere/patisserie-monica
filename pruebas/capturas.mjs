// Capturas para el repaso de diseño (escritorio 1440 y móvil 390): portada, la caja llenándose y cerrada, vitrina, ficha,
// «Mi encargo» con piezas, confirmación y Visítanos. Apunta errores de consola. Nunca sale a internet ni envía nada.
//   CHROME=<chrome.exe> node pruebas/capturas.mjs [http://127.0.0.1:8797] [carpeta]
import fs from 'node:fs';
import { requiere, espera } from './barrido.mjs';

const base = process.argv.find((a) => a.startsWith('http')) || 'http://127.0.0.1:8797';
const dir = process.argv.slice(2).find((a) => !a.startsWith('http')) || '../Imágenes/capturas-revision';
fs.mkdirSync(dir, { recursive: true });
const pp = requiere('puppeteer-core');
const nav = await pp.launch({ executablePath: process.env.CHROME, headless: true, args: ['--hide-scrollbars'] });
const errores = [];
for (const [nombre, vp] of [['1440', { width: 1440, height: 900 }], ['390', { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]]) {
  const p = await nav.newPage(); await p.setViewport(vp);
  p.on('pageerror', (e) => errores.push(`${nombre}: ${e.message}`));
  p.on('console', (m) => { if (m.type() === 'error') errores.push(`${nombre} consola: ${m.text()}`); });
  p.on('requestfailed', (r) => errores.push(`${nombre} no carga: ${r.url()}`));
  await p.setRequestInterception(true);
  p.on('request', (r) => (/^https?:\/\/(127\.0\.0\.1|localhost)/.test(r.url()) || r.url().startsWith('data:') ? r.continue() : r.abort()));
  const foto = async (n, ms = 900) => { await espera(ms); await p.screenshot({ path: `${dir}/${nombre}-${n}.png` }); };
  const baja = (x) => p.evaluate((v) => scrollTo({ top: typeof v === 'number' ? v * innerHeight : document.querySelector(v).getBoundingClientRect().top + scrollY - 70, behavior: 'instant' }), x);
  const pulsa = (s) => p.evaluate((q) => document.querySelector(q).click(), s);

  await p.goto(base + '/', { waitUntil: 'load' });
  await foto('1-portada', 2000);
  await baja(0.7); await foto('2-caen');
  await baja(1.5); await foto('3-caja-llena');
  await baja(3.1); await foto('4-caja-cerrada');
  await baja('#vitrina'); await foto('5-vitrina');
  await pulsa('#p-croissant .plato-abre'); await foto('6-ficha');
  await pulsa('#fichaAnadir'); await espera(900);
  await pulsa('#p-cookie-chocolate .mas'); await pulsa('#p-cookie-doble .mas');
  await espera(900); await pulsa('#btnPedido'); await foto('7-encargo', 1500);
  // rellenar y confirmar con datos inventados (demostración: no sale nada del navegador)
  await p.evaluate(() => { for (const id of ['fDia', 'fHora']) { const s = document.getElementById(id); s.value = [...s.options].find((o) => o.value && !o.disabled).value; s.dispatchEvent(new Event('change', { bubbles: true })); } });
  await p.type('#fNombre', 'Lucía'); await p.type('#fTel', '600111222');
  await pulsa('#pedidoEnviar'); await foto('8-confirmada', 3200);
  await p.evaluate(() => document.querySelector('#confirmacion').close());
  await baja('#visitanos'); await foto('9-visitanos');
  await p.close();
}
await nav.close();
console.log(errores.length ? `ERRORES:\n${errores.join('\n')}` : 'sin errores de consola');
