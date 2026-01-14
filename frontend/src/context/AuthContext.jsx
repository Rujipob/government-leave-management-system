import { createContext, useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

const AuthContext = createContext(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    const token = localStorage.getItem('token')
    if (token) {
      try {
        const response = await api.get('/auth/me')
        setUser(response.data.data)
      } catch (error) {
        localStorage.removeItem('token')
      }
    }
    setLoading(false)
  }

  const login = async (email, password) => {
    try {
      console.log('🔐 Attempting login...')
      const response = await api.post('/auth/login', { email, password })
      console.log('📦 Response:', response.data)
      
      const { session, user } = response.data.data
      console.log('👤 User:', user)
      console.log('🎫 Session:', session)
      
      if (!session || !session.access_token) {
        throw new Error('ไม่มีข้อมูล session จาก server')
      }
      
      localStorage.setItem('token', session.access_token)
      setUser(user)
      navigate('/dashboard')
      return { success: true }
    } catch (error) {
      console.error('❌ Login error:', error)
      console.error('Error response:', error.response?.data)
      return { 
        success: false, 
        error: error.response?.data?.error || error.message || 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ' 
      }
    }
  }

  const logout = async () => {
    try {
      await api.post('/auth/logout')
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      localStorage.removeItem('token')
      setUser(null)
      navigate('/login')
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
