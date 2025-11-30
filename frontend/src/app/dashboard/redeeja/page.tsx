'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { FaArrowLeft, FaSearch, FaPlus, FaUsers, FaFire, FaClock, FaHeart, FaComment, FaShare } from 'react-icons/fa'
import axios from 'axios'

interface Post {
  id: string
  user_id: string
  content: string
  community_id?: string
  media_type?: string
  media_url?: string
  likes: number
  comments_count: number
  shares: number
  created_at: string
  users?: {
    id: string
    full_name: string
    profile_picture?: string
  }
  communities?: {
    id: string
    name: string
  }
}

interface Community {
  id: string
  name: string
  description?: string
  category: string
  icon: string
  members_count: number
  creator_id: string
  created_at: string
}

function getMockPosts(): Post[] {
  return [
    {
      id: '1',
      user_id: '1',
      content: 'Compartilhando uma experiência incrível com meus alunos hoje! Usamos storytelling para ensinar história e o engajamento foi surpreendente. Alguém mais usa essa técnica?',
      community_id: '1',
      likes: 24,
      comments_count: 8,
      shares: 3,
      created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      users: {
        id: '1',
        full_name: 'Maria Silva',
        profile_picture: '👩‍🏫'
      },
      communities: {
        id: '1',
        name: 'Práticas Pedagógicas EJA'
      }
    },
    {
      id: '2',
      user_id: '2',
      content: 'Hoje percebi que estou fazendo pausas conscientes entre as aulas. Pequenas vitórias no autocuidado! 💚',
      community_id: '2',
      likes: 42,
      comments_count: 15,
      shares: 7,
      created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      users: {
        id: '2',
        full_name: 'João Santos',
        profile_picture: '👨‍🏫'
      },
      communities: {
        id: '2',
        name: 'Saúde Mental Docente'
      }
    },
    {
      id: '3',
      user_id: '3',
      content: 'Descobri uma ferramenta gratuita de gamificação que tem transformado minhas aulas! Quem se interessar, posso compartilhar o link.',
      community_id: '3',
      likes: 67,
      comments_count: 23,
      shares: 18,
      created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      users: {
        id: '3',
        full_name: 'Ana Paula',
        profile_picture: '👩‍💼'
      },
      communities: {
        id: '3',
        name: 'Tecnologia na Educação'
      }
    }
  ]
}

function getMockCommunities(): Community[] {
  return [
    { id: '1', name: 'Práticas Pedagógicas EJA', icon: '📚', members_count: 1247, category: 'Educação', creator_id: '1', created_at: new Date().toISOString() },
    { id: '2', name: 'Saúde Mental Docente', icon: '💚', members_count: 892, category: 'Bem-estar', creator_id: '1', created_at: new Date().toISOString() },
    { id: '3', name: 'Tecnologia na Educação', icon: '💻', members_count: 2156, category: 'Tecnologia', creator_id: '1', created_at: new Date().toISOString() },
    { id: '4', name: 'Alfabetização de Adultos', icon: '✍️', members_count: 1543, category: 'Educação', creator_id: '1', created_at: new Date().toISOString() },
    { id: '5', name: 'Gestão de Sala EJA', icon: '🎯', members_count: 967, category: 'Gestão', creator_id: '1', created_at: new Date().toISOString() },
    { id: '6', name: 'Materiais Didáticos', icon: '📖', members_count: 1834, category: 'Recursos', creator_id: '1', created_at: new Date().toISOString() }
  ]
}

