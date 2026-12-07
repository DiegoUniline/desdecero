# Decisiones

### D-001 · general · 2026-12-05
**Decisión:** La app la usan muchos emprendedores (alumnos), cada uno con su cuenta, y mentores que revisan su avance. Uniline administra.
**Origen:** P-001
**Consecuencias:** cada cuaderno pertenece a un alumno; los mentores necesitan permiso de lectura/comentario sobre alumnos que les correspondan; cerebro condicion multiempresa=si.

### D-002 · general · 2026-12-05
**Decisión:** Hay tres formas de usar la app: 1) una escuela la renta para sus maestros (mentores) y sus alumnos; 2) quien compra el libro la usa por su cuenta; 3) un mentor independiente (p. ej. Diego) compra licencias para sus mentoreados. Uniline administra la plataforma.
**Origen:** P-002 + aclaración del dueño
**Consecuencias:** una «cuenta» dueña de licencias (escuela, mentor o lector individual); el alumno ocupa una licencia; el mentor ve a los alumnos de su cuenta o de las licencias que compró. 🧭 Criterio: almacenes, lotes y listas de precios = no aplican (no hay inventario de productos).

### D-003 · licencias · 2026-12-05
**Decisión:** En v1 el acceso es por códigos de licencia. Uniline vende por fuera (transferencia, tienda, libro) y la app genera y canjea los códigos. Sin pasarela de pago en v1.
**Origen:** P-003
**Consecuencias:** tablas de lotes de licencias y códigos (cuenta dueña, vigencia, quién la canjeó). Cobro en línea queda ⏭️ para una rebanada posterior. CFDI: no se emite desde la app en v1 (Uniline factura por fuera) — 🟡 confirmar.

### D-004 · general · 2026-12-05
**Decisión:** Tecnología: app web responsiva en React + Supabase (Postgres con RLS).
**Origen:** P-004
**Consecuencias:** se usa en computadora y celular desde el navegador (C5 cubierto por diseño responsivo — 🧭 criterio). 🧭 Criterio: sucursales = no (los planteles de una escuela se manejan como grupos) y CFDI = no en v1 (Uniline factura por fuera, D-003).

### D-005 · usuarios · 2026-12-05
**Decisión:** Cuatro roles: Admin Uniline (plataforma), Admin de cuenta (escuela o mentor dueño de licencias), Mentor/maestro, Alumno/emprendedor (el lector independiente es alumno sin mentor).
**Origen:** P-005
**Consecuencias:** 🧭 Criterio CR-08: permisos configurables por rol (vista + acción) con valores iniciales, porque la app se renta y hay varios roles.

### D-006 · general · 2026-12-05
**Decisión:** Base fija aprobada completa: cuentas, usuarios, roles, usuarios_cuenta, permisos, configuracion, bitacora, archivos, notificaciones. Sin sucursales ni folios.
**Origen:** P-006
**Consecuencias:** Vuelta 0 cerrada; sigue Vuelta 1.

### D-007 · cuaderno · 2026-12-05
**Decisión:** El alumno ve los 12 pasos en orden sugerido con su avance, pero puede saltar y regresar libremente. Las listas «Sabes que terminaste cuando…» marcan avance, no bloquean.
**Origen:** P-007

### D-008 · cuaderno · 2026-12-05
**Decisión:** Un alumno puede tener varios proyectos; cada proyecto es un cuaderno con sus 12 pasos. Cambiar de idea no borra el anterior.
**Origen:** P-008
**Consecuencias:** todas las plantillas cuelgan de `proyectos` (no del alumno). Cuántos proyectos permite una licencia: ❓ se decide en el mundo de licencias.

### D-009 · mentoria · 2026-12-05
**Decisión:** El mentor ve el cuaderno de sus alumnos, deja comentarios por paso y marca cada paso como revisado. No edita las respuestas del alumno.
**Origen:** P-009
**Consecuencias:** tablas de comentarios y revisión por paso de proyecto; notificación al alumno cuando hay comentario (tabla notificaciones, D-006).

### D-010 · cuentas · 2026-12-05
**Decisión:** El admin de cuenta (escuela o mentor) arma grupos con uno o más mentores. Cada código de licencia va ligado a un grupo; al canjearlo, el alumno queda en ese grupo con sus mentores.
**Origen:** P-010
**Consecuencias:** tablas grupos y mentores_grupo; código de licencia con grupo_id. Lector individual: código sin grupo (sin mentor). 🟡 Cambiar a un alumno de grupo: por definir en el mundo de licencias/grupos.

