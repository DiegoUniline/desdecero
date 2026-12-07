// E2E R1 web (1280 px): pasos 1–5 contra Supabase «Desdecero» con un alumno de prueba ya confirmado.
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
  const foto = (n) => p.screenshot({ path: O + n + '.png', fullPage: true })
  const guardado = async () => { await pausa(400); await p.getByText('Guardado', { exact: false }).first().waitFor({ timeout: 10000 }); await pausa(300) }
  const llenar = async (loc, v) => { await loc.fill(v); await loc.blur(); await guardado() }
  const elegir = async (loc, v) => { await loc.selectOption(v); await guardado() }

  for (let i = 0; i < 20; i++) { try { await p.goto(B + '/entrar'); break } catch { await pausa(300) } }
  await p.getByLabel('Correo').fill(correo); await p.getByLabel('Contraseña', { exact: true }).fill(clave)
  await p.getByRole('button', { name: 'Entrar' }).click()
  await p.getByText('Hola, Ana Prueba').waitFor({ timeout: 15000 }); ok('entrar → Mis proyectos «Hola, Ana Prueba»')
  await foto('01-mis-proyectos-vacio')

  // Paso 1
  await p.getByRole('link', { name: /Tú, el emprendedor/ }).first().click()
  await llenar(p.getByLabel('Habilidades técnicas'), 'Diseño de uñas y manejo de agenda')
  await llenar(p.getByLabel('Horas por semana'), '15')
  await p.getByRole('checkbox').first().check(); await guardado()
  ok('paso 1: perfil se guarda solo y la casilla de la lista se marca')
  await foto('02-paso1')

  // Tres Sí
  await p.getByRole('link', { name: 'Tres Sí' }).click()
  await p.getByLabel('Nueva idea').fill('Agenda en línea para estéticas'); await p.getByRole('button', { name: 'Agregar' }).click()
  await p.getByLabel('Idea', { exact: true }).first().waitFor()
  await elegir(p.getByLabel('¿Lo sé hacer?').first(), 'si')
  await elegir(p.getByLabel('¿Me gusta?').first(), 'si')
  await elegir(p.getByLabel('¿Alguien lo paga?').first(), 'si')
  await p.getByText('Punto Cero', { exact: true }).first().waitFor({ timeout: 10000 }); ok('Tres Sí: sí/sí/sí → «Punto Cero» (calculado en BD)')
  await foto('03-tres-si')
  await p.getByRole('button', { name: 'Crear proyecto' }).click()
  await p.waitForURL(/\/proyecto\/[^/]+\/paso\/2$/); ok('crear proyecto desde la idea → paso 2 del proyecto')
  const base = p.url().replace(/\/paso\/2$/, '')

  // Paso 2
  await p.getByLabel('Nuevo grupo').fill('Dueñas de estéticas'); await p.getByRole('button', { name: 'Agregar' }).click()
  await p.getByLabel('Grupo', { exact: true }).first().waitFor()
  await elegir(p.getByLabel('¿Puedo llegar a ellos?').first(), 'si')
  await elegir(p.getByLabel('Elegido').first(), 'si')
  await llenar(p.getByLabel('¿Qué le frustra?'), 'Clientas que no llegan y huecos en la agenda')
  ok('paso 2: grupo elegido abre su mapa de empatía')
  await foto('04-paso2')

  // Paso 3
  await p.goto(base + '/paso/3')
  await p.getByLabel(/Nuevo dolor de/).fill('Se le pierden citas'); await p.getByRole('button', { name: 'Agregar' }).click()
  await p.getByLabel('Frecuencia').first().waitFor()
  await llenar(p.getByLabel('Frecuencia').first(), '4')
  await llenar(p.getByLabel('Intensidad').first(), '4')
  await p.getByText('Suele pagarse').waitFor({ timeout: 10000 })
  const puntos = await p.locator('.puntos').first().innerText()
  if (puntos.trim() !== '16') throw new Error('puntos esperados 16, llegó ' + puntos)
  ok('paso 3: 4 × 4 = 16 puntos (BD) → «Suele pagarse» (p. 41)')
  await llenar(p.getByLabel('Intensidad').first(), '9').catch(() => {})
  await p.getByText('Usa un valor del 1 al 5.').waitFor(); ok('paso 3: intensidad 9 → «Usa un valor del 1 al 5.» y no se guarda')
  await p.getByLabel('Intensidad').first().fill('4'); await p.getByLabel('Intensidad').first().blur(); await pausa(800)
  await elegir(p.getByLabel('¿Validar?').first(), 'si')
  await foto('05-paso3')

  // Paso 4
  await p.goto(base + '/paso/4')
  await llenar(p.getByLabel('¿A cuántas personas vas a entrevistar?'), '5')
  await llenar(p.getByLabel('¿Cuántas deben confirmar el dolor para seguir?'), '3')
  await p.getByLabel('Nombre de la persona entrevistada').fill('Lucía'); await p.getByRole('button', { name: 'Agregar' }).click()
  await p.getByRole('group', { name: '¿Le pasó?' }).waitFor()
  await elegir(p.getByRole('group', { name: '¿Le pasó?' }).getByLabel('Se le pierden citas'), 'si')
  await elegir(p.getByLabel('¿La conocías?'), 'no')
  await p.waitForFunction(() => [...document.querySelectorAll('table td')].some((td) => td.textContent === 'Se le pierden citas'))
  await pausa(1200)
  const fila = await p.locator('table tr', { hasText: 'Se le pierden citas' }).innerText()
  if (!/\t1\t1\t3\t/.test(fila) || !/Aún no cumple/.test(fila)) throw new Error('resultado inesperado: ' + fila)
  ok('paso 4: 1 entrevista, 1 confirmó, meta 3 → «Aún no cumple» (vista resultado_validacion)')
  await llenar(p.getByLabel('¿Cuántas deben confirmar el dolor para seguir?'), '1')
  await p.getByText('Cumple la meta').waitFor({ timeout: 10000 }); ok('paso 4: bajar la meta a 1 → «Cumple la meta»')
  await elegir(p.getByLabel('Mi decisión'), 'seguir')
  await foto('06-paso4')

  // Paso 5
  await p.goto(base + '/paso/5')
  await p.getByLabel('Nombre del competidor').fill('Agenda de papel'); await p.getByRole('button', { name: 'Agregar' }).first().click()
  await p.getByLabel('¿Qué ofrece?').waitFor()
  await elegir(p.getByLabel('Tipo', { exact: true }), 'alternativa')
  await llenar(p.getByLabel('¿Qué le falta?'), 'No avisa a la clienta')
  await p.getByLabel('Nuevo criterio').fill('Recordatorios'); await p.getByRole('button', { name: 'Agregar' }).nth(1).click()
  await p.getByLabel('Agenda de papel en Recordatorios').waitFor()
  await elegir(p.getByLabel('Agenda de papel en Recordatorios'), 'mal')
  await llenar(p.getByLabel('Mi oferta en Recordatorios'), 'WhatsApp automático un día antes')
  await llenar(p.getByLabel('Crear'), 'Lista de espera para huecos')
  ok('paso 5: competidor con ficha, criterio, calificación «Mal» y acción Crear')
  await p.getByRole('button', { name: 'Marcar paso como terminado' }).click()
  await p.locator('.paso__titulo-fila').getByText('Terminado').waitFor(); ok('paso 5: «Marcar paso como terminado» → Terminado')
  await foto('07-paso5')

  // Persistencia
  await p.reload()
  await p.getByLabel('Mi oferta en Recordatorios').waitFor()
  // Las calificaciones se piden cuando ya llegaron los criterios: esperar a que aparezca el valor guardado.
  await p.waitForFunction(() => document.querySelector('select[aria-label="Agenda de papel en Recordatorios"]')?.value === 'mal', null, { timeout: 10000 })
  await p.goto(base + '/paso/3'); await p.locator('.puntos').first().waitFor()
  if ((await p.locator('.puntos').first().innerText()).trim() !== '16') throw new Error('puntos no persistieron')
  ok('al recargar, todo sigue ahí (calificación y puntos)')

  // Mis proyectos
  await p.getByRole('link', { name: 'Mis proyectos' }).click()
  await p.getByText(/de 12/).first().waitFor(); const prog = await p.getByText(/de 12/).first().innerText()
  ok('Mis proyectos: avance «' + prog.replace(/\s+/g, ' ') + '»')
  await foto('08-mis-proyectos')
  await p.goto(base + '/paso/7'); await p.getByText(/llega en la siguiente parte/).waitFor(); ok('paso 7 → «llega en la siguiente parte», sin pantalla rota')
  await p.goto(B + '/proyecto/00000000-0000-0000-0000-000000000000/paso/2'); await p.getByText(/no existe o está archivado/).waitFor(); ok('proyecto ajeno o inexistente → aviso, sin datos')

  const sx = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  log.push(`1280px: scroll horizontal ${sx}`)
  log.push('errores de página/consola: ' + errs.length + (errs.length ? ' → ' + errs.join(' | ') : ''))
  console.log(log.slice(-2).join('\n'))
  require('fs').writeFileSync(O + 'e2e-log.txt', log.join('\n') + '\n')
  await b.close()
})().catch(async (e) => { console.error('FALLO', e.message); if (p) { await p.screenshot({ path: O + 'fallo.png' }); console.error((await p.locator('.marco__estado, .aviso').allInnerTexts()).join(' | ')) } process.exit(1) })
