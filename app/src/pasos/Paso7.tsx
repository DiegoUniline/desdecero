import { useRef, useState, type FormEvent } from 'react'
import { Lock, Plus } from 'lucide-react'
import { useFilas } from '../datos/useFilas'
import type { Dolor, Ofrecimiento, Proyecto, Prueba, PruebaAlcance, PruebaDolor, ResultadoOfrecimiento, ResultadoValidacion, TipoProducto } from '../datos/tipos'
import { dinero, fecha } from '../lib/formato'
import { Aviso, Boton, Chip, ControlGuardado, Pestanas, Tarjeta, usePestanaEnUrl, type Pestana } from '../ui'
import { BotonArchivar } from './comunes'
import { ListaContada } from './ListaContada'
import { PlantillaPaso } from './PlantillaPaso'
import { OBJECIONES, RESULTADOS, TIPOS_PRODUCTO, hoyMx, marcador, objecionesRepetidas, proximosContactos, puedeOfrecer, type Marcador } from './paso7'
import { usePaso } from './usePaso'

const PARTES = ['tipo', 'dolores', 'alcance', 'precio-meta', 'ofrecimientos', 'resultado']
const textoDe = <T extends string>(lista: { valor: T; texto: string }[], v: T | null) => lista.find((x) => x.valor === v)?.texto ?? ''

/**
 * Paso 7 · Creación y validación de la idea (R2, D-060). Textos del libro pp. 70–79; una parte por pestaña (D-063).
 * Trabaja sobre la prueba actual (la vuelta más reciente, D-055); las reglas de la meta y el precio las garantiza la BD (017).
 */
