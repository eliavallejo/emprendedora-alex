import { useState } from 'react'

export default function Alex3D() {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <div className="flex justify-center mb-8">
      {/* Avatar principal con animaciones mejoradas */}
      <button 
        className="relative w-48 h-48 border-0 bg-transparent p-0 cursor-pointer"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            setIsHovered(!isHovered)
          }
        }}
        aria-label="Alex - Asistente Virtual interactivo"
      >
        {/* Anillo exterior animado más grande */}
        <div className={`absolute inset-0 rounded-full bg-gradient-to-r from-brand-400 via-brand-500 to-brand-600 opacity-20 transition-all duration-700 ${isHovered ? 'scale-110 opacity-30' : 'scale-100'} animate-pulse`} />
        
        {/* Segundo anillo con efecto de pulso */}
        <div className={`absolute inset-4 rounded-full bg-gradient-to-br from-brand-300 to-brand-500 opacity-30 transition-all duration-500 ${isHovered ? 'scale-105' : 'scale-100'}`} />
        
        {/* Tercer anillo adicional para más profundidad */}
        <div className={`absolute inset-8 rounded-full bg-gradient-to-tr from-blue-300 to-brand-400 opacity-20 transition-all duration-600 ${isHovered ? 'scale-102' : 'scale-100'}`} />
        
        {/* Contenedor principal del avatar */}
        <div className={`relative w-full h-full rounded-full bg-gradient-to-br from-brand-400 to-brand-600 shadow-2xl flex items-center justify-center transform transition-all duration-500 ${isHovered ? 'scale-105' : 'scale-100'} overflow-hidden`}>
          {/* Efecto de brillo dinámico */}
          <div className={`absolute inset-0 bg-gradient-to-tr from-transparent via-white to-transparent opacity-0 transition-opacity duration-700 ${isHovered ? 'opacity-20' : ''}`} />
          
          {/* Avatar con imagen real */}
          <img 
            src="/images/alex-avatar.png"
            alt="Alex - Asistente Virtual"
            className={`w-full h-full object-cover transition-transform duration-500 ${isHovered ? 'scale-110' : 'scale-100'}`}
          />
          
          {/* Efecto de partículas flotantes más visibles */}
          {isHovered && (
            <>
              <div className="absolute top-4 left-4 w-3 h-3 bg-yellow-300 rounded-full animate-ping" />
              <div className="absolute top-8 right-6 w-2 h-2 bg-blue-300 rounded-full animate-ping animation-delay-200" />
              <div className="absolute bottom-6 left-6 w-2 h-2 bg-pink-300 rounded-full animate-ping animation-delay-400" />
              <div className="absolute top-1/2 right-4 w-2.5 h-2.5 bg-purple-300 rounded-full animate-ping animation-delay-600" />
            </>
          )}
        </div>
        
        {/* Indicador flotante mejorado y más grande */}
        <div className={`absolute -bottom-2 -right-2 w-12 h-12 bg-gradient-to-br from-brand-500 to-brand-600 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 border-3 border-white ${isHovered ? 'scale-110' : 'scale-100'}`}>
          <span className={`text-white text-sm font-bold transition-transform duration-300 ${isHovered ? 'scale-125' : 'scale-100'}`}>✨</span>
        </div>
        
        {/* Efecto de sombra dinámica más grande */}
        <div className={`absolute -bottom-6 left-1/2 transform -translate-x-1/2 w-32 h-6 bg-black opacity-20 rounded-full blur-lg transition-all duration-500 ${isHovered ? 'scale-125 opacity-30' : 'scale-100 opacity-20'}`} />
      </button>
      
      {/* Texto flotante más prominente */}
      {isHovered && (
        <div className="absolute -bottom-12 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
          <span className="text-sm font-medium text-brand-600 animate-fade-in">
            ¡Hola! Soy Alex 😊
          </span>
        </div>
      )}
    </div>
  )
}
