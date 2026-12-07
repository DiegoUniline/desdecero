import type { ReactNode } from 'react'
import './acceso.css'

interface Props {
  titulo: string
  subtitulo?: string
  children: ReactNode
  pie?: ReactNode
}

const ETAPAS = ['C', 'E', 'R', 'O', 'GO']

/** OT-20: marco de las pantallas de acceso. Tarjeta de dos paneles sobre el color de la marca:
 *  a la izquierda el mensaje y el diagrama de los Tres Sí; a la derecha la marca y el formulario. */
export function MarcoAcceso({ titulo, subtitulo, children, pie }: Props) {
  return (
    <main className="acceso">
      <div className="acceso__tarjeta">
        <section className="acceso__lado" aria-label="Desde Cero">
          <p className="acceso__saludo">
            ¡Hola! Entra para seguir construyendo tu negocio <span>desde cero</span>
          </p>
          <p className="acceso__frase">«Si toca empezar otra vez desde cero, lo haremos bien.» · Diego León</p>
          <svg className="acceso__ilustracion" viewBox="0 0 360 265" aria-hidden="true">
            <circle cx="140" cy="105" r="72" className="trazo trazo--a" />
            <circle cx="220" cy="105" r="72" className="trazo trazo--b" />
            <circle cx="180" cy="170" r="72" className="trazo" />
            <circle cx="180" cy="128" r="27" className="relleno" />
            <text x="62" y="40">Talento</text>
            <text x="298" y="40">Pasión</text>
            <text x="180" y="260">Mercado</text>
            <text x="180" y="126" className="claro">Punto</text>
            <text x="180" y="138" className="claro">Cero</text>
          </svg>
          <ol className="acceso__etapas" aria-label="De CERO a GO">
            {ETAPAS.map((e) => (
              <li key={e} className={e === 'GO' ? 'acceso__etapa acceso__etapa--go' : 'acceso__etapa'}>
                {e}
              </li>
            ))}
          </ol>
        </section>
        <section className="acceso__form-lado">
          <p className="acceso__marca">
            Desde <span>Cero</span>
          </p>
          <h1 className="acceso__titulo">{titulo}</h1>
          {subtitulo && <p className="acceso__sub">{subtitulo}</p>}
          <div className="acceso__cuerpo">{children}</div>
          {pie && <div className="acceso__pie">{pie}</div>}
        </section>
      </div>
      <a className="acceso__volver" href="/">
        ← Conoce el método Desde Cero
      </a>
    </main>
  )
}
