import { useRef } from 'react'
import { useCuaderno } from '../cuaderno/contexto'
import { useFilas } from '../datos/useFilas'
import type { CruceDolorHabilidad, Dolor, NoHare, Proyecto, PropuestaValor, ResultadoValidacion } from '../datos/tipos'
import { Aviso, Chip, ControlGuardado, Pestanas, Tarjeta, usePestanaEnUrl, type Opcion, type Pestana } from '../ui'
import { CuatroAcciones } from './CuatroAcciones'
import { ListaContada } from './ListaContada'
import { PlantillaPaso } from './PlantillaPaso'
import { accionesEscritas } from './acciones'
import { useHabilidades } from './habilidades'
import { CAJAS_VALOR, PARTES_SOLUCION, cajasLlenas, fraseValor, habilidadesParaElegir, partesLlenas } from './paso6'
import { usePaso } from './usePaso'

const PARTES = ['cruces', 'parametros', 'propuesta', 'solucion', 'no-hare']
const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** Paso 6 · Solucionador de problemas (R2, D-060). Textos del libro pp. 63–67; una parte por pestaña (D-063). */
export function Paso6({ proyecto }: { proyecto: Proyecto }) {
  const { actualizarProyecto } = useCuaderno()
  const paso = usePaso(6, proyecto.id)
  const [parte, irA] = usePestanaEnUrl(PARTES)
  const dolores = useFilas<Dolor>('dolores', { proyecto_id: proyecto.id, para_validar: true }, { orden: { campo: 'puntos', asc: false } })
  const resultados = useFilas<ResultadoValidacion & { id: string }>('resultado_validacion', { proyecto_id: proyecto.id }, { soloActivos: false, orden: { campo: 'puntos', asc: false } })
  const habilidades = useHabilidades()
  const cruces = useFilas<CruceDolorHabilidad>('cruces_dolor_habilidad', {})
  const propuestas = useFilas<PropuestaValor>('propuestas_valor', { proyecto_id: proyecto.id })
  const noHare = useFilas<NoHare>('no_hare', { proyecto_id: proyecto.id })
  const pv = propuestas.filas[0]
  const creando = useRef<Promise<PropuestaValor | null> | null>(null)

  const guardarProyecto = (campo: keyof Proyecto) => async (v: unknown) => {
    await paso.alEditar()
    await actualizarProyecto(proyecto.id, { [campo]: v } as Partial<Proyecto>)
  }

  /** La propuesta de valor es una por proyecto: la primera vez que escribes se crea (una sola vez aunque escribas rápido). */
  const guardarPV = (campo: keyof PropuestaValor) => async (v: unknown) => {
    await paso.alEditar()
    const fila = propuestas.filas[0] ?? (creando.current ? await creando.current : null)
    if (fila) {
      await propuestas.actualizar(fila.id, { [campo]: v } as Partial<PropuestaValor>)
      return
    }
    creando.current = propuestas.agregar({ proyecto_id: proyecto.id, [campo]: v } as Partial<PropuestaValor>)
    await creando.current
    creando.current = null
  }

  // Tab 1 · cruces
  const delDolor = (d: Dolor) => cruces.filas.find((c) => c.dolor_id === d.id)
  const opcionesHabilidad: Opcion[] = habilidadesParaElegir(habilidades.filas, habilidades.top).map((h) => ({
    valor: h.id,
    texto: habilidades.top.some((t) => t.id === h.id) ? `${h.habilidad} · de tus 3 más fuertes` : h.habilidad,
  }))
  async function elegirHabilidad(d: Dolor, v: unknown) {
    await paso.alEditar()
    const c = delDolor(d)
    if (!v) {
      if (c) await cruces.archivar(c.id)
      return
    }
    if (c) await cruces.actualizar(c.id, { habilidad_id: String(v) })
    else await cruces.agregar({ dolor_id: d.id, habilidad_id: String(v) })
  }
  const cruzados = dolores.filas.filter((d) => delDolor(d)).length
  const conComo = dolores.filas.filter((d) => delDolor(d)?.como_lo_resuelve?.trim()).length

  const acciones = accionesEscritas(proyecto)
  const cajas = cajasLlenas(pv)
  const partes = partesLlenas(pv)
  const pestanas: Pestana[] = [
    { id: 'cruces', etiqueta: 'Dolores y habilidades', avance: dolores.filas.length ? `${cruzados} de ${dolores.filas.length} cruzados` : 'Sin dolores', completa: dolores.filas.length > 0 && conComo === dolores.filas.length },
    { id: 'parametros', etiqueta: 'Cuatro parámetros', avance: `${acciones} de 4`, completa: acciones === 4 },
    { id: 'propuesta', etiqueta: 'Propuesta de valor', avance: `${cajas} de ${CAJAS_VALOR.length}`, completa: cajas === CAJAS_VALOR.length && !!pv?.paso_cinco_segundos },
    { id: 'solucion', etiqueta: 'Tu solución', avance: `${partes} de 3`, completa: partes === 3 },
    { id: 'no-hare', etiqueta: 'Lo que NO harás', avance: `${noHare.filas.length}`, completa: noHare.filas.length > 0 },
  ]

  return (
    <PlantillaPaso paso={paso} proyecto={proyecto.nombre} conCierre={parte === 'no-hare'}>
      <Pestanas pestanas={pestanas} activa={parte} alCambiar={irA} etiqueta="Partes del paso 6">
        {parte === 'cruces' && (
          <Tarjeta titulo={<>Tus dolores y tus habilidades <span className="tarjeta__pag">p. 63</span></>}>
            <p className="seccion__desc">
              Cruza tus habilidades con los dolores validados. Para cada dolor, anota qué habilidad tuya lo resuelve. Los cruces más fuertes son tu materia prima. <span className="guia__pag">p. 63</span>
            </p>
            {!dolores.cargando && dolores.filas.length === 0 && (
              <Aviso tono="info">En el paso 3 marca qué dolores vas a validar; aquí aparecen para cruzarlos con tus habilidades.</Aviso>
            )}
            {!habilidades.cargando && habilidades.filas.length === 0 && dolores.filas.length > 0 && (
              <Aviso tono="info">Todavía no tienes habilidades. Escríbelas en el paso 1 (Inventario de habilidades).</Aviso>
            )}
            <div className="pila">
              {dolores.filas.map((d) => {
                const c = delDolor(d)
                const r = resultados.filas.find((x) => x.dolor_id === d.id)
                return (
                  <section key={d.id} className="lista-contada" aria-label={`Dolor: ${d.dolor}`}>
                    <header className="foda__cabeza">
                      <h4>{d.dolor}</h4>
                      {r?.cumple_meta ? <Chip tono="exito">Confirmado en el paso 4</Chip> : <Chip tono="neutro">Sin confirmar en el paso 4</Chip>}
                    </header>
                    <div className="rejilla-2">
                      <ControlGuardado
                        tipo="opciones"
                        etiqueta={`Habilidad que resuelve «${d.dolor}»`}
                        opciones={opcionesHabilidad}
                        valor={c?.habilidad_id ?? null}
                        alGuardar={(v) => elegirHabilidad(d, v)}
                      />
                      <ControlGuardado
                        key={c?.id ?? 'sin-cruce'}
                        tipo="area"
                        etiqueta={`Cómo la usas para resolver «${d.dolor}»`}
                        ayuda={c ? undefined : 'Primero elige la habilidad.'}
                        deshabilitado={!c}
                        valor={c?.como_lo_resuelve ?? null}
                        alGuardar={async (v) => {
                          if (!c) return
                          await paso.alEditar()
                          await cruces.actualizar(c.id, { como_lo_resuelve: (v as string | null) ?? null })
                        }}
                      />
                    </div>
                  </section>
                )
              })}
            </div>
          </Tarjeta>
        )}

        {parte === 'parametros' && (
          <Tarjeta titulo={<>La herramienta: los cuatro parámetros para innovar <span className="tarjeta__pag">p. 64</span></>}>
            <p className="seccion__desc">
              Aplica los cuatro parámetros para innovar (la herramienta de este paso) contra la competencia del paso 5. <span className="guia__pag">p. 63</span>
            </p>
            <CuatroAcciones proyecto={proyecto} alGuardar={guardarProyecto} />
            <p className="paso__nota">Es la misma matriz del paso 5: lo que escribas aquí también se ve allá.</p>
          </Tarjeta>
        )}

        {parte === 'propuesta' && (
          <Tarjeta titulo={<>Tu propuesta de valor <span className="tarjeta__pag">p. 64</span></>}>
            <p className="seccion__desc">
              Escribe tu propuesta de valor en una sola frase. <span className="guia__pag">p. 64</span>
            </p>
            <blockquote className="frase-valor" aria-live="polite" aria-label="Tu propuesta de valor">
              {fraseValor(pv).map((t, i) => (
                <span key={i} className={t.lleno ? 'frase-valor__lleno' : t.texto.startsWith('[') ? 'frase-valor__hueco' : undefined}>
                  {t.texto}
                </span>
              ))}
            </blockquote>
            <div className="rejilla-2">
              {CAJAS_VALOR.map((c) => (
                <ControlGuardado key={c.campo} tipo="area" filas={2} etiqueta={mayuscula(c.hueco)} valor={pv?.[c.campo] ?? null} alGuardar={guardarPV(c.campo)} />
              ))}
            </div>
            <div className="lista-contada">
              <ControlGuardado tipo="casilla" etiqueta="Alguien la repitió en 5 segundos" valor={pv?.paso_cinco_segundos ?? null} alGuardar={guardarPV('paso_cinco_segundos')} />
              <p className="paso__nota">
                Prueba la regla de los cinco segundos: enséñale tu propuesta de valor a alguien y pregúntale qué entendió. Si no puede repetirla, simplifícala. <span className="guia__pag">p. 67</span>
              </p>
            </div>
          </Tarjeta>
        )}

        {parte === 'solucion' && (
          <Tarjeta titulo={<>Tu solución <span className="tarjeta__pag">p. 64</span></>}>
            <p className="seccion__desc">
              Describe la solución en tres partes: qué recibe el cliente, cómo lo recibe y qué cambia en su vida o en su negocio. <span className="guia__pag">p. 64</span>
            </p>
            <div className="rejilla-3">
              {PARTES_SOLUCION.map((s) => (
                <div key={s.campo} className="lista-contada">
                  <ControlGuardado tipo="area" filas={4} etiqueta={s.etiqueta} valor={pv?.[s.campo] ?? null} alGuardar={guardarPV(s.campo)} />
                </div>
              ))}
            </div>
            <p className="paso__nota">
              Revisa contra los dolores: cada parte de tu solución debe resolver un dolor validado. Lo que no resuelve ninguno, se va. <span className="guia__pag">p. 64</span>
            </p>
          </Tarjeta>
        )}

        {parte === 'no-hare' && (
          <Tarjeta titulo={<>Lo que NO vas a hacer <span className="tarjeta__pag">p. 67</span></>}>
            <ListaContada
              titulo="Lo que NO vas a hacer"
              ayuda="Lista lo que NO vas a hacer. Te protege de querer resolverlo todo en la primera versión. (p. 67)"
              elementos={noHare.filas.map((n) => ({ id: n.id, texto: n.texto }))}
              etiquetaNueva="Algo que NO vas a hacer"
              alAgregar={async (texto) => {
                await paso.alEditar()
                await noHare.agregar({ proyecto_id: proyecto.id, texto })
              }}
              alArchivar={(id) => noHare.archivar(id)}
            />
          </Tarjeta>
        )}
      </Pestanas>
    </PlantillaPaso>
  )
}
