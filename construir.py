"""Construye la web de La Pâtisserie de Mónica a partir de ficha.json .
   python construir.py  → escribe ficha.js y estampa en index.html la vitrina, los saltos, el horario, los
                          consejos y el JSON-LD, con las mismas plantillas que usa la web en vivo (plantillas.js, ejecutado
                          con node): así las dos pintan lo mismo (W0067).
Una foto que no existe en img/fotos/ se quita del producto (la web no enseña imágenes rotas).
"""
import html as H, json, pathlib, re, subprocess, sys

sys.stdout.reconfigure(encoding='utf-8')
AQUI = pathlib.Path(__file__).resolve().parent


def ficha_efectiva():
    F = json.loads((AQUI / 'ficha.json').read_text(encoding='utf-8'))
    faltan = []
    for s in F['secciones']:
        for p in s['platos']:
            if p.get('foto') and not (AQUI / 'img' / 'fotos' / f"{p['foto']}.webp").exists():
                faltan.append(p['foto']); p.pop('foto')
    if faltan:
        print('Aviso: sin foto todavía (se enseñan en fila, sin imagen):', ', '.join(sorted(set(faltan))))
    return {k: v for k, v in F.items() if not k.startswith('_')}


def render(F):
    js = r"""
const MC = require('./nucleo.js'); const P = require('./plantillas.js');
let d = ''; process.stdin.on('data', (c) => d += c).on('end', () => { const F = JSON.parse(d);
  process.stdout.write(JSON.stringify({ carta: P.cartaHTML(F), saltos: P.saltosHTML(F), horario: P.horarioHTML(F), consejos: P.consejosHTML(F) })); });
"""
    r = subprocess.run(['node', '-e', js], input=json.dumps(F), capture_output=True, text=True, encoding='utf-8', cwd=AQUI)
    if r.returncode:
        sys.exit(r.stderr)
    return json.loads(r.stdout)


def esc(s):
    return str(s).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


def jsonld(F):
    dias = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    d = {'@context': 'https://schema.org', '@type': 'Bakery', 'name': F['nombre'], 'telephone': '+34 ' + F['telefono'],
         'address': {'@type': 'PostalAddress', 'streetAddress': F['direccion'], 'postalCode': '19005', 'addressLocality': 'Guadalajara', 'addressCountry': 'ES'}}
    # solo lo confirmado (CHECKLIST: JSON-LD solo con datos confirmados)
    conf = range(7) if F.get('horarioConfirmado') else F.get('diasConfirmados', [])
    oh = [{'@type': 'OpeningHoursSpecification', 'dayOfWeek': dias[i], 'opens': a, 'closes': c} for i in conf for a, c in F['horario'][i]['tramos']]
    if oh:
        d['openingHoursSpecification'] = oh
    return '<script type="application/ld+json">' + json.dumps(d, ensure_ascii=False) + '</script>'


def estampa(html, marca, contenido):
    patron = re.compile(r'<!--%s-->.*?<!--/%s-->' % (marca, marca), re.S)
    nuevo = f'<!--{marca}-->{contenido}<!--/{marca}-->'
    if patron.search(html):
        return patron.sub(lambda _: nuevo, html)
    assert f'<!--{marca}-->' in html, f'falta la marca {marca} en index.html'
    return html.replace(f'<!--{marca}-->', nuevo)


def main():
    F = ficha_efectiva()
    (AQUI / 'ficha.js').write_text('/* Generado por construir.py desde ficha.json: no editar a mano. */\nwindow.FICHA = ' + json.dumps(F, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
    R = render(F)
    html = (AQUI / 'index.html').read_text(encoding='utf-8')
    for marca, cont in [('JSONLD', jsonld(F)), ('SALTOS', R['saltos']), ('CARTA', R['carta']), ('HORARIO', R['horario']),
                        ('CONSEJOS', R['consejos']),
                        ('DIRECCION', esc(F['direccion'])), ('DIRECCION2', esc(F['direccion'])), ('TELEFONO', esc(F['telefono']))]:
        html = estampa(html, marca, cont)
    # enlaces con su destino ya en el HTML (funcionan sin JavaScript)
    tel = 'tel:+34' + re.sub(r'\D', '', F['telefono'])
    html = re.sub(r'data-tel href="[^"]*"', f'data-tel href="{tel}"', html)
    html = re.sub(r'data-mapa href="[^"]*"', lambda _: f'data-mapa href="{H.escape(F["mapa"])}"', html)
    html = re.sub(r'data-resena href="[^"]*"', lambda _: f'data-resena href="{H.escape(F["resena"])}"', html)
    for i, k in [('dMapa', 'mapa'), ('dOpi', 'opiniones')]:
        html = re.sub(rf'id="{i}" href="[^"]*"', f'id="{i}" href="{H.escape(F[k])}"', html)
    (AQUI / 'index.html').write_text(html, encoding='utf-8', newline='\n')  # LF: si no, en Windows git ve todo el archivo cambiado
    n = sum(len(s['platos']) for s in F['secciones'])
    print(f'ok: {n} productos, {len(F["secciones"])} partes, {sum(1 for s in F["secciones"] for p in s["platos"] if p.get("foto"))} con foto')


if __name__ == '__main__':
    main()