export function Paso7({ proyecto }: { proyecto: Proyecto }) {
  const paso = usePaso(7, proyecto.id)
  const [parte, irA] = usePestanaEnUrl(PARTES)
  const pruebas = useFilas<Prueba>('pruebas', { proyecto_id: proyecto.id }, { orden: { campo: 'numero', asc: false } })
  const prueba = pruebas.filas[0]
  const conPrueba = { habilitado: !!prueba }
  const dolores = useFilas<Dolor>('dolores', { proyecto_id: proyecto.id, para_validar: true }, { orden: { campo: 'puntos', asc: false } })
  const resultados = useFilas<ResultadoValidacion & { id: string }>('resultado_validacion', { proyecto_id: proyecto.id }, { soloActivos: false, orden: { campo: 'puntos', asc: false } })
  // Incluye las archivadas: al volver a marcar un dolor se reactiva la misma fila.
  const elegidos = useFilas<PruebaDolor>('prueba_dolores', { prueba_id: prueba?.id }, { ...conPrueba, soloActivos: false })
  const alcance = useFilas<PruebaAlcance>('prueba_alcance', { prueba_id: prueba?.id }, conPrueba)
  const ofrecimientos = useFilas<Ofrecimiento>('ofrecimientos', { prueba_id: prueba?.id }, { ...conPrueba, orden: { campo: 'created_at', asc: true } })
  const creando = useRef(false)
  const hoy = hoyMx()

  const guardarPrueba = (campo: keyof Prueba) => async (v: unknown) => {
    if (!prueba) return false
    await paso.alEditar()
    return pruebas.actualizar(prueba.id, { [campo]: v } as Partial<Prueba>)
  }

  /** La primera vez que eliges el tipo nace la prueba 1 (vuelta 1); después solo cambia su tipo. */
  async function elegirTipo(tipo: TipoProducto) {
    if (prueba) {
      if (prueba.tipo !== tipo) await guardarPrueba('tipo')(tipo)
      return
    }
    if (creando.current) return
    creando.current = true
    await paso.alEditar()
    await pruebas.agregar({ proyecto_id: proyecto.id, numero: 1, tipo })
    creando.current = false
  }

  // Dolores de la prueba (uno o dos, p. 71)
  const activos = elegidos.filas.filter((e) => e.activo)
  async function marcarDolor(d: Dolor, marcar: boolean) {
    if (!prueba) return
    await paso.alEditar()
    const fila = elegidos.filas.find((e) => e.dolor_id === d.id)
    if (!marcar) {
      if (fila?.activo) await elegidos.actualizar(fila.id, { activo: false })
    } else if (fila) await elegidos.actualizar(fila.id, { activo: true })
    else await elegidos.agregar({ prueba_id: prueba.id, dolor_id: d.id })
  }

  const incluye = alcance.filas.filter((a) => a.tipo === 'incluye')
  const noIncluye = alcance.filas.filter((a) => a.tipo === 'no_incluye')
  const ofs = ofrecimientos.filas
  const m = marcador(prueba, ofs, hoy)
  const metaPartes = prueba ? [prueba.precio_prueba, prueba.meta_que_mide?.trim() || null, prueba.meta_cuanto, prueba.meta_fecha].filter((v) => v !== null).length : 0

  const pestanas: Pestana[] = [
    { id: 'tipo', etiqueta: 'Tipo', avance: prueba ? textoDe(TIPOS_PRODUCTO.map((t) => ({ valor: t.valor, texto: t.nombre })), prueba.tipo) : 'Sin elegir', completa: !!prueba },
    { id: 'dolores', etiqueta: 'Dolor', avance: `${activos.length} de 2`, completa: activos.length > 0 },
    { id: 'alcance', etiqueta: 'Incluye / No incluye', avance: `${incluye.length} · ${noIncluye.length}`, completa: incluye.length > 0 && noIncluye.length > 0 },
    { id: 'precio-meta', etiqueta: 'Precio y meta', avance: prueba?.meta_escrita_el ? 'Meta escrita' : `${metaPartes} de 4`, completa: puedeOfrecer(prueba) },
    { id: 'ofrecimientos', etiqueta: 'A quién se lo ofreciste', avance: `${ofs.length}`, completa: ofs.length > 0 },
    { id: 'resultado', etiqueta: 'Resultado', avance: m.estado === 'sin_meta' ? 'Sin meta' : `${m.enPlazo} de ${m.meta}`, completa: m.estado === 'alcanzada' || m.estado === 'no_alcanzada' },
  ]

  const sinPrueba = parte !== 'tipo' && !pruebas.cargando && !prueba
  return (
    <PlantillaPaso paso={paso} proyecto={proyecto.nombre} conCierre={parte === 'resultado'}>
      {prueba && prueba.numero > 1 && (
        <p className="paso__nota">
          <Chip tono="info">{`Vuelta ${prueba.numero}`}</Chip> Estás trabajando la vuelta {prueba.numero}, que abriste en el paso 8.
        </p>
      )}
      <Pestanas pestanas={pestanas} activa={parte} alCambiar={irA} etiqueta="Partes del paso 7">
        {sinPrueba && (
          <Aviso tono="info">
            Primero elige el tipo de producto mínimo. <Boton onClick={() => irA('tipo')}>Ir a «Tipo»</Boton>
          </Aviso>
        )}

        {parte === 'tipo' && (
          <Tarjeta titulo={<>Tipos de producto mínimo <span className="tarjeta__pag">p. 71</span></>}>
            <p className="seccion__desc">
              No todo producto mínimo es un prototipo. Elige el que te permita aprender más rápido y con menos dinero: <span className="guia__pag">p. 71</span>
            </p>
            <div className="tipos-producto" role="radiogroup" aria-label="Tipo de producto mínimo">
              {TIPOS_PRODUCTO.map((t) => {
                const sel = prueba?.tipo === t.valor
                return (
                  <button key={t.valor} type="button" role="radio" aria-checked={sel} className={`tipo-producto${sel ? ' tipo-producto--elegido' : ''}`} onClick={() => void elegirTipo(t.valor)}>
                    <span className="tipo-producto__nombre">{t.nombre}</span>
                    <span className="tipo-producto__quees">{t.quees}</span>
                    <span className="tipo-producto__sirve">
                      <span className="tipo-producto__rotulo">Sirve para</span> {t.sirve}
                    </span>
                  </button>
                )
              })}
            </div>
          </Tarjeta>
        )}

        {parte === 'dolores' && prueba && (
          <Tarjeta titulo={<>El dolor que va a resolver <span className="tarjeta__pag">p. 71</span></>}>
            <p className="seccion__desc">
              Elige el dolor principal que tu producto mínimo va a resolver. Solo uno o dos. <span className="guia__pag">p. 71</span>
            </p>
            {!dolores.cargando && dolores.filas.length === 0 && <Aviso tono="info">En el paso 3 marca qué dolores vas a validar; aquí aparecen para elegirlos.</Aviso>}
            <fieldset className="pila dolores-prueba">
              <legend className="sr-only">Dolores que resuelve tu producto mínimo (uno o dos)</legend>
              {dolores.filas.map((d) => {
                const marcado = activos.some((e) => e.dolor_id === d.id)
                const r = resultados.filas.find((x) => x.dolor_id === d.id)
                return (
                  <label key={d.id} className="dolor-prueba">
                    <input type="checkbox" checked={marcado} disabled={!marcado && activos.length >= 2} onChange={(e) => void marcarDolor(d, e.target.checked)} />
                    <span className="dolor-prueba__texto">{d.dolor}</span>
                    {r?.cumple_meta ? <Chip tono="exito">Confirmado en el paso 4</Chip> : <Chip tono="neutro">Sin confirmar en el paso 4</Chip>}
                  </label>
                )
              })}
            </fieldset>
            <p className="paso__nota">{activos.length} de 2 elegidos{activos.length >= 2 ? ' · para cambiar uno, primero quita otro' : ''}</p>
          </Tarjeta>
        )}

        {parte === 'alcance' && prueba && (
          <Tarjeta titulo={<>Qué incluye y qué no <span className="tarjeta__pag">p. 72</span></>}>
            <p className="seccion__desc">
              Define qué incluye y qué no. Escribe dos listas. La de "no incluye" suele ser la más importante. <span className="guia__pag">p. 72</span>
            </p>
            <div className="rejilla-2">
              {(['incluye', 'no_incluye'] as const).map((tipo) => (
                <ListaContada
                  key={tipo}
                  titulo={tipo === 'incluye' ? 'Incluye' : 'No incluye'}
                  elementos={(tipo === 'incluye' ? incluye : noIncluye).map((a) => ({ id: a.id, texto: a.texto }))}
                  etiquetaNueva={tipo === 'incluye' ? 'Algo que incluye' : 'Algo que no incluye'}
                  alAgregar={async (texto) => {
                    await paso.alEditar()
                    await alcance.agregar({ prueba_id: prueba.id, tipo, texto })
                  }}
                  alArchivar={(id) => alcance.archivar(id)}
                />
              ))}
            </div>
          </Tarjeta>
        )}

        {parte === 'precio-meta' && prueba && (
          <Tarjeta titulo={<>Precio de prueba y meta de validación <span className="tarjeta__pag">pp. 71–72</span></>}>
            <div className="rejilla-2">
              <section className="lista-contada">
                <header className="foda__cabeza">
                  <h4>Precio de prueba <span className="guia__pag">p. 72</span></h4>
                </header>
                <p className="seccion__desc">Pon un precio de prueba. Puede ser menor al precio final, pero nunca cero: lo gratis no valida nada.</p>
                <ControlGuardado tipo="dinero" etiqueta="Precio de prueba" valor={prueba.precio_prueba} alGuardar={guardarPrueba('precio_prueba')} />
                <ControlGuardado
                  tipo="texto"
                  etiqueta="Forma de pago"
                  ayuda={'Cobra un anticipo siempre que puedas. Confirma el compromiso y te protege del "siempre no". (p. 77)'}
                  valor={prueba.forma_pago}
                  alGuardar={guardarPrueba('forma_pago')}
                />
              </section>
              <section className="lista-contada">
                <header className="foda__cabeza">
                  <h4>Meta de validación <span className="guia__pag">p. 71</span></h4>
                </header>
                <p className="seccion__desc">Antes de ofrecer tu producto mínimo, escribe la meta de validación: el número que te hará seguir.</p>
                {prueba.meta_escrita_el && (
                  <Aviso tono="info">
                    <Lock size={14} aria-hidden /> <strong>Meta escrita el {fecha(prueba.meta_escrita_el)}.</strong> Ya no se cambia. «Definir la meta después. Es la forma más común de engañarse a uno mismo.» (p. 79)
                  </Aviso>
                )}
                <ControlGuardado tipo="texto" etiqueta="Qué vas a medir" ayuda="Pagos, anticipos, renovaciones, pedidos repetidos." deshabilitado={!!prueba.meta_escrita_el} valor={prueba.meta_que_mide} alGuardar={guardarPrueba('meta_que_mide')} />
                <div className="rejilla-2">
                  <ControlGuardado tipo="entero" etiqueta="Cuánto es suficiente" ayuda="Un número concreto." min={1} max={100000} deshabilitado={!!prueba.meta_escrita_el} valor={prueba.meta_cuanto} alGuardar={guardarPrueba('meta_cuanto')} />
                  <ControlGuardado tipo="fecha" etiqueta="En cuánto tiempo" ayuda="Una fecha." deshabilitado={!!prueba.meta_escrita_el} valor={prueba.meta_fecha} alGuardar={guardarPrueba('meta_fecha')} />
                </div>
                {!prueba.meta_escrita_el && (
                  <p className="paso__nota">
                    Sin esta meta escrita antes, cualquier resultado te va a parecer suficiente. <span className="guia__pag">p. 71</span>
                  </p>
                )}
              </section>
            </div>
            <p className="paso__nota">
              💡 Ponle fecha de cierre a la prueba. Dos a cuatro semanas son suficientes; más tiempo solo retrasa la decisión. <span className="guia__pag">p. 78</span>
            </p>
          </Tarjeta>
        )}

        {parte === 'ofrecimientos' && prueba && (
          <Tarjeta titulo={<>A quién se lo ofreciste <span className="tarjeta__pag">pp. 72–77</span></>}>
            <p className="seccion__desc">
              Ofrécelo a personas reales, empezando por quienes entrevistaste en el paso 4. <span className="guia__pag">p. 72</span>
            </p>
            {!puedeOfrecer(prueba) ? (
              <Aviso tono="info">
                Antes de registrar a quién se lo ofreciste, escribe tu precio de prueba y tu meta (qué mides, cuánto y fecha). <Boton onClick={() => irA('precio-meta')}>Ir a «Precio y meta»</Boton>
              </Aviso>
            ) : (
              <>
                <MarcadorCorto m={m} />
                {ofs.length > 0 && (
                  <table className="tabla-ed tabla-ofrecimientos">
                    <thead>
                      <tr>
                        <th style={{ width: '12%' }}>Persona</th>
                        <th className="col-fecha">Fecha</th>
                        <th className="col-resultado">Resultado</th>
                        <th className="col-monto">Monto</th>
                        <th className="col-objecion">Objeción</th>
                        <th>Qué dijo</th>
                        <th className="col-fecha">Siguiente contacto</th>
                        <th className="acciones"><span className="sr-only">Acciones</span></th>
                      </tr>
                    </thead>
                    <tbody>
                      {ofs.map((o) => {
                        const g = (campo: keyof Ofrecimiento) => async (v: unknown) => {
                          await paso.alEditar()
                          return ofrecimientos.actualizar(o.id, { [campo]: v } as Partial<Ofrecimiento>)
                        }
                        return (
                          <tr key={o.id}>
                            <td><ControlGuardado tipo="area" crece etiqueta="Persona" etiquetaOculta obligatorio valor={o.nombre} alGuardar={g('nombre')} /></td>
                            <td><ControlGuardado tipo="fecha" etiqueta={`Fecha con ${o.nombre}`} etiquetaOculta valor={o.fecha} alGuardar={g('fecha')} /></td>
                            <td><ControlGuardado tipo="opciones" etiqueta={`Resultado con ${o.nombre}`} etiquetaOculta obligatorio opciones={RESULTADOS} valor={o.resultado} alGuardar={g('resultado')} /></td>
                            <td><ControlGuardado tipo="dinero" etiqueta={`Monto de ${o.nombre}`} etiquetaOculta valor={o.monto} alGuardar={g('monto')} /></td>
                            <td><ControlGuardado tipo="opciones" etiqueta={`Objeción de ${o.nombre}`} etiquetaOculta opciones={OBJECIONES} valor={o.objecion} alGuardar={g('objecion')} /></td>
                            <td><ControlGuardado tipo="area" crece etiqueta={`Qué dijo ${o.nombre}`} etiquetaOculta valor={o.que_dijo} alGuardar={g('que_dijo')} /></td>
                            <td><ControlGuardado tipo="fecha" etiqueta={`Siguiente contacto con ${o.nombre}`} etiquetaOculta valor={o.siguiente_contacto} alGuardar={g('siguiente_contacto')} /></td>
                            <td className="acciones"><BotonArchivar que={`a ${o.nombre}`} alArchivar={() => ofrecimientos.archivar(o.id)} /></td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                )}
                <NuevoOfrecimiento
                  alAgregar={async (nombre, resultado) => {
                    await paso.alEditar()
                    const primera = ofs.length === 0 && !prueba.meta_escrita_el
                    const fila = await ofrecimientos.agregar({ prueba_id: prueba.id, nombre, resultado, fecha: hoy })
                    if (fila && primera) void pruebas.recargar() // la BD acaba de escribir la fecha de la meta (candado)
                    return !!fila
                  }}
                />
                <Objeciones ofs={ofs} />
                <ProximosContactos ofs={ofs} hoy={hoy} />
              </>
            )}
          </Tarjeta>
        )}

        {parte === 'resultado' && prueba && (
          <Tarjeta titulo={<>Compara el resultado con tu meta <span className="tarjeta__pag">p. 72</span></>}>
            <p className="seccion__desc">
              Compara el resultado con tu meta. El paso 8 te dice qué hacer con esa comparación. <span className="guia__pag">p. 72</span>
            </p>
            <MarcadorGrande m={m} prueba={prueba} />
            <ControlGuardado
              tipo="area"
              filas={4}
              etiqueta="Lo que pasó"
              ayuda="Anota todo lo que pasa: quién preguntó, quién compró, qué objeción puso y qué te pidió de más. (p. 78)"
              valor={prueba.resultado_texto}
              alGuardar={guardarPrueba('resultado_texto')}
            />
          </Tarjeta>
        )}
      </Pestanas>
    </PlantillaPaso>
  )
}

/** Renglón para registrar a alguien: nombre y qué pasó (el resultado no puede quedar vacío). */
function NuevoOfrecimiento({ alAgregar }: { alAgregar: (nombre: string, resultado: ResultadoOfrecimiento) => Promise<boolean> }) {
  const [nombre, setNombre] = useState('')
  const [resultado, setResultado] = useState<ResultadoOfrecimiento | ''>('')
  const [enviando, setEnviando] = useState(false)
  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (!nombre.trim() || !resultado) return
    setEnviando(true)
    const ok = await alAgregar(nombre.trim(), resultado)
    setEnviando(false)
    if (ok) {
      setNombre('')
      setResultado('')
    }
  }
  return (
    <form className="agregar-fila agregar-ofrecimiento" onSubmit={enviar}>
      <input aria-label="Persona a la que se lo ofreciste" placeholder="Persona a la que se lo ofreciste…" value={nombre} onChange={(e) => setNombre(e.target.value)} />
      <select aria-label="¿Qué pasó?" className="campo__control" value={resultado} onChange={(e) => setResultado(e.target.value as ResultadoOfrecimiento)}>
        <option value="">¿Qué pasó?</option>
        {RESULTADOS.map((r) => (
          <option key={r.valor} value={r.valor}>
            {r.texto}
          </option>
        ))}
      </select>
      <Boton type="submit" disabled={!nombre.trim() || !resultado || enviando}>
        <Plus size={16} aria-hidden /> Agregar
      </Boton>
    </form>
  )
}

function textoDias(dias: number | null) {
  if (dias === null) return ''
  if (dias > 1) return `faltan ${dias} días`
  if (dias === 1) return 'falta 1 día'
  if (dias === 0) return 'la fecha es hoy'
  return dias === -1 ? 'la fecha pasó ayer' : `la fecha pasó hace ${-dias} días`
}

const CHIP_ESTADO = {
  alcanzada: <Chip tono="exito">Alcanzaste tu meta</Chip>,
  no_alcanzada: <Chip tono="aviso">No alcanzaste tu meta</Chip>,
  en_curso: <Chip tono="info">En curso</Chip>,
  sin_meta: <Chip tono="neutro">Sin meta</Chip>,
}

function MarcadorCorto({ m }: { m: Marcador }) {
  return (
    <p className="marcador-corto" aria-label="Marcador de tu prueba">
      <strong>
        Compromisos {m.enPlazo} de {m.meta}
      </strong>{' '}
      · {textoDias(m.dias)} {CHIP_ESTADO[m.estado]}
    </p>
  )
}

function MarcadorGrande({ m, prueba }: { m: Marcador; prueba: Prueba }) {
  if (m.estado === 'sin_meta') return <Aviso tono="info">Escribe tu meta en «Precio y meta» para comparar el resultado.</Aviso>
  return (
    <section className="marcador" aria-label="Resultado contra tu meta">
      <div className="marcador__principal">
        <span className="marcador__numero">
          {m.enPlazo} <span className="marcador__de">de {m.meta}</span>
        </span>
        <span className="marcador__que">{prueba.meta_que_mide}</span>
        <span>
          {CHIP_ESTADO[m.estado]} <span className="paso__nota">Fecha de la meta: {fecha(`${prueba.meta_fecha}T12:00:00`)} · {textoDias(m.dias)}</span>
        </span>
      </div>
      <dl className="marcador__datos">
        <div><dt>Ofrecimientos</dt><dd>{m.ofrecidos}</dd></div>
        <div><dt>Pagaron o apartaron</dt><dd>{m.compromisos}</dd></div>
        <div><dt>Lo pensarán</dt><dd>{m.loPensara}</dd></div>
        <div><dt>Dijeron que no</dt><dd>{m.dijeronNo}</dd></div>
        <div><dt>Cobrado</dt><dd>{dinero(m.cobrado)}</dd></div>
      </dl>
      {m.compromisos > m.enPlazo && <p className="paso__nota">{m.compromisos - m.enPlazo} compromiso(s) llegaron después de la fecha de la meta: no cuentan para ella.</p>}
    </section>
  )
}

/** Regla de oro (p. 76): la misma objeción tres veces es una pista para la reingeniería. */
function Objeciones({ ofs }: { ofs: Ofrecimiento[] }) {
  const repetidas = objecionesRepetidas(ofs)
  return (
    <>
      {repetidas.map(({ objecion, veces }) => {
        const o = OBJECIONES.find((x) => x.valor === objecion)!
        return (
          <Aviso key={objecion} tono="info">
            <strong>
              {o.texto} se repitió {veces} veces.
            </strong>{' '}
            Una regla de oro: si escuchas la misma objeción tres veces, no es problema del cliente, es una pista para la reingeniería. (p. 76)
            {o.responder && (
              <>
                <br />
                <span className="paso__nota">Cómo responder: {o.responder}</span>
              </>
            )}
          </Aviso>
        )
      })}
    </>
  )
}

/** Seguimiento (p. 77): quien lo pensará o dijo que no, con su siguiente contacto. */
function ProximosContactos({ ofs, hoy }: { ofs: Ofrecimiento[]; hoy: string }) {
  const lista = proximosContactos(ofs)
  return (
    <section className="lista-contada" aria-label="Próximos contactos">
      <header className="foda__cabeza">
        <h4>Próximos contactos <span className="guia__pag">p. 77</span></h4>
        <Chip tono="neutro">{String(lista.length)}</Chip>
      </header>
      <p className="paso__nota">Escribe a cada persona al menos dos veces más antes de darla por perdida, siempre aportando algo: un dato, un caso, una respuesta a su duda.</p>
      {lista.length === 0 ? (
        <p className="paso__nota">Cuando alguien lo piense o diga que no, ponle fecha de siguiente contacto y aparecerá aquí.</p>
      ) : (
        <ul className="contactos">
          {lista.map((o) => (
            <li key={o.id}>
              <span className="contactos__fecha">{fecha(`${o.siguiente_contacto}T12:00:00`)}</span>
              <span className="contactos__nombre">{o.nombre}</span>
              <span className="paso__nota">{[textoDe(RESULTADOS, o.resultado), textoDe(OBJECIONES, o.objecion)].filter(Boolean).join(' · ')}</span>
              {o.siguiente_contacto! < hoy ? <Chip tono="aviso">Ya pasó</Chip> : o.siguiente_contacto === hoy ? <Chip tono="info">Hoy</Chip> : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
