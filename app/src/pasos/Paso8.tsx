import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useCuaderno } from '../cuaderno/contexto'
import { useGuardado } from '../datos/guardado'
import { useFilas } from '../datos/useFilas'
import type { DecisionVuelta, Ofrecimiento, PiezaCambiada, Proyecto, Prueba, PruebaAlcance, PruebaDolor } from '../datos/tipos'
import { supabase } from '../lib/supabase'
import { fecha } from '../lib/formato'
import { Aviso, Boton, Campo, Chip, ControlGuardado, Pestanas, Tarjeta, usePestanaEnUrl, type Pestana } from '../ui'
import { PlantillaPaso } from './PlantillaPaso'
import { hoyMx, marcador, type EstadoMeta } from './paso7'
import { DECISIONES, LIMITE_SUGERIDO, PIEZAS, bitacora, decisionSugerida, limiteDe, puedeAbrirVuelta } from './paso8'
import { usePaso } from './usePaso'

const PARTES = ['bitacora', 'decision', 'nueva']

const CHIP: Record<EstadoMeta, { tono: 'exito' | 'aviso' | 'info' | 'neutro'; texto: string }> = {
  alcanzada: { tono: 'exito', texto: 'Alcanzó la meta' },
  no_alcanzada: { tono: 'aviso', texto: 'No alcanzó la meta' },
  en_curso: { tono: 'info', texto: 'En curso' },
  sin_meta: { tono: 'neutro', texto: 'Sin meta' },
}

/**
 * Paso 8 · Reingeniería de la idea (R2, D-060). Textos del libro pp. 82–86; una parte por pestaña (D-063).
 * La decisión se guarda en la vuelta actual; una vuelta nueva copia la anterior y cambia UNA pieza (reglas 017).
 */
