# Módulo: Cuaderno · Conócete y Escucha (pasos 1–5)
> Generado desde docs/cerebro.json · estado: en_curso · no editar a mano

### perfiles_emprendedor · módulo cuaderno_ce · aprobada

| # | Campo | Tipo | Oblig. | Por qué |
|---|---|---|---|---|
| 1 | habilidades_tecnicas | texto largo | no | Libro paso 1: inventario de habilidades técnicas (dueño) |
| 2 | habilidades_personales | texto largo | no | Libro paso 1: inventario de habilidades personales (dueño) |
| 3 | para_que_me_buscan | texto largo | no | Libro paso 1: respuestas de 3 personas a ¿para qué me buscarías? (dueño) |
| 4 | pasion | texto largo | no | Libro paso 1: lo que me apasiona y 3 evidencias (dueño) |
| 5 | fortalezas | texto largo | no | FODA: lo que sé hacer mejor que la mayoría (dueño) |
| 6 | debilidades | texto largo | no | FODA: lo que me cuesta o no sé (dueño) |
| 7 | oportunidades | texto largo | no | FODA: lo que pasa afuera y me favorece (dueño) |
| 8 | amenazas | texto largo | no | FODA: lo que pasa afuera y me pone en riesgo (dueño) |
| 9 | horas_semana | número con decimales | no | Horas reales disponibles por semana (dueño) |
| 10 | dinero_arriesgable | dinero | no | Dinero que puedo arriesgar sin afectar a mi familia (dueño) |
| 11 | gasto_minimo_mensual | dinero | no | Gasto mínimo mensual para vivir (dueño) |
| 12 | meses_pista | número con decimales | no | CALCULADO en BD: dinero_arriesgable / gasto_minimo_mensual (no editable) (dueño) |
| 13 | conclusion | texto | no | Mayor ventaja y lo que me puede frenar, en una línea (dueño) |
| 14 | usuario_id | → usuarios | sí | Dueño del perfil; uno por alumno (D-018) (dueño) |

Técnicos automáticos (CR-16 / CR-09): id, empresa_id, activo, created_at, created_by, updated_at, updated_by
Únicos por empresa: usuario_id

### usuarios · módulo cuaderno_ce · aprobada

| # | Campo | Tipo | Oblig. | Por qué |
|---|---|---|---|---|
| 1 | nombre | texto | sí | Base fija CR: nombre del usuario (dueño) |
| 2 | telefono | texto | no | Base fija CR: teléfono (dueño) |
| 3 | foto | archivo (ruta en Storage) | no | Base fija CR: foto (Storage) (dueño) |

Técnicos automáticos (CR-16 / CR-09): id, empresa_id, activo, created_at, created_by, updated_at, updated_by

### ideas · módulo cuaderno_ce · aprobada

| # | Campo | Tipo | Oblig. | Por qué |
|---|---|---|---|---|
| 1 | usuario_id | → usuarios | sí | Las ideas son del alumno (D-018) (dueño) |
| 2 | idea | texto | sí | La idea de negocio (dueño) |
| 3 | lo_se_hacer | lista: si, no | no | Tres Sí: talento (dueño) |
| 4 | me_gusta | lista: si, no | no | Tres Sí: pasión (dueño) |
| 5 | alguien_lo_paga | lista: si, no, no_se | no | Tres Sí: mercado; el paso 4 lo confirma (dueño) |
| 6 | comentario | texto largo | no | Explicación de cada respuesta (ej. No: nadie las compró) (dueño) |
| 7 | resultado | lista: pasatiempo, chamba_que_cansa, sueno_por_aprender, punto_cero, posible_punto_cero, sin_resultado | no | CALCULADO en BD desde las tres respuestas (libro p.12); no editable (dueño) |

Técnicos automáticos (CR-16 / CR-09): id, empresa_id, activo, created_at, created_by, updated_at, updated_by

### proyectos · módulo cuaderno_ce · aprobada

