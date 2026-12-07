# Módulo: Cuaderno · Resuelve (pasos 6–8)
> Generado desde docs/cerebro.json · estado: cerrado · no editar a mano

### cruces_dolor_habilidad · módulo cuaderno_r · aprobada

| # | Campo | Tipo | Oblig. | Por qué |
|---|---|---|---|---|
| 1 | dolor_id | → dolores | sí | Dolor validado que se resuelve (p. 63) (dueño) |
| 2 | habilidad_id | → habilidades | sí | Habilidad del paso 1 que lo resuelve (p. 63) (dueño) |
| 3 | como_lo_resuelve | texto largo | no | Cómo esa habilidad resuelve el dolor (caso de Carlos, p. 64) (dueño) |

Técnicos automáticos (CR-16 / CR-09): id, activo, created_at, created_by, updated_at, updated_by

### propuestas_valor · módulo cuaderno_r · aprobada

| # | Campo | Tipo | Oblig. | Por qué |
|---|---|---|---|---|
| 1 | proyecto_id | → proyectos | sí | Una propuesta por proyecto (dueño) |
| 2 | para_quien | texto largo | no | Para [tu usuario] (p. 64) (dueño) |
| 3 | su_dolor | texto largo | no | que [su dolor principal] (p. 64) (dueño) |
| 4 | nombre_solucion | texto largo | no | [tu solución] (p. 64) (dueño) |
| 5 | que_es | texto largo | no | es [qué es] (p. 64) (dueño) |
| 6 | beneficio | texto largo | no | que [el beneficio principal] (p. 64) (dueño) |
| 7 | alternativa | texto largo | no | A diferencia de [la alternativa principal] (p. 64) (dueño) |
| 8 | diferencia | texto largo | no | nosotros [tu diferencia más importante] (p. 64) (dueño) |
| 9 | que_recibe | texto largo | no | Solución: qué recibe el cliente (p. 64) (dueño) |
| 10 | como_lo_recibe | texto largo | no | Solución: cómo lo recibe (p. 64) (dueño) |
| 11 | que_cambia | texto largo | no | Solución: qué cambia en su vida o negocio (p. 64) (dueño) |
| 12 | paso_cinco_segundos | sí / no | no | Regla de los cinco segundos: alguien la repitió (p. 67) (dueño) |

Técnicos automáticos (CR-16 / CR-09): id, activo, created_at, created_by, updated_at, updated_by
Únicos: proyecto_id

### no_hare · módulo cuaderno_r · aprobada

| # | Campo | Tipo | Oblig. | Por qué |
|---|---|---|---|---|
| 1 | proyecto_id | → proyectos | sí | Del proyecto (dueño) |
| 2 | texto | texto | sí | Lo que no harás (p. 67) (dueño) |

Técnicos automáticos (CR-16 / CR-09): id, activo, created_at, created_by, updated_at, updated_by

### pruebas · módulo cuaderno_r · aprobada

| # | Campo | Tipo | Oblig. | Por qué |
|---|---|---|---|---|
| 1 | proyecto_id | → proyectos | sí | Del proyecto (dueño) |
| 2 | numero | número entero | sí | Vuelta 1, 2, 3… (bitácora p. 84) (dueño) |
| 3 | tipo | lista: preventa, servicio_manual, piloto, pagina_interes, prototipo | sí | Tipos de producto mínimo (p. 71) (dueño) |
| 4 | pieza_cambiada | lista: usuario, dolor, solucion, precio_forma_pago, canal | no | Una sola pieza por vuelta (p. 83); vacía en la prueba 1 (dueño) |
| 5 | que_cambie | texto largo | no | Bitácora: qué cambié (p. 84) (dueño) |
| 6 | por_que | texto largo | no | Bitácora: por qué crees que mejorará (p. 84) (dueño) |
| 7 | precio_prueba | dinero | no | Precio de prueba, nunca cero (p. 72) (dueño) |
| 8 | forma_pago | texto | no | Pieza que puede cambiar: pagos en partes, suscripción (p. 83, caso Fernanda) (dueño) |
| 9 | meta_que_mide | texto | no | Meta: qué vas a medir (p. 71) (dueño) |
| 10 | meta_cuanto | número entero | no | Meta: cuánto es suficiente (p. 71) (dueño) |
| 11 | meta_fecha | fecha | no | Meta: en cuánto tiempo (p. 71) (dueño) |
| 12 | meta_escrita_el | fecha y hora | no | La meta se escribe antes de ofrecer y se congela (p. 71 y p. 77) (dueño) |
| 13 | resultado_texto | texto largo | no | Qué pasó y qué aprendiste (p. 77) (dueño) |
| 14 | decision | lista: seguir, cambiar_rumbo, detenerte | no | Las tres decisiones (p. 83) (dueño) |

