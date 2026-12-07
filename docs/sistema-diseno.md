# Sistema de diseño — Desde Cero
Estado: ✅ APROBADO (D-017, colores y letra cambiados por D-036) · 2026-12-05
Vista previa: `docs/sistema-diseno-muestra.html`

## 1. Colores (tokens) — B · LIMPIA (✅ D-036, reemplaza D-032)
Estilo asistente moderno: blanco y gris claro, botón principal negro redondeado, un solo acento verde azulado. Estados con color suave + texto. Mockup: `docs/bocetos/paleta-limpia.html` (variante B).

| Token | Uso | Valor | Contraste |
|---|---|---|---|
| background / card | tarjetas, menú lateral | #FFFFFF | — |
| pagina | fondo de la página (D-052) | #F1F1F4 | — |
| muted | paneles dentro de tarjetas, encabezados de tabla | #F7F7F8 | — |
| border / hover | líneas, paso activo | #ECECF1 | — |
| foreground / primary | texto, botón principal | #0D0D0D | 19:1 |
| muted-foreground | etiquetas, ayuda, calculados | #6E6E80 | 5.0:1 |
| accent | progreso, pasos terminados, enlaces | #0E7C66 | 5.1:1 |
| success (texto / fondo) | Se paga, terminado, en meta | #1E6B47 / #E8F3EC | 5.7:1 |
| warning | Revisar, en riesgo | #8A5300 / #FBF0DC | 5.6:1 |
| danger | Molestia, error, en rojo | #A3261C / #FBE9E7 | 6.3:1 |
| info | ejemplo del libro | #0B6655 / #EAF5F2 | 6.2:1 |

Estados siempre con texto además del color (accesible). Mapa de pasos: círculo lleno acento = terminado, medio = en progreso, vacío gris = sin iniciar.

## 2. Tipografía
- **Inter** (o la del sistema) en toda la interfaz, títulos incluidos; pesos 400 / 600 / 700. Sin tipografía del libro (D-036).
- Escala: 12 / 14 / 16 (base) / 20 / 26 / 32.

## 3. Espaciado y forma
Múltiplos de 4 px · radio 10 px (tarjetas 12 px, botones redondos 999 px) · íconos Lucide · formato es-MX ($1,234.50 · 05/12/2026).

## 4. Componentes y reglas
- **Superficies (D-052):** página gris → tarjeta blanca → panel gris suave con borde por subgrupo. Contenido hasta 1600 px.
- **Calificación 1–5:** botones numerados de 32 px.
- **Contraseñas:** siempre con ojito para mostrar/ocultar (D-054); obligatorios con asterisco.
- **Acceso:** tarjeta de dos paneles sobre el verde de la marca (D-054). **Páginas públicas:** estilo lienzo (D-053).
- **Mapa de pasos:** barra lateral (computadora) / barra superior desplazable (celular) con los 12 pasos agrupados por etapa C·E·R·O·GO; estado por paso con forma: sin iniciar (círculo vacío), en progreso (medio), terminado (lleno), revisado por mentor (check).
- **Plantillas:** cada paso abre con «La pregunta» y «La idea clave» (texto destacado), luego la plantilla. Etiqueta arriba del campo, guardado automático con indicador «Guardado ✓», ejemplo del libro plegable en tarjeta info.
- **Tablas editables** (dolores, entrevistas, competidores, KPI…): agregar fila al final; en celular cada fila es una tarjeta; los campos calculados (puntos, %) se muestran en gris y no se editan.
- **Pestañas por paso (D-063):** una cosa por pantalla; pestañas numeradas en el orden del libro con avance («2 de 3») y ✓, «Siguiente: …» al pie y la parte en la dirección (`?parte=`). Componente `ui/Pestanas.tsx`.
- **Checklist «Sabes que terminaste cuando…»** al final de cada paso (con pestañas, solo en la última).
- **Botones:** primario negro redondeado (uno por pantalla), secundario contorno, destructivo con contorno grueso y confirmación que dice qué se pierde.
- **Mensajes:** toast de éxito; error humano con qué hacer; esqueletos al cargar; estado vacío con ícono + texto + acción.
- **Semáforo KPI:** verde / ámbar / rojo suaves + texto «En meta / En riesgo / En rojo».
- Navegación: menú lateral en computadora, barra inferior en celular.
