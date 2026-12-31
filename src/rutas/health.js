import { Hono } from 'hono'

export const health = new Hono()

health.get('/', async (c) => {
  let baseDeDatos = 'ok'
  try {
    await c.env.DB.prepare('SELECT 1 FROM meses LIMIT 1').first()
  } catch (error) {
    console.error(error)
    baseDeDatos = 'error'
  }

  const ok = baseDeDatos === 'ok'
  return c.json(
    {
      status: ok ? 'ok' : 'error',
      servicio: 'back_cuentas',
      baseDeDatos,
      fecha: new Date().toISOString(),
    },
    ok ? 200 : 503,
  )
})
