# Mapa del sistema

## Base fija (✅ D-006, 2026-12-05)
| Tabla | Para qué | Por qué entra |
|---|---|---|
| cuentas | La escuela, el mentor independiente o el lector individual dueño de licencias; nombre, tipo, logo, colores | C1 = se renta (CR-16: `cuenta_id` en lugar de `empresa_id`) |
| usuarios (perfil) | nombre, foto, teléfono, activo; ligado a Supabase Auth | siempre |
| roles | los 4 roles de D-005 | siempre |
| usuarios_cuenta | qué usuario, en qué cuenta, con qué rol (un mentor puede estar en varias cuentas) | siempre |
| permisos | qué rol ve qué pantalla y puede qué acción | CR-08: se renta y hay varios roles |
| configuracion | parámetros por cuenta (vigencia de licencias, textos) | siempre |
| bitacora | quién hizo qué y cuándo | siempre |
| archivos | logos, fotos de evidencia (Storage, nunca base64) | hay imágenes |
| notificaciones | avisos: comentario del mentor, licencia por vencer | hay avisos |

🧭 Criterio: sin `sucursales` (C3 = no) ni `folios` (no hay documentos numerados; los códigos de licencia no son folios).
Las licencias y los cuadernos NO son base fija: se diseñan como mundos en las rebanadas.

## Módulos y tablas aprobadas
| Módulo | Estado | Tablas | Doc |
|---|---|---|---|
| cuaderno_ce (R1, pasos 1–5) | ✅ APROBADO D-034 | usuarios, perfiles_emprendedor, ideas, proyectos, usuarios_objetivo, dolores, entrevistas, entrevista_dolores, competidores, criterios_comparacion, calificaciones_competencia, pasos_metodo, ejemplos_paso, checklist_items, avance_pasos, avance_checklist | docs/cerebro/cuaderno_ce.md |

Dueño de los datos del cuaderno: el alumno (`usuario_id`), sin empresa_id (D-031). Contenido del libro: tablas de sistema sin dueño.
