'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  BarChart3,
  Users,
  Activity,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  ArrowLeft,
  Loader2,
  Download,
  Filter
} from 'lucide-react'
import axios from 'axios'

interface AggregatedData {
  total_responses: number
  average_scores: {
    physical_health: number
    mental_health: number
    emotional_health: number
    social_health: number
    overall: number
  }
  burnout_indicators: {
    extreme_fatigue: number
    cynicism: number
    performance_drop: number
    sleep_issues: number
    high_risk_percentage: number
  }
  distribution: {
    excellent: number  // 8-10
    good: number       // 6-7
    regular: number    // 4-5
    attention: number  // 0-3
  }
}

export default function AdminDashboardPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<AggregatedData | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    const checkAdminAndLoadData = async () => {
      try {
        const token = localStorage.getItem('token')
        const userStr = localStorage.getItem('user')
        
        if (!userStr) {
          router.push('/dashboard')
          return
        }

        const user = JSON.parse(userStr)
        
        // Verificar isAdmin (camelCase) ou is_admin (snake_case)
        const isUserAdmin = user.isAdmin || user.is_admin || false
        
        console.log('🔍 Verificando permissão admin:', {
          user,
          isAdmin: user.isAdmin,
          is_admin: user.is_admin,
          isUserAdmin
        })
        
        if (!isUserAdmin) {
          alert('❌ Acesso negado. Apenas administradores podem acessar esta página.')
          router.push('/dashboard')
          return
        }

        setIsAdmin(true)

        // Carregar dados agregados
        const apiUrl = typeof window !== 'undefined' 
          ? (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000')
          : 'http://localhost:4000'
          
        const response = await axios.get(
          `${apiUrl}/api/anamnesis/aggregated`,
          { headers: { Authorization: `Bearer ${token}` } }
        )

        setData(response.data)
      } catch (error) {
        console.error('Erro ao carregar dados:', error)
        alert('Erro ao carregar dados do dashboard.')
      } finally {
        setLoading(false)
      }
    }

    checkAdminAndLoadData()
  }, [router])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600">Carregando dashboard...</p>
        </div>
      </div>
    )
  }

  if (!isAdmin || !data) return null

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-600'
    if (score >= 6) return 'text-blue-600'
    if (score >= 4) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getScoreBgColor = (score: number) => {
    if (score >= 8) return 'from-green-400 to-green-600'
    if (score >= 6) return 'from-blue-400 to-blue-600'
    if (score >= 4) return 'from-yellow-400 to-yellow-600'
    return 'from-red-400 to-red-600'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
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
              <BarChart3 className="w-6 h-6 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">Dashboard Admin - Anamnese</h1>
            </div>
            <button
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Exportar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* KPIs Principais */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total de Respostas */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-gray-600 text-sm mb-1">Total de Respostas</h3>
            <p className="text-3xl font-bold text-gray-900">{data.total_responses}</p>
          </motion.div>

          {/* Score Geral Médio */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${getScoreBgColor(data.average_scores.overall)} flex items-center justify-center`}>
                <Activity className="w-6 h-6 text-white" />
              </div>
              {data.average_scores.overall >= 6 ? (
                <TrendingUp className="w-6 h-6 text-green-600" />
              ) : (
                <TrendingDown className="w-6 h-6 text-red-600" />
              )}
            </div>
            <h3 className="text-gray-600 text-sm mb-1">Score Geral Médio</h3>
            <p className={`text-3xl font-bold ${getScoreColor(data.average_scores.overall)}`}>
              {data.average_scores.overall.toFixed(1)}
              <span className="text-lg text-gray-500">/10</span>
            </p>
          </motion.div>

          {/* Alto Risco de Burnout */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-white" />
              </div>
              <TrendingDown className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-gray-600 text-sm mb-1">Alto Risco Burnout</h3>
            <p className="text-3xl font-bold text-red-600">
              {data.burnout_indicators.high_risk_percentage.toFixed(1)}%
            </p>
          </motion.div>

          {/* Melhor Dimensão */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <BarChart3 className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-gray-600 text-sm mb-1">Melhor Dimensão</h3>
            <p className="text-xl font-bold text-gray-900">
              {getBestDimension(data.average_scores)}
            </p>
          </motion.div>
        </div>

        {/* Médias por Dimensão */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <DimensionCard
            title="Saúde Física"
            score={data.average_scores.physical_health}
            color="blue"
            delay={0}
          />
          <DimensionCard
            title="Saúde Mental"
            score={data.average_scores.mental_health}
            color="purple"
            delay={0.1}
          />
          <DimensionCard
            title="Saúde Emocional"
            score={data.average_scores.emotional_health}
            color="pink"
            delay={0.2}
          />
          <DimensionCard
            title="Saúde Social"
            score={data.average_scores.social_health}
            color="green"
            delay={0.3}
          />
        </div>

        {/* Gráficos e Distribuições */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Distribuição de Scores */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h3 className="text-xl font-bold text-gray-900 mb-6">Distribuição de Scores</h3>
            <div className="space-y-4">
              <DistributionBar
                label="Excelente (8-10)"
                value={data.distribution.excellent}
                total={data.total_responses}
                color="green"
              />
              <DistributionBar
                label="Bom (6-7)"
                value={data.distribution.good}
                total={data.total_responses}
                color="blue"
              />
              <DistributionBar
                label="Regular (4-5)"
                value={data.distribution.regular}
                total={data.total_responses}
                color="yellow"
              />
              <DistributionBar
                label="Atenção (0-3)"
                value={data.distribution.attention}
                total={data.total_responses}
                color="red"
              />
            </div>
          </motion.div>

          {/* Indicadores de Burnout */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h3 className="text-xl font-bold text-gray-900 mb-6">Indicadores de Burnout</h3>
            <div className="space-y-4">
              <BurnoutIndicator
                label="Fadiga Extrema"
                count={data.burnout_indicators.extreme_fatigue}
                total={data.total_responses}
              />
              <BurnoutIndicator
                label="Cinismo"
                count={data.burnout_indicators.cynicism}
                total={data.total_responses}
              />
              <BurnoutIndicator
                label="Queda de Rendimento"
                count={data.burnout_indicators.performance_drop}
                total={data.total_responses}
              />
              <BurnoutIndicator
                label="Problemas de Sono"
                count={data.burnout_indicators.sleep_issues}
                total={data.total_responses}
              />
            </div>
          </motion.div>
        </div>

        {/* Alertas e Recomendações */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-orange-50 to-red-50 border border-orange-200 rounded-xl p-6"
        >
          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-orange-600" />
            Análise e Recomendações
          </h3>
          <ul className="space-y-2 text-gray-700">
            {data.burnout_indicators.high_risk_percentage > 30 && (
              <li className="flex items-start gap-2">
                <span className="text-red-600 font-bold">•</span>
                <span>
                  <strong>Alto percentual de risco de burnout ({data.burnout_indicators.high_risk_percentage.toFixed(1)}%):</strong> Considere implementar programas de apoio psicológico e bem-estar docente.
                </span>
              </li>
            )}
            {data.average_scores.overall < 6 && (
              <li className="flex items-start gap-2">
                <span className="text-orange-600 font-bold">•</span>
                <span>
                  <strong>Score geral abaixo do ideal:</strong> Recomenda-se ações institucionais para melhorar as condições de trabalho.
                </span>
              </li>
            )}
            {data.average_scores.mental_health < 5 && (
              <li className="flex items-start gap-2">
                <span className="text-orange-600 font-bold">•</span>
                <span>
                  <strong>Saúde mental crítica:</strong> Considere workshops sobre gerenciamento de estresse e técnicas de relaxamento.
                </span>
              </li>
            )}
            <li className="flex items-start gap-2">
              <span className="text-blue-600 font-bold">•</span>
              <span>
                Incentive os docentes a manterem suas anamneses atualizadas para acompanhamento longitudinal.
              </span>
            </li>
          </ul>
        </motion.div>
      </main>
    </div>
  )
}

// Componentes auxiliares
function DimensionCard({ title, score, color, delay }: any) {
  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-600'
    if (score >= 6) return 'text-blue-600'
    if (score >= 4) return 'text-yellow-600'
    return 'text-red-600'
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="bg-white rounded-xl shadow-lg p-6"
    >
      <h4 className="text-gray-700 font-semibold mb-3">{title}</h4>
      <div className="flex items-end gap-2 mb-3">
        <span className={`text-4xl font-bold ${getScoreColor(score)}`}>
          {score.toFixed(1)}
        </span>
        <span className="text-xl text-gray-500 mb-1">/10</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2.5">
        <div
          className={`bg-gradient-to-r from-${color}-400 to-${color}-600 h-2.5 rounded-full transition-all duration-1000`}
          style={{ width: `${(score / 10) * 100}%` }}
        />
      </div>
    </motion.div>
  )
}

function DistributionBar({ label, value, total, color }: any) {
  const percentage = total > 0 ? (value / total) * 100 : 0

  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="font-medium text-gray-700">{label}</span>
        <span className="text-gray-600">
          {value} ({percentage.toFixed(1)}%)
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-3">
        <div
          className={`bg-gradient-to-r from-${color}-400 to-${color}-600 h-3 rounded-full transition-all duration-1000`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

function BurnoutIndicator({ label, count, total }: any) {
  const percentage = total > 0 ? (count / total) * 100 : 0
  const isHigh = percentage > 40

  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="font-medium text-gray-700">{label}</span>
        <span className={`font-semibold ${isHigh ? 'text-red-600' : 'text-gray-600'}`}>
          {count} ({percentage.toFixed(1)}%)
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-3">
        <div
          className={`${
            isHigh ? 'bg-gradient-to-r from-red-400 to-red-600' : 'bg-gradient-to-r from-orange-400 to-orange-600'
          } h-3 rounded-full transition-all duration-1000`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

function getBestDimension(scores: any): string {
  const dimensions = [
    { name: 'Física', value: scores.physical_health },
    { name: 'Mental', value: scores.mental_health },
    { name: 'Emocional', value: scores.emotional_health },
    { name: 'Social', value: scores.social_health }
  ]

  const best = dimensions.reduce((prev, current) =>
    current.value > prev.value ? current : prev
  )

  return `${best.name} (${best.value.toFixed(1)})`
}
