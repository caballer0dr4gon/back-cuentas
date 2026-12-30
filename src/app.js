import express from 'express'
import swaggerUi from 'swagger-ui-express'
import { ErrorHttp } from './errores.js'
import { openapi } from './openapi.js'
import { rutasHealth } from './rutas/health.js'
import { rutasMeses } from './rutas/meses.js'

export function crearApp(db) {
  const app = express()
  app.disable('x-powered-by')
  app.use(express.json())

  app.use('/health', rutasHealth(db))
  app.use('/api/meses', rutasMeses(db))
  app.get('/openapi.json', (req, res) => res.json(openapi))
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi))

  app.use((req) => {
    throw new ErrorHttp(404, `No existe la ruta ${req.method} ${req.path}`)
  })

  // Express reconoce el manejador de errores por sus 4 parámetros
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error)
    if (error.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'El JSON enviado no es válido' })
    }
    const status = error.status ?? 500
    if (status >= 500) console.error(error)
    res
      .status(status)
      .json({ error: status >= 500 ? 'Error interno del servidor' : error.message })
  })

  return app
}
