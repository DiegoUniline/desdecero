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

# Plan de construcción — R2 (cuaderno_r, pasos 6–8: Resuelve)
Estado: ✅ APROBADO (D-061) · 2026-12-07
Base: D-055…D-060, tablas y reglas en `docs/cerebro/cuaderno_r.md` y `docs/bocetos/r2-mundo-propuesto.md` (R.4 reglas, R.5 pantallas).
BD: `docs/migraciones/016_r2_resuelve.sql` (tablas, del cerebro) + `017_r2_reglas_resuelve.sql` (reglas y RLS) · probadas en local 36/36 (`pruebas/r2/evidencia-resuelve.txt`).
Regla: cada orden se construye, se prueba y se muestra antes de pasar a la siguiente. Mismo marco, guía del libro y estilo de R1 (D-052).

| OT | Qué se construye | Cómo se comprueba | Depende de |
|---|---|---|---|
| OT-21 ✅ | Paso 5: las cuatro acciones con las preguntas literales de la p. 64 (matriz única, D-056); componente reutilizable para el paso 6 | Verificador de literales contra el PDF; unitarias; e2e paso 5 | — |
| OT-22 ✅ | Supabase: aplicar 016–017 | Repetir las 36 pruebas en transacción con rollback; asesor de seguridad sin avisos nuevos | ⚠️ `CONFIRMO aplicar migraciones R2` |
| OT-23 ✅ | Paso 6 · Solucionador (en pestañas, D-063): cruces dolor–habilidad (contador «N de M»), las cuatro acciones, propuesta de valor con frase que se arma sola y casilla de 5 segundos, la solución en 3 paneles, «lo que NO vas a hacer» | e2e + capturas 1280 px sin texto cortado | OT-21, OT-22 |
| OT-24 ✅ | Paso 7 · Producto mínimo (en pestañas, D-063): tipo (5 tarjetas), 1–2 dolores, incluye/no incluye, precio y meta con candado «Meta escrita el …», marcador contra la meta, una fila por persona, «Próximos contactos» y aviso de objeción repetida | e2e: meta antes del primer ofrecimiento, candado, conteos; capturas | OT-22 |
| OT-25 ✅ | Paso 8 · Reingeniería (en pestañas, D-063): bitácora de vueltas, tres decisiones con la sugerida marcada, nueva vuelta (una pieza + porqué, copia lo demás), «Vuelta N de 3» y aviso de límite; «detenerte» lleva al paso 2 o 3 sin borrar | e2e del ciclo completo (vuelta 1 → decisión → vuelta 2 → detenerte) | OT-24 |
| OT-26 | Guía del libro y checklist de los pasos 6–8 (texto literal con página) | Verificador de literales; ⚠️ CONFIRMO para cargar el contenido | OT-22 |
| QA | e2e de R2 contra Supabase y capturas | Evidencia en `pruebas/r2/` | Todo |
