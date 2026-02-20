import { useState, useRef, useEffect } from 'react'
import { Send, Lightbulb, Rocket } from 'lucide-react'
import type { Mensaje, PreguntaRequest, RespuestaResponse } from './types'
import ChatMessage from './components/ChatMessage'
import AlexAvatar from './components/AlexAvatar'
import Alex3D from './components/Alex3D'

const PREGUNTAS_SUGERIDAS = [
  '¿Qué pasos debo seguir para montar una cafetería?',
  '¿Cómo puedo conseguir financiación para mi startup?',
  '¿Qué forma jurídica me conviene más: autónomo o SL?',
  '¿Cómo valido mi idea de negocio antes de invertir?',
]

const CATEGORIAS = [
  { value: '', label: 'Todas las categorías' },
  { value: 'crear-empresa', label: 'Crear Empresa' },
  { value: 'financiacion', label: 'Financiación' },
  { value: 'fiscal-legal', label: 'Fiscal y Legal' },
  { value: 'marketing-ventas', label: 'Marketing y Ventas' },
  { value: 'gestion', label: 'Gestión' },
  { value: 'ideas-de-negocio', label: 'Ideas de Negocio' },
  { value: 'casos-de-exito', label: 'Casos de Éxito' },
  { value: 'franquicias', label: 'Franquicias' },
  { value: 'innovacion', label: 'Innovación' },
  { value: 'plan-de-negocio', label: 'Plan de Negocio' },
]

function generarId() {
  return Math.random().toString(36).slice(2, 9)
}

