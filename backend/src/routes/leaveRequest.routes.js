const express = require('express');
const router = express.Router();
const {
  getLeaveRequests,
  getLeaveRequestById,
  createLeaveRequest,
  updateLeaveRequest,
  deleteLeaveRequest,
  submitLeaveRequest
} = require('../controllers/leaveRequest.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { createLeaveRequestValidation, validate } = require('../middleware/validation.middleware');

// ทุก routes ต้อง login
router.use(authenticate);

// GET /api/leave-requests - ดูรายการคำขอลา
router.get('/', getLeaveRequests);

// GET /api/leave-requests/:id - ดูรายละเอียด
router.get('/:id', getLeaveRequestById);

// POST /api/leave-requests - สร้างคำขอลาใหม่
router.post('/', createLeaveRequestValidation, validate, createLeaveRequest);

// PUT /api/leave-requests/:id - แก้ไข (draft only)
router.put('/:id', updateLeaveRequest);

// DELETE /api/leave-requests/:id - ลบ (draft only)
router.delete('/:id', deleteLeaveRequest);

// POST /api/leave-requests/:id/submit - ส่งคำขอลา
router.post('/:id/submit', submitLeaveRequest);

module.exports = router;
