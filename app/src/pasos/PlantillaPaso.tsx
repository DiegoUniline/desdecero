import type { ReactNode } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { NOMBRE_ETAPA } from '../lib/progreso'
import { Boton, Chip, Tarjeta } from '../ui'
import type { usePaso } from './usePaso'
import { QueHacer, TuEjercicio } from './GuiaLibro'
import { paginas } from './libro'
import './pasos.css'

interface Props {
  paso: ReturnType<typeof usePaso>
  /** Nombre del proyecto (pasos 2–12) para el encabezado. */
  proyecto?: string
  /** false en Tres Sí: la lista del paso 1 vive en su pantalla principal. */
  conChecklist?: boolean
  /** false: oculta «Tu ejercicio» y «Sabes que terminaste cuando…» (con pestañas solo van en la última, D-063). */
  conCierre?: boolean
  children: ReactNode
}

const ESTADO = {
  sin_iniciar: { texto: 'Sin iniciar', tono: 'neutro' },
  en_progreso: { texto: 'En progreso', tono: 'aviso' },
  terminado: { texto: 'Terminado', tono: 'exito' },
} as const

/** Encabezado del libro (pregunta e idea clave), contenido del paso y «Sabes que terminaste cuando…». */
export function PlantillaPaso({ paso: p, proyecto, conChecklist = true, conCierre = true, children }: Props) {
  if (!p.paso) return <p className="cargando" role="status">Cargando…</p>
  const { paso } = p
  const marcadas = p.items.filter((i) => p.marcado(i.id)).length
  return (
    <article className="paso">
      <header className="paso__cabecera">
        <p className="paso__kicker">
          {proyecto ? `${proyecto} · ` : ''}Paso {paso.numero} · Etapa {paso.etapa} · {NOMBRE_ETAPA[paso.etapa]}
          {paso.pagina_inicio ? ` · Libro ${paginas(paso.pagina_inicio, paso.pagina_fin)}` : ''}
        </p>
        <div className="paso__titulo-fila">
          <h1 className="paso__titulo">{paso.titulo}</h1>
          <Chip tono={ESTADO[p.estado].tono}>{ESTADO[p.estado].texto}</Chip>
        </div>
        {paso.pregunta && <p className="paso__pregunta">{paso.pregunta}</p>}
        {paso.idea_clave && (
          <blockquote className="paso__idea">
            <span>La idea clave{paso.pagina_fin ? ` · ${paginas(paso.pagina_fin)}` : ''}</span>
            {paso.idea_clave}
          </blockquote>
        )}
      </header>

      {conChecklist && <QueHacer paso={paso} guia={p.guia} abierta={p.estado === 'sin_iniciar'} />}

      {children}

      {conChecklist && conCierre && <TuEjercicio guia={p.guia} />}

      {conChecklist && conCierre && (
      <Tarjeta titulo="Sabes que terminaste cuando…" className="paso__checklist">
        {p.items.length === 0 ? (
          <p className="paso__nota">Este paso todavía no tiene lista.</p>
        ) : (
          <ul>
            {p.items.map((item) => (
              <li key={item.id}>
                <label>
                  <input type="checkbox" className="casilla" checked={p.marcado(item.id)} onChange={(e) => void p.marcarCasilla(item.id, e.target.checked)} />
                  <span>{item.texto}</span>
                </label>
              </li>
            ))}
          </ul>
        )}
        <div className="paso__terminar">
          <span className="paso__nota">
            {marcadas} de {p.items.length} marcadas. Puedes terminar el paso aunque falte alguna.
          </span>
          {p.estado === 'terminado' ? (
            <Boton onClick={() => void p.reabrir()}>Reabrir paso</Boton>
          ) : (
            <Boton variante="principal" onClick={() => void p.terminar()}>
              <CheckCircle2 size={16} aria-hidden /> Marcar paso como terminado
            </Boton>
          )}
        </div>
      </Tarjeta>
      )}
    </article>
  )
}
