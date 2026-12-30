# back_cuentas

Servicio (API) de Mis cuentas, con Node, Express y SQLite. Requiere Node 22.13 o superior.

```bash
npm install
npm run dev    # http://127.0.0.1:3001, se reinicia al guardar cambios
npm test
```

| Método | Ruta | Qué hace |
| --- | --- | --- |
| GET | `/health` | Estado del servicio y de la base de datos |
| GET | `/docs` | Swagger: documentación para ver y probar la API |
| GET | `/openapi.json` | La misma descripción, en formato OpenAPI |
| GET | `/api/meses` | Lista los meses con sus cuentas |
| POST | `/api/meses` | Crea un mes: `{ "id": "2027-01" }` |
| GET | `/api/meses/:mesId` | Muestra un mes |
| DELETE | `/api/meses/:mesId` | Elimina un mes y sus cuentas |
| POST | `/api/meses/:mesId/cuentas` | Agrega una cuenta: `icono`, `nombre`, `valor` y, si quieres, `estado` |
| PATCH | `/api/meses/:mesId/cuentas/:cuentaId` | Edita una cuenta (solo los campos enviados) |
| DELETE | `/api/meses/:mesId/cuentas/:cuentaId` | Elimina una cuenta |

`estado` puede ser `pagada`, `sin-deuda`, `pendiente`, `no-pagado` o `null`.

Los datos se guardan en `data/cuentas.db`, que no se sube a git. Para probar en
Postman, importa `postman/back_cuentas.postman_collection.json`.

Se puede configurar con las variables de entorno `PORT`, `HOST` y `DB_PATH`.
Aún no tiene login: no lo expongas a internet sin agregarlo antes.
