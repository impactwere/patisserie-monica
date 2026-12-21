/* Antes de pintar: si hay JavaScript y no se ha pedido «reducir movimiento», la portada y la caja se mueven (estilos.css, .viva). */
document.documentElement.classList.add('js');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('viva');
