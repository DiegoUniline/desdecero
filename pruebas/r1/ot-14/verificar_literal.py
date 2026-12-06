"""Prueba de literalidad (D-043): cada texto de guia_pasos y la pregunta/idea clave de pasos_metodo
deben aparecer tal cual en la página del libro que dicen. Falla (exit 1) si alguno no coincide.
Uso: python3 verificar_literal.py <libro.pdf> <filas.json>
filas.json: [{"texto": ..., "pagina": n}, ...] exportado de la base."""
import json, re, subprocess, sys

def norm(s):
    s = s.replace('‐\n', '').replace('\n', ' ').replace('◦', '·')
    return re.sub(r'\s+', ' ', s).strip().lower()

pdf, filas = sys.argv[1], json.load(open(sys.argv[2]))
cache, malas = {}, []
for f in filas:
    p = f['pagina']
    if p not in cache:  # el renglón puede seguir en la página siguiente
        crudo = subprocess.run(['pdftotext', '-f', str(p), '-l', str(p + 1), pdf, '-'], capture_output=True, text=True).stdout
        # Fuera el número de página y el encabezado en mayúsculas de cada hoja (no son parte del texto).
        lineas = [l for l in crudo.replace('\f', '\n').splitlines() if not re.fullmatch(r'\s*\d{1,3}\s*', l) and not (l.strip().isupper() and len(l.strip()) > 3)]
        cache[p] = norm('\n'.join(lineas)).replace('· ', '')
    texto = norm(f['texto']).replace('· ', '')
    if texto not in cache[p]:
        malas.append(f)
print(f'{len(filas) - len(malas)}/{len(filas)} textos literales en su página')
for m in malas:
    print('NO LITERAL p.', m['pagina'], '|', m['texto'][:120])
sys.exit(1 if malas else 0)
