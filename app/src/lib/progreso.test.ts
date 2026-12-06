import type { AvancePaso, PasoMetodo } from '../datos/tipos'
import { estadoDe, lecturaDolor, pasosTerminados, siguientePaso } from './progreso'

const pasos = [1, 2, 3, 4, 5, 6].map((n) => ({ id: `p${n}`, numero: n, activo: true }) as PasoMetodo)
const av = (paso: number, proyecto: string | null, estado: AvancePaso['estado']) =>
  ({ id: `a${paso}${proyecto}`, paso_id: `p${paso}`, proyecto_id: proyecto, estado, activo: true }) as AvancePaso

describe('progreso', () => {
  const avances = [av(1, null, 'terminado'), av(2, 'X', 'terminado'), av(3, 'X', 'en_progreso'), av(2, 'Y', 'terminado')]
  it('paso 1 es del alumno aunque se pregunte por un proyecto', () => {
    expect(estadoDe(avances, pasos, 1, 'X')).toBe('terminado')
    expect(estadoDe(avances, pasos, 3, 'X')).toBe('en_progreso')
    expect(estadoDe(avances, pasos, 3, 'Y')).toBe('sin_iniciar')
  })
  it('cuenta pasos terminados del proyecto más el paso 1', () => {
    expect(pasosTerminados(avances, pasos, 'X')).toBe(2)
  })
  it('siguiente paso = primero de 2–5 sin terminar', () => {
    expect(siguientePaso(avances, pasos, 'X')).toBe(3)
    expect(siguientePaso([av(2, 'X', 'terminado'), av(3, 'X', 'terminado'), av(4, 'X', 'terminado'), av(5, 'X', 'terminado')], pasos, 'X')).toBeNull()
  })
  it('lectura de dolor: 12 o más vale validar; menos, sin etiqueta', () => {
    expect(lecturaDolor(12)?.texto).toBe('Vale validar')
    expect(lecturaDolor(11)).toBeNull()
    expect(lecturaDolor(null)).toBeNull()
  })
})
