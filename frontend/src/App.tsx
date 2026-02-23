import { useState, useRef, useEffect } from 'react'
import { Send, Lightbulb, Rocket, Menu } from 'lucide-react'
import type { Mensaje, PreguntaRequest, RespuestaResponse } from './types'
import ChatMessage from './components/ChatMessage'
import AlexAvatar from './components/AlexAvatar'
import Alex3D from './components/Alex3D'
import CategorySidebar from './components/CategorySidebar'
import ThemeToggle from './components/ThemeToggle'
import { useTheme } from './hooks/useTheme'

const TODAS_LAS_PREGUNTAS = [
  '¿Qué pasos debo seguir para montar una cafetería?',
  '¿Cómo puedo conseguir financiación para mi startup?',
  '¿Qué forma jurídica me conviene más: autónomo o SL?',
  '¿Cómo valido mi idea de negocio antes de invertir?',
  '¿Qué necesito para crear una tienda online?',
  '¿Cómo elaboro un plan de negocio sólido?',
  '¿Dónde puedo encontrar inversión para mi proyecto?',
  '¿Qué impuestos debe pagar un autónomo?',
  '¿Cómo hago marketing digital para mi negocio?',
  '¿Qué es un MVP y por qué es importante?',
  '¿Cómo protejo mi idea de negocio con patentes?',
  '¿Qué habilidades necesita un emprendedor exitoso?',
  '¿Cómo calculo los precios de mis productos?',
  '¿Qué redes sociales son mejores para mi negocio?',
  '¿Cómo gestiono el cash flow de mi empresa?',
  '¿Qué es el lean startup methodology?',
  '¿Cómo contratar a mis primeros empleados?',
  '¿Qué necesito para exportar mis productos?',
  '¿Cómo analizo a mi competencia?',
  '¿Qué es un business model canvas?',
  '¿Cómo obtengo un préstamo bancario para mi negocio?',
  '¿Qué legalidad necesito para vender online?',
  '¿Cómo mido el éxito de mi negocio?',
  '¿Qué es el crowdfunding y cómo funciona?',
  '¿Cómo creo una marca personal fuerte?',
  '¿Qué necesito para montar un restaurante?',
  '¿Cómo hago SEO para mi web?',
  '¿Qué es el pitch elevator y cómo hacerlo?',
  '¿Cómo gestiono el tiempo como emprendedor?',
  '¿Qué necesito para franchising mi negocio?'
]

function generarId() {
  return Math.random().toString(36).slice(2, 9)
}

