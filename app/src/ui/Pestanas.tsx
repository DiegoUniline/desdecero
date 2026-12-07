import { useRef, type KeyboardEvent, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowRight, Check } from 'lucide-react'
import { Boton } from './Boton'

export interface Pestana {
  id: string
  etiqueta: string
  /** Avance corto, p. ej. «2 de 3». */
  avance?: string
  completa?: boolean
}

interface Props {
  pestanas: Pestana[]
  activa: string
  alCambiar: (id: string) => void
  /** Nombre del grupo para lectores de pantalla. */
  etiqueta: string
  children: ReactNode
}

/**
 * Una cosa por pantalla (D-063): pestañas numeradas en el orden del libro, con avance y ✓ por pestaña
 * para que nada se olvide aunque esté oculto. Patrón ARIA «tabs» con flechas, Inicio y Fin.
 */
export function Pestanas({ pestanas, activa, alCambiar, etiqueta, children }: Props) {
  const botones = useRef<(HTMLButtonElement | null)[]>([])
  const contenedor = useRef<HTMLDivElement>(null)
  const indice = Math.max(0, pestanas.findIndex((p) => p.id === activa))
  const siguiente = pestanas[indice + 1]
  const actual = pestanas[indice]

  const ir = (i: number, enfocar: boolean) => {
    const destino = pestanas[(i + pestanas.length) % pestanas.length]
    alCambiar(destino.id)
    if (enfocar) botones.current[(i + pestanas.length) % pestanas.length]?.focus()
  }

  const teclas = (e: KeyboardEvent) => {
    const mapa: Record<string, number> = { ArrowRight: indice + 1, ArrowLeft: indice - 1, Home: 0, End: pestanas.length - 1 }
    if (e.key in mapa) {
      e.preventDefault()
      ir(mapa[e.key], true)
    }
  }

  return (
    <div className="pestanas" ref={contenedor}>
      <div className="pestanas__lista" role="tablist" aria-label={etiqueta} onKeyDown={teclas}>
        {pestanas.map((p, i) => {
          const sel = i === indice
          return (
            <button
              key={p.id}
              ref={(el) => { botones.current[i] = el }}
              type="button"
              role="tab"
              id={`pestana-${p.id}`}
              aria-selected={sel}
              aria-controls={`panel-${p.id}`}
              tabIndex={sel ? 0 : -1}
              className={['pestanas__pestana', sel && 'pestanas__pestana--activa', p.completa && 'pestanas__pestana--completa'].filter(Boolean).join(' ')}
              onClick={() => ir(i, false)}
            >
              <span className="pestanas__numero" aria-hidden>
                {p.completa ? <Check size={14} strokeWidth={3} /> : i + 1}
              </span>
              <span className="pestanas__texto">
                <span className="pestanas__etiqueta">{p.etiqueta}</span>
                {p.avance && <span className="pestanas__avance">{p.avance}</span>}
              </span>
              {p.completa && <span className="sr-only"> (completa)</span>}
            </button>
          )
        })}
      </div>

      <div role="tabpanel" id={`panel-${actual.id}`} aria-labelledby={`pestana-${actual.id}`} className="pestanas__panel">
        {children}
        {siguiente && (
          <div className="pestanas__pie">
            <Boton
              variante="principal"
              onClick={() => {
                ir(indice + 1, false)
                contenedor.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
              }}
            >
              Siguiente: {siguiente.etiqueta} <ArrowRight size={16} aria-hidden />
            </Boton>
          </div>
        )}
      </div>
    </div>
  )
}

/** Pestaña activa guardada en la dirección (?parte=…): al recargar o compartir vuelves a la misma. */
export function usePestanaEnUrl(ids: string[]) {
  const [params, setParams] = useSearchParams()
  const pedida = params.get('parte')
  const activa = pedida && ids.includes(pedida) ? pedida : ids[0]
  const cambiar = (id: string) =>
    setParams((p) => {
      const n = new URLSearchParams(p)
      if (id === ids[0]) n.delete('parte')
      else n.set('parte', id)
      return n
    })
  return [activa, cambiar] as const
}
