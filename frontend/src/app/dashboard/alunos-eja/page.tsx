'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { FaArrowLeft, FaSearch, FaPlus, FaFilter, FaDownload, FaSchool } from 'react-icons/fa'
import { School, Users, User, TrendingUp } from 'lucide-react'
import axios from 'axios'

interface EjaData {
  id: string
  state: string
  city: string
  year: number
  total_students: number
  total_teachers: number
  total_schools: number
  dropout_rate: number
  approval_rate: number
  created_at: string
}

function getMockData(): EjaData[] {
  return [
    {
      id: '1',
      state: 'SP',
      city: 'São Paulo',
      year: 2024,
      total_students: 245,
      total_teachers: 18,
      total_schools: 1,
      dropout_rate: 12.5,
      approval_rate: 78.3,
      created_at: new Date().toISOString()
    },
    {
      id: '2',
      state: 'RJ',
      city: 'Rio de Janeiro',
      year: 2024,
      total_students: 189,
      total_teachers: 14,
      total_schools: 1,
      dropout_rate: 15.2,
      approval_rate: 72.1,
      created_at: new Date().toISOString()
    },
    {
      id: '3',
      state: 'RS',
      city: 'Porto Alegre',
      year: 2024,
      total_students: 312,
      total_teachers: 22,
      total_schools: 1,
      dropout_rate: 9.8,
      approval_rate: 82.5,
      created_at: new Date().toISOString()
    }
  ]
}

export default function AlunosEjaPage() {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState('')
  const [data, setData] = useState<EjaData[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    ano: '',
    uf: ''
  })
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'

  useEffect(() => {
    loadData()
  }, [filters.ano, filters.uf, searchTerm])

  const loadData = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      
      if (filters.ano) {
        params.append('year', filters.ano)
      }
      
      if (filters.uf) {
        params.append('state', filters.uf)
      }
      
      if (searchTerm) {
        params.append('city', searchTerm)
      }
      
      const response = await axios.get(`${API_URL}/api/eja-data?${params.toString()}`)
      setData(response.data.data || [])
    } catch (error) {
      console.error('❌ Erro ao carregar dados:', error)
      setData(getMockData())
    } finally {
      setLoading(false)
    }
  }

  const totalAlunos = data.reduce((sum, item) => sum + (item.total_students || 0), 0)
  const totalDocentes = data.reduce((sum, item) => sum + (item.total_teachers || 0), 0)
  const totalEscolas = data.reduce((sum, item) => sum + (item.total_schools || 0), 0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-cyan-50">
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
              <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-cyan-600">
                Cadastro de Alunos EJA
              </h1>
            </div>
            
            <div className="flex items-center gap-3">
              <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <FaDownload />
                Exportar
              </button>
              <button className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-600 text-white rounded-lg hover:from-teal-600 hover:to-cyan-700 transition-all">
                <FaPlus />
                Novo Cadastro
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6 text-center">
            <div className="flex items-center justify-center text-gray-700 mb-2">
              <School className="w-8 h-8" />
            </div>
            <div className="text-2xl font-bold text-gray-900">{totalEscolas}</div>
            <div className="text-sm text-gray-500">Escolas Cadastradas</div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 text-center">
            <div className="flex items-center justify-center text-gray-700 mb-2">
              <Users className="w-8 h-8" />
            </div>
            <div className="text-2xl font-bold text-gray-900">{totalAlunos.toLocaleString()}</div>
            <div className="text-sm text-gray-500">Total de Alunos EJA</div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 text-center">
            <div className="flex items-center justify-center text-gray-700 mb-2">
              <User className="w-8 h-8" />
            </div>
            <div className="text-2xl font-bold text-gray-900">{totalDocentes}</div>
            <div className="text-sm text-gray-500">Docentes EJA</div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 text-center">
            <div className="flex items-center justify-center text-gray-700 mb-2">
              <TrendingUp className="w-8 h-8" />
            </div>
            <div className="text-2xl font-bold text-gray-900">
              {(totalAlunos / totalDocentes).toFixed(1)}
            </div>
            <div className="text-sm text-gray-500">Média Alunos/Docente</div>
          </div>
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <FaFilter className="text-gray-600" />
            <h3 className="text-lg font-bold text-gray-900">Filtros Avançados</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Ano</label>
              <input
                type="number"
                value={filters.ano}
                onChange={(e) => setFilters({ ...filters, ano: e.target.value })}
                placeholder="Ex: 2024"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">UF</label>
              <input
                type="text"
                value={filters.uf}
                onChange={(e) => setFilters({ ...filters, uf: e.target.value })}
                placeholder="Ex: SP"
                maxLength={2}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="mt-4">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por cidade..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Tabela */}
        {loading ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-md">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500"></div>
            <p className="mt-4 text-gray-600">Carregando dados...</p>
          </div>
        ) : data.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-md">
            <div className="text-6xl mb-4">📊</div>
            <p className="text-gray-600 text-lg">Nenhum registro encontrado</p>
            <p className="text-gray-500 text-sm mt-2">Tente ajustar os filtros</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Cidade/UF
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ano
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Alunos EJA
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Docentes
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Escolas
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Taxa Evasão
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Taxa Aprovação
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {data.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <FaSchool className="text-teal-600" />
                          <div>
                            <div className="text-sm font-medium text-gray-900">{item.city}</div>
                            <div className="text-xs text-gray-500">{item.state}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">{item.year}</div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="text-sm font-semibold text-gray-900">
                          {item.total_students.toLocaleString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="text-sm font-semibold text-gray-900">{item.total_teachers}</div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="text-sm font-semibold text-gray-900">{item.total_schools}</div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          item.dropout_rate < 10 ? 'bg-green-100 text-green-800' :
                          item.dropout_rate < 15 ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {item.dropout_rate.toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          item.approval_rate >= 80 ? 'bg-green-100 text-green-800' :
                          item.approval_rate >= 70 ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {item.approval_rate.toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
