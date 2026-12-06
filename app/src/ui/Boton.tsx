import type { ButtonHTMLAttributes } from 'react'

type Variante = 'principal' | 'secundario' | 'destructivo'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: Variante
  bloque?: boolean
}

export function Boton({ variante = 'secundario', bloque = false, className, type = 'button', ...resto }: Props) {
  const clases = ['boton', variante !== 'secundario' && `boton--${variante}`, bloque && 'boton--bloque', className]
    .filter(Boolean)
    .join(' ')
  return <button type={type} className={clases} {...resto} />
}
