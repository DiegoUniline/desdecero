import { useState } from 'react'
import { useCuaderno } from '../cuaderno/contexto'
import { useFilas } from '../datos/useFilas'
import type { AmenazaOportunidad, Calificacion, Competidor, Criterio, Proyecto } from '../datos/tipos'
import { Chip, ControlGuardado, Pestanas, Tarjeta, usePestanaEnUrl, type Opcion } from '../ui'
import { AgregarFila, BotonArchivar } from './comunes'
import { ListaContada } from './ListaContada'
import { SI_NO, aSiNo, deSiNo } from './siNo'
import { PlantillaPaso } from './PlantillaPaso'
import { usePaso } from './usePaso'

const PARTES = ['competencia', 'tabla', 'distinto', 'amenazas']

const TIPOS: Opcion[] = [
  { valor: 'directa', texto: 'Directa' },
  { valor: 'indirecta', texto: 'Indirecta' },
  { valor: 'alternativa', texto: 'Alternativa' },
]
const CALIFICACIONES: Opcion[] = [
  { valor: 'bien', texto: 'Bien' },
  { valor: 'regular', texto: 'Regular' },
  { valor: 'mal', texto: 'Mal' },
]

/** Paso 5 · ¿Quién más lo resuelve? Competencia, tabla comparativa y qué haré distinto. */
export function Paso5({ proyecto }: { proyecto: Proyecto }) {
  const { actualizarProyecto } = useCuaderno()
  const paso = usePaso(5, proyecto.id)
  const [parte, irA] = usePestanaEnUrl(PARTES)
  const competidores = useFilas<Competidor>('competidores', { proyecto_id: proyecto.id })
  const criterios = useFilas<Criterio>('criterios_comparacion', { proyecto_id: proyecto.id })
  const hallazgos = useFilas<AmenazaOportunidad>('amenazas_oportunidades', { proyecto_id: proyecto.id })
  const lista = (tipo: AmenazaOportunidad['tipo'], titulo: string, ayuda: string) => (
    <ListaContada
      titulo={titulo}
      ayuda={ayuda}
      meta={3}
      elementos={hallazgos.filas.filter((h) => h.tipo === tipo).map((h) => ({ id: h.id, texto: h.texto }))}
      etiquetaNueva={`Nueva ${tipo}`}
      alAgregar={async (texto) => {
        await paso.alEditar()
        await hallazgos.agregar({ proyecto_id: proyecto.id, tipo, texto })
      }}
      alArchivar={(id) => hallazgos.archivar(id)}
    />
  )

  const guardarProyecto = (campo: keyof Proyecto) => async (v: unknown) => {
    await paso.alEditar()
    await actualizarProyecto(proyecto.id, { [campo]: v } as Partial<Proyecto>)
  }
  const guardarCompetidor = (c: Competidor, campo: keyof Competidor) => async (v: unknown) => {
    await paso.alEditar()
    await competidores.actualizar(c.id, { [campo]: v } as Partial<Competidor>)
  }
  const area = (campo: keyof Proyecto, etiqueta: string, ayuda?: string) => (
    <ControlGuardado tipo="area" etiqueta={etiqueta} ayuda={ayuda} valor={proyecto[campo] as string | null} alGuardar={guardarProyecto(campo)} />
  )

  const acciones = [proyecto.accion_eliminar, proyecto.accion_reducir, proyecto.accion_incrementar, proyecto.accion_crear].filter((v) => v?.trim()).length
  const nAmenazas = Math.min(3, hallazgos.filas.filter((h) => h.tipo === 'amenaza').length)
  const nOportunidades = Math.min(3, hallazgos.filas.filter((h) => h.tipo === 'oportunidad').length)

  return (
    <PlantillaPaso paso={paso} proyecto={proyecto.nombre} conCierre={parte === 'amenazas'}>
      <Pestanas
        etiqueta="Partes del paso 5"
        activa={parte}
        alCambiar={irA}
        pestanas={[
          { id: 'competencia', etiqueta: 'Tu competencia', avance: `${competidores.filas.length} competidor${competidores.filas.length === 1 ? '' : 'es'}`, completa: competidores.filas.length > 0 },
          { id: 'tabla', etiqueta: 'Tabla comparativa', avance: `${criterios.filas.length} criterio${criterios.filas.length === 1 ? '' : 's'}` },
          { id: 'distinto', etiqueta: '¿Qué haré distinto?', avance: `${acciones} de 4`, completa: acciones === 4 },
          { id: 'amenazas', etiqueta: 'Amenazas y oportunidades', avance: `${nAmenazas + nOportunidades} de 6`, completa: nAmenazas + nOportunidades === 6 },
        ]}
      >
      {parte === 'competencia' && (
      <Tarjeta titulo="Tu competencia">
        <p className="seccion__desc">Directa (vende lo mismo), indirecta (resuelve el dolor de otra forma) y alternativa (lo que la gente hace hoy, aunque sea «nada»).</p>
        <div className="pila">
          {competidores.filas.map((c) => (
            <FichaCompetidor key={c.id} competidor={c} guardar={guardarCompetidor} alArchivar={() => competidores.archivar(c.id)} />
          ))}
        </div>
        <div className="tabla-ed__pie">
          <AgregarFila
            etiqueta="Nombre del competidor"
            alAgregar={async (texto) => {
              await paso.alEditar()
              await competidores.agregar({ proyecto_id: proyecto.id, nombre: texto, tipo: 'directa' })
            }}
          />
        </div>
      </Tarjeta>
      )}

      {parte === 'tabla' && (
      <Tarjeta titulo="Tabla comparativa">
        <p className="seccion__desc">Escribe lo que le importa a tu cliente (precio, rapidez, trato…) y califica a cada competidor.</p>
        <TablaComparativa
          criterios={criterios}
          competidores={competidores.filas}
          alEditar={paso.alEditar}
          alAgregarCriterio={async (texto) => {
            await paso.alEditar()
            await criterios.agregar({ proyecto_id: proyecto.id, criterio: texto })
          }}
        />
      </Tarjeta>
      )}

      {parte === 'distinto' && (
      <Tarjeta titulo="¿Qué haré distinto?">
        <div className="rejilla-2">
          {area('accion_eliminar', 'Eliminar', '¿Qué hace todo el mundo que el cliente no valora?')}
          {area('accion_reducir', 'Reducir', '¿Qué se puede dar en menor medida?')}
          {area('accion_incrementar', 'Incrementar', '¿Qué debería ser mucho mejor que lo que hay?')}
          {area('accion_crear', 'Crear', '¿Qué nadie ofrece y el cliente agradecería?')}
        </div>
      </Tarjeta>
      )}

      {parte === 'amenazas' && (
      <Tarjeta titulo={<>Tres amenazas y tres oportunidades <span className="tarjeta__pag">p. 56 · p. 60</span></>}>
        <div className="rejilla-2">
          {lista('amenaza', 'Amenazas', 'Las amenazas son lo que tu competencia hace mejor o lo que podría hacer para frenarte.')}
          {lista('oportunidad', 'Oportunidades', 'Las oportunidades son lo que nadie hace bien y a tus usuarios les importa.')}
        </div>
      </Tarjeta>
      )}
      </Pestanas>
    </PlantillaPaso>
  )
}

