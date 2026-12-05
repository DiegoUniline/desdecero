import type { ReactNode } from 'react'

interface Props {
  tono: 'error' | 'exito' | 'info'
  children: ReactNode
}

/** Recuadro de mensaje dentro de la pantalla (errores con qué hacer, confirmaciones). */
export function Aviso({ tono, children }: Props) {
  return (
    <div className={`aviso aviso--${tono}`} role={tono === 'error' ? 'alert' : 'status'}>
      {tono === 'error' && <span aria-hidden>⚠ </span>}
      {children}
    </div>
  )
}
