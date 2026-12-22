# La Pâtisserie de Mónica · propuesta de web

Propuesta de ImpactWere para **La Pâtisserie de Mónica** (Bulevar Clara Campoamor, 19 · 19005 Guadalajara · 949 20 03 32).
Web estática con vitrina, **encargo para recoger en tienda** (día y hora dentro del horario, una hora de margen, pago al
recoger) y un **asistente automático** que contesta con los datos de la vitrina y añade piezas al encargo. Diseño propio, «La caja»
(`DESIGN.md`); el motor del encargo y el asistente salen de MentaCanela.

- **Publicada (demo):** https://impactwere.com/patisserie-monica/ · repositorio `impactwere/patisserie-monica` (público).

Es una **demostración**: `noindex`, banda visible de propuesta, los encargos no salen del navegador y nada se cobra.

## Datos: qué es real y qué falta confirmar con la tienda

| Dato | Estado | Fuente |
|---|---|---|
| Nombre, dirección, teléfono, acceso en silla de ruedas | Real | Ficha de Google Maps (21/12/2026) |
| Horario del **lunes y martes** 10:00–14:00 y 16:00–18:00 | Real | Ficha de Google Maps |
| Horario de miércoles a domingo | **Por confirmar** (supuesto: L–V como el lunes, sábado mañana, domingo cerrado) | — |
| Productos (cookies, croissants, cruffin, rol de canela) | Vistos en sus fotos de Google; **la carta exacta, por confirmar** | Fotos de su ficha |
| Precios | **De ejemplo** (`preciosConfirmados: false`) | — |
| Tartas por porción | **Supuesto**, por confirmar | — |
| WhatsApp, correo, Instagram o web propia | **No encontrados** (22/12/2026: solo su ficha de Google y una de JobToday con la misma dirección) | Búsqueda web |
| Too Good To Go | Sale una ficha suya en el buscador; **sin comprobar** si sigue activa, no se enlaza | Búsqueda web |
| Formas de pago, alérgenos por pieza, tartas por encargo, envío | **No constan**: el asistente remite al teléfono | — |
| Fotos | **Orientativas, creadas con IA (GPT)** para la propuesta; no son de la tienda (créditos en `privacidad.html#creditos`) | `../Imágenes/gpt/` |

Cuando la tienda confirme: se cambia `ficha.json` (`horarioConfirmado`, `diasConfirmados`, `preciosConfirmados`, precios,
productos), `python construir.py` y se vuelven a pasar las pruebas. La valoración de Google **no se muestra** (W0061).

## Cómo está hecho

- `ficha.json` → `python construir.py` → `ficha.js` y los bloques de `index.html` (vitrina, saltos, horario, consejos,
  dirección, teléfono y JSON-LD), pintados con `plantillas.js` igual que en el navegador. La vitrina sale **solo** de la ficha.
- `nucleo.js`: reloj de Madrid, horario, horas de recogida, precios y validación del encargo (sin DOM).
- `web.js` (motor común de los pedidos): ficha de cada pieza con sus opciones, «− 1 +», «Mi encargo» con la caja que se llena,
  día y hora de recogida, nombre y teléfono, y la confirmación con la caja que se cierra.
- `arranque.js` marca si hay JavaScript y si se puede mover; `efectos.js`: la escena de la portada y la pieza que vuela.
- `../Imágenes/preparar_piezas.py`: de los PNG de GPT a `img/piezas/` (recortes, sombras, cajas) y `img/fotos/`.
- `asistente.js`: asistente en el navegador, sin IA externa. Sale del de MentaCanela; `pruebas/adaptar_asistente.py` deja constancia
  de la primera adaptación y desde entonces se cambia aquí directamente. Propio de esta tienda: la **caja guiada** (`montaCaja`,
  gustos en `GUSTOS`), recogida, dulces de temporada y lo que no consta (calorías, recién hecho, sin azúcar…), que remite al teléfono.
- Mapa y teléfono: `data-mapa` y `data-tel` en el HTML; `construir.py` les pone el destino desde `ficha.json`.
- `estilos.css` y `DESIGN.md`: el sistema (colores de la pared y el rótulo de la tienda, Instrument Serif + Figtree en local).
- Guardado en el navegador: `pm-encargo`, `pm-datos`, `pm-chat` (sesión) y `pm-enviados` (local, últimos 5).

## Probar

```bash
python pruebas/servidor.py . 8797                       # http://127.0.0.1:8797
CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" node pruebas/conversa.mjs pruebas/conversaciones.json http://127.0.0.1:8797
CHROME=... node pruebas/asistente-casos.mjs http://127.0.0.1:8797   # 98 casos: qué queda en el encargo y qué contesta
CHROME=... node pruebas/barrido.mjs http://127.0.0.1:8797 --anchos 320,390,768,1024,1366
CHROME=... node pruebas/capturas.mjs http://127.0.0.1:8797   # capturas a ../Imágenes/capturas-revision
node ../../../context/04_Pruebas_y_simulaciones/revisar-todo.mjs .   # antes de cada push
```

La 404 lleva `<base href="/patisserie-monica/">`: en local solo se ve bien servida bajo esa ruta.

## Pendiente

- Fotos de la tienda (con su permiso escrito) en lugar de las creadas con IA.
- Confirmar con la tienda los datos de la tabla de arriba.
- Panel de la tienda para recibir encargos (se puede sacar de `mentacanela-panel`) y envío real (hoy es una demostración).
- Rúbrica legal (`Información_general/Protocolos/RUBRICA-LEGAL.md`) antes de enseñarla como web real de la tienda.
