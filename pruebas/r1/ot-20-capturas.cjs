// OT-20: capturas de Entrar (escritorio y teléfono), ojito y revisión de desbordes.
const { chromium, devices } = require('playwright')
const B = process.argv[2] || 'http://localhost:4180', O = __dirname + '/ot-20/'
require('fs').mkdirSync(O, { recursive: true })
;(async () => {
  const b = await chromium.launch(); const out = []
  for (const [n, c] of [['escritorio', { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }], ['telefono', devices['iPhone 13']]]) {
    const ctx = await b.newContext(c); const p = await ctx.newPage()
    for (const r of ['/app/entrar', '/app/crear-cuenta']) {
      await p.goto(B + r); await p.getByLabel('Contraseña', { exact: true }).waitFor()
      await p.getByLabel('Contraseña', { exact: true }).fill('mi-clave-1')
      await p.getByRole('button', { name: 'Mostrar contraseña' }).click()
      if ((await p.getByLabel('Contraseña', { exact: true }).getAttribute('type')) !== 'text') throw new Error('ojito no muestra')
      const d = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)
      if (d) throw new Error(`${n} ${r}: desborde`)
      out.push(`OK ${n} ${r}: ojito muestra la contraseña · sin desborde`)
      await p.screenshot({ path: `${O}${n}${r.replaceAll('/', '-')}.png`, fullPage: true })
    }
    await ctx.close()
  }
  console.log(out.join('\n')); await b.close()
})().catch((e) => { console.error('FALLO', e.message); process.exit(1) })