interface PropsFicha {
  competidor: Competidor
  guardar: (c: Competidor, campo: keyof Competidor) => (v: unknown) => Promise<void>
  alArchivar: () => Promise<unknown>
}

function FichaCompetidor({ competidor: c, guardar, alArchivar }: PropsFicha) {
  const [abierta, setAbierta] = useState(() => !c.que_ofrece)
  const tipo = TIPOS.find((t) => t.valor === c.tipo)?.texto
  return (
    <details className="ficha" open={abierta} onToggle={(ev) => setAbierta(ev.currentTarget.open)}>
      <summary>
        <span className="ficha__titulo">{c.nombre}</span>
        <Chip tono="neutro">{tipo ?? c.tipo}</Chip>
        {c.le_compre && <Chip tono="info">Le compré</Chip>}
      </summary>
      <div className="ficha__cuerpo">
        <div className="rejilla-4">
          <ControlGuardado tipo="texto" etiqueta="Nombre" obligatorio valor={c.nombre} alGuardar={guardar(c, 'nombre')} />
          <ControlGuardado tipo="opciones" etiqueta="Tipo" obligatorio opciones={TIPOS} valor={c.tipo} alGuardar={guardar(c, 'tipo')} />
          <ControlGuardado tipo="texto" etiqueta="Precio" valor={c.precio} alGuardar={guardar(c, 'precio')} />
          <ControlGuardado tipo="opciones" etiqueta="¿Le compré o lo probé?" opciones={SI_NO} valor={aSiNo(c.le_compre)} alGuardar={(v) => guardar(c, 'le_compre')(deSiNo(v))} />
        </div>
        <div className="rejilla-2">
          <ControlGuardado tipo="area" etiqueta="¿Qué ofrece?" valor={c.que_ofrece} alGuardar={guardar(c, 'que_ofrece')} />
          <ControlGuardado tipo="area" etiqueta="¿Cómo vende?" valor={c.como_vende} alGuardar={guardar(c, 'como_vende')} />
          <ControlGuardado tipo="area" etiqueta="¿Qué hace bien?" valor={c.que_hace_bien} alGuardar={guardar(c, 'que_hace_bien')} />
          <ControlGuardado tipo="area" etiqueta="¿Qué le falta?" valor={c.que_le_falta} alGuardar={guardar(c, 'que_le_falta')} />
        </div>
        <ControlGuardado tipo="area" etiqueta="¿Qué dicen sus clientes? (reseñas, quejas)" valor={c.que_dicen_clientes} alGuardar={guardar(c, 'que_dicen_clientes')} />
        <div className="ficha__pie">
          <BotonArchivar que={`a «${c.nombre}»`} alArchivar={alArchivar} />
        </div>
      </div>
    </details>
  )
}

