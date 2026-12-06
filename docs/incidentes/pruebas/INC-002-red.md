# INC-002 · Reproducción RED

- **Comando:**
  - `node pruebas/r1/ot-14/e2e/e2e-ot14.cjs <correo de prueba>`;
  - se corrió contra la compilación SIN la medición por ancho, con datos de prueba limpios.
- **Salida (2026-12-06):**

```
OK Tres Sí: muestra tus 3 más fuertes para «¿Lo sé hacer?»
FALLO Tres Sí (con la columna ya angostada): 2 cajas cortan texto [{"l":39,"s":67,"c":47,"h":49},{"l":282,"s":263,"c":184,"h":186}]
```

- **Cómo leer la salida:**
  - `l` = caracteres;
  - `s` = alto del contenido;
  - `c` = alto visible.
- **Lo que muestra:** la Idea (39 caracteres) necesitaba 67 px y tenía 47 px. El Comentario (282 caracteres) necesitaba 263 px y tenía 184 px.
- **Resultado:** falla por la razón correcta.
