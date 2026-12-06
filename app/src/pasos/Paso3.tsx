import { useFilas } from '../datos/useFilas'
import type { Dolor, Proyecto, UsuarioObjetivo } from '../datos/tipos'
import { lecturaDolor } from '../lib/progreso'
import { Aviso, Chip, ControlGuardado, Tarjeta } from '../ui'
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

  // Primero el grupo elegido en el paso 2.
  const ordenados = [...grupos.filas].sort((a, b) => Number(!!b.elegido) - Number(!!a.elegido))

  return (
    <PlantillaPaso paso={paso} proyecto={proyecto.nombre}>
      {aValidar > MAX_VALIDAR && (
        <Aviso tono="info">Marcaste {aValidar} dolores para validar. El libro dice: «Elige los tres dolores con mayor puntuación» (p. 41).</Aviso>
      )}
      {ordenados.map((g) => {
        const suyos = dolores.filas.filter((d) => d.usuario_objetivo_id === g.id).sort(porPuntos)
        return (
          <Tarjeta key={g.id} titulo={<>Dolores de: {g.grupo} {g.elegido && <Chip tono="info">Grupo elegido</Chip>}</>}>
            <table className="tabla-ed">
              <thead>
                <tr>
                  <th style={{ width: '20%' }}>Dolor</th>
                  <th>¿Qué le pasa por eso?</th>
                  <th>¿Qué ya intentó?</th>
                  <th>¿Cuánto le cuesta?</th>
                  <th title="1 = casi nunca · 5 = todos los días">Frecuencia (1–5)</th>
                  <th title="1 = molestia · 5 = le quita el sueño">Intensidad (1–5)</th>
                  <th>Puntos</th>
                  <th>¿Validar?</th>
                  <th className="acciones"><span className="sr-only">Acciones</span></th>
                </tr>
              </thead>
              <tbody>
                {suyos.map((d) => {
                  const lectura = lecturaDolor(d.puntos)
                  return (
                    <tr key={d.id}>
                      <td><ControlGuardado tipo="texto" etiqueta="Dolor" etiquetaOculta obligatorio valor={d.dolor} alGuardar={guardar(d, 'dolor')} /></td>
                      <td><ControlGuardado tipo="texto" etiqueta="¿Qué le pasa por eso?" etiquetaOculta valor={d.consecuencia} alGuardar={guardar(d, 'consecuencia')} /></td>
                      <td><ControlGuardado tipo="texto" etiqueta="¿Qué ya intentó?" etiquetaOculta valor={d.lo_que_ya_intento} alGuardar={guardar(d, 'lo_que_ya_intento')} /></td>
                      <td><ControlGuardado tipo="texto" etiqueta="¿Cuánto le cuesta?" etiquetaOculta valor={d.cuanto_le_cuesta} alGuardar={guardar(d, 'cuanto_le_cuesta')} /></td>
                      <td><ControlGuardado tipo="entero" etiqueta="Frecuencia" etiquetaOculta min={1} max={5} valor={d.frecuencia} alGuardar={guardar(d, 'frecuencia')} /></td>
                      <td><ControlGuardado tipo="entero" etiqueta="Intensidad" etiquetaOculta min={1} max={5} valor={d.intensidad} alGuardar={guardar(d, 'intensidad')} /></td>
                      <td>
                        <span className="puntos">{d.puntos ?? '—'}</span> {lectura && <Chip tono={lectura.tono}>{lectura.texto}</Chip>}
                      </td>
                      <td><ControlGuardado tipo="opciones" etiqueta="¿Validar?" etiquetaOculta opciones={SI_NO} valor={aSiNo(d.para_validar)} alGuardar={(v) => guardar(d, 'para_validar')(deSiNo(v))} /></td>
                      <td className="acciones"><BotonArchivar que={`el dolor «${d.dolor}»`} alArchivar={() => dolores.archivar(d.id)} /></td>
                    </tr>
                  )
                })}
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
    </PlantillaPaso>
  )
}
