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
  FileText, 
  ArrowLeft, 
  ArrowRight, 
  Check,
  Loader2,
  Activity,
  Info,
  ShieldAlert
} from 'lucide-react'
import axios from 'axios'

type Section = 'fisica' | 'mental' | 'emocional' | 'social' | 'burnout' | 'observacoes'

interface AnamnesisData {
  physical_fatigue: number
  physical_pain: any
  appetite_changes: string
  sleep_quality: number
  physical_diagnosis: string
  concentration_level: number
  motivation_level: number
  anxiety_attacks: boolean
  stress_level: number
  emotional_exhaustion: number
  irritability_level: number
  crying_episodes: boolean
  teaching_pleasure: number
  colleague_support: number
  leisure_time: number
  relationship_impact: number
  social_life_quality: number
  extreme_fatigue: boolean
  cynicism: boolean
  performance_drop: boolean
  sleep_issues: boolean
  additional_notes: string
}

export default function AnamnesePage() {
  const router = useRouter()
  const [currentSection, setCurrentSection] = useState<Section>('fisica')
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [hasExistingData, setHasExistingData] = useState(false)
  
  const [formData, setFormData] = useState<AnamnesisData>({
    // Saúde Física
    physical_fatigue: 5,
    physical_pain: { head: false, back: false, frequency: 'never' },
    appetite_changes: '',
    sleep_quality: 5,
    physical_diagnosis: '',
    
    // Saúde Mental
    concentration_level: 5,
    motivation_level: 5,
    anxiety_attacks: false,
    stress_level: 5,
    
    // Saúde Emocional
    emotional_exhaustion: 5,
    irritability_level: 5,
    crying_episodes: false,
    teaching_pleasure: 5,
    
    // Saúde Social
    colleague_support: 5,
    leisure_time: 5,
    relationship_impact: 5,
    social_life_quality: 5,
    
    // Burnout
    extreme_fatigue: false,
    cynicism: false,
    performance_drop: false,
    sleep_issues: false,
    
    // Observações
    additional_notes: ''
  })

  const sections = [
    { id: 'fisica' as Section, title: 'Saúde Física', icon: Heart, color: 'blue' },
    { id: 'mental' as Section, title: 'Saúde Mental', icon: Brain, color: 'purple' },
    { id: 'emocional' as Section, title: 'Saúde Emocional', icon: Smile, color: 'pink' },
    { id: 'social' as Section, title: 'Saúde Social', icon: Users, color: 'green' },
    { id: 'burnout' as Section, title: 'Burnout & Ansiedade', icon: AlertTriangle, color: 'yellow' },
    { id: 'observacoes' as Section, title: 'Observações', icon: FileText, color: 'indigo' }
  ]

  // Carregar dados existentes
  useEffect(() => {
    const loadExistingData = async () => {
      try {
        setLoading(true)
        const token = localStorage.getItem('token')
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/api/anamnesis`,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        
        if (response.data) {
          setFormData(response.data)
          setHasExistingData(true)
        }
      } catch (error: any) {
        if (error.response?.status !== 404) {
          console.error('Erro ao carregar anamnese:', error)
        }
      } finally {
        setLoading(false)
      }
    }

    loadExistingData()
  }, [])

  const currentIndex = sections.findIndex(s => s.id === currentSection)
  const currentSectionData = sections[currentIndex]
  const IconComponent = currentSectionData.icon

  const handleNext = () => {
    if (currentIndex < sections.length - 1) {
      setCurrentSection(sections[currentIndex + 1].id)
    }
  }

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentSection(sections[currentIndex - 1].id)
    }
  }

  const handleSubmit = async () => {
    try {
      setSubmitting(true)
      const token = localStorage.getItem('token')
      
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/api/anamnesis`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      
      alert('✅ Anamnese salva com sucesso!')
      router.push('/dashboard/anamnese/resultado')
    } catch (error) {
      console.error('Erro ao salvar anamnese:', error)
      alert('❌ Erro ao salvar anamnese. Tente novamente.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600">Carregando anamnese...</p>
        </div>
      </div>
    )
  }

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
              <span>Voltar</span>
            </button>
            <div className="flex items-center gap-3">
              <Activity className="w-6 h-6 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">Anamnese Docente</h1>
            </div>
            <div className="w-24"></div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {hasExistingData && (
          <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <p className="text-blue-800 text-sm">
              Você já possui uma anamnese registrada. As alterações irão atualizar seus dados.
            </p>
          </div>
        )}

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between mb-4">
            {sections.map((section, index) => {
              const SectionIcon = section.icon
              return (
                <div key={section.id} className="flex flex-col items-center flex-1">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                      index <= currentIndex
                        ? `bg-${section.color}-500 text-white shadow-lg`
                        : 'bg-gray-200 text-gray-400'
                    }`}
                  >
                    {index < currentIndex ? (
                      <Check className="w-6 h-6" />
                    ) : (
                      <SectionIcon className="w-6 h-6" />
                    )}
                  </div>
                  <span className="text-xs mt-2 text-center hidden md:block max-w-[80px] text-gray-700 font-medium">
                    {section.title}
                  </span>
                </div>
              )
            })}
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div
              className={`bg-gradient-to-r from-${currentSectionData.color}-400 to-${currentSectionData.color}-600 h-2.5 rounded-full transition-all duration-500`}
              style={{ width: `${((currentIndex + 1) / sections.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Form Content */}
        <motion.div
          key={currentSection}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="bg-white rounded-2xl shadow-lg p-8 mb-6"
        >
          <div className="flex items-center gap-4 mb-8 pb-6 border-b-2 border-gray-200">
            <div className={`w-16 h-16 rounded-xl bg-gradient-to-br from-${currentSectionData.color}-400 to-${currentSectionData.color}-600 flex items-center justify-center shadow-lg`}>
              <IconComponent className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-blue-600">
              {currentSectionData.title}
            </h2>
          </div>

          <div className="space-y-6">
            {/* SAÚDE FÍSICA */}
            {currentSection === 'fisica' && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-3">
                    Nível de fadiga física (0 = nenhuma, 10 = extrema)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={formData.physical_fatigue}
                    onChange={(e) => setFormData({ ...formData, physical_fatigue: parseInt(e.target.value) })}
                    className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                  />
                  <div className="flex justify-between text-sm text-gray-600 mt-1">
                    <span>Nenhuma (0)</span>
                    <span className="font-bold text-blue-600">{formData.physical_fatigue}</span>
                    <span>Extrema (10)</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-3">
                    Qualidade do sono (0 = péssima, 10 = excelente)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={formData.sleep_quality}
                    onChange={(e) => setFormData({ ...formData, sleep_quality: parseInt(e.target.value) })}
                    className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-sm text-gray-600 mt-1">
                    <span>Péssima (0)</span>
                    <span className="font-bold text-blue-600">{formData.sleep_quality}</span>
                    <span>Excelente (10)</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-3">
                    Mudanças no apetite
                  </label>
                  <select
                    value={formData.appetite_changes}
                    onChange={(e) => setFormData({ ...formData, appetite_changes: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                  >
                    <option value="">Selecione...</option>
                    <option value="nenhuma">Nenhuma mudança</option>
                    <option value="diminuicao">Diminuição do apetite</option>
                    <option value="aumento">Aumento do apetite</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-3">
                    Diagnósticos médicos relacionados (opcional)
                  </label>
                  <textarea
                    value={formData.physical_diagnosis}
                    onChange={(e) => setFormData({ ...formData, physical_diagnosis: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                    rows={3}
                    placeholder="Ex: hipertensão, diabetes, problemas de coluna..."
                  />
                </div>
              </>
            )}

            {/* SAÚDE MENTAL */}
            {currentSection === 'mental' && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-3">
                    Nível de concentração (0 = muito baixo, 10 = excelente)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={formData.concentration_level}
                    onChange={(e) => setFormData({ ...formData, concentration_level: parseInt(e.target.value) })}
                    className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-sm text-gray-600 mt-1">
                    <span>Muito baixo (0)</span>
                    <span className="font-bold text-purple-600">{formData.concentration_level}</span>
                    <span>Excelente (10)</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-3">
                    Nível de motivação (0 = nenhuma, 10 = muito motivado)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={formData.motivation_level}
                    onChange={(e) => setFormData({ ...formData, motivation_level: parseInt(e.target.value) })}
                    className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-sm text-gray-600 mt-1">
                    <span>Nenhuma (0)</span>
                    <span className="font-bold text-purple-600">{formData.motivation_level}</span>
                    <span>Muito motivado (10)</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-3">
                    Nível de estresse (0 = nenhum, 10 = extremo)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={formData.stress_level}
                    onChange={(e) => setFormData({ ...formData, stress_level: parseInt(e.target.value) })}
                    className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-sm text-gray-600 mt-1">
                    <span>Nenhum (0)</span>
                    <span className="font-bold text-purple-600">{formData.stress_level}</span>
                    <span>Extremo (10)</span>
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.anxiety_attacks}
                      onChange={(e) => setFormData({ ...formData, anxiety_attacks: e.target.checked })}
                      className="w-5 h-5 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                    />
                    <span className="text-sm font-semibold text-gray-800">
                      Tenho crises de ansiedade
                    </span>
                  </label>
                </div>
              </>
            )}

            {/* SAÚDE EMOCIONAL */}
            {currentSection === 'emocional' && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-3">
                    Nível de esgotamento emocional (0 = nenhum, 10 = extremo)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={formData.emotional_exhaustion}
                    onChange={(e) => setFormData({ ...formData, emotional_exhaustion: parseInt(e.target.value) })}
                    className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-sm text-gray-600 mt-1">
                    <span>Nenhum (0)</span>
                    <span className="font-bold text-pink-600">{formData.emotional_exhaustion}</span>
                    <span>Extremo (10)</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-3">
                    Nível de irritabilidade (0 = calmo, 10 = muito irritado)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={formData.irritability_level}
                    onChange={(e) => setFormData({ ...formData, irritability_level: parseInt(e.target.value) })}
                    className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-sm text-gray-600 mt-1">
                    <span>Calmo (0)</span>
                    <span className="font-bold text-pink-600">{formData.irritability_level}</span>
                    <span>Muito irritado (10)</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-3">
                    Prazer em lecionar (0 = nenhum, 10 = muito prazer)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={formData.teaching_pleasure}
                    onChange={(e) => setFormData({ ...formData, teaching_pleasure: parseInt(e.target.value) })}
                    className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-sm text-gray-600 mt-1">
                    <span>Nenhum (0)</span>
                    <span className="font-bold text-pink-600">{formData.teaching_pleasure}</span>
                    <span>Muito prazer (10)</span>
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.crying_episodes}
                      onChange={(e) => setFormData({ ...formData, crying_episodes: e.target.checked })}
                      className="w-5 h-5 text-pink-600 border-gray-300 rounded focus:ring-pink-500"
                    />
                    <span className="text-sm font-semibold text-gray-800">
                      Tenho episódios de choro frequentes
                    </span>
                  </label>
                </div>
              </>
            )}

            {/* SAÚDE SOCIAL */}
            {currentSection === 'social' && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-3">
                    Apoio dos colegas (0 = nenhum, 10 = muito apoio)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={formData.colleague_support}
                    onChange={(e) => setFormData({ ...formData, colleague_support: parseInt(e.target.value) })}
                    className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-sm text-gray-600 mt-1">
                    <span>Nenhum (0)</span>
                    <span className="font-bold text-green-600">{formData.colleague_support}</span>
                    <span>Muito apoio (10)</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-3">
                    Tempo para lazer (0 = nenhum, 10 = muito tempo)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={formData.leisure_time}
                    onChange={(e) => setFormData({ ...formData, leisure_time: parseInt(e.target.value) })}
                    className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-sm text-gray-600 mt-1">
                    <span>Nenhum (0)</span>
                    <span className="font-bold text-green-600">{formData.leisure_time}</span>
                    <span>Muito tempo (10)</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-3">
                    Impacto no relacionamento familiar (0 = nenhum, 10 = muito impacto negativo)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={formData.relationship_impact}
                    onChange={(e) => setFormData({ ...formData, relationship_impact: parseInt(e.target.value) })}
                    className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-sm text-gray-600 mt-1">
                    <span>Nenhum (0)</span>
                    <span className="font-bold text-green-600">{formData.relationship_impact}</span>
                    <span>Muito impacto (10)</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-3">
                    Qualidade da vida social (0 = péssima, 10 = excelente)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={formData.social_life_quality}
                    onChange={(e) => setFormData({ ...formData, social_life_quality: parseInt(e.target.value) })}
                    className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-sm text-gray-600 mt-1">
                    <span>Péssima (0)</span>
                    <span className="font-bold text-green-600">{formData.social_life_quality}</span>
                    <span>Excelente (10)</span>
                  </div>
                </div>
              </>
            )}

            {/* BURNOUT */}
            {currentSection === 'burnout' && (
              <>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 flex items-start gap-3">
                  <ShieldAlert className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <p className="text-yellow-800 text-sm">
                    Os sinais abaixo são indicadores de burnout. Marque aqueles que você tem sentido.
                  </p>
                </div>

                <div className="space-y-4">
                  <label className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-yellow-400 transition-colors">
                    <input
                      type="checkbox"
                      checked={formData.extreme_fatigue}
                      onChange={(e) => setFormData({ ...formData, extreme_fatigue: e.target.checked })}
                      className="w-5 h-5 text-yellow-600 border-gray-300 rounded focus:ring-yellow-500"
                    />
                    <span className="text-sm font-semibold text-gray-800">
                      Fadiga extrema e constante
                    </span>
                  </label>

                  <label className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-yellow-400 transition-colors">
                    <input
                      type="checkbox"
                      checked={formData.cynicism}
                      onChange={(e) => setFormData({ ...formData, cynicism: e.target.checked })}
                      className="w-5 h-5 text-yellow-600 border-gray-300 rounded focus:ring-yellow-500"
                    />
                    <span className="text-sm font-semibold text-gray-800">
                      Cinismo ou atitude negativa em relação ao trabalho
                    </span>
                  </label>

                  <label className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-yellow-400 transition-colors">
                    <input
                      type="checkbox"
                      checked={formData.performance_drop}
                      onChange={(e) => setFormData({ ...formData, performance_drop: e.target.checked })}
                      className="w-5 h-5 text-yellow-600 border-gray-300 rounded focus:ring-yellow-500"
                    />
                    <span className="text-sm font-semibold text-gray-800">
                      Queda no rendimento profissional
                    </span>
                  </label>

                  <label className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-yellow-400 transition-colors">
                    <input
                      type="checkbox"
                      checked={formData.sleep_issues}
                      onChange={(e) => setFormData({ ...formData, sleep_issues: e.target.checked })}
                      className="w-5 h-5 text-yellow-600 border-gray-300 rounded focus:ring-yellow-500"
                    />
                    <span className="text-sm font-semibold text-gray-800">
                      Problemas de sono (insônia ou sono excessivo)
                    </span>
                  </label>
                </div>
              </>
            )}

            {/* OBSERVAÇÕES */}
            {currentSection === 'observacoes' && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-3">
                    Observações adicionais (opcional)
                  </label>
                  <textarea
                    value={formData.additional_notes}
                    onChange={(e) => setFormData({ ...formData, additional_notes: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-900 bg-white"
                    rows={6}
                    placeholder="Descreva qualquer outra informação relevante sobre sua saúde e bem-estar..."
                  />
                </div>

                <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4 flex items-start gap-3">
                  <Info className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
                  <p className="text-indigo-800 text-sm">
                    Suas informações são confidenciais e serão usadas apenas para análise agregada e anônima.
                  </p>
                </div>
              </>
            )}
          </div>
        </motion.div>

        {/* Navigation Buttons */}
        <div className="flex justify-between">
          <button
            onClick={handlePrevious}
            disabled={currentIndex === 0}
            className="flex items-center gap-2 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ArrowLeft className="w-5 h-5" />
            Anterior
          </button>

          {currentIndex < sections.length - 1 ? (
            <button
              onClick={handleNext}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Próximo
              <ArrowRight className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex items-center gap-2 px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <Check className="w-5 h-5" />
                  Finalizar Anamnese
                </>
              )}
            </button>
          )}
        </div>
      </main>
    </div>
  )
}
