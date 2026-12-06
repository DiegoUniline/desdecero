import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { mensajeDeErrorDatos } from '../lib/errores-datos'
import type { EstadoGuardado } from '../ui'
import { ContextoGuardado, type Guardado } from './guardado'

/** Las operaciones devuelven { error } de Supabase o lanzan; ambas se tratan como fallo. */
export function ProveedorGuardado({ children }: { children: ReactNode }) {
  const pendientes = useRef(0)
  const [estado, setEstado] = useState<EstadoGuardado | null>(null)
  const [error, setError] = useState<string | null>(null)

  const seguir = useCallback(async <T,>(operacion: PromiseLike<T>): Promise<T> => {
    pendientes.current += 1
    setEstado('guardando')
    try {
      const r = await operacion
      const errSupabase = (r as { error?: unknown } | null)?.error
      if (errSupabase) throw errSupabase
      pendientes.current -= 1
      if (pendientes.current === 0) {
        setEstado('guardado')
        setError(null)
      }
      return r
    } catch (e) {
      pendientes.current -= 1
      setEstado('error')
      setError(mensajeDeErrorDatos(e))
      throw e
    }
  }, [])

  const valor = useMemo<Guardado>(() => ({ estado, seguir, error }), [estado, seguir, error])
  return <ContextoGuardado.Provider value={valor}>{children}</ContextoGuardado.Provider>
}