export default function RedeejaPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'feed' | 'comunidades' | 'mensagens'>('feed')
  const [posts, setPosts] = useState<Post[]>([])
  const [communities, setCommunities] = useState<Community[]>([])
  const [loading, setLoading] = useState(true)
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'

  useEffect(() => {
    loadPosts()
    loadCommunities()
  }, [])

  const loadPosts = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${API_URL}/api/redeeja/posts`)
      setPosts(response.data.posts || [])
    } catch (error) {
      console.error('❌ Erro ao carregar posts:', error)
      setPosts(getMockPosts())
    } finally {
      setLoading(false)
    }
  }

  const loadCommunities = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/redeeja/communities`)
      setCommunities(response.data.communities || [])
    } catch (error) {
      console.error('❌ Erro ao carregar comunidades:', error)
      setCommunities(getMockCommunities())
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

  const handleLike = async (postId: string) => {
    console.log('Like post:', postId)
    // TODO: Implementar like
  }

  const handleShare = async (postId: string) => {
    console.log('Share post:', postId)
    // TODO: Implementar compartilhamento
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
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
              <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-blue-600">
                RedeEja
              </h1>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="relative hidden md:block">
                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar na RedeEja..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-full focus:ring-2 focus:ring-green-500 focus:border-transparent w-80"
                />
              </div>
              <button className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-blue-600 text-white rounded-full hover:from-green-600 hover:to-blue-700 transition-all">
                <FaPlus />
                <span className="hidden md:inline">Nova Publicação</span>
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-6 mt-4 border-b">
            <button
              onClick={() => setActiveTab('feed')}
              className={`pb-3 px-2 font-semibold transition-colors relative ${
                activeTab === 'feed' ? 'text-green-600' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Feed
              {activeTab === 'feed' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-green-600" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('comunidades')}
              className={`pb-3 px-2 font-semibold transition-colors relative ${
                activeTab === 'comunidades' ? 'text-green-600' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Comunidades
              {activeTab === 'comunidades' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-green-600" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('mensagens')}
              className={`pb-3 px-2 font-semibold transition-colors relative ${
                activeTab === 'mensagens' ? 'text-green-600' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Mensagens
              <span className="ml-2 px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">3</span>
              {activeTab === 'mensagens' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-green-600" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sidebar Left */}
          <div className="lg:col-span-3 space-y-4">
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="text-center">
                <div className="text-6xl mb-3">👨‍🏫</div>
                <h3 className="font-bold text-gray-900">Usuário</h3>
                <p className="text-sm text-gray-500">Professor(a) EJA</p>
              </div>
              <div className="mt-4 pt-4 border-t space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Publicações</span>
                  <span className="font-semibold text-gray-900">42</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Comunidades</span>
                  <span className="font-semibold text-gray-900">12</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Conexões</span>
                  <span className="font-semibold text-gray-900">156</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <FaFire className="text-orange-500" />
                Comunidades em Alta
              </h4>
              <div className="space-y-3">
                {communities.slice(0, 3).map(comm => (
                  <div key={comm.id} className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors">
                    <div className="text-3xl">{comm.icon}</div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-gray-900">{comm.name}</p>
                      <p className="text-xs text-gray-500">{comm.members_count} membros</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-6 space-y-4">
            {activeTab === 'feed' && (
              <>
                {/* Create Post */}
                <div className="bg-white rounded-xl shadow-md p-6">
                  <div className="flex gap-4">
                    <div className="text-4xl">👨‍🏫</div>
                    <div className="flex-1">
                      <textarea
                        placeholder="Compartilhe suas experiências..."
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                        rows={3}
                      />
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex gap-2">
                          <button className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium transition-colors">
                            📷 Foto
                          </button>
                          <button className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium transition-colors">
                            🎥 Vídeo
                          </button>
                          <button className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium transition-colors">
                            📎 Arquivo
                          </button>
                        </div>
                        <button className="px-6 py-2 bg-gradient-to-r from-green-500 to-blue-600 text-white rounded-lg font-semibold hover:from-green-600 hover:to-blue-700 transition-all">
                          Publicar
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Posts */}
                {loading ? (
                  <div className="text-center py-12 bg-white rounded-xl shadow-md">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
                    <p className="mt-4 text-gray-600">Carregando posts...</p>
                  </div>
                ) : posts.length === 0 ? (
                  <div className="text-center py-12 bg-white rounded-xl shadow-md">
                    <p className="text-gray-600 text-lg">Nenhum post encontrado</p>
                    <p className="text-gray-500 text-sm mt-2">Seja o primeiro a publicar!</p>
                  </div>
                ) : (
                  posts.map(post => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-xl shadow-md p-6"
                  >
                    <div className="flex items-start gap-4">
                      <div className="text-5xl">{post.users?.profile_picture || '👤'}</div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-bold text-gray-900">{post.users?.full_name || 'Anônimo'}</h4>
                            <p className="text-sm text-gray-500">
                              {post.communities?.name} • <FaClock className="inline" /> {formatTimeAgo(post.created_at)}
                            </p>
                          </div>
                          <button className="text-gray-400 hover:text-gray-600">⋯</button>
                        </div>
                        <p className="mt-4 text-gray-700 leading-relaxed">{post.content}</p>
                        
                        <div className="flex items-center gap-6 mt-4 pt-4 border-t">
                          <button 
                            onClick={() => handleLike(post.id)}
                            className="flex items-center gap-2 text-gray-600 hover:text-red-500 transition-colors"
                          >
                            <FaHeart />
                            <span className="text-sm font-medium">{post.likes}</span>
                          </button>
                          <button className="flex items-center gap-2 text-gray-600 hover:text-blue-500 transition-colors">
                            <FaComment />
                            <span className="text-sm font-medium">{post.comments_count}</span>
                          </button>
                          <button 
                            onClick={() => handleShare(post.id)}
                            className="flex items-center gap-2 text-gray-600 hover:text-green-500 transition-colors"
                          >
                            <FaShare />
                            <span className="text-sm font-medium">{post.shares}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                  ))
                )}
              </>
            )}

            {activeTab === 'comunidades' && (
              <>
                <div className="bg-white rounded-xl shadow-md p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">Comunidades</h2>
                    <button className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-blue-600 text-white rounded-lg hover:from-green-600 hover:to-blue-700 transition-all">
                      <FaPlus />
                      Criar Comunidade
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {communities.map(comm => (
                      <div key={comm.id} className="border border-gray-200 rounded-xl p-4 hover:shadow-lg transition-shadow cursor-pointer">
                        <div className="flex items-start gap-3">
                          <div className="text-5xl">{comm.icon}</div>
                          <div className="flex-1">
                            <h4 className="font-bold text-gray-900">{comm.name}</h4>
                            <p className="text-xs text-gray-500 mb-2">{comm.category}</p>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <FaUsers />
                              <span>{comm.members_count} membros</span>
                            </div>
                            <button className="mt-3 w-full py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm font-semibold">
                              Participar
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {activeTab === 'mensagens' && (
              <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Mensagens</h2>
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">💬</div>
                  <p className="text-gray-500">Sistema de mensagens em desenvolvimento</p>
                  <p className="text-sm text-gray-400 mt-2">Em breve você poderá conversar com outros educadores!</p>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar Right */}
          <div className="lg:col-span-3 space-y-4">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h4 className="font-bold text-gray-900 mb-4">Sugestões de Conexão</h4>
              <div className="space-y-4">
                {[
                  { name: 'Carlos Oliveira', role: 'Professor de Matemática', avatar: '👨‍🏫' },
                  { name: 'Juliana Costa', role: 'Professora de Português', avatar: '👩‍🏫' },
                  { name: 'Roberto Lima', role: 'Coordenador Pedagógico', avatar: '👨‍💼' }
                ].map((person, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <div className="text-3xl">{person.avatar}</div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-gray-900">{person.name}</p>
                      <p className="text-xs text-gray-500">{person.role}</p>
                    </div>
                    <button className="px-3 py-1 bg-green-500 text-white rounded-lg text-xs hover:bg-green-600 transition-colors">
                      Conectar
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-500 to-blue-600 rounded-xl shadow-md p-6 text-white">
              <h4 className="font-bold mb-3">💡 Dica da Semana</h4>
              <p className="text-sm leading-relaxed">
                Reserve 10 minutos do seu dia para interagir com colegas na RedeEja. 
                Trocar experiências fortalece nossa comunidade!
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