export default function App() {
  const [mensajes, setMensajes] = useState<Mensaje[]>([])
  const [input, setInput] = useState('')
  const [categoria, setCategoria] = useState('')
  const [cargando, setCargando] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [mensajes])

  async function enviarPregunta(pregunta: string) {
    if (!pregunta.trim() || cargando) return

    const msgUsuario: Mensaje = {
      id: generarId(),
      tipo: 'usuario',
      contenido: pregunta.trim(),
      timestamp: new Date(),
    }

    const msgCargando: Mensaje = {
      id: generarId(),
      tipo: 'asistente',
      contenido: '',
      timestamp: new Date(),
      cargando: true,
    }

    setMensajes(prev => [...prev, msgUsuario, msgCargando])
    setInput('')
    setCargando(true)

    try {
      const body: PreguntaRequest = { pregunta: pregunta.trim() }
      if (categoria) body.categoria = categoria

      let res: Response
      try {
        res = await fetch('/ask', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
      } catch {
        throw new Error('No se pudo conectar con el servidor. Asegúrate de que el backend está en marcha.')
      }

      const text = await res.text()
      if (!text) {
        throw new Error('El servidor no devolvió ninguna respuesta. Verifica que el backend está funcionando correctamente.')
      }

      let data: RespuestaResponse
      try {
        data = JSON.parse(text)
      } catch {
        throw new Error('Respuesta inválida del servidor.')
      }

      if (!res.ok) {
        throw new Error(data && typeof data === 'object' && 'detail' in data ? String(data.detail) : 'Error del servidor')
      }

      const msgRespuesta: Mensaje = {
        id: generarId(),
        tipo: 'asistente',
        contenido: data.respuesta,
        fuentes: data.fuentes,
        timestamp: new Date(),
        modeloUsado: data.modelo_usado,
      }

      setMensajes(prev => [...prev.slice(0, -1), msgRespuesta])
    } catch (err) {
      const msgError: Mensaje = {
        id: generarId(),
        tipo: 'asistente',
        contenido: `Lo siento, ha ocurrido un error: ${err instanceof Error ? err.message : 'Error desconocido'}. Asegúrate de que el backend está en marcha.`,
        timestamp: new Date(),
      }
      setMensajes(prev => [...prev.slice(0, -1), msgError])
    } finally {
      setCargando(false)
      inputRef.current?.focus()
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      enviarPregunta(input)
    }
  }

  const hayMensajes = mensajes.length > 0

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Barra roja superior */}
      <div className="h-1 bg-brand-500 flex-shrink-0" />

      {/* Header */}
      <header className="flex-shrink-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3 shadow-sm">
        <a href="/" onClick={(e) => { e.preventDefault(); window.location.reload(); }} className="flex items-center gap-2 group cursor-pointer">
          <div className="w-8 h-8 rounded bg-brand-500 flex items-center justify-center group-hover:bg-brand-600 transition-colors">
            <Rocket className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-gray-900 text-lg tracking-tight leading-none" style={{fontFamily: 'Georgia, serif'}}>
            emprendedores<span className="text-brand-500">.es</span>
          </span>
        </a>
        <div className="w-px h-6 bg-gray-200 mx-1" />
        <div className="flex items-center gap-2">
          <AlexAvatar size="sm" />
          <div>
            <h1 className="text-sm font-semibold text-gray-800">Consultora Virtual</h1>
            <p className="text-xs text-gray-400">Alex</p>
          </div>
        </div>
        <div className="ml-auto">
          <select
            value={categoria}
            onChange={e => setCategoria(e.target.value)}
            className="text-xs border border-gray-200 rounded px-3 py-1.5 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            {CATEGORIAS.map(c => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>
      </header>

      {/* Chat area */}
      <main className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-3xl mx-auto space-y-6">
          {!hayMensajes && (
            <div className="text-center py-12">
              <Alex3D />
              <div className="space-y-3 mb-8">
                <h2 className="text-2xl font-bold text-gray-900 text-center leading-tight">
                  ¡Hola! Soy Alex<br />tu 'bestie' de emprendimiento
                </h2>
                <p className="text-gray-500 text-sm max-w-lg mx-auto leading-relaxed">
                  Estoy aquí para ayudarte con todo lo que necesites. <strong>Podemos bucear en el contenido de <a href="https://emprendedores.es/" target="_blank" rel="noopener noreferrer" className="text-brand-500 hover:text-brand-600 underline">Emprendedores.es</a> para responder a tus primeras preguntas</strong> sobre cómo crear tu empresa, conseguir financiación, aspectos legales, marketing y mucho más. <span className="text-brand-500 font-bold text-base">¿Probamos?</span>
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto">
                {PREGUNTAS_SUGERIDAS.map(p => (
                  <button
                    key={p}
                    onClick={() => enviarPregunta(p)}
                    className="flex items-start gap-2 text-left p-3 bg-white border border-gray-200 rounded hover:border-brand-500 hover:bg-brand-50 transition-colors group"
                  >
                    <Lightbulb className="w-4 h-4 text-brand-500 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-gray-700 group-hover:text-gray-900">{p}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {mensajes.map(msg => (
            <ChatMessage key={msg.id} mensaje={msg} />
          ))}
          <div ref={bottomRef} />
        </div>
      </main>

      {/* Input */}
      <footer className="flex-shrink-0 bg-white border-t border-gray-200 px-4 py-3">
        <div className="max-w-3xl mx-auto flex gap-3 items-end">
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Escribe tu pregunta sobre emprendimiento..."
            rows={1}
            disabled={cargando}
            className="flex-1 resize-none rounded border border-gray-200 px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent disabled:opacity-50 max-h-32 overflow-y-auto"
            style={{ minHeight: '44px' }}
          />
          <button
            onClick={() => enviarPregunta(input)}
            disabled={!input.trim() || cargando}
            className="flex-shrink-0 w-11 h-11 rounded bg-brand-500 hover:bg-brand-600 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
          >
            <Send className="w-4 h-4 text-white" />
          </button>
        </div>
        <p className="text-center text-xs text-gray-400 mt-2">
          Las respuestas se generan a partir de artículos de{' '}
          <a
            href="https://emprendedores.es"
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-500 hover:text-brand-600 font-medium hover:underline"
          >
            Emprendedores.es
          </a>
        </p>
      </footer>
    </div>
  )
}
