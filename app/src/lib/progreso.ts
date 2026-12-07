import type { AvancePaso, EstadoAvance, PasoMetodo, ResultadoIdea } from '../datos/tipos'
import type { TonoChip } from '../ui'

/** Pasos construidos (R1: 1–5; R2: 6–8 conforme se terminan). */
export const PASOS_DISPONIBLES = [1, 2, 3, 4, 5, 6, 7, 8]
export const TOTAL_PASOS = 12

export const NOMBRE_ETAPA: Record<string, string> = { C: 'Conócete', E: 'Escucha', R: 'Resuelve', O: 'Organiza', GO: 'Let’s go' }

export const RESULTADO_IDEA: Record<ResultadoIdea, { texto: string; tono: TonoChip }> = {
  punto_cero: { texto: 'Punto Cero', tono: 'exito' },
  posible_punto_cero: { texto: 'Posible Punto Cero', tono: 'aviso' },
  pasatiempo: { texto: 'Pasatiempo', tono: 'neutro' },
  chamba_que_cansa: { texto: 'Chamba que cansa', tono: 'neutro' },
  sueno_por_aprender: { texto: 'Sueño por aprender', tono: 'info' },
  sin_resultado: { texto: 'Sin resultado', tono: 'neutro' },
}

/** El paso 1 es del alumno (proyecto nulo); los pasos 2–12 son del proyecto (D-018). */
export function estadoDe(avances: AvancePaso[], pasos: PasoMetodo[], numero: number, proyectoId: string | null): EstadoAvance {
  const paso = pasos.find((p) => p.numero === numero)
  if (!paso) return 'sin_iniciar'
  const proyecto = numero === 1 ? null : proyectoId
  const a = avances.find((x) => x.paso_id === paso.id && x.proyecto_id === proyecto && x.activo)
  return a?.estado ?? 'sin_iniciar'
}

/** «N de 12»: cuenta el paso 1 del alumno y los pasos terminados del proyecto. */
export function pasosTerminados(avances: AvancePaso[], pasos: PasoMetodo[], proyectoId: string): number {
  let n = 0
  for (const paso of pasos) if (estadoDe(avances, pasos, paso.numero, proyectoId) === 'terminado') n++
  return n
}

/** Primer paso disponible sin terminar; null si ya terminó todos los construidos. */
export function siguientePaso(avances: AvancePaso[], pasos: PasoMetodo[], proyectoId: string): number | null {
  for (const n of PASOS_DISPONIBLES) {
    if (n === 1) continue
    if (estadoDe(avances, pasos, n, proyectoId) !== 'terminado') return n
  }
  return null
}

/** Lectura de un dolor según el libro (p. 41): «Una puntuación de 16 o más suele indicar un dolor por el que la gente paga.
 * Debajo de 9, casi siempre es una molestia que se tolera.» Entre 9 y 15 el libro no dice nada: sin etiqueta. (INC-001) */
export function lecturaDolor(puntos: number | null): { texto: string; tono: TonoChip } | null {
  if (puntos === null) return null
  if (puntos >= 16) return { texto: 'Suele pagarse', tono: 'exito' }
  if (puntos < 9) return { texto: 'Molestia que se tolera', tono: 'neutro' }
  return null
}
