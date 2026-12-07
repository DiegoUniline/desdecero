# R2 · Mundo propuesto (R.2, 💡 PROPUESTO — nada creado en el cerebro todavía)
Fuente: libro pp. 63–89 · D-055 (una sola lista de pruebas) · D-056 (matriz única) · D-050 (medible, por filas).

| Tabla | Para qué (libro) | Campos 💡 |
|---|---|---|
| `cruces_dolor_habilidad` | P6 «para cada dolor, anota qué habilidad tuya lo resuelve» (p. 63) | dolor_id → dolores · habilidad_id → habilidades · como_lo_resuelve (texto) |
| `propuestas_valor` (1 por proyecto) | P6 plantilla «Para… que… es… que… A diferencia de… nosotros…» (p. 64) y solución en 3 partes | proyecto_id · para_quien · su_dolor · nombre_solucion · que_es · beneficio · alternativa · diferencia · que_recibe · como_lo_recibe · que_cambia · paso_5_segundos (sí/no) |
| `no_hare` | P6 «Lista lo que NO vas a hacer» (p. 67) | proyecto_id · texto |
| `pruebas` | P7 producto mínimo = prueba 1; P8 cada vuelta (D-055) | proyecto_id · numero · tipo (preventa, servicio manual, piloto, página de interés, prototipo) · pieza_cambiada (usuario, dolor, solución, precio o forma de pago, canal; vacía en la 1) · que_cambie · por_que · precio_prueba (dinero, > 0) · forma_pago · meta_que_mide · meta_cuanto (entero) · meta_fecha · meta_escrita_el (se fija al ofrecer) · resultado_texto · decision (seguir, cambiar de rumbo, detenerte) |
| `prueba_dolores` | P7 «elige el dolor principal… solo uno o dos» (p. 71) | prueba_id · dolor_id (máx. 2) |
| `prueba_alcance` | P7 «dos listas: incluye / no incluye» (p. 72) | prueba_id · tipo (incluye, no incluye) · texto |
| `ofrecimientos` | P7 resultados y seguimiento «nombre, fecha, objeción, siguiente contacto» (pp. 77–78) | prueba_id · nombre · fecha · resultado (pagó o apartó, lo pensará, no) · monto · objecion (caro, lo voy a pensar, ya tengo a alguien, ahorita no, ¿y si no funciona?, otra) · que_dijo · siguiente_contacto |
| `proyectos` (+1 campo) | P8 «pon un límite de vueltas» (p. 84) | limite_vueltas (entero, sugerido 3) |

Cálculos (no se escriben a mano): ofrecimientos = filas · compromisos = «pagó o apartó» · ¿meta alcanzada? = compromisos ≥ meta_cuanto antes de meta_fecha.

## R.4 · Reglas y qué pasa si (💡 PROPUESTO)
**A · La prueba y su meta**
1. Precio de prueba mayor que cero — «lo gratis no valida nada» (p. 72). Se garantiza en BD.
2. La meta (qué medir, cuánto y fecha) debe estar completa antes de registrar el primer ofrecimiento; en ese momento se congela y ya no se edita — «Definir la meta después… es la forma más común de engañarse» (p. 77). BD.
3. Una prueba resuelve 1 o 2 dolores, del mismo proyecto (p. 71). BD.
4. 🧭 Al llegar a la fecha de la meta, la app compara sola: compromisos contra la meta («alcanzaste / no alcanzaste»). El alumno elige la decisión; la app solo la sugiere (p. 83). Pantalla.

**B · Las vueltas (paso 8)**
5. Una vuelta nueva solo se abre si la anterior ya tiene decisión y no fue «detenerte». Copia la anterior (tipo, precio, dolores, incluye/no incluye) y pide elegir UNA pieza que cambia y por qué (p. 83–84). BD + pantalla.
6. Al llegar al límite de vueltas (sugerido 3), aviso: «se acabaron tus vueltas; si no hay compromisos reales, toca detenerse» (p. 84). Aviso, no bloqueo.
7. «Detenerte» no borra nada: el proyecto y su bitácora se quedan, y la app te lleva al paso 2 o 3 «sin perder lo aprendido» (p. 83).

**C · Seguimiento y datos de R1**
8. Lista «Próximos contactos»: quien dijo «lo pensará» o «no» con fecha de siguiente contacto, ordenada por fecha (p. 78).
9. Si una misma objeción aparece 3 veces en una prueba, aviso: «es una pista para la reingeniería» (p. 77). Pantalla.
10. Si archivas un dolor o una habilidad que ya está en un cruce o una prueba, no se borra de ahí: se muestra como archivado. BD (no hay borrado, D-039).
11. Cada alumno solo ve y cambia lo suyo; nada se borra, se archiva (RLS como R1). BD.

## R.5 · Pantallas (💡 PROPUESTO) — mismo marco, guía del libro y estilo de R1 (paneles, contadores, Enter para agregar)
**Paso 6 · Solucionador**
1. *Tus dolores y tus habilidades:* una fila por dolor confirmado en el paso 4; eliges la habilidad (tus 3 más fuertes primero) y escribes cómo lo resuelve. Contador «N de M dolores cruzados».
2. *Los cuatro parámetros:* 4 paneles (eliminar, reducir, aumentar, crear) con las preguntas de la p. 64; es la misma matriz del paso 5.
3. *Tu propuesta de valor:* la plantilla con sus cajas en orden y, debajo, la frase completa armándose sola mientras escribes. Casilla «Alguien la repitió en 5 segundos».
4. *Tu solución:* 3 paneles: qué recibe, cómo lo recibe, qué cambia.
5. *Lo que NO vas a hacer:* lista con Enter.

**Paso 7 · Producto mínimo (tu prueba actual)**
1. *Tipo:* 5 tarjetas para elegir (preventa, servicio manual, piloto, página de interés, prototipo) con su «sirve para» del libro.
2. *Dolores:* eliges 1 o 2 de tus dolores confirmados.
3. *Incluye / No incluye:* dos listas lado a lado.
4. *Precio y meta:* precio, qué mides, cuánto, fecha. Al registrar el primer ofrecimiento aparece el candado «Meta escrita el …».
5. *Marcador:* «Compromisos 3 de 5 · faltan 9 días» grande, con el resultado contra la meta.
6. *A quién se lo ofreciste:* tabla con una fila por persona (nombre, fecha, resultado, monto, objeción, qué dijo, siguiente contacto). A un lado, «Próximos contactos» y el aviso de objeción repetida.

**Paso 8 · Reingeniería**
1. *Bitácora de vueltas:* tabla como la del libro (vuelta, qué cambié, por qué, meta, resultado calculado, decisión).
2. *Las tres decisiones:* tres tarjetas (seguir, cambiar de rumbo, detenerte) con su «cuándo» del libro; la sugerida va marcada.
3. *Nueva vuelta:* ventana para elegir UNA pieza, el porqué y la meta nueva; copia lo demás de la vuelta anterior. Contador «Vuelta 2 de 3».
