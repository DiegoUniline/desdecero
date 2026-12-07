import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { supabase, urlDeRegreso } from '../../lib/supabase'
import { mensajeDeError } from '../../lib/errores-acceso'
import { Aviso, Boton, Campo } from '../../ui'
import { MarcoAcceso } from './MarcoAcceso'

export function Entrar() {
  const navegar = useNavigate()
  const ubicacion = useLocation()
  const desde = (ubicacion.state as { desde?: string } | null)?.desde ?? '/'
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState<{ texto: string; sinConfirmar: boolean } | null>(null)
  const [reenviado, setReenviado] = useState(false)

  async function entrar(e: FormEvent) {
    e.preventDefault()
    setEnviando(true)
    setError(null)
    setReenviado(false)
    const { error: err } = await supabase.auth.signInWithPassword({ email: correo.trim(), password: contrasena })
    setEnviando(false)
    if (err) {
      setError({ texto: mensajeDeError(err), sinConfirmar: err.code === 'email_not_confirmed' })
      return
    }
    navegar(desde, { replace: true })
  }

  async function reenviar() {
    const { error: err } = await supabase.auth.resend({
      type: 'signup',
      email: correo.trim(),
      options: { emailRedirectTo: urlDeRegreso('/') },
    })
    if (err) setError({ texto: mensajeDeError(err), sinConfirmar: true })
    else setReenviado(true)
  }

  return (
    <MarcoAcceso
      titulo="Entrar"
      subtitulo="Sigue llenando tu cuaderno donde lo dejaste."
      pie={
        <span>
          ¿No tienes cuenta? <Link to="/crear-cuenta">Crea una</Link>
        </span>
      }
    >
      <form className="acceso__form" onSubmit={entrar} noValidate>
        {error && (
          <Aviso tono="error">
            <p className="aviso__texto">{error.texto}</p>
            {error.sinConfirmar && (
              <Boton onClick={reenviar} bloque className="aviso__accion">
                Reenviar correo
              </Boton>
            )}
          </Aviso>
        )}
        {reenviado && <Aviso tono="exito">Listo, te enviamos otro correo. Revisa también la carpeta de spam.</Aviso>}
        <Campo etiqueta="Correo" type="email" autoComplete="email" inputMode="email" required value={correo} onChange={(e) => setCorreo(e.target.value)} />
        <Campo etiqueta="Contraseña" type="password" autoComplete="current-password" required value={contrasena} onChange={(e) => setContrasena(e.target.value)} />
        <Boton type="submit" variante="principal" bloque disabled={enviando || !correo || !contrasena}>
          {enviando ? 'Entrando…' : 'Entrar'}
        </Boton>
        <Link className="acceso__enlace" to="/olvide-contrasena">
          Olvidé mi contraseña
        </Link>
      </form>
    </MarcoAcceso>
  )
}
