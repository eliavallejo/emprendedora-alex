export interface Fuente {
  titulo: string
  url: string
  fecha: string
  categoria: string
  relevancia: number
}

export interface Mensaje {
  id: string
  tipo: 'usuario' | 'asistente'
  contenido: string
  fuentes?: Fuente[]
  timestamp: Date
  cargando?: boolean
  modeloUsado?: string
}

export interface PreguntaRequest {
  pregunta: string
  categoria?: string
}

export interface RespuestaResponse {
  respuesta: string
  fuentes: Fuente[]
  chunks_usados: number
  tokens_usados?: number
  modelo_usado: string
}
