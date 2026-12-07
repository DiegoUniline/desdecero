// OT-18: capturas de las páginas públicas (escritorio 1440 y teléfono) y revisión de desbordes.
const { chromium, devices } = require('playwright')
const B = process.argv[2] || 'http://localhost:4180', O = __dirname + '/'
;(async () => {
  const b = await chromium.launch()
  const res = []
  for (const [nombre, ctx] of [['escritorio', { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }], ['telefono', { ...devices['iPhone 13'] }]]) {
    const c = await b.newContext(ctx); const p = await c.newPage()
    const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
    for (const r of ['/', '/tres-si/', '/de-cero-a-go/', '/autor/']) {
      await p.goto(B + r); await p.evaluate(() => document.fonts.ready)
      const d = await p.evaluate(() => ({ ancho: document.documentElement.scrollWidth > window.innerWidth + 1, cortadas: [...document.querySelectorAll('.celda, .celda *')].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'auto').length, h1: document.querySelectorAll('h1').length, titulo: document.title, desc: document.querySelector('meta[name=description]')?.content.length, canon: document.querySelector('link[rel=canonical]')?.href }))
      if (d.ancho) throw new Error(`${nombre} ${r}: desborde horizontal`)
      if (d.cortadas) throw new Error(`${nombre} ${r}: ${d.cortadas} celdas cortan texto`)
      if (d.h1 !== 1) throw new Error(`${r}: ${d.h1} h1`)
      res.push(`OK ${nombre} ${r} · sin desborde ni texto cortado · 1 h1 · «${d.titulo}» · descripción ${d.desc} car. · ${d.canon}`)
      await p.screenshot({ path: `${O}${nombre}-${r === '/' ? 'inicio' : r.replaceAll('/', '')}.png`, fullPage: true })
    }
    if (errs.length) throw new Error(errs.join('\n'))
    await c.close()
  }
  console.log(res.join('\n')); await b.close()
})().catch((e) => { console.error('FALLO', e.message); process.exit(1) })
