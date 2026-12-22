# Propuesta de web de La Pâtisserie de Mónica (vitrina, encargo para recoger y asistente automático) · ImpactWere

<!-- Generado por _Montaje/claude_md.py de la carpeta de trabajo (repositorio impactwere/impactwere). No edites lo de arriba de
     «Notas propias»: cámbialo en ese script y vuelve a lanzarlo. Lo de «Notas propias» es tuyo y se conserva. -->

- **Repositorio:** https://github.com/impactwere/patisserie-monica (público) · rama `main`
- **Su sitio en la carpeta de trabajo:** `Proyectos/Patisserie_Monica/WEB_patisserie-monica` (la marca `WEB_` dice qué es: web publicada)
- **Qué es:** Propuesta de web de La Pâtisserie de Mónica: vitrina, encargo para recoger y asistente automático
- **Publicado en:** https://impactwere.com/patisserie-monica/

Responde siempre en español.

## 1. Antes de empezar CUALQUIER tarea (obligatorio, en este orden)

1. `git status` → si hay archivos cambiados que no son de esta tarea, **para y pregunta** de quién son antes de tocar nada.
2. `git fetch` y `git status -sb` → si la primera línea dice `behind` (o `detrás`), un compañero ha subido cambios: `git pull --ff-only`.
   Si el pull no se puede hacer limpio (conflicto, o la rama se ha separado), **para y explica las dos versiones**; no lo resuelvas a ciegas.
3. Si dice `ahead` (o `adelante`), hay commits de una sesión anterior sin subir: dilo y súbelos (punto 2 de abajo) antes de empezar lo nuevo.
4. Lee la memoria del equipo antes de cambiar el comportamiento: `../../../Programas/PROGRAMA_memoria-bots/REGLAS.md` («Lo esencial») y `../../../Programas/PROGRAMA_memoria-bots/sectores/Restaurante.md`. Son fallos ya vistos: se aplican desde el principio.
5. Es una web: lee `../../../context/README.md` (lista de publicación, legal, seguridad, diseño sin ruido) y `../../../Programas/PROGRAMA_memoria-bots/webs/REGLAS-WEB.md` antes de crear o cambiar nada. Si hay que rediseñarla o rehacerla de cero, primero el selector de estilos (`python ../../../context/06_Diseño_y_contenido/selector-estilos/estilos.py --negocio "…" --sector …`) y que la persona elija.
6. **Skills que apoyan la tarea:** abre `../../../Recursos_Claude/SKILLS-POR-TAREA.md` (apartado 1 y el 0) y carga con `Skill` las que encajen, solo esas. Para este repositorio, como mínimo: `diseno-web` (o el selector de estilos) para diseñar · `revision-web` (o `web-quality-audit` + `better-interface`), `accessibility` y `break-ui` para revisar · `copywriting` para textos · `seo` y `../../../context/09_SEO/SEO.md` si es una web real · `owasp-cheatsheets` (filas «Web estática» y «Formularios»). Siempre: `superpowers:brainstorming` antes de algo nuevo · `superpowers:systematic-debugging` si algo falla · `/code-review` o `ponytail-review` antes de subir · `superpowers:verification-before-completion` antes de decir «hecho».

## 2. Al terminar cada cambio que funcione (obligatorio)

1. Pruebas: ``node --check` de los .js, `node pruebas/conversa.mjs pruebas/conversaciones.json http://127.0.0.1:8797` (con CHROME=<chrome.exe>) revisando las respuestas, y `node pruebas/barrido.mjs` (ver README)`. **Si fallan, no se sube**: arregla o deshaz, y dilo.
   Y como es una web, también `node ../../../context/04_Pruebas_y_simulaciones/revisar-todo.mjs .` (todo de una vez) o, por separado, `node ../../../context/04_Pruebas_y_simulaciones/verificar-web.mjs .` sin ningún MAL (la lista de publicación entera), `node ../../../context/04_Pruebas_y_simulaciones/csp-humo.mjs . --aviso` (la CSP no rompe nada y el aviso de demo se ve al cargar), si lleva asistente `node ../../../context/04_Pruebas_y_simulaciones/sonda-asistente.mjs .`, `node ../../../context/04_Pruebas_y_simulaciones/accesibilidad.mjs .` sin fallos graves y, si cambia el aspecto, `node ../../../context/06_Diseño_y_contenido/ruido-visual.mjs index.html`.
2. `git add` solo de los archivos que has tocado (nunca `git add .` a ciegas), `git commit -m "qué cambia y por qué"` y **`git push`**.
3. `git status -sb` otra vez: no debe quedar `ahead` ni archivos sin guardar. Si el push se rechaza porque alguien subió antes: `git pull --rebase`, pruebas otra vez y `git push`.
4. Di qué has cambiado, qué has comprobado y qué no.

