// Descripción de la API que muestra Swagger en /docs.
// Si cambias una ruta o una validación, actualízala también aquí.

const json = (schema) => ({ 'application/json': { schema } })
const ref = (nombre) => ({ $ref: `#/components/schemas/${nombre}` })
const respuesta = (description, schema) =>
  schema ? { description, content: json(schema) } : { description }
const cuerpo = (nombre) => ({ required: true, content: json(ref(nombre)) })

const DATOS_INVALIDOS = respuesta('Datos inválidos', ref('Error'))
const NO_EXISTE = respuesta('No existe', ref('Error'))

const mesId = {
  name: 'mesId',
  in: 'path',
  required: true,
  description: 'Mes en formato AAAA-MM',
  schema: { type: 'string', example: '2027-01' },
}
const cuentaId = {
  name: 'cuentaId',
  in: 'path',
  required: true,
  schema: { type: 'integer', example: 1 },
}

const camposCuenta = {
  icono: { type: 'string', maxLength: 50, example: 'banco' },
  nombre: { type: 'string', maxLength: 100, example: 'Cuenta de prueba' },
  valor: { type: 'integer', minimum: 0, maximum: 999999999999, example: 10000 },
  estado: {
    type: ['string', 'null'],
    enum: ['pagada', 'sin-deuda', 'pendiente', 'no-pagado', null],
    example: 'pendiente',
  },
}

export const openapi = {
  openapi: '3.1.0',
  info: {
    title: 'back_cuentas',
    version: '0.1.0',
    description: 'API de Mis cuentas',
  },
  servers: [{ url: '/' }],
  tags: [{ name: 'Servicio' }, { name: 'Meses' }, { name: 'Cuentas' }],
  paths: {
    '/health': {
      get: {
        tags: ['Servicio'],
        summary: 'Estado del servicio y de la base de datos',
        responses: {
          200: respuesta('Todo funciona', ref('Health')),
          503: respuesta('Falla la base de datos', ref('Health')),
        },
      },
    },
    '/api/meses': {
      get: {
        tags: ['Meses'],
        summary: 'Listar los meses con sus cuentas',
        responses: {
          200: respuesta('Lista de meses', { type: 'array', items: ref('Mes') }),
        },
      },
      post: {
        tags: ['Meses'],
        summary: 'Crear un mes',
        requestBody: cuerpo('MesNuevo'),
        responses: {
          201: respuesta('Mes creado', ref('Mes')),
          400: DATOS_INVALIDOS,
          409: respuesta('El mes ya existe', ref('Error')),
        },
      },
    },
    '/api/meses/{mesId}': {
      parameters: [mesId],
      get: {
        tags: ['Meses'],
        summary: 'Ver un mes',
        responses: { 200: respuesta('El mes', ref('Mes')), 404: NO_EXISTE },
      },
      delete: {
        tags: ['Meses'],
        summary: 'Eliminar un mes y todas sus cuentas',
        responses: { 204: respuesta('Mes eliminado'), 404: NO_EXISTE },
      },
    },
    '/api/meses/{mesId}/cuentas': {
      parameters: [mesId],
      post: {
        tags: ['Cuentas'],
        summary: 'Agregar una cuenta',
        requestBody: cuerpo('CuentaNueva'),
        responses: {
          201: respuesta('Cuenta creada', ref('Cuenta')),
          400: DATOS_INVALIDOS,
          404: NO_EXISTE,
        },
      },
    },
    '/api/meses/{mesId}/cuentas/{cuentaId}': {
      parameters: [mesId, cuentaId],
      patch: {
        tags: ['Cuentas'],
        summary: 'Editar una cuenta (envía solo lo que cambia)',
        requestBody: cuerpo('CuentaCambios'),
        responses: {
          200: respuesta('Cuenta editada', ref('Cuenta')),
          400: DATOS_INVALIDOS,
          404: NO_EXISTE,
        },
      },
      delete: {
        tags: ['Cuentas'],
        summary: 'Eliminar una cuenta',
        responses: { 204: respuesta('Cuenta eliminada'), 404: NO_EXISTE },
      },
    },
  },
  components: {
    schemas: {
      Health: {
        type: 'object',
        properties: {
          status: { type: 'string', enum: ['ok', 'error'] },
          servicio: { type: 'string', example: 'back_cuentas' },
          baseDeDatos: { type: 'string', enum: ['ok', 'error'] },
          segundosActivo: { type: 'integer', example: 12 },
          fecha: { type: 'string', format: 'date-time' },
        },
      },
      MesNuevo: {
        type: 'object',
        required: ['id'],
        properties: { id: { type: 'string', example: '2027-01' } },
      },
      Mes: {
        type: 'object',
        properties: {
          id: { type: 'string', example: '2027-01' },
          cuentas: { type: 'array', items: ref('Cuenta') },
        },
      },
      Cuenta: {
        type: 'object',
        properties: { id: { type: 'integer', example: 1 }, ...camposCuenta },
      },
      CuentaNueva: {
        type: 'object',
        required: ['icono', 'nombre', 'valor'],
        properties: camposCuenta,
      },
      CuentaCambios: {
        type: 'object',
        minProperties: 1,
        properties: camposCuenta,
        example: { estado: 'pagada' },
      },
      Error: {
        type: 'object',
        properties: { error: { type: 'string' } },
      },
    },
  },
}
