'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { User, Calendar, Briefcase, MapPin, Loader2, Clock, GraduationCap, Users, Building2 } from 'lucide-react'
import axios from 'axios'

interface Estado {
  id: number
  sigla: string
  nome: string
}

interface Municipio {
  nome: string
  codigo_ibge: string
}

export default function CompletarPerfilPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [loadingEstados, setLoadingEstados] = useState(true)
  const [loadingMunicipios, setLoadingMunicipios] = useState(false)
  const [estados, setEstados] = useState<Estado[]>([])
  const [municipios, setMunicipios] = useState<Municipio[]>([])
  
  const [formData, setFormData] = useState({
    fullName: '',
    birthDate: '',
    age: 0,
    gender: '',
    genderOther: '',
    ejaStartDate: '',
    ejaYears: 0,
    ejaMonths: 0,
    areaDiscipline: '',
    workShifts: [] as string[],
    weeklyHours: '',
    avgStudentsPerClass: '',
    dailyCommuteTime: '',
    schoolType: '',
    state: '',
    city: '',
    receivesMinimumWage: '',
    bio: ''
  })

  // Carregar estados da BrasilAPI
  useEffect(() => {
    const fetchEstados = async () => {
      try {
        setLoadingEstados(true)
        const response = await axios.get<Estado[]>('https://brasilapi.com.br/api/ibge/uf/v1')
        const estadosOrdenados = response.data.sort((a, b) => a.nome.localeCompare(b.nome))
        setEstados(estadosOrdenados)
      } catch (error) {
        console.error('Erro ao carregar estados:', error)
        alert('Erro ao carregar estados. Por favor, recarregue a página.')
      } finally {
        setLoadingEstados(false)
      }
    }

    fetchEstados()
  }, [])

  // Carregar municípios quando estado for selecionado
  useEffect(() => {
    const fetchMunicipios = async () => {
      if (!formData.state) {
        setMunicipios([])
        return
      }

      try {
        setLoadingMunicipios(true)
        const response = await axios.get<Municipio[]>(
          `https://brasilapi.com.br/api/ibge/municipios/v1/${formData.state}`
        )
        const municipiosOrdenados = response.data.sort((a, b) => a.nome.localeCompare(b.nome))
        setMunicipios(municipiosOrdenados)
        setFormData(prev => ({ ...prev, city: '' }))
      } catch (error) {
        console.error('Erro ao carregar municípios:', error)
        alert('Erro ao carregar municípios. Tente novamente.')
        setMunicipios([])
      } finally {
        setLoadingMunicipios(false)
      }
    }

    fetchMunicipios()
  }, [formData.state])

  // Calcular idade automaticamente
  useEffect(() => {
    if (formData.birthDate) {
      const today = new Date()
      const birthDate = new Date(formData.birthDate)
      let age = today.getFullYear() - birthDate.getFullYear()
      const monthDiff = today.getMonth() - birthDate.getMonth()
      
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--
      }
      
      setFormData(prev => ({ ...prev, age }))
    }
  }, [formData.birthDate])

  // Calcular tempo de atuação automaticamente
  useEffect(() => {
    if (formData.ejaStartDate) {
      const today = new Date()
      const startDate = new Date(formData.ejaStartDate)
      
      let years = today.getFullYear() - startDate.getFullYear()
      let months = today.getMonth() - startDate.getMonth()
      
      if (months < 0) {
        years--
        months += 12
      }
      
      setFormData(prev => ({ ...prev, ejaYears: years, ejaMonths: months }))
    }
  }, [formData.ejaStartDate])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleWorkShiftToggle = (shift: string) => {
    setFormData(prev => ({
      ...prev,
      workShifts: prev.workShifts.includes(shift)
        ? prev.workShifts.filter(s => s !== shift)
        : [...prev.workShifts, shift]
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    setLoading(true)
    try {
      console.log('📤 Enviando dados do perfil...');
      
      const token = localStorage.getItem('token')
      if (!token) {
        alert('Sessão expirada. Faça login novamente.');
        router.push('/login');
        return;
      }

      const payload = {
        full_name: formData.fullName,
        birth_date: formData.birthDate,
        age: formData.age,
        gender: formData.gender === 'outro' ? formData.genderOther : formData.gender,
        eja_start_date: formData.ejaStartDate,
        eja_years: formData.ejaYears,
        eja_months: formData.ejaMonths,
        area_discipline: formData.areaDiscipline,
        work_shifts: formData.workShifts,
        weekly_hours: parseInt(formData.weeklyHours) || 0,
        avg_students_per_class: parseInt(formData.avgStudentsPerClass) || 0,
        daily_commute_time: parseInt(formData.dailyCommuteTime) || 0,
        school_type: formData.schoolType,
        state: formData.state,
        city: formData.city,
        receives_minimum_wage: formData.receivesMinimumWage === 'sim',
        bio: formData.bio
      };

      console.log('📦 Payload:', payload);

      const response = await axios.put(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/api/users/profile`,
        payload,
        {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      )
      
      console.log('✅ Resposta do servidor:', response.data);

      // Atualizar user no localStorage com as flags
      const userStr = localStorage.getItem('user');
      if (userStr) {
        const user = JSON.parse(userStr);
        user.profile_completed = true;
        user.onboarding_completed = true;
        user.first_login = false;
        localStorage.setItem('user', JSON.stringify(user));
      }
      
      // Marcar perfil como completo no localStorage (flags redundantes para garantia)
      localStorage.setItem('profile_completed', 'true');
      localStorage.setItem('onboarding_completed', 'true');
      
      alert('✅ Perfil salvo com sucesso!');
      
      // Redirecionar para dashboard
      setTimeout(() => {
        router.push('/dashboard');
      }, 500);
    } catch (error: any) {
      console.error('❌ Erro ao salvar perfil:', error);
      console.error('Detalhes do erro:', error.response?.data);
      
      const errorMessage = error.response?.data?.error || error.message || 'Erro desconhecido';
      alert(`Erro ao salvar perfil: ${errorMessage}\n\nDetalhes: ${JSON.stringify(error.response?.data, null, 2)}`);
    } finally {
      setLoading(false)
    }
  }

  const nextStep = () => setStep(prev => Math.min(prev + 1, 3))
  const prevStep = () => setStep(prev => Math.max(prev - 1, 1))

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-900 via-purple-900 to-fuchsia-900 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex justify-center mb-4">
            <User className="w-16 h-16 text-cyan-400" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">Complete seu Perfil</h1>
          <p className="text-white/70">Etapa {step} de 3</p>
          
          {/* Progress Bar */}
          <div className="w-full bg-white/20 rounded-full h-2 mt-4">
            <div 
              className="bg-gradient-to-r from-cyan-400 to-blue-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        </motion.div>

        {/* Form */}
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20"
        >
          {/* ETAPA 1: Informações Pessoais */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <User className="w-8 h-8 text-cyan-400" />
                <h2 className="text-2xl font-bold text-white">Informações Pessoais</h2>
              </div>
              
              <div>
                <label className="block text-white mb-2 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Nome Completo *
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                  placeholder="Digite seu nome completo"
                  required
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-white mb-2 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Data de Nascimento *
                  </label>
                  <input
                    type="date"
                    name="birthDate"
                    value={formData.birthDate}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 [color-scheme:dark]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-white mb-2">Idade (calculada automaticamente)</label>
                  <input
                    type="number"
                    value={formData.age}
                    className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/30 text-white/70 cursor-not-allowed"
                    readOnly
                  />
                </div>
              </div>

              <div>
                <label className="block text-white mb-2">Gênero *</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 [&>option]:bg-gray-800 [&>option]:text-white"
                  required
                >
                  <option value="" className="bg-gray-800 text-gray-400">Selecione...</option>
                  <option value="masculino" className="bg-gray-800 text-white">Masculino</option>
                  <option value="feminino" className="bg-gray-800 text-white">Feminino</option>
                  <option value="nao-binario" className="bg-gray-800 text-white">Não-binário</option>
                  <option value="outro" className="bg-gray-800 text-white">Outro</option>
                  <option value="prefiro-nao-responder" className="bg-gray-800 text-white">Prefiro não responder</option>
                </select>
              </div>

              {formData.gender === 'outro' && (
                <div>
                  <label className="block text-white mb-2">Especifique</label>
                  <input
                    type="text"
                    name="genderOther"
                    value={formData.genderOther}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                    placeholder="Como você se identifica?"
                  />
                </div>
              )}

              <div>
                <label className="block text-white mb-2">Bio / Sobre Você (opcional)</label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-cyan-400 min-h-[100px] resize-none"
                  placeholder="Conte um pouco sobre você..."
                />
              </div>
            </div>
          )}

          {/* ETAPA 2: Informações Profissionais */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <Briefcase className="w-8 h-8 text-cyan-400" />
                <h2 className="text-2xl font-bold text-white">Informações Profissionais</h2>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-white mb-2 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Início na EJA *
                  </label>
                  <input
                    type="date"
                    name="ejaStartDate"
                    value={formData.ejaStartDate}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 [color-scheme:dark]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-white mb-2 flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Tempo de Atuação (calculado)
                  </label>
                  <input
                    type="text"
                    value={`${formData.ejaYears} anos e ${formData.ejaMonths} meses`}
                    className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/30 text-white/70 cursor-not-allowed"
                    readOnly
                  />
                </div>
              </div>

              <div>
                <label className="block text-white mb-2 flex items-center gap-2">
                  <GraduationCap className="w-4 h-4" />
                  Área/Disciplina de Atuação *
                </label>
                <input
                  type="text"
                  name="areaDiscipline"
                  value={formData.areaDiscipline}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                  placeholder="Ex: Matemática, Português, Multidisciplinar..."
                  required
                />
              </div>

              <div>
                <label className="block text-white mb-2">Turnos de Trabalho *</label>
                <div className="flex flex-wrap gap-3">
                  {['Matutino', 'Vespertino', 'Noturno'].map(shift => (
                    <button
                      key={shift}
                      type="button"
                      onClick={() => handleWorkShiftToggle(shift)}
                      className={`px-6 py-3 rounded-lg border-2 transition-all ${
                        formData.workShifts.includes(shift)
                          ? 'bg-cyan-500 border-cyan-400 text-white'
                          : 'bg-white/10 border-white/30 text-white hover:bg-white/20'
                      }`}
                    >
                      {shift}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-white mb-2 flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Carga Horária Semanal *
                  </label>
                  <input
                    type="number"
                    name="weeklyHours"
                    value={formData.weeklyHours}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                    placeholder="40"
                    required
                  />
                </div>
                <div>
                  <label className="block text-white mb-2 flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    Alunos por Turma (média) *
                  </label>
                  <input
                    type="number"
                    name="avgStudentsPerClass"
                    value={formData.avgStudentsPerClass}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                    placeholder="25"
                    required
                  />
                </div>
                <div>
                  <label className="block text-white mb-2 flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    Tempo Deslocamento (min) *
                  </label>
                  <input
                    type="number"
                    name="dailyCommuteTime"
                    value={formData.dailyCommuteTime}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                    placeholder="30"
                    required
                  />
                </div>
              </div>
            </div>
          )}

          {/* ETAPA 3: Localização */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <MapPin className="w-8 h-8 text-cyan-400" />
                <h2 className="text-2xl font-bold text-white">Localização e Escola</h2>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-white mb-2">Estado *</label>
                  {loadingEstados ? (
                    <div className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/30 flex items-center gap-2 text-white/70">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Carregando estados...
                    </div>
                  ) : (
                    <select
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 [&>option]:bg-gray-800 [&>option]:text-white"
                      required
                    >
                      <option value="" className="bg-gray-800 text-gray-400">Selecione um estado...</option>
                      {estados.map(estado => (
                        <option key={estado.id} value={estado.sigla} className="bg-gray-800 text-white">
                          {estado.nome}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                <div>
                  <label className="block text-white mb-2">Município *</label>
                  {loadingMunicipios ? (
                    <div className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/30 flex items-center gap-2 text-white/70">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Carregando municípios...
                    </div>
                  ) : (
                    <select
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed [&>option]:bg-gray-800 [&>option]:text-white"
                      disabled={!formData.state || municipios.length === 0}
                      required
                    >
                      <option value="" className="bg-gray-800 text-gray-400">
                        {formData.state ? 'Selecione um município...' : 'Selecione um estado primeiro'}
                      </option>
                      {municipios.map(municipio => (
                        <option key={municipio.codigo_ibge} value={municipio.nome} className="bg-gray-800 text-white">
                          {municipio.nome}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-white mb-2 flex items-center gap-2">
                  <Building2 className="w-4 h-4" />
                  Tipo de Escola *
                </label>
                <select
                  name="schoolType"
                  value={formData.schoolType}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 [&>option]:bg-gray-800 [&>option]:text-white"
                  required
                >
                  <option value="" className="bg-gray-800 text-gray-400">Selecione...</option>
                  <option value="publica_estadual" className="bg-gray-800 text-white">Pública Estadual</option>
                  <option value="publica_municipal" className="bg-gray-800 text-white">Pública Municipal</option>
                  <option value="privada" className="bg-gray-800 text-white">Privada</option>
                  <option value="outra" className="bg-gray-800 text-white">Outra</option>
                </select>
              </div>

              <div>
                <label className="block text-white mb-2">Recebe Piso Salarial? *</label>
                <select
                  name="receivesMinimumWage"
                  value={formData.receivesMinimumWage}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 [&>option]:bg-gray-800 [&>option]:text-white"
                  required
                >
                  <option value="" className="bg-gray-800 text-gray-400">Selecione...</option>
                  <option value="sim" className="bg-gray-800 text-white">Sim</option>
                  <option value="nao" className="bg-gray-800 text-white">Não</option>
                  <option value="nao_sei" className="bg-gray-800 text-white">Não sei</option>
                </select>
              </div>
            </div>
          )}

          {/* Botões de Navegação */}
          <div className="flex justify-between mt-8">
            {step > 1 && (
              <button
                type="button"
                onClick={prevStep}
                className="px-6 py-3 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-all border border-white/30"
              >
                ← Voltar
              </button>
            )}
            {step < 3 ? (
              <button
                type="button"
                onClick={nextStep}
                className="ml-auto px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all"
              >
                Próximo →
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="ml-auto px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  'Finalizar Cadastro ✓'
                )}
              </button>
            )}
          </div>
        </motion.form>
      </div>
    </div>
  )
}
