'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { FaArrowLeft, FaSearch, FaPlay, FaClock, FaStar, FaCertificate, FaBook, FaFilter } from 'react-icons/fa'
import { Target, Monitor, Heart, PencilLine, Sparkles, GraduationCap, BarChart3, BookOpen, CheckCircle } from 'lucide-react'
import axios from 'axios'

interface Course {
  id: string
  title: string
  description: string
  instructor: string
  category: string
  thumbnail: string
  rating: number
  students_count: number
  duration: string
  level: string
  price: string
  created_at: string
}

// Helper para renderizar ícones
function renderIcon(iconName: string, className: string = 'w-8 h-8') {
  const icons: Record<string, any> = {
    target: Target,
    monitor: Monitor,
    heart: Heart,
    pencil: PencilLine,
    sparkles: Sparkles,
    graduation: GraduationCap,
    chart: BarChart3,
    book: BookOpen,
  }
  
  const IconComponent = icons[iconName] || BookOpen
  return <IconComponent className={className} />
}

function getMockCourses(): Course[] {
  return [
    {
      id: '1',
      title: 'Metodologias Ativas para EJA',
      instructor: 'Prof. Dr. Carlos Silva',
      category: 'pedagogia',
      thumbnail: 'target',
      rating: 4.8,
      students_count: 1234,
      duration: '8h',
      level: 'Intermediário',
      price: 'Gratuito',
      description: 'Aprenda as melhores técnicas de metodologias ativas aplicadas à Educação de Jovens e Adultos',
      created_at: new Date().toISOString()
    },
    {
      id: '2',
      title: 'Ferramentas Digitais na Educação',
      instructor: 'Profa. Ana Paula',
      category: 'tecnologia',
      thumbnail: 'monitor',
      rating: 4.9,
      students_count: 2156,
      duration: '12h',
      level: 'Básico',
      price: 'Gratuito',
      description: 'Domine ferramentas digitais para transformar suas aulas e engajar seus alunos',
      created_at: new Date().toISOString()
    },
    {
      id: '3',
      title: 'Prevenção de Burnout Docente',
      instructor: 'Dr. João Santos',
      category: 'bem-estar',
      thumbnail: 'heart',
      rating: 4.7,
      students_count: 892,
      duration: '6h',
      level: 'Básico',
      price: 'Gratuito',
      description: 'Estratégias práticas para prevenir o burnout e manter o equilíbrio emocional',
      created_at: new Date().toISOString()
    },
    {
      id: '4',
      title: 'Alfabetização de Adultos',
      instructor: 'Profa. Maria Eduarda',
      category: 'pedagogia',
      thumbnail: 'pencil',
      rating: 4.9,
      students_count: 1543,
      duration: '10h',
      level: 'Avançado',
      price: 'Gratuito',
      description: 'Técnicas especializadas em alfabetização de jovens e adultos',
      created_at: new Date().toISOString()
    },
    {
      id: '5',
      title: 'Gestão de Sala de Aula EJA',
      instructor: 'Prof. Roberto Lima',
      category: 'gestao',
      thumbnail: 'target',
      rating: 4.6,
      students_count: 967,
      duration: '5h',
      level: 'Intermediário',
      price: 'Gratuito',
      description: 'Aprenda a gerenciar sua sala de aula com eficiência e empatia',
      created_at: new Date().toISOString()
    },
    {
      id: '6',
      title: 'Mindfulness para Educadores',
      instructor: 'Dra. Juliana Costa',
      category: 'bem-estar',
      thumbnail: 'sparkles',
      rating: 4.8,
      students_count: 1129,
      duration: '4h',
      level: 'Básico',
      price: 'Gratuito',
      description: 'Práticas de mindfulness aplicadas ao contexto educacional',
      created_at: new Date().toISOString()
    }
  ]
}

