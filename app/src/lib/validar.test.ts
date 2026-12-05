import { errorContrasena, errorCorreo } from './validar'

describe('validaciones de acceso', () => {
  it('correo', () => {
    expect(errorCorreo('')).toBe('Escribe tu correo.')
    expect(errorCorreo('ana@')).toBe('Ese correo no parece válido.')
    expect(errorCorreo(' ana@ejemplo.com ')).toBeUndefined()
  })
  it('contraseña mínima de 8', () => {
    expect(errorContrasena('1234567')).toMatch(/al menos 8/)
    expect(errorContrasena('12345678')).toBeUndefined()
  })
})
