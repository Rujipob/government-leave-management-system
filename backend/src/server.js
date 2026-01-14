const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth.routes');
const leaveRequestRoutes = require('./routes/leaveRequest.routes');
const leaveTypeRoutes = require('./routes/leaveType.routes');
const userRoutes = require('./routes/user.routes');
const approvalRoutes = require('./routes/approval.routes');
const dashboardRoutes = require('./routes/dashboard.routes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet()); // Security headers
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:5174'],
  credentials: true
}));
app.use(express.json()); // Parse JSON body
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev')); // Logging

// Health check
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Government Leave Management System API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      leaveRequests: '/api/leave-requests',
      leaveTypes: '/api/leave-types',
      users: '/api/users',
      approvals: '/api/approvals',
      dashboard: '/api/dashboard'
    }
  });
});

app.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/leave-requests', leaveRequestRoutes);
app.use('/api/leave-types', leaveTypeRoutes);
app.use('/api/users', userRoutes);
app.use('/api/approvals', approvalRoutes);
app.use('/api/dashboard', dashboardRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
    path: req.originalUrl
  });
});

// Error Handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Start server
app.listen(PORT, () => {
  console.log('='.repeat(50));
  console.log('🚀 Government Leave Management System API');
  console.log('='.repeat(50));
  console.log(`📡 Server running on: http://localhost:${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Supabase URL: ${process.env.SUPABASE_URL || 'Not configured'}`);
  console.log('='.repeat(50));
  console.log('📚 API Endpoints:');
  console.log(`   - Health Check: http://localhost:${PORT}/health`);
  console.log(`   - Auth: http://localhost:${PORT}/api/auth`);
  console.log(`   - Leave Requests: http://localhost:${PORT}/api/leave-requests`);
  console.log(`   - Leave Types: http://localhost:${PORT}/api/leave-types`);
  console.log(`   - Users: http://localhost:${PORT}/api/users`);
  console.log(`   - Approvals: http://localhost:${PORT}/api/approvals`);
  console.log(`   - Dashboard: http://localhost:${PORT}/api/dashboard`);
  console.log('='.repeat(50));
});

module.exports = app;
