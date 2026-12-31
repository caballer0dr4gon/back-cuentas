CREATE TABLE meses (
  id TEXT PRIMARY KEY
);

CREATE TABLE cuentas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  mes_id TEXT NOT NULL REFERENCES meses(id) ON DELETE CASCADE,
  icono TEXT NOT NULL,
  nombre TEXT NOT NULL,
  valor INTEGER NOT NULL,
  estado TEXT
);

CREATE INDEX cuentas_por_mes ON cuentas(mes_id);
