# INC-001 · prueba antes y después de la corrección

Prueba: `app/src/lib/progreso.test.ts` · «lectura de dolor según el libro p. 41».
Expectativa (definida desde el libro, p. 41, antes de tocar el código): 16 o más → «Suele pagarse»; menos de 9 → «Molestia que se tolera»; 9–15 → sin etiqueta.

## RED (código anterior, umbral 12)
```
     × lectura de dolor según el libro p. 41: 16 o más / menos de 9 / en medio sin etiqueta 4ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: expected 'Vale validar' to be 'Suele pagarse' // Object.is equality
      Tests  1 failed | 3 passed (4)
```

## GREEN (después de la corrección)
```
      Tests  4 passed (4)
```
