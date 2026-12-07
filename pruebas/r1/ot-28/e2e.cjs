// E2E OT-28: pasos 2–5 con una parte por pestaña (D-063) contra Supabase «Desdecero».
// Uso: node e2e.cjs <base> <correo> <proyecto_id>  (proyecto con 2 grupos —Fondas elegido— y 3 dolores)
const { chromium, devices } = require('playwright')
const [B, correo, pid] = process.argv.slice(2), O = __dirname + '/'
const log = []; const ok = (m) => { log.push('OK ' + m); console.log('OK', m) }
const pausa = (ms) => new Promise((r) => setTimeout(r, ms))
const falla = (m) => { throw new Error(m) }
;(async () => {
  const b = await chromium.launch()
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
  const p = await ctx.newPage()
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
  const guardado = async () => { await pausa(400); await p.getByText('Guardado', { exact: false }).first().waitFor({ timeout: 10000 }); await pausa(300) }
  const foto = async (n) => {
    const c = await p.evaluate(() => [...document.querySelectorAll('textarea')].filter((t) => t.scrollHeight > t.clientHeight + 1).length)
    if (c) falla(`${n}: ${c} cajas cortan texto`)
    await p.screenshot({ path: O + n + '.png', fullPage: true })
  }
  const tab = (n) => p.getByRole('tab', { name: n })
  const nombres = async (lista) => p.getByRole('tablist', { name: lista }).locator('.pestanas__etiqueta').allInnerTexts()
  const cierre = () => p.getByText('Sabes que terminaste cuando…').count()
  const ir = async (n, q = '') => { await p.goto(B + `/app/proyecto/${pid}/paso/${n}${q}`); await p.getByRole('tablist').waitFor() }

  await p.goto(B + '/app/entrar')
  await p.getByLabel('Correo').fill(correo); await p.getByLabel('Contraseña', { exact: true }).fill('Prueba-e2e-2026')
  await p.getByRole('button', { name: 'Entrar' }).click()
  await p.getByText('Hola, Ana Prueba').waitFor({ timeout: 15000 })

  // Paso 2
  await ir(2)
  ok('Paso 2 · pestañas: ' + (await nombres('Partes del paso 2')).join(' · '))
  await p.getByRole('cell').first().waitFor()
  if (await p.getByText('Grupo elegido: Fondas').count() || await cierre()) falla('paso 2: el mapa o la lista de cierre se ven en «Grupos posibles»')
  await tab(/Grupos posibles/).getByText('2 de 10 · 1 elegido').waitFor()
  ok('Paso 2 · «Grupos posibles» solo muestra la tabla · avance «2 de 10 · 1 elegido»')
  await foto('01-paso2-grupos')
  await p.getByRole('button', { name: /Siguiente: Mapa de empatía/ }).click()
  await p.getByText('Grupo elegido: Fondas').waitFor()
  await p.getByLabel('Nombre', { exact: true }).fill('Doña Lupe'); await p.getByLabel('Nombre', { exact: true }).blur(); await guardado()
  await tab(/Mapa de empatía/).getByText('1 de 9 campos').waitFor()
  if (!(await cierre())) falla('paso 2: falta la lista de cierre en la última pestaña')
  ok('Paso 2 · «Mapa de empatía» con su avance (1 de 9 campos) y la lista de cierre al final')
  await foto('02-paso2-mapa')

  // Paso 3
  await ir(3)
  const g3 = await nombres('Grupos del paso 3')
  if (g3[0] !== 'Fondas (elegido)') falla('paso 3: primero debe ir el grupo elegido: ' + g3)
  await p.getByText('Se les echa a perder la mercancía').waitFor()
  if (await p.getByText('El refrigerador gasta mucha luz').count()) falla('paso 3: se ven dolores de otro grupo')
  await tab(/Fondas/).getByText('2 de 2 calificados · 2 a validar').waitFor()
  ok('Paso 3 · una pestaña por grupo, el elegido primero · solo sus dolores · «2 de 2 calificados · 2 a validar» con ✓')
  await foto('03-paso3-fondas')
  await tab(/Tiendas de abarrotes/).click(); await p.getByText('El refrigerador gasta mucha luz').waitFor()
  if (!/\?parte=/.test(p.url())) falla('paso 3: la pestaña no quedó en la dirección')
  if (!(await cierre())) falla('paso 3: falta la lista de cierre en la última pestaña')
  ok('Paso 3 · otro grupo en su pestaña, guardada en la dirección; lista de cierre en la última')

  // Paso 4
  await ir(4)
  ok('Paso 4 · pestañas: ' + (await nombres('Partes del paso 4')).join(' · '))
  await p.getByRole('region', { name: 'Tus dolores como afirmaciones' }).waitFor()
  const meta = p.getByLabel('¿A cuántas personas vas a entrevistar?'); await meta.fill('10'); await meta.blur(); await guardado()
  await tab(/Antes de preguntar/).getByText('1 de 3').waitFor()
  ok('Paso 4 · «Antes de preguntar» con metas, afirmaciones y guion; avance «1 de 3» al poner la meta')
  await foto('04-paso4-antes')
  await p.getByRole('button', { name: /Siguiente: Entrevistas/ }).click()
  await tab(/Entrevistas/).getByText('0 de 10').waitFor()
  await p.getByLabel('Nombre de la persona entrevistada').waitFor()
  ok('Paso 4 · «Entrevistas» cuenta contra la meta (0 de 10)')
  await tab(/Resultado/).click(); await p.getByText('Mi decisión').waitFor()
  if (!(await cierre())) falla('paso 4: falta la lista de cierre en «Resultado»')
  ok('Paso 4 · «Resultado» con la decisión y la lista de cierre')
  await foto('05-paso4-resultado')

  // Paso 5
  await ir(5)
  ok('Paso 5 · pestañas: ' + (await nombres('Partes del paso 5')).join(' · '))
  await tab(/Amenazas y oportunidades/).click()
  for (const [et, ts] of [['Nueva amenaza', ['Técnicos baratos sin factura', 'Cadenas con servicio propio', 'Refacciones que suben de precio']], ['Nueva oportunidad', ['Nadie da mantenimiento preventivo', 'Atención en menos de 2 horas', 'Pago con tarjeta en sitio']]]) {
    const e = p.getByLabel(et); for (const t of ts) { await e.fill(t); await e.press('Enter'); await p.getByText(t, { exact: true }).waitFor() }
  }
  await tab(/Amenazas y oportunidades.*completa/).waitFor()
  ok('Paso 5 · tres amenazas y tres oportunidades → pestaña con ✓ (6 de 6)')
  await foto('06-paso5-amenazas')
  await tab(/Qué haré distinto/).click(); await p.getByLabel('Eliminar').waitFor()
  if (await cierre()) falla('paso 5: la lista de cierre aparece fuera de la última pestaña')
  ok('Paso 5 · «¿Qué haré distinto?» en su pestaña, sin la lista de cierre')

  // Teléfono
  const pt = await (await b.newContext({ ...devices['iPhone 13'], storageState: await ctx.storageState() })).newPage()
  pt.on('pageerror', (e) => errs.push(e.message))
  await pt.goto(B + `/app/proyecto/${pid}/paso/4?parte=entrevistas`); await pt.getByRole('tablist').waitFor()
  await pt.getByLabel('Nombre de la persona entrevistada').waitFor({ state: 'attached' })
  const desb = await pt.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)
  await pt.screenshot({ path: O + '07-telefono-paso4.png', fullPage: true })
  ok('teléfono: paso 4 abre directo en «Entrevistas» · ' + (desb ? 'desborde horizontal YA EXISTENTE (marco de escritorio; pendiente OT-M, D-041)' : 'sin desborde'))

  const reales = errs.filter((x) => !/favicon/.test(x))
  if (reales.length) falla('errores en consola:\n' + reales.join('\n'))
  ok('sin errores en consola')
  require('fs').writeFileSync(O + 'e2e-log.txt', log.join('\n') + '\n')
  await b.close()
})().catch((e) => { console.error('FALLO', e.message); require('fs').writeFileSync(O + 'e2e-log.txt', log.join('\n') + '\nFALLO ' + e.message + '\n'); process.exit(1) })
