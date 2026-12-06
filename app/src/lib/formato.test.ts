import { dinero, fecha } from './formato'

describe('formato es-MX', () => {
  it('dinero con separador de miles y dos decimales', () => {
    expect(dinero(1234.5)).toBe('$1,234.50')
    expect(dinero(0)).toBe('$0.00')
  })
  it('dinero vacío o inválido no muestra nada', () => {
    expect(dinero(null)).toBe('')
    expect(dinero(Number.NaN)).toBe('')
  })
  it('fecha dd/mm/aaaa en hora de México', () => {
    expect(fecha('2026-12-05T18:00:00Z')).toBe('05/12/2026')
    expect(fecha('no-es-fecha')).toBe('')
  })
})
