import { useState } from 'react'
import { BookOpen } from 'lucide-react'
import type { ReactNode } from 'react'
import type { GuiaPaso, PasoMetodo } from '../datos/tipos'
import { Tarjeta } from '../ui'
import { deSeccion, paginas } from './libro'

/** «Qué hacer · libro p. X»: «Cómo se hace» literal con su página, la herramienta y dónde profundizar (D-043). */
export function QueHacer({ paso, guia, abierta }: { paso: PasoMetodo; guia: GuiaPaso[]; abierta: boolean }) {
  const pasos = deSeccion(guia, 'como_se_hace')
  if (pasos.length === 0) return null
  const herramientas = deSeccion(guia, 'herramienta')
  const citas = deSeccion(guia, 'ver_en_libro')
  return <Plegable titulo={`Qué hacer · libro ${paginas(paso.pagina_inicio, paso.pagina_fin)}`} abierta={abierta}>
    {cuerpo(pasos, herramientas, citas)}
  </Plegable>
}

/** Abierta la primera vez (paso sin iniciar); después recuerda lo que el alumno elija mientras está en la pantalla. */
function Plegable({ titulo, abierta, children }: { titulo: string; abierta: boolean; children: ReactNode }) {
  const [abiertaAhora, setAbierta] = useState(abierta)
  return (
    <details className="guia" open={abiertaAhora} onToggle={(e) => setAbierta(e.currentTarget.open)}>
      <summary>
        <BookOpen size={16} aria-hidden /> {titulo}
        <span className="guia__nota">Texto del libro</span>
      </summary>
      {children}
    </details>
  )
}

function cuerpo(pasos: GuiaPaso[], herramientas: GuiaPaso[], citas: GuiaPaso[]) {
  return (
    <>
      <div className="guia__cuerpo">
        <ol className="guia__pasos">
          {pasos.map((g) => (
            <li key={g.id}>
              <TextoLibro texto={g.texto} /> <span className="guia__pag">{paginas(g.pagina)}</span>
            </li>
          ))}
        </ol>
        {herramientas.length > 0 && (
          <p className="guia__linea">
            {herramientas.map((h, i) => (
              <span key={h.id}>
                {i > 0 && ' · '}
                <strong>{h.texto}</strong> <span className="guia__pag">{paginas(h.pagina)}</span>
              </span>
            ))}
          </p>
        )}
        {citas.length > 0 && (
          <p className="guia__linea guia__citas">
            <span>En el libro:</span>
            {citas.map((c) => (
              <span key={c.id} className="guia__cita">
                {c.texto} · {paginas(c.pagina)}
              </span>
            ))}
          </p>
        )}
      </div>
    </>
  )
}

/** Renglón con subincisos «·» (los «◦» del libro) mostrados en lista. */
function TextoLibro({ texto }: { texto: string }) {
  const [principal, ...subs] = texto.split(' · ')
  // El primer enunciado del libro va en negritas, como en el original («Haz tu inventario de habilidades.»).
  const m = principal.match(/^([^.?!:]+[.?!:])\s(.*)$/)
  return (
    <>
      {m ? (
        <>
          <strong>{m[1]}</strong> {m[2]}
        </>
      ) : (
        principal
      )}
      {subs.length > 0 && (
        <ul className="guia__subs">
          {subs.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      )}
    </>
  )
}

/** «Tu ejercicio · p. X»: lo que el libro pide entregar al terminar el paso. */
export function TuEjercicio({ guia }: { guia: GuiaPaso[] }) {
  const filas = deSeccion(guia, 'ejercicio')
  const intro = filas.find((f) => f.orden === 0)
  const items = filas.filter((f) => f.orden > 0)
  if (items.length === 0) return null
  return (
    <Tarjeta titulo={`Tu ejercicio · ${paginas(items[0].pagina)}`} className="ejercicio">
      {intro && <p className="seccion__desc">{intro.texto}</p>}
      <ol className="guia__pasos">
        {items.map((g) => (
          <li key={g.id}>{g.texto}</li>
        ))}
      </ol>
    </Tarjeta>
  )
}
