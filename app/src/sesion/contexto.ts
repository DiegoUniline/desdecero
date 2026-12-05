import { createContext, useContext } from 'react'
import type { Session } from '@supabase/supabase-js'

export interface EstadoSesion {
  cargando: boolean
  sesion: Session | null
  /** Nombre del alumno (tabla usuarios). */
  nombre: string | null
  /** true cuando el alumno llegó desde el enlace de «nueva contraseña». */
  recuperando: boolean
  salir: () => Promise<void>
}

export const ContextoSesion = createContext<EstadoSesion | null>(null)

export function useSesion(): EstadoSesion {
  const valor = useContext(ContextoSesion)
  if (!valor) throw new Error('useSesion debe usarse dentro de <ProveedorSesion>')
  return valor
}