Nunca: `git push --force`, reescribir la historia de la rama principal, saltarse comprobaciones (`--no-verify`), ni subir `.env`, claves, `datos/` o copias.
Cambios grandes o arriesgados: rama (`git switch -c <nombre>`), `git push -u origin <nombre>` y *pull request* (`gh pr create`).

## 3. Reglas de este repositorio

- GitHub Pages: un push a `main` publica en https://impactwere.com/patisserie-monica/ .
- Diseño, estructura y motor copiados de MentaCanela (`DESIGN.md` dice qué se copia y qué cambia): paleta de la pared y el rótulo de la tienda, Instrument Serif + Figtree, foto en arco, caja de cartón y la flor del logotipo como sello.
- La vitrina sale de `ficha.json` → `python construir.py` (escribe `ficha.js` y los bloques de `index.html` con `plantillas.js`): nunca se editan a mano esos bloques.
- **No inventar** precios, horarios, productos, formas de pago ni «lo más vendido». Solo el horario del lunes está comprobado (Google): lo demás va como «por confirmar» y ni la web ni el asistente dicen «abierto» o «abre» de un día sin confirmar.
- Asistente (`asistente.js`, sin IA externa): 112 lo primero ante una reacción, nunca «sin gluten» asegurado, pedir una persona va antes que nada, el texto del visitante siempre como texto. Tras cambiarlo: `node --check` y las 32 conversaciones de `pruebas/conversaciones.json` revisadas.
- Fotos creadas con GPT para la propuesta (encargos en `../Imágenes/gpt/`); créditos en `privacidad.html#creditos`. Fotos de la tienda solo con su permiso escrito. La valoración de Google no se muestra.
- Datos reales de clientes: no se copian, no se pegan en herramientas externas y no se usan en pruebas ni simulaciones.
- Las claves viven en `.env` (local) y en el servicio donde se despliega; aquí solo sus nombres. Si ves una clave en algo que se va a subir, para y avisa.

## 4. Comandos

- `python construir.py` · `python pruebas/servidor.py . 8797` · `CHROME=<chrome.exe> node pruebas/conversa.mjs pruebas/conversaciones.json http://127.0.0.1:8797` · `CHROME=<chrome.exe> node pruebas/capturas.mjs http://127.0.0.1:8797`

## 5. El resto de ImpactWere

Las reglas del equipo, el mapa de carpetas y todos los repositorios están en el `CLAUDE.md` de la raíz de la carpeta de trabajo (`../../../CLAUDE.md`).
Para ver de un vistazo si algún repositorio tiene cambios sin subir o sin traer: `../../../COMPROBAR.cmd`.
Si este repositorio está clonado suelto (sin la carpeta de trabajo): `gh repo clone impactwere/impactwere` y sigue su `README.md`.

## Notas propias

- **v3 «La caja» (21/12/2026):** el diseño ya **no** es una copia de MentaCanela (el apartado 3 lo dice por la v2). Manda `DESIGN.md`.
  El motor del encargo y el asistente sí vienen de allí.
- **La escena es *sticky* dentro de `.via`** (absoluta, del alto de la escena). Con un margen negativo en su lugar se sale por debajo y
  tapa la vitrina.
- **Sitio de cada pieza de la portada: en `estilos.css`** (`--x --y --w --r --z` por tamaño de pantalla). Su hueco en la caja, en `SITIO`
  de `efectos.js`; si cambia, cambiarlo también en `../Imágenes/preparar_piezas.py` (caja quieta).
- **Producto nuevo con foto:** hacen falta `img/fotos/<foto>.webp`, `img/piezas/<foto>.webp` y `img/piezas/sombra-<foto>.webp`.
- **La 404 en local** solo carga estilos si se sirve bajo `/patisserie-monica/`; en el barrido contra `127.0.0.1:8797` da falsos fallos.
- **Asistente:** tras tocarlo, `node pruebas/asistente-casos.mjs <url>` (98 casos con el encargo esperado) además de las conversaciones.
  Los botones de la caja guiada escriben la frase entera («Una caja para 4 con chocolate»): si cambia un texto, tiene que seguir
  entendiéndolo `pideCaja`.
- **Botones flotantes (`.flota`):** la portada les guarda el sitio con `padding-right` en `.portada-botones`; si cambia su ancho, cambia los dos.
- **Horario comprobado en Google: lunes y martes** (22/12/2026). Google solo enseña el día de hoy sin iniciar sesión: mirándolo otro día se
  confirma otro (`diasConfirmados` en `ficha.json`, `python construir.py`, README, privacidad y los casos de `asistente-casos.mjs`).
- **Enlace de reseña** (`resena` en `ficha.json`): lleva el identificador real de la tienda en Google. Las pruebas nunca lo abren.
- **Medir de una en una:** con varias pruebas de Chrome a la vez salen hallazgos falsos.