| # | Campo | Tipo | Oblig. | Por qué |
|---|---|---|---|---|
| 1 | usuario_id | → usuarios | sí | El proyecto es del alumno (dueño) |
| 2 | idea_id | → ideas | no | Idea de la que nació (D-018) (dueño) |
| 3 | nombre | texto | sí | Nombre del proyecto (dueño) |
| 4 | descripcion | texto largo | no | De qué trata (dueño) |
| 5 | dolores_afirmaciones | texto largo | no | Paso 4: 3 dolores como afirmaciones comprobables (dueño) |
| 6 | meta_confirman | número entero | no | Paso 4: meta, cuántos deben confirmar el dolor (editable libre, D-020) (dueño) |
| 7 | meta_entrevistas | número entero | no | Paso 4: de cuántos entrevistados (dueño) |
| 8 | guion_entrevista | texto largo | no | Paso 4: guion de entrevista (dueño) |
| 9 | decision_validacion | lista: seguir, ajustar_dolor, regresar_paso_2 | no | Paso 4: decisión (dueño) |
| 10 | accion_eliminar | texto largo | no | Paso 5 matriz 4 acciones: eliminar (dueño) |
| 11 | accion_reducir | texto largo | no | Paso 5 matriz 4 acciones: reducir (dueño) |
| 12 | accion_incrementar | texto largo | no | Paso 5 matriz 4 acciones: incrementar (dueño) |
| 13 | accion_crear | texto largo | no | Paso 5 matriz 4 acciones: crear (dueño) |
| 14 | amenazas_competencia | texto largo | no | Paso 5: tres amenazas (dueño) |
| 15 | oportunidades_competencia | texto largo | no | Paso 5: tres oportunidades (dueño) |

Técnicos automáticos (CR-16 / CR-09): id, empresa_id, activo, created_at, created_by, updated_at, updated_by

### usuarios_objetivo · módulo cuaderno_ce · aprobada

| # | Campo | Tipo | Oblig. | Por qué |
|---|---|---|---|---|
| 1 | proyecto_id | → proyectos | sí | Grupo del proyecto (dueño) |
| 2 | grupo | texto | sí | Grupo que conozco de cerca (dueño) |
| 3 | quien_usa | texto | no | Usuario: quién usaría la solución (dueño) |
| 4 | quien_paga | texto | no | Cliente: quién paga (dueño) |
| 5 | puedo_llegar | sí / no | no | Filtro 1: ¿puedo llegar a ellos? (dueño) |
| 6 | tienen_con_que_pagar | sí / no | no | Filtro 2: ¿tienen con qué pagar? (dueño) |
| 7 | habilidades_sirven | sí / no | no | Filtro 3: ¿mis habilidades les sirven? (dueño) |
| 8 | elegido | sí / no | no | Uno o dos grupos elegidos (dueño) |
| 9 | por_que_elegido | texto | no | Una frase de por qué lo elegí (dueño) |
| 10 | persona_nombre | texto | no | Mapa de empatía: nombre ficticio (dueño) |
| 11 | persona_edad | número entero | no | Mapa de empatía: edad (dueño) |
| 12 | persona_lugar | texto | no | Mapa de empatía: lugar (dueño) |
| 13 | persona_situacion | texto largo | no | A qué se dedica y su situación (dueño) |
| 14 | piensa_siente | texto largo | no | Qué piensa y siente (dueño) |
| 15 | ve_oye | texto largo | no | Qué ve y oye (dueño) |
| 16 | dice_hace | texto largo | no | Qué dice y hace (dueño) |
| 17 | le_frustra | texto largo | no | Qué le frustra (dueño) |
| 18 | quiere_lograr | texto largo | no | Qué quiere lograr (dueño) |
| 19 | donde_encontrarlo | texto largo | no | Dónde lo encuentro (dueño) |
| 20 | suposiciones | texto largo | no | Partes del mapa que aún son suposiciones (dueño) |

Técnicos automáticos (CR-16 / CR-09): id, empresa_id, activo, created_at, created_by, updated_at, updated_by

### dolores · módulo cuaderno_ce · aprobada

| # | Campo | Tipo | Oblig. | Por qué |
|---|---|---|---|---|
| 1 | proyecto_id | → proyectos | sí | Dolor del proyecto (dueño) |
| 2 | usuario_objetivo_id | → usuarios_objetivo | sí | Grupo al que pertenece el dolor (D-019) (dueño) |
| 3 | dolor | texto largo | sí | En palabras del usuario (dueño) |
| 4 | consecuencia | texto | no | Consecuencia concreta (dueño) |
| 5 | lo_que_ya_intento | texto | no | Qué hace hoy para resolverlo (dueño) |
| 6 | cuanto_le_cuesta | texto | no | Dinero, tiempo o tranquilidad (Anexo A) (dueño) |
| 7 | frecuencia | número entero | no | 1 a 5: cada cuánto pasa (CHECK 1-5) (dueño) |
| 8 | intensidad | número entero | no | 1 a 5: cuánto le cuesta cuando pasa (CHECK 1-5) (dueño) |
| 9 | puntos | número entero | no | CALCULADO en BD: frecuencia x intensidad (1-25); ≥16 se paga, <9 molestia (dueño) |
| 10 | para_validar | sí / no | no | Top 3 elegidos para el paso 4 (dueño) |

Técnicos automáticos (CR-16 / CR-09): id, empresa_id, activo, created_at, created_by, updated_at, updated_by

### entrevistas · módulo cuaderno_ce · aprobada

