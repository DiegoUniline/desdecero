"""Genera docs/migraciones/011_r1_contenido_guia.sql desde guia.json (texto literal extraído del PDF)."""
import json, sys
d = json.load(open(sys.argv[1]))
q = lambda s: "'" + s.replace("'", "''") + "'"
out = ["-- Migración 011_r1_contenido_guia · aditiva · D-043 · GENERADA por pruebas/r1/ot-14/generar_sql.py desde el PDF (no editar a mano)",
       "-- Texto literal del libro (pdftotext) con su página. Paginación del libro = paginación del PDF (comprobado).", ""]
for paso, v in d.items():
    out.append(f"update public.pasos_metodo set pagina_inicio = {v['pagina_inicio']}, pagina_fin = {v['pagina_fin']} where numero = {paso};")
out.append("")
out.append("insert into public.guia_pasos (paso_id, seccion, orden, texto, pagina)")
vals = []
for paso, v in d.items():
    for f in v['filas']:
        vals.append(f" ((select id from public.pasos_metodo where numero = {paso}), {q(f['seccion'])}, {f['orden']}, {q(f['texto'])}, {f['pagina']})")
out.append("values\n" + ",\n".join(vals) + "\non conflict do nothing;")
out.append("-- REVERSA (solo con CONFIRMO): update public.guia_pasos set activo = false; update public.pasos_metodo set pagina_inicio = null, pagina_fin = null;")
open(sys.argv[2], 'w').write("\n".join(out) + "\n")