export default function App() {
  const [mensajes, setMensajes] = useState<Mensaje[]>([])
  const [input, setInput] = useState('')
  const [cargando, setCargando] = useState(false)
  const [preguntasAleatorias, setPreguntasAleatorias] = useState<string[]>([])
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const { theme, toggleTheme } = useTheme()
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [mensajes])

  useEffect(() => {
    const seleccionarPreguntasAleatorias = () => {
      const preguntasMezcladas = [...TODAS_LAS_PREGUNTAS].sort(() => Math.random() - 0.5)
      return preguntasMezcladas.slice(0, 4)
    }
    setPreguntasAleatorias(seleccionarPreguntasAleatorias())
  }, [])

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

  const handleQuestionFromSidebar = (question: string) => {
    setInput(question)
    setTimeout(() => {
      enviarPregunta(question)
    }, 100)
  }

  const hayMensajes = mensajes.length > 0

  return (
    <div className="flex flex-col h-screen relative overflow-hidden">
      {/* Fondo con gradiente dinámico */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-50 via-white to-blue-50 dark:from-darkbg dark:via-gray-900 dark:to-blue-900 opacity-80" />
      
      {/* Efectos de partículas de fondo */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-32 h-32 bg-brand-200 dark:bg-brand-800 rounded-full opacity-10 animate-pulse" />
        <div className="absolute top-40 right-20 w-24 h-24 bg-blue-200 dark:bg-blue-800 rounded-full opacity-10 animate-pulse animation-delay-1000" />
        <div className="absolute bottom-32 left-1/4 w-20 h-20 bg-purple-200 dark:bg-purple-800 rounded-full opacity-10 animate-pulse animation-delay-2000" />
        <div className="absolute bottom-20 right-1/3 w-28 h-28 bg-indigo-200 dark:bg-indigo-800 rounded-full opacity-10 animate-pulse animation-delay-3000" />
      </div>
      
      {/* Contenido principal */}
      <div className="relative z-10 flex flex-col h-screen">
        {/* Barra roja superior */}
        <div className="h-1 bg-brand-500 flex-shrink-0" />

      {/* Header */}
      <header className="flex-shrink-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3 flex items-center gap-3 shadow-sm">
        <a href="/" onClick={(e) => { e.preventDefault(); window.location.reload(); }} className="flex items-center gap-2 group cursor-pointer">
          <div className="w-8 h-8 rounded bg-brand-500 flex items-center justify-center group-hover:bg-brand-600 transition-colors">
            <Rocket className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-gray-900 dark:text-gray-100 text-lg tracking-tight leading-none" style={{fontFamily: 'Georgia, serif'}}>
            emprendedores<span className="text-brand-500">.es</span>
          </span>
        </a>
        <div className="w-px h-6 bg-gray-200 dark:bg-gray-600 mx-1" />
        <div className="flex items-center gap-2">
          <AlexAvatar size="sm" />
          <div>
            <h1 className="text-sm font-semibold text-gray-800 dark:text-gray-200">Consultora Virtual</h1>
            <p className="text-xs text-gray-400 dark:text-gray-500">Alex</p>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="flex items-center gap-2 text-xs border border-gray-200 dark:border-gray-600 rounded px-3 py-1.5 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-brand-50 dark:hover:bg-brand-900 hover:border-brand-500 dark:hover:border-brand-400 hover:text-brand-600 dark:hover:text-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all duration-200"
          >
            <Menu className="w-3 h-3" />
            Explorar categorías
          </button>
        </div>
      </header>

      {/* Chat area */}
      <main className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-3xl mx-auto space-y-6">
          {!hayMensajes && (
            <div className="text-center py-12">
              <Alex3D />
              <div className="space-y-3 mb-8">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 text-center leading-tight">
                  ¡Hola! Soy Alex<br />tu 'bestie' de emprendimiento
                </h2>
                <p className="text-gray-500 dark:text-gray-400 text-sm max-w-lg mx-auto leading-relaxed">
                  Estoy aquí para ayudarte con todo lo que necesites. <strong>Podemos bucear en el contenido de <a href="https://emprendedores.es/" target="_blank" rel="noopener noreferrer" className="text-brand-500 hover:text-brand-600 underline">Emprendedores.es</a> para responder a tus primeras preguntas</strong> sobre cómo crear tu empresa, conseguir financiación, aspectos legales, marketing y mucho más. <span className="text-brand-500 font-bold text-base">¿Probamos?</span>
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto">
                {preguntasAleatorias.map((p: string, index: number) => (
                  <button
                    key={p}
                    onClick={() => enviarPregunta(p)}
                    className={`flex items-start gap-2 text-left p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg hover:border-brand-500 hover:bg-gradient-to-r hover:from-brand-50 hover:to-blue-50 dark:hover:from-brand-900 dark:hover:to-blue-900 transition-all duration-300 group hover:shadow-lg hover:scale-105 hover:-translate-y-1 animate-slide-up`}
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="relative">
                      <Lightbulb className="w-4 h-4 text-brand-500 flex-shrink-0 mt-0.5 transition-transform duration-300 group-hover:scale-110 group-hover:text-brand-600" />
                      <div className="absolute inset-0 bg-brand-500 rounded-full opacity-0 group-hover:animate-ping" />
                    </div>
                    <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-gray-100 transition-colors duration-300 font-medium">{p}</span>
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
      <footer className="flex-shrink-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-4 py-3">
        <div className="max-w-3xl mx-auto flex gap-3 items-end">
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Escribe tu pregunta sobre emprendimiento..."
            rows={1}
            disabled={cargando}
            className="flex-1 resize-none rounded border border-gray-200 dark:border-gray-600 px-4 py-3 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent disabled:opacity-50 max-h-32 overflow-y-auto"
            style={{ minHeight: '44px' }}
          />
          <button
            onClick={() => enviarPregunta(input)}
            disabled={!input.trim() || cargando}
            className="flex-shrink-0 w-11 h-11 rounded-lg bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-lg hover:-translate-y-0.5 group relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover:opacity-20 transition-opacity duration-300 transform -skew-x-12 -translate-x-full group-hover:translate-x-full" />
            <Send className="w-4 h-4 text-white transition-transform duration-300 group-hover:scale-110" />
          </button>
        </div>
        <p className="text-center text-xs text-gray-400 dark:text-gray-500 mt-2">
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
      
      {/* Sidebar de categorías */}
      <CategorySidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onSelectQuestion={handleQuestionFromSidebar}
      />
    </div>
  )
}
