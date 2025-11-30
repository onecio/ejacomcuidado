'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { FaArrowLeft, FaSearch, FaPlus, FaFilter, FaEye, FaComment, FaCheckCircle } from 'react-icons/fa'
import { UserCircle } from 'lucide-react'
import axios from 'axios'

interface Question {
  id: string
  user_id: string
  title: string
  content: string
  category: string
  status: 'open' | 'resolved' | 'closed'
  views: number
  answers_count: number
  created_at: string
  users?: {
    id: string
    full_name: string
    profile_picture?: string
  }
}

interface Answer {
  id: string
  question_id: string
  user_id: string
  content: string
  is_accepted: boolean
  created_at: string
  users?: {
    id: string
    full_name: string
    profile_picture?: string
  }
}

function getMockQuestions(): Question[] {
  return [
    {
      id: '1',
      user_id: '1',
      title: 'Como lidar com alunos desmotivados?',
      content: 'Tenho alguns alunos que parecem muito desmotivados. Gostaria de dicas práticas.',
      category: 'Pedagogia',
      status: 'open',
      views: 45,
      answers_count: 3,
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
      title: 'Ferramentas digitais para EJA?',
      content: 'Quais ferramentas vocês recomendam para trabalhar com turmas de EJA?',
      category: 'Tecnologia',
      status: 'resolved',
      views: 78,
      answers_count: 5,
      created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      users: {
        id: '2',
        full_name: 'João Santos',
        profile_picture: undefined
      }
    }
  ]
}

export default function PerguntasPage() {
  const router = useRouter()
  const [questions, setQuestions] = useState<Question[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [showNewQuestionModal, setShowNewQuestionModal] = useState(false)
  const [newQuestion, setNewQuestion] = useState({
    title: '',
    content: '',
    category: 'Geral'
  })
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'

  const categories = ['Geral', 'Pedagogia', 'Tecnologia', 'Bem-estar', 'Gestão', 'Administrativo']

  useEffect(() => {
    loadQuestions()
  }, [selectedCategory, selectedStatus, searchTerm])

  const loadQuestions = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      
      if (selectedCategory) {
        params.append('category', selectedCategory)
      }
      
      if (selectedStatus) {
        params.append('status', selectedStatus)
      }
      
      if (searchTerm) {
        params.append('search', searchTerm)
      }
      
      const response = await axios.get(`${API_URL}/api/qa/questions?${params.toString()}`)
      setQuestions(response.data.questions || [])
    } catch (error) {
      console.error('❌ Erro ao carregar perguntas:', error)
      setQuestions(getMockQuestions())
    } finally {
      setLoading(false)
    }
  }

  const handleCreateQuestion = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        alert('Você precisa estar logado para criar perguntas')
        return
      }

      await axios.post(
        `${API_URL}/api/qa/questions`,
        newQuestion,
        { headers: { Authorization: `Bearer ${token}` } }
      )

      alert('✅ Pergunta criada com sucesso!')
      setShowNewQuestionModal(false)
      setNewQuestion({ title: '', content: '', category: 'Geral' })
      loadQuestions()
    } catch (error: any) {
      alert(error.response?.data?.error || 'Erro ao criar pergunta')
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

  const getStatusBadge = (status: string) => {
    const badges = {
      open: { label: 'Aberta', color: 'bg-blue-100 text-blue-800' },
      resolved: { label: 'Resolvida', color: 'bg-green-100 text-green-800' },
      closed: { label: 'Fechada', color: 'bg-gray-100 text-gray-800' }
    }
    return badges[status as keyof typeof badges] || badges.open
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50">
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
              <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
                Perguntas e Respostas
              </h1>
            </div>
            
            <button
              onClick={() => setShowNewQuestionModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all"
            >
              <FaPlus />
              Nova Pergunta
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filtros */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <FaFilter className="text-gray-600" />
            <h3 className="text-lg font-bold text-gray-900">Filtros</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Categoria</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">Todas</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">Todos</option>
                <option value="open">Abertas</option>
                <option value="resolved">Resolvidas</option>
                <option value="closed">Fechadas</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Buscar</label>
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar perguntas..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Lista de Perguntas */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
            <p className="mt-4 text-gray-600">Carregando perguntas...</p>
          </div>
        ) : questions.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-md">
            <div className="text-6xl mb-4">❓</div>
            <p className="text-gray-600 text-lg">Nenhuma pergunta encontrada</p>
            <p className="text-gray-500 text-sm mt-2">Seja o primeiro a fazer uma pergunta!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {questions.map((question) => (
              <motion.div
                key={question.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => router.push(`/dashboard/perguntas/${question.id}`)}
                className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-all cursor-pointer"
              >
                <div className="flex items-start gap-4">
                  <div className="text-gray-600">
                    <UserCircle className="w-10 h-10" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900 hover:text-indigo-600">
                          {question.title}
                        </h3>
                        <p className="text-sm text-gray-500">
                          por {question.users?.full_name || 'Anônimo'} • {formatTimeAgo(question.created_at)}
                        </p>
                      </div>
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusBadge(question.status).color}`}>
                        {getStatusBadge(question.status).label}
                      </span>
                    </div>
                    
                    <p className="text-gray-700 mb-3 line-clamp-2">{question.content}</p>
                    
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span className="px-2 py-1 bg-indigo-100 text-indigo-800 rounded text-xs font-semibold">
                        {question.category}
                      </span>
                      <div className="flex items-center gap-1">
                        <FaEye />
                        {question.views}
                      </div>
                      <div className="flex items-center gap-1">
                        <FaComment />
                        {question.answers_count} resposta{question.answers_count !== 1 ? 's' : ''}
                      </div>
                      {question.status === 'resolved' && (
                        <div className="flex items-center gap-1 text-green-600">
                          <FaCheckCircle />
                          Resolvida
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>

      {/* Modal Nova Pergunta */}
      {showNewQuestionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-8"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Nova Pergunta</h2>
            
            <form onSubmit={handleCreateQuestion} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Categoria
                </label>
                <select
                  value={newQuestion.category}
                  onChange={(e) => setNewQuestion({ ...newQuestion, category: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Título da Pergunta
                </label>
                <input
                  type="text"
                  value={newQuestion.title}
                  onChange={(e) => setNewQuestion({ ...newQuestion, title: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Ex: Como melhorar o engajamento dos alunos?"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descreva sua pergunta
                </label>
                <textarea
                  value={newQuestion.content}
                  onChange={(e) => setNewQuestion({ ...newQuestion, content: e.target.value })}
                  required
                  rows={6}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                  placeholder="Seja o mais detalhado possível para obter melhores respostas..."
                />
              </div>

              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setShowNewQuestionModal(false)}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all"
                >
                  Publicar Pergunta
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}
