import { Hono } from 'hono'
import { ErrorHttp } from '../errores.js'
import { validarCambios, validarCuentaNueva, validarMesId } from '../validaciones.js'

const COLUMNAS = 'id, icono, nombre, valor, estado'

export const meses = new Hono()

// Exigir JSON impide que otro sitio web envíe datos con un formulario
async function leerJson(c) {
  if (!c.req.header('content-type')?.startsWith('application/json')) {
    throw new ErrorHttp(415, 'Envía los datos como application/json')
  }
  try {
    return await c.req.json()
  } catch {
    throw new ErrorHttp(400, 'El JSON enviado no es válido')
  }
}

async function exigirMes(db, mesId) {
  const mes = await db.prepare('SELECT id FROM meses WHERE id = ?').bind(mesId).first()
  if (!mes) throw new ErrorHttp(404, `No existe el mes ${mesId}`)
}

async function buscarCuenta(db, mesId, cuentaId) {
  const cuenta = await db
    .prepare(`SELECT ${COLUMNAS} FROM cuentas WHERE mes_id = ? AND id = ?`)
    .bind(mesId, cuentaId)
    .first()
  if (!cuenta) {
    throw new ErrorHttp(404, `No existe la cuenta ${cuentaId} en el mes ${mesId}`)
  }
  return cuenta
}

meses.get('/', async (c) => {
  const [listaMeses, listaCuentas] = await c.env.DB.batch([
    c.env.DB.prepare('SELECT id FROM meses ORDER BY id DESC'),
    c.env.DB.prepare(`SELECT mes_id, ${COLUMNAS} FROM cuentas ORDER BY id`),
  ])
  const cuentasPorMes = Object.groupBy(listaCuentas.results, ({ mes_id }) => mes_id)
  return c.json(
    listaMeses.results.map(({ id }) => ({
      id,
      cuentas: (cuentasPorMes[id] ?? []).map(({ mes_id, ...cuenta }) => cuenta),
    })),
  )
})

meses.post('/', async (c) => {
  const id = validarMesId((await leerJson(c))?.id)
  const { meta } = await c.env.DB
    .prepare('INSERT INTO meses (id) VALUES (?) ON CONFLICT DO NOTHING')
    .bind(id)
    .run()
  if (meta.changes === 0) throw new ErrorHttp(409, `El mes ${id} ya existe`)
  return c.json({ id, cuentas: [] }, 201)
})

meses.get('/:mesId', async (c) => {
  const { mesId } = c.req.param()
  await exigirMes(c.env.DB, mesId)
  const { results } = await c.env.DB
    .prepare(`SELECT ${COLUMNAS} FROM cuentas WHERE mes_id = ? ORDER BY id`)
    .bind(mesId)
    .all()
  return c.json({ id: mesId, cuentas: results })
})

// También elimina las cuentas del mes (ON DELETE CASCADE)
meses.delete('/:mesId', async (c) => {
  const { mesId } = c.req.param()
  await exigirMes(c.env.DB, mesId)
  await c.env.DB.prepare('DELETE FROM meses WHERE id = ?').bind(mesId).run()
  return c.body(null, 204)
})

meses.post('/:mesId/cuentas', async (c) => {
  const { mesId } = c.req.param()
  await exigirMes(c.env.DB, mesId)
  const { icono, nombre, valor, estado } = validarCuentaNueva(await leerJson(c))
  const cuenta = await c.env.DB
    .prepare(
      `INSERT INTO cuentas (mes_id, icono, nombre, valor, estado)
       VALUES (?, ?, ?, ?, ?) RETURNING ${COLUMNAS}`,
    )
    .bind(mesId, icono, nombre, valor, estado)
    .first()
  return c.json(cuenta, 201)
})

meses.patch('/:mesId/cuentas/:cuentaId', async (c) => {
  const { mesId, cuentaId } = c.req.param()
  const actual = await buscarCuenta(c.env.DB, mesId, cuentaId)
  const nueva = { ...actual, ...validarCambios(await leerJson(c)) }
  await c.env.DB
    .prepare('UPDATE cuentas SET icono = ?, nombre = ?, valor = ?, estado = ? WHERE id = ?')
    .bind(nueva.icono, nueva.nombre, nueva.valor, nueva.estado, actual.id)
    .run()
  return c.json(nueva)
})

meses.delete('/:mesId/cuentas/:cuentaId', async (c) => {
  const { mesId, cuentaId } = c.req.param()
  const { id } = await buscarCuenta(c.env.DB, mesId, cuentaId)
  await c.env.DB.prepare('DELETE FROM cuentas WHERE id = ?').bind(id).run()
  return c.body(null, 204)
})