### D-011 · licencias · 2026-12-05
**Decisión:** La vigencia se define al generar cada lote de códigos (p. ej. 6 o 12 meses). Al vencer, el alumno conserva su cuaderno en solo lectura; nunca se borra.
**Origen:** P-011
**Consecuencias:** lote de licencias con duración; licencia canjeada con fecha de vencimiento; permisos de escritura validados en BD contra la vigencia; aviso de «licencia por vencer» (notificaciones).

### D-012 · cuaderno · 2026-12-05
**Decisión:** Entran en v1: cálculos automáticos, resultado de Tres Sí, ejemplos del libro por plantilla, tablero semanal de KPI con semáforo y guardado automático (criterio).
**Origen:** P-013
**Consecuencias:** los cálculos se hacen en un solo lugar (BD/función), el front solo muestra; contenido de ejemplos del libro como catálogo del sistema.

### D-013 · extras · 2026-12-05
**Decisión:** Entran en v1: asistente de IA experto en el libro llamado «Diego León» (persona del autor, que es el dueño), guía de 30 días con registro diario, exportar cuaderno a PDF y tablero de avance del grupo.
**Origen:** P-014
**Consecuencias:** la IA se llama desde backend (Edge Function), nunca con llaves en el front; contexto = libro + respuestas del alumno. Proveedor de IA ❓ por decidir en su rebanada.

### D-014 · extras · 2026-12-05
**Decisión:** El asistente IA tiene cuota mensual de consultas por alumno, definida en cada lote de licencias.
**Origen:** P-015
**Consecuencias:** campo cuota_ia_mensual en lote; registro de consumo por alumno/mes validado en backend antes de llamar a la IA.

### D-015 · general · 2026-12-05
**Decisión:** Orden: primero el método completo (R1 pasos 1–5, R2 pasos 6–8, R3 pasos 9–12), después acceso, licencias y permisos (R4), mentoría (R5), IA (R6) y guía de 30 días/PDF (R7).
**Origen:** P-016 (el dueño eligió distinto a la recomendación)
**Consecuencias:** riesgo mitigado por criterio: el cuaderno pertenece al alumno desde R1 con login y RLS por dueño, así R4 se suma sin rehacer tablas del cuaderno.

### D-016 · diseño · 2026-12-05
**Decisión:** La app usa la identidad visual del libro: azul petróleo #1D4552, terracota #C24E1C, fondo crema; Montserrat (interfaz) y Lora (textos del libro), las fuentes del PDF.
**Origen:** P-017

### D-017 · diseño · 2026-12-05
**Decisión:** Sistema de diseño aprobado tal como está en sistema-diseno.md y sistema-diseno-muestra.html.
**Origen:** P-018
**Consecuencias:** Vuelta 2 cerrada; ninguna pantalla usa colores o tamaños fuera de los tokens.

### D-018 · cuaderno_ce · 2026-12-05
**Decisión:** El paso 1 («Tú, el emprendedor») es del alumno, uno solo y compartido por todos sus proyectos. Su prueba de Tres Sí lista sus ideas; de la idea elegida nace el proyecto (pasos 2–12).
**Origen:** P-019
**Consecuencias:** perfil del emprendedor (FODA, habilidades, pasión, recursos, pista) e ideas cuelgan del alumno; proyectos pueden nacer de una idea. Comentario del mentor en paso 1 se liga al alumno, no al proyecto (R5).

### D-019 · cuaderno_ce · 2026-12-05
**Decisión:** Un proyecto puede tener varios usuarios/grupos objetivo (1–2 elegidos). Cada dolor y cada entrevista se liga al usuario al que pertenece; cambiar de usuario no borra lo anterior.
**Origen:** P-020
**Consecuencias:** referencia a usuario objetivo en dolores y entrevistas; la vista filtra por usuario.

### D-020 · cuaderno_ce · 2026-12-05
**Decisión:** La meta de validación (paso 4, y paso 7 en R2) se edita libremente, sin congelarse ni guardar historial.
**Origen:** P-021 (el dueño eligió distinto a la recomendación)
**Consecuencias:** campo simple en el proyecto/paso; sin tabla de rondas.

### D-021 · cuaderno_ce · 2026-12-05
**Decisión:** perfiles_emprendedor con 13 campos del paso 1 (habilidades, para qué me buscan, pasión, FODA, horas, dinero arriesgable, gasto mínimo, meses de pista calculado, conclusión) + usuario_id único. 🧭 Criterio: tabla usuarios mínima (nombre, teléfono, foto; id = auth) por base fija D-006 y D-015. Ningún campo obligatorio: se guarda conforme avanza.
**Origen:** P-023

