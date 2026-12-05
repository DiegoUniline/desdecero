# Mapa de rebanadas (rebanada = mundo)
Estado: ✅ APROBADO el orden (D-015, 2026-12-05) · registrado en el cerebro (`cerebro.cjs mapa`)

| # | Mundo (id cerebro) | Tablas principales (por diseñar con el cerebro) | Historias / funciones | Depende de | Estado |
|---|---|---|---|---|---|
| R1 | Cuaderno · Conócete y Escucha, pasos 1–5 (`cuaderno_ce`) | usuarios (base mínima con login), proyectos, avance por paso, checklist, FODA/Tres Sí/recursos, usuarios y mapa de empatía, dolores, entrevistas, competidores | D-007, D-008, D-012 | — | siguiente |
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
