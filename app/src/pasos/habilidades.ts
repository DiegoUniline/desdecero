import { useMemo } from 'react'
import { useCuaderno } from '../cuaderno/contexto'
import { useFilas } from '../datos/useFilas'
import type { Habilidad } from '../datos/tipos'

/** Mejor calificadas primero; a igual nivel, la que se escribió antes. Sin calificar no entran al top. */
export function mejores(habilidades: Habilidad[], n = 3): Habilidad[] {
  return habilidades
    .filter((h) => h.nivel !== null)
    .sort((a, b) => (b.nivel ?? 0) - (a.nivel ?? 0) || a.created_at.localeCompare(b.created_at))
    .slice(0, n)
}

/** «Excel (5) · Explicar (4)» */
export const textoMejores = (hs: Habilidad[]) => hs.map((h) => `${h.habilidad} (${h.nivel})`).join(' · ')

/** Habilidades del alumno (D-044), para el Paso 1 y para mostrar el top 3 en Tres Sí y Paso 2. */
export function useHabilidades() {
  const { usuarioId } = useCuaderno()
  const filas = useFilas<Habilidad>('habilidades', { usuario_id: usuarioId })
  const top = useMemo(() => mejores(filas.filas), [filas.filas])
  return { ...filas, top }
}
