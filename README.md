# back_cuentas

Servicio (API) de Mis cuentas. Es un Worker de Cloudflare hecho con Hono, y guarda
los datos en tablas de D1 (SQLite). Requiere Node 22.19 o superior.

## En tu computador

```bash
npm install
npm run dev    # http://127.0.0.1:3001
npm test
```

Usa una base de datos local, separada de la de Cloudflare (carpeta `.wrangler`).

| Método | Ruta | Qué hace |
| --- | --- | --- |
| GET | `/health` | Estado del servicio y de la base de datos |
| GET | `/docs/` | Swagger: documentación para ver y probar la API |
| GET | `/openapi.json` | La misma descripción, en formato OpenAPI |
| GET | `/api/meses` | Lista los meses con sus cuentas |
| POST | `/api/meses` | Crea un mes: `{ "id": "2027-01" }` |
| GET | `/api/meses/:mesId` | Muestra un mes |
| DELETE | `/api/meses/:mesId` | Elimina un mes y sus cuentas |
| POST | `/api/meses/:mesId/cuentas` | Agrega una cuenta: `icono`, `nombre`, `valor` y, si quieres, `estado` |
| PATCH | `/api/meses/:mesId/cuentas/:cuentaId` | Edita una cuenta (solo los campos enviados) |
| DELETE | `/api/meses/:mesId/cuentas/:cuentaId` | Elimina una cuenta |

`estado` puede ser `pagada`, `sin-deuda`, `pendiente`, `no-pagado` o `null`.

Para probar en Postman, importa `postman/back_cuentas.postman_collection.json`.

## En Cloudflare

La primera vez:

```bash
npx wrangler login
npx wrangler d1 create cuentas   # copia el database_id en wrangler.jsonc
npm run migrar:nube              # crea las tablas
npm run importar:nube            # copia data/cuentas.db, si existe
npm run deploy
```

Después, para publicar cambios basta con `npm run deploy`. Si agregas un archivo en
`migrations/`, ejecuta antes `npm run migrar:nube`.

El servicio no tiene dirección pública: solo lo alcanza el Worker del front, que
exige haber iniciado sesión con Cloudflare Access.
