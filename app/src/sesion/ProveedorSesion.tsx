import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { ContextoSesion, type EstadoSesion } from './contexto'

export function ProveedorSesion({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Session | null>(null)
  const [cargando, setCargando] = useState(true)
  const [perfil, setPerfil] = useState<{ id: string; nombre: string | null } | null>(null)
  const [recuperando, setRecuperando] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSesion(data.session)
      setCargando(false)
    })
    const { data } = supabase.auth.onAuthStateChange((evento, nueva) => {
      setSesion(nueva)
      if (evento === 'PASSWORD_RECOVERY') setRecuperando(true)
      if (evento === 'SIGNED_OUT') setRecuperando(false)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const idUsuario = sesion?.user.id
  useEffect(() => {
    if (!idUsuario) return
    let vigente = true
    supabase
      .from('usuarios')
      .select('nombre')
      .eq('id', idUsuario)
      .maybeSingle()
      .then(({ data }) => {
        if (vigente) setPerfil({ id: idUsuario, nombre: data?.nombre ?? null })
      })
    return () => {
      vigente = false
    }
  }, [idUsuario])

  // El nombre solo vale si corresponde a la sesión actual (evita mostrar el de otra cuenta tras cambiar de usuario).
  const nombre = perfil && perfil.id === idUsuario ? perfil.nombre : null

  const salir = useCallback(async () => {
    await supabase.auth.signOut()
  }, [])

  const valor = useMemo<EstadoSesion>(
    () => ({ cargando, sesion, nombre, recuperando, salir }),
    [cargando, sesion, nombre, recuperando, salir],
  )
  return <ContextoSesion.Provider value={valor}>{children}</ContextoSesion.Provider>
}
