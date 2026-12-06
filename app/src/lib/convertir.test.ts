import { convertir } from './convertir'

describe('convertir', () => {
  it('dinero acepta $ y comas, redondea a centavos', () => {
    expect(convertir('dinero', '$30,000.505')).toBe(30000.51)
    expect(convertir('dinero', '')).toBeNull()
    expect(convertir('dinero', 'abc')).toBeNull()
  })
  it('entero', () => {
    expect(convertir('entero', ' 12 ')).toBe(12)
    expect(convertir('entero', '')).toBeNull()
  })
  it('texto vacío o solo espacios = null; conserva el texto escrito', () => {
    expect(convertir('texto', '   ')).toBeNull()
    expect(convertir('area', 'Hola ')).toBe('Hola ')
  })
  it('opciones vacía = null', () => {
    expect(convertir('opciones', '')).toBeNull()
    expect(convertir('opciones', 'si')).toBe('si')
  })
})
