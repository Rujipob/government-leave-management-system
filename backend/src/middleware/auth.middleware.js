const { supabase } = require('../config/supabase');

/**
 * Middleware ตรวจสอบ Authentication
 * ใช้ JWT token จาก Supabase Auth
 */
const authenticate = async (req, res, next) => {
  try {
    // ดึง token จาก Authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'No authorization token provided'
      });
    }

    const token = authHeader.substring(7); // ตัด "Bearer " ออก

    // ตรวจสอบ token กับ Supabase
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid or expired token'
      });
    }

    // ดึงข้อมูล user จาก database
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('email', user.email)
      .single();

    if (userError || !userData) {
      return res.status(401).json({
        success: false,
        error: 'User not found in database'
      });
    }

    // เก็บข้อมูล user ไว้ใน req เพื่อใช้ใน controller
    req.user = userData;
    req.authUser = user; // Supabase auth user

    next();
  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(500).json({
      success: false,
      error: 'Authentication failed'
    });
  }
};

/**
 * Middleware ตรวจสอบ Role
 * @param {Array} allowedRoles - ['admin', 'supervisor', 'user']
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden: Insufficient permissions',
        required: allowedRoles,
        current: req.user.role
      });
    }

    next();
  };
};

module.exports = {
  authenticate,
  authorize
};
