import { useId, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react'

interface Base {
  etiqueta: string
  ayuda?: string
  error?: string
  /** Valor calculado por el sistema: se muestra en gris y no se puede editar. */
  calculado?: boolean
}

type PropsInput = Base & InputHTMLAttributes<HTMLInputElement> & { multilinea?: false }
type PropsArea = Base & TextareaHTMLAttributes<HTMLTextAreaElement> & { multilinea: true }

export function Campo(props: PropsInput | PropsArea) {
  const { etiqueta, ayuda, error, calculado = false, id, multilinea, ...control } = props
  const generado = useId()
  const idControl = id ?? generado
  const idAyuda = ayuda ? `${idControl}-ayuda` : undefined
  const idError = error ? `${idControl}-error` : undefined
  const describedBy = [idAyuda, idError].filter(Boolean).join(' ') || undefined
  const comunes = {
    id: idControl,
    className: 'campo__control',
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
    readOnly: calculado || undefined,
    tabIndex: calculado ? -1 : undefined,
  }

  return (
    <div className="campo">
      <label className="campo__etiqueta" htmlFor={idControl}>
        {etiqueta}
      </label>
      {multilinea ? (
        <textarea {...(control as TextareaHTMLAttributes<HTMLTextAreaElement>)} {...comunes} />
      ) : (
        <input {...(control as InputHTMLAttributes<HTMLInputElement>)} {...comunes} />
      )}
      {ayuda && <span id={idAyuda} className="campo__ayuda">{ayuda}</span>}
      {error && (
        <span id={idError} className="campo__error" role="alert">
          ⚠ {error}
        </span>
      )}
    </div>
  )
}
