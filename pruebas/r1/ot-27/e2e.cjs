// E2E OT-27: paso 1 con una parte por pestaña (D-063) contra Supabase «Desdecero».
// Uso: node e2e.cjs <base> <correo>
const { chromium, devices } = require('playwright')
const [B, correo] = process.argv.slice(2), O = __dirname + '/'
const log = []; const ok = (m) => { log.push('OK ' + m); console.log('OK', m) }
const pausa = (ms) => new Promise((r) => setTimeout(r, ms))
const falla = (m) => { throw new Error(m) }
;(async () => {
  const b = await chromium.launch()
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
  const p = await ctx.newPage()
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
  const guardado = async () => { await pausa(400); await p.getByText('Guardado', { exact: false }).first().waitFor({ timeout: 10000 }); await pausa(300) }
  const revisar = async (pg, donde) => {
    const r = await pg.evaluate(() => ({
      cortes: [...document.querySelectorAll('textarea')].filter((t) => t.scrollHeight > t.clientHeight + 1).length,
      desborde: document.documentElement.scrollWidth > innerWidth + 1,
    }))
    if (r.cortes || r.desborde) falla(`${donde}: ${JSON.stringify(r)}`)
  }
  const foto = async (n, pg = p) => { await revisar(pg, n); await pg.screenshot({ path: O + n + '.png', fullPage: true }) }
  const panel = () => p.getByRole('tabpanel')
  const tab = (n) => p.getByRole('tab', { name: n })

  await p.goto(B + '/app/entrar')
  await p.getByLabel('Correo').fill(correo); await p.getByLabel('Contraseña', { exact: true }).fill('Prueba-e2e-2026')
  await p.getByRole('button', { name: 'Entrar' }).click()
  await p.getByText('Hola, Ana Prueba').waitFor({ timeout: 15000 })

  await p.goto(B + '/app/paso-1')
  const tabs = p.getByRole('tablist', { name: 'Partes del paso 1' }); await tabs.waitFor()
  const nombres = await tabs.getByRole('tab').allInnerTexts()
  if (nombres.length !== 6) falla('pestañas: ' + nombres.length)
  ok('6 pestañas en el orden del libro: ' + nombres.map((t) => t.split('\n')[1]).join(' · '))
  if (await p.getByText('Sabes que terminaste cuando…').count()) falla('la lista de cierre se ve en la pestaña 1')
  if (await p.getByRole('region', { name: 'Tres evidencias de tu pasión' }).count()) falla('la pasión se ve en la pestaña 1')
  ok('la pestaña 1 solo muestra habilidades (ni pasión ni lista de cierre)')
  await foto('01-habilidades-vacio')

  const h = 'Manejo Excel en todos sus niveles'
  const e = p.getByLabel('Nueva habilidad técnica'); await e.fill(h); await e.press('Enter')
  const g = p.getByRole('radiogroup', { name: `Qué tan bueno eres en ${h}` }); await g.waitFor()
  await g.getByRole('radio', { name: '5 de 5' }).click(); await guardado()
  await tab(/Habilidades.*completa/).waitFor(); ok('al calificar todas, la pestaña Habilidades muestra ✓ (completa)')
  await foto('02-habilidades')

  await p.getByRole('button', { name: /Siguiente: Tres personas/ }).click()
  await p.waitForURL('**/paso-1?parte=personas'); await panel().getByText('0 de 3 respondieron').waitFor()
  ok('«Siguiente» lleva a Tres personas y la dirección cambia a ?parte=personas')
  await p.reload(); await tab(/Tres personas/).and(p.locator('[aria-selected="true"]')).waitFor()
  ok('al recargar sigue en Tres personas')
  await foto('03-tres-personas')

  await tab(/Tu pasión/).click()
  const ev = p.getByLabel('Nueva evidencia de tu pasión')
  for (const t of ['Podría hablar una hora de compresores', 'Veo videos de refrigeración', 'Arreglo aparatos de mis vecinos']) {
    await ev.fill(t); await ev.press('Enter'); await p.getByText(t, { exact: true }).waitFor()
  }
  await tab(/Tu pasión.*completa/).waitFor(); ok('pasión 3 de 3 → pestaña con ✓')
  await foto('04-pasion')

  await tab(/FODA/).click(); await panel().getByText(/Fortalezas/).first().waitFor(); await foto('05-foda'); ok('FODA en su propia pestaña')
  await tab(/Tu pista/).click(); await p.getByLabel('Horas por semana').waitFor(); await foto('06-pista'); ok('pista en su propia pestaña')

  await tab(/Tu pista/).focus(); await p.keyboard.press('End')
  await p.getByText('Sabes que terminaste cuando…').waitFor()
  if (await p.getByRole('button', { name: /Siguiente:/ }).count()) falla('«Siguiente» en la última pestaña')
  ok('teclado (Fin) → Conclusión; la lista «Sabes que terminaste cuando…» solo aparece aquí, sin «Siguiente»')
  await foto('07-conclusion')

  const pt = await (await b.newContext({ ...devices['iPhone 13'] })).newPage()
  pt.on('pageerror', (e) => errs.push(e.message))
  await pt.goto(B + '/app/entrar')
  await pt.getByLabel('Correo').fill(correo); await pt.getByLabel('Contraseña', { exact: true }).fill('Prueba-e2e-2026')
  await pt.getByRole('button', { name: 'Entrar' }).click(); await pt.getByText('Hola, Ana Prueba').waitFor({ timeout: 15000 })
  await pt.goto(B + '/app/paso-1?parte=pasion'); await pt.getByRole('tablist').waitFor()
  await pt.getByText('Arreglo aparatos de mis vecinos').waitFor({ state: 'attached' })
  const desb = await pt.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)
  await pt.screenshot({ path: O + '08-telefono-pasion.png', fullPage: true })
  ok('teléfono: abre directo en «Tu pasión» con ?parte=pasion · ' + (desb ? 'desborde horizontal YA EXISTENTE sin pestañas (marco de escritorio; pendiente OT-M, D-041)' : 'sin desborde'))

  const reales = errs.filter((x) => !/favicon/.test(x))
  if (reales.length) falla('errores en consola:\n' + reales.join('\n'))
  ok('sin errores en consola')
  require('fs').writeFileSync(O + 'e2e-log.txt', log.join('\n') + '\n')
  await b.close()
})().catch((e) => { console.error('FALLO', e.message); require('fs').writeFileSync(O + 'e2e-log.txt', log.join('\n') + '\nFALLO ' + e.message + '\n'); process.exit(1) })
