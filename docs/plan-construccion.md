# Plan de construcción — R1 (cuaderno_ce, pasos 1–5)
Estado: ✅ APROBADO (D-037) · 2026-12-05
Base: D-030 pantallas (`docs/bocetos/r1-cuaderno.html`), D-036 diseño B · Limpia, D-035 base de datos probada.
Regla: cada orden se construye, se prueba y se muestra antes de pasar a la siguiente. Ninguna toca reglas ya aprobadas.

| OT | Qué se construye | Cómo se comprueba | Depende de |
|---|---|---|---|
| OT-01 ✅ | Proyecto React (Vite + TypeScript) con el sistema de diseño B · Limpia (blanco/gris, acento verde azulado, Inter, botón negro redondo, chips de color suave) | Página de muestra igual a `sistema-diseno-muestra.html`; build sin errores | — |
| OT-02 ✅ | Supabase «Desdecero» (D-038): aplicar migraciones 001–003 | Repetir las 20 pruebas contra el proyecto real | ⚠️ `CONFIRMO aplicar migraciones R1` |
| OT-03 ✅ | Entrar / registrarse (correo y contraseña), salir | Se crea alumno + perfil automáticamente; otro alumno no ve nada | OT-01, OT-02 |
| OT-04 ✅ | Esqueleto web: menú lateral con proyecto actual y mapa de 12 pasos con estado (D-041: sin celular) | Navegación en 1280 px | OT-03 |
| OT-05 ✅ | Paso 1 «Tú, el emprendedor»: habilidades, FODA, pista (meses calculados), conclusión; guardado automático «Guardado ✓» | Pista 30 000 / 12 000 = 2.5; gasto 0 = vacío | OT-04 |
| OT-06 ✅ | Tres Sí: lista de ideas con resultado calculado; «Crear proyecto desde esta idea» | 5 resultados del libro; proyecto nace de la idea | OT-05 |
| OT-07 ✅ | Mis proyectos: lista, crear, renombrar, archivar (sin borrar) | Archivar oculta y se puede recuperar | OT-06 |
| OT-08 ✅ | Paso 2: usuarios objetivo, elegir uno, persona y mapa de empatía | Solo un proyecto ve sus usuarios | OT-07 |
| OT-09 ✅ | Paso 3: tabla de dolores (frecuencia × intensidad = puntos), marcar «para validar» | Intensidad 6 rechazada con mensaje humano | OT-08 |
| OT-10 ✅ | Paso 4: meta de validación, guion, entrevistas, qué dolores confirmó, avance contra la meta y decisión | Mismo dolor dos veces rechazado | OT-09 |
| OT-11 ✅ | Paso 5: competidores, criterios, calificación, acciones (eliminar/reducir/incrementar/crear) | Tabla en celular como tarjetas | OT-09 |
| OT-12 ✅ | Checklist «Sabes que terminaste cuando…» y estado del paso en cada pantalla | Terminar sin casillas permitido; fecha registrada | OT-05…OT-11 |
| OT-13 | Despliegue en Cloudflare Pages (D-038): build de `app/`, regla de rutas para la app de una página, variables públicas de Supabase, dominio | La app abre desde la URL pública y entra un alumno de prueba | OT-03 |
| OT-M | Adaptación a celular de todas las pantallas R1 (D-041) | Evaluación UX móvil 375 px | OT-12 |
| QA | Pruebas de extremo a extremo (Playwright) por pantalla en computadora (celular en OT-M) | Evidencia en `pruebas/r1/` | Todo |

## Pendientes que no frenan la construcción
- ❓ Ejemplos del libro por paso (Carlos, Fernanda, Lucía): Admin Uniline los carga; mientras tanto la tarjeta plegable no se muestra.
- Acceso por códigos, mentores y vencimiento (solo lectura) llegan en R4; en R1 cualquiera que se registre puede usar el cuaderno.
- Diego León (IA), guía de 30 días y PDF llegan en R6/R7.
