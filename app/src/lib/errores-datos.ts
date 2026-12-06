import { mensajeDeError } from './errores-acceso'

/** Errores de la base de datos (reglas del cuaderno) en lenguaje humano. */
export function mensajeDeErrorDatos(e: unknown): string {
  const err = e as { code?: string; message?: string }
  if (err?.code === '23514') {
    if (err.message?.includes('otro proyecto')) return 'Ese dato pertenece a otro proyecto.'
    if (err.message?.includes('frecuencia') || err.message?.includes('intensidad')) return 'Usa un valor del 1 al 5.'
    if (err.message?.includes('meta')) return 'La meta de confirmaciones no puede ser mayor que el número de entrevistas.'
    return 'Ese valor no es válido. Revísalo y vuelve a intentar.'
  }
  if (err?.code === '23505') return 'Eso ya está registrado.'
  if (err?.code === '42501') return 'No tienes permiso para cambiar esto.'
  return mensajeDeError(e)
}
