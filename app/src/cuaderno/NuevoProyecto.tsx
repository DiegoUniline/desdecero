import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { RESULTADO_IDEA } from '../lib/progreso'
import { Boton, Campo, Chip } from '../ui'
import { useCuaderno } from './contexto'
import { recordarProyecto } from './ultimoProyecto'

/** Nuevo proyecto: desde una idea de los Tres Sí o en blanco (D-018). */
export function NuevoProyecto({ alCerrar }: { alCerrar: () => void }) {
  const { ideas, proyectos, crearProyecto } = useCuaderno()
  const navegar = useNavigate()
  const dialogo = useRef<HTMLDialogElement>(null)
  const [nombre, setNombre] = useState('')
  const [creando, setCreando] = useState(false)
  const disponibles = ideas.filter((i) => i.activo && !proyectos.some((p) => p.activo && p.idea_id === i.id))

  useEffect(() => {
    dialogo.current?.showModal()
  }, [])

  async function crear(nombreProyecto: string, ideaId: string | null) {
    setCreando(true)
    const p = await crearProyecto(nombreProyecto, ideaId)
    setCreando(false)
    if (p) {
      recordarProyecto(p.id)
      alCerrar()
      navegar(`/proyecto/${p.id}/paso/2`)
    }
  }

  function enBlanco(e: FormEvent) {
    e.preventDefault()
    if (nombre.trim()) void crear(nombre.trim(), null)
  }

  return (
    <dialog ref={dialogo} className="dialogo" onClose={alCerrar} aria-labelledby="titulo-nuevo">
      <h2 id="titulo-nuevo">Nuevo proyecto</h2>
      <p className="paso__nota">Lo mejor es que nazca de una idea de tus Tres Sí.</p>
      {disponibles.length === 0 ? (
        <p className="paso__nota">
          No tienes ideas libres. <Link to="/tres-si" onClick={alCerrar}>Haz tu prueba de los Tres Sí</Link>.
        </p>
      ) : (
        <ul className="dialogo__lista">
          {disponibles.map((i) => (
            <li key={i.id}>
              <span>{i.idea}</span>
              {i.resultado && <Chip tono={RESULTADO_IDEA[i.resultado].tono}>{RESULTADO_IDEA[i.resultado].texto}</Chip>}
              <Boton disabled={creando} onClick={() => void crear(i.idea, i.id)}>Crear desde esta idea</Boton>
            </li>
          ))}
        </ul>
      )}
      <form className="dialogo__blanco" onSubmit={enBlanco}>
        <Campo etiqueta="O empieza en blanco: nombre del proyecto" value={nombre} onChange={(e) => setNombre(e.target.value)} />
        <Boton type="submit" variante="principal" disabled={!nombre.trim() || creando}>Crear en blanco</Boton>
      </form>
      <div className="dialogo__pie">
        <Boton onClick={() => dialogo.current?.close()}>Cancelar</Boton>
      </div>
    </dialog>
  )
}
