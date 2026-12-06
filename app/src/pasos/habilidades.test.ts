import type { Habilidad } from '../datos/tipos'
import { mejores, textoMejores } from './habilidades'

const h = (habilidad: string, nivel: number | null, created_at: string) => ({ habilidad, nivel, created_at }) as Habilidad

describe('top de habilidades (D-044)', () => {
  const lista = [h('Excel', 5, '2026-01-01'), h('Explicar', 4, '2026-01-02'), h('Ventas', null, '2026-01-03'), h('Cocinar', 4, '2026-01-01'), h('Dibujar', 2, '2026-01-04')]
  it('ordena por nivel; empate → la primera que se escribió; sin calificar no entra', () => {
    expect(mejores(lista).map((x) => x.habilidad)).toEqual(['Excel', 'Cocinar', 'Explicar'])
  })
  it('texto corto para mostrar junto a «¿Lo sé hacer?»', () => {
    expect(textoMejores(mejores(lista, 2))).toBe('Excel (5) · Cocinar (4)')
  })
  it('sin calificaciones no hay top', () => {
    expect(mejores([h('Ventas', null, '2026-01-01')])).toEqual([])
  })
})
