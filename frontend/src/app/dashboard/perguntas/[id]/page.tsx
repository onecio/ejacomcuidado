'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { motion } from 'framer-motion'
import { FaArrowLeft, FaEye, FaCheckCircle, FaTrash } from 'react-icons/fa'
import axios from 'axios'

interface Question {
  id: string
  user_id: string
  title: string
  content: string
  category: string
  status: string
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

export default function PerguntaDetalhesPage() {
  const router = useRouter()
  const params = useParams()
  const questionId = params.id as string
  
  const [question, setQuestion] = useState<Question | null>(null)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [loading, setLoading] = useState(true)
  const [newAnswer, setNewAnswer] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'

  useEffect(() => {
    // Pegar ID do usuário atual do token
    const token = localStorage.getItem('token')
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        setCurrentUserId(payload.userId)
      } catch (e) {
        console.error('Erro ao decodificar token')
      }
    }
    
    loadQuestionAndAnswers()
  }, [questionId])

  const loadQuestionAndAnswers = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${API_URL}/api/qa/questions/${questionId}`)
      setQuestion(response.data.question)
      setAnswers(response.data.answers || [])
    } catch (error) {
      console.error('❌ Erro ao carregar pergunta:', error)
      alert('Erro ao carregar pergunta')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitAnswer = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!newAnswer.trim()) return

    try {
      setSubmitting(true)
      const token = localStorage.getItem('token')
      
      if (!token) {
        alert('Você precisa estar logado para responder')
        return
      }

      await axios.post(
        `${API_URL}/api/qa/questions/${questionId}/answers`,
        { content: newAnswer },
        { headers: { Authorization: `Bearer ${token}` } }
      )

      alert('✅ Resposta enviada com sucesso!')
      setNewAnswer('')
      loadQuestionAndAnswers()
    } catch (error: any) {
      alert(error.response?.data?.error || 'Erro ao enviar resposta')
    } finally {
      setSubmitting(false)
    }
  }

  const handleAcceptAnswer = async (answerId: string) => {
    try {
      const token = localStorage.getItem('token')
      
      if (!token) {
        alert('Você precisa estar logado')
        return
      }

      await axios.post(
        `${API_URL}/api/qa/answers/${answerId}/accept`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      )

      alert('✅ Resposta marcada como aceita!')
      loadQuestionAndAnswers()
    } catch (error: any) {
      alert(error.response?.data?.error || 'Erro ao aceitar resposta')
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
          <p className="mt-4 text-gray-600">Carregando...</p>
        </div>
      </div>
    )
  }

  if (!question) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <p className="text-gray-600">Pergunta não encontrada</p>
        </div>
      </div>
    )
  }

  const isAuthor = currentUserId === question.user_id

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={() => router.push('/dashboard/perguntas')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <FaArrowLeft />
            Voltar para Perguntas
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Pergunta */}
        <div className="bg-white rounded-xl shadow-md p-8 mb-6">
          <div className="flex items-start gap-4 mb-6">
            <div className="text-5xl">{question.users?.profile_picture || '👤'}</div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-1">
                    {question.title}
                  </h1>
                  <p className="text-sm text-gray-500">
                    por {question.users?.full_name || 'Anônimo'} • {formatTimeAgo(question.created_at)}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 mb-4">
                <span className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-xs font-semibold">
                  {question.category}
                </span>
                {question.status === 'resolved' && (
                  <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold flex items-center gap-1">
                    <FaCheckCircle />
                    Resolvida
                  </span>
                )}
                <div className="flex items-center gap-1 text-gray-500 text-sm">
                  <FaEye />
                  {question.views} visualizações
                </div>
              </div>
            </div>
          </div>
          
          <div className="prose max-w-none">
            <p className="text-gray-700 whitespace-pre-wrap">{question.content}</p>
          </div>
        </div>

        {/* Respostas */}
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            {answers.length} Resposta{answers.length !== 1 ? 's' : ''}
          </h2>
          
          <div className="space-y-4">
            {answers.map((answer) => (
              <motion.div
                key={answer.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`bg-white rounded-xl shadow-md p-6 ${
                  answer.is_accepted ? 'border-2 border-green-500' : ''
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="text-4xl">{answer.users?.profile_picture || '👤'}</div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="font-semibold text-gray-900">
                          {answer.users?.full_name || 'Anônimo'}
                        </p>
                        <p className="text-sm text-gray-500">
                          {formatTimeAgo(answer.created_at)}
                        </p>
                      </div>
                      
                      {isAuthor && !answer.is_accepted && question.status !== 'resolved' && (
                        <button
                          onClick={() => handleAcceptAnswer(answer.id)}
                          className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm"
                        >
                          <FaCheckCircle />
                          Aceitar Resposta
                        </button>
                      )}
                      
                      {answer.is_accepted && (
                        <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold flex items-center gap-1">
                          <FaCheckCircle />
                          Resposta Aceita
                        </span>
                      )}
                    </div>
                    
                    <p className="text-gray-700 whitespace-pre-wrap">{answer.content}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Formulário de Resposta */}
        {question.status !== 'closed' && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Sua Resposta</h3>
            
            <form onSubmit={handleSubmitAnswer}>
              <textarea
                value={newAnswer}
                onChange={(e) => setNewAnswer(e.target.value)}
                required
                rows={6}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none mb-4"
                placeholder="Digite sua resposta aqui..."
              />
              
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitting || !newAnswer.trim()}
                  className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? 'Enviando...' : 'Enviar Resposta'}
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  )
}
