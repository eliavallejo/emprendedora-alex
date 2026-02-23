import { useState, useEffect } from 'react'

type Theme = 'light' | 'dark'

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    // Verificar si hay un tema guardado en localStorage
    const savedTheme = localStorage.getItem('theme') as Theme | null
    if (savedTheme) {
      return savedTheme
    }
    
    // Si no hay tema guardado, verificar preferencia del sistema
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark'
    }
    
    return 'light'
  })

  useEffect(() => {
    // Aplicar tema al documento
    const root = document.documentElement
    const body = document.body
    
    if (theme === 'dark') {
      root.classList.add('dark')
      body.classList.add('dark-mode')
      // Forzar aplicación de estilos
      root.style.setProperty('color-scheme', 'dark')
    } else {
      root.classList.remove('dark')
      body.classList.remove('dark-mode')
      root.style.setProperty('color-scheme', 'light')
    }
    
    // Guardar preferencia en localStorage
    localStorage.setItem('theme', theme)
    
    // Forzar repintado
    requestAnimationFrame(() => {
      document.body.style.display = 'none'
      document.body.offsetHeight // Trigger reflow
      document.body.style.display = ''
    })
  }, [theme])

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light')
  }

  return { theme, toggleTheme }
}
