import { useState, type KeyboardEvent } from 'react'
import { Plus } from 'lucide-react'
import { Boton, Chip } from '../ui'
import { BotonArchivar } from './comunes'

export interface Elemento {
  id: string
  texto: string
}

interface Props {
  titulo: string
  ayuda?: string
  /** Cuántas pide el libro («tres evidencias», «tres amenazas»). Sin meta del libro: solo se cuenta. */
  meta?: number
  elementos: Elemento[]
  alAgregar: (texto: string) => Promise<unknown>
  alArchivar: (id: string) => Promise<unknown>
  /** «Nueva evidencia», «Nueva amenaza»… (etiqueta accesible de la caja). */
  etiquetaNueva: string
}

/** Lista que se llena escribiendo y dando Enter, con contador «N de meta» (D-050: medible, fácil, sin texto perdido). */
export function ListaContada({ titulo, ayuda, meta, elementos, alAgregar, alArchivar, etiquetaNueva }: Props) {
  const [texto, setTexto] = useState('')
  const [aviso, setAviso] = useState<string | null>(null)
  const n = elementos.length

  async function agregar() {
    const valor = texto.trim()
    if (!valor) return
    if (elementos.some((e) => e.texto.trim().toLowerCase() === valor.toLowerCase())) {
      setAviso('Ya la tienes en la lista.')
      return
    }
    setTexto('')
    setAviso(null)
    await alAgregar(valor)
  }
  function alTeclear(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      void agregar()
    }
  }

  return (
    <section className="lista-contada" aria-label={titulo}>
      <header className="foda__cabeza">
        <h4>{titulo}</h4>
        <Chip tono={meta && n >= meta ? 'exito' : 'neutro'}>{meta ? `${n} de ${meta}` : `${n}`}</Chip>
      </header>
      {ayuda && <p className="paso__nota">{ayuda}</p>}
      <ul className="habilidades__lista" aria-label={`Lista de ${titulo}`}>
        {elementos.map((e) => (
          <li key={e.id} className="habilidad">
            <span className="habilidad__nombre">{e.texto}</span>
            <BotonArchivar que={`«${e.texto}»`} alArchivar={() => alArchivar(e.id)} />
          </li>
        ))}
      </ul>
      <div className="agregar-fila">
        <input
          aria-label={etiquetaNueva}
          placeholder="Escribe una y da Enter…"
          value={texto}
          onChange={(e) => {
            setTexto(e.target.value)
            setAviso(null)
          }}
          onKeyDown={alTeclear}
        />
        <Boton onClick={() => void agregar()} disabled={!texto.trim()} aria-label={`Agregar a ${titulo}`}>
          <Plus size={16} aria-hidden />
        </Boton>
      </div>
      {aviso && <Chip tono="aviso">{aviso}</Chip>}
    </section>
  )
}
