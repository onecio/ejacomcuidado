'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Heart, Brain, Smile, Users, Sparkles, ArrowRight, MessageSquare } from 'lucide-react'

const healthDimensions = [
  {
    id: 1,
    title: 'Saúde Física',
    icon: Heart,
    color: 'from-blue-500 to-cyan-500',
    summary: 'Cuidar do corpo é essencial para o bem-estar no trabalho.',
    details: 'A saúde física envolve a condição geral do corpo, incluindo ausência de doenças, capacidade funcional, energia e vitalidade. Para educadores, isso significa ter disposição para lecionar, resistência para jornadas longas e capacidade de lidar com o desgaste físico da profissão.'
  },
  {
    id: 2,
    title: 'Saúde Mental',
    icon: Brain,
    color: 'from-purple-500 to-pink-500',
    summary: 'Clareza mental e concentração para ensinar com excelência.',
    details: 'Refere-se ao estado psicológico e cognitivo, incluindo capacidade de concentração, memória, tomada de decisões e processamento de informações. Educadores necessitam de mente ativa e saudável para planejar aulas, avaliar alunos e adaptar metodologias.'
  },
  {
    id: 3,
    title: 'Saúde Emocional',
    icon: Smile,
    color: 'from-rose-500 to-orange-500',
    summary: 'Equilíbrio emocional para enfrentar os desafios diários.',
    details: 'Diz respeito à capacidade de reconhecer, expressar e gerenciar emoções de forma saudável. Inclui autoconhecimento, resiliência emocional, capacidade de lidar com frustrações e manter motivação. É fundamental para evitar burnout e exaustão emocional.'
  },
  {
    id: 4,
    title: 'Saúde Social',
    icon: Users,
    color: 'from-green-500 to-emerald-500',
    summary: 'Conexões significativas fortalecem o trabalho educacional.',
    details: 'Envolve a qualidade dos relacionamentos interpessoais, apoio social, senso de pertencimento e capacidade de trabalhar em equipe. Para educadores, isso inclui relacionamento com colegas, gestão, alunos e comunidade escolar.'
  }
]

export default function BoasVindasPage() {
  const router = useRouter()
  const [expandedCard, setExpandedCard] = useState<number | null>(null)
  const [reflection, setReflection] = useState('')

  const handleContinue = () => {
    // Salvar resposta reflexiva se houver
    if (reflection) {
      localStorage.setItem('welcome_reflection', reflection)
    }
    // Marcar onboarding como completo
    localStorage.setItem('onboarding_completed', 'true')
    // Redirecionar para cadastro complementar
    router.push('/dashboard/completar-perfil')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex justify-center mb-4">
            <Sparkles className="w-20 h-20 text-cyan-400" />
          </div>
          <h1 className="text-5xl font-bold text-white mb-4">
            Seja Bem-vindo(a) à <span className="bg-gradient-to-r from-cyan-300 to-pink-300 bg-clip-text text-transparent">EJAcomCuidado</span>!
          </h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto">
            Uma plataforma dedicada ao cuidado integral da saúde docente no contexto da EJA
          </p>
        </motion.div>

        {/* Conceito de Saúde Docente */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 mb-8 border border-white/20"
        >
          <div className="flex items-center gap-3 mb-4">
            <Heart className="w-8 h-8 text-cyan-400" />
            <h2 className="text-3xl font-bold text-white">O que é Saúde Docente?</h2>
          </div>
          <p className="text-white/90 text-lg leading-relaxed">
            A saúde docente vai muito além da ausência de doenças. É um estado de completo bem-estar 
            <strong> físico, mental, emocional e social</strong> que permite ao educador desempenhar 
            suas funções com plenitude, satisfação e qualidade de vida. Nossa plataforma foi criada 
            para ajudar você a avaliar, monitorar e promover todos esses aspectos da sua saúde.
          </p>
        </motion.div>

        {/* Pergunta Reflexiva */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 mb-10 border border-white/20"
        >
          <div className="flex items-center gap-3 mb-4">
            <MessageSquare className="w-7 h-7 text-cyan-400" />
            <h3 className="text-2xl font-bold text-white">Uma Reflexão Inicial</h3>
          </div>
          <p className="text-white/90 mb-4">
            Como você avalia sua saúde e bem-estar no contexto do seu trabalho como educador(a)?
          </p>
          <textarea
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            className="w-full p-4 rounded-xl bg-white/20 border border-white/30 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-cyan-400 min-h-[120px] resize-none"
            placeholder="Compartilhe suas reflexões... (opcional)"
          />
        </motion.div>

        {/* 4 Dimensões da Saúde - Grid 2x2 */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mb-10"
        >
          <h2 className="text-3xl font-bold text-white mb-6 text-center">
            As 4 Dimensões da Saúde Docente
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            {healthDimensions.map((dimension, index) => {
              const IconComponent = dimension.icon
              return (
                <motion.div
                  key={dimension.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className={`bg-gradient-to-br ${dimension.color} rounded-2xl p-6 cursor-pointer transform transition-all hover:scale-105 hover:shadow-2xl border border-white/20`}
                  onClick={() => setExpandedCard(expandedCard === dimension.id ? null : dimension.id)}
                >
                  <div className="flex items-center gap-4 mb-4">
                    <IconComponent className="w-12 h-12 text-white" />
                    <h3 className="text-2xl font-bold text-white">{dimension.title}</h3>
                  </div>
                  
                  <p className="text-white/90 mb-4">{dimension.summary}</p>
                  
                  {expandedCard === dimension.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-white/20 backdrop-blur-sm rounded-xl p-4 mt-4"
                    >
                      <p className="text-white text-sm leading-relaxed">
                        {dimension.details}
                      </p>
                    </motion.div>
                  )}
                  
                  <button className="mt-4 text-white/80 text-sm hover:text-white transition-colors flex items-center gap-2">
                    {expandedCard === dimension.id ? '▲ Recolher' : '▼ Ler mais'}
                  </button>
                </motion.div>
              )
            })}
          </div>
        </motion.div>

        {/* Botão Continuar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="text-center"
        >
          <button
            onClick={handleContinue}
            className="px-12 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xl font-bold rounded-full hover:from-cyan-600 hover:to-blue-700 transform hover:scale-105 transition-all shadow-2xl flex items-center gap-3 mx-auto"
          >
            Continuar para o Cadastro
            <ArrowRight className="w-6 h-6" />
          </button>
          <p className="text-white/60 mt-4 text-sm">
            Vamos completar seu perfil para personalizar sua experiência
          </p>
        </motion.div>
      </div>
    </div>
  )
}
