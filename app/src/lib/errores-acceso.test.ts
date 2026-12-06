import { mensajeDeError, SIN_CONEXION } from './errores-acceso'

describe('mensajeDeError', () => {
  it('contraseña incorrecta no dice cuál dato falló', () => {
    expect(mensajeDeError({ code: 'invalid_credentials', status: 400 })).toBe('Correo o contraseña incorrectos.')
  })
  it('correo sin confirmar explica qué hacer', () => {
    expect(mensajeDeError({ code: 'email_not_confirmed' })).toMatch(/Confirma tu correo/)
  })
  it('correo ya registrado', () => {
    expect(mensajeDeError({ code: 'user_already_exists' })).toMatch(/Ya existe una cuenta/)
  })
  it('sin conexión', () => {
    expect(mensajeDeError({ name: 'AuthRetryableFetchError', status: 0 })).toBe(SIN_CONEXION)
    expect(mensajeDeError(new TypeError('Failed to fetch'))).toBe(SIN_CONEXION)
  })
  it('límite de intentos por estado 429', () => {
    expect(mensajeDeError({ status: 429 })).toMatch(/Demasiados intentos/)
  })
  it('error desconocido da mensaje genérico, nunca texto técnico', () => {
    expect(mensajeDeError({ message: 'pq: something internal' })).toBe('Algo salió mal. Vuelve a intentar en un momento.')
  })
})