Técnicos automáticos (CR-16 / CR-09): id, activo, created_at, created_by, updated_at, updated_by

### prueba_dolores · módulo cuaderno_r · aprobada

| # | Campo | Tipo | Oblig. | Por qué |
|---|---|---|---|---|
| 1 | prueba_id | → pruebas | sí | De la prueba (dueño) |
| 2 | dolor_id | → dolores | sí | Dolor principal que resuelve (máx. 2, p. 71) (dueño) |

Técnicos automáticos (CR-16 / CR-09): id, activo, created_at, created_by, updated_at, updated_by

### prueba_alcance · módulo cuaderno_r · aprobada

| # | Campo | Tipo | Oblig. | Por qué |
|---|---|---|---|---|
| 1 | prueba_id | → pruebas | sí | De la prueba (dueño) |
| 2 | tipo | lista: incluye, no_incluye | sí | Cuál de las dos listas (p. 72) (dueño) |
| 3 | texto | texto | sí | Lo que incluye o no incluye (p. 72) (dueño) |

Técnicos automáticos (CR-16 / CR-09): id, activo, created_at, created_by, updated_at, updated_by

### ofrecimientos · módulo cuaderno_r · aprobada

| # | Campo | Tipo | Oblig. | Por qué |
|---|---|---|---|---|
| 1 | prueba_id | → pruebas | sí | De la prueba (dueño) |
| 2 | nombre | texto | sí | Seguimiento: nombre (p. 78) (dueño) |
| 3 | fecha | fecha | no | Seguimiento: fecha de la plática (p. 78) (dueño) |
| 4 | resultado | lista: pago_aparto, lo_pensara, no | sí | Compromiso o no; cuenta para la meta (D-057) (dueño) |
| 5 | monto | dinero | no | Cuánto pagó o apartó (dueño) |
| 6 | objecion | lista: caro, lo_pensare, ya_tengo, ahorita_no, y_si_no_funciona, otra | no | Las 5 objeciones más comunes (p. 76) (dueño) |
| 7 | que_dijo | texto largo | no | Frases textuales y razones de quien no compró (p. 82) (dueño) |
| 8 | siguiente_contacto | fecha | no | Seguimiento: fecha del siguiente contacto (p. 78) (dueño) |

Técnicos automáticos (CR-16 / CR-09): id, activo, created_at, created_by, updated_at, updated_by

