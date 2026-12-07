import type { AvancePaso, PasoMetodo } from '../datos/tipos'
import { estadoDe, lecturaDolor, pasosTerminados, siguientePaso } from './progreso'

const pasos = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ id: `p${n}`, numero: n, activo: true }) as PasoMetodo)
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
  it('siguiente paso = primero de los construidos sin terminar (2–8)', () => {
    expect(siguientePaso(avances, pasos, 'X')).toBe(3)
    const hasta5 = [av(2, 'X', 'terminado'), av(3, 'X', 'terminado'), av(4, 'X', 'terminado'), av(5, 'X', 'terminado')]
    expect(siguientePaso(hasta5, pasos, 'X')).toBe(6)
    expect(siguientePaso([...hasta5, av(6, 'X', 'terminado')], pasos, 'X')).toBe(7)
    expect(siguientePaso([...hasta5, av(6, 'X', 'terminado'), av(7, 'X', 'terminado')], pasos, 'X')).toBe(8)
    expect(siguientePaso([...hasta5, av(6, 'X', 'terminado'), av(7, 'X', 'terminado'), av(8, 'X', 'terminado')], pasos, 'X')).toBeNull()
  })
  // INC-001 · libro p. 41: «16 o más suele indicar un dolor por el que la gente paga. Debajo de 9, casi siempre es una molestia que se tolera.»
  it('lectura de dolor según el libro p. 41: 16 o más / menos de 9 / en medio sin etiqueta', () => {
    expect(lecturaDolor(16)?.texto).toBe('Suele pagarse')
    expect(lecturaDolor(25)?.texto).toBe('Suele pagarse')
    expect(lecturaDolor(12)).toBeNull()
    expect(lecturaDolor(9)).toBeNull()
    expect(lecturaDolor(8)?.texto).toBe('Molestia que se tolera')
    expect(lecturaDolor(null)).toBeNull()
  })
})
