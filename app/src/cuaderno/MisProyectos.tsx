import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FolderOpen, Plus } from 'lucide-react'
import { useSesion } from '../sesion/contexto'
import type { Proyecto } from '../datos/tipos'
import { estadoDe, PASOS_DISPONIBLES, pasosTerminados, RESULTADO_IDEA, siguientePaso, TOTAL_PASOS } from '../lib/progreso'
import { Boton, Chip, EstadoVacio, Tarjeta } from '../ui'
import { useCuaderno } from './contexto'
import { NuevoProyecto } from './NuevoProyecto'
import { recordarProyecto } from './ultimoProyecto'
import './proyectos.css'

const ESTADO_TXT = { sin_iniciar: ['Sin iniciar', 'neutro'], en_progreso: ['En progreso', 'aviso'], terminado: ['Terminado', 'exito'] } as const

export function MisProyectos() {
  const { nombre } = useSesion()
  const { pasos, proyectos, ideas, avances, actualizarProyecto, cargando } = useCuaderno()
  const navegar = useNavigate()
  const [nuevo, setNuevo] = useState(false)
  const [verArchivados, setVerArchivados] = useState(false)
  const activos = proyectos.filter((p) => p.activo)
  const archivados = proyectos.filter((p) => !p.activo)
  const [txt, tono] = ESTADO_TXT[estadoDe(avances, pasos, 1, null)]

  if (cargando) return <p className="cargando" role="status">Cargando…</p>

  function abrir(p: Proyecto, n: number) {
    recordarProyecto(p.id)
    navegar(`/proyecto/${p.id}/paso/${n}`)
  }

  return (
    <div className="proyectos">
      <header className="proyectos__cabecera">
        <div>
          <p className="paso__kicker">Hola, {nombre ?? ''}</p>
          <h1 className="paso__titulo">Mis proyectos</h1>
        </div>
        <Boton variante="principal" onClick={() => setNuevo(true)}>
          <Plus size={16} aria-hidden /> Nuevo proyecto
        </Boton>
      </header>

      <Tarjeta className="proyectos__paso1">
        <div>
          <h2 className="tarjeta__titulo" style={{ margin: 0 }}>
            Paso 1 · Tú, el emprendedor <Chip tono={tono}>{txt}</Chip>
          </h2>
          <p className="paso__nota">Es tuyo y lo usan todos tus proyectos.</p>
        </div>
        <div className="proyectos__acciones">
          <Link className="boton" to="/tres-si">Tres Sí</Link>
          <Link className="boton" to="/paso-1">Abrir</Link>
        </div>
      </Tarjeta>

      {activos.length === 0 ? (
        <Tarjeta>
          <EstadoVacio
            icono={FolderOpen}
            titulo="Aún no tienes proyectos"
            texto="Empieza por el paso 1: conócete y haz tu prueba de los Tres Sí. Tu proyecto nace de una idea."
            accion={<Boton variante="principal" onClick={() => setNuevo(true)}>Crear mi primer proyecto</Boton>}
          />
        </Tarjeta>
      ) : (
        <div className="proyectos__rejilla">
          {activos.map((p) => {
            const idea = ideas.find((i) => i.id === p.idea_id)
            const res = idea?.resultado ? RESULTADO_IDEA[idea.resultado] : null
            const hechos = pasosTerminados(avances, pasos, p.id)
            const sig = siguientePaso(avances, pasos, p.id)
            const sigPaso = pasos.find((x) => x.numero === sig)
            return (
              <Tarjeta key={p.id} className="proyecto">
                <div className="proyecto__fila">
                  <TituloEditable proyecto={p} alGuardar={(nombreNuevo) => actualizarProyecto(p.id, { nombre: nombreNuevo })} />
                  {res && <Chip tono={res.tono}>{res.texto}</Chip>}
                </div>
                <p className="paso__nota">{idea ? `Nació de la idea «${idea.idea}»` : 'En blanco'}</p>
                <div className="barra" role="progressbar" aria-valuemin={0} aria-valuemax={TOTAL_PASOS} aria-valuenow={hechos} aria-label="Avance del método">
                  <span style={{ width: `${(hechos / TOTAL_PASOS) * 100}%` }} />
                </div>
                <p className="paso__nota">
                  {hechos} de {TOTAL_PASOS} pasos{sigPaso ? ` · siguiente: ${sigPaso.numero} · ${sigPaso.titulo}` : ` · pasos 1 a ${PASOS_DISPONIBLES.length} terminados`}
                </p>
                <div className="proyecto__fila">
                  <Boton variante="principal" onClick={() => abrir(p, sig ?? 2)}>Continuar</Boton>
                  <Boton
                    variante="destructivo"
                    onClick={() => {
                      if (window.confirm(`¿Archivar «${p.nombre}»? Se oculta de tu lista, pero no se borra: puedes restaurarlo desde «Archivados».`))
                        void actualizarProyecto(p.id, { activo: false })
                    }}
                  >
                    Archivar
                  </Boton>
                </div>
              </Tarjeta>
            )
          })}
        </div>
      )}

      {archivados.length > 0 && (
        <section className="proyectos__archivados">
          <button type="button" className="boton" onClick={() => setVerArchivados((v) => !v)} aria-expanded={verArchivados}>
            Archivados ({archivados.length})
          </button>
          {verArchivados && (
            <ul>
              {archivados.map((p) => (
                <li key={p.id}>
                  <span>{p.nombre}</span>
                  <Boton onClick={() => void actualizarProyecto(p.id, { activo: true })}>Restaurar</Boton>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {nuevo && <NuevoProyecto alCerrar={() => setNuevo(false)} />}
    </div>
  )
}

function TituloEditable({ proyecto, alGuardar }: { proyecto: Proyecto; alGuardar: (n: string) => Promise<unknown> }) {
  const [editando, setEditando] = useState(false)
  const [texto, setTexto] = useState(proyecto.nombre)
  if (!editando)
    return (
      <h2 className="proyecto__nombre">
        <button type="button" className="proyecto__renombrar" title="Renombrar" onClick={() => { setTexto(proyecto.nombre); setEditando(true) }}>
          {proyecto.nombre}
        </button>
      </h2>
    )
  const terminar = () => {
    setEditando(false)
    if (texto.trim() && texto.trim() !== proyecto.nombre) void alGuardar(texto.trim())
  }
  return (
    <input
      className="campo__control"
      aria-label="Nombre del proyecto"
      autoFocus
      value={texto}
      onChange={(e) => setTexto(e.target.value)}
      onBlur={terminar}
      onKeyDown={(e) => {
        if (e.key === 'Enter') terminar()
        if (e.key === 'Escape') setEditando(false)
      }}
    />
  )
}
