const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'

// Função auxiliar para obter o token
const getToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('token')
  }
  return null
}

// Configuração padrão de headers
const getHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${getToken()}`
})

// Função para tratar erros de autenticação
const handleAuthError = (response: Response) => {
  if (response.status === 401) {
    // Token inválido ou expirado
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/'
    }
  }
  return response
}

// Wrapper para fetch com tratamento de erros
const fetchWithAuth = async (url: string, options?: RequestInit) => {
  const response = await fetch(url, options)
  return handleAuthError(response)
}

// Auth API
export const authAPI = {
  login: async (email: string, password: string) => {
    const res = await fetchWithAuth(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    return res.json()
  },

  register: async (userData: any) => {
    const res = await fetchWithAuth(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    })
    return res.json()
  },

  googleLogin: async (idToken: string) => {
    const res = await fetchWithAuth(`${API_URL}/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken })
    })
    return res.json()
  },

  forgotPassword: async (email: string) => {
    const res = await fetchWithAuth(`${API_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    })
    return res.json()
  },

  resetPassword: async (token: string, newPassword: string) => {
    const res = await fetchWithAuth(`${API_URL}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, newPassword })
    })
    return res.json()
  }
}

// Anamnese API
export const anamneseAPI = {
  save: async (data: any) => {
    const res = await fetchWithAuth(`${API_URL}/anamnesis`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    })
    return res.json()
  },

  get: async () => {
    const res = await fetchWithAuth(`${API_URL}/anamnesis`, {
      headers: getHeaders()
    })
    return res.json()
  },

  getAggregated: async () => {
    const res = await fetchWithAuth(`${API_URL}/anamnesis/aggregated`, {
      headers: getHeaders()
    })
    return res.json()
  }
}

// Users API
export const usersAPI = {
  getProfile: async () => {
    const res = await fetchWithAuth(`${API_URL}/users/profile`, {
      headers: getHeaders()
    })
    return res.json()
  },

  updateProfile: async (data: any) => {
    const res = await fetchWithAuth(`${API_URL}/users/profile`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data)
    })
    return res.json()
  },

  completeProfile: async (data: any) => {
    const res = await fetchWithAuth(`${API_URL}/users/profile`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({
        ...data,
        profile_completed: true,
        onboarding_completed: true
      })
    })
    return res.json()
  },

  getAll: async () => {
    const res = await fetchWithAuth(`${API_URL}/users`, {
      headers: getHeaders()
    })
    return res.json()
  },

  getStats: async () => {
    const res = await fetchWithAuth(`${API_URL}/users/stats`, {
      headers: getHeaders()
    })
    return res.json()
  }
}

// Community API
export const communityAPI = {
  getAll: async () => {
    const res = await fetch(`${API_URL}/community`, {
      headers: getHeaders()
    })
    return res.json()
  },

  create: async (data: any) => {
    const res = await fetch(`${API_URL}/community`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    })
    return res.json()
  },

  join: async (id: string) => {
    const res = await fetch(`${API_URL}/community/${id}/join`, {
      method: 'POST',
      headers: getHeaders()
    })
    return res.json()
  }
}

// Courses API
export const coursesAPI = {
  getAll: async () => {
    const res = await fetch(`${API_URL}/courses`, {
      headers: getHeaders()
    })
    return res.json()
  },

  getById: async (id: string) => {
    const res = await fetch(`${API_URL}/courses/${id}`, {
      headers: getHeaders()
    })
    return res.json()
  }
}

// Library API
export const libraryAPI = {
  getAll: async () => {
    const res = await fetch(`${API_URL}/library`, {
      headers: getHeaders()
    })
    return res.json()
  },

  upload: async (formData: FormData) => {
    const token = getToken()
    const res = await fetch(`${API_URL}/library/upload`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData
    })
    return res.json()
  }
}

// Narratives API
export const narrativesAPI = {
  getAll: async () => {
    const res = await fetch(`${API_URL}/narratives`, {
      headers: getHeaders()
    })
    return res.json()
  },

  create: async (data: any) => {
    const res = await fetch(`${API_URL}/narratives`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    })
    return res.json()
  }
}

// EJA Data API
export const ejaDataAPI = {
  getAll: async (filters?: any) => {
    const params = new URLSearchParams(filters)
    const res = await fetch(`${API_URL}/eja-data?${params}`, {
      headers: getHeaders()
    })
    return res.json()
  },

  create: async (data: any) => {
    const res = await fetch(`${API_URL}/eja-data`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    })
    return res.json()
  },

  getStats: async () => {
    const res = await fetch(`${API_URL}/eja-data/stats`, {
      headers: getHeaders()
    })
    return res.json()
  }
}

// Telemetry API
export const telemetryAPI = {
  log: async (event: string, data: any) => {
    const res = await fetch(`${API_URL}/telemetry`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ event, data })
    })
    return res.json()
  },

  getStats: async () => {
    const res = await fetch(`${API_URL}/telemetry/stats`, {
      headers: getHeaders()
    })
    return res.json()
  }
}
