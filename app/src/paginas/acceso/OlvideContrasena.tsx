import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { supabase, urlDeRegreso } from '../../lib/supabase'
import { mensajeDeError } from '../../lib/errores-acceso'
import { errorCorreo } from '../../lib/validar'
import { Aviso, Boton, Campo } from '../../ui'
import { MarcoAcceso } from './MarcoAcceso'

export function OlvideContrasena() {
  const [correo, setCorreo] = useState('')
  const [errorCampo, setErrorCampo] = useState<string>()
  const [error, setError] = useState<string | null>(null)
  const [enviado, setEnviado] = useState(false)
  const [enviando, setEnviando] = useState(false)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    const invalido = errorCorreo(correo)
    setErrorCampo(invalido)
    setError(null)
    if (invalido) return
    setEnviando(true)
    const { error: err } = await supabase.auth.resetPasswordForEmail(correo.trim(), { redirectTo: urlDeRegreso('/nueva-contrasena') })
    setEnviando(false)
    if (err) setError(mensajeDeError(err))
    else setEnviado(true)
  }

  return (
    <MarcoAcceso titulo="Recupera tu contraseña" subtitulo="Te enviaremos un enlace para crear una nueva." pie={<Link to="/entrar">Volver a Entrar</Link>}>
      {enviado ? (
        <Aviso tono="exito">Si hay una cuenta con {correo.trim()}, te llegará un correo con el enlace. Revisa también spam.</Aviso>
      ) : (
        <form className="acceso__form" onSubmit={enviar} noValidate>
          {error && <Aviso tono="error">{error}</Aviso>}
          <Campo etiqueta="Correo" type="email" autoComplete="email" inputMode="email" value={correo} onChange={(e) => { setCorreo(e.target.value); setErrorCampo(undefined) }} error={errorCampo} />
          <Boton type="submit" variante="principal" bloque disabled={enviando}>
            {enviando ? 'Enviando…' : 'Enviar enlace'}
          </Boton>
        </form>
      )}
    </MarcoAcceso>
  )
}
