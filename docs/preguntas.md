# Preguntas

### P-001 · general · ALTA · RESPONDIDA
**Contexto:** el libro está pensado para una persona; Uniline tiene +3,200 alumnos.
**Pregunta:** ¿Quién usa la app: cada lector/alumno con su propia cuenta, solo tú, o alumnos más mentores que revisan?
**Opciones:** A) Muchos emprendedores, cada uno con su cuenta (y tú como administrador) B) Solo uso personal C) Alumnos + mentores/grupos que revisan su avance
**Recomendación:** A — la condición multiempresa define toda la estructura de datos.
**Impacto en datos:** usuario/proyecto dueño de cada plantilla; RLS por usuario; tabla de grupos/mentores si C.
**Respuesta:** C) Alumnos + mentores/grupos que revisan su avance (2026-12-05). Aclaración del dueño: "Una escuela la renta para sus maestros, o el que compra el libro lo usa, o yo como mentor puedo comprar licencias para mis mentoreados". → D-002

### P-002 · general · ALTA · RESPONDIDA
**Contexto:** P-001 = alumnos + mentores. Falta saber cómo se agrupan.
**Pregunta:** ¿Cómo se organiza la relación mentor–alumno?
**Opciones:** A) Grupos/talleres (cohortes) con uno o más mentores B) Cada alumno elige o tiene asignado un mentor individual C) Organizaciones (escuelas/incubadoras) que rentan la app con sus propios mentores y alumnos
**Recomendación:** A — encaja con el origen del método (taller) y permite revisar a todo el grupo.
**Impacto en datos:** tablas grupos y miembros con rol; si C, capa de organización (empresa_id) arriba de los grupos.
**Respuesta (textual):** "para rentar a escuelas, para que lo use el que compra el libro, para que sea un mentor, es para todo" (2026-12-05). Aclaración del dueño: "Una escuela la renta para sus maestros, o el que compra el libro lo usa, o yo como mentor puedo comprar licencias para mis mentoreados". → D-002

### P-003 · licencias · ALTA · RESPONDIDA
**Contexto:** D-002: tres tipos de cliente que obtienen acceso (escuela, lector del libro, mentor que compra licencias).
**Pregunta:** ¿Cómo obtiene acceso cada uno en la primera versión?
**Opciones:** A) Paga dentro de la app con tarjeta (suscripción o paquete de licencias) B) Uniline vende por fuera y la app solo genera y canjea códigos de licencia C) Mixto: el libro trae un código; escuelas y mentores pagan en la app
**Recomendación:** B — v1 sin pasarela de pago; el cobro en línea puede ser una rebanada posterior.
**Impacto en datos:** tablas licencias/códigos; si A o C, integración con pasarela, pagos y suscripciones (y posible CFDI).
**Respuesta:** B) Códigos de licencia; Uniline vende por fuera (2026-12-05) → D-003

### P-004 · general · ALTA · RESPONDIDA
**Contexto:** gancho C6. El método Uniline exige preguntar la tecnología.
**Pregunta:** ¿Con qué tecnología se construye?
**Opciones:** A) App web (React) + Supabase B) AppSheet + Google Sheets C) Otra
**Recomendación:** A — muchos usuarios de distintas escuelas, cálculos, semáforos, licencias y seguridad por cuenta; AppSheet cobra por usuario y escala mal a miles de alumnos.
**Impacto en datos:** Postgres con RLS por cuenta vs hojas de cálculo.
**Respuesta:** A) Web React + Supabase (2026-12-05) → D-004

### P-005 · usuarios · ALTA · RESPONDIDA
**Contexto:** gancho C2. Propuesta de roles derivada de D-001..D-003.
**Pregunta:** ¿Cuáles de estos roles quitas o cambias? (Admin Uniline, Admin de cuenta, Mentor/maestro, Alumno/emprendedor)
**Recomendación:** dejar los cuatro.
**Impacto en datos:** tabla de miembros de cuenta con rol; permisos RLS.
**Respuesta:** se quedan los cuatro (2026-12-05) → D-005

### P-006 · general · ALTA · RESPONDIDA
**Contexto:** paso 0.4. Base fija de criterio-uniline adaptada a D-001..D-005 (ver 00-mapa.md).
**Pregunta:** ¿Cuáles tablas de la base fija quitas?
**Recomendación:** dejarlas todas.
**Respuesta:** se queda todo (2026-12-05) → D-006

