import { useFilas } from '../datos/useFilas'
import type { Proyecto, UsuarioObjetivo } from '../datos/tipos'
import { Aviso, Chip, ControlGuardado, Tarjeta } from '../ui'
import { AgregarFila, BotonArchivar } from './comunes'
import { SI_NO, aSiNo, deSiNo } from './siNo'
import { PlantillaPaso } from './PlantillaPaso'
import { usePaso } from './usePaso'

type CampoMapa = keyof Pick<UsuarioObjetivo, 'persona_situacion' | 'piensa_siente' | 've_oye' | 'dice_hace' | 'le_frustra' | 'quiere_lograr' | 'donde_encontrarlo' | 'suposiciones'>

/** Paso 2 · ¿Para quién es? Grupos posibles, elección y mapa de empatía del elegido. */
export function Paso2({ proyecto }: { proyecto: Proyecto }) {
  const paso = usePaso(2, proyecto.id)
  const grupos = useFilas<UsuarioObjetivo>('usuarios_objetivo', { proyecto_id: proyecto.id })
  const elegido = grupos.filas.find((g) => g.elegido) ?? null

  const guardar = (g: UsuarioObjetivo, campo: keyof UsuarioObjetivo) => async (v: unknown) => {
    await paso.alEditar()
    await grupos.actualizar(g.id, { [campo]: v } as Partial<UsuarioObjetivo>)
  }

  /** Un solo grupo elegido por proyecto: al elegir uno se quita la marca a los demás. */
  async function elegir(g: UsuarioObjetivo, v: unknown) {
    await paso.alEditar()
    const si = deSiNo(v) === true
    if (si) for (const otro of grupos.filas.filter((x) => x.elegido && x.id !== g.id)) await grupos.actualizar(otro.id, { elegido: false })
    await grupos.actualizar(g.id, { elegido: deSiNo(v) })
  }

  const area = (campo: CampoMapa, etiqueta: string, ayuda?: string) =>
    elegido && <ControlGuardado tipo="area" etiqueta={etiqueta} ayuda={ayuda} valor={elegido[campo]} alGuardar={guardar(elegido, campo)} />

  return (
    <PlantillaPaso paso={paso} proyecto={proyecto.nombre}>
      <Tarjeta titulo="Grupos posibles">
        <p className="seccion__desc">Anota los grupos que podrían necesitar tu idea, contesta las tres preguntas y elige uno para empezar.</p>
        <table className="tabla-ed">
          <thead>
            <tr>
              <th style={{ width: '20%' }}>Grupo</th>
              <th>¿Quién lo usa?</th>
              <th>¿Quién paga?</th>
              <th>¿Puedo llegar a ellos?</th>
              <th>¿Tienen con qué pagar?</th>
              <th>¿Mis habilidades sirven?</th>
              <th>Elegido</th>
              <th className="acciones"><span className="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody>
            {grupos.filas.map((g) => (
              <tr key={g.id}>
                <td><ControlGuardado tipo="texto" etiqueta="Grupo" etiquetaOculta obligatorio valor={g.grupo} alGuardar={guardar(g, 'grupo')} /></td>
                <td><ControlGuardado tipo="texto" etiqueta="¿Quién lo usa?" etiquetaOculta valor={g.quien_usa} alGuardar={guardar(g, 'quien_usa')} /></td>
                <td><ControlGuardado tipo="texto" etiqueta="¿Quién paga?" etiquetaOculta valor={g.quien_paga} alGuardar={guardar(g, 'quien_paga')} /></td>
                <td><ControlGuardado tipo="opciones" etiqueta="¿Puedo llegar a ellos?" etiquetaOculta opciones={SI_NO} valor={aSiNo(g.puedo_llegar)} alGuardar={(v) => guardar(g, 'puedo_llegar')(deSiNo(v))} /></td>
                <td><ControlGuardado tipo="opciones" etiqueta="¿Tienen con qué pagar?" etiquetaOculta opciones={SI_NO} valor={aSiNo(g.tienen_con_que_pagar)} alGuardar={(v) => guardar(g, 'tienen_con_que_pagar')(deSiNo(v))} /></td>
                <td><ControlGuardado tipo="opciones" etiqueta="¿Mis habilidades sirven?" etiquetaOculta opciones={SI_NO} valor={aSiNo(g.habilidades_sirven)} alGuardar={(v) => guardar(g, 'habilidades_sirven')(deSiNo(v))} /></td>
                <td><ControlGuardado tipo="opciones" etiqueta="Elegido" etiquetaOculta opciones={SI_NO} valor={aSiNo(g.elegido)} alGuardar={(v) => elegir(g, v)} /></td>
                <td className="acciones"><BotonArchivar que={`el grupo «${g.grupo}»`} alArchivar={() => grupos.archivar(g.id)} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="tabla-ed__pie">
          <AgregarFila
            etiqueta="Nuevo grupo"
            alAgregar={async (texto) => {
              await paso.alEditar()
              await grupos.agregar({ proyecto_id: proyecto.id, grupo: texto })
            }}
          />
        </div>
      </Tarjeta>

      {elegido ? (
        <>
          <Tarjeta titulo={`Grupo elegido: ${elegido.grupo}`}>
            <ControlGuardado tipo="area" etiqueta="¿Por qué elegí este grupo?" valor={elegido.por_que_elegido} alGuardar={guardar(elegido, 'por_que_elegido')} />
          </Tarjeta>
          <Tarjeta titulo="Ponle cara: una persona real de ese grupo">
            <div className="rejilla-3">
              <ControlGuardado tipo="texto" etiqueta="Nombre" valor={elegido.persona_nombre} alGuardar={guardar(elegido, 'persona_nombre')} />
              <ControlGuardado tipo="entero" etiqueta="Edad" min={0} max={120} valor={elegido.persona_edad} alGuardar={guardar(elegido, 'persona_edad')} />
              <ControlGuardado tipo="texto" etiqueta="Dónde vive o trabaja" valor={elegido.persona_lugar} alGuardar={guardar(elegido, 'persona_lugar')} />
            </div>
            {area('persona_situacion', 'Su situación', 'Un día normal de esa persona.')}
          </Tarjeta>
          <Tarjeta titulo="Mapa de empatía">
            <div className="rejilla-2">
              {area('piensa_siente', '¿Qué piensa y siente?')}
              {area('ve_oye', '¿Qué ve y oye?')}
              {area('dice_hace', '¿Qué dice y hace?')}
              {area('le_frustra', '¿Qué le frustra?')}
              {area('quiere_lograr', '¿Qué quiere lograr?')}
              {area('donde_encontrarlo', '¿Dónde lo encuentro?')}
            </div>
            {area('suposiciones', 'Mis suposiciones (lo que todavía no he comprobado)')}
          </Tarjeta>
        </>
      ) : (
        grupos.filas.length > 0 && (
          <Aviso tono="info">
            Marca un grupo como <Chip tono="neutro">Elegido</Chip> para llenar su mapa de empatía.
          </Aviso>
        )
      )}
    </PlantillaPaso>
  )
}
