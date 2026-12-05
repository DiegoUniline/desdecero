import type { ReactNode } from 'react'
import { Tarjeta } from '../../ui'
import './acceso.css'

interface Props {
  titulo: string
  subtitulo?: string
  children: ReactNode
  pie?: ReactNode
}

export function MarcoAcceso({ titulo, subtitulo, children, pie }: Props) {
  return (
    <main className="acceso">
      <div className="acceso__caja">
        <p className="acceso__marca">
          Desde <span>Cero</span>
        </p>
        <Tarjeta>
          <h1 className="acceso__titulo">{titulo}</h1>
          {subtitulo && <p className="acceso__sub">{subtitulo}</p>}
          <div style={{ marginTop: 'var(--e-5)' }}>{children}</div>
        </Tarjeta>
        {pie && <div className="acceso__pie">{pie}</div>}
      </div>
    </main>
  )
}
