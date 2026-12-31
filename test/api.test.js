import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { after, before, test } from 'node:test'
import { getPlatformProxy } from 'wrangler'
import app from '../src/index.js'

let proxy

before(async () => {
  // Base de datos D1 local y vacía, solo para las pruebas
  proxy = await getPlatformProxy({ persist: false })
  const sql = readFileSync(new URL('../migrations/0001_inicial.sql', import.meta.url), 'utf8')
  for (const sentencia of sql.split(';').filter((s) => s.trim())) {
    await proxy.env.DB.prepare(sentencia).run()
  }
})

after(() => proxy.dispose())

async function pedir(method, ruta, body) {
  const res = await app.request(
    ruta,
    {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    },
    proxy.env,
  )
  const texto = await res.text()
  return { status: res.status, body: texto ? JSON.parse(texto) : null }
}

const CUENTA = { icono: 'banco', nombre: 'CAE BCI', valor: 64682 }

test('health responde ok', async () => {
  const { status, body } = await pedir('GET', '/health')
  assert.equal(status, 200)
  assert.equal(body.status, 'ok')
  assert.equal(body.baseDeDatos, 'ok')
})

test('publica la documentación', async () => {
  const { body } = await pedir('GET', '/openapi.json')
  assert.ok(body.paths['/health'])
})

test('ciclo completo de un mes y su cuenta', async () => {
  assert.deepEqual(await pedir('POST', '/api/meses', { id: '2027-01' }), {
    status: 201,
    body: { id: '2027-01', cuentas: [] },
  })
  assert.equal((await pedir('POST', '/api/meses', { id: '2027-01' })).status, 409)

  const creada = await pedir('POST', '/api/meses/2027-01/cuentas', CUENTA)
  assert.equal(creada.status, 201)
  assert.deepEqual(creada.body, { id: creada.body.id, ...CUENTA, estado: null })

  const ruta = `/api/meses/2027-01/cuentas/${creada.body.id}`
  const editada = await pedir('PATCH', ruta, { estado: 'pagada' })
  assert.deepEqual(editada.body, { ...creada.body, estado: 'pagada' })

  const lista = await pedir('GET', '/api/meses')
  assert.deepEqual(lista.body, [{ id: '2027-01', cuentas: [editada.body] }])

  assert.equal((await pedir('DELETE', ruta)).status, 204)
  assert.equal((await pedir('DELETE', ruta)).status, 404)
})

test('eliminar un mes elimina sus cuentas', async () => {
  await pedir('POST', '/api/meses', { id: '2027-02' })
  await pedir('POST', '/api/meses/2027-02/cuentas', CUENTA)
  assert.equal((await pedir('DELETE', '/api/meses/2027-02')).status, 204)
  assert.equal((await pedir('GET', '/api/meses/2027-02')).status, 404)
  await pedir('POST', '/api/meses', { id: '2027-02' })
  assert.deepEqual((await pedir('GET', '/api/meses/2027-02')).body.cuentas, [])
})

test('rechaza datos inválidos', async () => {
  await pedir('POST', '/api/meses', { id: '2027-03' })
  const cuentas = '/api/meses/2027-03/cuentas'
  const casos = [
    ['POST', '/api/meses', { id: '2027-13' }],
    ['POST', '/api/meses', undefined],
    ['POST', cuentas, { ...CUENTA, nombre: '  ' }],
    ['POST', cuentas, { ...CUENTA, valor: '64682' }],
    ['POST', cuentas, { ...CUENTA, valor: -1 }],
    ['POST', cuentas, { ...CUENTA, estado: 'otro' }],
  ]
  for (const [method, ruta, body] of casos) {
    const res = await pedir(method, ruta, body)
    assert.equal(res.status, 400, JSON.stringify(body))
    assert.ok(res.body.error)
  }
  const formulario = await app.request(
    '/api/meses',
    { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: '{"id":"2027-04"}' },
    proxy.env,
  )
  assert.equal(formulario.status, 415)
  assert.equal((await pedir('GET', '/no-existe')).status, 404)
})
