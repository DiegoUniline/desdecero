# Reproduce el cerebro actual en un archivo nuevo con multiempresa=no, solo con comandos de cerebro.cjs
import json, subprocess, sys, os
src, dst = sys.argv[1], sys.argv[2]
c = json.load(open(src))
env = dict(os.environ, CEREBRO_ARCHIVO=dst)
def run(*a):
    r = subprocess.run(['node', '.claude/cerebro/cerebro.cjs', *a], env=env, capture_output=True, text=True)
    if r.returncode != 0 or '❌' in r.stdout + r.stderr:
        print('FALLO', a, r.stdout[-300:], r.stderr[-300:]); sys.exit(1)
if os.path.exists(dst): os.remove(dst)
p = c['proyecto']
run('init', p['nombre'] if isinstance(p, dict) else p, '--giro', 'metodo-emprendimiento')
for k, v in c['condiciones'].items():
    run('condicion', k, 'no' if k == 'multiempresa' else v)
m = c['mapa']
for pr in m.get('procesos', []): run('proceso-agregar', pr if isinstance(pr, str) else pr['nombre'])
for mod in m.get('modulos', []):
    a = ['modulo-agregar', mod['id'], '--nombre', mod['nombre']]
    if mod.get('depende_de'): a += ['--depende', ','.join(mod['depende_de'])]
    run(*a)
for tn, t in c['tablas'].items():
    run('tabla-nueva', tn, '--entidad', t['entidad'], '--modulo', t['modulo'], '--por-que', 'reconstrucción multiempresa=no (D-031)')
for tn, t in c['tablas'].items():
    for f in t['campos']:
        a = ['agregar', tn, f['nombre'], '--tipo', f['tipo'], '--por-que', f['por_que']]
        if f.get('ref'): a += ['--ref', f['ref']]
        if f.get('valores'): a += ['--valores', ','.join(f['valores'])]
        if f.get('obligatorio'): a += ['--obligatorio', 'si']
        if f.get('unico'): a.append('--unico')
        run(*a)
    run('aprobar', tn)
print('OK', len(c['tablas']), 'tablas')
