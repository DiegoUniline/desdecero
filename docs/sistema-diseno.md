# Sistema de diseño — Desde Cero
Estado: ✅ APROBADO (D-017, colores cambiados por D-032) · 2026-12-05
Vista previa: `docs/sistema-diseno-muestra.html`

## 1. Colores (tokens) — BLANCO Y NEGRO CARBÓN (✅ D-032, reemplaza la paleta del libro de D-016)
Libreta en blanco y negro con menú tipo pizarrón. **Sin colores**: los estados se distinguen por forma + texto. Mockup: `docs/bocetos/paleta-bn.html` (variante 1).

| Token | Uso | Valor | Contraste |
|---|---|---|---|
| background | área de trabajo (papel) | #FAFAF8 | — |
| card | tarjetas, formularios | #FFFFFF | — |
| muted | encabezados de tabla, ejemplos del libro | #EFEFEC | — |
| border | líneas y bordes | #D6D6D3 | — |
| foreground / primary | texto, botón principal, chip «relleno» | #141515 | 18:1 |
| muted-foreground | etiquetas pequeñas, ayuda | #5A5C5E | 6.4:1 |
| board | menú lateral (pizarrón) | #1E1F20 | gis #EDEDEA 15:1 |
| chalk | texto del menú | #EDEDEA | — |
| dashed | estado «punteado» | #55575A / borde #6A6C6E | 7.3:1 |

**Estados por forma (siempre con texto):** relleno carbón = terminado / se paga / cumple meta / elegido · contorno = en progreso / revisar · punteado = sin iniciar / molestia / no cumple · error = recuadro carbón grueso con «⚠» y mensaje.
Mapa de pasos: círculo lleno = terminado, medio = en progreso, vacío = sin iniciar.

## 2. Tipografía (la del libro)
- **Lora cursiva**: títulos de pantalla (D-032).
- **Montserrat**: interfaz (títulos, botones, formularios, tablas). Pesos 500 / 600 / 700.
- **Lora**: textos del libro dentro de la app (citas, «La idea clave», ejemplos de Carlos/Fernanda/Lucía).
- Escala: 12 / 14 / 16 (base) / 20 / 24 / 32.

## 3. Espaciado y forma
Múltiplos de 4 px · radio 8 px (tarjetas 12 px) · íconos Lucide · formato es-MX ($1,234.50 · 05/12/2026).

## 4. Componentes y reglas
- **Mapa de pasos:** barra lateral (computadora) / barra superior desplazable (celular) con los 12 pasos agrupados por etapa C·E·R·O·GO; estado por paso con forma: sin iniciar (círculo vacío), en progreso (medio), terminado (lleno), revisado por mentor (check).
- **Plantillas:** cada paso abre con «La pregunta» y «La idea clave» (Lora), luego la plantilla. Etiqueta arriba del campo, guardado automático con indicador «Guardado ✓», ejemplo del libro plegable en tarjeta info.
- **Tablas editables** (dolores, entrevistas, competidores, KPI…): agregar fila al final; en celular cada fila es una tarjeta; los campos calculados (puntos, %) se muestran en gris y no se editan.
- **Checklist «Sabes que terminaste cuando…»** al final de cada paso.
- **Botones:** primario relleno carbón (uno por pantalla), secundario contorno, destructivo con contorno grueso y confirmación que dice qué se pierde.
- **Mensajes:** toast de éxito; error humano con qué hacer; esqueletos al cargar; estado vacío con ícono + texto + acción.
- **Semáforo KPI:** relleno / contorno / punteado + texto «En meta / En riesgo / En rojo» (sin colores, D-032).
- Navegación: menú lateral en computadora, barra inferior en celular.
