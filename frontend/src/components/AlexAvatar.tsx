interface AlexAvatarProps {
  readonly size?: 'sm' | 'md' | 'lg'
}

export default function AlexAvatar({ size = 'md' }: AlexAvatarProps) {
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8', 
    lg: 'w-12 h-12'
  }

  return (
    <div className={`${sizeClasses[size]} rounded-full overflow-hidden border-2 border-brand-500 shadow-sm bg-white`}>
      <img 
        src="/images/alex-avatar.png"
        alt="Alex - Asistente Virtual"
        className="w-full h-full object-cover"
      />
    </div>
  )
}
