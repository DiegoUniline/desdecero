// E2E OT-24: paso 7 · Creación y validación de la idea (6 pestañas) contra Supabase «Desdecero».
// Uso: node e2e.cjs <base> <correo> <proyecto_id>  (proyecto con 3 dolores a validar y sin pruebas)
const { chromium } = require('playwright')
const [B, correo, pid] = process.argv.slice(2), O = __dirname + '/'
const log = []; const ok = (m) => { log.push('OK ' + m); console.log('OK', m) }
const pausa = (ms) => new Promise((r) => setTimeout(r, ms))
const falla = (m) => { throw new Error(m) }
const dia = (n) => { const d = new Date(Date.now() + n * 86400000); return d.toLocaleDateString('sv-SE', { timeZone: 'America/Mexico_City' }) }
;(async () => {
  const b = await chromium.launch()
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } })
  const p = await ctx.newPage()
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/status of 400/.test(m.text()) && errs.push(m.text()))
  const guardado = async () => { await pausa(500); await p.getByText('Guardado', { exact: false }).first().waitFor({ timeout: 10000 }); await pausa(300) }
  const tab = (n) => p.getByRole('tab', { name: n })
  const foto = async (n, pg = p) => {
    const c = await pg.evaluate(() => [...document.querySelectorAll('textarea')].filter((t) => t.scrollHeight > t.clientHeight + 1).length)
    if (c) falla(`${n}: ${c} cajas cortan texto`)
    // Listas desplegables: el texto elegido debe caber completo (D-050), contando la flecha.
    const cortadas = await pg.evaluate(() => {
      const ctx = document.createElement('canvas').getContext('2d')
      return [...document.querySelectorAll('select')].filter((el) => {
        const cs = getComputedStyle(el); ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
        return ctx.measureText(el.options[el.selectedIndex]?.text ?? '').width + parseFloat(cs.paddingLeft) + 28 > el.clientWidth
      }).map((el) => el.options[el.selectedIndex]?.text)
    })
    if (cortadas.length) falla(`${n}: listas cortadas: ${cortadas.join(' | ')}`)
    await pg.screenshot({ path: O + n + '.png', fullPage: true })
  }
  const escribir = async (etiqueta, texto) => { const c = p.getByLabel(etiqueta, { exact: true }); await c.fill(texto); await c.blur(); await guardado() }

  await p.goto(B + '/app/entrar')
  await p.getByLabel('Correo').fill(correo); await p.getByLabel('Contraseña', { exact: true }).fill('Prueba-e2e-2026')
  await p.getByRole('button', { name: 'Entrar' }).click(); await p.getByText('Hola, Ana Prueba').waitFor({ timeout: 15000 })

  // Menú → paso 7 con 6 pestañas
  await p.goto(B + `/app/proyecto/${pid}/paso/2`); await p.getByRole('tablist').waitFor()
  await p.getByRole('link', { name: /7 · Creación y validación de la idea/ }).click()
  await p.waitForURL(`**/proyecto/${pid}/paso/7`); await p.getByRole('heading', { name: 'Creación y validación de la idea' }).waitFor()
  const nombres = await p.getByRole('tablist', { name: 'Partes del paso 7' }).locator('.pestanas__etiqueta').allInnerTexts()
  if (nombres.length !== 6) falla('pestañas: ' + nombres)
  ok('el paso 7 se abre desde el menú · 6 pestañas: ' + nombres.join(' · '))

  // Sin tipo, las demás partes piden elegirlo primero
  await tab(/^Dolor/).click(); await p.getByText('Primero elige el tipo de producto mínimo.').waitFor()
  await p.getByRole('button', { name: 'Ir a «Tipo»' }).click()
  ok('sin prueba, las otras pestañas mandan a «Tipo»')

  // 1 · tipo (nace la prueba 1)
  const tipos = p.getByRole('radiogroup', { name: 'Tipo de producto mínimo' }).getByRole('radio')
  await tipos.nth(4).waitFor()
  if ((await tipos.count()) !== 5) falla('no son 5 tipos')
  await p.getByRole('radio', { name: /^Piloto/ }).click(); await guardado()
  await p.getByRole('radio', { name: /^Preventa/ }).click(); await guardado()
  if ((await p.getByRole('radio', { name: /^Preventa/ }).getAttribute('aria-checked')) !== 'true') falla('preventa no quedó elegida')
  await tab(/Tipo.*completa/).waitFor()
  ok('5 tipos con su «sirve para» · elegir Piloto y luego Preventa (una sola prueba) → ✓')
  await foto('01-tipo')

  // 2 · dolores (máximo 2)
  await tab(/Dolor/).click()
  const marcar = async (re, v) => { const c = p.getByLabel(re); await c.click(); await p.waitForFunction(([s, v]) => [...document.querySelectorAll('.dolor-prueba')].find((l) => l.textContent.includes(s)).querySelector('input').checked === v, [re.source, v]); await guardado() }
  await marcar(/Preguntan el precio y no compran/, true)
  await marcar(/No tengo tiempo de diseñar/, true)
  if (!(await p.getByLabel(/Mis fotos se ven mal/).isDisabled())) falla('el tercer dolor debía bloquearse')
  await marcar(/No tengo tiempo de diseñar/, false)
  await marcar(/No tengo tiempo de diseñar/, true)
  await tab(/Dolor/).getByText('2 de 2').waitFor()
  ok('1 o 2 dolores: con 2 elegidos el tercero se bloquea; quitar y volver a marcar reactiva la misma fila')
  await foto('02-dolores')

  // 3 · incluye / no incluye
  await tab(/Incluye/).click()
  for (const [et, t] of [['Algo que incluye', 'Logotipo y colores'], ['Algo que incluye', 'Doce publicaciones'], ['Algo que no incluye', 'Tomar las fotos']]) {
    const c = p.getByLabel(et, { exact: true }); await c.fill(t); await c.press('Enter'); await p.getByText(t, { exact: true }).waitFor()
  }
  await tab(/Incluye.*completa/).waitFor()
  ok('dos listas: 2 incluye · 1 no incluye → ✓')
  await foto('03-alcance')

  // 5 · sin meta ni precio no se puede ofrecer
  await tab(/A quién se lo ofreciste/).click()
  await p.getByText('Antes de registrar a quién se lo ofreciste').waitFor()
  if (await p.getByLabel('Persona a la que se lo ofreciste').count()) falla('se podía ofrecer sin meta')
  ok('sin precio ni meta, no aparece el renglón para ofrecer')

  // 4 · precio y meta
  await tab(/Precio y meta/).click()
  const precio = p.getByLabel('Precio de prueba', { exact: true })
  await precio.fill('0'); await precio.blur()
  await p.getByText('Pon un precio mayor que cero: lo gratis no valida nada.').waitFor({ timeout: 10000 })
  ok('precio 0 → la BD lo rechaza con «lo gratis no valida nada»')
  await escribir('Precio de prueba', '3900')
  await escribir('Forma de pago', '50% de anticipo')
  await escribir('Qué vas a medir', 'Anticipos pagados')
  await escribir('Cuánto es suficiente', '3')
  const fechaMeta = dia(14)
  await escribir('En cuánto tiempo', fechaMeta)
  await tab(/Precio y meta.*completa/).waitFor()
  ok('precio, forma de pago y meta (qué, cuánto, fecha) → ✓')
  await foto('04-precio-meta')

  // 5 · ofrecimientos
  await tab(/A quién se lo ofreciste/).click()
  const nombre = p.getByLabel('Persona a la que se lo ofreciste'), que = p.getByLabel('¿Qué pasó?', { exact: true })
  const ofrecer = async (n, r) => { await nombre.fill(n); await que.selectOption({ label: r }); await p.getByRole('button', { name: 'Agregar' }).click(); await p.getByLabel(`Resultado con ${n}`).waitFor() }
  await ofrecer('Maru', 'Pagó o apartó')
  await ofrecer('Luz', 'Lo pensará')
  await ofrecer('Sofía', 'No')
  await ofrecer('Rosa', 'Pagó o apartó')
  const fila = async (et, v, tipo = 'fill') => { const c = p.getByLabel(et, { exact: true }); if (tipo === 'select') await c.selectOption({ label: v }); else { await c.fill(v); await c.blur() } await guardado() }
  await fila('Monto de Maru', '1950')
  await fila('Monto de Rosa', '1950')
  for (const n of ['Luz', 'Sofía', 'Rosa']) await fila(`Objeción de ${n}`, '«Está caro.»', 'select')
  await fila('Siguiente contacto con Luz', dia(3))
  await fila('Siguiente contacto con Sofía', dia(1))
  await fila('Qué dijo Sofía', 'Me interesa, pero ahorita no tengo para pagarlo todo')
  await p.getByText('«Está caro.» se repitió 3 veces.').waitFor()
  ok('4 ofrecimientos en tabla · «Está caro.» 3 veces → aviso de pista para la reingeniería')
  const contactos = await p.getByRole('region', { name: 'Próximos contactos' }).locator('.contactos__nombre').allInnerTexts()
  if (contactos.join(',') !== 'Sofía,Luz') falla('próximos contactos: ' + contactos)
  ok('«Próximos contactos»: Sofía (mañana) antes que Luz; quienes pagaron no salen')
  if (!(await p.getByLabel('Marcador de tu prueba').innerText()).includes('Compromisos 2 de 3')) falla('marcador corto')
  ok('marcador corto «Compromisos 2 de 3»')
  await foto('05-ofrecimientos')

  // Candado de la meta
  await tab(/Precio y meta/).click()
  await p.getByText(/Meta escrita el \d\d\/\d\d\/\d{4}\./).waitFor()
  for (const et of ['Qué vas a medir', 'Cuánto es suficiente', 'En cuánto tiempo']) if (!(await p.getByLabel(et, { exact: true }).isDisabled())) falla(et + ' sigue editable')
  ok('al primer ofrecimiento aparece «Meta escrita el …» y la meta queda bloqueada')
  await foto('06-candado')

  // 6 · resultado (y lista de cierre solo aquí)
  if (await p.getByText('Sabes que terminaste cuando…').count()) falla('la lista de cierre sale antes de la última pestaña')
  await tab(/Resultado/).click()
  const m = p.getByRole('region', { name: 'Resultado contra tu meta' })
  const txt = (await m.innerText()).replace(/\s+/g, ' ')
  for (const esperado of ['2 de 3', 'Anticipos pagados', 'En curso', 'faltan 14 días', '$3,900.00']) if (!txt.includes(esperado)) falla(`marcador sin «${esperado}»: ${txt}`)
  ok('marcador: 2 de 3 anticipos · En curso · faltan 14 días · cobrado $3,900.00')
  await escribir('Lo que pasó', '22 pidieron informes; varias dijeron que no tienen para pagarlo todo')
  await p.getByText('Sabes que terminaste cuando…').waitFor()
  ok('«Lo que pasó» guardado · lista de cierre solo en la última pestaña')
  await foto('07-resultado')

  // Recargar: todo sigue
  await p.reload(); await p.getByRole('region', { name: 'Resultado contra tu meta' }).getByText('2', { exact: false }).first().waitFor()
  await tab(/Tipo/).click()
  if ((await p.getByRole('radio', { name: /^Preventa/ }).getAttribute('aria-checked')) !== 'true') falla('tras recargar no sigue Preventa')
  ok('al recargar, todo sigue en Supabase')

  // Teléfono (solo registro, OT-M)
  const tel = await ctx.newPage(); await tel.setViewportSize({ width: 390, height: 844 })
  await tel.goto(B + `/app/proyecto/${pid}/paso/7?parte=ofrecimientos`); await tel.getByLabel('Persona a la que se lo ofreciste').waitFor()
  const desborde = await tel.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  log.push(`NOTA teléfono 390 px: desborde horizontal ${desborde}px (pendiente OT-M)`)
  await tel.screenshot({ path: O + '08-telefono.png', fullPage: true })

  if (errs.length) falla('errores en consola:\n' + errs.join('\n'))
  ok('sin errores en consola (salvo el 400 esperado del precio 0)')
  require('fs').writeFileSync(O + 'e2e-log.txt', log.join('\n') + '\n')
  await b.close()
})().catch((e) => { console.error('FALLO', e.message); require('fs').writeFileSync(O + 'e2e-log.txt', log.join('\n') + '\nFALLO ' + e.message + '\n'); process.exit(1) })
