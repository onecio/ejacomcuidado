'use client'

import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { FaArrowLeft, FaMicrophone, FaVideo, FaPen, FaHeart, FaComment, FaEye } from 'react-icons/fa'
import { UserCircle } from 'lucide-react'
import { useState, useEffect } from 'react'
import axios from 'axios'

interface Narrative {
  id: string
  user_id: string
  title: string
  content: string
  media_type: 'text' | 'audio' | 'video'
  media_url?: string
  is_public: boolean
  likes: number
  views: number
  created_at: string
  updated_at?: string
  users?: {
    id: string
    full_name: string
    profile_picture?: string
  }
}

function getMockNarratives(): Narrative[] {
  return [
    {
      id: '1',
      user_id: '1',
      title: 'Minha jornada na alfabetização de adultos',
      content: 'Hoje completei 5 anos lecionando na EJA. Gostaria de compartilhar algumas reflexões sobre essa experiência transformadora...',
      media_type: 'text' as const,
      is_public: true,
      likes: 42,
      views: 156,
      created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      users: {
        id: '1',
        full_name: 'Maria Silva',
        profile_picture: undefined
      }
    },
    {
      id: '2',
      user_id: '2',
      title: 'Superando o burnout: minha história',
      content: 'Podcast sobre como lidar com o esgotamento profissional',
      media_type: 'audio' as const,
      media_url: '/audio/burnout.mp3',
      is_public: true,
      likes: 67,
      views: 234,
      created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      users: {
        id: '2',
        full_name: 'João Santos',
        profile_picture: undefined
      }
    },
    {
      id: '3',
      user_id: '3',
      title: 'Como transformei minha prática pedagógica',
      content: 'Vídeo mostrando técnicas inovadoras de ensino',
      media_type: 'video' as const,
      media_url: '/video/pratica.mp4',
      is_public: true,
      likes: 89,
      views: 456,
      created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      users: {
        id: '3',
        full_name: 'Ana Paula',
        profile_picture: undefined
      }
    }
  ]
}

export default function NarrativasPage() {
  const router = useRouter()
  const [narratives, setNarratives] = useState<Narrative[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedType, setSelectedType] = useState<string>('todos')
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'

  useEffect(() => {
    loadNarratives()
  }, [selectedType])

  const loadNarratives = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      
      if (selectedType !== 'todos') {
        params.append('media_type', selectedType)
      }
      
      const response = await axios.get(`${API_URL}/api/narratives?${params.toString()}`)
      setNarratives(response.data.narratives || [])
    } catch (error) {
      console.error('❌ Erro ao carregar narrativas:', error)
      setNarratives(getMockNarratives())
    } finally {
      setLoading(false)
    }
  }

  const handleLike = async (id: string) => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        alert('Você precisa estar logado para curtir')
        return
      }
      
      await axios.post(
        `${API_URL}/api/narratives/${id}/like`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      )
      
      setNarratives(prev => 
        prev.map(narrative => 
          narrative.id === id 
            ? { ...narrative, likes: narrative.likes + 1 } 
            : narrative
        )
      )
    } catch (error) {
      console.error('Erro ao curtir narrativa:', error)
    }
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffHours / 24)
    
    if (diffHours < 1) return 'Agora'
    if (diffHours < 24) return `${diffHours}h atrás`
    if (diffDays === 1) return '1d atrás'
    return `${diffDays}d atrás`
  }

  const getMediaTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      text: 'Texto',
      audio: 'Áudio',
      video: 'Vídeo'
    }
    return labels[type] || type
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-rose-50">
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
              <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-rose-600">
                Narrativas Docentes
              </h1>
            </div>
            <div className="flex gap-2">
              {['todos', 'text', 'audio', 'video'].map((type) => (
                <button
                  key={type}
                  onClick={() => setSelectedType(type)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                    selectedType === type
                      ? 'bg-pink-500 text-white shadow-md'
                      : 'bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {type === 'todos' ? 'Todos' : getMediaTypeLabel(type)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Create Narrative */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Compartilhe sua narrativa</h3>
          <p className="text-gray-600 mb-6">
            Escolha o formato que mais te conecta: texto, áudio ou vídeo
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="flex flex-col items-center gap-3 p-6 border-2 border-dashed border-gray-300 rounded-xl hover:border-pink-500 hover:bg-pink-50 transition-all">
              <FaPen className="text-4xl text-pink-500" />
              <span className="font-semibold">Texto</span>
            </button>
            <button className="flex flex-col items-center gap-3 p-6 border-2 border-dashed border-gray-300 rounded-xl hover:border-pink-500 hover:bg-pink-50 transition-all">
              <FaMicrophone className="text-4xl text-pink-500" />
              <span className="font-semibold">Áudio</span>
            </button>
            <button className="flex flex-col items-center gap-3 p-6 border-2 border-dashed border-gray-300 rounded-xl hover:border-pink-500 hover:bg-pink-50 transition-all">
              <FaVideo className="text-4xl text-pink-500" />
              <span className="font-semibold">Vídeo</span>
            </button>
          </div>
        </div>

        {/* Narratives List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
            <p className="mt-4 text-gray-600">Carregando narrativas...</p>
          </div>
        ) : narratives.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-md">
            <p className="text-gray-600 text-lg">Nenhuma narrativa encontrada</p>
            <p className="text-gray-500 text-sm mt-2">Seja o primeiro a compartilhar sua história!</p>
          </div>
        ) : (
          <div className="space-y-6">
            {narratives.map((narrative) => (
              <motion.div
                key={narrative.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start gap-4">
                  <div className="text-gray-600">
                    <UserCircle className="w-12 h-12" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h4 className="font-bold text-gray-900">
                          {narrative.users?.full_name || 'Anônimo'}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {formatTimeAgo(narrative.created_at)}
                        </p>
                      </div>
                      <span className="px-3 py-1 bg-pink-100 text-pink-800 text-xs font-semibold rounded-full">
                        {getMediaTypeLabel(narrative.media_type)}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">
                      {narrative.title}
                    </h3>
                    <p className="text-gray-700 mb-4 line-clamp-3">
                      {narrative.content}
                    </p>
                    {narrative.media_url && (
                      <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-600">
                          📎 Mídia anexada: {narrative.media_type === 'audio' ? 'Áudio' : 'Vídeo'}
                        </p>
                      </div>
                    )}
                    <div className="flex items-center gap-6 text-sm text-gray-600">
                      <button 
                        onClick={() => handleLike(narrative.id)}
                        className="flex items-center gap-1 hover:text-pink-500 transition-colors"
                      >
                        <FaHeart /> {narrative.likes}
                      </button>
                      <div className="flex items-center gap-1">
                        <FaEye /> {narrative.views}
                      </div>
                      <button className="flex items-center gap-1 hover:text-pink-500 transition-colors">
                        <FaComment /> Comentar
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
