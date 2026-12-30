import { Router } from 'express'
import { ErrorHttp } from '../errores.js'
import { validarCambios, validarCuentaNueva, validarMesId } from '../validaciones.js'

const COLUMNAS = 'id, icono, nombre, valor, estado'

export function rutasMeses(db) {
  const router = Router()

  function buscarCuentas(mesId) {
    return db
      .prepare(`SELECT ${COLUMNAS} FROM cuentas WHERE mes_id = ? ORDER BY id`)
      .all(mesId)
  }

  function buscarMes(mesId) {
    const mes = db.prepare('SELECT id FROM meses WHERE id = ?').get(mesId)
    if (!mes) throw new ErrorHttp(404, `No existe el mes ${mesId}`)
    return { id: mes.id, cuentas: buscarCuentas(mes.id) }
  }

  function buscarCuenta(mesId, cuentaId) {
    const cuenta = db
      .prepare(`SELECT ${COLUMNAS} FROM cuentas WHERE mes_id = ? AND id = ?`)
      .get(mesId, cuentaId)
    if (!cuenta) {
      throw new ErrorHttp(404, `No existe la cuenta ${cuentaId} en el mes ${mesId}`)
    }
    return cuenta
  }

  router.get('/', (req, res) => {
    const meses = db.prepare('SELECT id FROM meses ORDER BY id DESC').all()
    res.json(meses.map(({ id }) => ({ id, cuentas: buscarCuentas(id) })))
  })

  router.post('/', (req, res) => {
    const id = validarMesId(req.body?.id)
    const { changes } = db
      .prepare('INSERT INTO meses (id) VALUES (?) ON CONFLICT DO NOTHING')
      .run(id)
    if (changes === 0) throw new ErrorHttp(409, `El mes ${id} ya existe`)
    res.status(201).json(buscarMes(id))
  })

  router.get('/:mesId', (req, res) => {
    res.json(buscarMes(req.params.mesId))
  })

  // También elimina las cuentas del mes (ON DELETE CASCADE)
  router.delete('/:mesId', (req, res) => {
    const { id } = buscarMes(req.params.mesId)
    db.prepare('DELETE FROM meses WHERE id = ?').run(id)
    res.status(204).end()
  })

  router.post('/:mesId/cuentas', (req, res) => {
    const mes = buscarMes(req.params.mesId)
    const { icono, nombre, valor, estado } = validarCuentaNueva(req.body)
    const { lastInsertRowid } = db
      .prepare(
        'INSERT INTO cuentas (mes_id, icono, nombre, valor, estado) VALUES (?, ?, ?, ?, ?)',
      )
      .run(mes.id, icono, nombre, valor, estado)
    res.status(201).json(buscarCuenta(mes.id, lastInsertRowid))
  })

  router.patch('/:mesId/cuentas/:cuentaId', (req, res) => {
    const { mesId, cuentaId } = req.params
    const actual = buscarCuenta(mesId, cuentaId)
    const { icono, nombre, valor, estado } = {
      ...actual,
      ...validarCambios(req.body),
    }
    db.prepare(
      'UPDATE cuentas SET icono = ?, nombre = ?, valor = ?, estado = ? WHERE id = ?',
    ).run(icono, nombre, valor, estado, actual.id)
    res.json(buscarCuenta(mesId, actual.id))
  })

  router.delete('/:mesId/cuentas/:cuentaId', (req, res) => {
    const { id } = buscarCuenta(req.params.mesId, req.params.cuentaId)
    db.prepare('DELETE FROM cuentas WHERE id = ?').run(id)
    res.status(204).end()
  })

  return router
}
