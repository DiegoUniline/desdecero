// E2E OT-25: paso 8 · Reingeniería — ciclo completo (vuelta 1 → decisión → vuelta 2 → detenerte) contra Supabase «Desdecero».
// Uso: node e2e.cjs <base> <correo> <proyecto_id>
// Datos: vuelta 1 preventa 3900, meta 5 anticipos con fecha de ayer, 3 pagaron, 2 dolores y 2 listas (incluye / no incluye).
const { chromium } = require('playwright')
const [B, correo, pid] = process.argv.slice(2), O = __dirname + '/'
const log = []; const ok = (m) => { log.push('OK ' + m); console.log('OK', m) }
const pausa = (ms) => new Promise((r) => setTimeout(r, ms))
const falla = (m) => { throw new Error(m) }
const dia = (n) => new Date(Date.now() + n * 86400000).toLocaleDateString('sv-SE', { timeZone: 'America/Mexico_City' })
;(async () => {
  const b = await chromium.launch()
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } })
  const p = await ctx.newPage()
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
  const guardado = async () => { await pausa(500); await p.getByText('Guardado', { exact: false }).first().waitFor({ timeout: 10000 }); await pausa(300) }
  const tab = (n) => p.getByRole('tab', { name: n })
  const foto = async (n) => {
    const c = await p.evaluate(() => [...document.querySelectorAll('textarea')].filter((t) => t.scrollHeight > t.clientHeight + 1).length)
    if (c) falla(`${n}: ${c} cajas cortan texto`)
    await p.screenshot({ path: O + n + '.png', fullPage: true })
  }
  const filasBitacora = () => p.locator('.tabla-bitacora tbody tr').evaluateAll((trs) => trs.map((tr) => tr.innerText.replace(/\s+/g, ' ').trim()))

  await p.goto(B + '/app/entrar')
  await p.getByLabel('Correo').fill(correo); await p.getByLabel('Contraseña', { exact: true }).fill('Prueba-e2e-2026')
  await p.getByRole('button', { name: 'Entrar' }).click(); await p.getByText('Hola, Ana Prueba').waitFor({ timeout: 15000 })

  // Menú → paso 8 con 3 pestañas
  await p.goto(B + `/app/proyecto/${pid}/paso/7`); await p.getByRole('tablist').waitFor()
  await p.getByRole('link', { name: /8 · Reingeniería de la idea/ }).click()
  await p.waitForURL(`**/proyecto/${pid}/paso/8`); await p.getByRole('heading', { name: 'Reingeniería de la idea' }).waitFor()
  const nombres = await p.getByRole('tablist', { name: 'Partes del paso 8' }).locator('.pestanas__etiqueta').allInnerTexts()
  if (nombres.length !== 3) falla('pestañas: ' + nombres)
  ok('el paso 8 se abre desde el menú · 3 pestañas: ' + nombres.join(' · '))

  // 1 · bitácora con la vuelta 1 y su resultado calculado
  await p.locator('.tabla-bitacora tbody tr').first().waitFor()
  let filas = await filasBitacora()
  if (filas.length !== 1 || !/^1 Producto mínimo original .*5 · anticipos pagados.*3 de 5 No alcanzó la meta Sin decidir$/.test(filas[0])) falla('bitácora: ' + filas)
  ok('bitácora: vuelta 1 «Producto mínimo original» · 3 de 5 · No alcanzó la meta (calculado)')
  await foto('01-bitacora')

  // Sin decisión no se abre vuelta
  await tab(/Nueva vuelta/).click()
  await p.getByText('Primero decide la vuelta 1').waitFor()
  if (await p.getByRole('button', { name: /Abrir la vuelta/ }).count()) falla('se podía abrir vuelta sin decidir')
  ok('sin decidir la vuelta 1 no aparece el formulario de vuelta nueva')

  // 2 · decisión sugerida: cambiar de rumbo
  await p.getByRole('button', { name: 'Ir a «Tu decisión»' }).click()
  const radios = p.getByRole('radiogroup', { name: 'Tu decisión' })
  await radios.getByRole('radio').nth(2).waitFor()
  const sug = await radios.locator('.chip').evaluateAll((cs) => cs.map((c) => c.closest('[role=radio]').querySelector('.tipo-producto__nombre').innerText.replace('Sugerida', '').trim()))
  if (sug.join() !== 'Cambiar de rumbo') falla('sugerida: ' + sug)
  ok('3 decisiones con su «cuándo»; la sugerida es «Cambiar de rumbo» (3 de 5, vuelta 1 de 3)')
  await p.getByRole('radio', { name: /^Cambiar de rumbo/ }).click(); await guardado()
  await p.getByText(/se le llama en inglés pivot/).waitFor()
  ok('decisión guardada · aviso de pivot (p. 83)')
  await foto('02-decision')

  // 3 · nueva vuelta
  await p.getByRole('button', { name: 'Abrir la nueva vuelta' }).click()
  const lim = p.getByLabel('Tu límite de vueltas'); await lim.fill('3'); await lim.blur(); await guardado()
  await p.locator('.contador-vueltas', { hasText: 'Vuelta 1 de 3' }).waitFor()
  const abrir = p.getByRole('button', { name: 'Abrir la vuelta 2' })
  if (!(await abrir.isDisabled())) falla('se podía abrir sin pieza ni porqué')
  await p.getByRole('radio', { name: /^El precio o la forma de pago/ }).click()
  await p.getByLabel('Qué cambia').fill('Tres pagos de 1,400 pesos (4,200 en total)')
  await p.getByLabel('Por qué crees que ese cambio va a mejorar el resultado').fill('Nueve dijeron que su obstáculo era pagar todo de una vez')
  await p.getByLabel('Qué vas a medir').fill('clientas')
  await p.getByLabel('Cuánto es suficiente').fill('5')
  await p.getByLabel('En cuánto tiempo').fill(dia(14))
  await foto('03-nueva-vuelta')
  await abrir.click()
  await p.getByText('Abriste la vuelta 2.').waitFor({ timeout: 15000 })
  ok('vuelta 2 abierta: una pieza (precio o forma de pago), su porqué y meta nueva')

  // El paso 7 trabaja ya la vuelta 2, con lo copiado
  await p.getByRole('link', { name: 'Ir al paso 7' }).click()
  await p.getByText('Vuelta 2', { exact: true }).waitFor()
  await p.getByRole('tab', { name: /Dolor.*2 de 2/ }).waitFor()
  await p.getByRole('tab', { name: /Incluye.*1 · 1/ }).waitFor()
  await tab(/Precio y meta/).click()
  if ((await p.getByLabel('Precio de prueba', { exact: true }).inputValue()).replace(/[^\d]/g, '') !== '3900') falla('no se copió el precio')
  if (await p.getByLabel('Qué vas a medir').isDisabled()) falla('la meta nueva no debía estar bloqueada')
  if ((await p.getByLabel('Cuánto es suficiente').inputValue()) !== '5') falla('meta nueva')
  ok('paso 7 en la vuelta 2: copió tipo, precio, 2 dolores y las listas; meta nueva sin candado')

  // Bitácora con dos vueltas y decisión «detenerte»
  await p.goto(B + `/app/proyecto/${pid}/paso/8`)
  await p.locator('.tabla-bitacora tbody tr').nth(1).waitFor()
  filas = await filasBitacora()
  if (!/Cambiar de rumbo$/.test(filas[0]) || !/^2 El precio o la forma de pago: Tres pagos de 1,400 pesos \(4,200 en total\) Nueve dijeron.*5 · clientas.*0 de 5 En curso Sin decidir$/.test(filas[1])) falla('bitácora 2: ' + filas.join(' | '))
  ok('bitácora con 2 vueltas: qué cambié, por qué, meta, resultado y decisión')
  await foto('04-bitacora-2')
  await tab(/Tu decisión/).click()
  await p.getByText('no ha llegado la fecha de tu meta').waitFor()
  if (await p.getByRole('radiogroup', { name: 'Tu decisión' }).locator('.chip').count()) falla('no debía sugerir antes de la fecha')
  ok('vuelta 2 en curso: sin sugerencia, avisa que no ha llegado la fecha')
  await p.getByRole('radio', { name: /^Detenerte/ }).click(); await guardado()
  await p.getByText(/Detenerte a tiempo te deja dinero/).waitFor()
  await foto('05-detenerte')
  await tab(/Nueva vuelta/).click()
  await p.getByText('Decidiste detenerte: en este proyecto ya no se abren vueltas.').waitFor()
  if (await p.getByRole('button', { name: /Abrir la vuelta/ }).count()) falla('se podía abrir vuelta tras detenerse')
  await p.getByText('Sabes que terminaste cuando…').waitFor()
  ok('«detenerte»: ya no se abren vueltas · lista de cierre en la última pestaña')
  await tab(/Tu decisión/).click()
  await p.getByRole('link', { name: 'Ir al paso 3 (otro dolor)' }).click()
  await p.waitForURL(`**/proyecto/${pid}/paso/3`); await p.getByRole('heading', { name: 'Puntos de dolor' }).waitFor()
  ok('«detenerte» lleva al paso 3 sin borrar nada')

  await p.goto(B + `/app/proyecto/${pid}/paso/8`)
  await p.locator('.tabla-bitacora tbody tr').nth(1).waitFor()
  filas = await filasBitacora()
  if (!/Detenerte$/.test(filas[1])) falla('tras recargar: ' + filas)
  ok('al recargar, la bitácora sigue con sus 2 vueltas en Supabase')

  if (errs.filter((x) => !/favicon/.test(x)).length) falla('errores en consola:\n' + errs.join('\n'))
  ok('sin errores en consola')
  require('fs').writeFileSync(O + 'e2e-log.txt', log.join('\n') + '\n')
  await b.close()
})().catch((e) => { console.error('FALLO', e.message); require('fs').writeFileSync(O + 'e2e-log.txt', log.join('\n') + '\nFALLO ' + e.message + '\n'); process.exit(1) })
