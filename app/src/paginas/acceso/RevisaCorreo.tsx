import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { MailCheck } from 'lucide-react'
import { supabase, urlDeRegreso } from '../../lib/supabase'
import { mensajeDeError } from '../../lib/errores-acceso'
import { Aviso, Boton } from '../../ui'
import { MarcoAcceso } from './MarcoAcceso'

export function RevisaCorreo() {
  const correo = (useLocation().state as { correo?: string } | null)?.correo
  const [estado, setEstado] = useState<{ tono: 'exito' | 'error'; texto: string } | null>(null)

  async function reenviar() {
    if (!correo) return
    const { error } = await supabase.auth.resend({ type: 'signup', email: correo, options: { emailRedirectTo: urlDeRegreso('/') } })
    setEstado(error ? { tono: 'error', texto: mensajeDeError(error) } : { tono: 'exito', texto: 'Te enviamos otro correo.' })
  }

  return (
    <MarcoAcceso titulo="Revisa tu correo" pie={<Link to="/entrar">Ya confirmé, quiero entrar</Link>}>
      <div className="acceso__form">
        <MailCheck size={40} aria-hidden style={{ color: 'var(--color-acento)' }} />
        <p style={{ margin: 0 }}>
          Te enviamos un enlace {correo ? <>a <strong>{correo}</strong></> : 'a tu correo'}. Ábrelo para activar tu cuenta y entrar a tu cuaderno.
        </p>
        <p className="acceso__sub">Si no lo ves en unos minutos, revisa la carpeta de spam.</p>
        {estado && <Aviso tono={estado.tono}>{estado.texto}</Aviso>}
        {correo && <Boton onClick={reenviar}>Reenviar correo</Boton>}
      </div>
    </MarcoAcceso>
  )
}
