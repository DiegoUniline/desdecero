import { mensajeDeErrorDatos } from './errores-datos'

describe('mensajeDeErrorDatos', () => {
  it('regla de otro proyecto', () => {
    expect(mensajeDeErrorDatos({ code: '23514', message: 'El dolor pertenece a otro proyecto' })).toBe('Ese dato pertenece a otro proyecto.')
  })
  it('valor 1 a 5', () => {
    expect(mensajeDeErrorDatos({ code: '23514', message: 'violates check constraint "ck_dolores_intensidad"' })).toBe('Usa un valor del 1 al 5.')
  })
  it('meta incoherente', () => {
    expect(mensajeDeErrorDatos({ code: '23514', message: 'ck_proy_meta_coherente' })).toMatch(/meta de confirmaciones/)
  })
  it('duplicado y permiso', () => {
    expect(mensajeDeErrorDatos({ code: '23505' })).toBe('Eso ya está registrado.')
    expect(mensajeDeErrorDatos({ code: '42501' })).toBe('No tienes permiso para cambiar esto.')
  })
})
