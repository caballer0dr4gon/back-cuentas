import { Router } from 'express'

export function rutasHealth(db) {
  const router = Router()

  router.get('/', (req, res) => {
    let baseDeDatos = 'ok'
    try {
      db.prepare('SELECT 1 FROM meses LIMIT 1').get()
    } catch (error) {
      console.error(error)
      baseDeDatos = 'error'
    }

    const ok = baseDeDatos === 'ok'
    res.status(ok ? 200 : 503).json({
      status: ok ? 'ok' : 'error',
      servicio: 'back_cuentas',
      baseDeDatos,
      segundosActivo: Math.floor(process.uptime()),
      fecha: new Date().toISOString(),
    })
  })

  return router
}
