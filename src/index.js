import { Hono } from 'hono'
import { ErrorHttp } from './errores.js'
import { openapi } from './openapi.js'
import { health } from './rutas/health.js'
import { meses } from './rutas/meses.js'

const app = new Hono()

app.route('/health', health)
app.route('/api/meses', meses)
app.get('/openapi.json', (c) => c.json(openapi))

app.notFound((c) =>
  c.json({ error: `No existe la ruta ${c.req.method} ${c.req.path}` }, 404),
)

app.onError((error, c) => {
  if (error instanceof ErrorHttp) {
    return c.json({ error: error.message }, error.status)
  }
  console.error(error)
  return c.json({ error: 'Error interno del servidor' }, 500)
})

export default app
