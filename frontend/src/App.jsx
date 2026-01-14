import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import LeaveRequestForm from './pages/LeaveRequestForm'
import MyRequests from './pages/MyRequests'
import Approvals from './pages/Approvals'
import Users from './pages/Users'
import Layout from './components/Layout'

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="leave-request" element={<LeaveRequestForm />} />
          <Route path="my-requests" element={<MyRequests />} />
          <Route path="approvals" element={<ProtectedRoute roles={['supervisor', 'admin']}><Approvals /></ProtectedRoute>} />
          <Route path="users" element={<ProtectedRoute roles={['admin']}><Users /></ProtectedRoute>} />
        </Route>
      </Routes>
    </AuthProvider>
  )
}

export default App
