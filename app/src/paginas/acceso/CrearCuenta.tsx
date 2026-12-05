import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase, urlDeRegreso } from '../../lib/supabase'
import { mensajeDeError } from '../../lib/errores-acceso'
import { errorContrasena, errorCorreo, MIN_CONTRASENA } from '../../lib/validar'
import { Aviso, Boton, Campo } from '../../ui'
import { MarcoAcceso } from './MarcoAcceso'

interface Errores {
  nombre?: string
  correo?: string
  contrasena?: string
}

export function CrearCuenta() {
  const navegar = useNavigate()
  const [nombre, setNombre] = useState('')
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [errores, setErrores] = useState<Errores>({})
  const [error, setError] = useState<string | null>(null)
  const [yaExiste, setYaExiste] = useState(false)
  const [enviando, setEnviando] = useState(false)

  async function crear(e: FormEvent) {
    e.preventDefault()
    const nuevos: Errores = {
      nombre: nombre.trim() ? undefined : 'Escribe tu nombre.',
      correo: errorCorreo(correo),
      contrasena: errorContrasena(contrasena),
    }
    setErrores(nuevos)
    setError(null)
    setYaExiste(false)
    if (nuevos.nombre || nuevos.correo || nuevos.contrasena) return

    setEnviando(true)
    const { data, error: err } = await supabase.auth.signUp({
      email: correo.trim(),
      password: contrasena,
      options: { data: { nombre: nombre.trim() }, emailRedirectTo: urlDeRegreso('/') },
    })
    setEnviando(false)
    if (err) {
      setYaExiste(err.code === 'user_already_exists' || err.code === 'email_exists')
      setError(mensajeDeError(err))
      return
    }
    // Con confirmación de correo, Supabase no revela si el correo ya existía: devuelve un usuario sin identidades.
    if (data.user && data.user.identities?.length === 0) {
      setYaExiste(true)
      setError(mensajeDeError({ code: 'user_already_exists' }))
      return
    }
    navegar('/revisa-tu-correo', { replace: true, state: { correo: correo.trim() } })
  }

  return (
    <MarcoAcceso
      titulo="Crea tu cuenta"
      subtitulo="Tu cuaderno del método Desde Cero, guardado en un solo lugar."
      pie={
        <span>
          ¿Ya tienes cuenta? <Link to="/entrar">Entra</Link>
        </span>
      }
    >
      <form className="acceso__form" onSubmit={crear} noValidate>
        {error && (
          <Aviso tono="error">
            {error} {yaExiste && <Link to="/entrar">Ir a Entrar</Link>}
          </Aviso>
        )}
        <Campo etiqueta="Tu nombre" autoComplete="name" value={nombre} onChange={(e) => { setNombre(e.target.value); setErrores((x) => ({ ...x, nombre: undefined })) }} error={errores.nombre} />
        <Campo etiqueta="Correo" type="email" autoComplete="email" inputMode="email" value={correo} onChange={(e) => { setCorreo(e.target.value); setErrores((x) => ({ ...x, correo: undefined })) }} error={errores.correo} />
        <Campo
          etiqueta="Contraseña"
          type="password"
          autoComplete="new-password"
          value={contrasena}
          onChange={(e) => { setContrasena(e.target.value); setErrores((x) => ({ ...x, contrasena: undefined })) }}
          ayuda={`Mínimo ${MIN_CONTRASENA} caracteres.`}
          error={errores.contrasena}
        />
        <Boton type="submit" variante="principal" bloque disabled={enviando}>
          {enviando ? 'Creando cuenta…' : 'Crear cuenta'}
        </Boton>
      </form>
    </MarcoAcceso>
  )
}
