import type { DecisionVuelta, Ofrecimiento, PiezaCambiada, Prueba } from '../datos/tipos'
import { marcador, type Marcador } from './paso7'

/** Las tres decisiones con su «cuándo» y «qué haces» (libro p. 83). */
export const DECISIONES: { valor: DecisionVuelta; nombre: string; cuando: string; haces: string }[] = [
  { valor: 'seguir', nombre: 'Seguir', cuando: 'Alcanzaste o superaste tu meta', haces: 'Mejoras detalles y pasas al paso 9' },
  { valor: 'cambiar_rumbo', nombre: 'Cambiar de rumbo', cuando: 'No alcanzaste la meta, pero hay señales fuertes de interés', haces: 'Cambias una pieza importante y vuelves a probar' },
  { valor: 'detenerte', nombre: 'Detenerte', cuando: 'Después de varias vueltas no hay compromisos reales', haces: 'Regresas al paso 2 o al paso 3 con otro grupo u otro dolor, sin perder lo aprendido' },
]

/** Las piezas que puedes cambiar, con el ejemplo del libro (p. 83). */
export const PIEZAS: { valor: PiezaCambiada; nombre: string; ejemplo: string }[] = [
  { valor: 'usuario', nombre: 'El usuario', ejemplo: 'Mismo servicio, otro grupo que lo necesita más' },
  { valor: 'dolor', nombre: 'El dolor', ejemplo: 'Mismo usuario, otro problema que le duele más' },
  { valor: 'solucion', nombre: 'La solución', ejemplo: 'Más sencilla, más completa o distinta' },
  { valor: 'precio_forma_pago', nombre: 'El precio o la forma de pago', ejemplo: 'Pagos en partes, suscripción, versión básica' },
  { valor: 'canal', nombre: 'El canal', ejemplo: 'Vender en persona en lugar de en redes, o al revés' },
]

/** Límite sugerido cuando el alumno no puso uno («Por ejemplo: tres vueltas», p. 84). */
export const LIMITE_SUGERIDO = 3
export const limiteDe = (limite: number | null | undefined) => limite ?? LIMITE_SUGERIDO

/**
 * Decisión que la app sugiere (el alumno elige, R.4-4):
 * meta alcanzada → seguir; no alcanzada sin compromisos y ya en el límite → detenerte; no alcanzada → cambiar de rumbo;
 * sin meta o antes de su fecha → ninguna (todavía no hay con qué comparar).
 */
export function decisionSugerida(m: Marcador, numero: number, limite: number): DecisionVuelta | null {
  if (m.estado === 'alcanzada') return 'seguir'
  if (m.estado !== 'no_alcanzada') return null
  if (numero >= limite && m.compromisos === 0) return 'detenerte'
  return 'cambiar_rumbo'
}

/** Se abre otra vuelta si la actual ya tiene decisión y no fue «detenerte» (regla R.4-5, también en la BD). */
export const puedeAbrirVuelta = (p: Prueba | undefined) => !!p?.decision && p.decision !== 'detenerte'

export interface RenglonBitacora {
  prueba: Prueba
  queCambie: string
  meta: string
  m: Marcador
}

/** La bitácora de vueltas (p. 84), de la primera a la más reciente; el resultado se calcula, no se escribe. */
export function bitacora(pruebas: Prueba[], ofs: Ofrecimiento[], hoy: string): RenglonBitacora[] {
  return [...pruebas]
    .sort((a, b) => a.numero - b.numero)
    .map((p) => {
      const pieza = PIEZAS.find((x) => x.valor === p.pieza_cambiada)?.nombre
      const queCambie = p.numero === 1 ? 'Producto mínimo original' : [pieza, p.que_cambie?.trim()].filter(Boolean).join(': ')
      const meta = p.meta_cuanto && p.meta_que_mide?.trim() ? `${p.meta_cuanto} · ${p.meta_que_mide.trim()}` : ''
      return { prueba: p, queCambie, meta, m: marcador(p, ofs.filter((o) => o.prueba_id === p.id), hoy) }
    })
}