### P-007 · cuaderno · ALTA · RESPONDIDA
**Contexto:** Vuelta 1 · 1.1 «Cuéntame cómo trabajas». Primer proceso: el alumno recorriendo el método.
**Pregunta:** Cuando un alumno trabaja el método hoy (taller o libro), ¿lo hace en orden estricto (no pasa al paso 2 sin terminar el 1) o puede saltar y volver?
**Opciones:** A) Orden con candado: se desbloquea al cumplir el checklist B) Orden sugerido, puede saltar C) El mentor desbloquea los pasos
**Recomendación:** B con avance visible — el libro permite regresar (paso 4 → volver al 3; paso 8 vueltas).
**Respuesta:** A) Orden sugerido, libre (2026-12-05) → D-007

### P-008 · cuaderno · ALTA · RESPONDIDA
**Contexto:** 1.1. El libro hace la prueba de Tres Sí con hasta tres ideas y permite cambiar de rumbo (paso 8).
**Pregunta:** ¿Un alumno puede tener varios cuadernos (uno por idea de negocio) o solo uno?
**Opciones:** A) Varios proyectos, cada uno con sus 12 pasos B) Un solo cuaderno por alumno
**Recomendación:** A — si en el paso 8 decide detenerse, empieza otra idea sin borrar la anterior.
**Respuesta:** A) Varios proyectos (2026-12-05) → D-008

### P-009 · mentoria · ALTA · RESPONDIDA
**Contexto:** 1.1, proceso del mentor.
**Pregunta:** ¿Qué hace el mentor sobre el cuaderno del alumno?
**Opciones:** A) Ve y deja comentarios por paso; solo el alumno edita B) Además puede editar las respuestas del alumno C) Comenta y además marca cada paso como «revisado/aprobado»
**Recomendación:** C — comentar sin tocar lo del alumno, y que el alumno vea qué pasos ya revisó su mentor.
**Respuesta:** C) Comenta y marca revisado (2026-12-05) → D-009

### P-010 · cuentas · ALTA · RESPONDIDA
**Contexto:** 1.1, proceso de la escuela/mentor que compra licencias. Falta cómo queda un alumno ligado a su mentor.
**Pregunta:** ¿Cómo queda un alumno con su mentor?
**Opciones:** A) El admin de cuenta arma grupos con su(s) mentor(es); el código que canjea el alumno ya lo mete a ese grupo B) El admin asigna a mano a cada alumno con un mentor después de que canjea C) El alumno invita a su mentor por correo
**Recomendación:** A — el alumno no hace nada extra y la escuela organiza por generación/taller.
**Respuesta:** A) Grupo en el código (2026-12-05) → D-010

### P-011 · licencias · ALTA · RESPONDIDA
**Contexto:** 1.1, proceso Admin Uniline (generar códigos). Define qué pasa con el cuaderno al vencer.
**Pregunta:** ¿La licencia vence?
**Opciones:** A) Vigencia definida al generar cada lote de códigos (p. ej. 6 o 12 meses); al vencer el alumno conserva sus datos en solo lectura B) De por vida C) Lector del libro de por vida; escuelas y mentores con vigencia
**Recomendación:** A — sirve para rentar a escuelas por ciclo y nunca se borra lo que escribió el alumno.
**Respuesta:** A) Vigencia por lote (2026-12-05) → D-011

### P-012 · general · ALTA · RESPONDIDA
**Contexto:** cierre de 1.1. Procesos registrados: recorrer el método (alumno), mentoría, organizar escuela/mentoría, generar licencias (Admin Uniline).
**Pregunta:** ¿Estos cuatro procesos cubren toda la operación o falta alguno?
**Respuesta:** están completos (2026-12-05). 1.1 cerrado.

### P-013 · cuaderno · ALTA · RESPONDIDA
**Contexto:** 1.2, grupo Cuaderno: funciones 💡 de funciones.md.
**Pregunta:** ¿Cuáles quitas o mandas para después? (sin marcar = entran en v1)
**Respuesta:** se queda todo (2026-12-05) → D-012

