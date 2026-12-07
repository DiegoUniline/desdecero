// Pruebas del worker de Cloudflare (OT-18). Correr: node --test pruebas/r1/ot-18/worker.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import worker, { destinoViejo } from '../../../worker/index.js'

const pedidos = []
const ASSETS = { fetch: async (u) => { pedidos.push(new URL(u).pathname); return new Response('x', { status: 200, headers: { 'content-type': 'text/html' } }) } }
const ir = (ruta) => worker.fetch(new Request('https://ejemplo.test' + ruta), { ASSETS })

test('rutas viejas de la app van a /app conservando la consulta', async () => {
  for (const [de, a] of [['/entrar', '/app/entrar'], ['/proyecto/1/paso/3?x=1', '/app/proyecto/1/paso/3?x=1'], ['/nueva-contrasena', '/app/nueva-contrasena']]) {
    const r = await ir(de)
    assert.equal(r.status, 301); assert.equal(r.headers.get('location'), 'https://ejemplo.test' + a)
  }
  assert.equal(destinoViejo('/entrarx'), null, 'no confunde prefijos')
  assert.equal(destinoViejo('/tres-si'), null, '/tres-si es página pública')
})

test('/app sin diagonal redirige a /app/', async () => {
  const r = await ir('/app?code=1')
  assert.equal(r.status, 301); assert.equal(r.headers.get('location'), 'https://ejemplo.test/app/?code=1')
})

test('rutas internas de la app abren la app (200) pidiendo /app/', async () => {
  pedidos.length = 0
  const r = await ir('/app/proyecto/abc/paso/2')
  assert.equal(r.status, 200); assert.deepEqual(pedidos, ['/app/'])
})

test('lo demás es 404 con la página 404', async () => {
  pedidos.length = 0
  const r = await ir('/no-existe')
  assert.equal(r.status, 404); assert.deepEqual(pedidos, ['/404'])
})
