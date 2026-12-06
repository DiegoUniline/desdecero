import { useState, type KeyboardEvent } from 'react'
import { Archive, Plus } from 'lucide-react'
import type { Habilidad, TipoHabilidad } from '../datos/tipos'
import { Boton, Chip, Tarjeta } from '../ui'
import { textoMejores, type useHabilidades } from './habilidades'

const COLUMNAS: { tipo: TipoHabilidad; titulo: string; ejemplo: string }[] = [
  // Ejemplos literales del libro, p. 24–25.
  { tipo: 'tecnica', titulo: 'Habilidades técnicas', ejemplo: 'lo que aprendiste a hacer (reparar, diseñar, cocinar, vender, programar, enseñar, contabilizar)' },
  { tipo: 'personal', titulo: 'Habilidades personales', ejemplo: 'cómo trabajas (eres paciente, explicas bien, eres ordenado, negocias, te ganas la confianza de la gente)' },
]

interface Props {
  datos: ReturnType<typeof useHabilidades>
  usuarioId: string
  alEditar: () => Promise<void>
  /** «Inventario de habilidades · p. 24–25» */
  pagina: string
  mesesPista: number | null
}

/** Paso 1 · inventario de habilidades por filas (D-044): escribir + Enter, calificar 1–5 y resumen en números. */
export function Habilidades({ datos, usuarioId, alEditar, pagina, mesesPista }: Props) {
  const dijeronOtros = datos.filas.filter((h) => h.me_lo_dijeron_otros).length
  const calificadas = datos.filas.filter((h) => h.nivel !== null).length
  return (
    <>
      <Tarjeta titulo={<>Inventario de habilidades <span className="tarjeta__pag">{pagina}</span></>}>
        <p className="seccion__desc">Escribe todo lo que sabes hacer, sin filtrar. Escribe una, da Enter y sigue con la siguiente.</p>
        <div className="rejilla-2">
          {COLUMNAS.map((c) => (
            <Columna key={c.tipo} {...c} datos={datos} usuarioId={usuarioId} alEditar={alEditar} />
          ))}
        </div>
        <p className="paso__nota habilidades__nota">
          La calificación del 1 al 5 es de la app, no del libro: te ayuda a ver tus habilidades más fuertes.
        </p>
      </Tarjeta>

      <Tarjeta titulo="Tu resumen">
        <dl className="resumen">
          <div>
            <dt>Habilidades</dt>
            <dd>{datos.filas.length}</dd>
          </div>
          <div>
            <dt>Calificadas</dt>
            <dd>
              {calificadas} de {datos.filas.length}
            </dd>
          </div>
          <div>
            <dt>Te las dijeron otros</dt>
            <dd>{dijeronOtros}</dd>
          </div>
          <div>
            <dt>Meses de pista</dt>
            <dd>{mesesPista ?? '—'}</dd>
          </div>
        </dl>
        <p className="resumen__top">
          <strong>Tus 3 más fuertes:</strong> {datos.top.length ? textoMejores(datos.top) : 'califica tus habilidades para verlas aquí.'}
        </p>
        {datos.filas.length > 0 && dijeronOtros === 0 && (
          <p className="paso__nota">El libro pide que al menos una fortaleza venga de lo que te dijeron otros (p. 30). Márcala con «Me lo dijeron».</p>
        )}
      </Tarjeta>
    </>
  )
}

function Columna({ tipo, titulo, ejemplo, datos, usuarioId, alEditar }: (typeof COLUMNAS)[number] & Omit<Props, 'pagina' | 'mesesPista'>) {
  const [texto, setTexto] = useState('')
  const [aviso, setAviso] = useState<string | null>(null)
  const suyas = datos.filas.filter((h) => h.tipo === tipo)

  async function agregar() {
    const valor = texto.trim()
    if (!valor) return
    if (suyas.some((h) => h.habilidad.trim().toLowerCase() === valor.toLowerCase())) {
      setAviso('Ya la tienes en la lista.')
      return
    }
    setTexto('')
    setAviso(null)
    await alEditar()
    await datos.agregar({ usuario_id: usuarioId, tipo, habilidad: valor })
  }
  function alTeclear(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      void agregar()
    }
  }
  const cambiar = async (h: Habilidad, cambios: Partial<Habilidad>) => {
    await alEditar()
    await datos.actualizar(h.id, cambios)
  }

  return (
    <div className="habilidades">
      <h4 className="habilidades__titulo">{titulo}</h4>
      <p className="paso__nota">{ejemplo[0].toUpperCase() + ejemplo.slice(1)}.</p>
      <ul className="habilidades__lista" aria-label={titulo}>
        {suyas.map((h) => (
          <li key={h.id} className="habilidad">
            <span className="habilidad__nombre">{h.habilidad}</span>
            <Estrellas valor={h.nivel} nombre={h.habilidad} alCambiar={(nivel) => void cambiar(h, { nivel })} />
            <label className="habilidad__otros" title="Al menos una fortaleza debe venir de lo que te dijeron otros (p. 30)">
              <input type="checkbox" className="casilla" checked={!!h.me_lo_dijeron_otros} onChange={(e) => void cambiar(h, { me_lo_dijeron_otros: e.target.checked })} />
              Me lo dijeron
            </label>
            <button
              type="button"
              className="icono-btn"
              aria-label={`Archivar ${h.habilidad}`}
              title="Archivar"
              onClick={() => {
                if (window.confirm(`¿Archivar «${h.habilidad}»? Dejará de verse aquí, pero no se borra.`)) void datos.archivar(h.id)
              }}
            >
              <Archive size={16} aria-hidden />
            </button>
          </li>
        ))}
        {suyas.length === 0 && <li className="paso__nota">Todavía no hay ninguna.</li>}
      </ul>
      <div className="agregar-fila">
        <input
          aria-label={`Nueva habilidad ${tipo === 'tecnica' ? 'técnica' : 'personal'}`}
          placeholder="Escribe una y da Enter…"
          value={texto}
          onChange={(e) => {
            setTexto(e.target.value)
            setAviso(null)
          }}
          onKeyDown={alTeclear}
        />
        <Boton onClick={() => void agregar()} disabled={!texto.trim()}>
          <Plus size={16} aria-hidden /> Agregar
        </Boton>
      </div>
      {aviso && <Chip tono="aviso">{aviso}</Chip>}
    </div>
  )
}

/** 5 puntos para calificar de un clic; clic en el mismo nivel lo quita. Accesible como grupo de opciones. */
function Estrellas({ valor, nombre, alCambiar }: { valor: number | null; nombre: string; alCambiar: (n: number | null) => void }) {
  return (
    <span className="nivel" role="radiogroup" aria-label={`Qué tan bueno eres en ${nombre}`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={valor === n}
          aria-label={`${n} de 5`}
          className={`nivel__punto${valor !== null && n <= valor ? ' nivel__punto--lleno' : ''}`}
          onClick={() => alCambiar(valor === n ? null : n)}
        />
      ))}
      <span className="nivel__num">{valor ?? '–'}/5</span>
    </span>
  )
}
