import { useState } from 'react'
import { X, ChevronRight, ExternalLink, Lightbulb, BookOpen } from 'lucide-react'
import LinkValidator from './LinkValidator'

export interface CategoryData {
  readonly value: string
  readonly label: string
  readonly questions: string[]
  readonly sources: Array<{
    readonly title: string
    readonly url: string
    readonly category: string
  }>
}

export const CATEGORIES_DATA: CategoryData[] = [
  {
    value: 'crear-empresa',
    label: 'Crear Empresa',
    questions: [
      '¿Qué pasos debo seguir para constituir una empresa?',
      '¿Qué forma jurídica me conviene más: autónomo o SL?',
      '¿Qué necesito para darme de alta como autónomo?',
      '¿Cómo elegir el nombre de mi empresa?',
      '¿Qué trámites necesito para abrir un local comercial?'
    ],
    sources: [
      { title: 'Guía para constituir tu empresa', url: 'https://emprendedores.es/crear-empresa/', category: 'crear-empresa' },
      { title: 'Autónomo vs Sociedad Limitada', url: 'https://emprendedores.es/crear-empresa/', category: 'crear-empresa' },
      { title: 'Trámites para darse de alta', url: 'https://emprendedores.es/crear-empresa/', category: 'crear-empresa' },
      { title: 'Cómo elegir nombre de empresa', url: 'https://emprendedores.es/crear-empresa/', category: 'crear-empresa' },
      { title: 'Abrir local comercial', url: 'https://emprendedores.es/crear-empresa/', category: 'crear-empresa' }
    ]
  },
  {
    value: 'financiacion',
    label: 'Financiación',
    questions: [
      '¿Dónde puedo encontrar inversión para mi proyecto?',
      '¿Cómo conseguir un préstamo bancario para mi negocio?',
      '¿Qué es el crowdfunding y cómo funciona?',
      '¿Cómo preparar un pitch para inversores?',
      '¿Qué ayudas y subvenciones hay para emprendedores?'
    ],
    sources: [
      { title: 'Guía de financiación para startups', url: 'https://emprendedores.es/ideas-de-negocio/', category: 'financiacion' },
      { title: 'Préstamos bancarios para emprendedores', url: 'https://emprendedores.es/ideas-de-negocio/', category: 'financiacion' },
      { title: 'Crowdfunding: qué es y cómo funciona', url: 'https://emprendedores.es/ideas-de-negocio/', category: 'financiacion' },
      { title: 'Cómo hacer un pitch perfecto', url: 'https://emprendedores.es/ideas-de-negocio/', category: 'financiacion' },
      { title: 'Subvenciones para emprendedores', url: 'https://emprendedores.es/ideas-de-negocio/', category: 'financiacion' }
    ]
  },
  {
    value: 'fiscal-legal',
    label: 'Fiscal y Legal',
    questions: [
      '¿Qué impuestos debe pagar un autónomo?',
      '¿Cómo declarar los ingresos de mi negocio?',
      '¿Qué seguros necesito para mi empresa?',
      '¿Cómo proteger mi idea de negocio con patentes?',
      '¿Qué contratos necesito para mis empleados?'
    ],
    sources: [
      { title: 'Impuestos para autónomos', url: 'https://emprendedores.es/crear-empresa/', category: 'fiscal-legal' },
      { title: 'Declaración de ingresos empresariales', url: 'https://emprendedores.es/crear-empresa/', category: 'fiscal-legal' },
      { title: 'Seguros obligatorios para empresas', url: 'https://emprendedores.es/crear-empresa/', category: 'fiscal-legal' },
      { title: 'Proteger ideas con patentes', url: 'https://emprendedores.es/crear-empresa/', category: 'fiscal-legal' },
      { title: 'Contratos laborales para empleados', url: 'https://emprendedores.es/crear-empresa/', category: 'fiscal-legal' }
    ]
  },
  {
    value: 'marketing-ventas',
    label: 'Marketing y Ventas',
    questions: [
      '¿Cómo hago marketing digital para mi negocio?',
      '¿Qué redes sociales son mejores para mi negocio?',
      '¿Cómo atraer clientes a mi negocio?',
      '¿Qué es el SEO y cómo aplicarlo a mi web?',
      '¿Cómo crear una estrategia de ventas efectiva?'
    ],
    sources: [
      { title: 'Guía de marketing digital para pymes', url: 'https://emprendedores.es/marketing-y-ventas/', category: 'marketing-ventas' },
      { title: 'Redes sociales para empresas', url: 'https://emprendedores.es/marketing-y-ventas/', category: 'marketing-ventas' },
      { title: 'Cómo atraer clientes', url: 'https://emprendedores.es/marketing-y-ventas/', category: 'marketing-ventas' },
      { title: 'SEO para tu web', url: 'https://emprendedores.es/marketing-y-ventas/', category: 'marketing-ventas' },
      { title: 'Estrategias de ventas efectivas', url: 'https://emprendedores.es/marketing-y-ventas/', category: 'marketing-ventas' }
    ]
  },
  {
    value: 'gestion',
    label: 'Gestión',
    questions: [
      '¿Cómo gestiono el cash flow de mi empresa?',
      '¿Qué software necesito para gestionar mi negocio?',
      '¿Cómo contratar a mis primeros empleados?',
      '¿Cómo medir el éxito de mi negocio?',
      '¿Cómo gestiono el tiempo como emprendedor?'
    ],
    sources: [
      { title: 'Gestión del cash flow', url: 'https://emprendedores.es/gestion/', category: 'gestion' },
      { title: 'Software para gestionar tu negocio', url: 'https://emprendedores.es/gestion/', category: 'gestion' },
      { title: 'Contratar primeros empleados', url: 'https://emprendedores.es/gestion/', category: 'gestion' },
      { title: 'Métricas para medir éxito', url: 'https://emprendedores.es/gestion/', category: 'gestion' },
      { title: 'Gestión del tiempo para emprendedores', url: 'https://emprendedores.es/gestion/', category: 'gestion' }
    ]
  },
  {
    value: 'ideas-de-negocio',
    label: 'Ideas de Negocio',
    questions: [
      '¿Cómo validar mi idea de negocio antes de invertir?',
      '¿Dónde encontrar ideas de negocio rentables?',
      '¿Qué es un MVP y por qué es importante?',
      '¿Cómo analizar a mi competencia?',
      '¿Qué nichos de mercado son más rentables?'
    ],
    sources: [
      { title: 'Validar idea de negocio', url: 'https://emprendedores.es/ideas-de-negocio/', category: 'ideas-de-negocio' },
      { title: 'Ideas de negocio rentables', url: 'https://emprendedores.es/ideas-de-negocio/', category: 'ideas-de-negocio' },
      { title: 'Qué es un MVP', url: 'https://emprendedores.es/ideas-de-negocio/', category: 'ideas-de-negocio' },
      { title: 'Análisis de competencia', url: 'https://emprendedores.es/ideas-de-negocio/', category: 'ideas-de-negocio' },
      { title: 'Nichos de mercado rentables', url: 'https://emprendedores.es/ideas-de-negocio/', category: 'ideas-de-negocio' }
    ]
  },
  {
    value: 'casos-de-exito',
    label: 'Casos de Éxito',
    questions: [
      '¿Qué podemos aprender de los grandes emprendedores?',
      '¿Cómo han crecido las startups españolas más exitosas?',
      '¿Qué errores cometen los emprendedores principiantes?',
      '¿Qué historias de éxito inspiran a nuevos emprendedores?',
      '¿Cómo superar los fracasos empresariales?'
    ],
    sources: [
      { title: 'Lecciones de grandes emprendedores', url: 'https://emprendedores.es/ideas-de-negocio/', category: 'casos-de-exito' },
      { title: 'Startups españolas exitosas', url: 'https://emprendedores.es/ideas-de-negocio/', category: 'casos-de-exito' },
      { title: 'Errores comunes de emprendedores', url: 'https://emprendedores.es/ideas-de-negocio/', category: 'casos-de-exito' },
      { title: 'Historias de éxito inspiradoras', url: 'https://emprendedores.es/ideas-de-negocio/', category: 'casos-de-exito' },
      { title: 'Superar fracasos empresariales', url: 'https://emprendedores.es/ideas-de-negocio/', category: 'casos-de-exito' }
    ]
  },
  {
    value: 'franquicias',
    label: 'Franquicias',
    questions: [
      '¿Qué es una franquicia y cómo funciona?',
      '¿Cuáles son las mejores franquicias para empezar?',
      '¿Qué necesito para comprar una franquicia?',
      '¿Cuánto cuesta abrir una franquicia?',
      '¿Qué son las royalties y canon de entrada?'
    ],
    sources: [
      { title: 'Qué es una franquicia', url: 'https://emprendedores.es/ideas-de-negocio/', category: 'franquicias' },
      { title: 'Mejores franquicias para empezar', url: 'https://emprendedores.es/ideas-de-negocio/', category: 'franquicias' },
      { title: 'Requisitos para comprar franquicia', url: 'https://emprendedores.es/ideas-de-negocio/', category: 'franquicias' },
      { title: 'Coste de abrir una franquicia', url: 'https://emprendedores.es/ideas-de-negocio/', category: 'franquicias' },
      { title: 'Royalties y canon de entrada', url: 'https://emprendedores.es/ideas-de-negocio/', category: 'franquicias' }
    ]
  },
  {
    value: 'innovacion',
    label: 'Innovación',
    questions: [
      '¿Cómo innovar en mi negocio tradicional?',
      '¿Qué tecnologías puedo aplicar a mi empresa?',
      '¿Cómo crear una cultura de innovación?',
      '¿Qué es la transformación digital?',
      '¿Cómo proteger mis innovaciones tecnológicas?'
    ],
    sources: [
      { title: 'Innovar en negocio tradicional', url: 'https://emprendedores.es/ideas-de-negocio/', category: 'innovacion' },
      { title: 'Tecnologías para empresas', url: 'https://emprendedores.es/ideas-de-negocio/', category: 'innovacion' },
      { title: 'Crear cultura de innovación', url: 'https://emprendedores.es/ideas-de-negocio/', category: 'innovacion' },
      { title: 'Transformación digital', url: 'https://emprendedores.es/ideas-de-negocio/', category: 'innovacion' },
      { title: 'Proteger innovaciones tecnológicas', url: 'https://emprendedores.es/ideas-de-negocio/', category: 'innovacion' }
    ]
  },
  {
    value: 'plan-de-negocio',
    label: 'Plan de Negocio',
    questions: [
      '¿Cómo elaboro un plan de negocio sólido?',
      '¿Qué secciones debe tener un business plan?',
      '¿Cómo hacer proyecciones financieras realistas?',
      '¿Qué es un business model canvas?',
      '¿Cómo presentar mi plan de negocio a inversores?'
    ],
    sources: [
      { title: 'Elaborar plan de negocio', url: 'https://emprendedores.es/gestion/', category: 'plan-de-negocio' },
      { title: 'Secciones de un business plan', url: 'https://emprendedores.es/gestion/', category: 'plan-de-negocio' },
      { title: 'Proyecciones financieras', url: 'https://emprendedores.es/gestion/', category: 'plan-de-negocio' },
      { title: 'Business model canvas', url: 'https://emprendedores.es/gestion/', category: 'plan-de-negocio' },
      { title: 'Presentar plan a inversores', url: 'https://emprendedores.es/gestion/', category: 'plan-de-negocio' }
    ]
  }
]

