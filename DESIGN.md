# DESIGN · La Pâtisserie de Mónica

**Dirección: «el rótulo de la tienda».** Sale del propio local: pared crema, rótulo manuscrito en verde botella y una flor de
cinco pétalos turquesa. La web es esa pared: crema, el nombre en grande en verde, la bollería en foto y la flor como sello.

Referencias de la galería (`referencias-webs/galeria`):
- `kinfolk`: mucho vacío y una pieza grande; lujo por contención.
- `le-labo`: artesanía creíble, foto del producto real y logo pequeño.
- `locomotive`: nombre en serif enorme como titular y un sello tipográfico propio.

Elegida sin preguntar (el encargo decía «utiliza la estética del lugar» y «prepara ya»). Dos alternativas que se descartaron:
foto a sangre con titular encima (tipo `rapha`), que se queda sin fuerza con las fotos provisionales, y una editorial en blanco y
negro (tipo `cereal`), que no se parece a la tienda.

## Tokens
| Papel | Valor |
|---|---|
| Fondo (pared) | `#F4EEE3` |
| Superficie (papel de la caja) | `#FBF8F2` |
| Tinta (rótulo) | `#1F3D31` |
| Texto secundario | `#4F5D55` (6,9:1 sobre el fondo) |
| Línea | `#E0D6C4` |
| Acento: la flor | `#2E8B78` (solo en la flor, el foco y la marca de «añadido»; nunca en texto pequeño) |
| Aviso (errores) | `#A3341F` |

- Letras: **Instrument Serif** (titulares y precios grandes; cursiva para el nombre) y **Figtree** variable (todo lo demás).
  Las dos OFL, en `fuentes-web/`.
- Escala (px): 13 · 15 · 17 · 20 · 26 · 36 · 56 · clamp(56–132) para el rótulo. 8 tamaños.
- Espacios: múltiplos de 4 (4, 8, 12, 16, 24, 32, 48, 72, 112).
- Radios: 4 (botones, campos), 12 (fotos, hojas), 999 (contador «− 1 +»).
- Una curva: `cubic-bezier(.2,.7,.2,1)`, 180 ms al tocar y 600 ms la entrada.

## Reglas
- Una acción principal por pantalla: «Encargar para recoger» en el héroe, «+» en la vitrina y «Enviar encargo» en la hoja.
- Botones rectos de radio 4: el principal en tinta con letra crema y el secundario con borde de tinta. Sin cápsulas ni flechas.
- Fotos cuadradas (12 px de radio) y una vertical en el héroe. Sin pies de foto.
- Precios en serif, con espacio fijo antes del €.
- Lo que no está confirmado lleva su marca: los precios «orientativos» en la cabecera de la vitrina y el horario «por confirmar» salvo el lunes.

## Gesto de firma: la flor
La flor de cinco pétalos del logo, siempre igual: en el rótulo, como sello sobre la foto de la portada, en el botón «Mi encargo»
(gira un pétalo, 72°, cada vez que se añade algo: así se sabe que ha entrado) y como sello grande al confirmar el encargo.

## Movimiento
Entrada del héroe una vez al cargar y el giro de la flor al añadir. Todo lo demás solo responde al tocar (hundirse al pulsar,
subrayado al pasar). Con «reducir movimiento» no se mueve nada y todo se ve en su sitio.

## Lo que no se hace
Fondo oscuro, Cinzel o Cormorant, antetítulos en mayúsculas, rejillas de tarjetas con icono, desplegables para esconder,
partículas o brillos, avisos flotantes, estrellas o notas de reseñas, frases de relleno, «abierto ahora» sacado de un horario sin confirmar.
