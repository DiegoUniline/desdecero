export type TonoChip = 'exito' | 'aviso' | 'peligro' | 'info' | 'neutro'

interface Props {
  tono: TonoChip
  /** Siempre lleva texto: el color nunca es la única señal. */
  children: string
}

export function Chip({ tono, children }: Props) {
  return <span className={`chip chip--${tono}`}>{children}</span>
}
