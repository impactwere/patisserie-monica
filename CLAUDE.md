# WEB_patisserie-monica · instrucciones para Claude

Propuesta de web para La Pâtisserie de Mónica (pastelería, Guadalajara). Vitrina, encargo para recoger y asistente
automático. Demo: `noindex`, banda de propuesta, nada se envía ni se cobra. Lee antes `README.md` (qué datos son reales).

## Reglas de este proyecto

- **La vitrina sale de `ficha.json`.** Nunca se edita a mano el bloque VITRINA de `index.html` ni `ficha.js`: se cambia la
  ficha y `python construir.py`.
- **No inventar** precios, horarios, productos ni formas de pago. Lo no confirmado va marcado (`data-assumed`, «por
  confirmar») y el asistente nunca dice «abierto ahora» de un día sin confirmar.
- **Asistente** (`asistente.js`): primero el 112 ante una reacción, nunca «sin gluten» asegurado, pedir una persona va antes
  que nada, el texto del visitante siempre como texto. Tras cambiarlo: `node --check asistente.js` y
  `node pruebas/conversa.mjs pruebas/conversaciones.json` sin errores y revisando las respuestas.
- Valoración de Google: no se muestra; solo el enlace a sus opiniones.
- Fotos: provisionales con créditos en `privacidad.html#creditos`. No usar fotos de la tienda sin su permiso. GPT para
  imágenes solo cuando el CEO lo autorice.
- Diseño: `DESIGN.md` manda (colores de la pared y el rótulo, la flor como único gesto, sin tarjetas con sombra ni brillos).

## Antes de subir

`node ../../../context/04_Pruebas_y_simulaciones/revisar-todo.mjs .` sin ningún MAL, barrido a 320/390/768/1024/1366 sin
hallazgos y las conversaciones revisadas. Reglas comunes de git y publicación: `CLAUDE.md` de la raíz de Impactwere.
