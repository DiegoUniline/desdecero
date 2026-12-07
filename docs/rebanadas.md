# Mapa de rebanadas (rebanada = mundo)
Estado: ✅ APROBADO el orden (D-015, 2026-12-05) · registrado en el cerebro (`cerebro.cjs mapa`)

| # | Mundo (id cerebro) | Tablas principales (por diseñar con el cerebro) | Historias / funciones | Depende de | Estado |
|---|---|---|---|---|---|
| R1 | Cuaderno · Conócete y Escucha, pasos 1–5 (`cuaderno_ce`) | usuarios (base mínima con login), proyectos, avance por paso, checklist, FODA/Tres Sí/recursos, usuarios y mapa de empatía, dolores, entrevistas, competidores | D-007, D-008, D-012 | — | ✅ APROBADO (D-034) |
| R2 | Cuaderno · Resuelve, pasos 6–8 (`cuaderno_r`) | solución/propuesta de valor, PMV y prueba, vueltas de reingeniería | D-012 | R1 | pendiente |
| R3 | Cuaderno · Organiza y Arranca, pasos 9–12 (`cuaderno_ogo`) | números y Lean Canvas, posicionamiento, KPI semanal con semáforo, actividades, riesgos | D-012 | R1 | pendiente |
| R4 | Acceso y licencias (`acceso`) | cuentas, roles, usuarios_cuenta, permisos, grupos, mentores del grupo, lotes (vigencia, cuota IA), códigos, canje | D-002, D-003, D-005, D-010, D-011, D-014 | R1 | pendiente |
| R5 | Mentoría (`mentoria`) | comentarios por paso, revisión, tablero del grupo, notificaciones | D-009, D-013 | R4, R1 | pendiente |
| R6 | Asistente IA «Diego León» (`asistente_ia`) | conversaciones, consumo vs cuota | D-013, D-014 | R4, R1 | pendiente |
| R7 | Guía de 30 días y PDF (`guia30`) | registro diario, racha, exportación | D-013 | R1 | pendiente |

Etapas del libro: C·Conócete, E·Escucha, R·Resuelve, O·Organiza, GO·Arranca.

## Impacto ya previsto (para no rehacer)
- 🧭 Criterio: desde R1 cada proyecto pertenece a su alumno (`usuario_id`) con RLS «solo el dueño»; R4 agrega cuentas/licencias y R5 abre lectura al mentor del grupo sin cambiar las tablas del cuaderno.
- 💡 Hasta R4 el registro es libre (cualquiera crea su cuenta); al entrar R4 se exige código vigente para editar (D-011). Por confirmar en R4·R.1.

## Impacto R1 (cuaderno_ce) — en curso
- Paso 1 vive en el alumno; pasos 2–12 en el proyecto (✅ D-018).
- Beneficia R5: el avance y la revisión se registran por paso (paso 1 por alumno, 2–12 por proyecto) para que el mentor comente sin cambiar tablas.
- Beneficia R4: tablas del cuaderno ligadas a `usuario_id` / `proyecto_id`; la cuenta y la licencia se suman después sin tocarlas.
- Dolores y entrevistas ligados a su usuario objetivo; regresar al paso 2 no pierde nada (✅ D-019).
- Meta de validación editable libremente (✅ D-020).
- 🧭 Criterio CR-09: proyectos, ideas y usuarios objetivo se archivan (baja lógica), no se borran; un usuario objetivo con dolores o entrevistas no se elimina, se archiva.
- 🧭 Criterio: los cálculos (pista, puntos de dolor, % de confirmación) se hacen en BD; el front solo los muestra (D-012).
- Qué pasa si… (cruces): archivar un proyecto → el mentor (R5) deja de verlo en su tablero pero sus comentarios se conservan; vence la licencia (R4) → el cuaderno queda en solo lectura (D-011); la IA (R6) lee paso 1 del alumno + pasos del proyecto.

## R1 · R.4 Procesos, permisos y qué pasa si — ✅ D-029
**Permisos hasta R4** (🧭 CR-07 temporal; en R4 pasan a configurables CR-08): el alumno ve y edita solo lo suyo (RLS `usuario_id = auth.uid()`, y por proyecto para tablas hijas); el contenido del libro (pasos_metodo, ejemplos_paso, checklist_items) lo lee cualquiera con sesión y solo lo edita Admin Uniline.

**Procesos:** registro → se crea su perfil y su avance del paso 1 · crear proyecto desde una idea o en blanco · llenar plantillas con guardado automático por campo · marcar casillas · marcar paso terminado · archivar / restaurar.

| # | Qué pasa si… | Comportamiento | Dónde se garantiza |
|---|---|---|---|
| 1 | Un alumno intenta ver el proyecto de otro | Bloqueado | RLS |
| 2 | Borra un usuario objetivo que ya tiene dolores o entrevistas | No se borra: se archiva y sus datos se conservan | Función BD (CR-09) |
| 3 | Borra un dolor ya confirmado en entrevistas | Se archiva; las confirmaciones se conservan | Función BD |
| 4 | Cambia frecuencia o intensidad | Los puntos se recalculan solos | Columna calculada BD + CHECK 1–5 |
| 5 | Gasto mínimo vacío o en 0 | Meses de pista queda vacío (sin dividir entre cero) | Columna calculada BD |
| 6 | Marca «terminado» sin completar la lista | Se permite (D-007), con aviso de lo que falta | Pantalla |
| 7 | Una entrevista confirma un dolor de otro proyecto | Rechazado | Trigger BD |
| 8 | Confirma el mismo dolor dos veces en una entrevista | Rechazado | UNIQUE (entrevista, dolor) |
| 9 | Archiva un proyecto | Sale de su lista, se puede restaurar; en R5 el mentor deja de verlo | BD (activo) |
| 10 | Archiva la idea de la que nació un proyecto | El proyecto sigue igual | FK sin cascada |
| 11 | Edita lo mismo en dos dispositivos | Gana el último guardado de cada campo | Guardado por campo |
| 12 | Un alumno intenta editar el contenido del libro | Bloqueado | RLS |
| 13 | Vence la licencia (cuando exista R4) | Solo lectura | RLS + función (D-011) |

