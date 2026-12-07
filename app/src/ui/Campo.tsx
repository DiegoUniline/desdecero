import { useId, useState, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { Eye, EyeOff } from 'lucide-react'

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
  const [verClave, setVerClave] = useState(false)
  const esClave = !multilinea && (control as InputHTMLAttributes<HTMLInputElement>).type === 'password'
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
      <span className="campo__cabeza">
        <label className="campo__etiqueta" htmlFor={idControl}>
          {etiqueta}
        </label>
        {control.required && <span className="campo__obligatorio" aria-hidden="true">*</span>}
      </span>
      {multilinea ? (
        <textarea {...(control as TextareaHTMLAttributes<HTMLTextAreaElement>)} {...comunes} />
      ) : esClave ? (
        // OT-20: el «ojito» muestra u oculta la contraseña para revisar lo que se escribió.
        <div className="campo__clave">
          <input {...(control as InputHTMLAttributes<HTMLInputElement>)} {...comunes} type={verClave ? 'text' : 'password'} />
          <button type="button" className="campo__ojo" aria-label={verClave ? 'Ocultar contraseña' : 'Mostrar contraseña'} aria-pressed={verClave} aria-controls={idControl} onClick={() => setVerClave((v) => !v)}>
            {verClave ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}
          </button>
        </div>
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
