import { useEffect, useId, useRef, useState } from 'react'

import { convertir, type TipoControl as Tipo, type ValorControl as Valor } from '../lib/convertir'
export interface Opcion {
  valor: string
  texto: string
}

interface Props {
  tipo: Tipo
  valor: Valor
  alGuardar: (v: Valor) => Promise<unknown> | unknown
  etiqueta: string
  /** En tablas la etiqueta va en el encabezado: solo se anuncia a lectores de pantalla. */
  etiquetaOculta?: boolean
  opciones?: Opcion[]
  ayuda?: string
  obligatorio?: boolean
  min?: number
  max?: number
  placeholder?: string
  filas?: number
  deshabilitado?: boolean
}

const ESPERA_MS = 800

const aTexto = (v: Valor) => (v === null || v === undefined ? '' : String(v))

/** Campo que se guarda solo: al salir del campo o tras una pausa al escribir. */
export function ControlGuardado(p: Props) {
  const id = useId()
  const [texto, setTexto] = useState(aTexto(p.valor))
  const [error, setError] = useState<string | null>(null)
  const [editando, setEditando] = useState(false)
  const temporizador = useRef<number | undefined>(undefined)

  // Si el dato cambia desde fuera (p. ej. recálculo de la BD) y no se está editando, mostrarlo.
  const externo = aTexto(p.valor)
  const [externoPrevio, setExternoPrevio] = useState(externo)
  if (externo !== externoPrevio) {
    setExternoPrevio(externo)
    if (!editando) setTexto(externo)
  }

  useEffect(() => () => window.clearTimeout(temporizador.current), [])

  function guardar(nuevo: string) {
    window.clearTimeout(temporizador.current)
    if (nuevo === externo) return
    if (p.obligatorio && !nuevo.trim()) {
      setError('No puede quedar vacío.')
      return
    }
    const v = convertir(p.tipo, nuevo)
    if (typeof v === 'number' && ((p.min !== undefined && v < p.min) || (p.max !== undefined && v > p.max))) {
      setError(`Usa un valor del ${p.min} al ${p.max}.`)
      return
    }
    if ((p.tipo === 'entero' || p.tipo === 'dinero') && nuevo.trim() && v === null) {
      setError('Escribe solo números.')
      return
    }
    setError(null)
    // Si quien guarda responde false (regla de negocio, p. ej. «uno o dos grupos»), el control vuelve al valor guardado.
    const previo = externo
    void Promise.resolve(p.alGuardar(v)).then((r) => {
      if (r === false) setTexto(previo)
    })
  }

  function cambiar(nuevo: string) {
    setTexto(nuevo)
    setError(null)
    window.clearTimeout(temporizador.current)
    temporizador.current = window.setTimeout(() => guardar(nuevo), ESPERA_MS)
  }

  const comunes = {
    id,
    className: 'campo__control',
    disabled: p.deshabilitado,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': [p.ayuda && `${id}-a`, error && `${id}-e`].filter(Boolean).join(' ') || undefined,
    'aria-label': p.etiquetaOculta ? p.etiqueta : undefined,
  }

  let control
  if (p.tipo === 'casilla') {
    control = (
      <input
        type="checkbox"
        className="casilla"
        id={id}
        aria-label={p.etiquetaOculta ? p.etiqueta : undefined}
        checked={p.valor === true}
        disabled={p.deshabilitado}
        onChange={(e) => void p.alGuardar(e.target.checked)}
      />
    )
  } else if (p.tipo === 'opciones') {
    control = (
      <select
        {...comunes}
        value={texto}
        onChange={(e) => {
          setTexto(e.target.value)
          guardar(e.target.value)
        }}
      >
        <option value="">—</option>
        {p.opciones?.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.texto}
          </option>
        ))}
      </select>
    )
  } else if (p.tipo === 'area') {
    control = (
      <textarea
        {...comunes}
        rows={p.filas ?? 3}
        value={texto}
        placeholder={p.placeholder}
        onFocus={() => setEditando(true)}
        onBlur={() => {
          setEditando(false)
          guardar(texto)
        }}
        onChange={(e) => cambiar(e.target.value)}
      />
    )
  } else {
    control = (
      <input
        {...comunes}
        type={p.tipo === 'fecha' ? 'date' : 'text'}
        inputMode={p.tipo === 'entero' ? 'numeric' : p.tipo === 'dinero' ? 'decimal' : undefined}
        value={texto}
        placeholder={p.placeholder}
        onFocus={() => setEditando(true)}
        onBlur={() => {
          setEditando(false)
          guardar(texto)
        }}
        onChange={(e) => cambiar(e.target.value)}
      />
    )
  }

  if (p.etiquetaOculta) {
    return (
      <div className="celda">
        {control}
        {error && <span id={`${id}-e`} className="campo__error" role="alert">⚠ {error}</span>}
      </div>
    )
  }
  return (
    <div className={p.tipo === 'casilla' ? 'campo campo--casilla' : 'campo'}>
      <label className="campo__etiqueta" htmlFor={id}>
        {p.etiqueta}
      </label>
      {control}
      {p.ayuda && <span id={`${id}-a`} className="campo__ayuda">{p.ayuda}</span>}
      {error && <span id={`${id}-e`} className="campo__error" role="alert">⚠ {error}</span>}
    </div>
  )
}
