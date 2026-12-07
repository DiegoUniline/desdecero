// E2E OT-14 + OT-15 (web, 1280 px) contra Supabase «Desdecero»: guía del libro, habilidades por filas con top 3,
// uno o dos grupos, lectura del dolor (8/12/16) y textos largos que crecen hacia abajo sin cortarse.
const { chromium } = require('playwright')
const B = 'http://localhost:4173', O = __dirname + '/'
const correo = process.argv[2], clave = 'Prueba-e2e-2026'
const log = []
let b, p
const ok = (m) => { log.push('OK ' + m); console.log('OK', m) }
const pausa = (ms) => new Promise((r) => setTimeout(r, ms))
const LARGO = 'Pues no aprenden lo que de verdad necesitan para su trabajo diario, pagan cursos que dan personas sin experiencia real en el oficio, pierden tardes enteras y al final siguen preguntando a sus compañeros cómo se hace cada cosa porque nadie les explicó con casos de su propio negocio.'

;(async () => {
  b = await chromium.launch()
  p = await b.newPage({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 2 })
  const errs = []
  p.on('pageerror', (e) => errs.push(e.message))
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
  const foto = async (n) => { await sinCortes(`captura ${n}`); await p.screenshot({ path: O + n + '.png', fullPage: true }) }
  const guardado = async () => { await pausa(400); await p.getByText('Guardado', { exact: false }).first().waitFor({ timeout: 10000 }); await pausa(300) }
  const llenar = async (loc, v) => { await loc.fill(v); await loc.blur(); await guardado() }
  const elegir = async (loc, v) => { await loc.selectOption(v); await guardado() }
  // Ninguna caja que crece debe esconder texto: alto visible ≥ alto del contenido.
  const sinCortes = async (donde) => {
    const r = await p.evaluate(() => [...document.querySelectorAll('textarea.campo__control--crece')].map((t) => ({ l: t.value.length, s: t.scrollHeight, c: t.clientHeight, h: t.offsetHeight })))
    const cortadas = r.filter((x) => x.s > x.c + 1)
    if (cortadas.length) throw new Error(`${donde}: ${cortadas.length} cajas cortan texto ${JSON.stringify(cortadas)}`)
    const larga = r.reduce((m, x) => (x.l > m.l ? x : m), { l: 0, h: 0 })
    ok(`${donde}: ${r.length} cajas que crecen, ninguna corta texto (la más larga: ${larga.l} caracteres, ${larga.h}px de alto)`)
  }
  const fila = (texto) => p.locator('tr', { has: p.locator(`textarea:text-is("${texto}")`) })

  for (let i = 0; i < 20; i++) { try { await p.goto(B + '/entrar'); break } catch { await pausa(300) } }
  await p.getByLabel('Correo').fill(correo); await p.getByLabel('Contraseña', { exact: true }).fill(clave)
  await p.getByRole('button', { name: 'Entrar' }).click()
  await p.getByText('Hola, Ana Prueba').waitFor({ timeout: 15000 }); ok('entrar → «Hola, Ana Prueba»')

  // Paso 1: guía literal con páginas y habilidades por filas
  await p.getByRole('link', { name: /Tú, el emprendedor/ }).first().click()
  await p.getByText('Qué hacer · libro p. 24–31').waitFor(); await p.getByText(/Haz tu inventario de habilidades/).first().waitFor()
  ok('paso 1: «Qué hacer · libro p. 24–31» con el texto literal del libro (de guia_pasos)')
  const nueva = p.getByLabel('Nueva habilidad técnica')
  for (const [h, n] of [['Diseño de uñas', 5], ['Manejo de agenda', 3], ['Ventas', 4], ['Contabilidad', 1]]) {
    await nueva.fill(h); await nueva.press('Enter')
    const grupo = p.getByRole('radiogroup', { name: `Qué tan bueno eres en ${h}` })
    await grupo.waitFor(); await grupo.getByRole('radio', { name: `${n} de 5` }).click(); await guardado()
  }
  ok('paso 1: 4 habilidades técnicas agregadas con Enter y calificadas 5/3/4/1')
  await nueva.fill('ventas'); await nueva.press('Enter'); await p.getByText('Ya la tienes en la lista.').waitFor(); ok('paso 1: «ventas» repetida → «Ya la tienes en la lista.»')
  await nueva.fill('')
  const top = 'Diseño de uñas (5) · Ventas (4) · Manejo de agenda (3)'
  await p.getByText(top).first().waitFor(); ok('paso 1: top 3 = ' + top)
  await foto('01-paso1')

  // Tres Sí: top 3 para «¿Lo sé hacer?» y textos largos
  await p.getByRole('link', { name: 'Tres Sí' }).click()
  await p.getByText(top).first().waitFor(); ok('Tres Sí: muestra tus 3 más fuertes para «¿Lo sé hacer?»')
  await p.getByLabel('Nueva idea').fill('Capacitación con expertos para empresas'); await p.getByRole('button', { name: 'Agregar' }).click()
  await p.getByLabel('Idea', { exact: true }).first().waitFor()
  await llenar(p.getByLabel('Comentario').first(), LARGO)
  await elegir(p.getByLabel('¿Lo sé hacer?').first(), 'si'); await elegir(p.getByLabel('¿Me gusta?').first(), 'si'); await elegir(p.getByLabel('¿Alguien lo paga?').first(), 'si')
  await p.getByText('Punto Cero', { exact: true }).first().waitFor()
  // Se revisa DESPUÉS de que aparecen «Punto Cero» y «Crear proyecto»: la columna se angosta y la caja debe volver a medirse.
  await pausa(300); await sinCortes('Tres Sí (con la columna ya angostada)')
  await foto('02-tres-si')
  await p.getByRole('button', { name: 'Crear proyecto' }).click()
  await p.waitForURL(/\/proyecto\/[^/]+\/paso\/2$/); const base = p.url().replace(/\/paso\/2$/, '')
  ok('Tres Sí: sí/sí/sí → Punto Cero → proyecto creado')

  // Paso 2: uno o dos grupos
  await p.getByText(top).first().waitFor(); ok('paso 2: muestra tus 3 más fuertes para «¿Mis habilidades les sirven?»')
  for (const g of ['Empresas', 'Escuelas', 'Despachos contables']) {
    await p.getByLabel('Nuevo grupo').fill(g); await p.getByRole('button', { name: 'Agregar' }).click()
    await fila(g).waitFor()
  }
  await llenar(p.getByLabel('¿Quién lo usa?').first(), 'Los empleados nuevos de áreas operativas que entran sin experiencia y necesitan aprender rápido el oficio con alguien que sí lo ha hecho')
  await elegir(fila('Empresas').getByLabel('Elegido'), 'si')
  await elegir(fila('Escuelas').getByLabel('Elegido'), 'si')
  await fila('Despachos contables').getByLabel('Elegido').selectOption('si')
  await p.getByText(/El libro pide elegir uno o dos grupos \(p\. 34\)/).waitFor()
  await p.waitForFunction(() => [...document.querySelectorAll('select[aria-label="Elegido"]')].filter((s) => s.value === 'si').length === 2)
  ok('paso 2: tercer grupo elegido → aviso p. 34 y la casilla regresa; quedan 2 elegidos')
  await sinCortes('paso 2')
  await foto('03-paso2')

  // Paso 3: dolores plegables, lectura 8 / 12 / 16 y textos largos
  await p.goto(base + '/paso/3')
  const nuevoDolor = p.getByLabel('Nuevo dolor de Empresas')
  for (const [d, f, i] of [['Cursos sin expertos', '2', '4'], ['Rotación de personal', '3', '4'], ['Errores en piso', '4', '4']]) {
    await nuevoDolor.fill(d); await p.getByRole('button', { name: 'Agregar' }).first().click()
    const r = fila(d); await r.waitFor()
    await llenar(r.getByLabel('Frecuencia'), f); await llenar(r.getByLabel('Intensidad'), i)
  }
  const lectura = async (d) => (await fila(d).innerText()).replace(/\s+/g, ' ')
  const l8 = await lectura('Cursos sin expertos'), l12 = await lectura('Rotación de personal'), l16 = await lectura('Errores en piso')
  if (!/\b8\b.*Molestia que se tolera/.test(l8)) throw new Error('8 puntos: ' + l8)
  if (!/\b12\b/.test(l12) || /Molestia|Suele pagarse/.test(l12)) throw new Error('12 puntos: ' + l12)
  if (!/\b16\b.*Suele pagarse/.test(l16)) throw new Error('16 puntos: ' + l16)
  ok('paso 3: 2×4 = 8 «Molestia que se tolera» · 3×4 = 12 sin etiqueta · 4×4 = 16 «Suele pagarse» (p. 41)')
  // Detalles del primer dolor: abiertos al ser nuevo, textos largos a lo ancho
  const detalle = (d) => fila(d).locator('xpath=following-sibling::tr[1][contains(@class,"fila-detalle")]')
  await llenar(detalle('Cursos sin expertos').getByLabel('¿Qué le pasa por eso?'), LARGO)
  await llenar(detalle('Cursos sin expertos').getByLabel('¿Qué ya intentó?'), 'Cursos en línea, tutoriales en video y un manual interno que nadie actualiza desde hace dos años.')
  await llenar(detalle('Cursos sin expertos').getByLabel('¿Cuánto le cuesta?'), 'Unos 1000 pesos por empleado al mes entre cursos y horas perdidas.')
  await sinCortes('paso 3 (detalles abiertos)')
  await foto('04-paso3-abierto')
  await fila('Cursos sin expertos').getByRole('button', { name: /Cerrar detalles de «Cursos sin expertos»/ }).click()
  await fila('Cursos sin expertos').getByText('Detalles: 3 de 3').waitFor()
  ok('paso 3: al cerrar el dolor queda en un renglón con «Detalles: 3 de 3»')
  await foto('05-paso3-cerrado')

  // Paso 5: tabla comparativa con textos largos
  await p.goto(base + '/paso/5')
  await p.getByLabel('Nombre del competidor').fill('Cursos en línea'); await p.getByRole('button', { name: 'Agregar' }).first().click()
  await p.getByLabel('¿Qué ofrece?').waitFor()
  await p.getByLabel('Nuevo criterio').fill('Que lo enseñe alguien con experiencia real en el oficio'); await p.getByRole('button', { name: 'Agregar' }).nth(1).click()
  const oferta = p.getByLabel(/^Mi oferta en /); await oferta.waitFor()
  await llenar(oferta, 'Instructores que trabajan en el oficio, con casos de la propia empresa y seguimiento en piso durante el primer mes.')
  await sinCortes('paso 5')
  await foto('06-paso5')

  // Persistencia
  await p.goto(base + '/paso/3'); await fila('Cursos sin expertos').waitFor()
  await fila('Cursos sin expertos').getByRole('button', { name: /Abrir detalles/ }).click()
  const guardadoLargo = await detalle('Cursos sin expertos').getByLabel('¿Qué le pasa por eso?').inputValue()
  if (guardadoLargo !== LARGO) throw new Error('el texto largo no persistió completo')
  ok(`al recargar, el texto largo sigue completo (${LARGO.length} caracteres)`)

  const sx = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  log.push(`1280px: scroll horizontal ${sx}`)
  log.push('errores de página/consola: ' + errs.length + (errs.length ? ' → ' + errs.join(' | ') : ''))
  console.log(log.slice(-2).join('\n'))
  require('fs').writeFileSync(O + 'e2e-log.txt', log.join('\n') + '\n')
  await b.close()
})().catch(async (e) => { console.error('FALLO', e.message); if (p) await p.screenshot({ path: O + 'fallo.png', fullPage: true }); process.exit(1) })
