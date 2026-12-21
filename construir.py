"""La Pâtisserie de Mónica · construye la web a partir de ficha.json.

    python construir.py

Escribe ficha.js (los datos para el navegador) y rellena en index.html los bloques marcados con <!--NOMBRE-->…<!--/NOMBRE-->:
la vitrina, los saltos, el horario, el aviso de alérgenos, la línea de hoy y el JSON-LD. La vitrina sale solo de aquí (la
página la mejora con JavaScript, no la vuelve a pintar), así se ve y se indexa sin JavaScript y no hay dos versiones (W0067).
"""
import html
import json
import pathlib
import re

AQUI = pathlib.Path(__file__).parent
F = json.loads((AQUI / 'ficha.json').read_text(encoding='utf-8'))
e = lambda s: html.escape(str(s), quote=True)


def euros(x):
    return f"{x:.2f}".replace('.', ',') + '\u00a0€'


def tramos(t):
    return ' y '.join(f'{a}–{c}' for a, c in t) if t else 'Cerrado'


def producto(p):
    foto = (f'<img src="img/fotos/{e(p["foto"])}.webp" alt="{e(p["nombre"])}" width="640" height="640" loading="lazy" decoding="async">'
            if p.get('foto') else '<svg class="sinfoto-flor" aria-hidden="true"><use href="#flor"/></svg>')
    et = ''.join(f'<span class="etiqueta">{e(F["etiquetas"][x]["txt"])}</span>' for x in p.get('etiquetas', []) if x in F['etiquetas'])
    grupos = p.get('grupos', [])
    opciones = ''
    if grupos:
        g = F['grupos'][grupos[0]]
        opciones = f'<p class="prod-opc">{e(g["nombre"].strip("¿?"))}: {e(", ".join(i["nombre"].lower() for i in g["items"]))}</p>'
    nom = p.get('corto') or p['nombre']
    return f'''<article class="prod{' prod-sinfoto' if not p.get('foto') else ''}" id="p-{e(p['id'])}" data-id="{e(p['id'])}"{' data-opciones' if grupos else ''}>
  <div class="prod-foto">{foto}</div>
  <div class="prod-tx">
    <h4 class="prod-nombre">{e(p['nombre'])}</h4>
    <p class="prod-desc">{e(p['desc'])}</p>
    {opciones}{f'<p class="prod-et">{et}</p>' if et else ''}
  </div>
  <div class="prod-pie">
    <span class="precio" data-assumed>{euros(p['precio'])}</span>
    <div class="cant js-solo" data-cant="0">
      <button class="cant-menos" type="button" aria-label="Quitar un {e(nom)}" disabled><svg aria-hidden="true"><use href="#i-menos"/></svg></button>
      <output class="cant-n" aria-label="Unidades de {e(nom)} en tu encargo">0</output>
      <button class="cant-mas" type="button" aria-label="Añadir {e(nom)}"><svg aria-hidden="true"><use href="#i-mas"/></svg></button>
    </div>
  </div>
</article>'''


def vitrina():
    v = []
    for s in F['secciones']:
        prods = '\n'.join(producto(p) for p in s['platos'] if not p.get('oculto'))
        v.append(f'''<section class="parte" id="s-{e(s['id'])}" aria-labelledby="t-{e(s['id'])}">
  <div class="parte-cab"><h3 class="parte-titulo" id="t-{e(s['id'])}">{e(s['nombre'])}</h3><p class="parte-intro">{e(s.get('intro', ''))}</p></div>
  <div class="prods">
{prods}
  </div>
</section>''')
    return '\n'.join(v)


def saltos():
    return ''.join(f'<a href="#s-{e(s["id"])}">{e(s.get("salto") or s["nombre"])}</a>' for s in F['secciones'])


def horario():
    conf = set(F.get('diasConfirmados', []))
    filas = ''.join(
        f'<tr data-dia="{i}"><th scope="row">{e(h["dia"])}</th><td>{e(tramos(h["tramos"]))}</td><td class="h-conf">{"" if F.get("horarioConfirmado") or i in conf else "por confirmar"}</td></tr>'
        for i, h in enumerate(F['horario']))
    nota = '' if F.get('horarioConfirmado') else '<p class="horario-nota">Solo el lunes está comprobado en su ficha de Google. Antes de ir en otro día, llama al 949 20 03 32.</p>'
    return f'<table class="horario"><caption class="oculto">Horario de la tienda</caption><tbody>{filas}</tbody></table>{nota}'


def hoy():
    h = F['horario'][0]
    return f'<p class="heroe-hoy" id="hoy">Lunes: {e(tramos(h["tramos"]))}</p>'


def jsonld():
    dias = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    d = {'@context': 'https://schema.org', '@type': 'Bakery', 'name': F['nombre'], 'telephone': '+34 ' + F['telefono'],
         'address': {'@type': 'PostalAddress', 'streetAddress': F['direccion'], 'postalCode': '19005', 'addressLocality': 'Guadalajara', 'addressCountry': 'ES'}}
    # solo lo confirmado (CHECKLIST: JSON-LD solo con datos confirmados)
    conf = range(7) if F.get('horarioConfirmado') else F.get('diasConfirmados', [])
    oh = [{'@type': 'OpeningHoursSpecification', 'dayOfWeek': dias[i], 'opens': a, 'closes': c} for i in conf for a, c in F['horario'][i]['tramos']]
    if oh:
        d['openingHoursSpecification'] = oh
    return '<script type="application/ld+json">' + json.dumps(d, ensure_ascii=False) + '</script>'


def rellena(txt, nombre, contenido):
    patron = re.compile(rf'<!--{nombre}-->.*?<!--/{nombre}-->', re.S)
    assert len(patron.findall(txt)) == 1, f'falta o se repite el bloque {nombre}'
    return patron.sub(lambda _: f'<!--{nombre}-->{contenido}<!--/{nombre}-->', txt)


def main():
    pag = AQUI / 'index.html'
    t = pag.read_text(encoding='utf-8')
    for n, c in [('JSONLD', jsonld()), ('HOY', hoy()), ('SALTOS', saltos()), ('VITRINA', '\n' + vitrina() + '\n'),
                 ('ALERGENOS', e(F['alergenosTexto'])), ('HORARIO', horario())]:
        t = rellena(t, n, c)
    pag.write_bytes(t.replace('\r\n', '\n').encode('utf-8'))
    datos = {k: v for k, v in F.items() if not k.startswith('_')}
    (AQUI / 'ficha.js').write_bytes(('/* Generado por construir.py desde ficha.json: no editar a mano. */\nwindow.FICHA = ' + json.dumps(datos, ensure_ascii=False) + ';\n').encode('utf-8'))
    n = sum(len(s['platos']) for s in F['secciones'])
    print(f'index.html y ficha.js listos: {n} productos en {len(F["secciones"])} partes')


if __name__ == '__main__':
    main()
