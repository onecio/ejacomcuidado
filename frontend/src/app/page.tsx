'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { FaGoogle, FaEnvelope, FaLock, FaEye, FaEyeSlash, FaGraduationCap } from 'react-icons/fa'
import { Activity, BarChart3, Users, Library, GraduationCap } from 'lucide-react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google'
import axios from 'axios'

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '841629401066-ua6c3f3i40fuor46om3hir93jv6b2lnv.apps.googleusercontent.com'
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'

export default function HomePage() {
  const router = useRouter()
  const [isLogin, setIsLogin] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  const handleGoogleLogin = async (credentialResponse: any) => {
    try {
      console.log('🚀 Iniciando login com Google...');
      console.log('Credential:', credentialResponse);
      
      const toastId = toast.loading('Conectando com Google...');
      
      const response = await axios.post(
        `${API_URL}/api/auth/google`,
        { idToken: credentialResponse.credential },
        { headers: { 'Content-Type': 'application/json' } }
      );
      
      console.log('✅ Resposta do backend:', response.data);
      console.log('📄 User data do Google:', response.data.user);
      
      // Salvar token e dados do usuário
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      
      // Verificar se é primeiro login
      const user = response.data.user;
      const profileCompleted = user.profile_completed || user.profileCompleted || false;
      const onboardingCompleted = user.onboarding_completed || user.onboardingCompleted || false;
      
      console.log('🔍 Flags após login Google:', {
        onboarding_completed: onboardingCompleted,
        profile_completed: profileCompleted
      });
      
      toast.success('Login com Google realizado com sucesso!', { id: toastId });
      
      // Redirecionar baseado no status do usuário
      setTimeout(() => {
        if (!onboardingCompleted) {
          console.log('➡️ Google: Redirecionando para boas-vindas');
          router.push('/dashboard/boas-vindas');
        } else if (!profileCompleted) {
          console.log('➡️ Google: Redirecionando para completar perfil');
          router.push('/dashboard/completar-perfil');
        } else {
          console.log('➡️ Google: Redirecionando para dashboard');
          router.push('/dashboard');
        }
      }, 500);
    } catch (error: any) {
      console.error('❌ Erro no login Google:', error);
      console.error('Detalhes:', error.response?.data);
      
      const errorMessage = error.response?.data?.error || error.message || 'Erro ao conectar com Google';
      toast.error(`Erro: ${errorMessage}`);
    }
  }

  const handleGoogleError = () => {
    console.error('❌ Erro ao autenticar com Google');
    toast.error('Erro ao conectar com o Google. Tente novamente.');
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const toastId = toast.loading(isLogin ? 'Fazendo login...' : 'Criando conta...');
      
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
      const payload = isLogin 
        ? { email: formData.email, password: formData.password }
        : { email: formData.email, password: formData.password, fullName: 'Novo Usuário' };
      
      const response = await axios.post(`${API_URL}${endpoint}`, payload, {
        headers: { 'Content-Type': 'application/json' }
      });
      
      console.log('✅ Login realizado:', response.data);
      console.log('📄 User data:', response.data.user);
      
      // Salvar token e usuário
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      
      toast.success(isLogin ? 'Login realizado com sucesso!' : 'Conta criada com sucesso!', { id: toastId });
      
      // Verificar flags de onboarding
      const user = response.data.user;
      const onboardingCompleted = user.onboarding_completed || user.onboardingCompleted || false;
      const profileCompleted = user.profile_completed || user.profileCompleted || false;
      
      console.log('🔍 Flags após login:', {
        onboarding_completed: onboardingCompleted,
        profile_completed: profileCompleted
      });
      
      setTimeout(() => {
        if (!onboardingCompleted) {
          console.log('➡️ Redirecionando para boas-vindas');
          router.push('/dashboard/boas-vindas');
        } else if (!profileCompleted) {
          console.log('➡️ Redirecionando para completar perfil');
          router.push('/dashboard/completar-perfil');
        } else {
          console.log('➡️ Redirecionando para dashboard');
          router.push('/dashboard');
        }
      }, 500);
    } catch (error: any) {
      console.error('❌ Erro no login:', error);
      const errorMessage = error.response?.data?.error || 'Erro ao fazer login';
      toast.error(errorMessage);
    }
  }

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900">
      {/* Background com efeito de partículas */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse-slow top-0 left-0"></div>
        <div className="absolute w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse-slow top-0 right-0 animation-delay-2000"></div>
        <div className="absolute w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse-slow bottom-0 left-1/2 animation-delay-4000"></div>
      </div>

      {/* Imagem de fundo educacional */}
      <div 
        className="absolute inset-0 bg-cover bg-center opacity-10"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1920)',
        }}
      />

      {/* Conteúdo */}
      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="w-full max-w-6xl"
        >
          <div className="grid md:grid-cols-2 gap-8 items-center">
            {/* Lado esquerdo - Apresentação */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-white space-y-6"
            >
              <div className="flex items-center gap-3 mb-8">
                <div className="bg-gradient-to-br from-blue-400 to-purple-500 p-4 rounded-2xl shadow-2xl">
                  <FaGraduationCap className="text-5xl text-white" />
                </div>
                <div>
                  <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">
                    EJAcomCuidado
                  </h1>
                  <p className="text-blue-200 text-sm">Cuidando de quem cuida</p>
                </div>
              </div>

              <h2 className="text-4xl font-bold leading-tight">
                Plataforma de Saúde e Bem-Estar Docente
              </h2>
              
              <p className="text-xl text-blue-100 leading-relaxed">
                Uma solução completa para avaliar, monitorar e promover a saúde física, 
                mental, emocional e social dos educadores da EJA.
              </p>

              <div className="space-y-4 pt-6">
                {[
                  { icon: Activity, text: 'Avaliação completa de saúde', color: 'text-red-300' },
                  { icon: BarChart3, text: 'Dashboard analítico personalizado', color: 'text-blue-300' },
                  { icon: Users, text: 'Rede social educacional', color: 'text-green-300' },
                  { icon: Library, text: 'Biblioteca multimídia', color: 'text-purple-300' },
                  { icon: GraduationCap, text: 'Cursos e capacitações', color: 'text-yellow-300' },
                ].map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + index * 0.1 }}
                      className="flex items-center gap-3 text-lg"
                    >
                      <Icon className={`w-5 h-5 ${item.color}`} />
                      <span>{item.text}</span>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>

            {/* Lado direito - Login */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/20"
            >
              <div className="text-center mb-8">
                <h3 className="text-3xl font-bold text-white mb-2">
                  {isLogin ? 'Bem-vindo de volta!' : 'Criar conta'}
                </h3>
                <p className="text-blue-200">
                  {isLogin ? 'Entre com sua conta' : 'Junte-se a nós hoje'}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Email */}
                <div>
                  <label className="block text-white mb-2 font-medium">
                    E-mail
                  </label>
                  <div className="relative">
                    <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-300" />
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full pl-12 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all"
                      placeholder="seu@email.com"
                      required
                    />
                  </div>
                </div>

                {/* Senha */}
                <div>
                  <label className="block text-white mb-2 font-medium">
                    Senha
                  </label>
                  <div className="relative">
                    <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-300" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full pl-12 pr-12 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all"
                      placeholder="••••••••"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-blue-300 hover:text-blue-200 transition-colors"
                    >
                      {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>

                {isLogin && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => router.push('/forgot-password')}
                      className="text-blue-200 hover:text-blue-100 text-sm transition-colors"
                    >
                      Esqueceu a senha?
                    </button>
                  </div>
                )}

                {/* Botão de submit */}
                <button
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  {isLogin ? 'Entrar' : 'Criar conta'}
                </button>

                {/* Divider */}
                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-white/20"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-transparent text-blue-200">ou continue com</span>
                  </div>
                </div>

                {/* Google Login */}
                <div className="w-full">
                  <GoogleLogin
                    onSuccess={handleGoogleLogin}
                    onError={handleGoogleError}
                    useOneTap
                    text="continue_with"
                    shape="rectangular"
                    size="large"
                    width="100%"
                  />
                </div>

                {/* Toggle Login/Signup */}
                <div className="text-center pt-4">
                  <span className="text-blue-200">
                    {isLogin ? 'Não tem uma conta?' : 'Já tem uma conta?'}
                  </span>{' '}
                  <button
                    type="button"
                    onClick={() => setIsLogin(!isLogin)}
                    className="text-white font-semibold hover:text-blue-200 transition-colors"
                  >
                    {isLogin ? 'Criar conta' : 'Entrar'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Footer */}
      <div className="absolute bottom-4 left-0 right-0 text-center text-blue-200 text-sm z-10">
        <p>© 2025 EJAcomCuidado - Todos os direitos reservados</p>
      </div>
    </div>
    </GoogleOAuthProvider>
  )
}
