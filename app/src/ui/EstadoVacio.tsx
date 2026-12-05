import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

interface Props {
  icono: LucideIcon
  titulo: string
  texto?: string
  accion?: ReactNode
}

export function EstadoVacio({ icono: Icono, titulo, texto, accion }: Props) {
  return (
    <div className="vacio">
      <Icono className="vacio__icono" size={32} aria-hidden />
      <p className="vacio__titulo">{titulo}</p>
      {texto && <p>{texto}</p>}
      {accion}
    </div>
  )
}
