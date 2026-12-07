import type { Habilidad, PropuestaValor } from '../datos/tipos'

type CampoValor = keyof Pick<PropuestaValor, 'para_quien' | 'su_dolor' | 'nombre_solucion' | 'que_es' | 'beneficio' | 'alternativa' | 'diferencia'>
type CampoSolucion = keyof Pick<PropuestaValor, 'que_recibe' | 'como_lo_recibe' | 'que_cambia'>

/** Las cajas de la plantilla de la p. 64, con el nombre que el libro pone entre corchetes. */
export const CAJAS_VALOR: { campo: CampoValor; hueco: string }[] = [
  { campo: 'para_quien', hueco: 'tu usuario' },
  { campo: 'su_dolor', hueco: 'su dolor principal' },
  { campo: 'nombre_solucion', hueco: 'tu solución' },
  { campo: 'que_es', hueco: 'qué es' },
  { campo: 'beneficio', hueco: 'el beneficio principal' },
  { campo: 'alternativa', hueco: 'la alternativa principal' },
  { campo: 'diferencia', hueco: 'tu diferencia más importante' },
]

/** La solución en tres partes (p. 64, «Cómo se hace» 4). */
export const PARTES_SOLUCION: { campo: CampoSolucion; etiqueta: string }[] = [
  { campo: 'que_recibe', etiqueta: 'Qué recibe el cliente' },
  { campo: 'como_lo_recibe', etiqueta: 'Cómo lo recibe' },
  { campo: 'que_cambia', etiqueta: 'Qué cambia en su vida o en su negocio' },
]

export interface Trozo {
  texto: string
  /** true = lo escribió el alumno; false = hueco todavía vacío («[tu usuario]»). */
  lleno: boolean
}

/**
 * Arma la frase de la plantilla de la p. 64 con lo escrito; lo vacío queda como su hueco entre corchetes:
 * «Para [tu usuario] que [su dolor principal], [tu solución] es [qué es] que [el beneficio principal].
 *  A diferencia de [la alternativa principal], nosotros [tu diferencia más importante].»
 */
export function fraseValor(pv: Partial<PropuestaValor> | undefined): Trozo[] {
  const h = (campo: CampoValor): Trozo => {
    const caja = CAJAS_VALOR.find((c) => c.campo === campo)!
    const v = pv?.[campo]?.trim()
    return v ? { texto: v, lleno: true } : { texto: `[${caja.hueco}]`, lleno: false }
  }
  const t = (texto: string): Trozo => ({ texto, lleno: false })
  return [
    t('Para '), h('para_quien'), t(' que '), h('su_dolor'), t(', '), h('nombre_solucion'), t(' es '), h('que_es'),
    t(' que '), h('beneficio'), t('. A diferencia de '), h('alternativa'), t(', nosotros '), h('diferencia'), t('.'),
  ]
}

export const cajasLlenas = (pv: Partial<PropuestaValor> | undefined) => CAJAS_VALOR.filter((c) => pv?.[c.campo]?.trim()).length
export const partesLlenas = (pv: Partial<PropuestaValor> | undefined) => PARTES_SOLUCION.filter((c) => pv?.[c.campo]?.trim()).length

/** Habilidades para elegir: tus 3 más fuertes primero (paso 1) y luego las demás en su orden. */
export function habilidadesParaElegir(todas: Habilidad[], top: Habilidad[]): Habilidad[] {
  const ids = new Set(top.map((h) => h.id))
  return [...top, ...todas.filter((h) => !ids.has(h.id))]
}