| # | Campo | Tipo | Oblig. | Por qué |
|---|---|---|---|---|
| 1 | proyecto_id | → proyectos | sí | Entrevista del proyecto (dueño) |
| 2 | usuario_objetivo_id | → usuarios_objetivo | sí | Grupo al que pertenece (D-019) (dueño) |
| 3 | fecha | fecha | no | Fecha de la entrevista (dueño) |
| 4 | entrevistado | texto | no | Quién o qué negocio (dueño) |
| 5 | es_conocido | sí / no | no | Checklist: 10 entrevistas con no amigos (dueño) |
| 6 | ultima_vez | texto | no | ¿Cuándo fue la última vez que te pasó? (dueño) |
| 7 | cuanto_le_costo | texto | no | Dinero o tiempo (dueño) |
| 8 | ha_pagado | sí / no | no | ¿Ha pagado por resolverlo? señal fuerte (dueño) |
| 9 | que_ha_probado | texto largo | no | Qué hizo y qué no le gustó (dueño) |
| 10 | frase_textual | texto largo | no | Frases textuales (dueño) |
| 11 | sorpresa | texto largo | no | Algo que no estaba en la lista (dueño) |
| 12 | recomienda_a | texto | no | Siguiente entrevista referida (dueño) |

Técnicos automáticos (CR-16 / CR-09): id, empresa_id, activo, created_at, created_by, updated_at, updated_by

### entrevista_dolores · módulo cuaderno_ce · aprobada

| # | Campo | Tipo | Oblig. | Por qué |
|---|---|---|---|---|
| 1 | entrevista_id | → entrevistas | sí | Entrevista (dueño) |
| 2 | dolor_id | → dolores | sí | Dolor para validar (dueño) |
| 3 | confirmo | sí / no | sí | ¿Le pasó? (conteo por dolor vs meta) (dueño) |

Técnicos automáticos (CR-16 / CR-09): id, empresa_id, activo, created_at, created_by, updated_at, updated_by

### competidores · módulo cuaderno_ce · aprobada

| # | Campo | Tipo | Oblig. | Por qué |
|---|---|---|---|---|
| 1 | proyecto_id | → proyectos | sí | Competidor del proyecto (dueño) |
| 2 | nombre | texto | sí | Nombre del competidor o alternativa (dueño) |
| 3 | tipo | lista: directa, indirecta, alternativa | sí | Libro: directa, indirecta, alternativa (no hacer nada) (dueño) |
| 4 | que_ofrece | texto largo | no | Qué ofrece (dueño) |
| 5 | precio | texto | no | Cuánto cobra (dueño) |
| 6 | como_vende | texto | no | Cómo llega a sus clientes (dueño) |
| 7 | que_hace_bien | texto largo | no | Qué hace bien (dueño) |
| 8 | que_le_falta | texto largo | no | Qué le falta (dueño) |
| 9 | que_dicen_clientes | texto largo | no | Reseñas y quejas (dueño) |
| 10 | le_compre | sí / no | no | Cómprale a uno (dueño) |

Técnicos automáticos (CR-16 / CR-09): id, empresa_id, activo, created_at, created_by, updated_at, updated_by

### criterios_comparacion · módulo cuaderno_ce · aprobada

| # | Campo | Tipo | Oblig. | Por qué |
|---|---|---|---|---|
| 1 | proyecto_id | → proyectos | sí | Criterio del proyecto (dueño) |
| 2 | criterio | texto | sí | Lo que le importa al usuario (dueño) |
| 3 | mi_oferta | texto | no | Tú: lo que pretendes ofrecer (dueño) |

Técnicos automáticos (CR-16 / CR-09): id, empresa_id, activo, created_at, created_by, updated_at, updated_by

### calificaciones_competencia · módulo cuaderno_ce · aprobada

| # | Campo | Tipo | Oblig. | Por qué |
|---|---|---|---|---|
| 1 | criterio_id | → criterios_comparacion | sí | Criterio (dueño) |
| 2 | competidor_id | → competidores | sí | Competidor (dueño) |
| 3 | calificacion | lista: bien, regular, mal | no | Libro: bien/regular/mal (dueño) |

Técnicos automáticos (CR-16 / CR-09): id, empresa_id, activo, created_at, created_by, updated_at, updated_by

### pasos_metodo · módulo cuaderno_ce · aprobada

| # | Campo | Tipo | Oblig. | Por qué |
|---|---|---|---|---|
| 1 | numero | número entero | sí | 1 a 12 (dueño) |
| 2 | etapa | lista: C, E, R, O, GO | sí | Etapa del libro (dueño) |
| 3 | titulo | texto | sí | Título del paso (dueño) |
| 4 | pregunta | texto | no | La pregunta del paso (dueño) |
| 5 | idea_clave | texto largo | no | La idea clave (dueño) |

