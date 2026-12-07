import { useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { useFilas } from '../datos/useFilas'
import type { Dolor, Proyecto, UsuarioObjetivo } from '../datos/tipos'
import { lecturaDolor } from '../lib/progreso'
import { Aviso, Chip, ControlGuardado, Pestanas, Tarjeta, usePestanaEnUrl, type Pestana } from '../ui'
import { AgregarFila, BotonArchivar } from './comunes'
import { SI_NO, aSiNo, deSiNo } from './siNo'
import { PlantillaPaso } from './PlantillaPaso'
import { usePaso } from './usePaso'

const MAX_VALIDAR = 3
const porPuntos = (a: Dolor, b: Dolor) => (b.puntos ?? -1) - (a.puntos ?? -1)

/** Paso 3 · ¿Qué le duele? Dolores por grupo, frecuencia × intensidad y cuáles validar. */
export function Paso3({ proyecto }: { proyecto: Proyecto }) {
  const paso = usePaso(3, proyecto.id)
  const grupos = useFilas<UsuarioObjetivo>('usuarios_objetivo', { proyecto_id: proyecto.id })
  const dolores = useFilas<Dolor>('dolores', { proyecto_id: proyecto.id })
  const aValidar = dolores.filas.filter((d) => d.para_validar).length
  // Primero el grupo elegido en el paso 2; una pestaña por grupo (D-063).
  const ordenados = [...grupos.filas].sort((a, b) => Number(!!b.elegido) - Number(!!a.elegido))
  const [parte, irA] = usePestanaEnUrl(ordenados.map((g) => g.id))

  const guardar = (d: Dolor, campo: keyof Dolor) => async (v: unknown) => {
    await paso.alEditar()
    await dolores.actualizar(d.id, { [campo]: v } as Partial<Dolor>)
  }

  if (!grupos.cargando && grupos.filas.length === 0)
    return (
      <PlantillaPaso paso={paso} proyecto={proyecto.nombre}>
        <Aviso tono="info">Primero anota al menos un grupo en el paso 2: cada dolor pertenece a un grupo.</Aviso>
      </PlantillaPaso>
    )

  const pestanas: Pestana[] = ordenados.map((g) => {
    const suyos = dolores.filas.filter((d) => d.usuario_objetivo_id === g.id)
    const calificados = suyos.filter((d) => d.puntos !== null).length
    const marcados = suyos.filter((d) => d.para_validar).length
    return {
      id: g.id,
      etiqueta: g.elegido ? `${g.grupo} (elegido)` : g.grupo,
      avance: suyos.length ? `${calificados} de ${suyos.length} calificados${marcados ? ` · ${marcados} a validar` : ''}` : 'Sin dolores',
      completa: suyos.length > 0 && calificados === suyos.length,
    }
  })
  const ultima = ordenados[ordenados.length - 1]?.id

  return (
    <PlantillaPaso paso={paso} proyecto={proyecto.nombre} conCierre={parte === ultima}>
      {aValidar > MAX_VALIDAR && (
        <Aviso tono="info">Marcaste {aValidar} dolores para validar. El libro dice: «Elige los tres dolores con mayor puntuación» (p. 41).</Aviso>
      )}
      {ordenados.length > 0 && (
      <Pestanas etiqueta="Grupos del paso 3" activa={parte} alCambiar={irA} pestanas={pestanas}>
      {ordenados.filter((g) => g.id === parte).map((g) => {
        const suyos = dolores.filas.filter((d) => d.usuario_objetivo_id === g.id).sort(porPuntos)
        return (
          <Tarjeta key={g.id} titulo={<>Dolores de: {g.grupo} {g.elegido && <Chip tono="info">Grupo elegido</Chip>}</>}>
            <table className="tabla-ed">
              <thead>
                <tr>
                  <th className="acciones"><span className="sr-only">Detalles</span></th>
                  <th style={{ width: '36%' }}>Dolor</th>
                  <th style={{ width: '13%', whiteSpace: 'nowrap' }} title="1 = casi nunca · 5 = todos los días">Frecuencia (1–5)</th>
                  <th style={{ width: '13%', whiteSpace: 'nowrap' }} title="1 = molestia · 5 = le quita el sueño">Intensidad (1–5)</th>
                  <th>Puntos</th>
                  <th>¿Validar?</th>
                  <th className="acciones"><span className="sr-only">Acciones</span></th>
                </tr>
              </thead>
              <tbody>
                {suyos.map((d) => (
                  <FilaDolor key={d.id} d={d} guardar={guardar} alArchivar={() => dolores.archivar(d.id)} />
                ))}
              </tbody>
            </table>
            <div className="tabla-ed__pie">
              <AgregarFila
                etiqueta={`Nuevo dolor de ${g.grupo}`}
                alAgregar={async (texto) => {
                  await paso.alEditar()
                  await dolores.agregar({ proyecto_id: proyecto.id, usuario_objetivo_id: g.id, dolor: texto })
                }}
              />
            </div>
          </Tarjeta>
        )
      })}
      <p className="paso__nota">
        Califica cada dolor del 1 al 5 en frecuencia (¿cada cuánto pasa?) e intensidad (¿cuánto le cuesta cuando pasa?). Multiplica: el resultado va de 1 a 25. Una puntuación de 16 o más suele indicar un dolor por el que la gente paga. Debajo de 9, casi siempre es una molestia que se tolera. <span className="guia__pag">p. 41</span>
      </p>
      </Pestanas>
      )}
    </PlantillaPaso>
  )
}

const DETALLES = [
  ['consecuencia', '¿Qué le pasa por eso?', 'En sus palabras y con una consecuencia concreta (p. 41).'],
  ['lo_que_ya_intento', '¿Qué ya intentó?', 'Si lo han intentado varias veces sin éxito, ahí hay oportunidad (p. 41).'],
  ['cuanto_le_cuesta', '¿Cuánto le cuesta?', '¿Cuánto le cuesta cuando pasa? (p. 41)'],
] as const

/** Un dolor: renglón con lo que se compara (dolor y números) y, al abrirlo, sus tres detalles a lo ancho (OT-15). */
function FilaDolor({ d, guardar, alArchivar }: { d: Dolor; guardar: (d: Dolor, campo: keyof Dolor) => (v: unknown) => Promise<void>; alArchivar: () => Promise<unknown> }) {
  const llenos = DETALLES.filter(([c]) => (d[c] ?? '').toString().trim()).length
  // Recién agregado (sin detalles) se abre para invitar a llenarlo; con detalles, cerrado para comparar.
  const [abierto, setAbierto] = useState(llenos === 0)
  const lectura = lecturaDolor(d.puntos)
  const idDetalle = `detalle-${d.id}`
  return (
    <>
      <tr className={abierto ? 'fila--abierta' : undefined}>
        <td className="acciones">
          <button type="button" className="icono-btn icono-btn--neutro" aria-expanded={abierto} aria-controls={idDetalle} aria-label={`${abierto ? 'Cerrar' : 'Abrir'} detalles de «${d.dolor}»`} onClick={() => setAbierto(!abierto)}>
            {abierto ? <ChevronDown size={16} aria-hidden /> : <ChevronRight size={16} aria-hidden />}
          </button>
        </td>
        <td>
          <ControlGuardado tipo="area" crece etiqueta="Dolor" etiquetaOculta obligatorio valor={d.dolor} alGuardar={guardar(d, 'dolor')} />
          {!abierto && <button type="button" className="detalle-conteo" onClick={() => setAbierto(true)}>Detalles: {llenos} de 3</button>}
        </td>
        <td><ControlGuardado tipo="entero" etiqueta="Frecuencia" etiquetaOculta min={1} max={5} valor={d.frecuencia} alGuardar={guardar(d, 'frecuencia')} /></td>
        <td><ControlGuardado tipo="entero" etiqueta="Intensidad" etiquetaOculta min={1} max={5} valor={d.intensidad} alGuardar={guardar(d, 'intensidad')} /></td>
        <td>
          <span className="puntos">{d.puntos ?? '—'}</span> {lectura && <Chip tono={lectura.tono}>{lectura.texto}</Chip>}
        </td>
        <td><ControlGuardado tipo="opciones" etiqueta="¿Validar?" etiquetaOculta opciones={SI_NO} valor={aSiNo(d.para_validar)} alGuardar={(v) => guardar(d, 'para_validar')(deSiNo(v))} /></td>
        <td className="acciones"><BotonArchivar que={`el dolor «${d.dolor}»`} alArchivar={alArchivar} /></td>
      </tr>
      {abierto && (
        <tr className="fila-detalle" id={idDetalle}>
          <td />
          <td colSpan={6}>
            <div className="rejilla-3">
              {DETALLES.map(([campo, etiqueta, ayuda]) => (
                <ControlGuardado key={campo} tipo="area" crece etiqueta={etiqueta} ayuda={ayuda} valor={d[campo]} alGuardar={guardar(d, campo)} />
              ))}
            </div>
          </td>
        </tr>
      )}
    </>
  )
}