interface CategorySidebarProps {
  readonly isOpen: boolean
  readonly onClose: () => void
  readonly onSelectQuestion: (question: string) => void
}

export default function CategorySidebar({ isOpen, onClose, onSelectQuestion }: CategorySidebarProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryData | null>(null)

  const handleCategoryClick = (category: CategoryData) => {
    setSelectedCategory(category)
  }

  const handleQuestionClick = (question: string) => {
    onSelectQuestion(question)
    onClose()
  }

  const handleSourceClick = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <button 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity duration-300 cursor-default"
          onClick={onClose}
          aria-label="Cerrar sidebar"
        />
      )}
      
      {/* Sidebar */}
      <div className={`fixed top-0 right-0 h-full w-96 bg-white dark:bg-gray-800 shadow-2xl transform transition-transform duration-300 ease-in-out z-50 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Explorar Categorías</h2>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            {selectedCategory ? (
              /* Detalles de categoría seleccionada */
              <div className="flex flex-col h-full">
                {/* Header sticky con botón volver */}
                <div className="sticky top-0 bg-white dark:bg-gray-800 z-10 p-4 border-b border-gray-200 dark:border-gray-700">
                  <button
                    onClick={() => setSelectedCategory(null)}
                    className="flex items-center gap-2 text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 font-medium text-sm"
                  >
                    <ChevronRight className="w-4 h-4 rotate-180" />
                    Volver a categorías
                  </button>
                </div>

                {/* Contenido scrollable */}
                <div className="flex-1 overflow-y-auto p-4">
                  {/* Título de categoría */}
                  <div className="mb-6">
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                      {selectedCategory.label}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                      Explora preguntas y fuentes especializadas en esta área
                    </p>
                  </div>

                {/* Preguntas sugeridas */}
                <div className="mb-8">
                  <div className="flex items-center gap-2 mb-4">
                    <Lightbulb className="w-4 h-4 text-brand-500" />
                    <h4 className="font-semibold text-gray-900 dark:text-gray-100">Preguntas sugeridas</h4>
                  </div>
                  <div className="space-y-2">
                    {selectedCategory.questions.slice(0, 5).map((question: string, index: number) => (
                      <button
                        key={`question-${question}`}
                        onClick={() => handleQuestionClick(question)}
                        className="w-full text-left p-3 rounded-lg bg-gray-50 dark:bg-gray-700 hover:bg-brand-50 dark:hover:bg-brand-900 border border-gray-200 dark:border-gray-600 hover:border-brand-200 dark:hover:border-brand-400 transition-all duration-200 group"
                      >
                        <div className="flex items-start gap-3">
                          <span className="flex-shrink-0 w-5 h-5 rounded-full bg-brand-100 dark:bg-gray-700 text-brand-600 dark:text-brand-200 text-xs flex items-center justify-center mt-0.5 font-semibold border border-brand-200 dark:border-brand-400">
                            {index + 1}
                          </span>
                          <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-gray-100 leading-relaxed">
                            {question}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Fuentes relevantes */}
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <BookOpen className="w-4 h-4 text-brand-500" />
                    <h4 className="font-semibold text-gray-900 dark:text-gray-100">Fuentes relevantes</h4>
                  </div>
                  <div className="space-y-2">
                    {selectedCategory.sources.slice(0, 5).map((source: any, index: number) => (
                      <LinkValidator key={`${selectedCategory.value}-${source.url}-${index}`} url={source.url}>
                        {(isValid) => {
                          if (isValid === true) {
                            return (
                              <div className="w-full text-left p-3 rounded-lg bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 transition-all duration-200 group">
                                <div className="flex items-start gap-3">
                                  <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-100 dark:bg-gray-700 text-blue-600 dark:text-blue-200 text-xs flex items-center justify-center mt-0.5 font-semibold border border-blue-200 dark:border-blue-400">
                                    {index + 1}
                                  </span>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm text-gray-700 dark:text-gray-300 font-medium leading-relaxed">
                                      {source.title}
                                    </p>
                                    <button
                                      onClick={() => handleSourceClick(source.url)}
                                      className="text-xs text-gray-500 dark:text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 mt-1 flex items-center gap-1 hover:underline"
                                    >
                                      <ExternalLink className="w-3 h-3" />
                                      Ver artículo completo
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )
                          }
                          return null
                        }}
                      </LinkValidator>
                    ))}
                  </div>
                </div>
                </div>
              </div>
            ) : (
              /* Lista de categorías */
              <div className="p-4">
                <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">
                  Categorías
                </h3>
                <div className="space-y-2">
                  {CATEGORIES_DATA.map((category) => (
                    <button
                      key={category.value}
                      onClick={() => handleCategoryClick(category)}
                      className="w-full flex items-center justify-between p-3 text-left rounded-lg hover:bg-brand-50 dark:hover:bg-brand-900 hover:border-brand-500 dark:hover:border-brand-400 border border-transparent transition-all duration-200 group"
                    >
                      <span className="text-gray-900 dark:text-gray-100 group-hover:text-brand-600 dark:group-hover:text-brand-400 font-medium">
                        {category.label}
                      </span>
                      <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-brand-500 dark:group-hover:text-brand-400 transition-colors" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
