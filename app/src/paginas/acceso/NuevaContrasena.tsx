import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { mensajeDeError } from '../../lib/errores-acceso'
import { errorContrasena, MIN_CONTRASENA } from '../../lib/validar'
import { useSesion } from '../../sesion/contexto'
import { Aviso, Boton, Campo } from '../../ui'
import { MarcoAcceso } from './MarcoAcceso'

export function NuevaContrasena() {
  const { cargando, sesion } = useSesion()
  const navegar = useNavigate()
  const [contrasena, setContrasena] = useState('')
  const [repetir, setRepetir] = useState('')
  const [errorCampo, setErrorCampo] = useState<string>()
  const [error, setError] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  if (cargando) return <p className="cargando" role="status">Cargando…</p>
  if (!sesion)
    return (
      <MarcoAcceso titulo="Enlace no válido" pie={<Link to="/entrar">Volver a Entrar</Link>}>
        <Aviso tono="error">
          El enlace ya venció o ya se usó. <Link to="/olvide-contrasena">Pide uno nuevo</Link>.
        </Aviso>
      </MarcoAcceso>
    )

  async function guardar(e: FormEvent) {
    e.preventDefault()
    const invalido = errorContrasena(contrasena) ?? (contrasena !== repetir ? 'Las dos contraseñas no coinciden.' : undefined)
    setErrorCampo(invalido)
    setError(null)
    if (invalido) return
    setEnviando(true)
    const { error: err } = await supabase.auth.updateUser({ password: contrasena })
    setEnviando(false)
    if (err) setError(mensajeDeError(err))
    else navegar('/', { replace: true, state: { aviso: 'Contraseña actualizada.' } })
  }

  return (
    <MarcoAcceso titulo="Crea tu nueva contraseña">
      <form className="acceso__form" onSubmit={guardar} noValidate>
        {error && <Aviso tono="error">{error}</Aviso>}
        <Campo etiqueta="Nueva contraseña" type="password" autoComplete="new-password" value={contrasena} onChange={(e) => setContrasena(e.target.value)} ayuda={`Mínimo ${MIN_CONTRASENA} caracteres.`} />
        <Campo etiqueta="Repite la contraseña" type="password" autoComplete="new-password" value={repetir} onChange={(e) => { setRepetir(e.target.value); setErrorCampo(undefined) }} error={errorCampo} />
        <Boton type="submit" variante="principal" bloque disabled={enviando}>
          {enviando ? 'Guardando…' : 'Guardar contraseña'}
        </Boton>
      </form>
    </MarcoAcceso>
  )
}
