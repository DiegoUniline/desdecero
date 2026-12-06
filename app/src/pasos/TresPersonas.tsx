import { useState } from 'react'
import { ArrowRight, Check } from 'lucide-react'
import type { FraseFoda, RelacionPersona, RespuestaPersona } from '../datos/tipos'
import type { useFilas } from '../datos/useFilas'
import { Boton, Chip, ControlGuardado, Tarjeta } from '../ui'
import { PERSONAS, existe } from './foda'

interface Props {
  respuestas: ReturnType<typeof useFilas<RespuestaPersona>>
  frases: ReturnType<typeof useFilas<FraseFoda>>
  usuarioId: string
  alEditar: () => Promise<void>
  /** Lo que el alumno escribió antes en un solo cuadro (perfiles_emprendedor.para_que_me_buscan). */
  textoAnterior: string | null
  pagina: string
}

/** Paso 1 · «Pregúntale a tres personas» (OT-16, libro p. 25): una tarjeta por persona y su respuesta pasa a fortalezas (p. 30). */
export function TresPersonas({ respuestas, frases, usuarioId, alEditar, textoAnterior, pagina }: Props) {
  const de = (r: RelacionPersona) => respuestas.filas.find((x) => x.relacion === r)
  const respondieron = PERSONAS.filter((p) => de(p.relacion)).length
  const libres = PERSONAS.filter((p) => !de(p.relacion))
  const crear = async (relacion: RelacionPersona, respuesta: string, nombre: string | null = null) => {
    await alEditar()
    await respuestas.agregar({ usuario_id: usuarioId, relacion, respuesta, nombre })
  }

  return (
    <Tarjeta titulo={<>Pregúntale a tres personas <span className="tarjeta__pag">{pagina}</span></>}>
      <p className="seccion__desc">
        Pregunta a alguien que trabajó contigo, a un familiar y a un amigo: «¿Para qué me buscarías si tuvieras un problema?». Las respuestas casi siempre incluyen algo que no habías anotado.{' '}
        <Chip tono={respondieron === 3 ? 'exito' : 'neutro'}>{`${respondieron} de 3 respondieron`}</Chip>
      </p>
      {textoAnterior?.trim() && libres.length > 0 && (
        <div className="personas__anterior">
          <span className="paso__nota">Lo que tenías escrito:</span>
          <p>{textoAnterior}</p>
          <span className="paso__nota">¿De quién es? Cópialo a su tarjeta:</span>
          {libres.map((p) => (
            <Boton key={p.relacion} onClick={() => void crear(p.relacion, textoAnterior.trim())}>
              {p.titulo}
            </Boton>
          ))}
        </div>
      )}
      <div className="rejilla-3">
        {PERSONAS.map((p) => (
          <Persona key={p.relacion} {...p} fila={de(p.relacion)} respuestas={respuestas} frases={frases} usuarioId={usuarioId} alEditar={alEditar} alCrear={crear} />
        ))}
      </div>
    </Tarjeta>
  )
}

type PropsPersona = (typeof PERSONAS)[number] & Omit<Props, 'textoAnterior' | 'pagina'> & {
  fila: RespuestaPersona | undefined
  alCrear: (r: RelacionPersona, respuesta: string, nombre: string | null) => Promise<void>
}

function Persona({ relacion, titulo, fila, respuestas, frases, usuarioId, alEditar, alCrear }: PropsPersona) {
  // El nombre se puede escribir antes que la respuesta: se guarda junto con ella.
  const [nombrePendiente, setNombrePendiente] = useState<string | null>(null)
  const enFortalezas = !!fila && existe(frases.filas, 'fortaleza', fila.respuesta)
  const guardar = (campo: 'nombre' | 'respuesta') => async (v: unknown) => {
    const valor = (v as string | null) ?? null
    if (fila) {
      await alEditar()
      await respuestas.actualizar(fila.id, { [campo]: valor } as Partial<RespuestaPersona>)
    } else if (campo === 'nombre') setNombrePendiente(valor)
    else if (valor?.trim()) await alCrear(relacion, valor, nombrePendiente)
  }
  return (
    <section className="persona" aria-label={titulo}>
      <h4 className="habilidades__titulo">{titulo}</h4>
      <ControlGuardado tipo="texto" etiqueta={`Nombre (${titulo.toLowerCase()})`} placeholder="Opcional" valor={fila?.nombre ?? nombrePendiente} alGuardar={guardar('nombre')} />
      <ControlGuardado tipo="area" crece etiqueta={`Lo que respondió (${titulo.toLowerCase()})`} obligatorio={!!fila} valor={fila?.respuesta ?? null} alGuardar={guardar('respuesta')} />
      {fila && (
        <Boton
          disabled={enFortalezas}
          onClick={async () => {
            await alEditar()
            await frases.agregar({ usuario_id: usuarioId, cuadrante: 'fortaleza', frase: fila.respuesta.trim(), me_lo_dijeron_otros: true })
          }}
        >
          {enFortalezas ? <><Check size={16} aria-hidden /> Ya está en tus fortalezas</> : <><ArrowRight size={16} aria-hidden /> Pasar a fortalezas</>}
        </Boton>
      )}
    </section>
  )
}
