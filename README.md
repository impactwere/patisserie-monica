# La Pâtisserie de Mónica · propuesta de web

Propuesta de ImpactWere para **La Pâtisserie de Mónica** (Bulevar Clara Campoamor, 19 · 19005 Guadalajara · 949 20 03 32).
Web estática con vitrina, **encargo para recoger en tienda** (día y hora dentro del horario, una hora de margen, pago al
recoger) y un **asistente automático** que contesta con los datos de la vitrina y añade piezas al encargo. Sale de MentaCanela.

Es una **demostración**: `noindex`, banda visible de propuesta, los encargos no salen del navegador y nada se cobra.

## Datos: qué es real y qué falta confirmar con la tienda

| Dato | Estado | Fuente |
|---|---|---|
| Nombre, dirección, teléfono, acceso en silla de ruedas | Real | Ficha de Google Maps (21/12/2026) |
| Horario del **lunes** 10:00–14:00 y 16:00–18:00 | Real | Ficha de Google Maps |
| Horario de martes a domingo | **Por confirmar** (supuesto: L–V como el lunes, sábado mañana, domingo cerrado) | — |
| Productos (cookies, croissants, cruffin, rol de canela) | Vistos en sus fotos de Google; **la carta exacta, por confirmar** | Fotos de su ficha |
| Precios | **De ejemplo** (`preciosConfirmados: false`) | — |
| Tartas por porción | **Supuesto**, por confirmar | — |
| Formas de pago, alérgenos por pieza, tartas por encargo, envío | **No constan**: el asistente remite al teléfono | — |
| Fotos | **Provisionales** de Wikimedia Commons (créditos en `privacidad.html#creditos`) | — |

Cuando la tienda confirme: se cambia `ficha.json` (`horarioConfirmado`, `diasConfirmados`, `preciosConfirmados`, precios,
productos), `python construir.py` y se vuelven a pasar las pruebas. La valoración de Google **no se muestra** (W0061).

## Cómo está hecho

- `ficha.json` → `python construir.py` → `ficha.js` y los bloques de `index.html` (vitrina, saltos, horario, alérgenos,
  línea de hoy y JSON-LD). La vitrina sale **solo** de la ficha.
- `nucleo.js`: reloj de Madrid, horario, horas de recogida, precios y validación del encargo (sin DOM).
- `web.js`: vitrina, opciones (relleno del cruffin, sabor de la caja), hoja del encargo, confirmación.
- `asistente.js`: asistente en el navegador, sin IA externa. Sale del de MentaCanela (86 conversaciones probadas);
  `pruebas/adaptar_asistente.py` deja constancia de cada cambio respecto al original.
- `estilos.css` y `DESIGN.md`: el sistema (colores de la pared y el rótulo de la tienda, Instrument Serif + Figtree en local).
- Guardado en el navegador: `pm-encargo`, `pm-datos`, `pm-chat` (sesión) y `pm-enviados` (local, últimos 5).

## Probar

```bash
python pruebas/servidor.py . 8797                       # http://127.0.0.1:8797
CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" node pruebas/conversa.mjs pruebas/conversaciones.json http://127.0.0.1:8797
CHROME=... node pruebas/barrido.mjs http://127.0.0.1:8797 --anchos 320,390,768,1024,1366
CHROME=... node pruebas/capturas.mjs http://127.0.0.1:8797   # capturas a ../Imágenes/capturas-revision
node ../../../context/04_Pruebas_y_simulaciones/revisar-todo.mjs .   # antes de cada push
```

La 404 lleva `<base href="/patisserie-monica/">`: en local solo se ve bien servida bajo esa ruta.

## Pendiente

- Fotos propias (de la tienda, con su permiso, o encargadas a GPT cuando se autorice). Sin foto hoy: cookies, croissant de
  frambuesa, cruffin.
- Confirmar con la tienda los datos de la tabla de arriba.
- Panel de la tienda para recibir encargos (se puede sacar de `mentacanela-panel`) y envío real (hoy es una demostración).
- Repositorio en la organización `impactwere` y publicación en GitHub Pages: **no hecho**, a la espera de visto bueno.
