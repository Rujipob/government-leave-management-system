const express = require('express');
const router = express.Router();
const {
  getPendingApprovals,
  approveLeaveRequest,
  rejectLeaveRequest,
  getApprovalHistory
} = require('../controllers/approval.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { approveLeaveRequestValidation, validate } = require('../middleware/validation.middleware');

// ทุก routes ต้อง login และเป็น supervisor หรือ admin เท่านั้น
router.use(authenticate);
router.use(authorize('supervisor', 'admin'));

// GET /api/approvals/pending - ดูคำขอที่รออนุมัติ
router.get('/pending', getPendingApprovals);

// GET /api/approvals/history - ดูประวัติการอนุมัติ
router.get('/history', getApprovalHistory);

// POST /api/approvals/:id/approve - อนุมัติ
router.post('/:id/approve', approveLeaveRequestValidation, validate, approveLeaveRequest);

// POST /api/approvals/:id/reject - ปฏิเสธ
router.post('/:id/reject', rejectLeaveRequest);

module.exports = router;
