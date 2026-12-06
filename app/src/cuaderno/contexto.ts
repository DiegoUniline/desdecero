import { createContext, useContext } from 'react'
import type { AvancePaso, Idea, PasoMetodo, Proyecto } from '../datos/tipos'

export interface Cuaderno {
  cargando: boolean
  usuarioId: string
  pasos: PasoMetodo[]
  /** Todos los proyectos del alumno, incluidos archivados. */
  proyectos: Proyecto[]
  ideas: Idea[]
  avances: AvancePaso[]
  recargarProyectos: () => Promise<void>
  recargarIdeas: () => Promise<void>
  recargarAvances: () => Promise<void>
  actualizarProyecto: (id: string, cambios: Partial<Proyecto>) => Promise<boolean>
  crearProyecto: (nombre: string, ideaId: string | null) => Promise<Proyecto | null>
}

export const ContextoCuaderno = createContext<Cuaderno | null>(null)

export function useCuaderno(): Cuaderno {
  const v = useContext(ContextoCuaderno)
  if (!v) throw new Error('useCuaderno debe usarse dentro de <ProveedorCuaderno>')
  return v
}
