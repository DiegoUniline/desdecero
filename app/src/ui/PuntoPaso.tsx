export type EstadoPaso = 'sin_iniciar' | 'en_progreso' | 'terminado'

const textos: Record<EstadoPaso, string> = {
  sin_iniciar: 'Sin iniciar',
  en_progreso: 'En progreso',
  terminado: 'Terminado',
}

export function PuntoPaso({ estado }: { estado: EstadoPaso }) {
  return <span className={`punto punto--${estado}`} role="img" aria-label={textos[estado]} title={textos[estado]} />
}
