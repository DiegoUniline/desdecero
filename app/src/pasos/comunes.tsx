import { useState, type FormEvent } from 'react'
import { Archive, Plus } from 'lucide-react'
import { Boton } from '../ui'

/** Renglón para agregar una fila escribiendo su dato principal (no se crean filas vacías). */
export function AgregarFila({ etiqueta, alAgregar }: { etiqueta: string; alAgregar: (texto: string) => Promise<unknown> }) {
  const [texto, setTexto] = useState('')
  const [enviando, setEnviando] = useState(false)
  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (!texto.trim()) return
    setEnviando(true)
    await alAgregar(texto.trim())
    setEnviando(false)
    setTexto('')
  }
  return (
    <form className="agregar-fila" onSubmit={enviar}>
      <input aria-label={etiqueta} placeholder={`${etiqueta}…`} value={texto} onChange={(e) => setTexto(e.target.value)} />
      <Boton type="submit" disabled={!texto.trim() || enviando}>
        <Plus size={16} aria-hidden /> Agregar
      </Boton>
    </form>
  )
}

/** Archivar = ocultar sin borrar (QPS-2/3/9). Pide confirmación diciendo qué pasa. */
export function BotonArchivar({ que, alArchivar }: { que: string; alArchivar: () => Promise<unknown> }) {
  return (
    <button
      type="button"
      className="icono-btn"
      aria-label={`Archivar ${que}`}
      title={`Archivar ${que}`}
      onClick={() => {
        if (window.confirm(`¿Archivar ${que}? Dejará de verse aquí, pero no se borra.`)) void alArchivar()
      }}
    >
      <Archive size={16} aria-hidden />
    </button>
  )
}
