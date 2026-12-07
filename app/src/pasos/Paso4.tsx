import { useState } from 'react'
import { useCuaderno } from '../cuaderno/contexto'
import { useFilas } from '../datos/useFilas'
import type { Dolor, Entrevista, EntrevistaDolor, Proyecto, ResultadoValidacion, ResumenEntrevistas, UsuarioObjetivo } from '../datos/tipos'
import { Aviso, Chip, ControlGuardado, Pestanas, Tarjeta, usePestanaEnUrl, type Opcion } from '../ui'
import { AgregarFila, BotonArchivar } from './comunes'
import { SI_NO, aSiNo, deSiNo } from './siNo'
import { PlantillaPaso } from './PlantillaPaso'
import { usePaso } from './usePaso'

const PARTES = ['antes', 'entrevistas', 'resultado']

const DECISIONES: Opcion[] = [
  { valor: 'seguir', texto: 'Seguir: el dolor se confirmó' },
  { valor: 'ajustar_dolor', texto: 'Ajustar el dolor y volver a preguntar' },
  { valor: 'regresar_paso_2', texto: 'Regresar al paso 2 (otro grupo)' },
]

/** Paso 4 · ¿De verdad le duele? Meta, guion, entrevistas y resultado contra la meta (calculado en BD). */
export function Paso4({ proyecto }: { proyecto: Proyecto }) {
  const { actualizarProyecto } = useCuaderno()
  const paso = usePaso(4, proyecto.id)
  const [parte, irA] = usePestanaEnUrl(PARTES)
  const grupos = useFilas<UsuarioObjetivo>('usuarios_objetivo', { proyecto_id: proyecto.id })
  const dolores = useFilas<Dolor>('dolores', { proyecto_id: proyecto.id, para_validar: true })
  const entrevistas = useFilas<Entrevista>('entrevistas', { proyecto_id: proyecto.id })
  const resultados = useFilas<ResultadoValidacion & { id: string }>(
    'resultado_validacion',
    { proyecto_id: proyecto.id },
    { soloActivos: false, orden: { campo: 'puntos', asc: false } },
  )
  const resumen = useFilas<ResumenEntrevistas & { id: string }>('resumen_entrevistas', { proyecto_id: proyecto.id }, { soloActivos: false, orden: { campo: 'proyecto_id' } })
  const totales = resumen.filas[0]
  const grupoBase = grupos.filas.find((g) => g.elegido) ?? grupos.filas[0]
  const opcionesGrupo: Opcion[] = grupos.filas.map((g) => ({ valor: g.id, texto: g.grupo }))

  const refrescar = () => {
    void resultados.recargar()
    void resumen.recargar()
  }
  const guardarProyecto = (campo: keyof Proyecto) => async (v: unknown) => {
    await paso.alEditar()
    await actualizarProyecto(proyecto.id, { [campo]: v } as Partial<Proyecto>)
    if (campo === 'meta_confirman' || campo === 'meta_entrevistas') refrescar()
  }

  const antes = [proyecto.meta_entrevistas, proyecto.meta_confirman, proyecto.guion_entrevista?.trim() || null].filter((v) => v !== null).length
  const hechas = entrevistas.filas.length

  return (
    <PlantillaPaso paso={paso} proyecto={proyecto.nombre} conCierre={parte === 'resultado'}>
      <Pestanas
        etiqueta="Partes del paso 4"
        activa={parte}
        alCambiar={irA}
        pestanas={[
          { id: 'antes', etiqueta: 'Antes de preguntar', avance: `${antes} de 3`, completa: antes === 3 },
          { id: 'entrevistas', etiqueta: 'Entrevistas', avance: proyecto.meta_entrevistas ? `${hechas} de ${proyecto.meta_entrevistas}` : `${hechas}`, completa: !!proyecto.meta_entrevistas && hechas >= proyecto.meta_entrevistas },
          { id: 'resultado', etiqueta: 'Resultado', avance: proyecto.decision_validacion ? 'Decidido' : 'Sin decidir', completa: !!proyecto.decision_validacion },
        ]}
      >
      {parte === 'antes' && (
      <Tarjeta titulo="Antes de salir a preguntar">
        <div className="rejilla-2">
          <ControlGuardado tipo="entero" etiqueta="¿A cuántas personas vas a entrevistar?" min={1} max={1000} valor={proyecto.meta_entrevistas} alGuardar={guardarProyecto('meta_entrevistas')} />
          <ControlGuardado
            tipo="entero"
            etiqueta="¿Cuántas deben confirmar el dolor para seguir?"
            ayuda="Tu meta: X de N. Ponla antes de entrevistar, no después."
            min={1}
            max={1000}
            valor={proyecto.meta_confirman}
            alGuardar={guardarProyecto('meta_confirman')}
          />
        </div>
        <Afirmaciones dolores={dolores} alEditar={paso.alEditar} textoAnterior={proyecto.dolores_afirmaciones} />
        <ControlGuardado tipo="area" filas={6} etiqueta="Mi guion de entrevista" ayuda="Pregunta por el pasado («¿cuándo fue la última vez…?»), no por el futuro («¿comprarías…?»)." valor={proyecto.guion_entrevista} alGuardar={guardarProyecto('guion_entrevista')} />
      </Tarjeta>
      )}

      {parte === 'entrevistas' && (
      <Tarjeta titulo={`Entrevistas (${entrevistas.filas.length}${proyecto.meta_entrevistas ? ` de ${proyecto.meta_entrevistas}` : ''})`}>
        {dolores.filas.length === 0 && <Aviso tono="info">En el paso 3 marca qué dolores vas a validar para preguntar por ellos en cada entrevista.</Aviso>}
        {!grupoBase ? (
          <Aviso tono="info">Primero anota al menos un grupo en el paso 2.</Aviso>
        ) : (
          <>
            <div className="pila">
              {entrevistas.filas.map((e, i) => (
                <FichaEntrevista
                  key={e.id}
                  numero={i + 1}
                  entrevista={e}
                  dolores={dolores.filas}
                  opcionesGrupo={opcionesGrupo}
                  alGuardar={async (cambios) => {
                    await paso.alEditar()
                    await entrevistas.actualizar(e.id, cambios)
                    refrescar()
                  }}
                  alCambiarDolor={refrescar}
                  alArchivar={async () => {
                    await entrevistas.archivar(e.id)
                    refrescar()
                  }}
                />
              ))}
            </div>
            <div className="tabla-ed__pie">
              <AgregarFila
                etiqueta="Nombre de la persona entrevistada"
                alAgregar={async (texto) => {
                  await paso.alEditar()
                  await entrevistas.agregar({ proyecto_id: proyecto.id, usuario_objetivo_id: grupoBase.id, entrevistado: texto, fecha: new Date().toISOString().slice(0, 10) })
                  refrescar()
                }}
              />
            </div>
          </>
        )}
      </Tarjeta>
      )}

      {parte === 'resultado' && (
      <Tarjeta titulo="Resultado">
        {totales && (
          <p className="seccion__desc">
            {totales.entrevistas} entrevistas · {totales.con_no_conocidos} con personas que no conocías · {totales.ya_pagaron} ya pagaron por resolverlo
          </p>
        )}
        {resultados.filas.length === 0 ? (
          <p className="paso__nota">Aquí verás cuántas personas confirmaron cada dolor contra tu meta.</p>
        ) : (
          <table className="tabla-ed">
            <thead>
              <tr>
                <th>Dolor</th>
                <th>Preguntados</th>
                <th>Confirmaron</th>
                <th>Meta</th>
                <th>Resultado</th>
              </tr>
            </thead>
            <tbody>
              {resultados.filas.map((r) => (
                <tr key={r.dolor_id}>
                  <td>{r.dolor}</td>
                  <td>{r.preguntados}</td>
                  <td>{r.confirmados}</td>
                  <td>{r.meta_confirman ?? '—'}</td>
                  <td>
                    {r.cumple_meta === null ? (
                      <span className="paso__nota">Pon tu meta</span>
                    ) : r.cumple_meta ? (
                      <Chip tono="exito">Cumple la meta</Chip>
                    ) : (
                      <Chip tono="aviso">Aún no cumple</Chip>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <ControlGuardado tipo="opciones" etiqueta="Mi decisión" opciones={DECISIONES} valor={proyecto.decision_validacion} alGuardar={guardarProyecto('decision_validacion')} />
      </Tarjeta>
      )}
      </Pestanas>
    </PlantillaPaso>
  )
}

interface PropsFicha {
  numero: number
  entrevista: Entrevista
  dolores: Dolor[]
  opcionesGrupo: Opcion[]
  alGuardar: (cambios: Partial<Entrevista>) => Promise<void>
  alCambiarDolor: () => void
  alArchivar: () => Promise<void>
}

/** Una entrevista: datos, «¿le pasó?» por cada dolor a validar y lo que dijo. */
function FichaEntrevista({ numero, entrevista: e, dolores, opcionesGrupo, alGuardar, alCambiarDolor, alArchivar }: PropsFicha) {
  // Incluye archivadas: si se vuelve a contestar, se reactiva la misma fila (índice único entrevista+dolor).
  const [abierta, setAbierta] = useState(() => !e.frase_textual)
  const respuestas = useFilas<EntrevistaDolor>('entrevista_dolores', { entrevista_id: e.id }, { soloActivos: false })
  const g = (campo: keyof Entrevista) => (v: unknown) => alGuardar({ [campo]: v } as Partial<Entrevista>)
  const gBool = (campo: keyof Entrevista) => (v: unknown) => alGuardar({ [campo]: deSiNo(v) } as Partial<Entrevista>)

  async function lePaso(dolorId: string, v: unknown) {
    const confirmo = deSiNo(v)
    const fila = respuestas.filas.find((r) => r.dolor_id === dolorId)
    if (fila) await respuestas.actualizar(fila.id, confirmo === null ? { activo: false } : { confirmo, activo: true })
    else if (confirmo !== null) await respuestas.agregar({ entrevista_id: e.id, dolor_id: dolorId, confirmo })
    alCambiarDolor()
  }
  const respuesta = (dolorId: string) => {
    const r = respuestas.filas.find((x) => x.dolor_id === dolorId && x.activo)
    return r ? aSiNo(r.confirmo) : null
  }

  return (
    <details className="ficha" open={abierta} onToggle={(ev) => setAbierta(ev.currentTarget.open)}>
      <summary>
        <span className="ficha__titulo">
          {numero}. {e.entrevistado || 'Sin nombre'}
        </span>
        {e.es_conocido === false && <Chip tono="info">No conocido</Chip>}
        {e.ha_pagado && <Chip tono="exito">Ya pagó</Chip>}
      </summary>
      <div className="ficha__cuerpo">
        <div className="rejilla-4">
          <ControlGuardado tipo="texto" etiqueta="Persona" obligatorio valor={e.entrevistado} alGuardar={g('entrevistado')} />
          <ControlGuardado tipo="fecha" etiqueta="Fecha" valor={e.fecha} alGuardar={g('fecha')} />
          <ControlGuardado tipo="opciones" etiqueta="Grupo" opciones={opcionesGrupo} obligatorio valor={e.usuario_objetivo_id} alGuardar={g('usuario_objetivo_id')} />
          <ControlGuardado tipo="opciones" etiqueta="¿La conocías?" opciones={SI_NO} valor={aSiNo(e.es_conocido)} alGuardar={gBool('es_conocido')} />
        </div>
        {dolores.length > 0 && (
          <fieldset className="ficha__dolores">
            <legend>¿Le pasó?</legend>
            {dolores.map((d) => (
              <ControlGuardado key={d.id} tipo="opciones" etiqueta={d.dolor} opciones={SI_NO} valor={respuesta(d.id)} alGuardar={(v) => lePaso(d.id, v)} />
            ))}
          </fieldset>
        )}
        <div className="rejilla-2">
          <ControlGuardado tipo="area" etiqueta="¿Cuándo fue la última vez?" valor={e.ultima_vez} alGuardar={g('ultima_vez')} />
          <ControlGuardado tipo="area" etiqueta="¿Cuánto le costó?" valor={e.cuanto_le_costo} alGuardar={g('cuanto_le_costo')} />
          <ControlGuardado tipo="opciones" etiqueta="¿Ya ha pagado por resolverlo?" opciones={SI_NO} valor={aSiNo(e.ha_pagado)} alGuardar={gBool('ha_pagado')} />
          <ControlGuardado tipo="area" etiqueta="¿Qué ha probado?" valor={e.que_ha_probado} alGuardar={g('que_ha_probado')} />
          <ControlGuardado tipo="area" etiqueta="Frase textual (sus palabras)" valor={e.frase_textual} alGuardar={g('frase_textual')} />
          <ControlGuardado tipo="area" etiqueta="¿Qué me sorprendió?" valor={e.sorpresa} alGuardar={g('sorpresa')} />
          <ControlGuardado tipo="texto" etiqueta="¿A quién más me recomienda?" valor={e.recomienda_a} alGuardar={g('recomienda_a')} />
        </div>
        <div className="ficha__pie">
          <BotonArchivar que={`la entrevista con ${e.entrevistado || 'esta persona'}`} alArchivar={alArchivar} />
        </div>
      </div>
    </details>
  )
}

/** Libro p. 48 y p. 53: un renglón por cada dolor que marcaste para validar en el paso 3, escrito como afirmación (OT-17). */
function Afirmaciones({ dolores, alEditar, textoAnterior }: { dolores: ReturnType<typeof useFilas<Dolor>>; alEditar: () => Promise<void>; textoAnterior: string | null }) {
  const escritas = dolores.filas.filter((d) => d.afirmacion?.trim()).length
  return (
    <section className="lista-contada" aria-label="Tus dolores como afirmaciones">
      <header className="foda__cabeza">
        <h4>Tus dolores escritos como afirmaciones <span className="guia__pag">p. 48</span></h4>
        {dolores.filas.length > 0 && <Chip tono={escritas === dolores.filas.length ? 'exito' : 'neutro'}>{`${escritas} de ${dolores.filas.length} escritas`}</Chip>}
      </header>
      <p className="paso__nota">Escribe tus tres dolores principales como afirmaciones: "Los dueños de fondas pierden mercancía al menos una vez al año porque el técnico no llega a tiempo".</p>
      {dolores.filas.length === 0 ? (
        <Aviso tono="info">En el paso 3 marca con «¿Validar?» los dolores que vas a comprobar; aparecerán aquí para escribirlos como afirmación.</Aviso>
      ) : (
        dolores.filas.map((d) => (
          <ControlGuardado
            key={d.id}
            tipo="area"
            crece
            etiqueta={`Dolor: ${d.dolor}`}
            placeholder="Quién, qué le pasa, cada cuánto y por qué"
            valor={d.afirmacion}
            alGuardar={async (v) => {
              await alEditar()
              await dolores.actualizar(d.id, { afirmacion: (v as string | null)?.trim() || null })
            }}
          />
        ))
      )}
      {textoAnterior?.trim() && (
        <div className="personas__anterior">
          <span className="paso__nota">Lo que tenías escrito (cópialo a su dolor):</span>
          <p>{textoAnterior}</p>
        </div>
      )}
    </section>
  )
}
