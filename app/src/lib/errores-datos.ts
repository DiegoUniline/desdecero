import { mensajeDeError } from './errores-acceso'

/**
 * Reglas de R2 (migración 017) que la BD ya escribe para el alumno: se muestran tal cual.
 * Van antes que las de R1 porque varias dicen «meta» y no son la meta de confirmaciones del paso 4.
 */
const HUMANOS_R2 = [
  /^Escribe tu meta/,
  /^Escribe el precio de prueba/,
  /^Tu meta quedó escrita el/,
  /^Una prueba resuelve como máximo/,
  /^Un ofrecimiento no se cambia/,
  /^La vuelta nueva debe ser/,
  /^Decide la vuelta anterior/,
  /^Decidiste detenerte/,
  /^En una vuelta nueva elige/,
  /^La vuelta no cambia/,
  /^Ya abriste la vuelta siguiente/,
  /^La habilidad es de otro alumno/,
]

const conPunto = (s: string) => (/[.!?]$/.test(s) ? s : `${s}.`)

/** Errores de la base de datos (reglas del cuaderno) en lenguaje humano. */
export function mensajeDeErrorDatos(e: unknown): string {
  const err = e as { code?: string; message?: string }
  if (err?.code === '23514') {
    const m = err.message ?? ''
    if (HUMANOS_R2.some((r) => r.test(m))) return conPunto(m)
    if (m.includes('ck_pruebas_precio')) return 'Pon un precio mayor que cero: lo gratis no valida nada.'
    if (m.includes('ck_ofrecimientos_monto')) return 'El monto debe ser mayor que cero.'
    if (m.includes('ck_pruebas_meta_cuanto')) return 'La meta debe ser un número mayor que cero.'
    if (m.includes('otro proyecto')) return 'Ese dato pertenece a otro proyecto.'
    if (m.includes('frecuencia') || m.includes('intensidad')) return 'Usa un valor del 1 al 5.'
    if (m.includes('ck_proy_meta_coherente')) return 'La meta de confirmaciones no puede ser mayor que el número de entrevistas.'
    return 'Ese valor no es válido. Revísalo y vuelve a intentar.'
  }
  if (err?.code === '23505') return 'Eso ya está registrado.'
  if (err?.code === '42501') return 'No tienes permiso para cambiar esto.'
  return mensajeDeError(e)
}
