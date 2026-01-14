const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
} = require('../controllers/user.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { createUserValidation, validate } = require('../middleware/validation.middleware');

// ทุก routes ต้อง login
router.use(authenticate);

// GET /api/users - ดูรายการผู้ใช้ (Supervisor/Admin)
router.get('/', authorize('supervisor', 'admin'), getAllUsers);

// GET /api/users/:id - ดูรายละเอียดผู้ใช้ (Supervisor/Admin)
router.get('/:id', authorize('supervisor', 'admin'), getUserById);

// POST /api/users - สร้างผู้ใช้ใหม่ (Admin only)
router.post('/', authorize('admin'), createUserValidation, validate, createUser);

// PUT /api/users/:id - แก้ไขผู้ใช้ (Admin only)
router.put('/:id', authorize('admin'), updateUser);

// DELETE /api/users/:id - ลบผู้ใช้ (Admin only)
router.delete('/:id', authorize('admin'), deleteUser);

module.exports = router;
