import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { Navigate } from 'react-router-dom'

const Login = () => {
  const { user, login } = useAuth()
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) {
    return <Navigate to="/dashboard" replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const result = await login(formData.email, formData.password)
    
    if (!result.success) {
      setError(result.error)
    }
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 bg-white flex items-center justify-center p-4 overflow-auto">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 transform transition-all my-auto border border-gray-200">
        {/* Logo & Title */}
        <div className="text-center mb-6">
          <div className="w-20 h-20 bg-gradient-to-br from-government-navy to-blue-700 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-government-navy mb-2">ระบบจัดการการลาข้าราชการ</h1>
          <p className="text-gray-500 text-sm">Government Leave Management System</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-lg mb-4 shadow-sm">
            <div className="flex items-center">
              <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span className="font-medium text-sm">{error}</span>
            </div>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4 w-full">
          <div className="w-full">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              อีเมล
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-government-navy focus:ring-4 focus:ring-blue-100 outline-none transition-all"
              placeholder="admin@gov.go.th"
              required
            />
          </div>

          <div className="w-full">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              รหัสผ่าน
            </label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-government-navy focus:ring-4 focus:ring-blue-100 outline-none transition-all"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary py-3 text-base font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                กำลังเข้าสู่ระบบ...
              </span>
            ) : 'เข้าสู่ระบบ'}
          </button>
        </form>

        {/* Test Accounts */}
        <div className="mt-6 p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border border-gray-200">
          <p className="text-xs text-gray-700 mb-2 font-bold text-center">บัญชีทดสอบ:</p>
          <div className="text-xs text-gray-600 space-y-1.5">
            <div className="flex items-center justify-between py-1.5 px-2 bg-white rounded-lg">
              <span className="font-semibold text-government-navy">Admin:</span>
              <span className="text-gray-600">admin@gov.go.th</span>
            </div>
            <div className="flex items-center justify-between py-1.5 px-2 bg-white rounded-lg">
              <span className="font-semibold text-blue-600">Supervisor:</span>
              <span className="text-gray-600">supervisor@gov.go.th</span>
            </div>
            <div className="flex items-center justify-between py-1.5 px-2 bg-white rounded-lg">
              <span className="font-semibold text-green-600">User:</span>
              <span className="text-gray-600">somsri@gov.go.th</span>
            </div>
            <p className="text-center text-xs text-gray-500 mt-2 font-medium">รหัสผ่าน: demo123</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
