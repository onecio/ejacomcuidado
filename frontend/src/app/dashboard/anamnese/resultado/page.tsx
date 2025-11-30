'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  Heart,
  Brain,
  Smile,
  Users,
  AlertTriangle,
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Minus,
  Activity,
  Loader2,
  FileText,
  Calendar
} from 'lucide-react'
import axios from 'axios'

interface AnamnesisData {
  id: string
  physical_fatigue: number
  sleep_quality: number
  concentration_level: number
  motivation_level: number
  stress_level: number
  emotional_exhaustion: number
  irritability_level: number
  teaching_pleasure: number
  colleague_support: number
  leisure_time: number
  relationship_impact: number
  social_life_quality: number
  extreme_fatigue: boolean
  cynicism: boolean
  performance_drop: boolean
  sleep_issues: boolean
  created_at: string
  updated_at: string
}

interface DimensionScore {
  title: string
  icon: any
  score: number
  color: string
  description: string
}

export default function ResultadoAnamnesePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<AnamnesisData | null>(null)

  useEffect(() => {
    const loadData = async () => {
      try {
        const token = localStorage.getItem('token')
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/api/anamnesis`,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        setData(response.data)
      } catch (error) {
        console.error('Erro ao carregar anamnese:', error)
        alert('Você ainda não possui uma anamnese registrada.')
        router.push('/dashboard/anamnese')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [router])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600">Carregando resultados...</p>
        </div>
      </div>
    )
  }

  if (!data) return null

  // Calcular scores por dimensão
  const physicalScore = Math.round(
    ((10 - data.physical_fatigue) + data.sleep_quality) / 2
  )

  const mentalScore = Math.round(
    (data.concentration_level + data.motivation_level + (10 - data.stress_level)) / 3
  )

  const emotionalScore = Math.round(
    ((10 - data.emotional_exhaustion) + (10 - data.irritability_level) + data.teaching_pleasure) / 3
  )

  const socialScore = Math.round(
    (data.colleague_support + data.leisure_time + (10 - data.relationship_impact) + data.social_life_quality) / 4
  )

  const burnoutIndicators = [
    data.extreme_fatigue,
    data.cynicism,
    data.performance_drop,
    data.sleep_issues
  ].filter(Boolean).length

  const dimensions: DimensionScore[] = [
    {
      title: 'Saúde Física',
      icon: Heart,
      score: physicalScore,
      color: 'blue',
      description: getScoreDescription(physicalScore)
    },
    {
      title: 'Saúde Mental',
      icon: Brain,
      score: mentalScore,
      color: 'purple',
      description: getScoreDescription(mentalScore)
    },
    {
      title: 'Saúde Emocional',
      icon: Smile,
      score: emotionalScore,
      color: 'pink',
      description: getScoreDescription(emotionalScore)
    },
    {
      title: 'Saúde Social',
      icon: Users,
      score: socialScore,
      color: 'green',
      description: getScoreDescription(socialScore)
    }
  ]

  const overallScore = Math.round(
    (physicalScore + mentalScore + emotionalScore + socialScore) / 4
  )

  function getScoreDescription(score: number): string {
    if (score >= 8) return 'Excelente'
    if (score >= 6) return 'Bom'
    if (score >= 4) return 'Regular'
    return 'Atenção necessária'
  }

  function getScoreColor(score: number): string {
    if (score >= 8) return 'text-green-600'
    if (score >= 6) return 'text-blue-600'
    if (score >= 4) return 'text-yellow-600'
    return 'text-red-600'
  }

  function getScoreIcon(score: number) {
    if (score >= 8) return TrendingUp
    if (score >= 4) return Minus
    return TrendingDown
  }

  const ScoreIcon = getScoreIcon(overallScore)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => router.push('/dashboard')}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Voltar ao Dashboard</span>
            </button>
            <div className="flex items-center gap-3">
              <Activity className="w-6 h-6 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">Resultados da Anamnese</h1>
            </div>
            <button
              onClick={() => router.push('/dashboard/anamnese')}
              className="flex items-center gap-2 text-blue-600 hover:text-blue-700 transition-colors"
            >
              <FileText className="w-5 h-5" />
              <span>Editar Anamnese</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Data da última atualização */}
        <div className="mb-6 flex items-center gap-2 text-gray-600">
          <Calendar className="w-4 h-4" />
          <span className="text-sm">
            Última atualização: {new Date(data.updated_at).toLocaleDateString('pt-BR', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </span>
        </div>

        {/* Score Geral */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl shadow-xl p-8 mb-8 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">Avaliação Geral de Saúde</h2>
              <p className="text-blue-100">
                Baseado nas 4 dimensões analisadas
              </p>
            </div>
            <div className="text-center">
              <div className="flex items-center gap-3 mb-2">
                <ScoreIcon className="w-12 h-12" />
                <span className="text-6xl font-bold">{overallScore}</span>
                <span className="text-2xl text-blue-100">/10</span>
              </div>
              <p className="text-lg font-semibold">
                {getScoreDescription(overallScore)}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Alerta de Burnout */}
        {burnoutIndicators >= 2 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-red-50 border-2 border-red-200 rounded-xl p-6 mb-8"
          >
            <div className="flex items-start gap-4">
              <AlertTriangle className="w-8 h-8 text-red-600 flex-shrink-0" />
              <div>
                <h3 className="text-lg font-bold text-red-900 mb-2">
                  ⚠️ Sinais de Burnout Detectados
                </h3>
                <p className="text-red-800 mb-3">
                  Você apresenta <strong>{burnoutIndicators} de 4</strong> indicadores de burnout.
                  Recomendamos buscar apoio profissional.
                </p>
                <div className="space-y-1 text-sm text-red-700">
                  {data.extreme_fatigue && <p>• Fadiga extrema e constante</p>}
                  {data.cynicism && <p>• Cinismo ou atitude negativa em relação ao trabalho</p>}
                  {data.performance_drop && <p>• Queda no rendimento profissional</p>}
                  {data.sleep_issues && <p>• Problemas de sono</p>}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Dimensões de Saúde */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {dimensions.map((dimension, index) => {
            const Icon = dimension.icon
            const ScoreIndicator = getScoreIcon(dimension.score)
            
            return (
              <motion.div
                key={dimension.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-br from-${dimension.color}-400 to-${dimension.color}-600 flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{dimension.title}</h3>
                      <p className={`text-sm font-semibold ${getScoreColor(dimension.score)}`}>
                        {dimension.description}
                      </p>
                    </div>
                  </div>
                  <ScoreIndicator className={`w-6 h-6 ${getScoreColor(dimension.score)}`} />
                </div>

                <div className="flex items-end gap-3">
                  <span className="text-4xl font-bold text-gray-900">{dimension.score}</span>
                  <span className="text-xl text-gray-500 mb-1">/10</span>
                </div>

                {/* Barra de progresso */}
                <div className="mt-4 w-full bg-gray-200 rounded-full h-3">
                  <div
                    className={`bg-gradient-to-r from-${dimension.color}-400 to-${dimension.color}-600 h-3 rounded-full transition-all duration-1000`}
                    style={{ width: `${(dimension.score / 10) * 100}%` }}
                  />
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Detalhes Específicos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Saúde Física */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <Heart className="w-6 h-6 text-blue-600" />
              <h3 className="text-lg font-bold text-gray-900">Indicadores Físicos</h3>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Fadiga física</span>
                <span className={`font-bold ${getScoreColor(10 - data.physical_fatigue)}`}>
                  {data.physical_fatigue}/10
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Qualidade do sono</span>
                <span className={`font-bold ${getScoreColor(data.sleep_quality)}`}>
                  {data.sleep_quality}/10
                </span>
              </div>
            </div>
          </motion.div>

          {/* Saúde Mental */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <Brain className="w-6 h-6 text-purple-600" />
              <h3 className="text-lg font-bold text-gray-900">Indicadores Mentais</h3>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Concentração</span>
                <span className={`font-bold ${getScoreColor(data.concentration_level)}`}>
                  {data.concentration_level}/10
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Motivação</span>
                <span className={`font-bold ${getScoreColor(data.motivation_level)}`}>
                  {data.motivation_level}/10
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Estresse</span>
                <span className={`font-bold ${getScoreColor(10 - data.stress_level)}`}>
                  {data.stress_level}/10
                </span>
              </div>
            </div>
          </motion.div>

          {/* Saúde Emocional */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <Smile className="w-6 h-6 text-pink-600" />
              <h3 className="text-lg font-bold text-gray-900">Indicadores Emocionais</h3>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Esgotamento emocional</span>
                <span className={`font-bold ${getScoreColor(10 - data.emotional_exhaustion)}`}>
                  {data.emotional_exhaustion}/10
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Irritabilidade</span>
                <span className={`font-bold ${getScoreColor(10 - data.irritability_level)}`}>
                  {data.irritability_level}/10
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Prazer em lecionar</span>
                <span className={`font-bold ${getScoreColor(data.teaching_pleasure)}`}>
                  {data.teaching_pleasure}/10
                </span>
              </div>
            </div>
          </motion.div>

          {/* Saúde Social */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <Users className="w-6 h-6 text-green-600" />
              <h3 className="text-lg font-bold text-gray-900">Indicadores Sociais</h3>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Apoio dos colegas</span>
                <span className={`font-bold ${getScoreColor(data.colleague_support)}`}>
                  {data.colleague_support}/10
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Tempo para lazer</span>
                <span className={`font-bold ${getScoreColor(data.leisure_time)}`}>
                  {data.leisure_time}/10
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Qualidade vida social</span>
                <span className={`font-bold ${getScoreColor(data.social_life_quality)}`}>
                  {data.social_life_quality}/10
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Recomendações */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl border border-indigo-200 p-6"
        >
          <h3 className="text-xl font-bold text-gray-900 mb-4">📋 Recomendações</h3>
          <ul className="space-y-2 text-gray-700">
            {overallScore < 5 && (
              <li>• Considere buscar apoio profissional (psicólogo ou terapeuta)</li>
            )}
            {data.stress_level > 7 && (
              <li>• Pratique técnicas de relaxamento (meditação, respiração profunda)</li>
            )}
            {data.sleep_quality < 5 && (
              <li>• Melhore sua higiene do sono (horários regulares, ambiente adequado)</li>
            )}
            {data.leisure_time < 4 && (
              <li>• Reserve mais tempo para atividades de lazer e descanso</li>
            )}
            {data.colleague_support < 5 && (
              <li>• Busque fortalecer vínculos com colegas de trabalho</li>
            )}
            <li>• Mantenha sua anamnese atualizada para acompanhar sua evolução</li>
          </ul>
        </motion.div>
      </main>
    </div>
  )
}
