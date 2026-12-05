import type { HTMLAttributes, ReactNode } from 'react'

interface Props extends HTMLAttributes<HTMLElement> {
  titulo?: ReactNode
  etiqueta?: string
}

export function Tarjeta({ titulo, etiqueta, children, className, ...resto }: Props) {
  return (
    <section className={['tarjeta', className].filter(Boolean).join(' ')} {...resto}>
      {etiqueta && <span className="tarjeta__etiqueta">{etiqueta}</span>}
      {titulo && <h3 className="tarjeta__titulo">{titulo}</h3>}
      {children}
    </section>
  )
}
