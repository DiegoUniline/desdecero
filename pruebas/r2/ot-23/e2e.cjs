// E2E OT-23: paso 6 · Solucionador (5 pestañas) contra Supabase «Desdecero».
// Uso: node e2e.cjs <base> <correo> <proyecto_id>  (proyecto con 2 dolores a validar, 3 habilidades y «Eliminar» escrito en el paso 5)
const { chromium } = require('playwright')
const [B, correo, pid] = process.argv.slice(2), O = __dirname + '/'
const log = []; const ok = (m) => { log.push('OK ' + m); console.log('OK', m) }
const pausa = (ms) => new Promise((r) => setTimeout(r, ms))
const falla = (m) => { throw new Error(m) }
;(async () => {
  const b = await chromium.launch()
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
  const guardado = async () => { await pausa(500); await p.getByText('Guardado', { exact: false }).first().waitFor({ timeout: 10000 }); await pausa(300) }
  const tab = (n) => p.getByRole('tab', { name: n })
  const foto = async (n) => {
    const c = await p.evaluate(() => [...document.querySelectorAll('textarea')].filter((t) => t.scrollHeight > t.clientHeight + 1).length)
    if (c) falla(`${n}: ${c} cajas cortan texto`)
    await p.screenshot({ path: O + n + '.png', fullPage: true })
  }
  const escribir = async (etiqueta, texto) => { const c = p.getByLabel(etiqueta, { exact: true }); await c.fill(texto); await c.blur(); await guardado() }

  await p.goto(B + '/app/entrar')
  await p.getByLabel('Correo').fill(correo); await p.getByLabel('Contraseña', { exact: true }).fill('Prueba-e2e-2026')
  await p.getByRole('button', { name: 'Entrar' }).click(); await p.getByText('Hola, Ana Prueba').waitFor({ timeout: 15000 })

  // Menú: el paso 6 ya se abre
  await p.goto(B + `/app/proyecto/${pid}/paso/2`); await p.getByRole('tablist').waitFor()
  await p.getByRole('link', { name: /6 · Solucionador de problemas/ }).click()
  await p.waitForURL(`**/proyecto/${pid}/paso/6`); await p.getByRole('heading', { name: 'Solucionador de problemas' }).waitFor()
  const nombres = await p.getByRole('tablist', { name: 'Partes del paso 6' }).locator('.pestanas__etiqueta').allInnerTexts()
  if (nombres.length !== 5) falla('pestañas: ' + nombres)
  ok('el paso 6 se abre desde el menú · 5 pestañas: ' + nombres.join(' · '))

  // 1 · cruces
  const sel = p.getByLabel('Habilidad que resuelve «El técnico no llega a tiempo»')
  await sel.locator('option').nth(3).waitFor({ state: 'attached' })
  const opciones = await sel.locator('option').allTextContents()
  if (!/Puntualidad · de tus 3 más fuertes/.test(opciones[1])) falla('la habilidad más fuerte no va primero: ' + opciones)
  ok('al elegir habilidad, tus 3 más fuertes van primero: ' + opciones.slice(1).join(' | '))
  const como = p.getByLabel('Cómo la usas para resolver «El técnico no llega a tiempo»')
  if (!(await como.isDisabled())) falla('«cómo» debía estar bloqueado sin habilidad')
  await sel.selectOption({ label: 'Puntualidad · de tus 3 más fuertes' }); await guardado()
  await como.fill('Llego en menos de cuatro horas, siempre'); await como.blur(); await guardado()
  await tab(/Dolores y habilidades/).getByText('1 de 2 cruzados').waitFor()
  ok('cruce guardado (habilidad + cómo) · avance «1 de 2 cruzados»')
  await foto('01-cruces')

  // 2 · cuatro parámetros (la misma matriz del paso 5)
  await tab(/Cuatro parámetros/).click()
  if ((await p.getByLabel('Eliminar', { exact: true }).inputValue()) !== 'El cobro sorpresa por emergencia') falla('no se ve lo escrito en el paso 5')
  ok('cuatro parámetros: se ve lo escrito en el paso 5 (matriz única, D-056)')
  await escribir('Crear', 'Bitácora mensual de temperaturas')
  await tab(/Cuatro parámetros/).getByText('2 de 4').waitFor()
  await foto('02-parametros')

  // 3 · propuesta de valor
  await tab(/Propuesta de valor/).click()
  const frase = p.getByLabel('Tu propuesta de valor')
  await frase.getByText('[tu usuario]').waitFor()
  const datos = [['Tu usuario', 'dueños de fondas'], ['Su dolor principal', 'pierden mercancía cuando falla su refrigeración'], ['Tu solución', 'Frío Seguro'],
    ['Qué es', 'una póliza mensual'], ['El beneficio principal', 'evita las fallas antes de que pasen'], ['La alternativa principal', 'el técnico que llamas cuando ya se descompuso'],
    ['Tu diferencia más importante', 'venimos cada mes']]
  for (const [e, t] of datos) await escribir(e, t)
  const armada = (await frase.innerText()).replace(/\s+/g, ' ').trim()
  const esperada = 'Para dueños de fondas que pierden mercancía cuando falla su refrigeración, Frío Seguro es una póliza mensual que evita las fallas antes de que pasen. A diferencia de el técnico que llamas cuando ya se descompuso, nosotros venimos cada mes.'
  if (armada !== esperada) falla('frase: ' + armada)
  ok('la frase se arma sola con la plantilla de la p. 64')
  await p.getByLabel('Alguien la repitió en 5 segundos').check(); await guardado()
  await tab(/Propuesta de valor.*completa/).waitFor()
  ok('7 de 7 cajas + prueba de los 5 segundos → pestaña con ✓')
  await p.reload(); await p.getByLabel('Tu propuesta de valor').getByText('Frío Seguro').waitFor()
  if (await p.getByLabel('Tu propuesta de valor').getByText('[').count()) falla('quedaron huecos tras recargar')
  ok('al recargar, la propuesta sigue (una sola fila por proyecto en Supabase)')
  await foto('03-propuesta')

  // 4 · solución
  await tab(/Tu solución/).click()
  await escribir('Qué recibe el cliente', 'Una visita preventiva al mes')
  await escribir('Cómo lo recibe', 'Un técnico va a su negocio')
  await escribir('Qué cambia en su vida o en su negocio', 'Deja de tirar mercancía')
  await tab(/Tu solución.*completa/).waitFor(); ok('solución en tres partes → ✓')
  await foto('04-solucion')

  // 5 · lo que NO harás (+ lista de cierre solo aquí)
  if (await p.getByText('Sabes que terminaste cuando…').count()) falla('la lista de cierre sale antes de la última pestaña')
  await tab(/Lo que NO harás/).click()
  const nh = p.getByLabel('Algo que NO vas a hacer')
  for (const t of ['No vendo equipos nuevos', 'No atiendo casas']) { await nh.fill(t); await nh.press('Enter'); await p.getByText(t, { exact: true }).waitFor() }
  await nh.fill('no vendo EQUIPOS nuevos'); await nh.press('Enter'); await p.getByText('Ya la tienes en la lista.').waitFor()
  await p.getByText('Sabes que terminaste cuando…').waitFor()
  ok('«lo que NO harás»: 2 agregados, repetido avisa · lista de cierre solo en la última pestaña')
  await foto('05-no-hare')

  // Paso 5 ve lo que se escribió en el paso 6
  await p.goto(B + `/app/proyecto/${pid}/paso/5?parte=distinto`)
  if ((await p.getByLabel('Crear', { exact: true }).inputValue()) !== 'Bitácora mensual de temperaturas') falla('el paso 5 no ve lo escrito en el paso 6')
  ok('el paso 5 ve lo que escribiste en el paso 6 (misma matriz)')

  if (errs.filter((x) => !/favicon/.test(x)).length) falla('errores en consola:\n' + errs.join('\n'))
  ok('sin errores en consola')
  require('fs').writeFileSync(O + 'e2e-log.txt', log.join('\n') + '\n')
  await b.close()
})().catch((e) => { console.error('FALLO', e.message); require('fs').writeFileSync(O + 'e2e-log.txt', log.join('\n') + '\nFALLO ' + e.message + '\n'); process.exit(1) })
