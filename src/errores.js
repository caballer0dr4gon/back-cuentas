// Error con el código HTTP que debe recibir el cliente
export class ErrorHttp extends Error {
  constructor(status, mensaje) {
    super(mensaje)
    this.status = status
  }
}
