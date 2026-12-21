# DESIGN.md · La Pâtisserie de Mónica

**Dirección (v2, 21/12/2026):** «MentaCanela con el rótulo de la tienda». Por petición del CEO, la web copia la estructura,
el motor y los gestos de la de MentaCanela (`Proyectos/MentaCanela/WEB_mentacanela`) y cambia la paleta, las letras y el
diseño de las piezas para que sea de esta pastelería.

## Qué se copia de MentaCanela
- Estructura: portada con foto a sangre y degradado crema a la izquierda, «Cómo funciona» con tres pasos y foto, vitrina con
  buscador, saltos con icono y tarjetas con foto, alérgenos con los 14 iconos, «Visítanos» con horario, consejos en carrusel y
  tarjeta con foto, galería, pie oscuro, botones flotantes (cómo llegar, llamar, asistente) y barra inferior en el móvil.
- Motor: `web.js` (ficha de producto, «− 1 +» en la tarjeta, hoja del pedido, la pieza que vuela al botón, aviso corto),
  `plantillas.js` y `construir.py` (las mismas plantillas en el servidor y en el navegador), `efectos.js` (apariciones,
  carrusel, foto que se enfoca al cargar).

## Qué cambia
| | MentaCanela | La Pâtisserie de Mónica |
|---|---|---|
| Fondo | crema #FBF7F0 | pared de la tienda #F8F2E8 / #F1E7D6 |
| Acento | verde menta #17773F | turquesa de la flor #2E8B78 y verde #23705F en botones |
| Oscuro | cacao #2B1F17 | verde rótulo #1D2B25 (franja y pie) |
| Letras | Fraunces + DM Sans | Instrument Serif (cursiva para el nombre y los precios, como el rótulo) + Figtree |
| Tarjeta | foto cuadrada, sombra | foto en **arco de escaparate**, borde fino, sin sombra hasta el hover |
| Precio | negrita sans | serif cursiva, como escrito en pizarra |
| Pedido | bandeja de madera con platos | **caja de cartón kraft** con cada pieza en su cápsula de papel |
| Confirmación | visto dentro de un círculo | **la flor del logotipo** girando hasta quedarse como sello |
| Flujo | pedido en mesa por QR y pago simulado | encargo para recoger: día, hora, nombre y teléfono; se paga en la tienda |

## Tokens
- Colores: `--crema #F8F2E8`, `--crema2 #F1E7D6`, `--papel #FFF`, `--linea #E6DBC8`, `--menta #23705F`, `--menta-osc #1F3D31`,
  `--menta-logo #2E8B78`, `--canela #9A5B23`, `--cacao #1D2B25`, `--texto #2F2E29`, `--suave #625C53`, `--kraft #C9A273`.
- Radios: 12 / 18 / 22 px y arco `999px 999px 14px 14px` en la foto de la tarjeta. Curva `cubic-bezier(.2,.7,.2,1)`.
- Movimiento: solo responde a acciones (añadir, abrir, confirmar) y lo que entra al bajar; con «reducir movimiento» nada se mueve.

## Fotos
Generadas con GPT (Codex con la cuenta de ChatGPT) con un mismo estilo: mármol cálido, pared crema, luz de ventana por la
izquierda, detalles turquesa. Encargos en `Proyectos/Patisserie_Monica/Imágenes/gpt/`. Se cambian por fotos de la tienda
cuando las den (con permiso escrito).

## Lo que no se hace
Fondos oscuros con brillos, partículas, antetítulos en mayúsculas, inventar reseñas o «lo más vendido», enseñar «abierto
ahora» de un día sin confirmar, valoración de Google en la página.
