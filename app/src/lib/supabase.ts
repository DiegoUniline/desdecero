import { createClient } from '@supabase/supabase-js'
import { BASE_RUTAS } from './rutas'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const llave = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

if (!url || !llave) {
  throw new Error('Falta configurar VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY (ver app/.env.example).')
}

/** Cliente único de Supabase. Solo llave pública: la seguridad la imponen las políticas RLS (D-039). */
export const supabase = createClient(url, llave, {
  auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true, autoRefreshToken: true },
})

/** Dirección a la que regresan los enlaces de los correos (confirmación y nueva contraseña). */
export const urlDeRegreso = (ruta = '/') => `${window.location.origin}${BASE_RUTAS}${ruta}`
