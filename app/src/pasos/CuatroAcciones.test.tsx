import { render, screen } from '@testing-library/react'
import type { Proyecto } from '../datos/tipos'
import { CuatroAcciones } from './CuatroAcciones'
import { ACCIONES, accionesEscritas } from './acciones'

const proyecto = { accion_eliminar: 'El cobro sorpresa por emergencia', accion_reducir: '  ', accion_incrementar: null, accion_crear: 'Bitácora de temperaturas' } as unknown as Proyecto

describe('CuatroAcciones (p. 64, D-056)', () => {
  it('los cuatro parámetros del libro en su orden, con «Aumentar» (no «Incrementar»)', () => {
    expect(ACCIONES.map((a) => a.parametro)).toEqual(['Eliminar', 'Reducir', 'Aumentar', 'Crear'])
  })

  it('muestra cada pregunta literal ligada a su caja', () => {
    render(<CuatroAcciones proyecto={proyecto} alGuardar={() => async () => {}} />)
    for (const a of ACCIONES) {
      expect(screen.getByLabelText(a.parametro)).toHaveAccessibleDescription(expect.stringContaining(a.pregunta))
    }
    expect(screen.getByLabelText('Eliminar')).toHaveValue('El cobro sorpresa por emergencia')
  })

  it('cuenta solo las respuestas escritas (en blanco no cuenta)', () => {
    expect(accionesEscritas(proyecto)).toBe(2)
  })
})
