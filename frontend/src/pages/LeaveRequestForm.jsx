import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

const LeaveRequestForm = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  
  const [leaveTypes, setLeaveTypes] = useState([])
  const [quotas, setQuotas] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  
  const [formData, setFormData] = useState({
    leave_type_id: '',
    start_date: '',
    end_date: '',
    reason: '',
    contact_address: '',
    contact_phone: '',
    contact_mobile: '',
    acting_person_id: ''
  })

  const [workingDays, setWorkingDays] = useState(0)
  const [selectedQuota, setSelectedQuota] = useState(null)

  useEffect(() => {
    fetchInitialData()
  }, [])

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(''), 5000)
      return () => clearTimeout(timer)
    }
  }, [success])

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(''), 5000)
      return () => clearTimeout(timer)
    }
  }, [error])

  useEffect(() => {
    if (formData.start_date && formData.end_date) {
      calculateWorkingDays()
    }
  }, [formData.start_date, formData.end_date])

  useEffect(() => {
    if (formData.leave_type_id) {
      const quota = quotas.find(q => q.leave_type_id === formData.leave_type_id)
      setSelectedQuota(quota)
    } else {
      setSelectedQuota(null)
    }
  }, [formData.leave_type_id, quotas])

  const fetchInitialData = async () => {
    try {
      setLoading(true)
      const [typesRes, quotasRes, usersRes] = await Promise.all([
        api.get('/leave-types'),
        api.get('/leave-types/quotas/me'),
        api.get('/users')
      ])
      
      setLeaveTypes(typesRes.data.data || [])
      setQuotas(quotasRes.data.data || [])
      setUsers((usersRes.data.data || []).filter(u => u.id !== user.id))
    } catch (err) {
      setError('ไม่สามารถโหลดข้อมูลได้ กรุณาลองใหม่อีกครั้ง')
    } finally {
      setLoading(false)
    }
  }

  const calculateWorkingDays = async () => {
    if (!formData.start_date || !formData.end_date) {
      return
    }
    
    try {
      const response = await api.post('/leave-types/quotas/calculate-days', {
        start_date: formData.start_date,
        end_date: formData.end_date
      })
      
      // API returns working_days directly in data, not nested in data.data
      const days = response.data.working_days || response.data.data?.working_days || 0
      setWorkingDays(days)
    } catch (err) {
      console.error('Calculate days error:', err)
      setWorkingDays(0)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e, isDraft = false) => {
    e.preventDefault()
    
    if (!formData.leave_type_id || !formData.start_date || !formData.end_date || !formData.reason) {
      setError('กรุณากรอกข้อมูลให้ครบถ้วน')
      return
    }

    if (selectedQuota && workingDays > selectedQuota.remaining_days) {
      setError(`วันลาคงเหลือไม่เพียงพอ (เหลือ ${selectedQuota.remaining_days} วัน)`)
      return
    }

    try {
      setSubmitting(true)
      setError('')
      
      const response = await api.post('/leave-requests', formData)
      const requestId = response.data.data.id

      if (!isDraft) {
        await api.post(`/leave-requests/${requestId}/submit`)
        setSuccess('ส่งคำขอลาสำเร็จ! กำลังนำคุณไปยังรายการคำขอ...')
        setTimeout(() => navigate('/my-requests'), 2000)
      } else {
        setSuccess('บันทึกแบบร่างสำเร็จ!')
        setTimeout(() => navigate('/my-requests'), 2000)
      }
    } catch (err) {
      setError(err.response?.data?.error || 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-government-navy"></div>
      </div>
    )
  }

  return (
    <>
      {/* Toast Notifications */}
      {error && (
        <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-50 animate-slide-down">
          <div className="bg-gradient-to-r from-red-500 to-red-600 text-white px-8 py-4 rounded-2xl shadow-2xl flex items-center space-x-4 min-w-[400px] max-w-lg border-2 border-red-400">
            <div className="bg-white bg-opacity-20 p-2 rounded-full">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="font-bold text-base">เกิดข้อผิดพลาด!</p>
              <p className="text-sm text-red-50">{error}</p>
            </div>
            <button onClick={() => setError('')} className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-1.5 transition-all">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {success && (
        <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-50 animate-slide-down">
          <div className="bg-gradient-to-r from-green-500 to-green-600 text-white px-8 py-4 rounded-2xl shadow-2xl flex items-center space-x-4 min-w-[400px] max-w-lg border-2 border-green-400">
            <div className="bg-white bg-opacity-20 p-2 rounded-full">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="font-bold text-base">สำเร็จ!</p>
              <p className="text-sm text-green-50">{success}</p>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto">
        <div className="card">
          {/* Header */}
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-government-navy mb-2">ยื่นคำขอลา</h2>
            <p className="text-gray-600">กรอกข้อมูลเพื่อยื่นคำขอลาหยุด</p>
          </div>

          <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-6">
            {/* ประเภทการลาและวันลาคงเหลือ */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  ประเภทการลา <span className="text-red-500">*</span>
                </label>
                <select
                  name="leave_type_id"
                  value={formData.leave_type_id}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-government-navy focus:ring-4 focus:ring-blue-100 outline-none transition-all"
                  required
                >
                  <option value="">เลือกประเภทการลา</option>
                  {leaveTypes.map(type => (
                    <option key={type.id} value={type.id}>{type.name}</option>
                  ))}
                </select>
              </div>

              {selectedQuota && (
                <div className="bg-blue-50 p-4 rounded-xl border-2 border-blue-200">
                  <p className="text-sm text-gray-600 mb-1">วันลาคงเหลือ</p>
                  <p className="text-2xl font-bold text-government-navy">
                    {selectedQuota.remaining_days} <span className="text-base font-normal">วัน</span>
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    (ใช้ไป {selectedQuota.used_days} จาก {selectedQuota.total_days} วัน)
                  </p>
                </div>
              )}
            </div>

            {/* วันที่เริ่มต้น - สิ้นสุด */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  วันที่เริ่มต้น <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  name="start_date"
                  value={formData.start_date}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-government-navy focus:ring-4 focus:ring-blue-100 outline-none transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  วันที่สิ้นสุด <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  name="end_date"
                  value={formData.end_date}
                  onChange={handleChange}
                  min={formData.start_date}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-government-navy focus:ring-4 focus:ring-blue-100 outline-none transition-all"
                  required
                />
              </div>

              <div className="bg-gray-50 p-4 rounded-xl border-2 border-gray-200">
                <p className="text-sm text-gray-600 mb-1">จำนวนวันลา</p>
                <p className="text-2xl font-bold text-government-navy">
                  {workingDays} <span className="text-base font-normal">วันทำการ</span>
                </p>
              </div>
            </div>

            {/* เหตุผล */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                เหตุผลการลา <span className="text-red-500">*</span>
              </label>
              <textarea
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                rows="4"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-government-navy focus:ring-4 focus:ring-blue-100 outline-none transition-all resize-none"
                placeholder="กรุณาระบุเหตุผลในการลา..."
                required
              />
            </div>

            {/* ที่อยู่ติดต่อระหว่างลา */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                ที่อยู่ติดต่อระหว่างลา
              </label>
              <textarea
                name="contact_address"
                value={formData.contact_address}
                onChange={handleChange}
                rows="2"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-government-navy focus:ring-4 focus:ring-blue-100 outline-none transition-all resize-none"
                placeholder="ระบุที่อยู่ที่สามารถติดต่อได้ระหว่างลา..."
              />
            </div>

            {/* เบอร์โทรศัพท์ */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  โทรศัพท์บ้าน
                </label>
                <input
                  type="tel"
                  name="contact_phone"
                  value={formData.contact_phone}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-government-navy focus:ring-4 focus:ring-blue-100 outline-none transition-all"
                  placeholder="02-xxx-xxxx"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  โทรศัพท์มือถือ
                </label>
                <input
                  type="tel"
                  name="contact_mobile"
                  value={formData.contact_mobile}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-government-navy focus:ring-4 focus:ring-blue-100 outline-none transition-all"
                  placeholder="08x-xxx-xxxx"
                />
              </div>
            </div>

            {/* ผู้รักษาการแทน */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                ผู้รักษาการแทน
              </label>
              <select
                name="acting_person_id"
                value={formData.acting_person_id}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-government-navy focus:ring-4 focus:ring-blue-100 outline-none transition-all"
              >
                <option value="">ไม่ระบุผู้รักษาการแทน</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.title} {u.first_name} {u.last_name} - {u.position}
                  </option>
                ))}
              </select>
            </div>

            {/* ปุ่ม */}
            <div className="flex gap-4 pt-6 border-t">
              <button
                type="button"
                onClick={(e) => handleSubmit(e, true)}
                disabled={submitting}
                className="flex-1 px-6 py-3 bg-gray-500 text-white rounded-xl font-semibold hover:bg-gray-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'กำลังบันทึก...' : 'บันทึกแบบร่าง'}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 px-6 py-3 bg-government-navy text-white rounded-xl font-semibold hover:bg-blue-800 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'กำลังส่ง...' : 'ส่งคำขอลา'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}

export default LeaveRequestForm