export default function EduEjaPage() {
  const router = useRouter()
  const [selectedCategory, setSelectedCategory] = useState('todos')
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'

  const categories = [
    { id: 'todos', name: 'Todos', icon: 'graduation' },
    { id: 'pedagogia', name: 'Pedagogia', icon: 'graduation' },
    { id: 'tecnologia', name: 'Tecnologia', icon: 'monitor' },
    { id: 'bem-estar', name: 'Bem-estar', icon: 'heart' },
    { id: 'gestao', name: 'Gestão', icon: 'chart' }
  ]

  useEffect(() => {
    loadCourses()
  }, [selectedCategory, searchTerm])

  const loadCourses = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      
      if (selectedCategory !== 'todos') {
        params.append('category', selectedCategory)
      }
      
      if (searchTerm) {
        params.append('search', searchTerm)
      }
      
      const response = await axios.get(`${API_URL}/api/courses?${params.toString()}`)
      setCourses(response.data.courses || [])
    } catch (error) {
      console.error('❌ Erro ao carregar cursos:', error)
      setCourses(getMockCourses())
    } finally {
      setLoading(false)
    }
  }

  const handleEnroll = async (courseId: string) => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        alert('Você precisa estar logado para se matricular')
        return
      }
      
      await axios.post(
        `${API_URL}/api/courses/enroll`,
        { course_id: courseId },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      
      alert('Matrícula realizada com sucesso!')
      loadCourses() // Recarregar para atualizar contador
    } catch (error: any) {
      if (error.response?.data?.error) {
        alert(error.response.data.error)
      } else {
        alert('Erro ao se matricular. Tente novamente.')
      }
    }
  }

  const filteredCourses = courses

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-orange-50">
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
              <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-600 to-orange-600">
                EduEja
              </h1>
            </div>
            
            <div className="relative hidden md:block">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar cursos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-full focus:ring-2 focus:ring-yellow-500 focus:border-transparent w-80"
              />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-yellow-500 to-orange-600 rounded-2xl p-8 md:p-12 text-white mb-8"
        >
          <div className="max-w-3xl">
            <h2 className="text-4xl font-bold mb-4">
              Capacite-se e Transforme sua Prática Docente
            </h2>
            <p className="text-xl mb-6 text-yellow-50">
              Cursos gratuitos e certificados para educadores da EJA
            </p>
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-lg backdrop-blur">
                <FaBook />
                <span>100% Online</span>
              </div>
              <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-lg backdrop-blur">
                <FaCertificate />
                <span>Certificados</span>
              </div>
              <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-lg backdrop-blur">
                <FaClock />
                <span>No seu ritmo</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6 text-center">
            <div className="flex items-center justify-center text-gray-700 mb-2">
              <BookOpen className="w-8 h-8" />
            </div>
            <div className="text-2xl font-bold text-gray-900">45</div>
            <div className="text-sm text-gray-500">Cursos Disponíveis</div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 text-center">
            <div className="flex items-center justify-center text-gray-700 mb-2">
              <GraduationCap className="w-8 h-8" />
            </div>
            <div className="text-2xl font-bold text-gray-900">12.5k</div>
            <div className="text-sm text-gray-500">Alunos Ativos</div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 text-center">
            <div className="flex items-center justify-center text-gray-700 mb-2">
              <Sparkles className="w-8 h-8" />
            </div>
            <div className="text-2xl font-bold text-gray-900">4.8</div>
            <div className="text-sm text-gray-500">Avaliação Média</div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 text-center">
            <div className="flex items-center justify-center text-gray-700 mb-2">
              <GraduationCap className="w-8 h-8" />
            </div>
            <div className="text-2xl font-bold text-gray-900">8.2k</div>
            <div className="text-sm text-gray-500">Certificados Emitidos</div>
          </div>
        </div>

        {/* Categories */}
        <div className="mb-8">
          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <FaFilter />
            Categorias
          </h3>
          <div className="flex flex-wrap gap-3">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-gradient-to-r from-yellow-500 to-orange-600 text-white shadow-lg'
                    : 'bg-white text-gray-700 hover:shadow-md'
                }`}
              >
                <span className="text-xl">{renderIcon(cat.icon, 'w-5 h-5')}</span>
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Courses Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500"></div>
            <p className="mt-4 text-gray-600">Carregando cursos...</p>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="text-center py-12">
            <div className="flex items-center justify-center text-gray-400 mb-4">
              <BookOpen className="w-16 h-16" />
            </div>
            <p className="text-gray-500">Nenhum curso encontrado</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map(course => (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.02 }}
                className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow cursor-pointer"
              >
                {/* Thumbnail */}
                <div className="h-48 bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-white">
                  {renderIcon(course.thumbnail, 'w-20 h-20')}
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-semibold rounded">
                      {course.level}
                    </span>
                    <div className="flex items-center gap-1 text-sm">
                      <FaStar className="text-yellow-500" />
                      <span className="font-semibold">{course.rating}</span>
                    </div>
                  </div>

                  <h4 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">
                    {course.title}
                  </h4>

                  <p className="text-sm text-gray-500 mb-3">
                    {course.instructor}
                  </p>

                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {course.description}
                  </p>

                  <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                    <div className="flex items-center gap-1">
                      <FaClock />
                      <span>{course.duration}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      👥 {course.students_count} alunos
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold text-green-600">
                      {course.price}
                    </span>
                    <button 
                      onClick={() => handleEnroll(course.id)}
                      className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-600 text-white rounded-lg hover:from-yellow-600 hover:to-orange-700 transition-all"
                    >
                      <FaPlay />
                      Matricular
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Call to Action */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-12 bg-white rounded-2xl shadow-lg p-8 text-center"
        >
          <h3 className="text-2xl font-bold text-gray-900 mb-3">
            É instrutor e quer compartilhar conhecimento?
          </h3>
          <p className="text-gray-600 mb-6">
            Junte-se a nós e ajude a transformar a educação de jovens e adultos
          </p>
          <button className="px-8 py-3 bg-gradient-to-r from-yellow-500 to-orange-600 text-white rounded-lg font-semibold hover:from-yellow-600 hover:to-orange-700 transition-all shadow-lg">
            Torne-se um Instrutor
          </button>
        </motion.div>
      </main>
    </div>
  )
}
