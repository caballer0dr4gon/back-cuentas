import { join } from 'node:path'
import { crearApp } from './app.js'
import { abrirDb } from './db.js'

const PORT = Number(process.env.PORT ?? 3001)
// Aún no hay login: por defecto solo responde a este mismo computador
const HOST = process.env.HOST ?? '127.0.0.1'
const DB_PATH =
  process.env.DB_PATH ?? join(import.meta.dirname, '..', 'data', 'cuentas.db')

const app = crearApp(abrirDb(DB_PATH))

app.listen(PORT, HOST, (error) => {
  if (error) {
    console.error(
      error.code === 'EADDRINUSE'
        ? `El puerto ${PORT} está ocupado. Prueba con: PORT=3002 npm run dev`
        : error,
    )
    process.exit(1)
  }
  console.log(`back_cuentas escuchando en http://${HOST}:${PORT}`)
  console.log(`Swagger en http://${HOST}:${PORT}/docs`)
})
