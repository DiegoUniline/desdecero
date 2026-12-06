"""Extrae del PDF del libro, literal, las secciones de los pasos 1–5 que van en la app (D-043).
Uso: python3 extraer_guia.py <libro.pdf> <salida.json>
Lee con pdftotext página por página para saber en qué página empieza cada renglón."""
import json, re, subprocess, sys

PASOS = {1: (24, 31), 2: (33, 39), 3: (40, 46), 4: (47, 54), 5: (55, 61)}
CITAS = ('Qué es y por qué importa', 'El caso de Carlos', 'El caso de Fernanda', 'Otros ejemplos',
         'Tips prácticos', 'Errores comunes', 'Trabájalo con inteligencia artificial')

def pagina(pdf, n):
    return subprocess.run(['pdftotext', '-f', str(n), '-l', str(n), pdf, '-'], capture_output=True, text=True).stdout

def limpiar(s):
    s = s.replace('‐\n', '').replace('\n', ' ')
    return re.sub(r'\s+', ' ', s).strip()

def lineas_del_paso(pdf, ini, fin):
    out = []
    for n in range(ini, fin):  # fin = «En pocas palabras», no se usa aquí
        for l in pagina(pdf, n).splitlines():
            s = l.strip()
            if not s or s == str(n) or (s.isupper() and 'PASO' in s):
                continue
            out.append((n, l.rstrip()))
    return out

def seccion(lineas, titulo, siguientes):
    """Líneas desde el encabezado `titulo` hasta el próximo encabezado conocido."""
    dentro, res = False, []
    for n, l in lineas:
        s = l.strip()
        if s == titulo:
            dentro = True
            continue
        if dentro and (s in siguientes or s.startswith('La herramienta:') or s.startswith('Sabes que terminaste')):
            break
        if dentro:
            res.append((n, s))
    return res

def numerados(bloque):
    items, actual = [], None
    for n, s in bloque:
        m = re.match(r'^(\d+)\.\s+(.*)', s)
        if m:
            actual = {'pagina': n, 'partes': [m.group(2)]}
            items.append(actual)
        elif actual is not None:
            actual['partes'].append(s)
    return [{'pagina': it['pagina'], 'texto': limpiar('\n'.join(it['partes']).replace('\n◦', '\n·'))} for it in items]

ENCABEZADOS = set(CITAS) | {'Cómo se hace', 'Tu ejercicio', 'Tu prueba de los Tres Sí'}

def main(pdf, salida):
    datos = {}
    for paso, (ini, fin) in PASOS.items():
        ls = lineas_del_paso(pdf, ini, fin)
        filas = []
        for i, it in enumerate(numerados(seccion(ls, 'Cómo se hace', ENCABEZADOS)), 1):
            filas.append({'seccion': 'como_se_hace', 'orden': i, **it})
        herr = [(n, l.strip()) for n, l in ls if l.strip().startswith('La herramienta:')]
        if paso == 1:
            herr += [(n, 'Tu prueba de los Tres Sí') for n, l in ls if l.strip() == 'Tu prueba de los Tres Sí']
        for i, (n, s) in enumerate(herr, 1):
            filas.append({'seccion': 'herramienta', 'orden': i, 'pagina': n, 'texto': s})
        ej = seccion(ls, 'Tu ejercicio', ENCABEZADOS)
        intro = []
        for n, s in ej:  # solo lo que va antes del primer renglón numerado
            if re.match(r'^\d+\.', s):
                break
            intro.append(s)
        intro = [limpiar('\n'.join(intro))] if intro else []
        for i, it in enumerate(numerados(ej), 1):
            filas.append({'seccion': 'ejercicio', 'orden': i, **it})
        if intro and not re.match(r'^\d+\.', intro[0]):
            filas.append({'seccion': 'ejercicio', 'orden': 0, 'pagina': ej[0][0], 'texto': intro[0]})
        orden = 0
        for n, l in ls:
            if l.strip() in CITAS:
                orden += 1
                filas.append({'seccion': 'ver_en_libro', 'orden': orden, 'pagina': n, 'texto': l.strip()})
        datos[paso] = {'pagina_inicio': ini, 'pagina_fin': fin, 'filas': filas}
    json.dump(datos, open(salida, 'w'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
