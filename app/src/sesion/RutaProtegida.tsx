import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useSesion } from './contexto'

/** Sin sesión → Entrar, recordando a dónde iba para regresarlo después. */
export function RutaProtegida({ children }: { children: ReactNode }) {
  const { cargando, sesion } = useSesion()
  const ubicacion = useLocation()
  if (cargando) return <p className="cargando" role="status">Cargando…</p>
  if (!sesion) return <Navigate to="/entrar" replace state={{ desde: ubicacion.pathname + ubicacion.search }} />
  return <>{children}</>
}

/** Pantallas de acceso: con sesión ya no tiene sentido verlas. */
export function SoloSinSesion({ children }: { children: ReactNode }) {
  const { cargando, sesion, recuperando } = useSesion()
  if (cargando) return <p className="cargando" role="status">Cargando…</p>
  if (sesion && !recuperando) return <Navigate to="/" replace />
  return <>{children}</>
}
