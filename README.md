# Proyecto nuevo — Método Uniline

1. Abre este repo en Claude Code.
2. Escribe: **"Quiero un sistema para …"** (en tus palabras).
3. Contesta una pregunta a la vez. El agente investiga el giro, te pide que le cuentes cómo trabajas, arma las historias y construye contigo por rebanadas. Todo queda en `docs/`.

| Quieres | Escribe |
|---|---|
| Saber cómo va | `/estado` |
| Diseñar un módulo | `/modulo <nombre>` |
| Cerrar y aprobar una rebanada | `/proponer R1` |
| Cambiar o agregar algo (ya aprobado) | lo pides normal o `/cambio …` |
| Arreglar un error | `/corregir …` |
| Probar | `/probar <módulo>` |
| Revisar que nada se desvió | `/reauditar` |

Ejemplo completo de cómo queda todo: `.claude/ejemplos/`.

## Calidad antes de entregar
El control `application-delivery` ejecuta `calidad/verificar-entrega.cjs`. Una plantilla sin producto queda pendiente: conectar adaptadores reales siguiendo `calidad/README.md`. No confundir el check del paquete con pruebas de la aplicación. Configurar protección de rama y dependencia del despliegue para bloquear publicación efectivamente.

## Actualización de Uniline Agents sin plugins

**Fuente de conocimiento:** `DiegoUniline/unilineagents`; **plantilla de proyectos nuevos:** `DiegoUniline/uniline-plantilla`.

**Un solo lugar para editar:** todo se cambia en `DiegoUniline/unilineagents`. Este repo es un **espejo automático**: el workflow `espejo-plantilla.yml` copia cada día (o al correrlo a mano) la última versión generada (`dist/plantilla`) a `main`. No edites aquí: lo que cambies a mano se reemplaza en el siguiente espejo. Los workflows (`.github/workflows/`) no se copian solos porque GitHub no deja que Actions los modifique; si cambian en la fuente, se actualizan a mano.

La plantilla incorpora `.github/workflows/uniline-agents-sync.yml`: ejecuta una comprobación semanal los lunes, o manual desde GitHub → Actions → **Revisar actualización de Uniline Agents** → **Run workflow**. Lee la última plantilla central y **abre un Pull Request de revisión**, nunca fusiona o publica cambios.

**Seguridad de personalizaciones:**
- Sincroniza solamente `CLAUDE.md`, `AGENTS.md` y `.claude/`.
- Conserva intactos `docs/`, `app/`, `supabase/`, `.github/`, `calidad/` y decisiones del producto.
- Registra una huella SHA-256 por archivo en `.uniline/sync-state.json`. Si un archivo fue editado por el proyecto, **no lo sobreescribe**: aparece como conflicto en `.uniline/sync-report.md`.
- En la primera ejecución, identifica automáticamente las instrucciones coincidentes y añade únicamente los recursos ausentes; lo diferente se deja pendiente de revisión.

**Para activar el PR automático en GitHub:** Settings → Actions → General → Workflow permissions: permitir que GitHub Actions cree pull requests; también asegurar permisos de escritura del workflow. Si las políticas del repositorio lo impiden, la acción indicará el problema. Un repositorio privado de origen requeriría acceso autenticado adicional; actualmente el origen se consulta como repositorio público.

**Proyectos ya existentes:** GitHub no les propaga las mejoras de la plantilla automáticamente. Hay que copiar **una vez** `.uniline/sync.cjs`, `.uniline/test-sync.cjs`, `.uniline/sync-state.json` y `.github/workflows/uniline-agents-sync.yml` desde esta plantilla a cada proyecto. Esa primera revisión conserva instrucciones personalizadas y solicita revisar conflictos mediante PR. No instalar esto en decenas de repositorios sin comprobar su configuración y destinatarios.

**Importante:** que la revisión automática pase NO demuestra 9.5/10 de la aplicación ni garantiza obediencia del modelo. El control `calidad/` continúa siendo independiente y necesita pruebas reales del producto.

## Aprendizaje verificable (mejora continua 9.5/10)

Los proyectos nuevos incluyen `.claude/skills/aprendizaje-verificable/SKILL.md` y un registro `calidad/aprendizajes.json`. Si aparece un error real, debe documentarse como `docs/incidentes/INC-XXX.md`, con causa, reproducción anterior, escenario de regresión y revisión independiente. El control `node calidad/verificar-entrega.cjs` cruza el registro con los casos realmente ejecutados: bloquea incidentes críticos/altos abiertos y no acepta `verified` sin prueba y evidencia actuales.

La plantilla recién creada NO tiene pruebas de aplicación conectadas: el control de entrega debe fallar hasta instalar adaptadores reales. Un registro vacío tampoco prueba que no haya bugs; QA/auditoría deben buscar los no detectados.

Este mecanismo evita repetir errores **comprobables** y conserva conocimiento asociado, pero no modifica los pesos del modelo ni certifica 9.5/10 automáticamente. Para publicar o bloquear merges realmente, configura protección de rama y dependencias de despliegue según `calidad/README.md`.
