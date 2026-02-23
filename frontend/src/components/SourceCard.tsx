import { ExternalLink, Calendar, Tag } from 'lucide-react'
import { useState, useEffect } from 'react'
import type { Fuente } from '../types'

const CATEGORIA_LABELS: Record<string, string> = {
  'crear-empresa': 'Crear Empresa',
  'financiacion': 'Financiación',
  'fiscal-legal': 'Fiscal y Legal',
  'marketing-ventas': 'Marketing y Ventas',
  'gestion': 'Gestión',
  'ideas-de-negocio': 'Ideas de Negocio',
  'casos-de-exito': 'Casos de Éxito',
  'franquicias': 'Franquicias',
  'innovacion': 'Innovación',
  'analisis-sectorial': 'Análisis Sectorial',
  'plan-de-negocio': 'Plan de Negocio',
  'sectores': 'Sectores',
  'actualidad': 'Actualidad',
  'guias': 'Guías',
  'formacion': 'Formación',
  'otros': 'Otros',
}

interface SourceCardProps {
  fuente: Fuente
  index: number
}

export default function SourceCard({ fuente, index }: SourceCardProps) {
  const relevanciaPercent = Math.round(fuente.relevancia * 100)
  const categoriaLabel = CATEGORIA_LABELS[fuente.categoria] ?? fuente.categoria
  const [isLinkValid, setIsLinkValid] = useState<boolean | null>(null)

  useEffect(() => {
    const checkLink = async () => {
      try {
        const response = await fetch(fuente.url, { method: 'HEAD' })
        setIsLinkValid(response.ok)
      } catch {
        setIsLinkValid(false)
      }
    }
    
    checkLink()
  }, [fuente.url])

  return (
    <div className="flex items-start gap-3 p-3 bg-white rounded border border-gray-200 hover:border-brand-500 transition-colors group">
      <span className="flex-shrink-0 w-6 h-6 rounded bg-brand-500 text-white text-xs font-bold flex items-center justify-center">
        {index}
      </span>
      <div className="flex-1 min-w-0">
        {isLinkValid === false ? (
          <div>
            <div className="text-sm font-semibold text-gray-800 line-clamp-2">
              {fuente.titulo}
            </div>
            <div className="text-xs text-gray-500 italic mt-1">
              Este artículo pertenece a nuestro histórico documental y actualmente no está disponible en la web de Emprendedores.es
            </div>
          </div>
        ) : (
          <a
            href={fuente.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold text-gray-800 hover:text-brand-500 line-clamp-2 flex items-start gap-1 group-hover:text-brand-500"
          >
            {fuente.titulo}
            <ExternalLink className="flex-shrink-0 w-3 h-3 mt-0.5 opacity-50" />
          </a>
        )}
        <div className="flex items-center gap-3 mt-1.5 flex-wrap">
          {fuente.fecha && (
            <span className="flex items-center gap-1 text-xs text-gray-400">
              <Calendar className="w-3 h-3" />
              {fuente.fecha}
            </span>
          )}
          <span className="flex items-center gap-1 text-xs text-gray-400">
            <Tag className="w-3 h-3" />
            {categoriaLabel}
          </span>
          <span className="text-xs text-brand-500 font-semibold">
            {relevanciaPercent}% relevante
          </span>
        </div>
      </div>
    </div>
  )
}
