import { useMemo, type ReactNode } from 'react'
import { useFilas } from '../datos/useFilas'
import type { AvancePaso, Idea, PasoMetodo, Proyecto } from '../datos/tipos'
import { useSesion } from '../sesion/contexto'
import { ContextoCuaderno, type Cuaderno } from './contexto'

export function ProveedorCuaderno({ children }: { children: ReactNode }) {
  const usuarioId = useSesion().sesion?.user.id ?? ''
  const pasos = useFilas<PasoMetodo>('pasos_metodo', {}, { orden: { campo: 'numero' } })
  const proyectos = useFilas<Proyecto>('proyectos', { usuario_id: usuarioId }, { soloActivos: false, orden: { campo: 'created_at' } })
  const ideas = useFilas<Idea>('ideas', { usuario_id: usuarioId }, { soloActivos: false })
  const avances = useFilas<AvancePaso>('avance_pasos', { usuario_id: usuarioId })

  const valor = useMemo<Cuaderno>(
    () => ({
      cargando: pasos.cargando || proyectos.cargando || ideas.cargando || avances.cargando,
      usuarioId,
      pasos: pasos.filas,
      proyectos: proyectos.filas,
      ideas: ideas.filas,
      avances: avances.filas,
      recargarProyectos: proyectos.recargar,
      recargarIdeas: ideas.recargar,
      recargarAvances: avances.recargar,
      actualizarProyecto: proyectos.actualizar,
      crearProyecto: (nombre, ideaId) => proyectos.agregar({ usuario_id: usuarioId, nombre, idea_id: ideaId }),
    }),
    [pasos, proyectos, ideas, avances, usuarioId],
  )
  return <ContextoCuaderno.Provider value={valor}>{children}</ContextoCuaderno.Provider>
}