## Decisiones
- D-202 · 2026-12-07 · Tabla nueva cruces_dolor_habilidad (cruce_dolor_habilidad) — Paso 6 (p. 63): cruza cada dolor validado con la habilidad que lo resuelve (D-050 por filas)
- D-203 · 2026-12-07 · cruces_dolor_habilidad: agregar dolor_id (referencia) — Dolor validado que se resuelve (p. 63)
- D-204 · 2026-12-07 · cruces_dolor_habilidad: agregar habilidad_id (referencia) — Habilidad del paso 1 que lo resuelve (p. 63)
- D-205 · 2026-12-07 · cruces_dolor_habilidad: agregar como_lo_resuelve (texto_largo) — Cómo esa habilidad resuelve el dolor (caso de Carlos, p. 64)
- D-206 · 2026-12-07 · Tabla nueva propuestas_valor (propuesta_valor) — Paso 6 (p. 64): propuesta de valor con la plantilla del libro y solución en tres partes; una por proyecto
- D-207 · 2026-12-07 · propuestas_valor: agregar proyecto_id (referencia) — Una propuesta por proyecto
- D-208 · 2026-12-07 · propuestas_valor: agregar para_quien (texto_largo) — Para [tu usuario] (p. 64)
- D-209 · 2026-12-07 · propuestas_valor: agregar su_dolor (texto_largo) — que [su dolor principal] (p. 64)
- D-210 · 2026-12-07 · propuestas_valor: agregar nombre_solucion (texto_largo) — [tu solución] (p. 64)
- D-211 · 2026-12-07 · propuestas_valor: agregar que_es (texto_largo) — es [qué es] (p. 64)
- D-212 · 2026-12-07 · propuestas_valor: agregar beneficio (texto_largo) — que [el beneficio principal] (p. 64)
- D-213 · 2026-12-07 · propuestas_valor: agregar alternativa (texto_largo) — A diferencia de [la alternativa principal] (p. 64)
- D-214 · 2026-12-07 · propuestas_valor: agregar diferencia (texto_largo) — nosotros [tu diferencia más importante] (p. 64)
- D-215 · 2026-12-07 · propuestas_valor: agregar que_recibe (texto_largo) — Solución: qué recibe el cliente (p. 64)
- D-216 · 2026-12-07 · propuestas_valor: agregar como_lo_recibe (texto_largo) — Solución: cómo lo recibe (p. 64)
- D-217 · 2026-12-07 · propuestas_valor: agregar que_cambia (texto_largo) — Solución: qué cambia en su vida o negocio (p. 64)
- D-218 · 2026-12-07 · propuestas_valor: agregar paso_cinco_segundos (si_no) — Regla de los cinco segundos: alguien la repitió (p. 67)
- D-219 · 2026-12-07 · Tabla nueva no_hare (no_hare) — Paso 6 (p. 67): lista de lo que NO vas a hacer en la primera versión
- D-220 · 2026-12-07 · no_hare: agregar proyecto_id (referencia) — Del proyecto
- D-221 · 2026-12-07 · no_hare: agregar texto (texto) — Lo que no harás (p. 67)
- D-222 · 2026-12-07 · Tabla nueva pruebas (prueba) — Pasos 7 y 8: producto mínimo = prueba 1 y cada vuelta de la bitácora (D-055)
- D-223 · 2026-12-07 · pruebas: agregar proyecto_id (referencia) — Del proyecto
- D-224 · 2026-12-07 · pruebas: agregar numero (entero) — Vuelta 1, 2, 3… (bitácora p. 84)
- D-225 · 2026-12-07 · pruebas: agregar tipo (lista) — Tipos de producto mínimo (p. 71)
- D-226 · 2026-12-07 · pruebas: agregar pieza_cambiada (lista) — Una sola pieza por vuelta (p. 83); vacía en la prueba 1
- D-227 · 2026-12-07 · pruebas: agregar que_cambie (texto_largo) — Bitácora: qué cambié (p. 84)
- D-228 · 2026-12-07 · pruebas: agregar por_que (texto_largo) — Bitácora: por qué crees que mejorará (p. 84)
- D-229 · 2026-12-07 · pruebas: agregar precio_prueba (dinero) — Precio de prueba, nunca cero (p. 72)
- D-230 · 2026-12-07 · pruebas: agregar forma_pago (texto) — Pieza que puede cambiar: pagos en partes, suscripción (p. 83, caso Fernanda)
- D-231 · 2026-12-07 · pruebas: agregar meta_que_mide (texto) — Meta: qué vas a medir (p. 71)
- D-232 · 2026-12-07 · pruebas: agregar meta_cuanto (entero) — Meta: cuánto es suficiente (p. 71)
- D-233 · 2026-12-07 · pruebas: agregar meta_fecha (fecha) — Meta: en cuánto tiempo (p. 71)
- D-234 · 2026-12-07 · pruebas: agregar meta_escrita_el (fecha_hora) — La meta se escribe antes de ofrecer y se congela (p. 71 y p. 77)
- D-235 · 2026-12-07 · pruebas: agregar resultado_texto (texto_largo) — Qué pasó y qué aprendiste (p. 77)
- D-236 · 2026-12-07 · pruebas: agregar decision (lista) — Las tres decisiones (p. 83)
- D-237 · 2026-12-07 · Tabla nueva prueba_dolores (prueba_dolor) — Paso 7 (p. 71): uno o dos dolores que resuelve la prueba
- D-238 · 2026-12-07 · prueba_dolores: agregar prueba_id (referencia) — De la prueba
- D-239 · 2026-12-07 · prueba_dolores: agregar dolor_id (referencia) — Dolor principal que resuelve (máx. 2, p. 71)
- D-240 · 2026-12-07 · Tabla nueva prueba_alcance (prueba_alcance) — Paso 7 (p. 72): dos listas, incluye y no incluye
- D-241 · 2026-12-07 · prueba_alcance: agregar prueba_id (referencia) — De la prueba
- D-242 · 2026-12-07 · prueba_alcance: agregar tipo (lista) — Cuál de las dos listas (p. 72)
- D-243 · 2026-12-07 · prueba_alcance: agregar texto (texto) — Lo que incluye o no incluye (p. 72)
- D-244 · 2026-12-07 · Tabla nueva ofrecimientos (ofrecimiento) — Paso 7 (pp. 77–78): una fila por persona a la que se ofreció (D-057)
- D-245 · 2026-12-07 · ofrecimientos: agregar prueba_id (referencia) — De la prueba
- D-246 · 2026-12-07 · ofrecimientos: agregar nombre (texto) — Seguimiento: nombre (p. 78)
- D-247 · 2026-12-07 · ofrecimientos: agregar fecha (fecha) — Seguimiento: fecha de la plática (p. 78)
- D-248 · 2026-12-07 · ofrecimientos: agregar resultado (lista) — Compromiso o no; cuenta para la meta (D-057)
- D-249 · 2026-12-07 · ofrecimientos: agregar monto (dinero) — Cuánto pagó o apartó
- D-250 · 2026-12-07 · ofrecimientos: agregar objecion (lista) — Las 5 objeciones más comunes (p. 76)
- D-251 · 2026-12-07 · ofrecimientos: agregar que_dijo (texto_largo) — Frases textuales y razones de quien no compró (p. 82)
- D-252 · 2026-12-07 · ofrecimientos: agregar siguiente_contacto (fecha) — Seguimiento: fecha del siguiente contacto (p. 78)
- D-254 · 2026-12-07 · Tabla cruces_dolor_habilidad aprobada (3 campos)
- D-255 · 2026-12-07 · Tabla propuestas_valor aprobada (12 campos)
- D-256 · 2026-12-07 · Tabla no_hare aprobada (2 campos)
- D-257 · 2026-12-07 · Tabla pruebas aprobada (14 campos)
- D-258 · 2026-12-07 · Tabla prueba_dolores aprobada (2 campos)
- D-259 · 2026-12-07 · Tabla prueba_alcance aprobada (3 campos)
- D-260 · 2026-12-07 · Tabla ofrecimientos aprobada (8 campos)
- D-262 · 2026-12-07 · Módulo cuaderno_r cerrado: cruces_dolor_habilidad, propuestas_valor, no_hare, pruebas, prueba_dolores, prueba_alcance, ofrecimientos