export function Paso8({ proyecto }: { proyecto: Proyecto }) {
  const { actualizarProyecto } = useCuaderno()
  const paso = usePaso(8, proyecto.id)
  const [parte, irA] = usePestanaEnUrl(PARTES)
  // El aviso de «vuelta abierta» vive aquí: al recargar, la vuelta actual cambia y el formulario se reinicia.
  const [abierta, setAbierta] = useState<{ tono: 'exito' | 'error'; texto: string } | null>(null)
  const pruebas = useFilas<Prueba>('pruebas', { proyecto_id: proyecto.id }, { orden: { campo: 'numero', asc: false } })
  const actual = pruebas.filas[0]
  // Las políticas RLS ya limitan a lo del alumno; se filtran por las vueltas de este proyecto.
  const todos = useFilas<Ofrecimiento>('ofrecimientos', {})
  // No se muestra un resultado hasta tener vueltas y ofrecimientos (evita un «0 de 5» falso al cargar).
  const listo = !pruebas.cargando && !todos.cargando
  const ids = new Set(pruebas.filas.map((p) => p.id))
  const ofs = todos.filas.filter((o) => ids.has(o.prueba_id))
  const hoy = hoyMx()
  const limite = limiteDe(proyecto.limite_vueltas)
  const filas = bitacora(pruebas.filas, ofs, hoy)
  const mActual = actual ? marcador(actual, ofs.filter((o) => o.prueba_id === actual.id), hoy) : null
  const sugerida = actual && mActual ? decisionSugerida(mActual, actual.numero, limite) : null

  async function decidir(d: DecisionVuelta) {
    if (!actual || actual.decision === d) return
    await paso.alEditar()
    await pruebas.actualizar(actual.id, { decision: d })
  }

  const pestanas: Pestana[] = [
    { id: 'bitacora', etiqueta: 'Bitácora de vueltas', avance: actual ? `Vuelta ${actual.numero} de ${limite}` : 'Sin vueltas', completa: pruebas.filas.length > 1 },
    { id: 'decision', etiqueta: 'Tu decisión', avance: actual?.decision ? DECISIONES.find((d) => d.valor === actual.decision)!.nombre : 'Sin decidir', completa: !!actual?.decision },
    { id: 'nueva', etiqueta: 'Nueva vuelta', avance: `Límite: ${limite}`, completa: proyecto.limite_vueltas !== null && (pruebas.filas.length > 1 || actual?.decision === 'detenerte') },
  ]

  return (
    <PlantillaPaso paso={paso} proyecto={proyecto.nombre} conCierre={parte === 'nueva'}>
      <Pestanas pestanas={pestanas} activa={parte} alCambiar={irA} etiqueta="Partes del paso 8">
        {!pruebas.cargando && !actual && (
          <Aviso tono="info">
            La reingeniería parte de tu prueba del paso 7. <Link to={`/proyecto/${proyecto.id}/paso/7`}>Ir al paso 7</Link>
          </Aviso>
        )}

        {parte === 'bitacora' && listo && actual && (
          <Tarjeta titulo={<>La herramienta: la bitácora de vueltas <span className="tarjeta__pag">p. 84</span></>}>
            <p className="seccion__desc">
              Esta tabla es tu memoria. Dentro de seis meses te va a explicar por qué tu negocio es como es. <span className="guia__pag">p. 84</span>
            </p>
            <table className="tabla-ed tabla-bitacora">
              <thead>
                <tr>
                  <th className="num">Vuelta</th>
                  <th>Qué cambié</th>
                  <th>Por qué</th>
                  <th>Meta</th>
                  <th>Resultado</th>
                  <th>Decisión</th>
                </tr>
              </thead>
              <tbody>
                {filas.map((f) => (
                  <tr key={f.prueba.id}>
                    <td className="num">{f.prueba.numero}</td>
                    <td>{f.queCambie || '—'}</td>
                    <td>{f.prueba.por_que || '—'}</td>
                    <td>
                      {f.meta || '—'}
                      {f.prueba.meta_fecha && <span className="paso__nota"> · al {fecha(`${f.prueba.meta_fecha}T12:00:00`)}</span>}
                    </td>
                    <td>
                      {f.m.estado !== 'sin_meta' && <strong>{f.m.enPlazo} de {f.m.meta} </strong>}
                      <Chip tono={CHIP[f.m.estado].tono}>{CHIP[f.m.estado].texto}</Chip>
                    </td>
                    <td>{f.prueba.decision ? DECISIONES.find((d) => d.valor === f.prueba.decision)!.nombre : <span className="paso__nota">Sin decidir</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="paso__nota">
              Lo que dicen no es lo que pagan. Cuando decidas qué cambiar, pesa más lo que hicieron tus clientes que lo que opinaron. <span className="guia__pag">p. 86</span>
            </p>
          </Tarjeta>
        )}

        {parte === 'decision' && listo && actual && mActual && (
          <Tarjeta titulo={<>Las tres decisiones <span className="tarjeta__pag">p. 83</span></>}>
            <p className="seccion__desc">
              Cada vuelta del ciclo termina en una de tres decisiones: <span className="guia__pag">p. 82</span>
            </p>
            <p className="marcador-corto">
              <strong>Vuelta {actual.numero}:</strong>
              {mActual.estado !== 'sin_meta' && <span>{mActual.enPlazo} de {mActual.meta} {actual.meta_que_mide}</span>}
              <Chip tono={CHIP[mActual.estado].tono}>{CHIP[mActual.estado].texto}</Chip>
              <Link to={`/proyecto/${proyecto.id}/paso/7?parte=resultado`}>Ver el resultado en el paso 7</Link>
            </p>
            {(mActual.estado === 'en_curso' || mActual.estado === 'sin_meta') && (
              <Aviso tono="info">Todavía no hay con qué comparar: {mActual.estado === 'sin_meta' ? 'escribe tu meta en el paso 7' : 'no ha llegado la fecha de tu meta'}. Puedes decidir de todos modos.</Aviso>
            )}
            <div className="tipos-producto" role="radiogroup" aria-label="Tu decisión">
              {DECISIONES.map((d) => {
                const sel = actual.decision === d.valor
                return (
                  <button key={d.valor} type="button" role="radio" aria-checked={sel} className={`tipo-producto${sel ? ' tipo-producto--elegido' : ''}`} onClick={() => void decidir(d.valor)}>
                    <span className="tipo-producto__nombre">
                      {d.nombre} {sugerida === d.valor && <Chip tono="info">Sugerida</Chip>}
                    </span>
                    <span className="tipo-producto__sirve">
                      <span className="tipo-producto__rotulo">Cuándo</span> {d.cuando}
                    </span>
                    <span className="tipo-producto__quees">
                      <span className="tipo-producto__rotulo">Qué haces</span> {d.haces}
                    </span>
                  </button>
                )
              })}
            </div>
            {sugerida && <p className="paso__nota">La sugerida sale de comparar tus compromisos con tu meta; la decisión es tuya.</p>}
            {actual.decision === 'detenerte' && (
              <Aviso tono="info">
                Detenerte a tiempo te deja dinero, tiempo y aprendizaje para la siguiente idea. (p. 86) Tu proyecto y tu bitácora se quedan como están.{' '}
                <Link to={`/proyecto/${proyecto.id}/paso/2`}>Ir al paso 2 (otro grupo)</Link> · <Link to={`/proyecto/${proyecto.id}/paso/3`}>Ir al paso 3 (otro dolor)</Link>
              </Aviso>
            )}
            {actual.decision === 'seguir' && <Aviso tono="exito">Mejoras detalles y pasas al paso 9. Si quieres probar un ajuste, abre una vuelta nueva.</Aviso>}
            {actual.decision === 'cambiar_rumbo' && (
              <Aviso tono="info">
                A cambiar de rumbo se le llama en inglés pivot. No es un fracaso: es usar lo que aprendiste para apuntar mejor. (p. 83) <Boton onClick={() => irA('nueva')}>Abrir la nueva vuelta</Boton>
              </Aviso>
            )}
          </Tarjeta>
        )}

        {parte === 'nueva' && listo && actual && (
          <Tarjeta titulo={<>Nueva vuelta <span className="tarjeta__pag">pp. 83–84</span></>}>
            <div className="rejilla-2">
              <div className="lista-contada">
                <ControlGuardado
                  tipo="entero"
                  etiqueta="Tu límite de vueltas"
                  ayuda="Pon un límite de vueltas. Por ejemplo: tres vueltas o lo que dure tu pista de aterrizaje del paso 1. Si se acaba sin compromisos reales, toca detenerse. (p. 84)"
                  placeholder={String(LIMITE_SUGERIDO)}
                  min={1}
                  max={20}
                  valor={proyecto.limite_vueltas}
                  alGuardar={async (v) => {
                    await paso.alEditar()
                    await actualizarProyecto(proyecto.id, { limite_vueltas: v as number | null })
                  }}
                />
              </div>
              <p className="contador-vueltas" aria-live="polite">
                Vuelta {actual.numero} de {limite}
              </p>
            </div>
            {abierta && (
              <Aviso tono={abierta.tono}>
                {abierta.texto} <Link to={`/proyecto/${proyecto.id}/paso/7`}>Ir al paso 7</Link>
              </Aviso>
            )}
            {actual.numero >= limite && (
              <Aviso tono="info">Llegaste a tu límite de {limite} vueltas. Si se acaba sin compromisos reales, toca detenerse. (p. 84)</Aviso>
            )}
            {!puedeAbrirVuelta(actual) ? (
              <Aviso tono="info">
                {actual.decision === 'detenerte'
                  ? 'Decidiste detenerte: en este proyecto ya no se abren vueltas. Tu bitácora se queda.'
                  : `Primero decide la vuelta ${actual.numero}: seguir, cambiar de rumbo o detenerte.`}{' '}
                {!actual.decision && <Boton onClick={() => irA('decision')}>Ir a «Tu decisión»</Boton>}
              </Aviso>
            ) : (
              <FormVuelta key={actual.id} anterior={actual} limite={limite} alAbrir={async (r) => { setAbierta(r); await pruebas.recargar() }} alEditar={paso.alEditar} proyectoId={proyecto.id} />
            )}
          </Tarjeta>
        )}
      </Pestanas>
    </PlantillaPaso>
  )
}


interface PropsForm {
  proyectoId: string
  anterior: Prueba
  limite: number
  alAbrir: (r: { tono: 'exito' | 'error'; texto: string }) => Promise<unknown>
  alEditar: () => Promise<unknown>
}

/** Abre la vuelta siguiente: UNA pieza, su porqué y una meta nueva; copia lo demás de la vuelta anterior (pp. 83–84). */
function FormVuelta({ proyectoId, anterior, limite, alAbrir, alEditar }: PropsForm) {
  const { seguir } = useGuardado()
  const dolores = useFilas<PruebaDolor>('prueba_dolores', { prueba_id: anterior.id })
  const alcance = useFilas<PruebaAlcance>('prueba_alcance', { prueba_id: anterior.id })
  const [pieza, setPieza] = useState<PiezaCambiada | ''>('')
  const [queCambie, setQueCambie] = useState('')
  const [porQue, setPorQue] = useState('')
  const [metaQue, setMetaQue] = useState(anterior.meta_que_mide ?? '')
  const [metaCuanto, setMetaCuanto] = useState('')
  const [metaFecha, setMetaFecha] = useState('')
  const [enviando, setEnviando] = useState(false)
  const n = anterior.numero + 1
  const cuanto = Number.parseInt(metaCuanto, 10)
  const listo = !!pieza && !!porQue.trim() && !!metaQue.trim() && cuanto > 0 && !!metaFecha

  async function abrir(e: FormEvent) {
    e.preventDefault()
    if (!listo || enviando) return
    setEnviando(true)
    await alEditar()
    try {
      const { data } = await seguir(
        supabase
          .from('pruebas')
          .insert({
            proyecto_id: proyectoId,
            numero: n,
            tipo: anterior.tipo,
            pieza_cambiada: pieza,
            que_cambie: queCambie.trim() || null,
            por_que: porQue.trim(),
            precio_prueba: anterior.precio_prueba,
            forma_pago: anterior.forma_pago,
            meta_que_mide: metaQue.trim(),
            meta_cuanto: cuanto,
            meta_fecha: metaFecha,
          } as never)
          .select('id')
          .single(),
      )
      const nueva = (data as { id: string }).id
      // Copia de la vuelta anterior: dolores e incluye/no incluye (lo demás ya viaja en la fila).
      const copias = await Promise.allSettled([
        dolores.filas.length ? seguir(supabase.from('prueba_dolores').insert(dolores.filas.map((d) => ({ prueba_id: nueva, dolor_id: d.dolor_id })) as never)) : null,
        alcance.filas.length ? seguir(supabase.from('prueba_alcance').insert(alcance.filas.map((a) => ({ prueba_id: nueva, tipo: a.tipo, texto: a.texto })) as never)) : null,
      ])
      setEnviando(false)
      await alAbrir(
        copias.some((c) => c.status === 'rejected')
          ? { tono: 'error', texto: `Abriste la vuelta ${n}, pero no se copiaron todos los dolores o las listas. Revísalos en el paso 7.` }
          : { tono: 'exito', texto: `Abriste la vuelta ${n}. Ajusta en el paso 7 lo que cambia y vuelve a ofrecer.` },
      )
    } catch {
      // El mensaje de la regla (BD) ya se muestra arriba, en el indicador de guardado.
      setEnviando(false)
    }
  }

  return (
    <form className="form-vuelta pila" onSubmit={abrir} aria-label={`Abrir la vuelta ${n}`}>
      <h4>
        Vuelta {n} de {limite}
      </h4>
      <p className="seccion__desc">
        Cuando cambias de rumbo, cambia una sola pieza a la vez, para saber qué fue lo que funcionó: <span className="guia__pag">p. 83</span>
      </p>
      <div className="tipos-producto" role="radiogroup" aria-label="La pieza que cambias">
        {PIEZAS.map((p) => (
          <button key={p.valor} type="button" role="radio" aria-checked={pieza === p.valor} className={`tipo-producto${pieza === p.valor ? ' tipo-producto--elegido' : ''}`} onClick={() => setPieza(p.valor)}>
            <span className="tipo-producto__nombre">{p.nombre}</span>
            <span className="tipo-producto__sirve">
              <span className="tipo-producto__rotulo">Ejemplo</span> {p.ejemplo}
            </span>
          </button>
        ))}
      </div>
      <div className="rejilla-2">
        <Campo etiqueta="Qué cambia" multilinea rows={2} value={queCambie} onChange={(e) => setQueCambie(e.target.value)} />
        <Campo etiqueta="Por qué crees que ese cambio va a mejorar el resultado" multilinea rows={2} required value={porQue} onChange={(e) => setPorQue(e.target.value)} />
      </div>
      <p className="seccion__desc">
        Define una meta nueva para la siguiente vuelta, con número y plazo. <span className="guia__pag">p. 84</span>
      </p>
      <div className="rejilla-3">
        <Campo etiqueta="Qué vas a medir" required value={metaQue} onChange={(e) => setMetaQue(e.target.value)} />
        <Campo etiqueta="Cuánto es suficiente" required inputMode="numeric" value={metaCuanto} onChange={(e) => setMetaCuanto(e.target.value)} />
        <Campo etiqueta="En cuánto tiempo" required type="date" value={metaFecha} onChange={(e) => setMetaFecha(e.target.value)} />
      </div>
      <p className="paso__nota">
        Se copian de la vuelta {anterior.numero}: el tipo de producto mínimo, el precio, la forma de pago, los dolores y las listas de incluye / no incluye. Lo cambias en el paso 7.
      </p>
      <div>
        <Boton type="submit" variante="principal" disabled={!listo || enviando}>
          Abrir la vuelta {n}
        </Boton>
      </div>
    </form>
  )
}
