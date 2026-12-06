import { useNavigate } from 'react-router-dom'
import { FolderPlus } from 'lucide-react'
import { useCuaderno } from '../cuaderno/contexto'
import { recordarProyecto } from '../cuaderno/ultimoProyecto'
import { useFilas } from '../datos/useFilas'
import type { Idea } from '../datos/tipos'
import { RESULTADO_IDEA } from '../lib/progreso'
import { Aviso, Boton, Chip, ControlGuardado, Tarjeta } from '../ui'
import { AgregarFila, BotonArchivar } from './comunes'
import { SI_NO } from './siNo'
import { PlantillaPaso } from './PlantillaPaso'
import { usePaso } from './usePaso'
import { MejoresHabilidades } from './MejoresHabilidades'

const NO_SE = [...SI_NO, { valor: 'no_se', texto: 'No sé' }]

/** Paso 1 · Prueba de los Tres Sí (las ideas son del alumno). */
export function TresSi() {
  const { usuarioId, proyectos, crearProyecto, recargarIdeas } = useCuaderno()
  const navegar = useNavigate()
  const paso = usePaso(1, null)
  const ideas = useFilas<Idea>('ideas', { usuario_id: usuarioId })

  const guardar = (idea: Idea, campo: keyof Idea) => async (v: unknown) => {
    await paso.alEditar()
    await ideas.actualizar(idea.id, { [campo]: v } as Partial<Idea>)
    void recargarIdeas()
  }

  async function crearDesde(idea: Idea) {
    const p = await crearProyecto(idea.idea, idea.id)
    if (p) {
      recordarProyecto(p.id)
      navegar(`/proyecto/${p.id}/paso/2`)
    }
  }

  return (
    <PlantillaPaso paso={paso} conChecklist={false}>
      <Tarjeta titulo="Tu prueba de los Tres Sí">
        <p className="seccion__desc">
          Escribe hasta tres ideas de negocio y contesta con honestidad. Para el tercer sí todavía no tienes pruebas, así que contesta con lo que sabes hoy: el paso 4 lo confirmará. <span className="guia__pag">p. 28</span>
        </p>
        <MejoresHabilidades pregunta="¿Lo sé hacer?" />
        <table className="tabla-ed">
          <thead>
            <tr>
              <th style={{ width: '24%' }}>Idea</th>
              <th>¿Lo sé hacer?</th>
              <th>¿Me gusta?</th>
              <th>¿Alguien lo paga?</th>
              <th style={{ width: '30%' }}>Comentario</th>
              <th>Lo que tengo es…</th>
              <th className="acciones"><span className="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody>
            {ideas.filas.map((idea) => {
              const res = idea.resultado ? RESULTADO_IDEA[idea.resultado] : null
              const yaEsProyecto = proyectos.some((p) => p.idea_id === idea.id && p.activo)
              const puedeCrear = idea.resultado === 'punto_cero' || idea.resultado === 'posible_punto_cero'
              return (
                <tr key={idea.id}>
                  <td><ControlGuardado tipo="area" crece etiqueta="Idea" etiquetaOculta obligatorio valor={idea.idea} alGuardar={guardar(idea, 'idea')} /></td>
                  <td><ControlGuardado tipo="opciones" etiqueta="¿Lo sé hacer?" etiquetaOculta opciones={SI_NO} valor={idea.lo_se_hacer} alGuardar={guardar(idea, 'lo_se_hacer')} /></td>
                  <td><ControlGuardado tipo="opciones" etiqueta="¿Me gusta?" etiquetaOculta opciones={SI_NO} valor={idea.me_gusta} alGuardar={guardar(idea, 'me_gusta')} /></td>
                  <td><ControlGuardado tipo="opciones" etiqueta="¿Alguien lo paga?" etiquetaOculta opciones={NO_SE} valor={idea.alguien_lo_paga} alGuardar={guardar(idea, 'alguien_lo_paga')} /></td>
                  <td><ControlGuardado tipo="area" crece etiqueta="Comentario" etiquetaOculta valor={idea.comentario} alGuardar={guardar(idea, 'comentario')} /></td>
                  <td>{res ? <Chip tono={res.tono}>{res.texto}</Chip> : <span className="paso__nota">Contesta las 3</span>}</td>
                  <td className="acciones">
                    {yaEsProyecto ? (
                      <span className="paso__nota">Ya es proyecto</span>
                    ) : puedeCrear ? (
                      <Boton onClick={() => void crearDesde(idea)}>
                        <FolderPlus size={16} aria-hidden /> Crear proyecto
                      </Boton>
                    ) : null}
                    <BotonArchivar que={`la idea «${idea.idea}»`} alArchivar={async () => { await ideas.archivar(idea.id); void recargarIdeas() }} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <div className="tabla-ed__pie pila" style={{ alignItems: 'stretch' }}>
          {ideas.filas.length >= 3 && <Aviso tono="info">El libro recomienda hasta tres ideas. Puedes agregar más, pero enfócate en las mejores.</Aviso>}
          <AgregarFila
            etiqueta="Nueva idea"
            alAgregar={async (texto) => {
              await paso.alEditar()
              await ideas.agregar({ usuario_id: usuarioId, idea: texto })
              void recargarIdeas()
            }}
          />
        </div>
      </Tarjeta>

      <Tarjeta titulo="Qué significa cada resultado">
        <ul className="lista-resultados">
          <li><Chip tono="neutro">Pasatiempo</Chip> talento + pasión, sin quien lo pague</li>
          <li><Chip tono="neutro">Chamba que cansa</Chip> talento + quien lo pague, sin pasión</li>
          <li><Chip tono="info">Sueño por aprender</Chip> pasión + quien lo pague, sin talento todavía</li>
          <li><Chip tono="exito">Punto Cero</Chip> los tres sí: de aquí nace tu proyecto</li>
          <li><Chip tono="aviso">Posible Punto Cero</Chip> los dos primeros sí y «no sé» si lo pagan: se valida en el paso 4</li>
        </ul>
      </Tarjeta>
    </PlantillaPaso>
  )
}
