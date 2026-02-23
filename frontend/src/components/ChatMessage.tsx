import { User, BookOpen, CheckCircle, Lightbulb, Cpu } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { Mensaje } from '../types'
import SourceCard from './SourceCard'
import AlexAvatar from './AlexAvatar'

// Helper function to provide replaceAll functionality while maintaining TypeScript compatibility
const replaceAll = (str: string, search: string | RegExp, replacement: string): string => {
  if (typeof search === 'string') {
    return str.split(search).join(replacement)
  }
  return str.replace(search, replacement)
}

interface ChatMessageProps {
  readonly mensaje: Mensaje
}

export default function ChatMessage({ mensaje }: ChatMessageProps) {
  const [isVisible, setIsVisible] = useState(false)
  const esUsuario = mensaje.tipo === 'usuario'

  useEffect(() => {
    // Pequeño delay para que la animación sea visible
    const timer = setTimeout(() => setIsVisible(true), 50)
    return () => clearTimeout(timer)
  }, [])

  // Función para formatear el contenido de manera visual
  const formatContent = (content: string) => {
    // Procesar el contenido para formatos básicos
    let processedContent = content
    processedContent = replaceAll(processedContent, /\*\*(.*?)\*\*/g, '<strong class="font-semibold text-gray-900">$1</strong>')
    processedContent = replaceAll(processedContent, /\*(.*?)\*/g, '<em class="italic text-gray-700">$1</em>')
    
    // Eliminar TODAS las referencias a fuentes del contenido principal
    // Busca patrones comunes de listas de fuentes y los elimina
    processedContent = replaceAll(processedContent, /\n?\s*Fuentes consultadas:?\s*\n[\s\S]*?(?=\n\n|\n[A-Z]|\n$)/gi, '')
    processedContent = replaceAll(processedContent, /\n?\s*FUENTES:?\s*\n[\s\S]*?(?=\n\n|\n[A-Z]|\n$)/gi, '')
    processedContent = replaceAll(processedContent, /\n?\s*Sources:?\s*\n[\s\S]*?(?=\n\n|\n[A-Z]|\n$)/gi, '')
    processedContent = replaceAll(processedContent, /\n?\s*Referencias:?\s*\n[\s\S]*?(?=\n\n|\n[A-Z]|\n$)/gi, '')
    processedContent = replaceAll(processedContent, /\n?\s*Bibliografía:?\s*\n[\s\S]*?(?=\n\n|\n[A-Z]|\n$)/gi, '')
    processedContent = replaceAll(processedContent, /\n?\s*\d+\.\s*https?:\/\/[^\s]+[\s\S]*?(?=\n\n|\n[A-Z]|\n$)/gi, '')
    processedContent = replaceAll(processedContent, /\n?\s*•\s*https?:\/\/[^\s]+[\s\S]*?(?=\n\n|\n[A-Z]|\n$)/gi, '')
    processedContent = replaceAll(processedContent, /\n?\s*-\s*https?:\/\/[^\s]+[\s\S]*?(?=\n\n|\n[A-Z]|\n$)/gi, '')
    // Eliminar líneas individuales que parecen fuentes
    processedContent = replaceAll(processedContent, /^\s*\d+\.\s*https?:\/\/[^\s]*$/gm, '')
    processedContent = replaceAll(processedContent, /^\s*•\s*https?:\/\/[^\s]*$/gm, '')
    processedContent = replaceAll(processedContent, /^\s*-\s*https?:\/\/[^\s]*$/gm, '')
    // Eliminar menciones de fuentes en el texto
    processedContent = replaceAll(processedContent, /\[Fuente\s*\d+\][^\n]*/gi, '')
    processedContent = replaceAll(processedContent, /\[Source\s*\d+\][^\n]*/gi, '')
    processedContent = replaceAll(processedContent, /\[Fuente\s*\d+\]/gi, '')
    processedContent = replaceAll(processedContent, /\[Source\s*\d+\]/gi, '')
    // Eliminar frases sobre fuentes
    processedContent = replaceAll(processedContent, /Según la fuente\s*\d+[:.,]?\s*/gi, '')
    processedContent = replaceAll(processedContent, /De acuerdo con\s*\d+[:.,]?\s*/gi, '')
    processedContent = replaceAll(processedContent, /Fuente\s*\d+[:.,]?\s*/gi, '')
    // Limpiar líneas vacías múltiples
    processedContent = replaceAll(processedContent, /\n\s*\n\s*\n/g, '\n\n')
    processedContent = replaceAll(processedContent, /^(?:\s+|\s+$)/g, '')
    
    // Dividir y procesar líneas
    const lines = processedContent.split('\n')
    const elements: JSX.Element[] = []
    let elementCounter = 0
    
    // Primero, contar cuántos elementos numerados hay
    const numberedItems = lines.filter(line => /^\d+\.\s+/.test(line.trim()))
    const hasOnlyOneNumberedItem = numberedItems.length === 1
    
    lines.forEach((line: string) => {
      const trimmedLine = line.trim()
      
      // Líneas vacías
      if (!trimmedLine) {
        elements.push(<div key={`empty-${elementCounter++}`} className="h-2" />)
        return
      }
      
      // Listas con guiones o asteriscos
      if (/^[-*•]\s+/.test(trimmedLine)) {
        const itemText = trimmedLine.replace(/^[-*•]\s+/, '')
        elements.push(
          <div key={`list-${elementCounter++}`} className="flex items-start gap-2 py-1">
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
        
        // Si solo hay un elemento numerado, tratarlo como texto normal
        if (hasOnlyOneNumberedItem) {
          elements.push(
            <p 
              key={`single-item-${elementCounter++}`}
              className="text-sm leading-relaxed text-gray-700"
              dangerouslySetInnerHTML={{ __html: itemText }}
            />
          )
        } else {
          // Si hay múltiples elementos, mostrar la numeración
          elements.push(
            <div key={`num-${elementCounter++}`} className="flex items-start gap-2 py-1">
              <div className="w-5 h-5 rounded-full bg-brand-100 text-brand-600 text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                {numMatch[0].replace('.', '')}
              </div>
              <span className="text-sm text-gray-700" dangerouslySetInnerHTML={{ __html: itemText }} />
            </div>
          )
        }
        return
      }
      
      // Títulos o secciones (criterios más estrictos)
      if (trimmedLine.endsWith(':') && trimmedLine.length > 8) {
        elements.push(
          <div key={`title-${elementCounter++}`} className="font-semibold text-gray-900 text-sm mt-3 mb-1 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-brand-500" />
            <span dangerouslySetInnerHTML={{ __html: trimmedLine }} />
          </div>
        )
        return
      }
      
      // Texto normal
      elements.push(
        <p 
          key={`text-${elementCounter++}`}
          className="text-sm leading-relaxed text-gray-700"
          dangerouslySetInnerHTML={{ __html: trimmedLine }}
        />
      )
    })
    
    return elements
  }

  if (mensaje.cargando) {
    return (
      <div className={`flex gap-3 items-start transition-all duration-500 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}>
        <div className="flex-shrink-0">
          <AlexAvatar size="md" />
        </div>
        <div className="bg-white border border-gray-200 rounded-lg px-4 py-3 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex gap-1 items-center">
              <span className="w-2 h-2 bg-gradient-to-r from-brand-400 to-brand-600 rounded-full animate-bounce [animation-delay:-0.3s] shadow-sm" />
              <span className="w-2 h-2 bg-gradient-to-r from-brand-400 to-brand-600 rounded-full animate-bounce [animation-delay:-0.15s] shadow-sm" />
              <span className="w-2 h-2 bg-gradient-to-r from-brand-400 to-brand-600 rounded-full animate-bounce shadow-sm" />
            </div>
            <span className="text-xs text-gray-500 font-medium animate-pulse">Escribiendo...</span>
          </div>
          
          {/* Líneas de placeholder animadas */}
          <div className="mt-2 space-y-1">
            <div className="h-2 bg-gray-200 rounded animate-pulse" style={{ width: '80%' }} />
            <div className="h-2 bg-gray-200 rounded animate-pulse animation-delay-200" style={{ width: '60%' }} />
            <div className="h-2 bg-gray-200 rounded animate-pulse animation-delay-400" style={{ width: '90%' }} />
          </div>
        </div>
      </div>
    )
  }

  if (esUsuario) {
    return (
      <div className={`flex gap-3 items-start justify-end transition-all duration-500 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}>
        <div className="bg-brand-500 text-white rounded px-4 py-3 max-w-[80%] shadow-sm hover:shadow-md transition-shadow duration-300">
          <p className="text-sm leading-relaxed">{mensaje.contenido}</p>
        </div>
        <div className="flex-shrink-0 w-8 h-8 rounded bg-gray-200 flex items-center justify-center">
          <User className="w-4 h-4 text-gray-600" />
        </div>
      </div>
    )
  }

  return (
    <div className={`flex gap-3 items-start transition-all duration-500 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}>
      <div className="flex-shrink-0">
        <AlexAvatar size="md" />
      </div>
      <div className="flex-1 min-w-0 space-y-3">
        <div className="bg-white border border-gray-200 rounded px-4 py-3 max-w-[90%] shadow-sm hover:shadow-md transition-all duration-300 hover:border-brand-200">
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
