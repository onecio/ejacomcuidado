'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { FaArrowLeft, FaSearch, FaBook, FaVideo, FaHeadphones, FaFileAlt, FaDownload, FaEye, FaFilter } from 'react-icons/fa'
import { BookOpen, FileText, Video, Headphones, BarChart } from 'lucide-react'
import axios from 'axios'

interface LibraryItem {
  id: string
  title: string
  description: string
  type: string
  author: string
  created_at: string
  views: number
  downloads: number
  url?: string
  category?: string
  tags?: string[]
}

interface LibraryStats {
  total: number
  artigos: number
  ebooks: number
  videos: number
  podcasts: number
  infograficos: number
}

export default function BibliotecaPage() {
  const router = useRouter()
  const [selectedType, setSelectedType] = useState('todos')
  const [searchTerm, setSearchTerm] = useState('')
  const [resources, setResources] = useState<LibraryItem[]>([])
  const [stats, setStats] = useState<LibraryStats | null>(null)
  const [loading, setLoading] = useState(true)
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'

  const types = [
    { id: 'todos', name: 'Todos', icon: 'book' },
    { id: 'article', name: 'Artigos', icon: 'file' },
    { id: 'ebook', name: 'E-books', icon: 'book' },
    { id: 'video', name: 'Vídeos', icon: 'video' },
    { id: 'podcast', name: 'Podcasts', icon: 'headphones' },
    { id: 'infographic', name: 'Infográficos', icon: 'chart' }
  ]

  useEffect(() => {
    loadResources()
    loadStats()
  }, [selectedType, searchTerm])

  const loadResources = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      
      if (selectedType !== 'todos') {
        params.append('type', selectedType)
      }
      
      if (searchTerm) {
        params.append('search', searchTerm)
      }
      
      const response = await axios.get(`${API_URL}/api/library?${params.toString()}`)
      setResources(response.data.items || [])
    } catch (error) {
      console.error('❌ Erro ao carregar biblioteca:', error)
      // Em caso de erro, manter dados mock
      setResources(getMockResources())
    } finally {
      setLoading(false)
    }
  }

  const loadStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/library/stats/summary`)
      setStats(response.data)
    } catch (error) {
      console.error('❌ Erro ao carregar estatísticas:', error)
      setStats({
        total: 0,
        artigos: 0,
        ebooks: 0,
        videos: 0,
        podcasts: 0,
        infograficos: 0
      })
    }
  }

  const handleView = async (id: string) => {
    try {
      await axios.post(`${API_URL}/api/library/${id}/view`)
      // Atualizar contagem local
      setResources(prev => 
        prev.map(item => 
          item.id === id ? { ...item, views: item.views + 1 } : item
        )
      )
    } catch (error) {
      console.error('Erro ao registrar visualização:', error)
    }
  }

  const handleDownload = async (id: string) => {
    try {
      await axios.post(`${API_URL}/api/library/${id}/download`)
      // Atualizar contagem local
      setResources(prev => 
        prev.map(item => 
          item.id === id ? { ...item, downloads: item.downloads + 1 } : item
        )
      )
    } catch (error) {
      console.error('Erro ao registrar download:', error)
    }
  }

  const getMockResources = (): LibraryItem[] => [
    {
      id: '1',
      title: 'Metodologias Ativas na EJA: Guia Prático',
      type: 'ebook',
      author: 'Prof. Dr. Carlos Silva',
      created_at: '2024-01-15',
      views: 1234,
      downloads: 456,
      description: 'Um guia completo sobre metodologias ativas aplicadas à educação de jovens e adultos'
    },
    {
      id: '2',
      title: 'Saúde Mental do Docente: Prevenção e Autocuidado',
      type: 'article',
      author: 'Dra. Ana Paula Santos',
      created_at: '2024-02-10',
      views: 892,
      downloads: 234,
      description: 'Artigo científico sobre estratégias de prevenção ao burnout docente'
    },
    {
      id: '3',
      title: 'Alfabetização Digital para Adultos',
      type: 'video',
      author: 'Profa. Maria Eduarda',
      created_at: '2024-01-20',
      views: 2156,
      downloads: 0,
      description: 'Série de vídeos sobre ensino de tecnologia para alunos da EJA'
    },
    {
      id: '4',
      title: 'PodEJA: Experiências em Sala de Aula',
      type: 'podcast',
      author: 'Equipe EJAcomCuidado',
      created_at: '2024-03-05',
      views: 1543,
      downloads: 678,
      description: 'Podcast semanal com histórias e dicas de educadores da EJA'
    },
    {
      id: '5',
      title: 'Infográfico: Perfil do Aluno EJA 2024',
      type: 'infographic',
      author: 'Instituto de Pesquisa EJA',
      created_at: '2024-02-25',
      views: 967,
      downloads: 345,
      description: 'Dados estatísticos sobre o perfil dos alunos da Educação de Jovens e Adultos'
    },
    {
      id: '6',
      title: 'Gestão de Tempo para Professores',
      type: 'ebook',
      author: 'Prof. Roberto Lima',
      created_at: '2024-03-10',
      views: 1129,
      downloads: 512,
      description: 'Técnicas e ferramentas para otimizar o tempo do educador'
    }
  ]

  const getTypeIcon = (type: string, className: string = 'w-6 h-6') => {
    const icons: Record<string, any> = {
      article: FileText,
      ebook: BookOpen,
      video: Video,
      podcast: Headphones,
      infographic: BarChart,
      book: BookOpen,
      file: FileText,
      headphones: Headphones,
      chart: BarChart
    }
    const IconComponent = icons[type] || BookOpen
    return <IconComponent className={className} />
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('pt-BR', { year: 'numeric', month: 'short' })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push('/dashboard')}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <FaArrowLeft />
                <span>Voltar</span>
              </button>
              <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
                Biblioteca Digital
              </h1>
            </div>
            
            <div className="relative hidden md:block">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar recursos..."
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-full focus:ring-2 focus:ring-purple-500 focus:border-transparent w-80"
              />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-md p-4 text-center">
            <div className="flex items-center justify-center text-gray-700 mb-2">
              {getTypeIcon('book', 'w-8 h-8')}
            </div>
            <div className="text-xl font-bold text-gray-900">{stats?.total || 0}</div>
            <div className="text-sm text-gray-500">Recursos</div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-4 text-center">
            <div className="flex items-center justify-center text-gray-700 mb-2">
              {getTypeIcon('book', 'w-8 h-8')}
            </div>
            <div className="text-xl font-bold text-gray-900">{stats?.ebooks || 0}</div>
            <div className="text-sm text-gray-500">E-books</div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-4 text-center">
            <div className="flex items-center justify-center text-gray-700 mb-2">
              {getTypeIcon('video', 'w-8 h-8')}
            </div>
            <div className="text-xl font-bold text-gray-900">{stats?.videos || 0}</div>
            <div className="text-sm text-gray-500">Vídeos</div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-4 text-center">
            <div className="flex items-center justify-center text-gray-700 mb-2">
              {getTypeIcon('headphones', 'w-8 h-8')}
            </div>
            <div className="text-xl font-bold text-gray-900">{stats?.podcasts || 0}</div>
            <div className="text-sm text-gray-500">Podcasts</div>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-8">
          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <FaFilter />
            Filtrar por tipo
          </h3>
          <div className="flex flex-wrap gap-3">
            {types.map(type => (
              <button
                key={type.id}
                onClick={() => setSelectedType(type.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all ${
                  selectedType === type.id
                    ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-lg'
                    : 'bg-white text-gray-700 hover:shadow-md'
                }`}
              >
                <span className="text-xl">{getTypeIcon(type.icon, 'w-5 h-5')}</span>
                {type.name}
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
            <p className="text-gray-500 mt-4">Carregando recursos...</p>
          </div>
        )}

        {/* Resources Grid */}
        {!loading && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {resources.map(resource => (
                <motion.div
                  key={resource.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.02 }}
                  className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow cursor-pointer"
                  onClick={() => handleView(resource.id)}
                >
                  {/* Thumbnail */}
                  <div className="h-40 bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center text-white">
                    {getTypeIcon(resource.type, 'w-16 h-16')}
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs font-semibold rounded capitalize">
                        {resource.type}
                      </span>
                      <span className="text-xs text-gray-500">{formatDate(resource.created_at)}</span>
                    </div>

                    <h4 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">
                      {resource.title}
                    </h4>

                    <p className="text-sm text-gray-500 mb-3">{resource.author}</p>

                    <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                      {resource.description}
                    </p>

                    <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                      <div className="flex items-center gap-1">
                        <FaEye />
                        <span>{resource.views}</span>
                      </div>
                      {resource.downloads > 0 && (
                        <div className="flex items-center gap-1">
                          <FaDownload />
                          <span>{resource.downloads}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation()
                          handleView(resource.id)
                        }}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg hover:from-purple-600 hover:to-pink-700 transition-all"
                      >
                        <FaEye />
                        Visualizar
                      </button>
                      {resource.url && (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDownload(resource.id)
                            if (resource.url) window.open(resource.url, '_blank')
                          }}
                          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                        >
                          <FaDownload />
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Empty State */}
            {resources.length === 0 && (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🔍</div>
                <p className="text-gray-500">Nenhum recurso encontrado</p>
                <p className="text-sm text-gray-400 mt-2">Tente ajustar os filtros ou termo de busca</p>
              </div>
            )}
          </>
        )}

        {/* Upload Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-12 bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl p-8 text-white text-center"
        >
          <h3 className="text-2xl font-bold mb-3">Tem um recurso para compartilhar?</h3>
          <p className="mb-6 text-purple-100">
            Ajude a comunidade compartilhando artigos, e-books, vídeos e outros materiais
          </p>
          <button className="px-8 py-3 bg-white text-purple-600 rounded-lg font-semibold hover:bg-purple-50 transition-all shadow-lg">
            Enviar Recurso
          </button>
        </motion.div>
      </main>
    </div>
  )
}
