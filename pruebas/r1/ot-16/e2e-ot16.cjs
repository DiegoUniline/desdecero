// E2E OT-16 (web, 1280 px) contra Supabase «Desdecero»: tres personas y FODA por frases en el Paso 1.
const { chromium } = require('playwright')
const B = 'http://localhost:4173', O = __dirname + '/'
const correo = process.argv[2], clave = 'Prueba-e2e-2026'
const log = []
let b, p
const ok = (m) => { log.push('OK ' + m); console.log('OK', m) }
const pausa = (ms) => new Promise((r) => setTimeout(r, ms))

;(async () => {
  b = await chromium.launch()
  p = await b.newPage({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 2 })
  const errs = []
  p.on('pageerror', (e) => errs.push(e.message))
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
  const sinCortes = async (donde) => {
    const r = await p.evaluate(() => [...document.querySelectorAll('textarea.campo__control--crece')].filter((t) => t.scrollHeight > t.clientHeight + 1).length)
    if (r) throw new Error(`${donde}: ${r} cajas cortan texto`)
  }
  const foto = async (n) => { await sinCortes(n); await p.screenshot({ path: O + n + '.png', fullPage: true }) }
  const guardado = async () => { await pausa(400); await p.getByText('Guardado', { exact: false }).first().waitFor({ timeout: 10000 }); await pausa(300) }
  const llenar = async (loc, v) => { await loc.fill(v); await loc.blur(); await guardado() }
  const cuadrante = (t) => p.getByRole('region', { name: t, exact: true })
  const frase = async (t, texto) => {
    const c = cuadrante(t), entrada = c.getByLabel(`Nueva frase en ${t}`)
    await entrada.fill(texto); await entrada.press('Enter')
    await c.getByText(texto, { exact: true }).waitFor()
  }

  for (let i = 0; i < 20; i++) { try { await p.goto(B + '/entrar'); break } catch { await pausa(300) } }
  await p.getByLabel('Correo').fill(correo); await p.getByLabel('Contraseña', { exact: true }).fill(clave)
  await p.getByRole('button', { name: 'Entrar' }).click()
  await p.getByText('Hola, Ana Prueba').waitFor({ timeout: 15000 }); ok('entrar → «Hola, Ana Prueba»')
  await p.getByRole('link', { name: /Tú, el emprendedor/ }).first().click()

  // Habilidades para tener top 3 (sugerencias del FODA)
  const nueva = p.getByLabel('Nueva habilidad técnica')
  for (const [h, n] of [['Reparar refrigeradores', 5], ['Leer diagramas eléctricos', 4]]) {
    await nueva.fill(h); await nueva.press('Enter')
    const g = p.getByRole('radiogroup', { name: `Qué tan bueno eres en ${h}` }); await g.waitFor()
    await g.getByRole('radio', { name: `${n} de 5` }).click(); await guardado()
  }

  // Tres personas
  await p.getByText('0 de 3 respondieron').waitFor(); ok('tres personas: tarjetas del libro (p. 25) y «0 de 3 respondieron»')
  await llenar(p.getByLabel('Nombre (alguien que trabajó contigo)'), 'Mi exjefe')
  await llenar(p.getByLabel('Lo que respondió (alguien que trabajó contigo)'), 'Tú eras el que nos ahorraba dinero, porque revisabas los equipos antes de que fallaran')
  await llenar(p.getByLabel('Lo que respondió (un familiar)'), 'Para que me expliques cómo funciona cualquier aparato de la casa')
  await llenar(p.getByLabel('Lo que respondió (un amigo)'), 'Para conseguir quién me arregle algo rápido y bien')
  await p.getByText('3 de 3 respondieron').waitFor(); ok('tres personas: 3 respuestas guardadas → «3 de 3 respondieron»')
  if ((await p.getByLabel('Nombre (alguien que trabajó contigo)').inputValue()) !== 'Mi exjefe') throw new Error('el nombre escrito antes de la respuesta no se guardó')
  ok('tres personas: el nombre escrito antes de la respuesta se guarda con ella')
  const persona = p.getByRole('region', { name: 'Alguien que trabajó contigo' })
  await persona.getByRole('button', { name: 'Pasar a fortalezas' }).click()
  await persona.getByRole('button', { name: 'Ya está en tus fortalezas' }).waitFor()
  const f = cuadrante('Fortalezas')
  await f.getByText(/Tú eras el que nos ahorraba dinero/).waitFor()
  if (!(await f.locator('li', { hasText: 'Tú eras el que nos ahorraba' }).getByRole('checkbox').isChecked())) throw new Error('no quedó marcada «Me lo dijeron»')
  ok('«Pasar a fortalezas» → aparece en Fortalezas marcada «Me lo dijeron» (p. 30) y el botón cambia a «Ya está en tus fortalezas»')

  // FODA
  await f.getByRole('button', { name: /Reparar refrigeradores/ }).click()
  await f.getByText('Reparar refrigeradores', { exact: true }).waitFor()
  ok('FODA: sugerencia de tus habilidades más fuertes agregada con un clic')
  await frase('Fortalezas', '18 años de experiencia en refrigeración comercial')
  await f.getByText('3 de 3').waitFor(); ok('FODA: Fortalezas llega a «3 de 3» (p. 30)')
  const ent = f.getByLabel('Nueva frase en Fortalezas'); await ent.fill('  18 AÑOS de experiencia en refrigeración comercial'); await ent.press('Enter')
  await f.getByText('Ya la tienes en este cuadrante.').waitFor(); await ent.fill(''); ok('FODA: frase repetida → «Ya la tienes en este cuadrante.»')
  for (const t of ['Muchos restaurantes y fondas en mi zona', 'Los técnicos independientes tienen fama de impuntuales']) await frase('Oportunidades', t)
  await frase('Debilidades', 'No sé vender')
  await frase('Amenazas', 'Competencia de técnicos baratos')
  await cuadrante('Oportunidades').getByText('2 de 3').waitFor(); await cuadrante('Debilidades').getByText('1 de 3').waitFor()
  ok('FODA: contadores por cuadrante (Oportunidades 2 de 3, Debilidades 1 de 3)')
  await p.getByText('Tres reglas para que te sirva').waitFor(); ok('FODA: tres reglas literales de la p. 26 debajo de la tabla')
  await foto('01-paso1-personas-foda')

  // Persistencia y archivar
  await p.reload()
  await cuadrante('Fortalezas').getByText('3 de 3').waitFor()
  await p.getByText('3 de 3 respondieron').waitFor()
  ok('al recargar: 3 respuestas y 3 fortalezas siguen ahí')
  p.once('dialog', (d) => d.accept())
  await cuadrante('Debilidades').getByRole('button', { name: /Archivar «No sé vender»/ }).click()
  await cuadrante('Debilidades').getByText('0 de 3').waitFor(); ok('FODA: archivar una frase (con confirmación) → «0 de 3»')
  await foto('02-paso1-recargado')

  const sx = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  log.push(`1280px: scroll horizontal ${sx}`)
  log.push('errores de página/consola: ' + errs.length + (errs.length ? ' → ' + errs.join(' | ') : ''))
  console.log(log.slice(-2).join('\n'))
  require('fs').writeFileSync(O + 'e2e-log.txt', log.join('\n') + '\n')
  await b.close()
})().catch(async (e) => { console.error('FALLO', e.message); if (p) await p.screenshot({ path: O + 'fallo.png', fullPage: true }); process.exit(1) })