Técnicos automáticos (CR-16 / CR-09): id, empresa_id, activo, created_at, created_by, updated_at, updated_by
Únicos por empresa: numero

### ejemplos_paso · módulo cuaderno_ce · aprobada

| # | Campo | Tipo | Oblig. | Por qué |
|---|---|---|---|---|
| 1 | paso_id | → pasos_metodo | sí | Paso (dueño) |
| 2 | caso | texto | sí | Carlos, Fernanda, Lucía, doña Rosa (dueño) |
| 3 | texto | texto largo | sí | Texto del ejemplo (dueño) |
| 4 | orden | número entero | no | Orden (dueño) |

Técnicos automáticos (CR-16 / CR-09): id, empresa_id, activo, created_at, created_by, updated_at, updated_by

### checklist_items · módulo cuaderno_ce · aprobada

| # | Campo | Tipo | Oblig. | Por qué |
|---|---|---|---|---|
| 1 | paso_id | → pasos_metodo | sí | Paso (dueño) |
| 2 | texto | texto | sí | Renglón del checklist (dueño) |
| 3 | orden | número entero | no | Orden (dueño) |

Técnicos automáticos (CR-16 / CR-09): id, empresa_id, activo, created_at, created_by, updated_at, updated_by

### avance_pasos · módulo cuaderno_ce · aprobada

| # | Campo | Tipo | Oblig. | Por qué |
|---|---|---|---|---|
| 1 | usuario_id | → usuarios | sí | Alumno (dueño) |
| 2 | proyecto_id | → proyectos | no | Vacío en paso 1 (D-018) (dueño) |
| 3 | paso_id | → pasos_metodo | sí | Paso (dueño) |
| 4 | estado | lista: sin_iniciar, en_progreso, terminado | sí | Estado del paso (no bloquea, D-007) (dueño) |
| 5 | terminado_at | fecha y hora | no | Cuándo lo terminó (dueño) |

Técnicos automáticos (CR-16 / CR-09): id, empresa_id, activo, created_at, created_by, updated_at, updated_by

### avance_checklist · módulo cuaderno_ce · aprobada

| # | Campo | Tipo | Oblig. | Por qué |
|---|---|---|---|---|
| 1 | avance_paso_id | → avance_pasos | sí | Avance del paso (dueño) |
| 2 | checklist_item_id | → checklist_items | sí | Renglón (dueño) |
| 3 | marcado | sí / no | sí | Marcado (dueño) |

Técnicos automáticos (CR-16 / CR-09): id, empresa_id, activo, created_at, created_by, updated_at, updated_by

