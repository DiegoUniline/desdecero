import { Check, LoaderCircle, TriangleAlert } from 'lucide-react'

export type EstadoGuardado = 'guardando' | 'guardado' | 'error'

export function IndicadorGuardado({ estado }: { estado: EstadoGuardado }) {
  if (estado === 'guardando')
    return (
      <span className="guardado" role="status">
        <LoaderCircle size={14} aria-hidden /> Guardando…
      </span>
    )
  if (estado === 'error')
    return (
      <span className="guardado guardado--error" role="alert">
        <TriangleAlert size={14} aria-hidden /> No se guardó. Revisa tu conexión y vuelve a intentar.
      </span>
    )
  return (
    <span className="guardado" role="status">
      Guardado <Check size={14} aria-hidden />
    </span>
  )
}
