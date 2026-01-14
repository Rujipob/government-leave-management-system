import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

const Dashboard = () => {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await api.get('/dashboard/my-stats')
      setStats(response.data.data)
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="text-center py-12">กำลังโหลด...</div>
  }

  return (
    <div className="space-y-6">
      {/* Welcome Card */}
      <div className="card bg-gradient-to-r from-government-navy to-blue-700 text-white">
        <h2 className="text-3xl font-bold mb-2">
          สวัสดี, {user?.title}{user?.first_name} {user?.last_name}
        </h2>
        <p className="text-blue-100">
          {user?.position} | {user?.department}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card bg-blue-50 border-l-4 border-blue-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">แบบร่าง</p>
              <p className="text-3xl font-bold text-blue-600">{stats?.leave_requests?.draft || 0}</p>
            </div>
            <svg className="w-12 h-12 text-blue-600 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
        </div>

        <div className="card bg-yellow-50 border-l-4 border-yellow-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">รออนุมัติ</p>
              <p className="text-3xl font-bold text-yellow-600">{stats?.leave_requests?.pending || 0}</p>
            </div>
            <svg className="w-12 h-12 text-yellow-600 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>

        <div className="card bg-green-50 border-l-4 border-green-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">อนุมัติแล้ว</p>
              <p className="text-3xl font-bold text-green-600">{stats?.leave_requests?.approved || 0}</p>
            </div>
            <svg className="w-12 h-12 text-green-600 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>

        <div className="card bg-red-50 border-l-4 border-red-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">ไม่อนุมัติ</p>
              <p className="text-3xl font-bold text-red-600">{stats?.leave_requests?.rejected || 0}</p>
            </div>
            <svg className="w-12 h-12 text-red-600 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Leave Quotas */}
      <div className="card">
        <h3 className="text-xl font-bold mb-4">สิทธิ์การลาประจำปี {stats?.fiscal_year}</h3>
        <div className="space-y-3">
          {stats?.leave_quotas?.slice(0, 5).map((quota) => (
            <div key={quota.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium">{quota.leave_types.name}</p>
                <p className="text-sm text-gray-600">
                  ใช้ไป {quota.used_days} วัน | รออนุมัติ {quota.pending_days} วัน
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-government-navy">
                  {quota.remaining_days}
                </p>
                <p className="text-sm text-gray-600">จาก {quota.total_days} วัน</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Dashboard
