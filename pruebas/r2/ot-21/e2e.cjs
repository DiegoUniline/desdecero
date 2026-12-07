// E2E OT-21: paso 5 · cuatro acciones con las preguntas literales de la p. 64 (D-043, D-056).
// Uso: node e2e.cjs <base> <correo> <proyecto_id>
const { chromium } = require('playwright')
const [B, correo, pid] = process.argv.slice(2), O = __dirname + '/'
const log = []; const ok = (m) => { log.push('OK ' + m); console.log('OK', m) }
const pausa = (ms) => new Promise((r) => setTimeout(r, ms))
const PREGUNTAS = {
  Eliminar: '¿Qué da por hecho la competencia que al usuario no le importa o le molesta?',
  Reducir: '¿Qué está por encima de lo que el usuario necesita, y lo encarece o lo complica?',
  Aumentar: '¿Qué le importa mucho al usuario y hoy recibe poco?',
  Crear: '¿Qué no ofrece nadie y resolvería un dolor validado?',
}
;(async () => {
  const b = await chromium.launch()
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
  await p.goto(B + '/app/entrar')
  await p.getByLabel('Correo').fill(correo); await p.getByLabel('Contraseña', { exact: true }).fill('Prueba-e2e-2026')
  await p.getByRole('button', { name: 'Entrar' }).click(); await p.getByText('Hola, Ana Prueba').waitFor({ timeout: 15000 })

  await p.goto(B + `/app/proyecto/${pid}/paso/5?parte=distinto`)
  await p.getByText('La herramienta: matriz de cuatro acciones').waitFor()
  await p.getByText('Toma lo que hace hoy tu competencia y hazte cuatro preguntas:').waitFor()
  ok('título literal p. 61 y entrada literal p. 64')
  for (const [param, preg] of Object.entries(PREGUNTAS)) {
    const caja = p.getByLabel(param, { exact: true })
    const desc = await caja.evaluate((el) => (el.getAttribute('aria-describedby') || '').split(' ').map((id) => document.getElementById(id)?.textContent || '').join(' '))
    if (!desc.includes(preg)) throw new Error(`${param}: la pregunta no es la del libro (${desc})`)
  }
  ok('las cuatro cajas (Eliminar, Reducir, Aumentar, Crear) llevan su pregunta literal de la p. 64')
  for (const viejo of ['Incrementar', '¿Qué hace todo el mundo que el cliente no valora?', '¿Qué haré distinto?']) {
    if (await p.getByText(viejo, { exact: true }).count()) throw new Error('sigue el texto no literal: ' + viejo)
  }
  ok('ya no aparecen las preguntas inventadas ni «Incrementar» ni «¿Qué haré distinto?»')

  const e = p.getByLabel('Eliminar', { exact: true }); await e.fill('El cobro sorpresa por emergencia'); await e.blur()
  await pausa(400); await p.getByText('Guardado', { exact: false }).first().waitFor({ timeout: 10000 })
  await p.getByRole('tab', { name: /Cuatro acciones/ }).getByText('1 de 4').waitFor()
  await p.reload(); await p.getByLabel('Eliminar', { exact: true }).waitFor()
  if ((await p.getByLabel('Eliminar', { exact: true }).inputValue()) !== 'El cobro sorpresa por emergencia') throw new Error('no se guardó')
  ok('respuesta guardada en Supabase, sigue al recargar; pestaña «Cuatro acciones · 1 de 4»')
  await p.screenshot({ path: O + '01-paso5-cuatro-acciones.png', fullPage: true })

  if (errs.filter((x) => !/favicon/.test(x)).length) throw new Error('errores en consola:\n' + errs.join('\n'))
  ok('sin errores en consola')
  require('fs').writeFileSync(O + 'e2e-log.txt', log.join('\n') + '\n')
  await b.close()
})().catch((e) => { console.error('FALLO', e.message); require('fs').writeFileSync(O + 'e2e-log.txt', log.join('\n') + '\nFALLO ' + e.message + '\n'); process.exit(1) })
