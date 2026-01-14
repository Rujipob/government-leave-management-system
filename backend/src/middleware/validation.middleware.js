const { body, param, query, validationResult } = require('express-validator');

/**
 * Middleware ตรวจสอบ validation errors
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: 'ข้อมูลไม่ถูกต้อง กรุณาตรวจสอบและลองใหม่อีกครั้ง',
      errors: errors.array()
    });
  }
  next();
};

/**
 * Validation rules สำหรับ Login
 */
const loginValidation = [
  body('email')
    .isEmail()
    .withMessage('Email ไม่ถูกต้อง')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password ต้องมีอย่างน้อย 6 ตัวอักษร'),
  validate
];

/**
 * Validation rules สำหรับสร้างคำขอลา
 */
const createLeaveRequestValidation = [
  body('leave_type_id')
    .isUUID()
    .withMessage('leave_type_id ต้องเป็น UUID'),
  body('start_date')
    .isISO8601()
    .withMessage('start_date ต้องเป็นรูปแบบวันที่ถูกต้อง (YYYY-MM-DD)'),
  body('end_date')
    .isISO8601()
    .withMessage('end_date ต้องเป็นรูปแบบวันที่ถูกต้อง (YYYY-MM-DD)')
    .custom((endDate, { req }) => {
      if (new Date(endDate) < new Date(req.body.start_date)) {
        throw new Error('end_date ต้องมากกว่าหรือเท่ากับ start_date');
      }
      return true;
    }),
  body('reason')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('เหตุผลการลาต้องมีความยาว 10-1000 ตัวอักษร'),
  body('contact_address')
    .trim()
    .isLength({ min: 10 })
    .withMessage('ที่อยู่ติดต่อต้องระบุอย่างน้อย 10 ตัวอักษร'),
  body('contact_phone')
    .matches(/^[0-9]{9,10}$/)
    .withMessage('เบอร์โทรศัพท์ต้องเป็นตัวเลข 9-10 หลัก'),
  validate
];

/**
 * Validation rules สำหรับอนุมัติ/ปฏิเสธคำขอลา
 */
const approveLeaveRequestValidation = [
  param('id')
    .isUUID()
    .withMessage('Request ID ต้องเป็น UUID'),
  body('status')
    .isIn(['approved', 'rejected'])
    .withMessage('status ต้องเป็น approved หรือ rejected'),
  body('comment')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('ความคิดเห็นต้องไม่เกิน 500 ตัวอักษร'),
  validate
];

/**
 * Validation rules สำหรับสร้าง User
 */
const createUserValidation = [
  body('employee_id')
    .trim()
    .isLength({ min: 3, max: 20 })
    .withMessage('รหัสพนักงานต้องมีความยาว 3-20 ตัวอักษร'),
  body('citizen_id')
    .matches(/^[0-9]{13}$/)
    .withMessage('เลขบัตรประชาชนต้องเป็นตัวเลข 13 หลัก'),
  body('email')
    .isEmail()
    .withMessage('Email ไม่ถูกต้อง')
    .normalizeEmail(),
  body('title')
    .isIn(['นาย', 'นาง', 'นางสาว'])
    .withMessage('คำนำหน้าต้องเป็น นาย, นาง, หรือ นางสาว'),
  body('first_name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('ชื่อต้องมีความยาว 2-100 ตัวอักษร'),
  body('last_name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('นามสกุลต้องมีความยาว 2-100 ตัวอักษร'),
  body('department')
    .trim()
    .notEmpty()
    .withMessage('กรุณาระบุแผนก'),
  body('position')
    .trim()
    .notEmpty()
    .withMessage('กรุณาระบุตำแหน่ง'),
  body('role')
    .optional()
    .isIn(['user', 'supervisor', 'admin'])
    .withMessage('role ต้องเป็น user, supervisor, หรือ admin'),
  body('hire_date')
    .isISO8601()
    .withMessage('วันที่เริ่มงานต้องเป็นรูปแบบวันที่ถูกต้อง (YYYY-MM-DD)'),
  validate
];

module.exports = {
  validate,
  loginValidation,
  createLeaveRequestValidation,
  approveLeaveRequestValidation,
  createUserValidation
};