interface PropsTabla {
  criterios: ReturnType<typeof useFilas<Criterio>>
  competidores: Competidor[]
  alEditar: () => Promise<void>
  alAgregarCriterio: (texto: string) => Promise<void>
}

/** Criterio × competidor (bien/regular/mal) y «mi oferta». Una calificación por par (índice único). */
function TablaComparativa({ criterios, competidores, alEditar, alAgregarCriterio }: PropsTabla) {
  const ids = criterios.filas.map((c) => c.id)
  // Sin filtro por proyecto en la tabla: RLS limita al alumno y aquí se cruzan con los criterios del proyecto.
  const calif = useFilas<Calificacion>('calificaciones_competencia', {}, { soloActivos: false, habilitado: ids.length > 0 })
  const valor = (criterioId: string, competidorId: string) =>
    calif.filas.find((x) => x.criterio_id === criterioId && x.competidor_id === competidorId && x.activo)?.calificacion ?? null

  async function calificar(criterioId: string, competidorId: string, v: unknown) {
    await alEditar()
    const fila = calif.filas.find((x) => x.criterio_id === criterioId && x.competidor_id === competidorId)
    const calificacion = (v as Calificacion['calificacion']) ?? null
    if (fila) await calif.actualizar(fila.id, { calificacion, activo: true })
    else if (calificacion) await calif.agregar({ criterio_id: criterioId, competidor_id: competidorId, calificacion })
  }

  return (
    <>
      <table className="tabla-ed">
        <thead>
          <tr>
            <th style={{ width: '22%' }}>Lo que le importa al cliente</th>
            {competidores.map((c) => (
              <th key={c.id}>{c.nombre}</th>
            ))}
            <th style={{ width: '24%' }}>Mi oferta</th>
            <th className="acciones"><span className="sr-only">Acciones</span></th>
          </tr>
        </thead>
        <tbody>
          {criterios.filas.map((cr) => (
            <tr key={cr.id}>
              <td>
                <ControlGuardado tipo="area" crece etiqueta="Criterio" etiquetaOculta obligatorio valor={cr.criterio} alGuardar={async (v) => { await alEditar(); await criterios.actualizar(cr.id, { criterio: v as string }) }} />
              </td>
              {competidores.map((c) => (
                <td key={c.id}>
                  <ControlGuardado tipo="opciones" etiqueta={`${c.nombre} en ${cr.criterio}`} etiquetaOculta opciones={CALIFICACIONES} valor={valor(cr.id, c.id)} alGuardar={(v) => calificar(cr.id, c.id, v)} />
                </td>
              ))}
              <td>
                <ControlGuardado tipo="area" crece etiqueta={`Mi oferta en ${cr.criterio}`} etiquetaOculta valor={cr.mi_oferta} alGuardar={async (v) => { await alEditar(); await criterios.actualizar(cr.id, { mi_oferta: v as string | null }) }} />
              </td>
              <td className="acciones"><BotonArchivar que={`el criterio «${cr.criterio}»`} alArchivar={() => criterios.archivar(cr.id)} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="tabla-ed__pie">
        <AgregarFila etiqueta="Nuevo criterio" alAgregar={alAgregarCriterio} />
      </div>
    </>
  )
}
