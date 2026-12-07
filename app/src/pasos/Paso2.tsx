import { useState } from 'react'
import { useFilas } from '../datos/useFilas'
import type { Proyecto, UsuarioObjetivo } from '../datos/tipos'
import { Aviso, Chip, ControlGuardado, Pestanas, Tarjeta, usePestanaEnUrl } from '../ui'
import { AgregarFila, BotonArchivar } from './comunes'
import { SI_NO, aSiNo, deSiNo } from './siNo'
import { PlantillaPaso } from './PlantillaPaso'
import { usePaso } from './usePaso'
import { MejoresHabilidades } from './MejoresHabilidades'
import { herramienta, paginasDePasos } from './libro'

const MAX_ELEGIDOS = 2
const PARTES = ['grupos', 'mapa']
const CAMPOS_MAPA = ['por_que_elegido', 'persona_nombre', 'persona_situacion', 'piensa_siente', 've_oye', 'dice_hace', 'le_frustra', 'quiere_lograr', 'donde_encontrarlo'] as const

type CampoMapa = keyof Pick<UsuarioObjetivo, 'persona_situacion' | 'piensa_siente' | 've_oye' | 'dice_hace' | 'le_frustra' | 'quiere_lograr' | 'donde_encontrarlo' | 'suposiciones'>

