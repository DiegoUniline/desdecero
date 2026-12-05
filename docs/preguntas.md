# Preguntas

### P-001 · general · ALTA · RESPONDIDA
**Contexto:** el libro está pensado para una persona; Uniline tiene +3,200 alumnos.
**Pregunta:** ¿Quién usa la app: cada lector/alumno con su propia cuenta, solo tú, o alumnos más mentores que revisan?
**Opciones:** A) Muchos emprendedores, cada uno con su cuenta (y tú como administrador) B) Solo uso personal C) Alumnos + mentores/grupos que revisan su avance
**Recomendación:** A — la condición multiempresa define toda la estructura de datos.
**Impacto en datos:** usuario/proyecto dueño de cada plantilla; RLS por usuario; tabla de grupos/mentores si C.
**Respuesta:** C) Alumnos + mentores/grupos que revisan su avance (2026-12-05)

### P-002 · general · ALTA · ABIERTA
**Contexto:** P-001 = alumnos + mentores. Falta saber cómo se agrupan.
**Pregunta:** ¿Cómo se organiza la relación mentor–alumno?
**Opciones:** A) Grupos/talleres (cohortes) con uno o más mentores B) Cada alumno elige o tiene asignado un mentor individual C) Organizaciones (escuelas/incubadoras) que rentan la app con sus propios mentores y alumnos
**Recomendación:** A — encaja con el origen del método (taller) y permite revisar a todo el grupo.
**Impacto en datos:** tablas grupos y miembros con rol; si C, capa de organización (empresa_id) arriba de los grupos.
**Respuesta (textual, por confirmar interpretación):** "para rentar a escuelas, para que lo use el que compra el libro, para que sea un mentor, es para todo" (2026-12-05)
