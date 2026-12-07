// OT-18 (D-053): arma el sitio publicado. Vite deja la app en dist/app (base /app/); aquí se agregan las
// páginas públicas indexables en la raíz de dist: una carpeta con index.html por página, sitemap y robots.
import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PAGINAS, SITIO, AUTOR } from '../landing/paginas.mjs'

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(raiz, 'dist')
const landing = join(raiz, 'landing')
if (!existsSync(join(dist, 'app', 'index.html'))) throw new Error('Falta dist/app: corre vite build antes.')

// Limpia lo que no sea la app (restos de compilaciones anteriores).
for (const f of readdirSync(dist)) if (f !== 'app') rmSync(join(dist, f), { recursive: true, force: true })

const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const navegacion = PAGINAS.filter((p) => p.nav)

// Si un correo de Supabase regresa a la raíz (configuración vieja), lleva el código a la app sin perderlo.
const reenvioSesion = `<script>(function(){var s=location.search,h=location.hash;if(/[?&](code|token_hash|error)=/.test(s)||/access_token|type=recovery/.test(h)){location.replace('/app/'+s+h)}})()</script>`

function documento(p, cuerpo) {
  const url = SITIO + p.ruta
  const datos = p.ruta === '/'
    ? { '@context': 'https://schema.org', '@type': 'Book', name: 'Desde Cero', author: { '@type': 'Person', name: AUTOR }, inLanguage: 'es-MX', url }
    : p.ruta === '/autor/'
      ? { '@context': 'https://schema.org', '@type': 'Person', name: AUTOR, alumniOf: { '@type': 'CollegeOrUniversity', name: 'Centro Universitario de la Costa Sur' }, url }
      : { '@context': 'https://schema.org', '@type': 'WebPage', name: p.titulo, url, inLanguage: 'es-MX' }
  return `<!doctype html>
<html lang="es-MX">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.titulo)}</title>
<meta name="description" content="${esc(p.descripcion)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_MX">
<meta property="og:site_name" content="Desde Cero">
<meta property="og:title" content="${esc(p.titulo)}">
<meta property="og:description" content="${esc(p.descripcion)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITIO}/compartir.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#f1f1f4">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="preload" href="/fuentes/inter-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/tokens.css">
<link rel="stylesheet" href="/sitio.css">
<script type="application/ld+json">${JSON.stringify(datos)}</script>
${p.ruta === '/' ? reenvioSesion : ''}
</head>
<body>
<a class="salto" href="#contenido">Ir al contenido</a>
<header class="cabeza"><div class="envoltura cabeza__fila">
  <a class="marca" href="/" aria-label="Desde Cero, inicio">Desde <span>Cero</span></a>
  <nav class="nav" aria-label="Secciones">
    ${navegacion.map((n) => `<a href="${n.ruta}"${n.ruta === p.ruta ? ' aria-current="page"' : ''}>${n.nav}</a>`).join('\n    ')}
  </nav>
  <a class="boton boton--principal" href="/app/">Entrar</a>
</div></header>
<main id="contenido" class="envoltura">
${cuerpo}
</main>
<footer class="pie"><div class="envoltura">
  <span>© 2026 ${AUTOR} · Desde Cero</span>
  <span>${navegacion.map((n) => `<a href="${n.ruta}">${n.nav}</a>`).join(' · ')} · <a href="/app/">Cuaderno</a></span>
</div></footer>
</body>
</html>
`
}

for (const p of PAGINAS) {
  const carpeta = join(dist, p.ruta)
  mkdirSync(carpeta, { recursive: true })
  writeFileSync(join(carpeta, 'index.html'), documento(p, p.cuerpo()))
}
writeFileSync(join(dist, '404.html'), documento(
  { ruta: '/404', titulo: 'No encontramos esa página · Desde Cero', descripcion: 'La página que buscas no existe.' },
  `<div class="lienzo"><section class="celda"><p class="etiqueta">Error 404</p><h1>No encontramos esa página</h1><div class="acciones"><a class="boton boton--principal" href="/">Ir al inicio</a><a class="boton" href="/app/">Entrar al cuaderno</a></div></section></div>`,
).replace('<link rel="canonical"', '<meta name="robots" content="noindex">\n<link rel="canonical"'))

const hoy = new Date().toISOString().slice(0, 10)
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGINAS.map((p) => `  <url><loc>${SITIO}${p.ruta}</loc><lastmod>${hoy}</lastmod></url>`).join('\n')}
</urlset>
`)
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /app/\nSitemap: ${SITIO}/sitemap.xml\n`)

cpSync(join(raiz, 'src', 'estilos', 'tokens.css'), join(dist, 'tokens.css'))
for (const f of ['sitio.css', 'favicon.svg', 'compartir.png']) if (existsSync(join(landing, f))) cpSync(join(landing, f), join(dist, f))
mkdirSync(join(dist, 'fuentes'), { recursive: true })
for (const w of [400, 600, 700]) cpSync(join(raiz, 'node_modules', '@fontsource', 'inter', 'files', `inter-latin-${w}-normal.woff2`), join(dist, 'fuentes', `inter-${w}.woff2`))

// Citas del libro para la verificación literal (pruebas/r1/ot-18).
writeFileSync(join(landing, 'citas.json'), JSON.stringify(PAGINAS.flatMap((p) => p.citas.map(([texto, pagina]) => ({ texto, pagina, ruta: p.ruta }))), null, 2) + '\n')
console.log(`Sitio armado: ${PAGINAS.length} páginas + 404, sitemap y robots.`)
