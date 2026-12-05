import { useEffect } from 'react'

interface Props {
  mensaje: string
  tipo?: 'exito' | 'error'
  alCerrar: () => void
  duracionMs?: number
}

export function Toast({ mensaje, tipo = 'exito', alCerrar, duracionMs = 3500 }: Props) {
  useEffect(() => {
    const t = window.setTimeout(alCerrar, duracionMs)
    return () => window.clearTimeout(t)
  }, [alCerrar, duracionMs])

  return (
    <div className={`toast${tipo === 'error' ? ' toast--error' : ''}`} role={tipo === 'error' ? 'alert' : 'status'}>
      {mensaje}
    </div>
  )
}
