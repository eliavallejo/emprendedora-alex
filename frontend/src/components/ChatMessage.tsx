import { User, BookOpen, CheckCircle, Lightbulb, Cpu } from 'lucide-react'
import type { Mensaje } from '../types'
import SourceCard from './SourceCard'
import AlexAvatar from './AlexAvatar'

interface ChatMessageProps {
  mensaje: Mensaje
}

export default function ChatMessage({ mensaje }: ChatMessageProps) {
  const esUsuario = mensaje.tipo === 'usuario'

  // Función para formatear el contenido de manera visual
  const formatContent = (content: string) => {
    // Procesar el contenido para formatos básicos
    let processedContent = content
      .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-gray-900">$1</strong>')
      .replace(/\*(.*?)\*/g, '<em class="italic text-gray-700">$1</em>')
    
    // Dividir y procesar líneas
    const lines = processedContent.split('\n')
    const elements: JSX.Element[] = []
    
    lines.forEach((line: string, index: number) => {
      const trimmedLine = line.trim()
      
      // Líneas vacías
      if (!trimmedLine) {
        elements.push(<div key={`empty-${index}`} className="h-2" />)
        return
      }
      
      // Listas con guiones o asteriscos
      if (/^[-*•]\s+/.test(trimmedLine)) {
        const itemText = trimmedLine.replace(/^[-*•]\s+/, '')
        elements.push(
          <div key={`list-${index}`} className="flex items-start gap-2 py-1">
            <CheckCircle className="w-4 h-4 text-brand-500 flex-shrink-0 mt-0.5" />
            <span className="text-sm text-gray-700" dangerouslySetInnerHTML={{ __html: itemText }} />
          </div>
        )
        return
      }
      
      // Números de lista
      const numMatch = /^\d+\.\s+/.exec(trimmedLine)
      if (numMatch) {
        const itemText = trimmedLine.replace(/^\d+\.\s+/, '')
        elements.push(
          <div key={`num-${index}`} className="flex items-start gap-2 py-1">
            <div className="w-5 h-5 rounded-full bg-brand-100 text-brand-600 text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
              {numMatch[0].replace('.', '')}
            </div>
            <span className="text-sm text-gray-700" dangerouslySetInnerHTML={{ __html: itemText }} />
          </div>
        )
        return
      }
      
      // Títulos o secciones (criterios más estrictos)
      if (trimmedLine.endsWith(':') && trimmedLine.length > 8) {
        elements.push(
          <div key={`title-${index}`} className="font-semibold text-gray-900 text-sm mt-3 mb-1 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-brand-500" />
            <span dangerouslySetInnerHTML={{ __html: trimmedLine }} />
          </div>
        )
        return
      }
      
      // Texto normal
      elements.push(
        <p 
          key={`text-${index}`} 
          className="text-sm leading-relaxed text-gray-700"
          dangerouslySetInnerHTML={{ __html: trimmedLine }}
        />
      )
    })
    
    return elements
  }

  if (mensaje.cargando) {
    return (
      <div className="flex gap-3 items-start">
        <div className="flex-shrink-0">
          <AlexAvatar size="md" />
        </div>
        <div className="bg-white border border-gray-200 rounded px-4 py-3">
          <div className="flex gap-1 items-center h-5">
            <span className="w-2 h-2 bg-brand-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
            <span className="w-2 h-2 bg-brand-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
            <span className="w-2 h-2 bg-brand-500 rounded-full animate-bounce" />
          </div>
        </div>
      </div>
    )
  }

  if (esUsuario) {
    return (
      <div className="flex gap-3 items-start justify-end">
        <div className="bg-brand-500 text-white rounded px-4 py-3 max-w-[80%]">
          <p className="text-sm leading-relaxed">{mensaje.contenido}</p>
        </div>
        <div className="flex-shrink-0 w-8 h-8 rounded bg-gray-200 flex items-center justify-center">
          <User className="w-4 h-4 text-gray-600" />
        </div>
      </div>
    )
  }

  return (
    <div className="flex gap-3 items-start">
      <div className="flex-shrink-0">
        <AlexAvatar size="md" />
      </div>
      <div className="flex-1 min-w-0 space-y-3">
        <div className="bg-white border border-gray-200 rounded px-4 py-3 max-w-[90%]">
          <div className="text-sm leading-relaxed text-gray-800">
            {formatContent(mensaje.contenido)}
          </div>
        </div>

        {(mensaje.fuentes && mensaje.fuentes.length > 0) || mensaje.modeloUsado ? (
          <div className="max-w-[90%] space-y-3">
            {mensaje.modeloUsado && (
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <Cpu className="w-3 h-3" />
                <span>Modelo: {mensaje.modeloUsado}</span>
              </div>
            )}
            
            {mensaje.fuentes && mensaje.fuentes.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <BookOpen className="w-3.5 h-3.5 text-gray-400" />
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Fuentes consultadas ({mensaje.fuentes.length})
                  </span>
                </div>
                <div className="space-y-2">
                  {mensaje.fuentes.map((fuente, i) => (
                    <SourceCard key={fuente.url} fuente={fuente} index={i + 1} />
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  )
}