### D-022 · cuaderno_ce · 2026-12-05
**Decisión:** Tabla ideas (Tres Sí): idea, lo_se_hacer (sí/no), me_gusta (sí/no), alguien_lo_paga (sí/no/no sé), comentario, resultado calculado. Sin límite de ideas; la app recomienda tres. 🧭 El vínculo idea→proyecto va en proyectos.idea_id (evita referencia circular).
**Origen:** P-024

### D-023 · cuaderno_ce · 2026-12-05
**Decisión:** Tabla proyectos con 15 campos: usuario_id, idea_id, nombre, descripción; paso 4 (afirmaciones, meta_confirman, meta_entrevistas, guion, decisión); paso 5 (matriz de 4 acciones, amenazas, oportunidades). % de confirmación calculado en BD desde entrevistas.
**Origen:** P-025

### D-024 · cuaderno_ce · 2026-12-05
**Decisión:** Tabla usuarios_objetivo con 20 campos: grupo, quién usa/paga, 3 filtros sí/no, elegido y porqué, mapa de empatía (nombre, edad, lugar, situación, piensa/siente, ve/oye, dice/hace, frustra, quiere lograr, dónde encontrarlo, suposiciones).
**Origen:** P-026

### D-025 · cuaderno_ce · 2026-12-05
**Decisión:** Tabla dolores (10 campos): usuario objetivo, dolor, consecuencia, lo que ya intentó, cuánto le cuesta, frecuencia 1–5, intensidad 1–5, puntos calculado (≥16 se paga, <9 molestia), para_validar.
**Origen:** P-027

### D-026 · cuaderno_ce · 2026-12-05
**Decisión:** Tablas entrevistas (12 campos: fecha, entrevistado, es_conocido, última vez, costo, ha pagado, qué probó, frase textual, sorpresa, recomienda a) y entrevista_dolores (confirmó sí/no por dolor) para calcular «X de N confirmaron» por dolor contra la meta.
**Origen:** P-028

### D-027 · cuaderno_ce · 2026-12-05
**Decisión:** Tablas competidores (directa/indirecta/alternativa + ficha), criterios_comparacion (con «mi oferta») y calificaciones_competencia (bien/regular/mal).
**Origen:** P-029

### D-028 · cuaderno_ce · 2026-12-05
**Decisión:** Contenido del libro en tablas del sistema editables por Admin Uniline (pasos_metodo, ejemplos_paso, checklist_items, sin empresa) y avance del alumno (avance_pasos con estado sin_iniciar/en_progreso/terminado; avance_checklist). Revisión del mentor se agrega en R5.
**Origen:** P-030
**Consecuencias:** R.2 completo (16 tablas); todas aprobadas en el cerebro. ⚠️ R.8: quitar empresa_id automático de tablas de sistema y decidir empresa_id vs usuario_id en tablas del alumno (cuentas llegan en R4).

### D-029 · cuaderno_ce · 2026-12-05
**Decisión:** Aprobados procesos, permisos hasta R4 (alumno solo lo suyo; contenido del libro solo Admin Uniline) y los 13 «qué pasa si» de R1 con su lugar de garantía (rebanadas.md R.4).
**Origen:** P-032

### D-030 · cuaderno_ce · 2026-12-05
**Decisión:** Aprobadas las 8 pantallas de R1 (docs/bocetos/r1-cuaderno.html). 🧭 R.6: R1 no tiene avisos, reportes ni integraciones.
**Origen:** P-033

### D-031 · general · 2026-12-05
**Decisión:** El cuaderno es del alumno: lo conserva si cambia de escuela, vence su licencia o compra el libro. La escuela y el mentor lo ven mientras el alumno esté en su grupo.
**Origen:** P-034
**Consecuencias:** tablas del cuaderno y del contenido del libro SIN empresa_id (dueño = usuario_id); en R4, `cuenta_id` explícito en grupos, lotes y códigos; visibilidad del mentor por pertenencia al grupo. D-002 (se renta a escuelas) sigue igual: solo cambia dónde vive la columna de cuenta. Requiere reconstruir el cerebro (P-035).

