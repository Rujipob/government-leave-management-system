const express = require('express');
const router = express.Router();
const {
  getMyStats,
  getDepartmentStats,
  getSystemStats,
  getRecentActivity
} = require('../controllers/dashboard.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// ทุก routes ต้อง login
router.use(authenticate);

// GET /api/dashboard/my-stats - สถิติส่วนตัว (ทุกคน)
router.get('/my-stats', getMyStats);

// GET /api/dashboard/department-stats - สถิติแผนก (Supervisor)
router.get('/department-stats', authorize('supervisor', 'admin'), getDepartmentStats);

// GET /api/dashboard/system-stats - สถิติระบบ (Admin)
router.get('/system-stats', authorize('admin'), getSystemStats);

// GET /api/dashboard/recent-activity - กิจกรรมล่าสุด (Supervisor/Admin)
router.get('/recent-activity', authorize('supervisor', 'admin'), getRecentActivity);

module.exports = router;
