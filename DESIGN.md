# DESIGN.md · La Pâtisserie de Mónica

**Dirección (v3, 21/12/2026): «La caja».** De la tienda lo que uno se lleva a casa es una caja de cartón. La web es eso: las piezas
de la portada saltan a la caja al bajar, se le pone la hora, se cierra, se ata con una cinta y se sella con la flor. Lo que añades a tu encargo va
cayendo en esa misma caja, y al confirmar se cierra delante de ti.

La v2 copiaba la estructura de MentaCanela. De ella queda el motor del encargo y el asistente; el diseño es propio.

## Referencias
| Qué se toma | De dónde (galería de `referencias-webs`) |
|---|---|
| El nombre enorme como única imagen tipográfica | Locomotive |
| Un campo de color plano y saturado a sangre, sin degradados | Pitch, Ableton |
| Objetos reales recortados que flotan, sin marcos ni tarjetas | Cosmos |

## Sistema
- **Color (con papel):** `--campo #1F7564` (el turquesa de la flor, oscurecido para leer encima: portada, caja, botones),
  `--rotulo #1D2B25` (el verde del rótulo: Visítanos y pie), `--crema #FBF6EC` y `--crema2 #F2E8D6` (la pared), `--tinta #22302A`,
  `--suave #5B5F56`, `--rojo #A3301B` (solo errores y borrar). El cartón, la fruta y el hojaldre ponen el resto.
- **Letra:** Instrument Serif **siempre cursiva**, como el rótulo, para títulos, nombres y precios. Figtree para leer y pulsar.
  Escala: 14 · 16 · 18 · 24 · 36 · título fluido · nombre de la portada.
- **Forma:** 12 px en controles, 24 px en hojas, arco de escaparate en las fotos. Sin tarjetas: la foto y el texto van sobre la pared.
- **Ritmo de la vitrina:** rejilla de 12 columnas con anchos distintos por fila (`RITMO` en `plantillas.js`), misma altura en cada fila.
  Desde 1240 px el nombre de cada parte va a la izquierda y se queda quieto mientras pasan sus piezas; así las fotos miden 22vw de alto
  (un cuarto menos que antes) y una parte entera cabe en la pantalla. En tableta, tres por fila; en móvil, dos.
- **Movimiento:** una curva para entrar `cubic-bezier(.2,.8,.2,1)`; 150 ms al pulsar, 250–450 ms al abrir, salidas más cortas.

## La escena (`efectos.js`)
- `.via` mide lo que la escena; dentro, `.lienzo` se queda pegado a la pantalla. Las piezas leen su sitio del CSS (`--x --y --w --r --z`,
  distinto en cada tamaño; `--ky` las sube en pantallas bajas).
- **El desplazamiento dice cuándo; el muelle, cómo.** Cada pieza se acerca al bajar y, al llegar su turno (`ORDEN`), se lanza sola: sube,
  gira en el aire y cae con peso. La caja acusa cada golpe (se encoge e inclina). Después, uno detrás de otro: etiqueta, tapa con un
  rebote, cinta y sello. Todo es reversible a mitad. La sección mide 310svh (280 en móvil): 50 menos que antes, para que no pese.
- El desplazamiento es el del navegador: no se secuestra. Solo se tocan `transform` y `opacity`, y no se dibuja nada en reposo.
- La sombra es una silueta aparte ya difuminada: no gira con la pieza y se aleja cuanto más alto está.
- Sin JavaScript o con «reducir movimiento»: portada quieta, los tres pasos a la vista y la caja ya llena (`caja-llena.webp`).

## Contacto y asistente (22/12/2026)
- **Mapa y teléfono, a un toque en todas las pantallas:** en la cabecera (el número entero desde 1400 px; si no, el icono), en la
  dirección de la portada, arriba del panel del asistente, en Visítanos y en la confirmación del encargo. Solo lo comprobado: Google
  Maps y 949 20 03 32. En pantallas estrechas la flor deja su sitio al nombre para que quepan.
- **Abajo a la derecha, tres botones (`.flota`):** cómo llegar, reseña y asistente. Los dos primeros, en crema, abren un diálogo pequeño
  (`.mini`) que dice qué va a pasar y lleva a Google en otra pestaña. No se piden estrellas antes ni se filtra a nadie; la reseña avisa de
  que la ficha es la real. El oscuro es el asistente. En la portada dice «¿Te ayudo?» y ocupa el hueco que le guarda
  «Montar mi caja»; al bajar se recoge en un círculo de 56 px para no tapar las piezas. El panel crece desde el botón (`clip-path`) y
  vuelve a él. En móvil sube por encima de la barra de «Mi encargo», y al abrirlo no salta el teclado.
- **La caja guiada** («Móntame una caja»: para cuántos, qué apetece) enseña la propuesta en la misma caja de cartón que «Mi encargo».
- La cabecera lleva fondo en cuanto el nombre sale de la portada: antes las piezas pasaban por detrás del texto y no se leía.

## Otros gestos
- Al añadir, la pieza vuela en curva hasta la cajita de la cabecera, que abre la tapa.
- La foto de la vitrina crece hasta ser la de la ficha y vuelve a su sitio al cerrar (View Transitions, si el navegador las tiene).
- «Mi encargo»: una pieza en la caja por cada unidad (hasta 9, luego «+n»); se recolocan solas al quitar.
- Horario: el cartel de papel de la puerta. Arriba, hoy (abierto o cerrado, sus horas en una línea y una marca en la hora actual);
  debajo, la semana con los días iguales juntos. Lo que falta por confirmar lo dice con palabras.

## Imágenes
Piezas, caja, tapa y fotos creadas con GPT con el mismo estilo (encargos en `../Imágenes/gpt/recortes` y `fotos-b`).
`python ../Imágenes/preparar_piezas.py` recorta, hace las sombras y compone las cajas. Se cambian por fotos de la tienda cuando
las den, con permiso escrito.

## Lo que no se hace
Más botones flotantes que los tres de `.flota`, globos que saltan solos, carruseles, galería de relleno, iconos por sección, tarjetas dentro de tarjetas, animaciones sin fin, textos que
aparecen al bajar, inventar reseñas o «lo más vendido», «abierto ahora» de un día sin confirmar, la valoración de Google.