### P-014 · extras · ALTA · RESPONDIDA
**Contexto:** 1.2, grupo Extras + tablero de grupo.
**Pregunta:** ¿Cuáles quitas o mandas para después? (IA, guía 30 días, PDF, tablero de grupo)
**Respuesta:** "se queda todo; el agente de IA es experto en el libro y se llama Diego León" (2026-12-05) → D-013

### P-015 · extras · ALTA · RESPONDIDA
**Contexto:** la IA cuesta por uso; con miles de alumnos el costo crece sin control.
**Pregunta:** ¿Cómo se limita el uso del asistente «Diego León»?
**Opciones:** A) Límite de consultas por alumno al mes, configurable por lote de licencias B) Sin límite C) Solo para algunos lotes (el admin decide si el lote incluye IA)
**Recomendación:** A — controla el costo y permite vender lotes con más o menos consultas.
**Impacto en datos:** campo de cuota en lote de licencias; registro de consumo por alumno.
**Respuesta:** A) Cuota mensual por lote (2026-12-05) → D-014. 1.2 cerrado.

### P-016 · general · ALTA · RESPONDIDA
**Contexto:** 1.3. Propuesta de 7 mundos en rebanadas.md.
**Pregunta:** ¿Apruebas ese orden o empezamos por el cuaderno?
**Opciones:** A) Orden propuesto (R1 acceso y licencias) B) Primero el cuaderno con registro simple y licencias después
**Recomendación:** A — todo cuelga de cuenta/usuario/licencia; hacerlo después obliga a rehacer seguridad.
**Respuesta:** "primero el método completo, luego permisos" (2026-12-05) → D-015. 1.3 cerrado.

### P-017 · diseño · MEDIA · RESPONDIDA
**Contexto:** Vuelta 2 · 2.3 sistema de diseño. La portada del libro usa azul petróleo, naranja terracota y crema.
**Pregunta:** ¿La app usa la identidad visual del libro?
**Opciones:** A) Sí, colores y tipografía del libro B) Colores de Uniline C) Otra
**Recomendación:** A — continuidad entre libro y app.
**Respuesta:** A) Identidad del libro (2026-12-05) → D-016

### P-018 · diseño · MEDIA · RESPONDIDA
**Contexto:** 2.3. sistema-diseno.md + vista previa sistema-diseno-muestra.html.
**Pregunta:** ¿Qué cambias del sistema de diseño (colores, tipografía, mapa de pasos, plantillas)? Sin cambios = aprobado.
**Respuesta:** me quedo con todo (2026-12-05) → D-017

### P-019 · cuaderno_ce · ALTA · RESPONDIDA
**Contexto:** R1 · R.1 impacto. El paso 1 trata de la persona (FODA, pasión, horas, dinero, pista) y compara hasta 3 ideas con los Tres Sí; los pasos 2–12 tratan de una idea. Con varios proyectos (D-008) importa dónde vive el paso 1.
**Pregunta:** ¿El paso 1 es del alumno (uno solo, lo reutilizan todos sus proyectos) o de cada proyecto?
**Opciones:** A) Del alumno: un solo «Tú, el emprendedor»; la prueba de Tres Sí lista sus ideas y de la elegida nace el proyecto B) Cada proyecto repite su propio paso 1
**Recomendación:** A — no reescribe su FODA en cada idea, y el flujo del libro (de 3 ideas eliges tu Punto Cero) queda natural.
**Impacto en datos:** perfil emprendedor + ideas por alumno vs. todo colgando de proyectos.
**Respuesta:** A) Del alumno (2026-12-05) → D-018

### P-020 · cuaderno_ce · ALTA · RESPONDIDA
**Contexto:** R1 · R.1. El paso 2 permite elegir «uno o dos grupos» y el paso 4 puede mandar de regreso al paso 2 con otro usuario. Dolores (paso 3) y entrevistas (paso 4) dependen del usuario.
**Pregunta:** ¿Los dolores y las entrevistas se ligan al usuario (grupo) al que pertenecen?
**Opciones:** A) Sí: cada dolor y entrevista dice de qué usuario es; si cambia de usuario, lo anterior queda guardado y se ve por separado B) No: un solo usuario por proyecto y todo se mezcla
**Recomendación:** A — el libro permite dos grupos y regresar al paso 2 sin perder lo ya investigado.
**Impacto en datos:** usuario_objetivo_id en dolores y entrevistas.
**Respuesta:** A) Sí, ligados (2026-12-05) → D-019

