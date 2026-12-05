# Sistema de diseño — Desde Cero
Estado: 💡 PROPUESTA (P-018) · 2026-12-05 · Identidad del libro ✅ D-016
Vista previa: `docs/sistema-diseno-muestra.html`

## 1. Colores (tokens)
Base tomada de la portada del libro (azul petróleo #1D4552, terracota #C24E1C, crema). Generados con `color-ux generar --marca #1D4552 --acento #C24E1C`; el fondo se cambió a crema y se volvió a medir el contraste (todos ≥ 4.5:1).

| Token | Uso | Claro | Contraste |
|---|---|---|---|
| background | fondo de la app (crema del libro) | #FBF6EF | — |
| card | tarjetas, formularios | #FFFFFF | — |
| muted | fondos secundarios, encabezados de tabla | #F3EBE0 | — |
| foreground | texto | #15191B | 16.5:1 |
| muted-foreground | texto de ayuda | #63686A | 4.8:1 sobre muted |
| primary | botón principal, enlaces, paso activo | #1D4552 | 9.6:1 |
| primary-foreground | texto sobre primary | #FFFFFF | 10.4:1 |
| accent | acento de marca (CERO): avance, «Punto Cero», resaltes | #C24E1C | 4.8:1 con blanco |
| accent-strong | texto en acento sobre crema | #A8431A | 5.6:1 |
| success | paso terminado, meta cumplida, semáforo verde | #137738 / suave #E2F9E6 | 5.3:1 |
| warning | en progreso, semáforo amarillo, licencia por vencer | #825B00 / suave #FEF0D8 | 5.7:1 |
| danger | error, semáforo rojo, eliminar | #A04038 / suave #FFEDEB | 6.0:1 |
| info | ayuda, ejemplos del libro | #1666AA / suave #E8F3FF | 5.6:1 |

Modo oscuro: tokens generados por color-ux (fondo #0C1012, primary #6D97A5, accent #DD6739). 💡 Propuesto para después de v1.

## 2. Tipografía (la del libro)
- **Montserrat**: interfaz (títulos, botones, formularios, tablas). Pesos 500 / 600 / 700.
- **Lora**: textos del libro dentro de la app (citas, «La idea clave», ejemplos de Carlos/Fernanda/Lucía).
- Escala: 12 / 14 / 16 (base) / 20 / 24 / 32.

## 3. Espaciado y forma
Múltiplos de 4 px · radio 8 px (tarjetas 12 px) · íconos Lucide · formato es-MX ($1,234.50 · 05/12/2026).

## 4. Componentes y reglas
- **Mapa de pasos:** barra lateral (computadora) / barra superior desplazable (celular) con los 12 pasos agrupados por etapa C·E·R·O·GO; estado por paso: sin iniciar (gris), en progreso (ámbar), terminado (verde), revisado por mentor (check azul petróleo).
- **Plantillas:** cada paso abre con «La pregunta» y «La idea clave» (Lora), luego la plantilla. Etiqueta arriba del campo, guardado automático con indicador «Guardado ✓», ejemplo del libro plegable en tarjeta info.
- **Tablas editables** (dolores, entrevistas, competidores, KPI…): agregar fila al final; en celular cada fila es una tarjeta; los campos calculados (puntos, %) se muestran en gris y no se editan.
- **Checklist «Sabes que terminaste cuando…»** al final de cada paso.
- **Botones:** primario relleno azul petróleo (uno por pantalla), secundario contorno, destructivo rojo con confirmación que dice qué se pierde.
- **Mensajes:** toast de éxito; error humano con qué hacer; esqueletos al cargar; estado vacío con ícono + texto + acción.
- **Semáforo KPI:** verde/ámbar/rojo con texto (nunca solo color).
- Navegación: menú lateral en computadora, barra inferior en celular.