## R1 · R.5 Pantallas — ✅ D-030 · bocetos en `docs/bocetos/r1-cuaderno.html`
1. Inicio «Mis proyectos» (tarjeta del paso 1 + proyectos con avance; nuevo desde idea o en blanco; archivar/restaurar)
2. Paso 1 · Tú (inventario, FODA, recursos con meses de pista calculado, conclusión, checklist)
3. Tres Sí (tabla de ideas con resultado calculado; «Crear proyecto» desde una idea; aviso desde la 4.ª idea)
4. Paso 2 · lista de grupos con filtros + mapa de empatía del grupo elegido
5. Paso 3 · dolores filtrados por usuario, puntos calculados con etiqueta (≥16 «Se paga», <9 «Molestia»)
6. Paso 4 · meta, afirmaciones, guion, resultado por dolor «X de N» vs meta (cumple si confirmados ≥ meta_confirman), decisión, lista y formulario de entrevista
7. Paso 5 · competidores, tabla comparativa (bien/regular/mal), matriz de 4 acciones, amenazas y oportunidades
8. Celular: barra de pasos desplazable, filas como tarjetas, barra inferior (Proyectos · Pasos · Diego León · Perfil)
Todas: estructura aprobada en D-017 (pregunta, idea clave, ejemplo plegable, plantilla, «Guardado ✓», checklist y botón terminado).
Nota: el botón «Preguntar a Diego León» se ve desde R1 pero funciona hasta R6 (en R1 se oculta).

## Inconsistencia resuelta
- ✅ empresa_id automático → resuelto por D-031 y D-033.

## R1 · R.8 Base de datos — ✅ D-035
| Archivo | Qué hace |
|---|---|
| `docs/migraciones/001_r1_cuaderno_ce.sql` | 16 tablas (generado por `cerebro.cjs migracion`), RLS activado |
| `docs/migraciones/002_r1_reglas_rls.sql` | Políticas por alumno, cálculos (pista, puntos, Tres Sí), CHECK, coherencia de proyecto, alta automática, auditoría, sin DELETE; reversa en comentarios |
| `docs/migraciones/003_r1_contenido_libro.sql` | Contenido del libro: 12 pasos y 21 casillas (pasos 1–5) |
| `pruebas/r1/` | Stub Supabase + 20 pruebas (QPS-1…12) · evidencia 20/20 OK |

✅ Aplicadas en Supabase «Desdecero» (D-039) + `004_r1_endurecer_funciones.sql`; 20/20 OK remoto (`pruebas/r1/evidencia-remoto.txt`).

## R2 · Resuelve (pasos 6–8) · Impacto (R.1, 2026-12-07) · ✅ impacto confirmado · diseño completo, espera «APROBADO R2»
Fuente: libro pp. 63–89 (leído). Lo que pide cada paso:
- **Paso 6 · Solucionador (pp. 63–69):** cruce dolor validado ↔ habilidad · cuatro parámetros (eliminar, reducir, aumentar, crear) contra la competencia · propuesta de valor con plantilla «Para… que… es… que… A diferencia de… nosotros…» · solución en tres partes (qué recibe, cómo, qué cambia) · lista de lo que NO harás · 4 casillas de «Sabes que terminaste».
- **Paso 7 · Producto mínimo (pp. 70–81):** tipo (preventa, servicio manual, piloto, página de interés, prototipo) · 1–2 dolores · listas «incluye» y «no incluye» · precio de prueba (nunca cero) · meta escrita ANTES (qué medir, cuánto, fecha) · resultados (ofrecimientos, compromisos, qué dijeron) · comparación con la meta · seguimiento (nombre, fecha, objeción, siguiente contacto).
- **Paso 8 · Reingeniería (pp. 82–89):** bitácora de vueltas (vuelta, qué cambié, por qué, meta, resultado, decisión: seguir / cambiar de rumbo / detenerte) · una sola pieza por vuelta (usuario, dolor, solución, precio o forma de pago, canal) · límite de vueltas (p. ej. tres o la pista de aterrizaje del paso 1).

**Qué usa de R1 (se lee, no se duplica):** dolores confirmados en entrevistas (paso 4), habilidades y top 3 (paso 1), competidores y su tabla (paso 5), meses de pista (paso 1), matriz de cuatro acciones ya capturada en el paso 5 (`proyectos.accion_*`).
**Qué beneficia a R3:** precio y forma de pago probados, solución y propuesta de valor alimentan el modelo de negocio y Lean Canvas (paso 9); la decisión «seguir» abre el paso 9.
**Qué choca / hallazgos:**
- ⚠️ La matriz de cuatro acciones vive hoy en el paso 5 con preguntas que NO son del libro (`Paso5.tsx:92–95`, viola D-043). El libro da las preguntas literales en la p. 64 (paso 6). → OT de corrección (desarrollador) y decisión de dónde vive la matriz (P-042).
- «Detenerte» regresa al paso 2 o 3 «sin perder lo aprendido»: el proyecto no se borra ni se reinicia.
**Qué pasa si (cruces, preliminar):** se archiva un dolor que ya está en la propuesta o en una vuelta · se cambia el precio después de escrita la meta · se reabre el paso 4 y cambian los dolores confirmados · se elige «detenerte» con vueltas abiertas · el alumno quiere una meta sin fecha o un precio en cero.
