import { ErrorHttp } from './errores.js'

const ESTADOS = ['pagada', 'sin-deuda', 'pendiente', 'no-pagado']
const VALOR_MAXIMO = 999_999_999_999

function texto(campo, largoMaximo) {
  return (valor) => {
    if (typeof valor !== 'string' || !valor.trim()) {
      throw new ErrorHttp(400, `"${campo}" es obligatorio y debe ser texto`)
    }
    if (valor.trim().length > largoMaximo) {
      throw new ErrorHttp(400, `"${campo}" admite hasta ${largoMaximo} caracteres`)
    }
    return valor.trim()
  }
}

const CAMPOS = {
  icono: texto('icono', 50),
  nombre: texto('nombre', 100),
  valor(valor) {
    if (!Number.isInteger(valor) || valor < 0 || valor > VALOR_MAXIMO) {
      throw new ErrorHttp(400, '"valor" debe ser un número entero, sin negativos')
    }
    return valor
  },
  estado(valor) {
    if (valor !== null && !ESTADOS.includes(valor)) {
      throw new ErrorHttp(400, `"estado" debe ser null o uno de: ${ESTADOS.join(', ')}`)
    }
    return valor
  },
}

export function validarMesId(id) {
  if (typeof id !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(id)) {
    throw new ErrorHttp(400, '"id" debe tener el formato AAAA-MM, por ejemplo "2027-01"')
  }
  return id
}

export function validarCuentaNueva(datos) {
  return {
    icono: CAMPOS.icono(datos?.icono),
    nombre: CAMPOS.nombre(datos?.nombre),
    valor: CAMPOS.valor(datos?.valor),
    estado: CAMPOS.estado(datos?.estado ?? null),
  }
}

// Al editar se puede enviar solo lo que cambia
export function validarCambios(datos) {
  const cambios = {}
  for (const [campo, validar] of Object.entries(CAMPOS)) {
    if (datos?.[campo] !== undefined) cambios[campo] = validar(datos[campo])
  }
  if (Object.keys(cambios).length === 0) {
    throw new ErrorHttp(400, 'Envía al menos uno: icono, nombre, valor o estado')
  }
  return cambios
}
