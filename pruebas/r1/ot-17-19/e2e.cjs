// E2E OT-17 + OT-19 + OT-18 (app en /app) contra Supabase «Desdecero».
// Uso: node e2e.cjs <base> <correo> <proyecto_id>
const { chromium, devices } = require('playwright')
const [B, correo, pid] = process.argv.slice(2), O = __dirname + '/'
const log = []; const ok = (m) => { log.push('OK ' + m); console.log('OK', m) }
const pausa = (ms) => new Promise((r) => setTimeout(r, ms))
;(async () => {
  const b = await chromium.launch()
  const ctx = await b.newContext({ viewport: { width: 1650, height: 1000 }, deviceScaleFactor: 1 })
  const p = await ctx.newPage()
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
  const guardado = async () => { await pausa(400); await p.getByText('Guardado', { exact: false }).first().waitFor({ timeout: 10000 }); await pausa(300) }
  const sinCortes = async (donde) => {
    const r = await p.evaluate(() => [...document.querySelectorAll('textarea')].filter((t) => t.scrollHeight > t.clientHeight + 1).length)
    if (r) throw new Error(`${donde}: ${r} cajas cortan texto`)
  }
  const foto = async (n, pg = p) => { await sinCortes(n); await pg.screenshot({ path: O + n + '.png', fullPage: true }) }
  const lista = async (etiqueta, textos) => { const e = p.getByLabel(etiqueta); for (const t of textos) { await e.fill(t); await e.press('Enter'); await p.getByText(t, { exact: true }).waitFor() } }

  // Ruta vieja → /app (OT-18)
  await p.goto(B + '/entrar'); await p.waitForURL('**/app/entrar'); ok('ruta vieja /entrar lleva a /app/entrar')
  await p.getByLabel('Correo').fill(correo); await p.getByLabel('Contraseña', { exact: true }).fill('Prueba-e2e-2026')
  await p.getByRole('button', { name: 'Entrar' }).click()
  await p.getByText('Hola, Ana Prueba').waitFor({ timeout: 15000 }); ok('entrar en /app → «Hola, Ana Prueba»')
  if (!new URL(p.url()).pathname.startsWith('/app')) throw new Error('salió de /app: ' + p.url())

  // Paso 1 · OT-19: calificación 1–5 numerada, paneles y ancho
  await p.goto(B + '/app/paso-1')
  for (const [tipo, h, n] of [['técnica', 'Manejo Excel en todos sus niveles', 5], ['técnica', 'Reparar refrigeradores comerciales', 4], ['personal', 'Soy bueno explicando', 3]]) {
    const e = p.getByLabel(`Nueva habilidad ${tipo}`); await e.fill(h); await e.press('Enter')
    const g = p.getByRole('radiogroup', { name: `Qué tan bueno eres en ${h}` }); await g.waitFor()
    await g.getByRole('radio', { name: `${n} de 5` }).click(); await guardado()
    const llenos = await g.locator('.nivel__punto--lleno').count(); if (llenos !== n) throw new Error(`${h}: ${llenos} llenos`)
  }
  const m = await p.evaluate(() => {
    const boton = document.querySelector('.nivel__punto').getBoundingClientRect()
    const panel = getComputedStyle(document.querySelector('.habilidades')).backgroundColor
    const tarjeta = getComputedStyle(document.querySelector('.tarjeta')).backgroundColor
    const fondo = getComputedStyle(document.querySelector('.marco')).backgroundColor
    const cont = document.querySelector('.marco__contenido').getBoundingClientRect().width
    return { w: boton.width, h: boton.height, texto: document.querySelector('.nivel__punto').textContent, panel, tarjeta, fondo, cont, ventana: innerWidth }
  })
  if (m.w < 32 || m.h < 32 || m.texto !== '1') throw new Error('botón de calificación ' + JSON.stringify(m))
  if (m.panel === m.tarjeta || m.fondo === m.tarjeta) throw new Error('sin distinción de superficies ' + JSON.stringify(m))
  ok(`calificación con números 1–5 de ${m.w}×${m.h} px · panel ${m.panel} ≠ tarjeta ${m.tarjeta} ≠ fondo ${m.fondo} · contenido ${Math.round(m.cont)} de ${m.ventana} px`)

  // OT-17: pasión 3 de 3 (OT-27: vive en su pestaña)
  await p.getByRole('tab', { name: /Tu pasión/ }).click()
  await lista('Nueva evidencia de tu pasión', ['Podría hablar una hora de compresores', 'Veo videos de refrigeración los domingos', 'Arreglo gratis los aparatos de mis vecinos'])
  await p.getByRole('region', { name: 'Tres evidencias de tu pasión' }).getByText('3 de 3').waitFor(); ok('pasión: «3 de 3»')
  await p.getByLabel('Nueva evidencia de tu pasión').fill('podría hablar una hora de COMPRESORES'); await p.getByLabel('Nueva evidencia de tu pasión').press('Enter')
  await p.getByText('Ya la tienes en la lista.').waitFor(); ok('pasión repetida avisa y no se agrega')
  await foto('01-paso1-escritorio')

  // OT-17: Paso 4 afirmaciones por dolor
  await p.goto(B + `/app/proyecto/${pid}/paso/4`)
  const afirm = p.getByRole('region', { name: 'Tus dolores como afirmaciones' })
  await afirm.waitFor()
  const cajas = afirm.locator('textarea'); await cajas.first().waitFor(); const n4 = await cajas.count(); if (n4 !== 3) throw new Error('afirmaciones: ' + n4)
  const largo = 'Los dueños de fondas pierden mercancía al menos una vez al año porque el técnico no llega a tiempo y nadie les avisa cuánto va a costar la reparación ni cuándo vendrá, así que terminan tirando producto del fin de semana.'
  await cajas.nth(0).fill(largo); await cajas.nth(0).blur(); await guardado()
  await afirm.getByText('1 de 3 escritas').waitFor(); ok('Paso 4: afirmación por dolor guardada · «1 de 3 escritas»')
  await foto('02-paso4')

  // OT-17: Paso 5 amenazas / oportunidades
  await p.goto(B + `/app/proyecto/${pid}/paso/5?parte=amenazas`) // OT-28: su pestaña
  await lista('Nueva amenaza', ['Técnicos baratos sin factura', 'Cadenas con servicio propio', 'Refacciones que suben de precio'])
  await lista('Nueva oportunidad', ['Nadie da mantenimiento preventivo', 'Atención en menos de 2 horas', 'Pago con tarjeta en sitio'])
  for (const t of ['amenazas', 'oportunidades']) await p.getByRole('region', { name: new RegExp(t, 'i') }).getByText('3 de 3').first().waitFor()
  ok('Paso 5: amenazas «3 de 3» y oportunidades «3 de 3»')
  await foto('03-paso5')

  // Recarga: lo escrito sigue ahí (se guardó en Supabase)
  await p.reload(); await p.getByText('Pago con tarjeta en sitio', { exact: true }).waitFor(); ok('al recargar, amenazas/oportunidades siguen ahí')

  // Teléfono
  const tel = await b.newContext({ ...devices['iPhone 13'], storageState: await ctx.storageState() })
  const pt = await tel.newPage()
  await pt.goto(B + '/app/paso-1'); await pt.getByRole('radiogroup').first().waitFor()
  const desb = await pt.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)
  ok('teléfono Paso 1: ' + (desb ? 'HAY desborde horizontal' : 'sin desborde horizontal'))
  await pt.screenshot({ path: O + '04-paso1-telefono.png', fullPage: true })

  const reales = errs.filter((e) => !/favicon/.test(e))
  if (reales.length) throw new Error('errores en consola:\n' + reales.join('\n'))
  ok('sin errores en consola')
  require('fs').writeFileSync(O + 'e2e-log.txt', log.join('\n') + '\n')
  await b.close()
})().catch((e) => { console.error('FALLO', e.message); require('fs').writeFileSync(O + 'e2e-log.txt', log.join('\n') + '\nFALLO ' + e.message + '\n'); process.exit(1) })
