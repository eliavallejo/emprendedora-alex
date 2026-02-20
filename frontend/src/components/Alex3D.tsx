export default function Alex3D() {
  return (
    <div className="flex justify-center mb-8">
      {/* Avatar principal */}
      <div className="relative w-32 h-32">
        <div className="w-full h-full rounded-full bg-gradient-to-br from-brand-400 to-brand-600 shadow-2xl flex items-center justify-center transform transition-transform duration-300 hover:scale-105 overflow-hidden">
          {/* Avatar con imagen real */}
          <img 
            src="/images/alex-avatar.png"
            alt="Alex - Asistente Virtual"
            className="w-full h-full object-cover"
          />
        </div>
        
        {/* Indicador flotante */}
        <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-brand-500 rounded-full flex items-center justify-center shadow-lg animate-pulse border-2 border-white">
          <span className="text-white text-xs font-bold">✨</span>
        </div>
      </div>
    </div>
  )
}