### P-021 · cuaderno_ce · ALTA · RESPONDIDA
**Contexto:** R1 · R.1. El libro insiste: la meta de validación se escribe ANTES de la primera entrevista (paso 4) y antes de ofrecer el PMV (paso 7, R2), para no acomodarla al resultado.
**Pregunta:** ¿La app congela la meta de validación cuando se registra la primera entrevista?
**Opciones:** A) Sí: queda congelada con su fecha; para cambiarla se abre una ronda nueva y la anterior queda en el historial B) Se puede editar siempre, pero queda registrada la fecha y el valor original C) Libre, sin control
**Recomendación:** A — hace cumplir la regla del método sin perder la historia.
**Impacto en datos:** rondas de validación con meta, fecha y estado; entrevistas ligadas a su ronda.
**Respuesta:** C) Libre (2026-12-05) → D-020

### P-022 · cuaderno_ce · ALTA · RESPONDIDA
**Contexto:** cierre de R1 · R.1. Resumen de impacto en rebanadas.md.
**Pregunta:** ¿Confirmas el impacto de R1 para pasar a definir tablas y campos?
**Respuesta:** Confirmo (2026-12-05). R.1 cerrado → R.2.

### P-023 · cuaderno_ce · ALTA · RESPONDIDA
**Contexto:** R1 · R.2. Tabla perfiles_emprendedor (paso 1), campos 💡 tomados del libro (Anexo A y «Tu ejercicio» paso 1).
**Pregunta:** ¿Cuáles campos quitas o cambias? ¿Agregas alguno?
**Respuesta:** Apruebo los 13 (2026-12-05) → D-021

### P-024 · cuaderno_ce · ALTA · RESPONDIDA
**Contexto:** R.2 tabla ideas (Tres Sí), 8 campos 💡 del libro p.~42 + propuesta de no limitar a 3 ideas.
**Pregunta:** ¿Cuáles quitas o cambias?
**Respuesta:** Apruebo todo, sin límite de ideas (2026-12-05) → D-022. (En el cerebro el porqué de `ideas` dice «P-025» por error de dedo: es P-024.)

### P-025 · cuaderno_ce · ALTA · RESPONDIDA
**Contexto:** R.2 tabla proyectos (pasos 2–12 cuelgan de aquí), con los campos de un solo valor de los pasos 4 y 5.
**Pregunta:** ¿Cuáles campos quitas o cambias?
**Respuesta:** Apruebo los 15 (2026-12-05) → D-023

### P-026 · cuaderno_ce · ALTA · RESPONDIDA
**Contexto:** R.2 tabla usuarios_objetivo (paso 2: grupos, filtros, mapa de empatía), 20 campos.
**Respuesta:** Apruebo los 20 (2026-12-05) → D-024

### P-027 · cuaderno_ce · ALTA · RESPONDIDA
**Contexto:** R.2 tabla dolores (paso 3). El dueño contestó «Apruebo los 10» después de un reinicio de sesión SIN haber visto la tabla: se le muestra y se reconfirma.
**Pregunta:** ¿Cuáles campos de dolores quitas o cambias?
**Respuesta:** Apruebo los 10, ya viendo la tabla (2026-12-05) → D-025

### P-028 · cuaderno_ce · ALTA · RESPONDIDA
**Contexto:** R.2 entrevistas (12 campos) + entrevista_dolores (3).
**Respuesta:** Apruebo ambas (2026-12-05) → D-026

### P-029 · cuaderno_ce · ALTA · RESPONDIDA
**Contexto:** R.2 competidores (10), criterios_comparacion (3), calificaciones_competencia (3, bien/regular/mal).
**Respuesta:** Apruebo las tres (2026-12-05) → D-027

### P-030 · cuaderno_ce · ALTA · RESPONDIDA
**Contexto:** R.2 tablas de contenido del libro (pasos_metodo, ejemplos_paso, checklist_items — catálogo del sistema) y avance (avance_pasos, avance_checklist).
**Respuesta:** Apruebo las 5 (2026-12-05) → D-028

