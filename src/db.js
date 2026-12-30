import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

export function abrirDb(ruta) {
  if (ruta !== ':memory:') mkdirSync(dirname(ruta), { recursive: true })
  const db = new DatabaseSync(ruta)

  db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS meses (
      id TEXT PRIMARY KEY
    );

    CREATE TABLE IF NOT EXISTS cuentas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mes_id TEXT NOT NULL REFERENCES meses(id) ON DELETE CASCADE,
      icono TEXT NOT NULL,
      nombre TEXT NOT NULL,
      valor INTEGER NOT NULL,
      estado TEXT
    );
  `)

  return db
}
