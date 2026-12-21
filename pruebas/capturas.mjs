// Capturas para el repaso de diseño (escritorio 1440 y móvil 390): primera pantalla, página entera, hoja del encargo con
// piezas, opciones del cruffin y confirmación. Apunta errores de consola. Nunca sale a internet.
//   CHROME=<chrome.exe> node pruebas/capturas.mjs [http://127.0.0.1:8797] [carpeta]
import fs from 'node:fs';
import { requiere, espera } from './barrido.mjs';

const base = process.argv.find((a) => a.startsWith('http')) || 'http://127.0.0.1:8797';
const dir = process.argv.slice(2).find((a) => !a.startsWith('http')) || '../Imágenes/capturas-revision';
fs.mkdirSync(dir, { recursive: true });
const pp = requiere('puppeteer-core');
const nav = await pp.launch({ executablePath: process.env.CHROME, headless: true });
const errores = [];
for (const [nombre, vp] of [['1440', { width: 1440, height: 900 }], ['390', { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]]) {
  const p = await nav.newPage(); await p.setViewport(vp);
  p.on('pageerror', (e) => errores.push(`${nombre}: ${e.message}`));
  p.on('console', (m) => { if (m.type() === 'error') errores.push(`${nombre} consola: ${m.text()}`); });
  p.on('requestfailed', (r) => errores.push(`${nombre} no carga: ${r.url()}`));
  await p.setRequestInterception(true);
  p.on('request', (r) => (/^https?:\/\/(127\.0\.0\.1|localhost)/.test(r.url()) || r.url().startsWith('data:') ? r.continue() : r.abort()));
  await p.goto(base + '/', { waitUntil: 'load' });
  await p.evaluate(() => { sessionStorage.clear(); localStorage.clear(); });
  await p.goto(base + '/', { waitUntil: 'load' }); await espera(1200);
  await p.screenshot({ path: `${dir}/${nombre}-inicio.png` });
  await p.screenshot({ path: `${dir}/${nombre}-entera.png`, fullPage: true });
  // añadir: 2 cookies, 1 croissant y un cruffin (con su relleno)
  await p.evaluate(() => { document.querySelector('#p-cookie-chocolate .cant-mas').click(); document.querySelector('#p-cookie-chocolate .cant-mas').click(); document.querySelector('#p-croissant .cant-mas').click(); });
  await p.evaluate(() => document.querySelector('#p-cruffin').scrollIntoView({ block: 'center' })); await espera(300);
  await p.evaluate(() => document.querySelector('#p-cruffin .cant-mas').click()); await espera(400);
  await p.screenshot({ path: `${dir}/${nombre}-opciones.png` });
  await p.evaluate(() => { document.querySelectorAll('#hojaOpciones input')[1].checked = true; document.querySelector('#opcAnade').click(); }); await espera(500);
  await p.screenshot({ path: `${dir}/${nombre}-vitrina.png` });
  await p.evaluate(() => document.querySelector('#abreEncargo').click()); await espera(600);
  await p.screenshot({ path: `${dir}/${nombre}-hoja.png` });
  // rellenar y enviar (demostración: no sale nada)
  await p.evaluate(() => { const d = document.querySelector('#fDia'); d.value = d.options[1].value; d.dispatchEvent(new Event('change')); const h = document.querySelector('#fHora'); h.value = h.options[1].value; h.dispatchEvent(new Event('change')); });
  await p.type('#fNombre', 'Lucía'); await p.type('#fTel', '600111222');
  await p.evaluate(() => document.querySelector('#hojaCuerpo').scrollTo(0, 9999)); await espera(200);
  await p.screenshot({ path: `${dir}/${nombre}-formulario.png` });
  await p.click('#enviaEncargo'); await espera(1600);
  await p.screenshot({ path: `${dir}/${nombre}-hecho.png` });
  await p.close();
}
await nav.close();
console.log(errores.length ? `ERRORES:\n${errores.join('\n')}` : 'sin errores de consola');
