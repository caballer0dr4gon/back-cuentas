// Convierte la base de datos antigua (data/cuentas.db) en data/datos.sql, para
// importarla en D1. Solo lee la base antigua: no la modifica.
import { existsSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const carpeta = join(import.meta.dirname, '..', 'data')
const origen = join(carpeta, 'cuentas.db')
if (!existsSync(origen)) {
  console.error(`No existe ${origen}`)
  process.exit(1)
}

const db = new DatabaseSync(origen, { readOnly: true })

function sql(valor) {
  if (valor === null) return 'NULL'
  if (typeof valor === 'number') return String(valor)
  return `'${valor.replaceAll("'", "''")}'`
}

function exportar(tabla, columnas) {
  return db
    .prepare(`SELECT ${columnas.join(', ')} FROM ${tabla} ORDER BY id`)
    .all()
    .map((fila) => {
      const valores = columnas.map((columna) => sql(fila[columna])).join(', ')
      // OR IGNORE: repetir la importación no duplica ni pisa lo que ya esté
      return `INSERT OR IGNORE INTO ${tabla} (${columnas.join(', ')}) VALUES (${valores});`
    })
}

const meses = exportar('meses', ['id'])
const cuentas = exportar('cuentas', ['id', 'mes_id', 'icono', 'nombre', 'valor', 'estado'])

writeFileSync(join(carpeta, 'datos.sql'), [...meses, ...cuentas, ''].join('\n'))
console.log(`Exportados ${meses.length} meses y ${cuentas.length} cuentas a data/datos.sql`)