### D-032 · diseño · 2026-12-05
**Decisión:** Cambia la colorimetría: libreta en blanco y negro carbón (papel #FAFAF8, tinta #141515) con menú tipo pizarrón (#1E1F20, letra gis #EDEDEA); sin colores; estados por forma (relleno / contorno / punteado) + texto; títulos en Lora cursiva. Tipografías del libro se conservan.
**Origen:** P-036, P-037 (cambia D-016 y los colores de D-017)
**Consecuencias:** actualizados sistema-diseno.md, sistema-diseno-muestra.html y bocetos/r1-cuaderno.html. Sin efecto en tablas.

### D-033 · general · 2026-12-05
**Decisión:** Cerebro reconstruido con multiempresa=no (sin empresa_id automático) mediante docs/scripts/reconstruir-cerebro.py, solo con comandos. Versión anterior en git (commit 20ab55c).
**Origen:** P-035 (CONFIRMO del dueño)
**Verificación:** 16 tablas con campos idénticos (comparación automática), todas aprobadas, `sql` con 0 empresa_id, sin pendientes. Nota: el gancho «multiempresa=no» en el cerebro significa «sin empresa_id por tabla»; la app SÍ se renta (D-002) y en R4 se agrega `cuenta_id` explícito.

### D-034 · cuaderno_ce · 2026-12-05
**Decisión:** APROBADO R1 (mundo cuaderno_ce, pasos 1–5). Mundo cerrado en el cerebro; doc en docs/cerebro/cuaderno_ce.md.
**Origen:** el dueño escribió «Aprobado R1»; 0 ⚠️ tras D-033.

### D-035 · cuaderno_ce · 2026-12-05
**Decisión:** R.8 cerrado. Migraciones `docs/migraciones/001_r1_cuaderno_ce.sql` (generada por el cerebro), `002_r1_reglas_rls.sql` (RLS por alumno, cálculos por trigger, CHECK, mismo-proyecto, alta automática, sin DELETE) y `003_r1_contenido_libro.sql` (12 pasos + 21 casillas de pasos 1–5).
**Evidencia:** `pruebas/r1/10_pruebas_r1.sql` sobre Postgres 16 local + stub de Supabase: 20/20 OK (`pruebas/r1/evidencia.txt`). Las pruebas encontraron 1 error real (trigger `validar_dueno_alumno` leía `new.idea_id` en otra tabla) y se corrigió.
**Límite:** no aplicadas a ningún Supabase remoto; requiere `CONFIRMO aplicar migraciones R1`. Ejemplos del libro (ejemplos_paso) ❓ pendientes.

### D-036 · diseño · 2026-12-05
**Decisión:** Paleta B · Limpia (estilo asistente moderno): blanco/gris #F7F7F8, texto y botón principal #0D0D0D redondeado, acento #0E7C66, estados con color suave + texto (verde/ámbar/rojo), letra Inter en toda la app. Reemplaza D-032 (B/N libreta) y la tipografía del libro.
**Origen:** P-038, el dueño eligió «B limpia».
**Afecta:** `docs/sistema-diseno.md`, `docs/sistema-diseno-muestra.html`, `docs/bocetos/r1-cuaderno.html` (recoloreados). Solo estilo; pantallas, campos y reglas sin cambio.

### D-037 · cuaderno_ce · 2026-12-05
**Decisión:** Plan de construcción R1 aprobado (OT-01…OT-12 + QA, `docs/plan-construccion.md`). Construye el DESARROLLADOR en sesión nueva, una orden a la vez, empezando por OT-01. OT-02 (aplicar migraciones a Supabase) sigue requiriendo `CONFIRMO aplicar migraciones R1`.
**Origen:** el dueño escribió «Apruebo el plan».

### D-038 · infraestructura · 2026-12-05
**Decisión:** Base de datos en el proyecto Supabase «Desdecero» (ref `aukpdnphbujecxvenvky`, us-east-2, Postgres 17). La app se desplegará en Cloudflare (Pages).
**Origen:** el dueño: «Desdecero así se llama el proyecto en Supabase y desplegaré en Cloudflare».
**Comprobado (solo lectura):** proyecto creado hoy, activo, 0 tablas en public, 0 migraciones.
**Pendiente:** aplicar migraciones 001–003 requiere `CONFIRMO aplicar migraciones R1`. Despliegue en Cloudflare se agrega al plan como OT-13.

### D-039 · cuaderno_ce · 2026-12-05
**Decisión:** OT-02 terminada. Migraciones 001–004 aplicadas en Supabase «Desdecero» tras `CONFIRMO aplicar migraciones R1`. 20/20 pruebas pasan en el servidor real; datos de prueba borrados.
**Hallazgos de la revisión de Supabase:** (1) funciones de trigger llamables por /rpc → corregido con 004 (solo quita permisos); (2) es_mi_proyecto/es_mi_avance llamables por alumnos → riesgo aceptado, las requiere RLS y no exponen datos ajenos; (3) 2 índices duplicados creados por 002 (sin impacto en datos, solo escritura algo más lenta) → propuesta 005 que los quita, requiere `CONFIRMO quitar indices duplicados`.
**Evidencia:** `pruebas/r1/evidencia-remoto.txt`.

### D-040 · acceso · 2026-12-05
**Decisión:** El alumno confirma su correo (enlace) antes de entrar. Antes de abrir a alumnos reales se conecta un servicio de correo propio (SMTP, p. ej. Resend) porque el correo incluido de Supabase envía muy pocos mensajes por hora.
**Origen:** P-039.

### D-041 · alcance · 2026-12-06
**Decisión:** R1 se construye primero solo para computadora (web de escritorio). La adaptación a celular (barra inferior, filas como tarjetas, formularios a pantalla completa) se hace después en una orden aparte (OT-M).
**Origen:** el dueño: «Ahorita haz todo solo web, no móvil, todo web; después haremos lo móvil».
**Afecta:** plan-construccion.md (OT-04 sin barra inferior; QA de celular pasa a OT-M).

### D-042 · proceso · 2026-12-06
**Decisión:** Las órdenes OT-04 a OT-12 de R1 se construyen de corrido (solo web, D-041), sin OK por orden; al final se muestran con capturas y pruebas. Se detiene solo ante decisiones de negocio o acciones que requieren CONFIRMO.
**Origen:** el dueño eligió «De corrido» (pregunta de avance, 2026-12-06).

### D-043 · contenido · 2026-12-06
**Decisión:** Dentro de la app va solo lo necesario para trabajar cada paso, literal del libro y con su página: la pregunta del paso, «Cómo se hace», la herramienta, «Tu ejercicio» y «Sabes que terminaste cuando…». Los casos (Carlos, Fernanda), errores comunes, tips y el texto para IA solo se citan con su página («ver p. 26»): el libro sigue siendo necesario. Se corrige la lectura de puntos de dolor según p. 41 (16 o más / menos de 9). **Corrección 2026-12-06:** la pregunta y la idea clave de los pasos 1–5 SÍ son literales (vienen de «En pocas palabras», p. 31/39/46/54/61; comprobado con script); el hallazgo anterior comparó contra la página equivocada. Solo se agrega su página.
**Origen:** el dueño eligió «A (solo instrucciones y páginas, el libro sigue siendo necesario)».
**Afecta:** pasos_metodo (contenido), pantallas de los pasos 1–5, lecturaDolor.

### D-044 · cuaderno_ce · 2026-12-06
**Decisión:** Las habilidades del Paso 1 pasan a ser una lista (técnicas y personales): se escribe, Enter, se agrega y se califica de 1 a 5 (misma escala que el libro usa en p. 41 y p. 57). La calificación es un agregado de la app, no del libro, y se rotula así. Tabla nueva `habilidades` (cerebro D-160…D-165), propuesta: espera aprobación del dueño y CONFIRMO para la migración. Lo ya escrito en los textos actuales se pasa a la lista sin borrar las columnas.
**Origen:** P-040.
**Afecta:** R1 (módulo cuaderno_ce reabierto), Paso 1, perfiles_emprendedor (habilidades_tecnicas/personales quedan como respaldo).

### D-045 · cuaderno_ce · 2026-12-06
**Decisión:** Migraciones 007 (tabla habilidades) y 008 (reglas: nivel 1–5, sin duplicados, RLS sin borrar, paso del texto viejo a la lista) aplicadas en Supabase Desdecero. Pruebas: 10/10 local, 7/7 remoto (alumnos temporales borrados). Las 2 habilidades ya escritas por el dueño pasaron a la lista; las columnas de texto quedan como respaldo.
**Origen:** «CONFIRMO aplicar migraciones habilidades».
**Evidencia:** pruebas/r1/evidencia-habilidades.txt.

### D-046 · cuaderno_ce · 2026-12-06
**Decisión:** Guía del libro aplicada en Supabase Desdecero.
- 009: páginas por paso y tabla `guia_pasos`.
- 010: reglas, auditoría y RLS (todos leen, solo Admin Uniline edita).
- 011: 92 renglones literales.

Comprobado en remoto:
- el contenido es idéntico al extraído y verificado (huella md5);
- 102/102 textos literales en su página;
- permisos 6/6.

OT-14 terminada: 22/22 comprobaciones en navegador.
**Origen:** «CONFIRMO aplicar migraciones guía».
**Evidencia:**
- pruebas/r1/ot-14/evidencia-bd.txt;
- pruebas/r1/ot-14/e2e/.

### D-047 · ux · 2026-12-06
**Decisión:** El texto escrito en tablas nunca se corta: las cajas crecen hacia abajo (Enter guarda, Mayús+Enter salta de renglón).
- **Paso 3:** cada dolor es un renglón plegable con sus tres detalles a lo ancho. Uno nuevo se abre solo; cerrado muestra «Detalles: N de 3».
- **Regla para pantallas futuras:** campos de texto libre en tabla usan `crece`. Si la fila tiene 3 o más textos largos, van en detalle plegable.

**Origen:** reporte del dueño con captura del Paso 3; eligió «Plegables» (sobre «siempre visibles» y «solo crecer en tabla»).
**Afecta:** ControlGuardado, Tres Sí, Pasos 2, 3 y 5 (OT-15); INC-002.

### D-048 · cuaderno_ce · 2026-12-06
**Decisión:** El FODA personal y «Pregúntale a tres personas» del Paso 1 pasan a filas.
- **Tablas** (cerebro D-189/D-190):
  - `foda_personal`: cuadrante, frase, me lo dijeron otros;
  - `respuestas_personas`: una por persona que nombra el libro (trabajó contigo / familiar / amigo).
- **Pantalla:** «Pasar a fortalezas» conecta ambas (p. 30: al menos una fortaleza vino de lo que te dijeron otros). Las 3 habilidades más fuertes se sugieren como fortalezas.
- **Lo ya escrito:**
  - el FODA pasa a frases;
  - el «para qué me buscan» anterior no se asigna a nadie: el alumno elige de quién es;
  - las columnas viejas quedan como respaldo.

**Origen:** «OK OT-16».
**Afecta:** Paso 1, migraciones 012–013 (pendientes de CONFIRMO).

### D-049 · cuaderno_ce · 2026-12-07
**Decisión:** Migraciones 012 (foda_personal, respuestas_personas) y 013 (reglas, auditoría, RLS sin borrar, paso del FODA escrito) aplicadas en Supabase Desdecero.
- **Pruebas:** 15/15 local, 8/8 remoto, 12/12 en navegador.
- **Datos migrados:** 0 frases (nadie tenía FODA escrito). El «para qué me buscan» del dueño queda como «Lo que tenías escrito».

OT-16 terminada.
**Origen:** «CONFIRMO aplicar migraciones FODA».
**Evidencia:**
- pruebas/r1/evidencia-foda-personas.txt;
- pruebas/r1/ot-16/.

### D-050 · ux · 2026-12-07
**Decisión (principio del dueño):** Todo debe ser medible y fácil, y ningún texto se pierde.
- **Medible:** lo que el libro pide contar («tres frases», «al menos diez», «tres evidencias») se captura por filas, con contador «N de M».
- **Fácil:** escribir y dar Enter para agregar; calificar con un clic donde aplique; conectar lo que ya se capturó (p. ej. «Pasar a fortalezas», el top 3 de habilidades).
- **Sin texto perdido:** ninguna caja corta ni esconde su contenido; crece hacia abajo.
- Aplica a toda pantalla nueva o revisada (amplía D-047).

**Origen:** el dueño, al revisar OT-16: «Así va hermoso… la idea que todo sea medible, fácil, no se pierda texto».

### D-051 · cuaderno_ce · 2026-12-07
**Decisión:** Se aplica D-050 a lo que faltaba (OT-17):
- **Todas las cajas de texto** crecen con su contenido.
- **Por filas, con contador «N de 3»:**
  - las tres evidencias de pasión (`evidencias_pasion`);
  - las tres amenazas y tres oportunidades (`amenazas_oportunidades`).
- **Afirmaciones de dolores:** se escriben una por cada dolor marcado para validar (`dolores.afirmacion`).

Lo escrito antes pasa a filas, salvo las afirmaciones, que no se reparten (se muestran como «Lo que tenías escrito»).
**Origen:** «Confirmo» del dueño a OT-17 con las cuatro partes.
**Afecta:** Pasos 1, 4 y 5; migraciones 014–015 (aplicadas tras «CONFIRMO aplicar migraciones OT-17»: 13/13 local, 9/9 remoto, 10/10 en navegador).


### D-052 · ux · 2026-12-07
**Decisión (regla universal del dueño):** aprovechar todo el espacio y que se distinga una cosa de otra.
- Contenido hasta 1600 px de ancho (antes 1160).
- Tres superficies: fondo de página gris (`--color-pagina` #F1F1F4) → tarjeta blanca → panel interior gris suave con borde. El menú lateral pasa a blanco.
- Cada subgrupo es un panel con título: habilidades técnicas / personales, cuadrantes del FODA, tres personas, listas contadas.
- Calificación 1–5 con botones numerados de 32 px (antes puntos de 14 px).
- Regla agregada a la skill `ux-ui-jerarquia-saas` para todos los proyectos.

**Origen:** «regla universal de skills: tienes que aprovechar todo el espacio y buscar la forma que se distinga una cosa sobre otra… los círculos son poquito difícil».
**Evidencia:** pruebas/r1/ot-17-19/ (e2e 10/10, capturas).

### D-053 · sitio · 2026-12-07
**Decisión:** páginas públicas indexables en la raíz y la app en `/app` (opción A del dueño).
- Páginas: `/` (qué es Desde Cero, diagrama de los Tres Sí, De CERO a GO), `/tres-si/`, `/de-cero-a-go/`, `/autor/`; cada una con título, descripción, canónica, datos estructurados; sitemap y robots (`/app/` no se indexa).
- Estilo lienzo (P-041): celdas separadas por líneas finas con la paleta aprobada (D-036). No se copia la identidad del libro de referencia.
- Autor: «Diego León, egresado de la carrera de Administración del Centro Universitario de la Costa Sur» (dicho por el dueño) + citas de la p. 151 y p. 5.
- Solo citas literales con página (D-043): 22/22 verificadas.
- Rutas viejas (`/entrar`, `/proyecto/…`) redirigen a `/app/…`; los correos que regresen a la raíz con código pasan a `/app/`.

**Origen:** «crea la landing page con el estilo de diseño como canvas… cada página por su cuenta para poder indexarla… quien es el creador…» y «landing opción A».
**Pendiente del dueño:** en Supabase › Authentication › URL Configuration, agregar `https://desdecero.diego-leon.workers.dev/app/**` a Redirect URLs (mientras tanto el reenvío desde la raíz lo cubre).
**Evidencia:** pruebas/r1/ot-18/.

### D-054 · acceso · 2026-12-07
**Decisión:** pantallas de acceso con tarjeta de dos paneles sobre el verde de la marca (referencia del dueño adaptada a Desde Cero): a la izquierda saludo, frase del libro y diagrama de los Tres Sí; a la derecha la marca y el formulario. Todas las contraseñas tienen «ojito» para mostrar/ocultar; los campos obligatorios llevan asterisco. «Olvidé mi contraseña» va bajo el botón. En teléfono se apila y se oculta la ilustración.
**Origen:** «al login ya hazle su super diseño, ponle el ojito en contraseñas… algo así como este estilo pero de Desde Cero».
**Evidencia:** pruebas/r1/ot-20/ (4/4 capturas, ojito probado), prueba unitaria del campo de contraseña.

### D-055 · cuaderno_r · 2026-12-07
**Decisión:** el producto mínimo del paso 7 es la prueba 1 de la bitácora del paso 8. Una sola lista de pruebas por proyecto: cada vuelta nueva copia la anterior y cambia una sola pieza (usuario, dolor, solución, precio o forma de pago, canal), con su propia meta, resultado y decisión.
**Origen:** P-042 → «A · Una sola lista». Libro p. 84 (bitácora con «1 · Producto mínimo original») y p. 86 (caso de Fernanda).

### D-056 · cuaderno_r · 2026-12-07
**Decisión:** la matriz de cuatro acciones es una sola por proyecto (`proyectos.accion_*`, sin migrar datos) y se muestra en el paso 5 y en el paso 6 con las preguntas literales de la p. 64 («Eliminar · ¿Qué da por hecho la competencia que al usuario no le importa o le molesta?», etc.). Corrige las preguntas no literales del paso 5 (D-043) → OT-21.
**Origen:** P-043 → «A · Una sola, en ambos».

### D-057 · cuaderno_r · 2026-12-07
**Decisión:** los resultados de cada prueba se capturan con una fila por persona a la que se le ofreció (nombre, fecha, resultado: pagó o apartó / lo pensará / no, monto, objeción, qué dijo, siguiente contacto). Ofrecimientos y compromisos se cuentan solos y se comparan con la meta; la lista de seguimiento sale de ahí.
**Origen:** «A · Una fila por persona». Libro pp. 77–78.

### D-058 · proceso · 2026-12-07
**Decisión:** todo en español, incluidas las preguntas con opciones. En las de selección múltiple se pregunta en positivo («¿Cuáles apruebas?») y la primera opción es «Elegir todo».
**Origen:** el dueño: «siempre haz todo en español y en todo agrega una opción que diga elegir todo».
**Afecta:** CLAUDE.md (candados).

### D-059 · cuaderno_r · 2026-12-07
**Decisión:** tablas de R2 aprobadas (cerebro D-202…D-261: cruces_dolor_habilidad, propuestas_valor, no_hare, pruebas, prueba_dolores, prueba_alcance, ofrecimientos, proyectos.limite_vueltas) y sus 11 reglas (docs/bocetos/r2-mundo-propuesto.md, grupos A, B y C).
**Origen:** «Elegir todo» en tablas y en reglas.

### D-060 · cuaderno_r · 2026-12-07
**Decisión:** pantallas de R2 aprobadas (pasos 6, 7 y 8; docs/bocetos/r2-mundo-propuesto.md, sección R.5). Avisos de R2 solo dentro de la app (objeción repetida, límite de vueltas, fecha de la meta); sin correos ni notificaciones externas.
**Origen:** «Elegir todo» en pantallas.

### D-061 · cuaderno_r · 2026-12-07
**Decisión:** APROBADO R2. Módulo cerrado en el cerebro (D-262), migraciones 016 (tablas) y 017 (reglas: precio > 0, meta antes del primer ofrecimiento y congelada después, 1–2 dolores del mismo proyecto, vueltas consecutivas solo tras decisión distinta de «detenerte», sin duplicados, auditoría, RLS sin borrar) y plan de construcción OT-21…OT-26.
🧭 Criterio: el primer ofrecimiento también exige precio de prueba — porque se ofrece «a un precio» (p. 72) y sin precio no hay compromiso que medir.
**Origen:** el dueño: «APROBADO R2».
**Evidencia:** `pruebas/r2/evidencia-resuelve.txt` (36/36 en BD local nueva).

### D-062 · cuaderno_r · 2026-12-07
**Decisión:** 016 y 017 aplicadas en Supabase (OT-22 terminada). Riesgo aceptado: `es_mi_dolor` y `es_mi_prueba` quedan ejecutables por alumnos con sesión (igual que `es_mi_proyecto`, 004): las usan las políticas RLS y solo responden por ids propios.
**Origen:** «CONFIRMO aplicar migraciones R2».
**Evidencia:** `pruebas/r2/evidencia-resuelve.txt` (36/36 local y 36/36 remoto, sin datos residuales).

### D-063 · ux · 2026-12-07
**Decisión:** una cosa por pantalla: cada paso se divide en pestañas numeradas en el orden del libro, con avance y ✓ por pestaña, botón «Siguiente» y la pestaña guardada en la dirección. La lista de cierre va solo en la última. Se aplicó primero al paso 1 (OT-27); los pasos 2–5 y 6–8 seguirán el mismo patrón si el dueño lo aprueba al verlo.
**Origen:** el dueño (guía de Apple: una tarea principal por pantalla) → «dale, primero el paso 1».
**Evidencia:** `docs/ordenes/OT-27.md`.

### D-064 · ux · 2026-12-07
**Decisión:** pestañas (D-063) en los pasos 2–5 (OT-28): paso 3 con una pestaña por grupo, el elegido primero. Los pasos 6–8 nacen con este patrón.
**Origen:** «sí, aplícalo a los pasos 2 a 5».
**Evidencia:** `docs/ordenes/OT-28.md`.

### D-065 · cuaderno_r · 2026-12-07
**Decisión:** paso 6 construido (OT-23). 🧭 En el cruce dolor–habilidad se listan los dolores marcados para validar con su estado del paso 4 («Confirmado / Sin confirmar»), no solo los confirmados, para no bloquear a quien aún no termina el paso 4.
**Origen:** «sí, súbelo a main y sigue con OT-23».
**Evidencia:** `docs/ordenes/OT-23.md`.

### D-066 · cuaderno_r · 2026-12-07
**Decisión:** paso 7 construido (OT-24) en 6 pestañas. 🧭 «Resultado» va después de «A quién se lo ofreciste» (orden del libro: ofrecer y luego comparar); para la meta cuentan los compromisos hasta su fecha; «Otra» no cuenta como objeción repetida. Se corrigió la traducción de errores para que las reglas de R2 se muestren tal cual.
**Origen:** «sí, súbelo a main y sigue con OT-24».
**Evidencia:** `docs/ordenes/OT-24.md`.

### D-067 · cuaderno_r · 2026-12-07
**Decisión:** paso 8 construido (OT-25) en 3 pestañas. 🧭 Decisión sugerida por números (alcanzada → seguir; no alcanzada → cambiar de rumbo; en el límite sin compromisos → detenerte; sin fecha cumplida → ninguna); también se abre vuelta tras «seguir». ⚠️ Riesgo aceptado: la copia de la vuelta no es atómica (aviso si falla).
**Origen:** «sí, súbelo a main y sigue con OT-25».
**Evidencia:** `docs/ordenes/OT-25.md`.