### P-031 · cuaderno_ce · BAJA · RESPONDIDA
**Contexto:** R.3. 16 tablas aprobadas sin plantilla en la biblioteca del cerebro.
**Pregunta:** ¿Se guardan en la biblioteca para que futuros proyectos (otros métodos o libros) las propongan igual?
**Opciones:** A) Sí, todas B) No
**Recomendación:** A — son reutilizables para otro método o taller de Uniline.
**Respuesta:** A) Sí, todas (2026-12-05) → 16 plantillas en .claude/cerebro/biblioteca/entidades. R.3 cerrado.

### P-032 · cuaderno_ce · ALTA · RESPONDIDA
**Contexto:** R1 · R.4. Procesos, permisos y 13 casos «qué pasa si» en rebanadas.md.
**Pregunta:** ¿Cuáles casos cambias?
**Respuesta:** Apruebo los 13 (2026-12-05) → D-029. R.4 cerrado.

### P-033 · cuaderno_ce · ALTA · RESPONDIDA
**Contexto:** R1 · R.5. 8 bocetos en docs/bocetos/r1-cuaderno.html.
**Pregunta:** ¿Qué cambias de las pantallas?
**Respuesta:** Apruebo las 8 (2026-12-05) → D-030. R.5 cerrado. R.6: 🧭 sin avisos ni integraciones en R1 (avisos en R5, IA en R6).

### P-034 · cuaderno_ce · ALTA · RESPONDIDA
**Contexto:** R.7 exige 0 ⚠️. ⚠️ El cerebro, con multiempresa=si, pone `empresa_id NOT NULL` (la cuenta/escuela) en TODAS las tablas, incluido el cuaderno del alumno y el contenido del libro. Eso amarra el cuaderno a la escuela, choca con D-015 (cuentas llegan en R4) y con D-011 (el alumno conserva su trabajo).
**Pregunta:** ¿De quién es el cuaderno: del alumno o de la escuela/cuenta que pagó la licencia?
**Opciones:** A) Del alumno: lo conserva si cambia de escuela, se le vence la licencia o compra el libro; la escuela y el mentor lo ven mientras esté en su grupo B) De la escuela: queda dentro de la cuenta que pagó; si el alumno se va, empieza de cero
**Recomendación:** A — es su trabajo personal y encaja con D-011 y D-015.
**Impacto en datos:** A → tablas del cuaderno sin empresa_id (dueño usuario_id), cerebro `multiempresa=no` y `cuenta_id` explícito en las tablas de R4 (grupos, lotes, códigos). B → crear desde R1 la cuenta y empresa_id en todo.
**Respuesta:** A) Del alumno (2026-12-05) → D-031

### P-035 · cuaderno_ce · ALTA · RESPONDIDA
**Contexto:** el cerebro rechaza cambiar `multiempresa` con tablas creadas (⛔ contradicción, sin opción de forzar). Ruta solo con comandos: reconstruir el cerebro con multiempresa=no repitiendo los mismos 16 tablas y campos (script docs/scripts/reconstruir-cerebro.py). Ensayo en scratchpad: 16 tablas, campos idénticos, todas aprobadas, 0 empresa_id. Reemplazar docs/cerebro.json es sobrescribir un archivo → requiere `CONFIRMO reconstruir cerebro`.
**Respuesta:** CONFIRMO reconstruir cerebro (2026-12-05) → D-033

### P-036 · diseño · MEDIA · RESPONDIDA
**Contexto:** el dueño pide cambiar la colorimetría aprobada (D-016/D-017) por algo «muy sobrio tipo libreta, pizarrón, gis» y un mockup antes de seguir. Mockup con 2 variantes en docs/bocetos/paleta-pizarron.html (contraste medido ≥4.5:1 en texto).
**Pregunta:** ¿Qué variante queda? A) Pizarrón + toque terracota B) Pizarrón monocromo + verde pizarra C) Ajustar
**Afecta si cambia:** sistema-diseno.md (tokens), sistema-diseno-muestra.html, bocetos/r1-cuaderno.html. No afecta tablas ni la reconstrucción del cerebro (P-035).
**Respuesta:** «La quiero en blanco y negro carbón o gris pizarrón, o sea algo muy diferente a lo típico» (2026-12-05). Ninguna de A/B → nuevo mockup P-037.