## Decisiones
- D-007 · 2026-12-05 · Tabla nueva perfiles_emprendedor (emprendedor) — Paso 1 del libro: quién es el emprendedor; uno por alumno y compartido por sus proyectos (D-018)
- D-008 · 2026-12-05 · perfiles_emprendedor: agregar habilidades_tecnicas (texto_largo) — Libro paso 1: inventario de habilidades técnicas
- D-009 · 2026-12-05 · perfiles_emprendedor: agregar habilidades_personales (texto_largo) — Libro paso 1: inventario de habilidades personales
- D-010 · 2026-12-05 · perfiles_emprendedor: agregar para_que_me_buscan (texto_largo) — Libro paso 1: respuestas de 3 personas a ¿para qué me buscarías?
- D-011 · 2026-12-05 · perfiles_emprendedor: agregar pasion (texto_largo) — Libro paso 1: lo que me apasiona y 3 evidencias
- D-012 · 2026-12-05 · perfiles_emprendedor: agregar fortalezas (texto_largo) — FODA: lo que sé hacer mejor que la mayoría
- D-013 · 2026-12-05 · perfiles_emprendedor: agregar debilidades (texto_largo) — FODA: lo que me cuesta o no sé
- D-014 · 2026-12-05 · perfiles_emprendedor: agregar oportunidades (texto_largo) — FODA: lo que pasa afuera y me favorece
- D-015 · 2026-12-05 · perfiles_emprendedor: agregar amenazas (texto_largo) — FODA: lo que pasa afuera y me pone en riesgo
- D-016 · 2026-12-05 · perfiles_emprendedor: agregar horas_semana (decimal) — Horas reales disponibles por semana
- D-017 · 2026-12-05 · perfiles_emprendedor: agregar dinero_arriesgable (dinero) — Dinero que puedo arriesgar sin afectar a mi familia
- D-018 · 2026-12-05 · perfiles_emprendedor: agregar gasto_minimo_mensual (dinero) — Gasto mínimo mensual para vivir
- D-019 · 2026-12-05 · perfiles_emprendedor: agregar meses_pista (decimal) — CALCULADO en BD: dinero_arriesgable / gasto_minimo_mensual (no editable)
- D-020 · 2026-12-05 · perfiles_emprendedor: agregar conclusion (texto) — Mayor ventaja y lo que me puede frenar, en una línea
- D-021 · 2026-12-05 · Tabla nueva usuarios (usuario) — Base fija D-006 (perfil ligado a Supabase Auth; id = auth.users.id); mínima en R1 por D-015
- D-022 · 2026-12-05 · usuarios: agregar nombre (texto) — Base fija CR: nombre del usuario
- D-023 · 2026-12-05 · usuarios: agregar telefono (texto) — Base fija CR: teléfono
- D-024 · 2026-12-05 · usuarios: agregar foto (archivo) — Base fija CR: foto (Storage)
- D-025 · 2026-12-05 · perfiles_emprendedor: agregar usuario_id (referencia) — Dueño del perfil; uno por alumno (D-018)
- D-026 · 2026-12-05 · Tabla nueva ideas (idea) — Paso 1 del libro: prueba de los Tres Sí; ideas del alumno, sin límite (P-025)
- D-027 · 2026-12-05 · ideas: agregar usuario_id (referencia) — Las ideas son del alumno (D-018)
- D-028 · 2026-12-05 · ideas: agregar idea (texto) — La idea de negocio
- D-029 · 2026-12-05 · ideas: agregar lo_se_hacer (lista) — Tres Sí: talento
- D-030 · 2026-12-05 · ideas: agregar me_gusta (lista) — Tres Sí: pasión
- D-031 · 2026-12-05 · ideas: agregar alguien_lo_paga (lista) — Tres Sí: mercado; el paso 4 lo confirma
- D-032 · 2026-12-05 · ideas: agregar comentario (texto_largo) — Explicación de cada respuesta (ej. No: nadie las compró)
- D-033 · 2026-12-05 · ideas: agregar resultado (lista) — CALCULADO en BD desde las tres respuestas (libro p.12); no editable
- D-034 · 2026-12-05 · Tabla nueva proyectos (proyecto) — Cuaderno de una idea; pasos 2–12 cuelgan de aquí (D-008, D-018)
- D-035 · 2026-12-05 · proyectos: agregar usuario_id (referencia) — El proyecto es del alumno
- D-036 · 2026-12-05 · proyectos: agregar idea_id (referencia) — Idea de la que nació (D-018)
- D-037 · 2026-12-05 · proyectos: agregar nombre (texto) — Nombre del proyecto
- D-038 · 2026-12-05 · proyectos: agregar descripcion (texto_largo) — De qué trata
- D-039 · 2026-12-05 · proyectos: agregar dolores_afirmaciones (texto_largo) — Paso 4: 3 dolores como afirmaciones comprobables
- D-040 · 2026-12-05 · proyectos: agregar meta_confirman (entero) — Paso 4: meta, cuántos deben confirmar el dolor (editable libre, D-020)
- D-041 · 2026-12-05 · proyectos: agregar meta_entrevistas (entero) — Paso 4: de cuántos entrevistados
- D-042 · 2026-12-05 · proyectos: agregar guion_entrevista (texto_largo) — Paso 4: guion de entrevista
- D-043 · 2026-12-05 · proyectos: agregar decision_validacion (lista) — Paso 4: decisión
- D-044 · 2026-12-05 · proyectos: agregar accion_eliminar (texto_largo) — Paso 5 matriz 4 acciones: eliminar
- D-045 · 2026-12-05 · proyectos: agregar accion_reducir (texto_largo) — Paso 5 matriz 4 acciones: reducir
- D-046 · 2026-12-05 · proyectos: agregar accion_incrementar (texto_largo) — Paso 5 matriz 4 acciones: incrementar
- D-047 · 2026-12-05 · proyectos: agregar accion_crear (texto_largo) — Paso 5 matriz 4 acciones: crear
- D-048 · 2026-12-05 · proyectos: agregar amenazas_competencia (texto_largo) — Paso 5: tres amenazas
- D-049 · 2026-12-05 · proyectos: agregar oportunidades_competencia (texto_largo) — Paso 5: tres oportunidades
- D-050 · 2026-12-05 · Tabla nueva usuarios_objetivo (usuario_objetivo) — Paso 2 del libro: grupos, filtros y mapa de empatía (D-019)
- D-051 · 2026-12-05 · usuarios_objetivo: agregar proyecto_id (referencia) — Grupo del proyecto
- D-052 · 2026-12-05 · usuarios_objetivo: agregar grupo (texto) — Grupo que conozco de cerca
- D-053 · 2026-12-05 · usuarios_objetivo: agregar quien_usa (texto) — Usuario: quién usaría la solución
- D-054 · 2026-12-05 · usuarios_objetivo: agregar quien_paga (texto) — Cliente: quién paga
- D-055 · 2026-12-05 · usuarios_objetivo: agregar puedo_llegar (si_no) — Filtro 1: ¿puedo llegar a ellos?
- D-056 · 2026-12-05 · usuarios_objetivo: agregar tienen_con_que_pagar (si_no) — Filtro 2: ¿tienen con qué pagar?
- D-057 · 2026-12-05 · usuarios_objetivo: agregar habilidades_sirven (si_no) — Filtro 3: ¿mis habilidades les sirven?
- D-058 · 2026-12-05 · usuarios_objetivo: agregar elegido (si_no) — Uno o dos grupos elegidos
- D-059 · 2026-12-05 · usuarios_objetivo: agregar por_que_elegido (texto) — Una frase de por qué lo elegí
- D-060 · 2026-12-05 · usuarios_objetivo: agregar persona_nombre (texto) — Mapa de empatía: nombre ficticio
- D-061 · 2026-12-05 · usuarios_objetivo: agregar persona_edad (entero) — Mapa de empatía: edad
- D-062 · 2026-12-05 · usuarios_objetivo: agregar persona_lugar (texto) — Mapa de empatía: lugar
- D-063 · 2026-12-05 · usuarios_objetivo: agregar persona_situacion (texto_largo) — A qué se dedica y su situación
- D-064 · 2026-12-05 · usuarios_objetivo: agregar piensa_siente (texto_largo) — Qué piensa y siente
- D-065 · 2026-12-05 · usuarios_objetivo: agregar ve_oye (texto_largo) — Qué ve y oye
- D-066 · 2026-12-05 · usuarios_objetivo: agregar dice_hace (texto_largo) — Qué dice y hace
- D-067 · 2026-12-05 · usuarios_objetivo: agregar le_frustra (texto_largo) — Qué le frustra
- D-068 · 2026-12-05 · usuarios_objetivo: agregar quiere_lograr (texto_largo) — Qué quiere lograr
- D-069 · 2026-12-05 · usuarios_objetivo: agregar donde_encontrarlo (texto_largo) — Dónde lo encuentro
- D-070 · 2026-12-05 · usuarios_objetivo: agregar suposiciones (texto_largo) — Partes del mapa que aún son suposiciones
- D-071 · 2026-12-05 · Tabla nueva dolores (dolor) — Paso 3 del libro: tabla de dolores
- D-072 · 2026-12-05 · dolores: agregar proyecto_id (referencia) — Dolor del proyecto
- D-073 · 2026-12-05 · dolores: agregar usuario_objetivo_id (referencia) — Grupo al que pertenece el dolor (D-019)
- D-074 · 2026-12-05 · dolores: agregar dolor (texto_largo) — En palabras del usuario
- D-075 · 2026-12-05 · dolores: agregar consecuencia (texto) — Consecuencia concreta
- D-076 · 2026-12-05 · dolores: agregar lo_que_ya_intento (texto) — Qué hace hoy para resolverlo
- D-077 · 2026-12-05 · dolores: agregar cuanto_le_cuesta (texto) — Dinero, tiempo o tranquilidad (Anexo A)
- D-078 · 2026-12-05 · dolores: agregar frecuencia (entero) — 1 a 5: cada cuánto pasa (CHECK 1-5)
- D-079 · 2026-12-05 · dolores: agregar intensidad (entero) — 1 a 5: cuánto le cuesta cuando pasa (CHECK 1-5)
- D-080 · 2026-12-05 · dolores: agregar puntos (entero) — CALCULADO en BD: frecuencia x intensidad (1-25); ≥16 se paga, <9 molestia
- D-081 · 2026-12-05 · dolores: agregar para_validar (si_no) — Top 3 elegidos para el paso 4
- D-082 · 2026-12-05 · Tabla nueva entrevistas (entrevista) — Paso 4 del libro: entrevistas de validación
- D-083 · 2026-12-05 · entrevistas: agregar proyecto_id (referencia) — Entrevista del proyecto
- D-084 · 2026-12-05 · entrevistas: agregar usuario_objetivo_id (referencia) — Grupo al que pertenece (D-019)
- D-085 · 2026-12-05 · entrevistas: agregar fecha (fecha) — Fecha de la entrevista
- D-086 · 2026-12-05 · entrevistas: agregar entrevistado (texto) — Quién o qué negocio
- D-087 · 2026-12-05 · entrevistas: agregar es_conocido (si_no) — Checklist: 10 entrevistas con no amigos
- D-088 · 2026-12-05 · entrevistas: agregar ultima_vez (texto) — ¿Cuándo fue la última vez que te pasó?
- D-089 · 2026-12-05 · entrevistas: agregar cuanto_le_costo (texto) — Dinero o tiempo
- D-090 · 2026-12-05 · entrevistas: agregar ha_pagado (si_no) — ¿Ha pagado por resolverlo? señal fuerte
- D-091 · 2026-12-05 · entrevistas: agregar que_ha_probado (texto_largo) — Qué hizo y qué no le gustó
- D-092 · 2026-12-05 · entrevistas: agregar frase_textual (texto_largo) — Frases textuales
- D-093 · 2026-12-05 · entrevistas: agregar sorpresa (texto_largo) — Algo que no estaba en la lista
- D-094 · 2026-12-05 · entrevistas: agregar recomienda_a (texto) — Siguiente entrevista referida
- D-095 · 2026-12-05 · Tabla nueva entrevista_dolores (entrevista_dolor) — Paso 4: qué dolores confirmó cada entrevistado; base del conteo X de N
- D-096 · 2026-12-05 · entrevista_dolores: agregar entrevista_id (referencia) — Entrevista
- D-097 · 2026-12-05 · entrevista_dolores: agregar dolor_id (referencia) — Dolor para validar
- D-098 · 2026-12-05 · entrevista_dolores: agregar confirmo (si_no) — ¿Le pasó? (conteo por dolor vs meta)
- D-099 · 2026-12-05 · Tabla nueva competidores (competidor) — Paso 5: fichas de competidores
- D-100 · 2026-12-05 · competidores: agregar proyecto_id (referencia) — Competidor del proyecto
- D-101 · 2026-12-05 · competidores: agregar nombre (texto) — Nombre del competidor o alternativa
- D-102 · 2026-12-05 · competidores: agregar tipo (lista) — Libro: directa, indirecta, alternativa (no hacer nada)
- D-103 · 2026-12-05 · competidores: agregar que_ofrece (texto_largo) — Qué ofrece
- D-104 · 2026-12-05 · competidores: agregar precio (texto) — Cuánto cobra
- D-105 · 2026-12-05 · competidores: agregar como_vende (texto) — Cómo llega a sus clientes
- D-106 · 2026-12-05 · competidores: agregar que_hace_bien (texto_largo) — Qué hace bien
- D-107 · 2026-12-05 · competidores: agregar que_le_falta (texto_largo) — Qué le falta
- D-108 · 2026-12-05 · competidores: agregar que_dicen_clientes (texto_largo) — Reseñas y quejas
- D-109 · 2026-12-05 · competidores: agregar le_compre (si_no) — Cómprale a uno
- D-110 · 2026-12-05 · Tabla nueva criterios_comparacion (criterio_comparacion) — Paso 5: criterios de la tabla comparativa (salen de entrevistas)
- D-111 · 2026-12-05 · criterios_comparacion: agregar proyecto_id (referencia) — Criterio del proyecto
- D-112 · 2026-12-05 · criterios_comparacion: agregar criterio (texto) — Lo que le importa al usuario
- D-113 · 2026-12-05 · criterios_comparacion: agregar mi_oferta (texto) — Tú: lo que pretendes ofrecer
- D-114 · 2026-12-05 · Tabla nueva calificaciones_competencia (calificacion_competencia) — Paso 5: celda criterio x competidor
- D-115 · 2026-12-05 · calificaciones_competencia: agregar criterio_id (referencia) — Criterio
- D-116 · 2026-12-05 · calificaciones_competencia: agregar competidor_id (referencia) — Competidor
- D-117 · 2026-12-05 · calificaciones_competencia: agregar calificacion (lista) — Libro: bien/regular/mal
- D-118 · 2026-12-05 · Tabla nueva pasos_metodo (paso_metodo) — Contenido del libro (catálogo del sistema, sin empresa): 12 pasos
- D-119 · 2026-12-05 · pasos_metodo: agregar numero (entero) — 1 a 12
- D-120 · 2026-12-05 · pasos_metodo: agregar etapa (lista) — Etapa del libro
- D-121 · 2026-12-05 · pasos_metodo: agregar titulo (texto) — Título del paso
- D-122 · 2026-12-05 · pasos_metodo: agregar pregunta (texto) — La pregunta del paso
- D-123 · 2026-12-05 · pasos_metodo: agregar idea_clave (texto_largo) — La idea clave
- D-124 · 2026-12-05 · Tabla nueva ejemplos_paso (ejemplo_paso) — Ejemplos del libro por plantilla (D-012)
- D-125 · 2026-12-05 · ejemplos_paso: agregar paso_id (referencia) — Paso
- D-126 · 2026-12-05 · ejemplos_paso: agregar caso (texto) — Carlos, Fernanda, Lucía, doña Rosa
- D-127 · 2026-12-05 · ejemplos_paso: agregar texto (texto_largo) — Texto del ejemplo
- D-128 · 2026-12-05 · ejemplos_paso: agregar orden (entero) — Orden
- D-129 · 2026-12-05 · Tabla nueva checklist_items (checklist_item) — Sabes que terminaste cuando… (catálogo del sistema)
- D-130 · 2026-12-05 · checklist_items: agregar paso_id (referencia) — Paso
- D-131 · 2026-12-05 · checklist_items: agregar texto (texto) — Renglón del checklist
- D-132 · 2026-12-05 · checklist_items: agregar orden (entero) — Orden
- D-133 · 2026-12-05 · Tabla nueva avance_pasos (avance_paso) — Avance del alumno por paso (D-007); paso 1 sin proyecto (D-018)
- D-134 · 2026-12-05 · avance_pasos: agregar usuario_id (referencia) — Alumno
- D-135 · 2026-12-05 · avance_pasos: agregar proyecto_id (referencia) — Vacío en paso 1 (D-018)
- D-136 · 2026-12-05 · avance_pasos: agregar paso_id (referencia) — Paso
- D-137 · 2026-12-05 · avance_pasos: agregar estado (lista) — Estado del paso (no bloquea, D-007)
- D-138 · 2026-12-05 · avance_pasos: agregar terminado_at (fecha_hora) — Cuándo lo terminó
- D-139 · 2026-12-05 · Tabla nueva avance_checklist (avance_checklist) — Casillas marcadas del checklist
- D-140 · 2026-12-05 · avance_checklist: agregar avance_paso_id (referencia) — Avance del paso
- D-141 · 2026-12-05 · avance_checklist: agregar checklist_item_id (referencia) — Renglón
- D-142 · 2026-12-05 · avance_checklist: agregar marcado (si_no) — Marcado
- D-143 · 2026-12-05 · Tabla usuarios aprobada (3 campos)
- D-144 · 2026-12-05 · Tabla perfiles_emprendedor aprobada (14 campos)
- D-145 · 2026-12-05 · Tabla ideas aprobada (7 campos)
- D-146 · 2026-12-05 · Tabla proyectos aprobada (15 campos)
- D-147 · 2026-12-05 · Tabla usuarios_objetivo aprobada (20 campos)
- D-148 · 2026-12-05 · Tabla dolores aprobada (10 campos)
- D-149 · 2026-12-05 · Tabla entrevistas aprobada (12 campos)
- D-150 · 2026-12-05 · Tabla entrevista_dolores aprobada (3 campos)
- D-151 · 2026-12-05 · Tabla competidores aprobada (10 campos)
- D-152 · 2026-12-05 · Tabla criterios_comparacion aprobada (3 campos)
- D-153 · 2026-12-05 · Tabla calificaciones_competencia aprobada (3 campos)
- D-154 · 2026-12-05 · Tabla pasos_metodo aprobada (5 campos)
- D-155 · 2026-12-05 · Tabla ejemplos_paso aprobada (4 campos)
- D-156 · 2026-12-05 · Tabla checklist_items aprobada (3 campos)
- D-157 · 2026-12-05 · Tabla avance_pasos aprobada (5 campos)
- D-158 · 2026-12-05 · Tabla avance_checklist aprobada (3 campos)
- D-159 · 2026-12-05 · Plantilla «usuario» guardada en la biblioteca (3 campos)
- D-160 · 2026-12-05 · Plantilla «emprendedor» guardada en la biblioteca (14 campos)
- D-161 · 2026-12-05 · Plantilla «idea» guardada en la biblioteca (7 campos)
- D-162 · 2026-12-05 · Plantilla «proyecto» guardada en la biblioteca (15 campos)
- D-163 · 2026-12-05 · Plantilla «usuario_objetivo» guardada en la biblioteca (20 campos)
- D-164 · 2026-12-05 · Plantilla «dolor» guardada en la biblioteca (10 campos)
- D-165 · 2026-12-05 · Plantilla «entrevista» guardada en la biblioteca (12 campos)
- D-166 · 2026-12-05 · Plantilla «entrevista_dolor» guardada en la biblioteca (3 campos)
- D-167 · 2026-12-05 · Plantilla «competidor» guardada en la biblioteca (10 campos)
- D-168 · 2026-12-05 · Plantilla «criterio_comparacion» guardada en la biblioteca (3 campos)
- D-169 · 2026-12-05 · Plantilla «calificacion_competencia» guardada en la biblioteca (3 campos)
- D-170 · 2026-12-05 · Plantilla «paso_metodo» guardada en la biblioteca (5 campos)
- D-171 · 2026-12-05 · Plantilla «ejemplo_paso» guardada en la biblioteca (4 campos)
- D-172 · 2026-12-05 · Plantilla «checklist_item» guardada en la biblioteca (3 campos)
- D-173 · 2026-12-05 · Plantilla «avance_paso» guardada en la biblioteca (5 campos)
- D-174 · 2026-12-05 · Plantilla «avance_checklist» guardada en la biblioteca (3 campos)

