// Cloudflare Worker (OT-18, D-053). Los archivos que existen (páginas públicas, /app/assets…) se sirven directo
// sin pasar por aquí; este código solo atiende lo que no existe:
//  · rutas viejas de la app (antes vivía en la raíz) → misma ruta dentro de /app, para no romper enlaces guardados;
//  · rutas internas de la app (/app/proyecto/…/paso/3) → /app/ (su index.html) y React decide la pantalla;
//  · lo demás → página 404.
const RUTAS_VIEJAS = ['/entrar', '/crear-cuenta', '/revisa-tu-correo', '/olvide-contrasena', '/nueva-contrasena', '/paso-1', '/proyecto', '/muestra']

export function destinoViejo(pathname) {
  return RUTAS_VIEJAS.some((r) => pathname === r || pathname.startsWith(r + '/')) ? '/app' + pathname : null
}

export default {
  async fetch(peticion, env) {
    const url = new URL(peticion.url)
    if (url.pathname === '/app') return Response.redirect(`${url.origin}/app/${url.search}`, 301)
    const viejo = destinoViejo(url.pathname)
    if (viejo) return Response.redirect(`${url.origin}${viejo}${url.search}`, 301)
    if (url.pathname.startsWith('/app/')) {
      const r = await env.ASSETS.fetch(new URL('/app/', url))
      return new Response(r.body, { status: 200, headers: r.headers })
    }
    const r = await env.ASSETS.fetch(new URL('/404', url))
    return new Response(r.body, { status: 404, headers: r.headers })
  },
}
