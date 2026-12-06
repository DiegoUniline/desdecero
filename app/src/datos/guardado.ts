import { createContext, useContext } from 'react'
import type { EstadoGuardado } from '../ui'

export interface Guardado {
  estado: EstadoGuardado | null
  /** Registra una operación de guardado para mostrar «Guardando… / Guardado ✓ / No se guardó». */
  seguir: <T>(operacion: PromiseLike<T>) => Promise<T>
  /** Último mensaje de error humano, si lo hubo. */
  error: string | null
}

export const ContextoGuardado = createContext<Guardado | null>(null)

export function useGuardado(): Guardado {
  const v = useContext(ContextoGuardado)
  if (!v) throw new Error('useGuardado debe usarse dentro de <ProveedorGuardado>')
  return v
}