/** Paso 2 · ¿Para quién es? Grupos posibles, elección y mapa de empatía del elegido. */
export function Paso2({ proyecto }: { proyecto: Proyecto }) {
  const paso = usePaso(2, proyecto.id)
  const [parte, irA] = usePestanaEnUrl(PARTES)
  const grupos = useFilas<UsuarioObjetivo>('usuarios_objetivo', { proyecto_id: proyecto.id })
  const elegidos = grupos.filas.filter((g) => g.elegido)
  const [aviso, setAviso] = useState<string | null>(null)
  const libro = paso.guia

  const guardar = (g: UsuarioObjetivo, campo: keyof UsuarioObjetivo) => async (v: unknown) => {
    await paso.alEditar()
    await grupos.actualizar(g.id, { [campo]: v } as Partial<UsuarioObjetivo>)
  }

  /** El libro: «Elige uno o dos grupos que pasen las tres preguntas» (p. 34). Un tercero no se marca. */
  async function elegir(g: UsuarioObjetivo, v: unknown) {
    const si = deSiNo(v) === true
    if (si && !g.elegido && elegidos.length >= MAX_ELEGIDOS) {
      setAviso(`El libro pide elegir uno o dos grupos (p. 34). Quita la marca de otro grupo para elegir «${g.grupo}».`)
      return false
    }
    setAviso(null)
    await paso.alEditar()
    await grupos.actualizar(g.id, { elegido: deSiNo(v) })
  }

  const llenos = elegidos.reduce((n, g) => n + CAMPOS_MAPA.filter((c) => g[c] !== null && String(g[c]).trim() !== '').length, 0)
  const totalMapa = elegidos.length * CAMPOS_MAPA.length

  return (
    <PlantillaPaso paso={paso} proyecto={proyecto.nombre} conCierre={parte === 'mapa'}>
      <Pestanas
        etiqueta="Partes del paso 2"
        activa={parte}
        alCambiar={irA}
        pestanas={[
          { id: 'grupos', etiqueta: 'Grupos posibles', avance: `${grupos.filas.length} de 10 · ${elegidos.length} elegido${elegidos.length === 1 ? '' : 's'}`, completa: grupos.filas.length >= 10 && elegidos.length > 0 },
          { id: 'mapa', etiqueta: 'Mapa de empatía', avance: totalMapa ? `${llenos} de ${totalMapa} campos` : 'Elige un grupo', completa: totalMapa > 0 && llenos === totalMapa },
        ]}
      >
      {parte === 'grupos' && (
      <Tarjeta titulo="Grupos posibles">
        <p className="seccion__desc">
          Lista grupos que conoces de cerca: por tu trabajo anterior, tu barrio, tu familia, tus aficiones. Escribe al menos diez. Filtra con tres preguntas y elige uno o dos grupos que pasen las tres. <span className="guia__pag">{paginasDePasos(libro, [1, 4])}</span>
        </p>
        <MejoresHabilidades pregunta="¿Mis habilidades les sirven?" />
        <table className="tabla-ed">
          <thead>
            <tr>
              <th style={{ width: '18%' }}>Grupo</th>
              <th style={{ width: '22%' }}>¿Quién lo usa?</th>
              <th style={{ width: '22%' }}>¿Quién paga?</th>
              <th>¿Puedo llegar a ellos?</th>
              <th>¿Tienen con qué pagar?</th>
              <th>¿Mis habilidades les sirven?</th>
              <th>Elegido</th>
              <th className="acciones"><span className="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody>
            {grupos.filas.map((g) => (
              <tr key={g.id}>
                <td><ControlGuardado tipo="area" crece etiqueta="Grupo" etiquetaOculta obligatorio valor={g.grupo} alGuardar={guardar(g, 'grupo')} /></td>
                <td><ControlGuardado tipo="area" crece etiqueta="¿Quién lo usa?" etiquetaOculta valor={g.quien_usa} alGuardar={guardar(g, 'quien_usa')} /></td>
                <td><ControlGuardado tipo="area" crece etiqueta="¿Quién paga?" etiquetaOculta valor={g.quien_paga} alGuardar={guardar(g, 'quien_paga')} /></td>
                <td><ControlGuardado tipo="opciones" etiqueta="¿Puedo llegar a ellos?" etiquetaOculta opciones={SI_NO} valor={aSiNo(g.puedo_llegar)} alGuardar={(v) => guardar(g, 'puedo_llegar')(deSiNo(v))} /></td>
                <td><ControlGuardado tipo="opciones" etiqueta="¿Tienen con qué pagar?" etiquetaOculta opciones={SI_NO} valor={aSiNo(g.tienen_con_que_pagar)} alGuardar={(v) => guardar(g, 'tienen_con_que_pagar')(deSiNo(v))} /></td>
                <td><ControlGuardado tipo="opciones" etiqueta="¿Mis habilidades les sirven?" etiquetaOculta opciones={SI_NO} valor={aSiNo(g.habilidades_sirven)} alGuardar={(v) => guardar(g, 'habilidades_sirven')(deSiNo(v))} /></td>
                <td><ControlGuardado tipo="opciones" etiqueta="Elegido" etiquetaOculta opciones={SI_NO} valor={aSiNo(g.elegido)} alGuardar={(v) => elegir(g, v)} /></td>
                <td className="acciones"><BotonArchivar que={`el grupo «${g.grupo}»`} alArchivar={() => grupos.archivar(g.id)} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="tabla-ed__pie">
          <span className="paso__nota">
            {grupos.filas.length} de 10 grupos · {elegidos.length} elegido{elegidos.length === 1 ? '' : 's'}
          </span>
        </div>
        {aviso && <Aviso tono="info">{aviso}</Aviso>}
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
      )}

      {parte === 'mapa' && elegidos.map((elegido) => (
        <MapaEmpatia key={elegido.id} elegido={elegido} guardar={guardar} titulo={herramienta(libro)} />
      ))}
      {parte === 'mapa' && elegidos.length === 0 && (
        <Aviso tono="info">
          En «Grupos posibles» marca uno o dos grupos como <Chip tono="neutro">Elegido</Chip> para llenar su mapa de empatía.
        </Aviso>
      )}
      </Pestanas>
    </PlantillaPaso>
  )
}

interface PropsMapa {
  elegido: UsuarioObjetivo
  guardar: (g: UsuarioObjetivo, campo: keyof UsuarioObjetivo) => (v: unknown) => Promise<void>
  titulo: string
}

/** Mapa de empatía de una persona concreta del grupo elegido. Preguntas y «qué buscas» literales del libro (p. 34). */
function MapaEmpatia({ elegido, guardar, titulo }: PropsMapa) {
  const area = (campo: CampoMapa, etiqueta: string, ayuda?: string) => (
    <ControlGuardado tipo="area" etiqueta={etiqueta} ayuda={ayuda} valor={elegido[campo]} alGuardar={guardar(elegido, campo)} />
  )
  return (
    <>
      <Tarjeta titulo={`Grupo elegido: ${elegido.grupo}`}>
        <ControlGuardado tipo="area" etiqueta="¿Por qué elegí este grupo? (una frase)" valor={elegido.por_que_elegido} alGuardar={guardar(elegido, 'por_que_elegido')} />
      </Tarjeta>
      <Tarjeta titulo={`${titulo || 'Mapa de empatía'} · ${elegido.grupo}`}>
        <p className="seccion__desc">Describe a una persona concreta de ese grupo. Ponle nombre, edad, lugar y situación. Por ahora llénalo con lo que sabes o supones: en el paso 4 vas a comprobar qué parte era cierta.</p>
        <div className="rejilla-3">
          <ControlGuardado tipo="texto" etiqueta="Nombre" valor={elegido.persona_nombre} alGuardar={guardar(elegido, 'persona_nombre')} />
          <ControlGuardado tipo="entero" etiqueta="Edad" min={0} max={120} valor={elegido.persona_edad} alGuardar={guardar(elegido, 'persona_edad')} />
          <ControlGuardado tipo="texto" etiqueta="Lugar" valor={elegido.persona_lugar} alGuardar={guardar(elegido, 'persona_lugar')} />
        </div>
        {area('persona_situacion', 'Situación: ¿a qué se dedica?')}
        <div className="rejilla-2">
          {area('piensa_siente', '¿Qué piensa y siente?', 'Sus preocupaciones, lo que le quita el sueño, lo que desea.')}
          {area('ve_oye', '¿Qué ve y qué oye?', 'Su entorno: qué ofrecen otros, qué hacen sus conocidos. Lo que le dicen sus clientes, su familia, sus empleados.')}
          {area('dice_hace', '¿Qué dice y hace?', 'Cómo se comporta, cómo resuelve hoy sus problemas.')}
          {area('le_frustra', '¿Qué le duele?', 'Miedos, frustraciones, obstáculos.')}
          {area('quiere_lograr', '¿Qué ganaría?', 'Lo que para él sería un éxito, medido a su manera.')}
          {area('donde_encontrarlo', 'Dónde lo encuentro')}
        </div>
        {area('suposiciones', 'Lo que todavía es suposición (lo compruebas en el paso 4)')}
      </Tarjeta>
    </>
  )
}
