import { Outlet, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Layout = () => {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-government-navy text-white shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold">ระบบจัดการการลาข้าราชการ</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm">
                {user?.first_name} {user?.last_name} ({user?.role})
              </span>
              <button onClick={logout} className="btn-secondary text-sm">
                ออกจากระบบ
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow-md">
        <div className="container mx-auto px-4">
          <div className="flex space-x-6">
            <Link to="/dashboard" className="py-4 px-2 border-b-2 border-transparent hover:border-government-navy transition-colors">
              แดชบอร์ด
            </Link>
            <Link to="/leave-request" className="py-4 px-2 border-b-2 border-transparent hover:border-government-navy transition-colors">
              ยื่นคำขอลา
            </Link>
            <Link to="/my-requests" className="py-4 px-2 border-b-2 border-transparent hover:border-government-navy transition-colors">
              คำขอลาของฉัน
            </Link>
            {(user?.role === 'supervisor' || user?.role === 'admin') && (
              <Link to="/approvals" className="py-4 px-2 border-b-2 border-transparent hover:border-government-navy transition-colors">
                รออนุมัติ
              </Link>
            )}
            {user?.role === 'admin' && (
              <Link to="/users" className="py-4 px-2 border-b-2 border-transparent hover:border-government-navy transition-colors">
                จัดการผู้ใช้
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="container mx-auto px-4 py-6 text-center text-gray-600 text-sm">
          <p>© 2026 ระบบจัดการการลาข้าราชการ | Government Leave Management System</p>
        </div>
      </footer>
    </div>
  )
}

export default Layout
