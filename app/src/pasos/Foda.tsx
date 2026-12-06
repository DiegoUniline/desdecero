import { useState, type KeyboardEvent } from 'react'
import { Plus } from 'lucide-react'
import type { CuadranteFoda, FraseFoda, Habilidad } from '../datos/tipos'
import type { useFilas } from '../datos/useFilas'
import { Boton, Chip, Tarjeta } from '../ui'
import { BotonArchivar } from './comunes'
import { CUADRANTES, REGLAS_FODA, conteo, existe, sugerenciasFortalezas, tieneFortalezaDeOtros } from './foda'

interface Props {
  frases: ReturnType<typeof useFilas<FraseFoda>>
  usuarioId: string
  alEditar: () => Promise<void>
  /** Tus 3 habilidades más fuertes (D-044), para sugerirlas como fortalezas. */
  top: Habilidad[]
  titulo: string
}

/** Paso 1 · FODA personal por frases (OT-16): la tabla del libro (p. 25), Enter agrega, meta de tres por cuadrante (p. 30). */
export function Foda({ frases, usuarioId, alEditar, top, titulo }: Props) {
  const agregar = async (cuadrante: CuadranteFoda, frase: string, me_lo_dijeron_otros = false) => {
    await alEditar()
    await frases.agregar({ usuario_id: usuarioId, cuadrante, frase, me_lo_dijeron_otros })
  }
  const [arriba, abajo] = [CUADRANTES.slice(0, 2), CUADRANTES.slice(2)]
  return (
    <Tarjeta titulo={titulo}>
      <p className="seccion__desc">El FODA es una herramienta clásica de las empresas. Aquí la usamos sobre ti. Escribe una frase, da Enter y sigue con la siguiente.</p>
      <div className="foda" role="group" aria-label="FODA personal">
        <span />
        <span className="foda__eje">Lo que depende de ti</span>
        <span className="foda__eje">Lo que viene de afuera</span>
        <span className="foda__eje foda__eje--fila">Lo que ayuda</span>
        {arriba.map((c) => <Cuadrante key={c.cuadrante} {...c} frases={frases} alEditar={alEditar} alAgregar={agregar} top={top} />)}
        <span className="foda__eje foda__eje--fila">Lo que estorba</span>
        {abajo.map((c) => <Cuadrante key={c.cuadrante} {...c} frases={frases} alEditar={alEditar} alAgregar={agregar} top={top} />)}
      </div>
      {frases.filas.some((f) => f.cuadrante === 'fortaleza') && !tieneFortalezaDeOtros(frases.filas) && (
        <p className="paso__nota foda__aviso">El libro pide que al menos una fortaleza venga de lo que te dijeron otros (p. 30). Márcala con «Me lo dijeron» o pásala desde las respuestas de tus tres personas.</p>
      )}
      <div className="foda__reglas">
        <strong>Tres reglas para que te sirva</strong> <span className="guia__pag">p. 26</span>
        <ul>
          {REGLAS_FODA.map((r) => <li key={r}>{r}</li>)}
        </ul>
      </div>
    </Tarjeta>
  )
}

type PropsCuadrante = (typeof CUADRANTES)[number] & Pick<Props, 'frases' | 'alEditar' | 'top'> & {
  alAgregar: (c: CuadranteFoda, frase: string) => Promise<void>
}

function Cuadrante({ cuadrante, titulo, ayuda, frases, alEditar, alAgregar, top }: PropsCuadrante) {
  const [texto, setTexto] = useState('')
  const [aviso, setAviso] = useState<string | null>(null)
  const suyas = frases.filas.filter((f) => f.cuadrante === cuadrante)
  const c = conteo(frases.filas, cuadrante)
  const sugerencias = cuadrante === 'fortaleza' ? sugerenciasFortalezas(top, frases.filas) : []

  async function agregar(valor = texto.trim()) {
    if (!valor) return
    if (existe(frases.filas, cuadrante, valor)) {
      setAviso('Ya la tienes en este cuadrante.')
      return
    }
    setTexto('')
    setAviso(null)
    await alAgregar(cuadrante, valor)
  }
  function alTeclear(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      void agregar()
    }
  }

  return (
    <section className={`foda__cuadrante foda__cuadrante--${cuadrante}`} aria-label={titulo}>
      <header className="foda__cabeza">
        <h4>{titulo}</h4>
        <Chip tono={c.completo ? 'exito' : 'neutro'}>{c.texto}</Chip>
      </header>
      <p className="paso__nota">{ayuda[0].toUpperCase() + ayuda.slice(1)}</p>
      <ul className="habilidades__lista" aria-label={`Frases de ${titulo}`}>
        {suyas.map((f) => (
          <li key={f.id} className="habilidad">
            <span className="habilidad__nombre">{f.frase}</span>
            {cuadrante === 'fortaleza' && (
              <label className="habilidad__otros" title="Al menos una fortaleza debe venir de lo que te dijeron otros (p. 30)">
                <input
                  type="checkbox"
                  className="casilla"
                  checked={!!f.me_lo_dijeron_otros}
                  onChange={async (e) => {
                    await alEditar()
                    await frases.actualizar(f.id, { me_lo_dijeron_otros: e.target.checked })
                  }}
                />
                Me lo dijeron
              </label>
            )}
            <BotonArchivar que={`«${f.frase}»`} alArchivar={() => frases.archivar(f.id)} />
          </li>
        ))}
      </ul>
      {sugerencias.length > 0 && (
        <div className="foda__sugerencias">
          <span className="paso__nota">De tus habilidades más fuertes:</span>
          {sugerencias.map((s) => (
            <button key={s} type="button" className="foda__sugerencia" onClick={() => void agregar(s)}>
              <Plus size={14} aria-hidden /> {s}
            </button>
          ))}
        </div>
      )}
      <div className="agregar-fila">
        <input
          aria-label={`Nueva frase en ${titulo}`}
          placeholder="Escribe una frase concreta y da Enter…"
          value={texto}
          onChange={(e) => {
            setTexto(e.target.value)
            setAviso(null)
          }}
          onKeyDown={alTeclear}
        />
        <Boton onClick={() => void agregar()} disabled={!texto.trim()} aria-label={`Agregar a ${titulo}`}>
          <Plus size={16} aria-hidden />
        </Boton>
      </div>
      {aviso && <Chip tono="aviso">{aviso}</Chip>}
    </section>
  )
}