### P-037 · diseño · MEDIA · RESPONDIDA
**Contexto:** mockup monocromo sin colores en docs/bocetos/paleta-bn.html; estados por forma (relleno/contorno/punteado) + texto; contraste medido ≥6.4:1.
**Pregunta:** ¿Variante 1 (libreta B/N con menú pizarrón) o 2 (todo pizarrón)?
**Respuesta:** 1) Libreta B/N (2026-12-05) → D-032

### P-038 · diseño · 2026-12-05 · ✅ RESPONDIDA: «B limpia» → D-036
El dueño: «el mock sigue feo, no es literal blanco y negro; quiero colores limpios tipo ChatGPT / Claude, pero no libro literal». Mockup `docs/bocetos/paleta-limpia.html` con 2 variantes: A Cálida (crema + terracota #AE5534, títulos con serifa suave) · B Limpia (blanco + gris, botón negro redondo, acento verde azulado #0E7C66). Estados vuelven a color suave + texto. Contraste AA medido (≥5:1). Si se elige, reemplaza D-032.

### P-039 · acceso · 2026-12-05 · ✅ RESPONDIDA: «Sí, confirmar correo» → D-040
¿El alumno debe confirmar su correo (clic en un enlace) antes de entrar? Opciones: A) Sí (recomendado: evita cuentas con correos falsos o ajenos) · B) No, entra directo. Nota: el correo gratuito de Supabase envía muy pocos mensajes por hora; para operar con alumnos reales se necesita un servicio de correo propio (p. ej. Resend) — se configura antes de lanzar.

### P-040 · cuaderno_ce · 2026-12-06 · ✅ RESPONDIDA: «1 a 5» → D-044
El dueño: «Habilidades técnicas… mejor escribir una, dar Enter y se agregue, y luego calificarlas; que sea fácil e intuitivo y que casi todo salga con números (estás muy hábil en esto, tienes 100)». Hoy las habilidades son un texto libre en el perfil. Cambiarlo es una tabla nueva (lista de habilidades por alumno) → cambia R1 aprobado: pasa por arquitecto + cerebro + migración con CONFIRMO.
Nota: el libro no califica habilidades (p. 24–25); solo usa escalas 1–5 en dolores (p. 41) y bien/regular/mal o 1–5 en competencia (p. 57). Una calificación de habilidades sería 💡 PROPUESTO de la app, no del libro.
**Pregunta:** ¿Cómo se califica cada habilidad? A) 1 a 5, la misma escala que usa el libro (recomendado) · B) un puntaje 0–100 (la fórmula la tendría que definir el dueño; el libro no la da).

### P-041 · diseño · 2026-12-06 · ✅ RESPONDIDA: lienzo con la paleta aprobada → D-053, D-054
El dueño compartió la portada de «Generación de modelos de negocio» (estilo dibujo a mano) como referencia. Recomendación: no copiar esa identidad (es de otro libro, se lee mal en pantalla); usar la del propio libro Desde Cero (crema, verde petróleo, naranja, Montserrat + Lora) y un «lienzo» resumen del proyecto. Ojo: en P-038 el dueño pidió «no libro literal» y descartó la variante cálida. Pendiente: muestra lado a lado si el dueño la pide.

### P-042 · cuaderno_r · ALTA · 2026-12-07 · ✅ RESPONDIDA: A → D-055
¿El producto mínimo del paso 7 es la vuelta 1 de la bitácora del paso 8? El libro dibuja la bitácora con «1 · Producto mínimo original» (p. 84) y el caso de Fernanda repite tipo, precio, meta, resultado y decisión en cada vuelta (p. 86). A) Una sola lista de «pruebas»: la 1 es el producto mínimo y cada vuelta nueva copia la anterior cambiando una pieza (recomendado) · B) Paso 7 aparte y la bitácora solo con texto resumen.

### P-043 · cuaderno_r · MEDIA · 2026-12-07 · ✅ RESPONDIDA: A → D-056
La matriz de cuatro acciones ya se captura en el paso 5 (con preguntas que no son del libro) y el libro la usa como herramienta del paso 6 con preguntas literales (p. 64). ¿Dónde vive? (se pregunta después de P-042)
