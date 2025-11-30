'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  BarChart3, 
  Heart, 
  BookOpen, 
  Users, 
  GraduationCap, 
  FileText, 
  UserCircle, 
  School,
  LogOut,
  Sparkles
} from 'lucide-react'

export default function DashboardPage() {
  const router = useRouter()

  useEffect(() => {
    // Verificar se está autenticado
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/')
      return
    }
    
    // Buscar dados do usuário
    const userStr = localStorage.getItem('user')
    if (!userStr) {
      router.push('/')
      return
    }
    
    const user = JSON.parse(userStr)
    
    // Verificar fluxo de onboarding usando os dados do usuário
    const onboardingCompleted = user.onboarding_completed || user.onboardingCompleted || false
    const profileCompleted = user.profile_completed || user.profileCompleted || false
    
    // Debug
    console.log('🔍 Verificando flags:', {
      onboardingCompleted,
      profileCompleted,
      user
    })
    
    // Se não completou o onboarding, redireciona para boas-vindas
    if (!onboardingCompleted) {
      console.log('➡️ Redirecionando para onboarding...')
      router.push('/dashboard/boas-vindas')
      return
    }
    
    // Se completou onboarding mas não completou o perfil, redireciona para completar perfil
    if (!profileCompleted) {
      console.log('➡️ Redirecionando para completar perfil...')
      router.push('/dashboard/completar-perfil')
      return
    }
    
    console.log('✅ Usuário autenticado e com perfil completo!')
  }, [router])

  const dashboardCards = [
    {
      title: 'Dashboard Admin',
      description: 'KPIs, estatísticas e analytics',
      icon: BarChart3,
      color: 'from-red-500 to-pink-500',
      hoverColor: 'hover:from-red-600 hover:to-pink-600',
      route: '/dashboard/admin'
    },
    {
      title: 'Anamnese',
      description: 'Avaliação completa da sua saúde docente',
      icon: Heart,
      color: 'from-blue-500 to-cyan-500',
      hoverColor: 'hover:from-blue-600 hover:to-cyan-600',
      route: '/dashboard/anamnese'
    },
    {
      title: 'Biblioteca',
      description: 'Materiais multimídia e recursos',
      icon: BookOpen,
      color: 'from-purple-500 to-violet-500',
      hoverColor: 'hover:from-purple-600 hover:to-violet-600',
      route: '/dashboard/biblioteca'
    },
    {
      title: 'RedeEja',
      description: 'Rede social de educadores',
      icon: Users,
      color: 'from-green-500 to-emerald-500',
      hoverColor: 'hover:from-green-600 hover:to-emerald-600',
      route: '/dashboard/redeeja'
    },
    {
      title: 'EduEja',
      description: 'Cursos e capacitações',
      icon: GraduationCap,
      color: 'from-yellow-500 to-orange-500',
      hoverColor: 'hover:from-yellow-600 hover:to-orange-600',
      route: '/dashboard/edueja'
    },
    {
      title: 'Narrativas',
      description: 'Compartilhe suas experiências',
      icon: FileText,
      color: 'from-pink-500 to-rose-500',
      hoverColor: 'hover:from-pink-600 hover:to-rose-600',
      route: '/dashboard/narrativas'
    },
    {
      title: 'Meu Perfil',
      description: 'Atualize suas informações',
      icon: UserCircle,
      color: 'from-indigo-500 to-purple-500',
      hoverColor: 'hover:from-indigo-600 hover:to-purple-600',
      route: '/dashboard/perfil'
    },
    {
      title: 'Alunos EJA',
      description: 'Cadastro e estatísticas',
      icon: School,
      color: 'from-teal-500 to-cyan-500',
      hoverColor: 'hover:from-teal-600 hover:to-cyan-600',
      route: '/dashboard/alunos-eja'
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Sparkles className="w-8 h-8 text-violet-600" />
              <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">EJAcomCuidado</h1>
            </div>
            <button
              onClick={() => {
                localStorage.removeItem('token')
                localStorage.removeItem('user')
                localStorage.removeItem('profile_completed')
                localStorage.removeItem('onboarding_completed')
                router.push('/')
              }}
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Sair
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-3">
            <Sparkles className="w-10 h-10 text-violet-600" />
            Bem-vindo ao Dashboard!
          </h2>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {dashboardCards.map((card, index) => {
              const IconComponent = card.icon
              return (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => router.push(card.route)}
                  className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-all cursor-pointer border border-gray-100 group"
                >
                  <div className={`w-14 h-14 rounded-lg bg-gradient-to-br ${card.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <IconComponent className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{card.title}</h3>
                  <p className="text-gray-600 mb-4 text-sm">{card.description}</p>
                  <button className={`w-full py-2.5 bg-gradient-to-r ${card.color} ${card.hoverColor} text-white rounded-lg transition-all font-medium`}>
                    Acessar
                  </button>
                </motion.div>
              )
            })}
          </div>
        </motion.div>
      </main>
    </div>
  )
}
