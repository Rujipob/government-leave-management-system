const express = require('express');
const router = express.Router();
const {
  getLeaveTypes,
  getLeaveTypeById,
  getMyLeaveQuotas,
  getUserLeaveQuotas,
  calculateWorkingDays
} = require('../controllers/leaveType.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// ทุก routes ต้อง login
router.use(authenticate);

// GET /api/leave-types - ดูประเภทการลาทั้งหมด
router.get('/', getLeaveTypes);

// GET /api/leave-types/:id - ดูรายละเอียดประเภทการลา
router.get('/:id', getLeaveTypeById);

// GET /api/leave-quotas/me - ดูสิทธิ์การลาของตัวเอง
router.get('/quotas/me', getMyLeaveQuotas);

// GET /api/leave-quotas/user/:userId - ดูสิทธิ์ของผู้อื่น (Admin/Supervisor)
router.get('/quotas/user/:userId', authorize('supervisor', 'admin'), getUserLeaveQuotas);

// POST /api/leave-quotas/calculate-days - คำนวณจำนวนวันทำงาน
router.post('/quotas/calculate-days', calculateWorkingDays);

module.exports = router;
