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

describe('mensajeDeErrorDatos · reglas de R2 (OT-24)', () => {
  it('las reglas de R2 ya hablan en humano: se muestran tal cual, no como la meta del paso 4', () => {
    const meta = 'Escribe tu meta (qué mides, cuánto y fecha) antes de registrar a quién se lo ofreciste'
    expect(mensajeDeErrorDatos({ code: '23514', message: meta })).toBe(`${meta}.`)
    expect(mensajeDeErrorDatos({ code: '23514', message: 'Tu meta quedó escrita el 07/12/2026: ya no se cambia' })).toBe('Tu meta quedó escrita el 07/12/2026: ya no se cambia.')
    expect(mensajeDeErrorDatos({ code: '23514', message: 'Una prueba resuelve como máximo 2 dolores' })).toBe('Una prueba resuelve como máximo 2 dolores.')
  })
  it('precio cero: lo gratis no valida nada', () => {
    expect(mensajeDeErrorDatos({ code: '23514', message: 'violates check constraint "ck_pruebas_precio"' })).toMatch(/lo gratis no valida nada/)
  })
})
