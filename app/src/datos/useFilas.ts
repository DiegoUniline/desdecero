import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { mensajeDeErrorDatos } from '../lib/errores-datos'
import { useGuardado } from './guardado'

type Valor = string | number | boolean | null
export type Filtros = Record<string, Valor | undefined>

interface Opciones {
  orden?: { campo: string; asc?: boolean }
  /** false = traer también archivados (activo=false). */
  soloActivos?: boolean
  /** No consultar hasta que haya datos para el filtro (p. ej. sin proyecto). */
  habilitado?: boolean
}

/**
 * Lee filas de una tabla (las políticas RLS limitan al alumno) y ofrece agregar, cambiar y archivar.
 * Nunca borra: archivar = activo=false (QPS-2/3/9).
 */
export function useFilas<T extends { id: string }>(tabla: string, filtros: Filtros, opciones: Opciones = {}) {
  const { orden, soloActivos = true, habilitado = true } = opciones
  const { seguir } = useGuardado()
  const [filas, setFilas] = useState<T[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const claveFiltros = JSON.stringify(filtros)
  const campoOrden = orden?.campo ?? 'created_at'
  const asc = orden?.asc ?? true

  const recargar = useCallback(async () => {
    if (!habilitado) {
      setFilas([])
      setCargando(false)
      return
    }
    let q = supabase.from(tabla).select('*')
    for (const [campo, valor] of Object.entries(JSON.parse(claveFiltros) as Filtros)) {
      if (valor === undefined) continue
      q = valor === null ? q.is(campo, null) : q.eq(campo, valor)
    }
    if (soloActivos) q = q.eq('activo', true)
    const { data, error: err } = await q.order(campoOrden, { ascending: asc })
    if (err) setError(mensajeDeErrorDatos(err))
    else {
      setError(null)
      setFilas((data ?? []) as T[])
    }
    setCargando(false)
  }, [tabla, claveFiltros, soloActivos, habilitado, campoOrden, asc])

  useEffect(() => {
    // Sincroniza con la base de datos (sistema externo) al montar o cambiar el filtro.
    let vigente = true
    void Promise.resolve().then(() => {
      if (vigente) void recargar()
    })
    return () => {
      vigente = false
    }
  }, [recargar])

  const agregar = useCallback(
    async (valores: Partial<T>): Promise<T | null> => {
      try {
        const { data } = await seguir(supabase.from(tabla).insert(valores as never).select('*').single())
        const fila = data as T
        setFilas((xs) => [...xs, fila])
        return fila
      } catch {
        return null
      }
    },
    [tabla, seguir],
  )

  /** Guarda solo los campos cambiados (QPS-11: el último guardado por campo gana) y toma los calculados de la BD. */
  const actualizar = useCallback(
    async (id: string, cambios: Partial<T>): Promise<boolean> => {
      setFilas((xs) => xs.map((f) => (f.id === id ? { ...f, ...cambios } : f)))
      try {
        const { data } = await seguir(supabase.from(tabla).update(cambios as never).eq('id', id).select('*').single())
        setFilas((xs) => xs.map((f) => (f.id === id ? (data as T) : f)))
        return true
      } catch {
        void recargar()
        return false
      }
    },
    [tabla, seguir, recargar],
  )

  const archivar = useCallback(
    async (id: string) => {
      const ok = await actualizar(id, { activo: false } as unknown as Partial<T>)
      if (ok && soloActivos) setFilas((xs) => xs.filter((f) => f.id !== id))
      return ok
    },
    [actualizar, soloActivos],
  )

  return { filas, cargando, error, recargar, agregar, actualizar, archivar, setFilas }
}
