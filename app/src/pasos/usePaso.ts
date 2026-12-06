import { useCallback, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useCuaderno } from '../cuaderno/contexto'
import { useGuardado } from '../datos/guardado'
import { useFilas } from '../datos/useFilas'
import type { AvanceChecklist, AvancePaso, ChecklistItem, EstadoAvance, GuiaPaso } from '../datos/tipos'

/** Avance y checklist de un paso. Paso 1 → del alumno; pasos 2–12 → del proyecto (D-018). */
export function usePaso(numero: number, proyectoId: string | null) {
  const { pasos, avances, usuarioId, recargarAvances } = useCuaderno()
  const { seguir } = useGuardado()
  const paso = pasos.find((p) => p.numero === numero) ?? null
  const proyecto = numero === 1 ? null : proyectoId
  const avance = useMemo(
    () => avances.find((a) => paso && a.paso_id === paso.id && a.proyecto_id === proyecto) ?? null,
    [avances, paso, proyecto],
  )
  const items = useFilas<ChecklistItem>('checklist_items', { paso_id: paso?.id }, { habilitado: !!paso, orden: { campo: 'orden' } })
  const guia = useFilas<GuiaPaso>('guia_pasos', { paso_id: paso?.id }, { habilitado: !!paso, orden: { campo: 'orden' } })
  const marcas = useFilas<AvanceChecklist>('avance_checklist', { avance_paso_id: avance?.id }, { habilitado: !!avance })

  /** Crea el avance si no existe (estado en progreso) y devuelve su id. */
  const asegurarAvance = useCallback(async (): Promise<string | null> => {
    if (avance) return avance.id
    if (!paso) return null
    try {
      const { data } = await seguir(
        supabase
          .from('avance_pasos')
          .upsert({ usuario_id: usuarioId, proyecto_id: proyecto, paso_id: paso.id, estado: 'en_progreso' }, { onConflict: 'usuario_id,proyecto_id,paso_id' })
          .select('*')
          .single(),
      )
      await recargarAvances()
      return (data as AvancePaso).id
    } catch {
      return null
    }
  }, [avance, paso, proyecto, usuarioId, seguir, recargarAvances])

  /** Cualquier edición en el paso lo marca «en progreso» si no había empezado. */
  const alEditar = useCallback(async () => {
    if (!avance) await asegurarAvance()
  }, [avance, asegurarAvance])

  const cambiarEstado = useCallback(
    async (estado: EstadoAvance) => {
      const id = await asegurarAvance()
      if (!id) return
      try {
        await seguir(supabase.from('avance_pasos').update({ estado }).eq('id', id))
        await recargarAvances()
      } catch {
        /* el indicador ya muestra el error */
      }
    },
    [asegurarAvance, seguir, recargarAvances],
  )

  // La casilla cambia al instante; si el guardado falla, vuelve a lo que diga la BD.
  const [enVuelo, setEnVuelo] = useState<Record<string, boolean>>({})
  const marcarCasilla = useCallback(
    async (itemId: string, marcado: boolean) => {
      setEnVuelo((m) => ({ ...m, [itemId]: marcado }))
      try {
        const avanceId = await asegurarAvance()
        if (!avanceId) return
        const existente = marcas.filas.find((m) => m.checklist_item_id === itemId)
        if (existente) await marcas.actualizar(existente.id, { marcado })
        else {
          await marcas.agregar({ avance_paso_id: avanceId, checklist_item_id: itemId, marcado })
          await marcas.recargar()
        }
      } finally {
        setEnVuelo((m) => {
          const resto = { ...m }
          delete resto[itemId]
          return resto
        })
      }
    },
    [asegurarAvance, marcas],
  )

  return {
    paso,
    estado: (avance?.estado ?? 'sin_iniciar') as EstadoAvance,
    items: items.filas,
    /** Texto literal del libro con su página (D-043). */
    guia: guia.filas,
    marcado: (itemId: string) => enVuelo[itemId] ?? marcas.filas.some((m) => m.checklist_item_id === itemId && m.marcado),
    marcarCasilla,
    terminar: () => cambiarEstado('terminado'),
    reabrir: () => cambiarEstado('en_progreso'),
    alEditar,
  }
}
